const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { analyzeFinancials, chatWithAI } = require('../controllers/aiController');

// @route   POST /api/ai/analyze
// @desc    Analyze cash ledger and outstanding billing for executive CFO summary
router.post('/analyze', auth, analyzeFinancials);

// @route   POST /api/ai/chat
// @desc    Query the conversational AI financial accountant
router.post('/chat', auth, chatWithAI);

module.exports = router;
