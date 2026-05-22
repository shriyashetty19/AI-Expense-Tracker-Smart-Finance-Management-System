const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  billingDay: {
    type: Number,
    required: true,
    min: 1,
    max: 31
  },
  category: {
    type: String,
    default: 'Entertainment',
  },
  status: {
    type: String,
    enum: ['active', 'paused', 'cancelled'],
    default: 'active'
  }
}, { timestamps: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);
