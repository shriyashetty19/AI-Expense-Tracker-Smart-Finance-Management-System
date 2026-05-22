const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const RecurringExpense = require('../models/RecurringExpense');
const Goal = require('../models/Goal');
const Subscription = require('../models/Subscription');
const GroupSplit = require('../models/GroupSplit');
const Income = require('../models/Income');
const { DataAdapter } = require('../data_adapter');
const mongoose = require('mongoose');

// Helper to get active model
const getModel = (name) => {
  if (mongoose.connection.readyState === 1) return require(`../models/${name}`);
  console.log(`[DEBUG] MongoDB not connected (state=${mongoose.connection.readyState}). Using Local JSON Adapter for: ${name}`);
  return DataAdapter[name];
};

// Process Recurring Expenses Logic
const processRecurring = async () => {
  try {
    const RecurringModel = getModel('RecurringExpense');
    const ExpenseModel = getModel('Expense');
    const recurring = await RecurringModel.find({ status: 'active' });
    const now = new Date();

    for (const rec of recurring) {
      const lastAdded = rec.lastAddedDate || rec.startDate;
      let shouldAdd = false;
      const nextDate = new Date(lastAdded);

      if (rec.frequency === 'Weekly') {
        nextDate.setDate(nextDate.getDate() + 7);
      } else if (rec.frequency === 'Monthly') {
        nextDate.setMonth(nextDate.getMonth() + 1);
      }

      if (now >= nextDate) {
        shouldAdd = true;
      }

      if (shouldAdd) {
        await ExpenseModel.save({
          amount: rec.amount,
          category: rec.category,
          date: now,
          notes: `Auto-added: ${rec.name}`,
          isRecurring: true
        });
        rec.lastAddedDate = now;
        await rec.save();
      }
    }
  } catch (err) {
    console.error("Error processing recurring expenses:", err);
  }
};

// Get all expenses (descending order)
router.get('/', async (req, res) => {
  try {
    await processRecurring(); // Run automation on every fetch for now
    const Model = getModel('Expense');
    const expenses = await Model.find().sort({ date: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add new expense
router.post('/', async (req, res) => {
  let { amount, category, date, notes, location } = req.body;
  const Model = getModel('Expense');
  
  // Auto-Categorization Logic
  if (!category || category === 'Others') {
    const noteLower = (notes || '').toLowerCase();
    const categories = {
      'Food': ['dominos', 'swiggy', 'zomato', 'restaurant', 'mcdonalds', 'kfc', 'starbucks', 'dinner', 'lunch', 'breakfast', 'grocery'],
      'Travel': ['uber', 'ola', 'rapido', 'flight', 'train', 'bus', 'petrol', 'diesel', 'fuel', 'metro'],
      'Shopping': ['amazon', 'flipkart', 'myntra', 'nike', 'adidas', 'mall', 'clothing', 'fashion'],
      'Bills': ['electricity', 'water', 'gas', 'recharge', 'wifi', 'internet', 'rent'],
      'Subscription': ['netflix', 'spotify', 'youtube', 'prime', 'hulu', 'disney', 'adobe'],
      'Health': ['hospital', 'pharmacy', 'medicine', 'gym', 'doctor', 'clinic'],
      'Entertainment': ['movie', 'pvr', 'theatre', 'gaming', 'concert', 'club']
    };

    for (const [cat, keywords] of Object.entries(categories)) {
      if (keywords.some(keyword => noteLower.includes(keyword))) {
        category = cat;
        break;
      }
    }
  }

  try {
    const newExpense = await Model.save({ amount, category: category || 'Others', date, notes, location });
    res.status(201).json(newExpense);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete an expense
router.delete('/:id', async (req, res) => {
  try {
    const Model = getModel('Expense');
    await Model.findByIdAndDelete(req.params.id);
    res.json({ message: 'Expense deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get or create budget for the current month
router.get('/budget/:month', async (req, res) => {
  const { month } = req.params; // e.g. "2023-10"
  try {
    const Model = getModel('Budget');
    let budget = await Model.findOne({ month });
    if (!budget) {
      budget = await Model.save({ monthlyLimit: 5000, month, categoryLimits: { Food: 2000, Transport: 1000, Shopping: 1000, Bills: 500, Others: 500 } });
    }
    res.json(budget);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update budget
router.put('/budget/:month', async (req, res) => {
  const { month } = req.params;
  const { monthlyLimit, categoryLimits, customLabels, dailyLimit } = req.body;
  try {
    const Model = getModel('Budget');
    const budget = await Model.findOneAndUpdate(
      { month },
      { monthlyLimit, categoryLimits, customLabels, dailyLimit },
      { new: true, upsert: true }
    );
    res.json(budget);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get AI Insights and Predictions
router.get('/insights/:month', async (req, res) => {
  const { month } = req.params; // e.g. "2023-10"
  try {
    const ExpenseModel = getModel('Expense');
    const BudgetModel = getModel('Budget');
    const RecurringModel = getModel('RecurringExpense');
    const IncomeModel = getModel('Income');

    // 1. Get budget
    let budgetRecord = await BudgetModel.findOne({ month });
    const budgetLimit = budgetRecord ? (budgetRecord.monthlyLimit || 5000) : 5000;
    const catLimits = (budgetRecord && budgetRecord.categoryLimits) ? budgetRecord.categoryLimits : {
      Food: 2000, Transport: 1000, Shopping: 1000, Bills: 500, Others: 500
    };
    const explicitDaily = budgetRecord ? budgetRecord.dailyLimit : undefined;

    // 2. Get expenses for the month
    const [year, monthNum] = month.split('-');
    const startDate = new Date(year, parseInt(monthNum) - 1, 1);
    const endDate = new Date(year, parseInt(monthNum), 0);
    
    // Use the unified Model which handles Mongoose/JSON fallback automatically
    let expenses = await ExpenseModel.find({ date: { $gte: startDate, $lte: endDate } }).exec();

    // 3. Get Recurring Expenses to add to projections
    const recurring = await RecurringModel.find();
    const totalRecurring = recurring.reduce((acc, curr) => acc + curr.amount, 0);

    const totalSpent = expenses.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
    
    // 3.5 Income and Net Worth Analysis
    const incomes = await IncomeModel.find({ date: { $gte: startDate, $lte: endDate } });
    const totalIncome = incomes.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
    const netWorth = totalIncome - totalSpent;

    // 4. Simple ML / Logic Prediction
    const today = new Date();
    let daysPassed = 1;
    if (today > endDate) {
      daysPassed = endDate.getDate();
    } else if (today >= startDate && today <= endDate) {
      daysPassed = today.getDate();
    }
    const daysInMonth = endDate.getDate();

    const dailyPace = daysPassed > 0 ? totalSpent / daysPassed : 0;
    // Projection = Current Spent + (Daily Pace * Remaining Days) + Any Upcoming Recurring costs not yet posted
    const projectedEndOfMonth = (dailyPace * daysInMonth) + (totalSpent < totalRecurring ? totalRecurring - totalSpent : 0);

    // 5. Overspending and Category analysis
    const categoryTotals = {};
    expenses.forEach(e => {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + Number(e.amount || 0);
    });

    const insights = [];
    
    // Category Alerts based on Specific Category Budgets
    for (const [cat, sum] of Object.entries(categoryTotals)) {
      const limit = catLimits[cat] || (budgetLimit * 0.2);
      if (sum > limit) {
        insights.push({
          type: 'danger',
          text: `CRITICAL: You've exceeded your ${limit} budget for ${cat}! (Spent: ${sum.toFixed(0)})`,
          metric: 'category_exceeded'
        });
      } else if (sum > limit * 0.8) {
        insights.push({
          type: 'warning',
          text: `Warning: You've used 80%+ of your ${cat} budget. (${sum.toFixed(0)} / ${limit})`,
          metric: 'category_high'
        });
      }
    }

    // Pace Alerts
    if (projectedEndOfMonth > budgetLimit) {
      insights.push({
        type: 'danger',
        text: `Your spending pace is too high! You are projected to spend ${projectedEndOfMonth.toFixed(0)}, exceeding your budget.`,
        metric: 'pace_high'
      });
    } else if (projectedEndOfMonth > 0 && projectedEndOfMonth <= budgetLimit * 0.8) {
      insights.push({
        type: 'tip',
        text: `Great job! You are on track to save ${(budgetLimit - projectedEndOfMonth).toFixed(0)} this month.`,
        metric: 'pace_good'
      });
    }

    if (insights.length === 0) {
      insights.push({
        type: 'tip',
        text: "Your spending is balanced right now. Keep it up!",
        metric: 'neutral'
      });
    }

    // 5. Behavior Analysis (Spending by Time of Day)
    const timeAnalysis = { Morning: 0, Afternoon: 0, Evening: 0, Night: 0 };
    expenses.forEach(e => {
        const hour = new Date(e.date).getHours();
        if (hour >= 5 && hour < 12) timeAnalysis.Morning += Number(e.amount || 0);
        else if (hour >= 12 && hour < 17) timeAnalysis.Afternoon += Number(e.amount || 0);
        else if (hour >= 17 && hour < 21) timeAnalysis.Evening += Number(e.amount || 0);
        else timeAnalysis.Night += Number(e.amount || 0);
    });

    const behaviorInsight = Object.entries(timeAnalysis).sort((a,b) => b[1] - a[1])[0];
    insights.push({
        type: 'tip',
        text: `Analysis: You spend the most during the ${behaviorInsight[0]}. Consider being more mindful then!`,
        metric: 'behavior'
    });

    // 6. Financial Health Score (Ultra-Dynamic)
    let healthScore = 100;
    const utilization = totalSpent / budgetLimit;
    
    // 1. Linear Utilization Drain (0-20 points)
    healthScore -= (utilization * 20); 

    // 2. Daily Limit Integrity (Heavily Weighted)
    const todayStr = new Date().toLocaleDateString('en-CA'); // Stable YYYY-MM-DD
    const spentToday = expenses
      .filter(e => e.date === todayStr)
      .reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
    
    const dailyLimitVal = Number(explicitDaily) || (budgetLimit / 30);
    if (spentToday > dailyLimitVal) {
      const overageRatio = Math.min((spentToday / dailyLimitVal) - 1, 1);
      healthScore -= (20 + (overageRatio * 10)); // Force 20-30 point drop for overspending
    }
    
    // 3. Activity Penalty (Makes it move with every purchase)
    const todayCount = expenses.filter(e => e.date === todayStr).length;
    healthScore -= (todayCount * 2); // 2 points per transaction today

    // 4. Category Risk
    const highCats = Object.values(categoryTotals).filter(v => v > budgetLimit * 0.20).length;
    healthScore -= (highCats * 5);

    healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));

    // 6. Gamification Badge System
    const badges = [];
    if (healthScore > 90) badges.push({ name: 'Financial Elite', icon: '🏆', color: 'gold' });
    if (totalSpent < budgetLimit * 0.5 && daysPassed > 15) badges.push({ name: 'Budget Master', icon: '💎', color: 'blue' });
    if (highCats === 0) badges.push({ name: 'Balanced Spender', icon: '⚖️', color: 'green' });
    if (projectedEndOfMonth < budgetLimit) badges.push({ name: 'Saver Pro', icon: '🛡️', color: 'purple' });

    console.log(`[DEBUG] Health Check: Spend=${totalSpent}, Budget=${budgetLimit}, Utl=${utilization}, TodaySpend=${spentToday}`);
    console.log(`[DEBUG] Final Score: ${healthScore}`);

    // 7. Final Health Score & Result
    res.json({
      projectedEndOfMonth,
      dailyPace,
      insights,
      healthScore,
      totalSpent,
      totalIncome,
      netWorth,
      badges,
      dailyLimit: dailyLimitVal.toFixed(0)
    });
    
  } catch (err) {
    console.error("[ERROR] Health Score failed:", err);
    res.status(500).json({ message: err.message });
  }
});

// --- GOAL ROUTES ---
router.get('/goals', async (req, res) => {
  try {
    const Model = getModel('Goal');
    const goals = await Model.find();
    res.json(goals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/goals', async (req, res) => {
  try {
    const Model = getModel('Goal');
    const newGoal = await Model.save(req.body);
    res.status(201).json(newGoal);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// --- SUBSCRIPTION ROUTES ---
router.get('/subscriptions', async (req, res) => {
  try {
    const Model = getModel('Subscription');
    const subs = await Model.find();
    res.json(subs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/subscriptions', async (req, res) => {
  try {
    const Model = getModel('Subscription');
    const newSub = await Model.save(req.body);
    res.status(201).json(newSub);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// --- GROUP SPLIT ROUTES ---
router.get('/group-splits', async (req, res) => {
  try {
    const Model = getModel('GroupSplit');
    const splits = await Model.find();
    res.json(splits);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/group-splits', async (req, res) => {
  try {
    const Model = getModel('GroupSplit');
    const newSplit = await Model.save(req.body);
    res.status(201).json(newSplit);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update participant paid status
router.put('/group-splits/:id/participant/:name', async (req, res) => {
  try {
    const Model = getModel('GroupSplit');
    const split = await Model.findOne({ _id: req.params.id });
    if (!split) return res.status(404).json({ message: 'Split not found' });
    
    const participant = split.participants.find(p => p.name === req.params.name);
    if (participant) {
      participant.hasPaid = req.body.hasPaid;
      await Model.findOneAndUpdate({ _id: req.params.id }, { participants: split.participants });
    }
    res.json(split);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- INCOME ROUTES ---
router.get('/income', async (req, res) => {
  try {
    const Model = getModel('Income');
    const incomes = await Model.find().sort({ date: -1 });
    res.json(incomes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/income', async (req, res) => {
  try {
    const Model = getModel('Income');
    const newIncome = await Model.save(req.body);
    res.status(201).json(newIncome);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// --- CRUD FOR SPECIALIZED MODULES ---

// Update Goal Progress
router.put('/goals/:id', async (req, res) => {
  try {
    const Model = getModel('Goal');
    const updated = await Model.findOneAndUpdate({ _id: req.params.id }, req.body);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/goals/:id', async (req, res) => {
  try {
    const Model = getModel('Goal');
    await Model.findByIdAndDelete(req.params.id);
    res.json({ message: 'Goal removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel Subscription
router.delete('/subscriptions/:id', async (req, res) => {
  try {
    const Model = getModel('Subscription');
    await Model.findByIdAndDelete(req.params.id);
    res.json({ message: 'Subscription removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- FINANCIAL HEALTH & FISCAL INTEGRITY ROUTES ---
router.get('/security/integrity', async (req, res) => {
  try {
    const ExpenseModel = getModel('Expense');
    const BudgetModel = getModel('Budget');
    const GoalModel = getModel('Goal');
    const IncomeModel = getModel('Income');

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

    // 1. Fetch Data
    const [budget, expenses, goals, incomes] = await Promise.all([
      BudgetModel.findOne({ month: currentMonth }),
      ExpenseModel.find({ date: { $regex: new RegExp(`^${currentMonth}`) } }).exec(),
      GoalModel.find(),
      IncomeModel.find({ date: { $regex: new RegExp(`^${currentMonth}`) } })
    ]);

    const limit = budget ? (budget.monthlyLimit || 5000) : 5000;
    const spentToday = expenses.filter(e => e.date === todayStr).reduce((a, b) => a + Number(b.amount || 0), 0);
    const totalSpent = expenses.reduce((a, b) => a + Number(b.amount || 0), 0);
    const totalIncome = incomes.reduce((a, b) => a + Number(b.amount || 0), 0);
    const dailyLimit = budget?.dailyLimit || (limit / 30);

    let score = 100;
    const breakdown = [];

    // A. Budget Discipline (30 pts)
    const utilization = totalSpent / limit;
    let budgetScore = 30;
    let budgetStatus = 'Optimal';
    if (utilization > 1) {
      budgetScore = 0;
      budgetStatus = 'Critical';
    } else if (utilization > 0.8) {
      budgetScore = 15;
      budgetStatus = 'Warning';
    }
    score -= (30 - budgetScore);
    breakdown.push({ label: 'Budget Discipline', status: budgetStatus, value: budgetScore });

    // B. Spending Velocity (20 pts)
    let velocityScore = 20;
    let velocityStatus = 'Stable';
    if (spentToday > dailyLimit) {
      const overage = (spentToday / dailyLimit) - 1;
      velocityScore -= Math.min(20, Math.floor(overage * 20));
      velocityStatus = 'Accelerated';
    }
    score -= (20 - velocityScore);
    breakdown.push({ label: 'Spending Velocity', status: velocityStatus, value: velocityScore });

    // C. Savings Shield (25 pts)
    let savingsScore = 25;
    let savingsStatus = 'Compromise-Free';
    if (totalIncome > 0) {
      const savingsRate = (totalIncome - totalSpent) / totalIncome;
      if (savingsRate < 0) {
          savingsScore = 0;
          savingsStatus = 'Breached';
      } else if (savingsRate < 0.2) {
          savingsScore = 10;
          savingsStatus = 'Alerted';
      }
    } else if (totalSpent > 0) {
      // Penalty if spending with no income
      savingsScore = 5;
      savingsStatus = 'Alerted';
    }
    score -= (25 - savingsScore);
    breakdown.push({ label: 'Savings Shield', status: savingsStatus, value: savingsScore });

    // D. Goal Momentum (25 pts)
    let goalScore = 25;
    let goalStatus = 'Optimal';
    if (goals && goals.length > 0) {
      const avgProgress = goals.reduce((acc, g) => acc + (g.current / (g.target || 1)), 0) / goals.length;
      if (avgProgress < 0.2) {
          goalScore = 5;
          goalStatus = 'Critical';
      } else if (avgProgress < 0.5) {
          goalScore = 15;
          goalStatus = 'Moderate';
      }
    } else {
      goalScore = 15; // Neutral if no goals set
      goalStatus = 'Moderate';
    }
    score -= (25 - goalScore);
    breakdown.push({ label: 'Goal Momentum', status: goalStatus, value: goalScore });

    const finalScore = Math.max(0, Math.min(100, score));
    res.json({ score: finalScore, breakdown, lastChecked: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/security/settings', async (req, res) => {
  try {
    const Model = getModel('Security');
    const updated = await Model.findOneAndUpdate(
      { type: 'profile' },
      { ...req.body, type: 'profile' },
      { new: true, upsert: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
