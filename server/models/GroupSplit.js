const mongoose = require('mongoose');

const groupSplitSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  totalAmount: {
    type: Number,
    required: true,
  },
  participants: [{
    name: { type: String, required: true },
    amountToPay: { type: Number, required: true },
    hasPaid: { type: Boolean, default: false }
  }],
  category: {
    type: String,
    default: 'General'
  },
  status: {
    type: String,
    enum: ['pending', 'completed'],
    default: 'pending'
  }
}, { timestamps: true });

module.exports = mongoose.model('GroupSplit', groupSplitSchema);
