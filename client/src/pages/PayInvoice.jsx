import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  QrCode, 
  Building,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Printer
} from 'lucide-react';

const PayInvoice = () => {
  const { invoiceId } = useParams();
  
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Payment Confirmation State
  const [paymentRef, setPaymentRef] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [success, setSuccess] = useState(false);

  // Configure target API base URL (Standard port)
  const API_URL = 'http://localhost:5000/api';

  const fetchInvoiceDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/invoices/public/${invoiceId}`);
      if (res.ok) {
        const data = await res.json();
        setInvoice(data);
        if (data.status === 'Paid') {
          setSuccess(true);
        }
      } else {
        const err = await res.json();
        setError(err.message || 'Invoice not found.');
      }
    } catch {
      setError('Connection failure. Could not load invoice.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (invoiceId) {
      fetchInvoiceDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoiceId]);

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    setConfirming(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/invoices/${invoiceId}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentRef })
      });

      if (res.ok) {
        const data = await res.json();
        setSuccess(true);
        // Refresh invoice state
        setInvoice(prev => ({ 
          ...prev, 
          status: 'Paid', 
          paymentRef: data.invoice.paymentRef,
          paymentConfirmedAt: data.invoice.paymentConfirmedAt
        }));
      } else {
        const err = await res.json();
        setError(err.message || 'Verification failed. Please check transaction ID.');
      }
    } catch {
      setError('Connection error. Could not confirm payment.');
    } finally {
      setConfirming(false);
    }
  };

  const formatCurrency = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amt);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '20px', color: '#fff' }}>
        <p style={{ fontSize: '1.1rem' }}>Loading secure checkout portal...</p>
      </div>
    );
  }

  if (error && !invoice) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '20px' }}>
        <div className="glass-panel" style={{ width: '100%', maxWidth: '450px', padding: '32px', textAlign: 'center' }}>
          <AlertCircle size={40} style={{ color: 'hsl(var(--expense))', marginBottom: '16px' }} />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' }}>Checkout Error</h2>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.9rem', marginBottom: '24px' }}>{error}</p>
          <button onClick={() => window.location.reload()} className="btn btn-secondary" style={{ width: '100%' }}>
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '40px 20px',
        position: 'relative'
      }}
    >
      {/* Dynamic Backglow Graphic */}
      <div className="ai-glow-orb" style={{ top: '20%', left: '30%', opacity: 0.6 }} />
      <div className="ai-glow-orb" style={{ bottom: '20%', right: '30%', opacity: 0.5, background: 'radial-gradient(circle, hsla(var(--invoice), 0.2) 0%, transparent 70%)' }} />

      <div
        className="glass-panel animate-fade-in"
        style={{
          width: '100%',
          maxWidth: success ? '580px' : '900px',
          padding: '40px',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.4)',
          zIndex: 10
        }}
      >
        {success ? (
          /* Payment Success & Receipt View */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div 
                style={{ 
                  width: '64px', 
                  height: '64px', 
                  borderRadius: '50%', 
                  background: 'rgba(16, 185, 129, 0.1)', 
                  border: '2px solid hsl(var(--income))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'hsl(var(--income))',
                  boxShadow: '0 0 20px rgba(16, 185, 129, 0.2)'
                }}
              >
                <CheckCircle2 size={32} />
              </div>
            </div>

            <div>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 700, letterSpacing: '-0.5px' }}>
                Payment Confirmed!
              </h1>
              <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.9rem', marginTop: '6px' }}>
                Invoice *${invoice.invoiceNumber}* has been successfully paid to *${invoice.merchant?.companyName}*.
              </p>
            </div>

            {/* Receipt Summary Details */}
            <div 
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                borderRadius: 'var(--radius-sm)',
                padding: '20px 24px',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                fontSize: '0.85rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'hsl(var(--text-secondary))' }}>Paid To:</span>
                <span style={{ fontWeight: 600 }}>{invoice.merchant?.companyName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'hsl(var(--text-secondary))' }}>Customer Name:</span>
                <span>{invoice.customerName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'hsl(var(--text-secondary))' }}>Transaction Total:</span>
                <span style={{ fontWeight: 700, color: 'hsl(var(--income))' }}>{formatCurrency(invoice.total)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '12px' }}>
                <span style={{ color: 'hsl(var(--text-secondary))' }}>Payment ID/Ref:</span>
                <span style={{ fontFamily: 'monospace' }}>{invoice.paymentRef}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'hsl(var(--text-secondary))' }}>Settlement Date:</span>
                <span>{invoice.paymentConfirmedAt ? new Date(invoice.paymentConfirmedAt).toLocaleString('en-IN') : new Date().toLocaleString()}</span>
              </div>
            </div>

            <div 
              style={{ 
                fontSize: '0.8rem', 
                color: 'hsl(var(--text-secondary))', 
                background: 'rgba(99, 102, 241, 0.05)',
                border: '1px solid rgba(99, 102, 241, 0.15)',
                padding: '12px',
                borderRadius: '4px',
                lineHeight: 1.4
              }}
            >
              🚀 **Confirmation Message:** A digital receipt / paid confirmation document has been automatically dispatched to your registered number via **WhatsApp** and **SMS**.
            </div>

            {/* Receipt Actions */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '8px' }}>
              <button onClick={() => window.print()} className="btn btn-secondary">
                <Printer size={14} />
                Print Receipt
              </button>
            </div>
          </div>
        ) : (
          /* Payment Page - Scan & Checkout */
          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '40px' }} className="split-grid">
            
            {/* Left Side: Invoice Summary */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
                <Building size={20} style={{ color: 'hsl(var(--invoice))' }} />
                <div>
                  <h3 style={{ fontSize: '0.9rem', color: 'hsl(var(--text-secondary))', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Payee Business
                  </h3>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                    {invoice.merchant?.companyName}
                  </h2>
                </div>
              </div>

              {/* Invoice Particulars */}
              <div 
                style={{ 
                  background: 'rgba(255, 255, 255, 0.01)', 
                  border: '1px solid rgba(255,255,255,0.04)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  marginBottom: '24px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'hsl(var(--text-secondary))' }}>Invoice Code:</span>
                  <span style={{ fontWeight: 600 }}>{invoice.invoiceNumber}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'hsl(var(--text-secondary))' }}>Issued Date:</span>
                  <span>{invoice.date}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'hsl(var(--text-secondary))' }}>Due Date:</span>
                  <span style={{ fontWeight: 600 }}>{invoice.dueDate}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'hsl(var(--text-secondary))' }}>Client Contact:</span>
                  <span>{invoice.customerName}</span>
                </div>
              </div>

              {/* Items Summary Table */}
              <div style={{ maxHeight: '180px', overflowY: 'auto', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', textAlign: 'left' }}>
                      <th style={{ padding: '8px 0', color: 'hsl(var(--text-secondary))' }}>Billing Item</th>
                      <th style={{ padding: '8px 0', textAlign: 'right', color: 'hsl(var(--text-secondary))' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.items.map((item, idx) => (
                      <tr key={idx}>
                        <td style={{ padding: '10px 0', color: 'hsl(var(--text-secondary))' }}>
                          {item.description} <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>x{item.quantity}</span>
                        </td>
                        <td style={{ padding: '10px 0', textAlign: 'right', fontWeight: 500 }}>
                          {formatCurrency(item.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Calculation Summary details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', textAlign: 'right' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '20px' }}>
                  <span style={{ color: 'hsl(var(--text-secondary))' }}>Tax ({invoice.taxRate}%):</span>
                  <span>{formatCurrency(invoice.taxAmount)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '20px', fontSize: '1.2rem', fontWeight: 700, color: 'hsl(var(--invoice))', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                  <span>Grand Total:</span>
                  <span>{formatCurrency(invoice.total)}</span>
                </div>
              </div>

            </div>

            {/* Right Side: QR scanning and submission form */}
            <div 
              style={{ 
                borderLeft: '1px solid rgba(255, 255, 255, 0.05)', 
                paddingLeft: '40px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              className="pay-forms-panel"
            >
              {invoice.upiUrl ? (
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  {/* QR Image */}
                  <div 
                    style={{ 
                      background: '#fff', 
                      padding: '12px', 
                      borderRadius: '8px',
                      boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
                      marginBottom: '16px'
                    }}
                  >
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(invoice.upiUrl)}`}
                      alt="Payment QR Code"
                      style={{ display: 'block', width: '160px', height: '160px' }}
                    />
                  </div>

                  {/* UPI Info */}
                  <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <QrCode size={14} style={{ color: 'hsl(var(--invoice))' }} />
                      Scan to Pay via UPI
                    </h4>
                    <p style={{ fontSize: '0.75rem', color: 'hsl(var(--text-secondary))', marginTop: '4px' }}>
                      Pay to UPI ID: <span style={{ fontWeight: 600, color: '#fff' }}>{invoice.merchant?.upiId}</span>
                    </p>
                    <p style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>
                      Payee Registered Name: {invoice.merchant?.upiName}
                    </p>

                    {/* Mobile App Trigger */}
                    <a
                      href={invoice.upiUrl}
                      className="btn btn-secondary"
                      style={{ 
                        marginTop: '12px', 
                        padding: '6px 14px', 
                        fontSize: '0.75rem', 
                        borderRadius: 'var(--radius-sm)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <Smartphone size={12} />
                      Pay via Mobile UPI App
                    </a>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: 'hsl(var(--expense))', fontSize: '0.85rem', marginBottom: '24px', padding: '16px', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.05)' }}>
                  ⚠️ UPI parameters not configured by merchant. Scan payment QR code is unavailable.
                </div>
              )}

              {/* Verify Form */}
              <form onSubmit={handleConfirmPayment} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))', fontWeight: 500 }}>
                    UPI Transaction ID / Ref No. (UTR)
                  </label>
                  <input
                    type="text"
                    placeholder="Enter 12-digit UTR ID once paid"
                    value={paymentRef}
                    onChange={(e) => setPaymentRef(e.target.value)}
                    className="glass-input"
                    style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                    required
                  />
                </div>
                
                {error && (
                  <p style={{ fontSize: '0.75rem', color: 'hsl(var(--expense))' }}>
                    ⚠️ {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn btn-success"
                  style={{ width: '100%', padding: '10px' }}
                  disabled={confirming}
                >
                  {confirming ? 'Verifying payment...' : 'Confirm UPI Payment'}
                </button>
              </form>
            </div>

          </div>
        )}
      </div>

      <style>{`
        .split-grid {
          display: grid;
        }
        @media (max-width: 768px) {
          .split-grid {
            grid-template-columns: 1fr !important;
            gap: 40px !important;
          }
          .pay-forms-panel {
            border-left: none !important;
            padding-left: 0 !important;
          }
        }
      `}</style>
    </div>
  );
};

export default PayInvoice;
