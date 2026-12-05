require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, db } = require('./config/db');

// Initialize app
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes Mounts
app.use('/api/auth', require('./routes/auth'));
app.use('/api/customers', require('./routes/customers'));
app.use('/api/invoices', require('./routes/invoices'));
app.use('/api/ai', require('./routes/ai'));

// Root path fallback
app.get('/', (req, res) => {
  res.json({ 
    message: 'Accounts & Billing Manager API is online',
    isFallback: db.isFallback 
  });
});

// Database and Server Init
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Connect DB (Attempts MongoDB, falls back to JSON DB seamlessly)
  await connectDB();
  
  app.listen(PORT, () => {
    console.log(`🚀 Server listening on port ${PORT}...`);
  });
};

startServer();
