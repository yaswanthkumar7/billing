/**
 * shareController.js
 * Simulates WhatsApp & SMS APIs for sharing invoices and sending payment receipts.
 * Logs payloads to console representing third-party gateway integrations (like Twilio, WhatsApp Business API).
 */

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(amount);
};

// Simulation of sending a WhatsApp message
const sendWhatsAppSim = (phone, text) => {
  console.log('\n======================================================================');
  console.log('📱 SIMULATED WHATSAPP DISPATCH');
  console.log(`To: ${phone}`);
  console.log('Payload Type: WhatsApp Business API (Template Message)');
  console.log('----------------------------------------------------------------------');
  console.log(text);
  console.log('======================================================================\n');
  return true;
};

// Simulation of sending an SMS
const sendSMSSim = (phone, text) => {
  console.log('\n======================================================================');
  console.log('💬 SIMULATED SMS DISPATCH');
  console.log(`To: ${phone}`);
  console.log('Payload Type: SMS Gateway (e.g., Twilio API / DLT Approved Template)');
  console.log('----------------------------------------------------------------------');
  console.log(text);
  console.log('======================================================================\n');
  return true;
};

// 1. Send Invoice Share WhatsApp
const sendInvoiceWhatsApp = async (merchant, customer, invoice, payPageUrl) => {
  const text = `Hello *${customer.name}*,\n\n` +
    `Your invoice *${invoice.invoiceNumber}* from *${merchant.companyName || merchant.username}* is ready.\n\n` +
    `*Invoice Details:*\n` +
    `• Date: ${invoice.date}\n` +
    `• Due Date: ${invoice.dueDate}\n` +
    `• Amount Due: *${formatCurrency(invoice.total)}*\n\n` +
    `Please scan and pay instantly using any UPI app by clicking the link below:\n` +
    `🔗 Pay Link: ${payPageUrl}\n\n` +
    `Thank you for your business!\n` +
    `_${merchant.companyName || merchant.username}_`;

  return sendWhatsAppSim(customer.phone || 'N/A', text);
};

// 2. Send Invoice Share SMS
const sendInvoiceSMS = async (merchant, customer, invoice, payPageUrl) => {
  const text = `Dear ${customer.name}, your invoice ${invoice.invoiceNumber} from ${merchant.companyName || merchant.username} of ${formatCurrency(invoice.total)} is due on ${invoice.dueDate}. Pay instantly via UPI here: ${payPageUrl}`;

  return sendSMSSim(customer.phone || 'N/A', text);
};

// 3. Send Payment Receipt WhatsApp (Post-Payment)
const sendReceiptWhatsApp = async (merchant, customer, invoice) => {
  const text = `✅ *Payment Received!* \n\n` +
    `Hello *${customer.name}*,\n\n` +
    `Thank you for your payment. We have received *${formatCurrency(invoice.total)}* for invoice *${invoice.invoiceNumber}*.\n\n` +
    `*Transaction Summary:*\n` +
    `• Invoice No: ${invoice.invoiceNumber}\n` +
    `• Paid Amount: *${formatCurrency(invoice.total)}*\n` +
    `• Status: *Paid*\n` +
    `• Date: ${new Date().toLocaleDateString('en-IN')}\n` +
    `• Payment Ref: ${invoice.paymentRef || 'UPI Transaction ID'}\n\n` +
    `Your digital receipt is now generated and updated in our dashboard. You can download the PDF receipt here: (Simulated Receipt Link).\n\n` +
    `Best regards,\n` +
    `*${merchant.companyName || merchant.username}*`;

  return sendWhatsAppSim(customer.phone || 'N/A', text);
};

// 4. Send Payment Receipt SMS (Post-Payment)
const sendReceiptSMS = async (merchant, customer, invoice) => {
  const text = `Payment Confirmed! Received ${formatCurrency(invoice.total)} from ${customer.name} for invoice ${invoice.invoiceNumber}. Status: Paid. Ref: ${invoice.paymentRef || 'N/A'}. Thank you! - ${merchant.companyName || merchant.username}`;

  return sendSMSSim(customer.phone || 'N/A', text);
};

// 5. Send Invoice Share Email
const sendInvoiceEmail = async (merchant, customer, invoice, payPageUrl) => {
  const text = `Subject: Invoice ${invoice.invoiceNumber} from ${merchant.companyName || merchant.username}\n\n` +
    `To: ${customer.email || 'N/A'}\n\n` +
    `Dear ${customer.name},\n\n` +
    `Your invoice ${invoice.invoiceNumber} from ${merchant.companyName || merchant.username} of ${formatCurrency(invoice.total)} is ready.\n\n` +
    `Please scan and pay instantly via UPI here:\n` +
    `🔗 Pay Link: ${payPageUrl}\n\n` +
    `Thank you for your business!\n` +
    `_${merchant.companyName || merchant.username}_`;

  console.log('\n======================================================================');
  console.log('📧 SIMULATED EMAIL DISPATCH');
  console.log(`To: ${customer.email || 'N/A'}`);
  console.log('Payload Type: SMTP Mail Transport Simulation');
  console.log('----------------------------------------------------------------------');
  console.log(text);
  console.log('======================================================================\n');
  return true;
};

module.exports = {
  sendInvoiceWhatsApp,
  sendInvoiceSMS,
  sendReceiptWhatsApp,
  sendReceiptSMS,
  sendInvoiceEmail
};
