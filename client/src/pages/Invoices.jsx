import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import { 
  Plus, 
  Trash2, 
  Eye, 
  Printer, 
  Share2, 
  Send,
  CheckCircle2,
  AlertCircle,
  Pencil,
  User,
  Phone,
  Mail,
  MapPin,
  Building2
} from 'lucide-react';

const Invoices = () => {
  const { token, API_URL, user } = useAuth();
  
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [builderOpen, setBuilderOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editInvoiceOpen, setEditInvoiceOpen] = useState(false);
  const [editCustomerOpen, setEditCustomerOpen] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState(null);
  const [activeCustomer, setActiveCustomer] = useState(null);

  // Invoice builder state
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [selectedCustomerInfo, setSelectedCustomerInfo] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [taxRate, setTaxRate] = useState('0');
  const [items, setItems] = useState([{ description: '', quantity: 1, price: '' }]);

  // Edit invoice state
  const [editInvNumber, setEditInvNumber] = useState('');
  const [editInvDate, setEditInvDate] = useState('');
  const [editInvDueDate, setEditInvDueDate] = useState('');
  const [editInvTaxRate, setEditInvTaxRate] = useState('');
  const [editInvStatus, setEditInvStatus] = useState('');
  const [editInvItems, setEditInvItems] = useState([]);

  // Edit customer state
  const [editCustName, setEditCustName] = useState('');
  const [editCustEmail, setEditCustEmail] = useState('');
  const [editCustPhone, setEditCustPhone] = useState('');
  const [editCustAddress, setEditCustAddress] = useState('');
  const [editCustCompany, setEditCustCompany] = useState('');

  // Sharing states
  const [sharingStatus, setSharingStatus] = useState('');
  const [sharingChannel, setSharingChannel] = useState('');

  // Saving states
  const [saving, setSaving] = useState(false);

  const fetchInvoices = async () => {
    try {
      const res = await fetch(`${API_URL}/invoices`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setInvoices(data);
      }
    } catch (error) {
      console.error('Error fetching invoices:', error);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await fetch(`${API_URL}/customers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  useEffect(() => {
    if (token) {
      setLoading(true);
      Promise.all([fetchInvoices(), fetchCustomers()]).finally(() => setLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Auto-set invoice number
  useEffect(() => {
    if (invoices.length > 0) {
      const prefix = user?.invoicePrefix || 'INV-';
      const lastInvoice = invoices[invoices.length - 1];
      const match = lastInvoice.invoiceNumber.match(/\d+/);
      if (match) {
        const nextNum = parseInt(match[0]) + 1;
        setInvoiceNumber(`${prefix}${nextNum.toString().padStart(4, '0')}`);
      } else {
        setInvoiceNumber(`${prefix}${1000 + invoices.length}`);
      }
    } else {
      const prefix = user?.invoicePrefix || 'INV-';
      setInvoiceNumber(`${prefix}1001`);
    }
    // Apply default tax from user settings
    if (user?.defaultTax) setTaxRate(String(user.defaultTax));
    const d = new Date();
    d.setDate(d.getDate() + 15);
    setDueDate(d.toISOString().split('T')[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoices, builderOpen]);

  // Auto-fill customer details when customer is selected
  const handleCustomerSelect = (id) => {
    setCustomerId(id);
    if (id) {
      const cust = customers.find(c => c._id === id);
      setSelectedCustomerInfo(cust || null);
    } else {
      setSelectedCustomerInfo(null);
    }
  };

  // Line item handlers
  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const addItem = () => setItems([...items, { description: '', quantity: 1, price: '' }]);

  const deleteItem = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, idx) => idx !== index));
  };

  // Edit invoice item handlers
  const handleEditItemChange = (index, field, value) => {
    const updated = [...editInvItems];
    updated[index][field] = value;
    setEditInvItems(updated);
  };

  const addEditItem = () => setEditInvItems([...editInvItems, { description: '', quantity: 1, price: '' }]);

  const deleteEditItem = (index) => {
    if (editInvItems.length === 1) return;
    setEditInvItems(editInvItems.filter((_, idx) => idx !== index));
  };

  // Submit new invoice
  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!invoiceNumber || !customerId || !date || !dueDate || items.some(i => !i.description || !i.price)) {
      alert('Please fill out all fields and ensure all line items have descriptions and prices.');
      return;
    }
    setSaving(true);
    const payload = {
      invoiceNumber,
      customerId,
      date,
      dueDate,
      items: items.map(i => ({ ...i, price: parseFloat(i.price) })),
      taxRate: parseFloat(taxRate)
    };
    try {
      const res = await fetch(`${API_URL}/invoices`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        await fetchInvoices();
        closeBuilder();
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to create invoice');
      }
    } catch (error) {
      console.error('Invoice create error:', error);
    } finally {
      setSaving(false);
    }
  };

  // Open edit invoice modal
  const openEditInvoice = (inv) => {
    setActiveInvoice(inv);
    setEditInvNumber(inv.invoiceNumber);
    setEditInvDate(inv.date);
    setEditInvDueDate(inv.dueDate);
    setEditInvTaxRate(String(inv.taxRate));
    setEditInvStatus(inv.status);
    setEditInvItems(inv.items.map(it => ({
      description: it.description,
      quantity: it.quantity,
      price: it.price
    })));
    setEditInvoiceOpen(true);
  };

  // Submit invoice edit
  const handleEditInvoice = async (e) => {
    e.preventDefault();
    if (!editInvNumber || !editInvDate || !editInvDueDate || editInvItems.some(i => !i.description || !i.price)) {
      alert('Please fill out all fields.');
      return;
    }
    setSaving(true);
    const payload = {
      invoiceNumber: editInvNumber,
      date: editInvDate,
      dueDate: editInvDueDate,
      taxRate: parseFloat(editInvTaxRate),
      status: editInvStatus,
      items: editInvItems.map(i => ({ ...i, price: parseFloat(i.price), quantity: parseFloat(i.quantity) }))
    };
    try {
      const res = await fetch(`${API_URL}/invoices/${activeInvoice._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        await fetchInvoices();
        setEditInvoiceOpen(false);
        setActiveInvoice(null);
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to update invoice');
      }
    } catch (error) {
      console.error('Invoice update error:', error);
    } finally {
      setSaving(false);
    }
  };



  // Submit customer edit
  const handleEditCustomer = async (e) => {
    e.preventDefault();
    if (!editCustName) {
      alert('Customer name is required.');
      return;
    }
    setSaving(true);
    const payload = {
      name: editCustName,
      email: editCustEmail,
      phone: editCustPhone,
      address: editCustAddress,
      company: editCustCompany
    };
    try {
      const res = await fetch(`${API_URL}/customers/${activeCustomer._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        await fetchCustomers();
        setEditCustomerOpen(false);
        setActiveCustomer(null);
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to update customer');
      }
    } catch (error) {
      console.error('Customer update error:', error);
    } finally {
      setSaving(false);
    }
  };

  // Delete Invoice
  const handleDeleteInvoice = async (id) => {
    if (!window.confirm('Delete this invoice? This will not revert logged payments.')) return;
    try {
      const res = await fetch(`${API_URL}/invoices/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setInvoices(invoices.filter(i => i._id !== id));
        if (activeInvoice?._id === id) closePreview();
      }
    } catch (error) {
      console.error('Delete invoice error:', error);
    }
  };

  // Share invoice
  const handleShare = async (channel) => {
    if (!activeInvoice) return;
    setSharingChannel(channel);
    setSharingStatus('sending');
    try {
      const res = await fetch(`${API_URL}/invoices/${activeInvoice._id}/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ channel })
      });
      if (res.ok) {
        setSharingStatus(`sent-${channel}`);
        setTimeout(() => { setSharingStatus(''); setSharingChannel(''); }, 3000);
      } else {
        setSharingStatus('error');
        setTimeout(() => setSharingStatus(''), 3000);
      }
    } catch {
      setSharingStatus('error');
      setTimeout(() => setSharingStatus(''), 3000);
    }
  };

  const closeBuilder = () => {
    setBuilderOpen(false);
    setItems([{ description: '', quantity: 1, price: '' }]);
    setCustomerId('');
    setTaxRate('0');
    setSelectedCustomerInfo(null);
  };

  const openPreview = (inv) => { setActiveInvoice(inv); setPreviewOpen(true); };
  const closePreview = () => { setPreviewOpen(false); setActiveInvoice(null); };

  const formatCurrency = (amt) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amt);

  const getSubtotal = () => items.reduce((sum, item) => sum + ((parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0)), 0);
  const getTaxAmount = () => (getSubtotal() * (parseFloat(taxRate) || 0)) / 100;
  const getTotal = () => getSubtotal() + getTaxAmount();

  const getEditSubtotal = () => editInvItems.reduce((sum, item) => sum + ((parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0)), 0);
  const getEditTaxAmount = () => (getEditSubtotal() * (parseFloat(editInvTaxRate) || 0)) / 100;
  const getEditTotal = () => getEditSubtotal() + getEditTaxAmount();

  // Shared label style
  const labelStyle = { fontSize: '0.82rem', color: 'hsl(var(--text-secondary))', fontWeight: 500, marginBottom: '6px', display: 'block' };
  const infoBoxStyle = {
    background: 'rgba(var(--primary-rgb, 99,102,241),0.06)',
    border: '1px solid rgba(var(--primary-rgb, 99,102,241),0.18)',
    borderRadius: 'var(--radius-sm)',
    padding: '14px 16px',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px 20px',
    fontSize: '0.85rem'
  };

  return (
    <div className="layout-wrapper">
      <Sidebar />
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        
        <main className="main-content animate-fade-in">
          {/* Page Title */}
          <div className="page-header">
            <div>
              <h1 className="page-title">Invoicing System</h1>
              <p className="page-subtitle">Generate dynamic bills, configure scan-to-pay QR codes, and share via WhatsApp</p>
            </div>
            <button onClick={() => setBuilderOpen(true)} className="btn btn-primary">
              <Plus size={16} />
              Build Invoice
            </button>
          </div>

          {/* Invoices List */}
          <div className="glass-panel" style={{ padding: '8px', overflow: 'hidden' }}>
            <div className="glass-table-container">
              {loading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'hsl(var(--text-secondary))' }}>
                  Loading invoice database...
                </div>
              ) : invoices.length > 0 ? (
                <table className="glass-table">
                  <thead>
                    <tr>
                      <th>Invoice No.</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Due Date</th>
                      <th style={{ textAlign: 'right' }}>Total</th>
                      <th style={{ textAlign: 'center' }}>Status</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv) => (
                      <tr key={inv._id}>
                        <td style={{ fontWeight: 600 }}>{inv.invoiceNumber}</td>
                        <td style={{ fontWeight: 500 }}>{inv.customerName}</td>
                        <td style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.85rem' }}>{inv.date}</td>
                        <td style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.85rem' }}>{inv.dueDate}</td>
                        <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatCurrency(inv.total)}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span className={`badge badge-${inv.status.toLowerCase()}`}>{inv.status}</span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                            <button onClick={() => openPreview(inv)} className="btn-icon" style={{ width: '28px', height: '28px' }} title="Preview Invoice">
                              <Eye size={12} />
                            </button>
                            <button onClick={() => openEditInvoice(inv)} className="btn-icon" style={{ width: '28px', height: '28px', color: 'hsl(var(--primary))' }} title="Edit Invoice">
                              <Pencil size={12} />
                            </button>
                            <button onClick={() => handleDeleteInvoice(inv._id)} className="btn-icon" style={{ width: '28px', height: '28px', color: 'hsl(var(--expense))' }} title="Delete Invoice">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ textAlign: 'center', padding: '48px 0', color: 'hsl(var(--text-muted))' }}>
                  No invoices created yet. Click "Build Invoice" to start billing clients!
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* ── CREATE INVOICE MODAL ── */}
      <Modal isOpen={builderOpen} onClose={closeBuilder} title="Create Customer Invoice">
        <form onSubmit={handleCreateInvoice} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Invoice Number & Customer */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }} className="modal-row">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={labelStyle}>Invoice Code Number</label>
              <input type="text" placeholder="INV-1001" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className="glass-input" required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={labelStyle}>Client Billing Contact</label>
              <select value={customerId} onChange={(e) => handleCustomerSelect(e.target.value)} className="glass-input" required>
                <option value="">— Select Customer —</option>
                {customers.map(c => (
                  <option key={c._id} value={c._id}>{c.name}{c.company ? ` (${c.company})` : ''}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Auto-filled customer info card */}
          {selectedCustomerInfo && (
            <div style={infoBoxStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <User size={13} style={{ color: 'hsl(var(--primary))' }} />
                <span style={{ color: 'hsl(var(--text-secondary))' }}>Name:</span>
                <span style={{ fontWeight: 600 }}>{selectedCustomerInfo.name}</span>
              </div>
              {selectedCustomerInfo.company && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                  <Building2 size={13} style={{ color: 'hsl(var(--primary))' }} />
                  <span style={{ color: 'hsl(var(--text-secondary))' }}>Company:</span>
                  <span style={{ fontWeight: 500 }}>{selectedCustomerInfo.company}</span>
                </div>
              )}
              {selectedCustomerInfo.email && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                  <Mail size={13} style={{ color: 'hsl(var(--primary))' }} />
                  <span style={{ color: 'hsl(var(--text-secondary))' }}>Email:</span>
                  <span style={{ fontWeight: 500 }}>{selectedCustomerInfo.email}</span>
                </div>
              )}
              {selectedCustomerInfo.phone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                  <Phone size={13} style={{ color: 'hsl(var(--primary))' }} />
                  <span style={{ color: 'hsl(var(--text-secondary))' }}>Phone:</span>
                  <span style={{ fontWeight: 500 }}>{selectedCustomerInfo.phone}</span>
                </div>
              )}
              {selectedCustomerInfo.address && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', gridColumn: '1 / -1' }}>
                  <MapPin size={13} style={{ color: 'hsl(var(--primary))' }} />
                  <span style={{ color: 'hsl(var(--text-secondary))' }}>Address:</span>
                  <span style={{ fontWeight: 500 }}>{selectedCustomerInfo.address}</span>
                </div>
              )}
            </div>
          )}

          {/* Dates */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }} className="modal-row">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={labelStyle}>Invoice Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="glass-input" required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={labelStyle}>Payment Due Date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="glass-input" required />
            </div>
          </div>

          {/* Line Items */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              Billing Line Items
              <button type="button" onClick={addItem} className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
                <Plus size={10} /> Add Item
              </button>
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {items.map((item, index) => (
                <div key={index} style={{ display: 'grid', gridTemplateColumns: '2fr 0.5fr 1fr auto', gap: '12px', alignItems: 'center' }} className="items-row-grid">
                  <input type="text" placeholder="Item Description" value={item.description} onChange={(e) => handleItemChange(index, 'description', e.target.value)} className="glass-input" required />
                  <input type="number" placeholder="Qty" min="1" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} className="glass-input" required />
                  <input type="number" placeholder="Rate" min="0" step="0.01" value={item.price} onChange={(e) => handleItemChange(index, 'price', e.target.value)} className="glass-input" required />
                  <button type="button" onClick={() => deleteItem(index)} className="btn-icon" style={{ color: 'hsl(var(--expense))', width: '36px', height: '36px' }} disabled={items.length === 1}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Tax & Totals */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '24px' }} className="totals-split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '130px' }}>
              <label style={labelStyle}>Tax Rate (%)</label>
              <input type="number" placeholder="18" min="0" max="100" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="glass-input" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'right', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '24px' }}>
                <span style={{ color: 'hsl(var(--text-secondary))' }}>Subtotal:</span>
                <span style={{ fontWeight: 500, minWidth: '100px' }}>{formatCurrency(getSubtotal())}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '24px' }}>
                <span style={{ color: 'hsl(var(--text-secondary))' }}>Tax ({taxRate}%):</span>
                <span style={{ fontWeight: 500, minWidth: '100px' }}>{formatCurrency(getTaxAmount())}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '24px', fontSize: '1.05rem', fontWeight: 700, borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px', marginTop: '4px' }}>
                <span style={{ color: 'hsl(var(--invoice))' }}>Grand Total:</span>
                <span style={{ color: 'hsl(var(--invoice))', minWidth: '100px' }}>{formatCurrency(getTotal())}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '12px' }}>
            <button type="button" onClick={closeBuilder} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Generating...' : 'Generate Invoice'}</button>
          </div>
        </form>
      </Modal>

      {/* ── EDIT INVOICE MODAL ── */}
      <Modal isOpen={editInvoiceOpen} onClose={() => { setEditInvoiceOpen(false); setActiveInvoice(null); }} title={`Edit Invoice — ${activeInvoice?.invoiceNumber}`}>
        <form onSubmit={handleEditInvoice} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Invoice number, status */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }} className="modal-row">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={labelStyle}>Invoice Number</label>
              <input type="text" value={editInvNumber} onChange={(e) => setEditInvNumber(e.target.value)} className="glass-input" required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={labelStyle}>Status</label>
              <select value={editInvStatus} onChange={(e) => setEditInvStatus(e.target.value)} className="glass-input">
                <option value="Unpaid">Unpaid</option>
                <option value="Paid">Paid</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
          </div>

          {/* Dates */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }} className="modal-row">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={labelStyle}>Invoice Date</label>
              <input type="date" value={editInvDate} onChange={(e) => setEditInvDate(e.target.value)} className="glass-input" required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={labelStyle}>Due Date</label>
              <input type="date" value={editInvDueDate} onChange={(e) => setEditInvDueDate(e.target.value)} className="glass-input" required />
            </div>
          </div>

          {/* Line Items */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              Line Items
              <button type="button" onClick={addEditItem} className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
                <Plus size={10} /> Add Item
              </button>
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {editInvItems.map((item, index) => (
                <div key={index} style={{ display: 'grid', gridTemplateColumns: '2fr 0.5fr 1fr auto', gap: '12px', alignItems: 'center' }} className="items-row-grid">
                  <input type="text" placeholder="Item Description" value={item.description} onChange={(e) => handleEditItemChange(index, 'description', e.target.value)} className="glass-input" required />
                  <input type="number" placeholder="Qty" min="1" value={item.quantity} onChange={(e) => handleEditItemChange(index, 'quantity', e.target.value)} className="glass-input" required />
                  <input type="number" placeholder="Rate" min="0" step="0.01" value={item.price} onChange={(e) => handleEditItemChange(index, 'price', e.target.value)} className="glass-input" required />
                  <button type="button" onClick={() => deleteEditItem(index)} className="btn-icon" style={{ color: 'hsl(var(--expense))', width: '36px', height: '36px' }} disabled={editInvItems.length === 1}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Tax & Totals */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '24px' }} className="totals-split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '130px' }}>
              <label style={labelStyle}>Tax Rate (%)</label>
              <input type="number" min="0" max="100" value={editInvTaxRate} onChange={(e) => setEditInvTaxRate(e.target.value)} className="glass-input" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'right', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '24px' }}>
                <span style={{ color: 'hsl(var(--text-secondary))' }}>Subtotal:</span>
                <span style={{ fontWeight: 500, minWidth: '100px' }}>{formatCurrency(getEditSubtotal())}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '24px' }}>
                <span style={{ color: 'hsl(var(--text-secondary))' }}>Tax ({editInvTaxRate}%):</span>
                <span style={{ fontWeight: 500, minWidth: '100px' }}>{formatCurrency(getEditTaxAmount())}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '24px', fontSize: '1.05rem', fontWeight: 700, borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px', marginTop: '4px' }}>
                <span style={{ color: 'hsl(var(--invoice))' }}>Grand Total:</span>
                <span style={{ color: 'hsl(var(--invoice))', minWidth: '100px' }}>{formatCurrency(getEditTotal())}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '12px' }}>
            <button type="button" onClick={() => { setEditInvoiceOpen(false); setActiveInvoice(null); }} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
          </div>
        </form>
      </Modal>

      {/* ── EDIT CUSTOMER MODAL ── */}
      <Modal isOpen={editCustomerOpen} onClose={() => { setEditCustomerOpen(false); setActiveCustomer(null); }} title={`Edit Customer — ${activeCustomer?.name}`}>
        <form onSubmit={handleEditCustomer} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }} className="modal-row">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={labelStyle}><User size={12} style={{ display: 'inline', marginRight: '4px' }} />Full Name *</label>
              <input type="text" placeholder="Customer name" value={editCustName} onChange={(e) => setEditCustName(e.target.value)} className="glass-input" required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={labelStyle}><Building2 size={12} style={{ display: 'inline', marginRight: '4px' }} />Company</label>
              <input type="text" placeholder="Company name" value={editCustCompany} onChange={(e) => setEditCustCompany(e.target.value)} className="glass-input" />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }} className="modal-row">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={labelStyle}><Mail size={12} style={{ display: 'inline', marginRight: '4px' }} />Email</label>
              <input type="email" placeholder="email@example.com" value={editCustEmail} onChange={(e) => setEditCustEmail(e.target.value)} className="glass-input" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={labelStyle}><Phone size={12} style={{ display: 'inline', marginRight: '4px' }} />Phone</label>
              <input type="tel" placeholder="+91 98765 43210" value={editCustPhone} onChange={(e) => setEditCustPhone(e.target.value)} className="glass-input" />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={labelStyle}><MapPin size={12} style={{ display: 'inline', marginRight: '4px' }} />Address</label>
            <input type="text" placeholder="Full address" value={editCustAddress} onChange={(e) => setEditCustAddress(e.target.value)} className="glass-input" />
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button type="button" onClick={() => { setEditCustomerOpen(false); setActiveCustomer(null); }} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Update Customer'}</button>
          </div>
        </form>
      </Modal>

      {/* ── INVOICE PREVIEW MODAL ── */}
      <Modal isOpen={previewOpen} onClose={closePreview} title={`Invoice ${activeInvoice?.invoiceNumber}`}>
        {activeInvoice && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Sharing Bar */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 'var(--radius-sm)', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
              <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Share2 size={14} style={{ color: 'hsl(var(--primary))' }} />
                Send Invoice:
              </span>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                {/* WhatsApp */}
                <button onClick={() => handleShare('whatsapp')} disabled={sharingStatus === 'sending'} className="btn btn-secondary"
                  style={{ padding: '6px 14px', fontSize: '0.8rem', background: sharingStatus === 'sent-whatsapp' ? 'rgba(16,185,129,0.15)' : undefined, borderColor: sharingStatus === 'sent-whatsapp' ? 'rgba(16,185,129,0.4)' : undefined, color: sharingStatus === 'sent-whatsapp' ? 'hsl(var(--income))' : undefined }}>
                  {sharingStatus === 'sent-whatsapp' ? <><CheckCircle2 size={12} /> Sent!</> : sharingStatus === 'sending' && sharingChannel === 'whatsapp' ? <><Send size={12} /> Sending...</> : <><Send size={12} style={{ color: 'hsl(var(--income))' }} /> WhatsApp</>}
                </button>
                {/* SMS */}
                <button onClick={() => handleShare('sms')} disabled={sharingStatus === 'sending'} className="btn btn-secondary"
                  style={{ padding: '6px 14px', fontSize: '0.8rem', background: sharingStatus === 'sent-sms' ? 'rgba(16,185,129,0.15)' : undefined, borderColor: sharingStatus === 'sent-sms' ? 'rgba(16,185,129,0.4)' : undefined, color: sharingStatus === 'sent-sms' ? 'hsl(var(--income))' : undefined }}>
                  {sharingStatus === 'sent-sms' ? <><CheckCircle2 size={12} /> Sent!</> : sharingStatus === 'sending' && sharingChannel === 'sms' ? <><Send size={12} /> Sending...</> : <><Send size={12} style={{ color: 'hsl(var(--invoice))' }} /> SMS</>}
                </button>
                {/* Email */}
                <button onClick={() => handleShare('email')} disabled={sharingStatus === 'sending'} className="btn btn-secondary"
                  style={{ padding: '6px 14px', fontSize: '0.8rem', background: sharingStatus === 'sent-email' ? 'rgba(16,185,129,0.15)' : undefined, borderColor: sharingStatus === 'sent-email' ? 'rgba(16,185,129,0.4)' : undefined, color: sharingStatus === 'sent-email' ? 'hsl(var(--income))' : undefined }}>
                  {sharingStatus === 'sent-email' ? <><CheckCircle2 size={12} /> Sent!</> : sharingStatus === 'sending' && sharingChannel === 'email' ? <><Send size={12} /> Sending...</> : <><Send size={12} style={{ color: 'hsl(var(--primary))' }} /> Email</>}
                </button>
              </div>
              {sharingStatus === 'error' && (
                <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'hsl(var(--expense))' }}>
                  <AlertCircle size={13} /> Failed to send. Please try again.
                </div>
              )}
            </div>{/* end sharing bar */}

            {/* Print Layout Sheet */}
            <div id="invoice-print-sheet" style={{ background: '#fff', color: '#1e293b', padding: '40px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '0.85rem', lineHeight: 1.5, position: 'relative' }}>
              {/* PAID Stamp */}
              {activeInvoice.status === 'Paid' && (
                <div style={{ position: 'absolute', top: '40px', right: '40px', border: '3px solid #10b981', color: '#10b981', transform: 'rotate(15deg)', fontSize: '1.4rem', fontWeight: 'bold', padding: '8px 24px', borderRadius: '4px', letterSpacing: '2px', opacity: 0.85, pointerEvents: 'none' }}>
                  PAID
                </div>
              )}

              {/* Merchant & Invoice details */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px' }}>
                <div>
                  <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a' }}>{user?.companyName || user?.username || 'Your Business'}</h2>
                  <p style={{ color: '#64748b', marginTop: '4px' }}>{user?.address || 'Billing address not configured'}</p>
                  <p style={{ color: '#64748b' }}>Phone: {user?.phone || 'N/A'}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>INVOICE</h2>
                  <p style={{ fontWeight: 600, color: '#0f172a', margin: '4px 0' }}>{activeInvoice.invoiceNumber}</p>
                  <p style={{ color: '#64748b' }}>Date: {activeInvoice.date}</p>
                  <p style={{ color: '#64748b' }}>Due Date: <span style={{ fontWeight: 600, color: '#0f172a' }}>{activeInvoice.dueDate}</span></p>
                </div>
              </div>

              {/* Bill To */}
              <div style={{ marginBottom: '40px', borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
                <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.05em', marginBottom: '8px' }}>Bill To:</h4>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{activeInvoice.customerName}</h3>
                <p style={{ color: '#475569', marginTop: '2px' }}>{activeInvoice.customerAddress || 'No Address'}</p>
                <p style={{ color: '#475569' }}>Email: {activeInvoice.customerEmail || 'N/A'} | Phone: {activeInvoice.customerPhone || 'N/A'}</p>
              </div>

              {/* Items Table */}
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '32px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>
                    <th style={{ padding: '8px 0', color: '#64748b' }}>Description</th>
                    <th style={{ padding: '8px 0', textAlign: 'center', color: '#64748b', width: '80px' }}>Qty</th>
                    <th style={{ padding: '8px 0', textAlign: 'right', color: '#64748b', width: '120px' }}>Rate</th>
                    <th style={{ padding: '8px 0', textAlign: 'right', color: '#64748b', width: '120px' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {activeInvoice.items.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '12px 0', color: '#1e293b', fontWeight: 500 }}>{item.description}</td>
                      <td style={{ padding: '12px 0', textAlign: 'center', color: '#475569' }}>{item.quantity}</td>
                      <td style={{ padding: '12px 0', textAlign: 'right', color: '#475569' }}>{formatCurrency(item.price)}</td>
                      <td style={{ padding: '12px 0', textAlign: 'right', color: '#1e293b', fontWeight: 600 }}>{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Summary totals */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderTop: '1px solid #cbd5e1', paddingTop: '24px' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  <p>For queries, contact: <strong>{user?.phone || 'N/A'}</strong></p>
                </div>
                <div style={{ width: '250px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>Subtotal:</span>
                    <span style={{ fontWeight: 500 }}>{formatCurrency(activeInvoice.subtotal)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>Tax ({activeInvoice.taxRate}%):</span>
                    <span style={{ fontWeight: 500 }}>{formatCurrency(activeInvoice.taxAmount)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #cbd5e1', paddingTop: '10px', marginTop: '4px', fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                    <span>Total Amount:</span>
                    <span>{formatCurrency(activeInvoice.total)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <button onClick={() => window.print()} className="btn btn-secondary">
                <Printer size={14} /> Print Invoice
              </button>
              <button onClick={closePreview} className="btn btn-secondary">Close Preview</button>
            </div>
          </div>
        )}
      </Modal>

      <style>{`
        @media (max-width: 768px) {
          .modal-row { grid-template-columns: 1fr !important; }
          .totals-split { flex-direction: column !important; gap: 16px; }
          .items-row-grid { grid-template-columns: 1fr !important; gap: 8px; }
        }
      `}</style>
    </div>
  );
};

export default Invoices;
