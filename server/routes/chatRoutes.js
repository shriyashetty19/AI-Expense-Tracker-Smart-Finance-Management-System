const express = require('express');
const router = express.Router();
const { DataAdapter } = require('../data_adapter');
const mongoose = require('mongoose');

// Helper to get active model
const getModel = (name) => {
  if (mongoose.connection.readyState === 1) return require(`../models/${name}`);
  console.log(`[DEBUG] MongoDB not connected (state=${mongoose.connection.readyState}). Using Local JSON Adapter for: ${name}`);
  return DataAdapter[name];
};

router.post('/', async (req, res) => {
  const { message, month } = req.body;
  const msg = (message || "").toLowerCase();

  try {
    const [year, monthNum] = month.split('-');
    const startDate = new Date(year, parseInt(monthNum) - 1, 1);
    const endDate = new Date(year, parseInt(monthNum), 0);

    const ExpenseModel = getModel('Expense');
    const BudgetModel = getModel('Budget');

    const expenses = await ExpenseModel.find({
      date: { $gte: startDate, $lte: endDate }
    });
    const budgetRecord = await BudgetModel.findOne({ month });
    const budgetLimit = budgetRecord ? budgetRecord.monthlyLimit : 5000;
    const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);

    let reply = "";

    if (msg.includes("spent") || msg.includes("total") || msg.includes("aggregate spend")) {
      reply = `You have spent ₹${totalSpent.toFixed(2)} so far this month.`;
    } else if (msg.includes("budget") || msg.includes("remaining") || msg.includes("fiscal status")) {
      const remaining = budgetLimit - totalSpent;
      reply = `Your FISCAL STATUS: Monthly budget is ₹${budgetLimit}. You have ₹${remaining.toFixed(2)} remaining.`;
    } else if (msg.includes("stock") || msg.includes("invest") || msg.includes("market")) {
      reply = "As your Financial Agent, I recommend starting with low-cost Index Funds or ETFs like the Nifty 50 for long-term growth. If you are looking for specific stocks, focus on Blue-chip companies with strong dividends. Always keep an emergency fund before investing!";
    } else if (msg.includes("save") || msg.includes("tip")) {
      const tips = [
        "Try the 50/30/20 rule: 50% Needs, 30% Wants, 20% Savings.",
        "Automate your savings as soon as your salary hits.",
        "Avoid lifestyle creep when you get a raise.",
        "Review your subscriptions every month—cancel what you don't use."
      ];
      reply = tips[Math.floor(Math.random() * tips.length)];
    } else if (msg.includes("summary")) {
      const categoryTotals = {};
      expenses.forEach(e => {
        categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
      });
      const catSummary = Object.entries(categoryTotals)
        .map(([cat, amt]) => `${cat}: ₹${amt.toFixed(0)}`)
        .join(", ");
      reply = `Monthly Summary: Total ₹${totalSpent.toFixed(0)}. Breakdown: ${catSummary || "No expenses yet."}`;
    } else if (msg.includes("hi") || msg.includes("hello") || msg.includes("hey")) {
      reply = "Hello! I'm your Expert Financial Agent. I can help you with budget tracking, savings tips, and investment advice. How can I help?";
    } else {
      reply = "I'm currently in Expert Mode. I can help with your 'budget', 'spending', 'stocks', 'investing', or give you 'saving tips'!";
    }

    res.json({ reply });

  } catch (err) {
    console.error(`[ERROR] Expert Mode failed:`, err);
    res.status(500).json({ message: "Something went wrong." });
  }
});

module.exports = router;
