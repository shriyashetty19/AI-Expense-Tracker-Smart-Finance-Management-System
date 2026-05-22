const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  targetAmount: {
    type: Number,
    required: true,
  },
  currentAmount: {
    type: Number,
    default: 0,
  },
  category: {
    type: String,
    enum: ['Savings', 'Investment', 'Emergency Fund', 'Purchase', 'Travel'],
    default: 'Savings'
  },
  deadline: {
    type: Date,
  },
  status: {
    type: String,
    enum: ['active', 'reached', 'failed'],
    default: 'active'
  }
}, { timestamps: true });

module.exports = mongoose.model('Goal', goalSchema);
