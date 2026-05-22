const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  source: { type: String, required: true }, // e.g., Salary, Freelance, Dividend
  date: { type: Date, default: Date.now },
  notes: String,
  status: { type: String, default: 'received' }
});

module.exports = mongoose.model('Income', incomeSchema);
