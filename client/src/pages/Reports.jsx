import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { 
  Receipt,
  Calendar,
  Filter,
  FileSpreadsheet,
  CheckCircle,
  Clock,
  AlertCircle,
  Wallet
} from 'lucide-react';

const Reports = () => {
  const { token, API_URL } = useAuth();
  
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Date Filters
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'Paid', 'Unpaid', 'Overdue', 'Draft'

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/invoices`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setInvoices(data);
      }
    } catch (err) {
      console.error('Error fetching reports data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Date range helper
  const isWithinDateRange = (dateStr) => {
    if (!dateStr) return false;
    const itemDate = new Date(dateStr);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    if (start) start.setHours(0, 0, 0, 0);
    if (end) end.setHours(23, 59, 59, 999);
    itemDate.setHours(12, 0, 0, 0);
    if (start && itemDate < start) return false;
    if (end && itemDate > end) return false;
    return true;
  };

  // Filtered Invoices
  const filteredInvoices = invoices.filter(i => {
    const dateMatch = isWithinDateRange(i.date);
    const statusMatch = filterStatus === 'all' || i.status === filterStatus;
    return dateMatch && statusMatch;
  });

  // KPI Metrics from filtered invoices
  const totalBilled    = filteredInvoices.reduce((s, i) => s + i.total, 0);
  const totalCollected = filteredInvoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.total, 0);
  const totalPending   = filteredInvoices.filter(i => i.status === 'Unpaid').reduce((s, i) => s + i.total, 0);
  const totalOverdue   = filteredInvoices.filter(i => i.status === 'Overdue').reduce((s, i) => s + i.total, 0);

  const formatCurrency = (val) => new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0
  }).format(val);

  // CSV Export
  const exportToCSV = (headers, rows, filename) => {
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => {
        const s = val === null || val === undefined ? '' : String(val);
        return (s.includes(',') || s.includes('"') || s.includes('\n'))
          ? `"${s.replace(/"/g, '""')}"` : s;
      }).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportInvoices = () => {
    const headers = ['Invoice #', 'Customer', 'Email', 'Date', 'Due Date', 'Subtotal (INR)', 'Tax (%)', 'Tax (INR)', 'Total (INR)', 'Status'];
    const rows = filteredInvoices.map(i => [
      i.invoiceNumber, i.customerName, i.customerEmail || '—',
      i.date, i.dueDate,
      i.subtotal.toFixed(2), i.taxRate, i.taxAmount.toFixed(2), i.total.toFixed(2),
      i.status
    ]);
    exportToCSV(headers, rows, `invoices_report_${startDate}_to_${endDate}.csv`);
  };

  const statusColor = (status) => {
    if (status === 'Paid') return 'hsl(var(--income))';
    if (status === 'Overdue') return 'hsl(var(--expense))';
    if (status === 'Draft') return 'hsl(var(--text-secondary))';
    return 'hsl(35, 90%, 55%)';
  };

  return (
    <div className="layout-wrapper">
      <Sidebar />
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        
        <main className="main-content animate-fade-in">
          {/* Page Header */}
          <div className="page-header">
            <div>
              <h1 className="page-title">Invoice Reports</h1>
              <p className="page-subtitle">Analyse billing performance and export invoice data</p>
            </div>
            <button 
              onClick={handleExportInvoices}
              className="btn btn-primary"
              disabled={loading || filteredInvoices.length === 0}
            >
              <FileSpreadsheet size={14} />
              Export CSV
            </button>
          </div>

          {/* Filter Panel */}
          <div 
            className="glass-panel"
            style={{ 
              padding: '20px 24px',
              marginBottom: '28px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '16px',
              alignItems: 'end'
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.78rem', color: 'hsl(var(--text-secondary))', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Calendar size={11} /> Start Date
              </label>
              <input
                type="date" value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="glass-input" style={{ padding: '8px 12px', fontSize: '0.85rem' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.78rem', color: 'hsl(var(--text-secondary))', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Calendar size={11} /> End Date
              </label>
              <input
                type="date" value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="glass-input" style={{ padding: '8px 12px', fontSize: '0.85rem' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.78rem', color: 'hsl(var(--text-secondary))', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Filter size={11} /> Status
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="glass-input" style={{ padding: '8px 12px', fontSize: '0.85rem' }}
              >
                <option value="all">All Statuses</option>
                <option value="Paid">Paid</option>
                <option value="Unpaid">Unpaid</option>
                <option value="Overdue">Overdue</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="stats-grid" style={{ marginBottom: '28px' }}>
            <div className="glass-panel stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="stat-label">Total Billed</span>
                <Wallet size={18} style={{ color: 'hsl(var(--primary))' }} />
              </div>
              <h2 className="stat-value">{formatCurrency(totalBilled)}</h2>
              <span className="stat-desc">{filteredInvoices.length} invoices in range</span>
            </div>

            <div className="glass-panel stat-card income">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="stat-label">Collected</span>
                <CheckCircle size={18} style={{ color: 'hsl(var(--income))' }} />
              </div>
              <h2 className="stat-value" style={{ color: 'hsl(var(--income))' }}>{formatCurrency(totalCollected)}</h2>
              <span className="stat-desc">{filteredInvoices.filter(i => i.status === 'Paid').length} paid invoices</span>
            </div>

            <div className="glass-panel stat-card invoice">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="stat-label">Pending</span>
                <Clock size={18} style={{ color: 'hsl(var(--invoice))' }} />
              </div>
              <h2 className="stat-value" style={{ color: 'hsl(var(--invoice))' }}>{formatCurrency(totalPending)}</h2>
              <span className="stat-desc">{filteredInvoices.filter(i => i.status === 'Unpaid').length} unpaid invoices</span>
            </div>

            <div className="glass-panel stat-card expense">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="stat-label">Overdue</span>
                <AlertCircle size={18} style={{ color: 'hsl(var(--expense))' }} />
              </div>
              <h2 className="stat-value" style={{ color: 'hsl(var(--expense))' }}>{formatCurrency(totalOverdue)}</h2>
              <span className="stat-desc">{filteredInvoices.filter(i => i.status === 'Overdue').length} overdue invoices</span>
            </div>
          </div>

          {/* Invoices Table */}
          <div className="glass-panel" style={{ padding: '8px', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Receipt size={16} style={{ color: 'hsl(var(--invoice))' }} />
                Invoice Records
              </h3>
              <span style={{ fontSize: '0.82rem', color: 'hsl(var(--text-muted))' }}>
                {filteredInvoices.length} result{filteredInvoices.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="glass-table-container">
              {loading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'hsl(var(--text-secondary))' }}>
                  Loading invoices...
                </div>
              ) : filteredInvoices.length > 0 ? (
                <table className="glass-table">
                  <thead>
                    <tr>
                      <th>Invoice #</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Due Date</th>
                      <th style={{ textAlign: 'right' }}>Subtotal</th>
                      <th style={{ textAlign: 'right' }}>Tax</th>
                      <th style={{ textAlign: 'right' }}>Total</th>
                      <th style={{ textAlign: 'center' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices.map(inv => (
                      <tr key={inv._id}>
                        <td style={{ fontWeight: 600, fontSize: '0.85rem' }}>{inv.invoiceNumber}</td>
                        <td style={{ fontWeight: 500 }}>{inv.customerName}</td>
                        <td style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.85rem' }}>{inv.date}</td>
                        <td style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.85rem' }}>{inv.dueDate}</td>
                        <td style={{ textAlign: 'right', color: 'hsl(var(--text-secondary))' }}>{formatCurrency(inv.subtotal)}</td>
                        <td style={{ textAlign: 'right', color: 'hsl(var(--text-secondary))' }}>
                          {formatCurrency(inv.taxAmount)} <span style={{ fontSize: '0.75rem' }}>({inv.taxRate}%)</span>
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 600, color: 'hsl(var(--invoice))' }}>{formatCurrency(inv.total)}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{
                            padding: '3px 10px',
                            borderRadius: '999px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            background: `${statusColor(inv.status)}20`,
                            color: statusColor(inv.status),
                            border: `1px solid ${statusColor(inv.status)}40`
                          }}>
                            {inv.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ textAlign: 'center', padding: '48px 0', color: 'hsl(var(--text-muted))' }}>
                  No invoices found for the selected filters.
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Reports;
