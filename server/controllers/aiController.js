const { GoogleGenerativeAI } = require('@google/generative-ai');
const { db } = require('../config/db');

// Instantiate Gemini API client
const getGenAIModel = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
    return null;
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  // Using gemini-1.5-flash as default, fast and cost-effective
  return genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
};

// Utilities to format monetary values
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(amount);
};

// --- SIMULATION HELPERS (Fallback when Gemini API is not configured) ---

// 1. Financial Analysis Simulation
const simulateFinancialAnalysis = (invoices) => {
  const paidInvoices = invoices.filter(i => i.status === 'Paid');
  const unpaidInvoices = invoices.filter(i => i.status === 'Unpaid' || i.status === 'Overdue');
  
  const totalBilled = invoices.reduce((sum, i) => sum + i.total, 0);
  const totalIncome = paidInvoices.reduce((sum, i) => sum + i.total, 0);
  const totalExpenses = 0;
  const balance = totalIncome;

  const unpaidTotal = unpaidInvoices.reduce((sum, i) => sum + i.total, 0);

  // Generate Insights List
  const insights = [];
  
  // Health score estimate based on collection ratio
  let status = 'Good';
  let ratio = totalBilled > 0 ? (totalIncome / totalBilled) : 1;
  
  if (ratio < 0.5 && totalBilled > 0) {
    status = 'Critical';
    insights.push(`⚠️ *Critical Collection Alert:* You have collected only *${(ratio * 100).toFixed(0)}%* of your billed revenue. Consider setting up automatic UPI payment reminders immediately.`);
  } else if (ratio < 0.8 && totalBilled > 0) {
    status = 'Moderate';
    insights.push(`📊 *Collection Reminder:* You have collected *${(ratio * 100).toFixed(0)}%* of your billed revenue. Following up on unpaid invoices will improve your cash reserves.`);
  } else {
    insights.push(`✅ *Healthy Financials:* Your collection rate is strong (*${(ratio * 100).toFixed(0)}%*). You have successfully collected *${formatCurrency(totalIncome)}* in cash flow.`);
  }

  // Invoice insights
  if (unpaidInvoices.length > 0) {
    insights.push(`💸 *Outstanding Receivables:* You have *${unpaidInvoices.length}* unpaid invoices totaling *${formatCurrency(unpaidTotal)}*. Sending payment links and WhatsApp reminders to clients could accelerate collections.`);
    
    // Suggest follow-up with the oldest/largest invoice
    const keyInvoice = unpaidInvoices.sort((a, b) => b.total - a.total)[0];
    insights.push(`⏰ *Collection Priority:* Invoice *${keyInvoice.invoiceNumber}* for *${keyInvoice.customerName}* has an outstanding balance of *${formatCurrency(keyInvoice.total)}*. We recommend reaching out.`);
  }

  // Savings recommendations
  insights.push(`💡 *Growth Recommendation:* Set aside 15% of your collected revenue (*${formatCurrency(balance > 0 ? balance * 0.15 : 1000)}*) into a backup capital fund to manage seasonal cash flow dips.`);

  return {
    summary: {
      totalIncome,
      totalExpenses,
      balance,
      unpaidInvoicesCount: unpaidInvoices.length,
      unpaidInvoicesAmount: unpaidTotal,
      healthStatus: status
    },
    insights
  };
};

// 2. Conversational Chat Assistant Simulation
const simulateChatResponse = (message, invoices) => {
  const msg = message.toLowerCase();
  
  const paidInvoices = invoices.filter(i => i.status === 'Paid');
  const unpaidInvoices = invoices.filter(i => i.status === 'Unpaid' || i.status === 'Overdue');
  const totalBilled = invoices.reduce((sum, i) => sum + i.total, 0);
  const totalIncome = paidInvoices.reduce((sum, i) => sum + i.total, 0);
  const unpaidTotal = unpaidInvoices.reduce((sum, i) => sum + i.total, 0);

  if (msg.includes('income') || msg.includes('earn') || msg.includes('revenue') || msg.includes('make')) {
    return `Your total collected revenue from paid invoices is *${formatCurrency(totalIncome)}* across *${paidInvoices.length}* paid invoices.`;
  }
  
  if (msg.includes('expense') || msg.includes('spend') || msg.includes('cost') || msg.includes('buy')) {
    return `Expense tracking is not active in this system. I can help summarize invoices, collections, and outstanding billing.`;
  }

  if (msg.includes('balance') || msg.includes('profit') || msg.includes('cash flow') || msg.includes('leftover')) {
    return `Your collected billing is *${formatCurrency(totalIncome)}* out of a total billed amount of *${formatCurrency(totalBilled)}*.`;
  }

  if (msg.includes('invoice') || msg.includes('unpaid') || msg.includes('due') || msg.includes('bill')) {
    if (unpaidInvoices.length === 0) {
      return `All clear! You currently have no outstanding or overdue invoices. Great job!`;
    }
    const list = unpaidInvoices.slice(0, 3).map(i => `• Invoice *${i.invoiceNumber}* for *${i.customerName}*: *${formatCurrency(i.total)}* (Due: ${i.dueDate})`).join('\n');
    return `You have *${unpaidInvoices.length}* outstanding invoices totaling *${formatCurrency(unpaidTotal)}*.\n\n*Top Outstanding Invoices:*\n${list}\n${unpaidInvoices.length > 3 ? `...and ${unpaidInvoices.length - 3} others.` : ''}`;
  }

  if (msg.includes('help') || msg.includes('what can you do') || msg.includes('features')) {
    return `I am your AI Financial Assistant! I can help you with:\n` +
      `1. **Financial Summaries:** Ask about your "revenue", "collections", or "unpaid invoices".\n` +
      `2. **Invoice Analysis:** Ask about outstanding payments or priority collections.\n\n` +
      `How can I assist you with your accounts today?`;
  }

  return `Hello! I'm scanning your financial accounts. You currently have:\n` +
    `• Collected Revenue: *${formatCurrency(totalIncome)}*\n` +
    `• Open Receivables: *${formatCurrency(unpaidTotal)}* (from ${unpaidInvoices.length} invoices)\n\n` +
    `If you have a specific question about your invoices, collections, or customer billing, just ask (e.g. "Who has the largest unpaid invoice?")!`;
};

// --- CONTROLLER HANDLERS ---

// 1. POST /api/ai/analyze
const analyzeFinancials = async (req, res) => {
  const userId = req.user.id;

  try {
    // Fetch invoice records
    const invoices = await db.Invoice.find({ userId });

    const localAnalysis = simulateFinancialAnalysis(invoices);
    const model = getGenAIModel();

    if (!model) {
      // API Key missing: return local analysis
      console.log('Gemini API key not found. Returning local financial insights.');
      return res.json(localAnalysis);
    }

    // Run Gemini to generate a polished, highly premium set of recommendations
    const dataContext = JSON.stringify({
      summary: localAnalysis.summary,
      invoices: invoices.map(i => ({ total: i.total, status: i.status, customerName: i.customerName, dueDate: i.dueDate }))
    });

    const prompt = `You are a premium AI Chief Financial Officer (CFO). Review the following financial billing invoices of a merchant:
${dataContext}

Generate exactly 4-5 bulleted action items, collection reminders, and growth recommendations for the merchant.
Keep the advice highly specific to their actual numbers.
Use standard markdown formatting. Use HSL styling cues: emphasize with icons (like ⚠️ for critical delays, ✅ for good collections, 💸 for receivables, 💡 for growth tips).
Return exactly a JSON object matching this structure:
{
  "summary": {
    "totalIncome": number,
    "totalExpenses": number,
    "balance": number,
    "unpaidInvoicesCount": number,
    "unpaidInvoicesAmount": number,
    "healthStatus": "Good" | "Moderate" | "Critical"
  },
  "insights": [
    "Insight line 1 with markdown formatting",
    "Insight line 2 with markdown formatting",
    ...
  ]
}`;

    const result = await model.generateContent(prompt);
    let responseText = result.response.text().trim();
    if (responseText.startsWith('```')) {
      responseText = responseText.replace(/^```json\s*/, '').replace(/```\s*$/, '').trim();
    }

    const parsedData = JSON.parse(responseText);
    return res.json(parsedData);
  } catch (error) {
    console.error('Gemini Financial Analysis Error:', error.message);
    // Fallback to local analysis
    try {
      const invoices = await db.Invoice.find({ userId });
      const fallbackData = simulateFinancialAnalysis(invoices);
      return res.json(fallbackData);
    } catch (dbErr) {
      return res.status(500).json({ message: 'Error retrieving analysis logs' });
    }
  }
};

// 2. POST /api/ai/chat
const chatWithAI = async (req, res) => {
  const { message, history } = req.body;
  const userId = req.user.id;

  if (!message) {
    return res.status(400).json({ message: 'Chat message is required' });
  }

  try {
    const invoices = await db.Invoice.find({ userId });
    
    const model = getGenAIModel();
    if (!model) {
      // API Key missing: return smart simulation response
      console.log('Gemini API key not found. Returning local chat helper response.');
      const reply = simulateChatResponse(message, invoices);
      return res.json({ reply });
    }

    // Build complete context of financial database records to feed to Gemini
    const financialSummary = simulateFinancialAnalysis(invoices).summary;
    const context = `You are a premium AI accountant and CFO assistant integrated into the merchant's dashboard.
The merchant is currently logged in. Here is their LIVE database context:
- Total Collected Revenue (Paid Invoices): ${formatCurrency(financialSummary.totalIncome)}
- Open Invoices Count: ${financialSummary.unpaidInvoicesCount}
- Open Invoices Receivables Value: ${formatCurrency(financialSummary.unpaidInvoicesAmount)}

All logged invoices:
${JSON.stringify(invoices.map(i => ({ invoiceNumber: i.invoiceNumber, total: i.total, status: i.status, customerName: i.customerName, dueDate: i.dueDate })))}

Answer the user's question accurately using these records.
If they ask for stats, calculate them. If they ask generic questions, answer politely as a finance expert.
Keep responses concise, professional, and well-structured in markdown. Emphasis amounts using bold markdown.

User's message: "${message}"`;

    const chatHistory = (history || []).map(h => ({
      role: h.sender === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }]
    }));

    // Start chat session with history if available
    const chat = model.startChat({
      history: chatHistory
    });

    const response = await chat.sendMessage(context);
    return res.json({ reply: response.response.text() });
  } catch (error) {
    console.error('Gemini Chat Error:', error.message);
    try {
      const invoices = await db.Invoice.find({ userId });
      const backupResponse = simulateChatResponse(message, invoices);
      return res.json({ reply: backupResponse });
    } catch (dbErr) {
      return res.status(500).json({ message: 'Error running chat service' });
    }
  }
};

module.exports = {
  analyzeFinancials,
  chatWithAI
};
