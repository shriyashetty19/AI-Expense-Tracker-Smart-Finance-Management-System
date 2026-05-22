const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  monthlyLimit: {
    type: Number,
    required: true,
    default: 5000,
  },
  categoryLimits: {
    Food: { type: Number, default: 2000 },
    Transport: { type: Number, default: 1000 },
    Shopping: { type: Number, default: 1000 },
    Bills: { type: Number, default: 500 },
    Others: { type: Number, default: 500 },
  },
  dailyLimit: { 
    type: Number 
  },
  month: {
    type: String, // e.g., "YYYY-MM"
    required: true,
  },
  customLabels: {
    type: Map,
    of: String,
    default: {}
  }
}, { timestamps: true });

module.exports = mongoose.model('Budget', budgetSchema);
