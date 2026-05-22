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

// Get all recurring expenses
router.get('/', async (req, res) => {
  try {
    const Model = getModel('RecurringExpense');
    const expenses = await Model.find();
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add new recurring expense
router.post('/', async (req, res) => {
  const { amount, category, name, frequency } = req.body;
  try {
    const Model = getModel('RecurringExpense');
    const newRecurring = await Model.save({ amount, category, name, frequency });
    res.status(201).json(newRecurring);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete recurring expense
router.delete('/:id', async (req, res) => {
  try {
    const Model = getModel('RecurringExpense');
    await Model.findByIdAndDelete(req.params.id);
    res.json({ message: 'Recurring expense deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
