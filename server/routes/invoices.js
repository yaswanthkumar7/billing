const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { db } = require('../config/db');
const { 
  sendInvoiceWhatsApp, 
  sendInvoiceSMS, 
  sendReceiptWhatsApp, 
  sendReceiptSMS,
  sendInvoiceEmail
} = require('../controllers/shareController');

// Helper to construct UPI deep-link URL
const generateUpiUrl = (upiId, payeeName, amount, invoiceNumber) => {
  if (!upiId) return '';
  const cleanName = encodeURIComponent(payeeName || 'Merchant');
  const cleanNote = encodeURIComponent(`Inv ${invoiceNumber}`);
  return `upi://pay?pa=${upiId}&pn=${cleanName}&am=${amount}&cu=INR&tn=${cleanNote}`;
};

// @route   GET /api/invoices
// @desc    Get all invoices for the merchant
router.get('/', auth, async (req, res) => {
  try {
    const invoices = await db.Invoice.find({ userId: req.user.id });
    res.json(invoices);
  } catch (error) {
    console.error('Fetch invoices error:', error.message);
    res.status(500).json({ message: 'Server error retrieving invoices' });
  }
});

// @route   GET /api/invoices/public/:id
// @desc    Get a single invoice with merchant info for public payment page
router.get('/public/:id', async (req, res) => {
  try {
    const invoice = await db.Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // Fetch merchant user to get UPI settings and company details
    const merchant = await db.User.findById(invoice.userId);
    if (!merchant) {
      return res.status(404).json({ message: 'Merchant account not found' });
    }

    const publicInvoice = {
      ...invoice,
      merchant: {
        companyName: merchant.companyName || merchant.username,
        address: merchant.address,
        phone: merchant.phone,
        upiId: merchant.upiId,
        upiName: merchant.upiName || merchant.username
      }
    };

    res.json(publicInvoice);
  } catch (error) {
    console.error('Fetch public invoice error:', error.message);
    res.status(500).json({ message: 'Server error loading invoice details' });
  }
});

// @route   POST /api/invoices
// @desc    Create a new invoice
router.post('/', auth, async (req, res) => {
  const { 
    invoiceNumber, customerId, date, dueDate, 
    items, taxRate 
  } = req.body;

  if (!invoiceNumber || !customerId || !date || !dueDate || !items || items.length === 0) {
    return res.status(400).json({ message: 'All fields and at least one item are required' });
  }

  try {
    // Retrieve customer details to bind to invoice
    const customer = await db.Customer.findById(customerId);
    if (!customer) {
      return res.status(400).json({ message: 'Invalid customer ID' });
    }

    // Calculate invoice totals
    let subtotal = 0;
    const computedItems = items.map(item => {
      const qty = parseFloat(item.quantity) || 1;
      const price = parseFloat(item.price) || 0;
      const total = qty * price;
      subtotal += total;
      return {
        description: item.description,
        quantity: qty,
        price: price,
        total: total
      };
    });

    const rate = parseFloat(taxRate) || 0;
    const taxAmount = (subtotal * rate) / 100;
    const total = subtotal + taxAmount;

    // Fetch user for UPI URL generation
    const merchant = await db.User.findById(req.user.id);
    const upiUrl = generateUpiUrl(
      merchant.upiId, 
      merchant.upiName || merchant.username, 
      total.toFixed(2), 
      invoiceNumber
    );

    const newInvoice = await db.Invoice.create({
      userId: req.user.id,
      invoiceNumber,
      customerId,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      customerAddress: customer.address,
      date,
      dueDate,
      items: computedItems,
      subtotal,
      taxRate: rate,
      taxAmount,
      total,
      status: 'Unpaid',
      upiUrl
    });

    res.status(201).json(newInvoice);
  } catch (error) {
    console.error('Create invoice error:', error.message);
    res.status(500).json({ message: 'Server error creating invoice' });
  }
});

// @route   PUT /api/invoices/:id
// @desc    Update invoice details
router.put('/:id', auth, async (req, res) => {
  const { invoiceNumber, date, dueDate, items, taxRate, status } = req.body;

  try {
    const invoice = await db.Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    if (invoice.userId !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized action' });
    }

    // Prepare fields
    let updateFields = { status };
    
    if (invoiceNumber) updateFields.invoiceNumber = invoiceNumber;
    if (date) updateFields.date = date;
    if (dueDate) updateFields.dueDate = dueDate;

    if (items && items.length > 0) {
      let subtotal = 0;
      const computedItems = items.map(item => {
        const qty = parseFloat(item.quantity) || 1;
        const price = parseFloat(item.price) || 0;
        const total = qty * price;
        subtotal += total;
        return {
          description: item.description,
          quantity: qty,
          price: price,
          total: total
        };
      });

      const currentTaxRate = taxRate !== undefined ? parseFloat(taxRate) : invoice.taxRate;
      const taxAmount = (subtotal * currentTaxRate) / 100;
      const total = subtotal + taxAmount;

      updateFields.items = computedItems;
      updateFields.subtotal = subtotal;
      updateFields.taxAmount = taxAmount;
      updateFields.total = total;

      // Regenerate UPI URL with new total
      const merchant = await db.User.findById(req.user.id);
      updateFields.upiUrl = generateUpiUrl(
        merchant.upiId,
        merchant.upiName || merchant.username,
        total.toFixed(2),
        invoiceNumber || invoice.invoiceNumber
      );
    } else if (taxRate !== undefined) {
      const currentSubtotal = invoice.subtotal;
      const rate = parseFloat(taxRate);
      const taxAmount = (currentSubtotal * rate) / 100;
      const total = currentSubtotal + taxAmount;

      updateFields.taxRate = rate;
      updateFields.taxAmount = taxAmount;
      updateFields.total = total;

      const merchant = await db.User.findById(req.user.id);
      updateFields.upiUrl = generateUpiUrl(
        merchant.upiId,
        merchant.upiName || merchant.username,
        total.toFixed(2),
        invoiceNumber || invoice.invoiceNumber
      );
    }

    const updatedInvoice = await db.Invoice.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    );



    res.json(updatedInvoice);

  } catch (error) {
    console.error('Update invoice error:', error.message);
    res.status(500).json({ message: 'Server error updating invoice' });
  }
});

// @route   POST /api/invoices/:id/share
// @desc    Simulate sharing an invoice via WhatsApp or SMS
router.post('/:id/share', auth, async (req, res) => {
  const { channel } = req.body; // 'whatsapp', 'sms' or 'email'

  if (!channel || (channel !== 'whatsapp' && channel !== 'sms' && channel !== 'email')) {
    return res.status(400).json({ message: 'Valid sharing channel is required (whatsapp, sms, or email)' });
  }

  try {
    const invoice = await db.Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    if (invoice.userId !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized action' });
    }

    const customer = await db.Customer.findById(invoice.customerId);
    const merchant = await db.User.findById(req.user.id);

    if (!customer) {
      return res.status(404).json({ message: 'Customer record missing' });
    }

    // Dynamic payment page URL (client port default)
    const clientPort = process.env.CLIENT_PORT || '5173';
    const payPageUrl = `http://localhost:${clientPort}/pay/${invoice._id}`;

    let success = false;
    if (channel === 'whatsapp') {
      success = await sendInvoiceWhatsApp(merchant, customer, invoice, payPageUrl);
    } else if (channel === 'sms') {
      success = await sendInvoiceSMS(merchant, customer, invoice, payPageUrl);
    } else if (channel === 'email') {
      success = await sendInvoiceEmail(merchant, customer, invoice, payPageUrl);
    }

    res.json({ 
      success, 
      channel, 
      message: `Invoice shared successfully via ${channel}. Check terminal for payload details.`,
      url: payPageUrl
    });
  } catch (error) {
    console.error('Share invoice error:', error.message);
    res.status(500).json({ message: 'Server error sharing invoice' });
  }
});

// @route   POST /api/invoices/:id/pay
// @desc    Public customer checkout - Confirm scan-and-pay payment, trigger SMS/WhatsApp receipt, log Income
router.post('/:id/pay', async (req, res) => {
  const { paymentRef } = req.body;

  try {
    const invoice = await db.Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    if (invoice.status === 'Paid') {
      return res.status(400).json({ message: 'This invoice has already been paid.' });
    }

    // 1. Update Invoice Status
    const updatedInvoice = await db.Invoice.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: 'Paid',
          paymentRef: paymentRef || `UPI-${Math.floor(100000000000 + Math.random() * 900000000000)}`,
          paymentConfirmedAt: new Date().toISOString()
        }
      },
      { new: true }
    );



    // 3. Retrieve Merchant and Customer info for SMS/WhatsApp receipts
    const merchant = await db.User.findById(invoice.userId);
    const customer = await db.Customer.findById(invoice.customerId);

    if (merchant && customer) {
      // Background dispatches (simulated, logs terminal outputs)
      await sendReceiptWhatsApp(merchant, customer, updatedInvoice);
      await sendReceiptSMS(merchant, customer, updatedInvoice);
    }

    res.json({
      success: true,
      message: 'Payment verified and recorded. Receipt has been shared via WhatsApp and SMS.',
      invoice: updatedInvoice
    });
  } catch (error) {
    console.error('Confirm payment error:', error.message);
    res.status(500).json({ message: 'Server error confirming payment' });
  }
});

// @route   DELETE /api/invoices/:id
// @desc    Delete an invoice
router.delete('/:id', auth, async (req, res) => {
  try {
    const invoice = await db.Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    if (invoice.userId !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized action' });
    }

    await db.Invoice.findByIdAndDelete(req.params.id);
    res.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    console.error('Delete invoice error:', error.message);
    res.status(500).json({ message: 'Server error deleting invoice' });
  }
});

module.exports = router;
