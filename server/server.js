require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const expenseRoutes = require('./routes/expenseRoutes');
const chatRoutes = require('./routes/chatRoutes');
const recurringRoutes = require('./routes/recurringRoutes');
const { initializeDB } = require('./data_adapter');

const app = express();
const PORT = 5005; // Changed from 5001 to 5005 to avoid conflicts

// Initialize JSON DB Fallback
initializeDB();

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json());

// Database Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_expense_tracker';

/* MongoDB bypass to ensure JSON data is used
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => {
    console.error('MongoDB connection error. Falling back to local JSON database.');
  });
*/
console.log('--- FORCED LOCAL JSON MODE ACTIVE ---');

// Routes
app.use('/api/expenses', expenseRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/recurring', recurringRoutes);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[FATAL ERROR]', err);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});
