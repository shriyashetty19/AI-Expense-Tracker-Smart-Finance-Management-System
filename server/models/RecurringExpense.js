const mongoose = require('mongoose');

const recurringExpenseSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['Food', 'Transport', 'Shopping', 'Bills', 'Others', 'Health', 'Entertainment', 'Subscription', 'Travel'],
  },
  name: {
    type: String,
    required: true,
  },
  frequency: {
    type: String,
    enum: ['Weekly', 'Monthly'],
    default: 'Monthly',
  },
  startDate: {
    type: Date,
    default: Date.now,
  },
  lastAddedDate: {
    type: Date,
  },
  status: {
    type: String,
    enum: ['active', 'paused'],
    default: 'active'
  }
}, { timestamps: true });

module.exports = mongoose.model('RecurringExpense', recurringExpenseSchema);
