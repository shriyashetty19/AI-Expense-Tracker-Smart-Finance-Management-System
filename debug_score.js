const fs = require('fs');
const path = require('path');

const db = JSON.parse(fs.readFileSync('server/db.json', 'utf8'));
const expenses = db.expenses;
const budgetRecord = db.budgets.find(b => b.month === '2026-04');
const budgetLimit = budgetRecord ? budgetRecord.monthlyLimit : 5000;
const explicitDaily = budgetRecord ? budgetRecord.dailyLimit : 0;

const totalSpent = expenses.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
const utilization = totalSpent / budgetLimit;

let healthScore = 100;
healthScore -= (utilization * 20); 

const todayStr = new Date().toLocaleDateString('en-CA');
const spentToday = expenses
  .filter(e => e.date === todayStr)
  .reduce((acc, curr) => acc + Number(curr.amount || 0), 0);

const dailyLimitVal = Number(explicitDaily) || (budgetLimit / 30);
let dailyPenalty = 0;
if (spentToday > dailyLimitVal) {
  const overageRatio = Math.min((spentToday / dailyLimitVal) - 1, 1);
  dailyPenalty = (20 + (overageRatio * 10));
  healthScore -= dailyPenalty;
}

const todayCount = expenses.filter(e => e.date === todayStr).length;
const activityPenalty = (todayCount * 2);
healthScore -= activityPenalty;

console.log('--- DEBUG RESULTS ---');
console.log('Today (System):', todayStr);
console.log('Total Spent:', totalSpent);
console.log('Budget Limit:', budgetLimit);
console.log('Utilization:', (utilization * 100).toFixed(2) + '%');
console.log('Spent Today:', spentToday);
console.log('Daily Limit:', dailyLimitVal);
console.log('Daily Penalty:', dailyPenalty);
console.log('Today Transaction Count:', todayCount);
console.log('Activity Penalty:', activityPenalty);
console.log('Final Score:', Math.round(healthScore));
