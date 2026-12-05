import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import {
  Receipt,
  Sparkles,
  RefreshCw,
  PlusCircle,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertCircle,
  Users,
  BarChart2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

// ── Helper: last N months labels ──────────────────────────────
const getLastNMonths = (n) => {
  const months = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    months.push({
      label: d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    });
  }
  return months;
};

const Dashboard = () => {
  const { token, API_URL, user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState([]);
  const [aiInsights, setAiInsights] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);

  // ── Fetch all data ────────────────────────────────────────
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const resI = await fetch(`${API_URL}/invoices`, { headers: { 'Authorization': `Bearer ${token}` } });
      if (resI.ok) setInvoices(await resI.json());
      fetchAIInsights();
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAIInsights = async () => {
    setAiLoading(true);
    try {
      const res = await fetch(`${API_URL}/ai/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAiInsights(data.insights || []);
      }
    } catch (error) {
      console.error('Error fetching AI insights:', error);
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // ── Currency formatter ────────────────────────────────────
  const fmt = (val) => new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: user?.currency || 'INR', maximumFractionDigits: 0
  }).format(val);

  // ── Invoice KPIs ──────────────────────────────────────────
  const paid    = invoices.filter(i => i.status === 'Paid');
  const unpaid  = invoices.filter(i => i.status === 'Unpaid');
  const overdue = invoices.filter(i => i.status === 'Overdue');

  const totalBilled   = invoices.reduce((s, i) => s + i.total, 0);
  const totalCollected = paid.reduce((s, i) => s + i.total, 0);
  const totalPending   = unpaid.reduce((s, i) => s + i.total, 0);
  const totalOverdue   = overdue.reduce((s, i) => s + i.total, 0);

  // ── Top 5 customers by invoice value ─────────────────────
  const customerMap = {};
  invoices.forEach(inv => {
    if (!customerMap[inv.customerName]) customerMap[inv.customerName] = { name: inv.customerName, total: 0, count: 0 };
    customerMap[inv.customerName].total += inv.total;
    customerMap[inv.customerName].count += 1;
  });
  const topCustomers = Object.values(customerMap)
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  // ── Doughnut data: invoice status ─────────────────────────
  const hasDoughnutData = paid.length > 0 || unpaid.length > 0 || overdue.length > 0;
  const doughnutData = {
    labels: ['Paid', 'Unpaid', 'Overdue'],
    datasets: [{
      data: [paid.length, unpaid.length, overdue.length],
      backgroundColor: [
        'rgba(16,185,129,0.85)',
        'rgba(245,158,11,0.85)',
        'rgba(239,68,68,0.85)'
      ],
      borderColor: [
        'rgba(16,185,129,1)',
        'rgba(245,158,11,1)',
        'rgba(239,68,68,1)'
      ],
      borderWidth: 2,
      hoverOffset: 6
    }]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: 'rgba(255,255,255,0.7)',
          padding: 16,
          font: { size: 12 },
          usePointStyle: true,
          pointStyleWidth: 8
        }
      },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${ctx.raw} invoice${ctx.raw !== 1 ? 's' : ''}`
        }
      }
    }
  };

  // ── Bar chart: last 6 months billed vs collected ──────────
  const months = getLastNMonths(6);
  const billedByMonth = {};
  const collectedByMonth = {};
  months.forEach(m => { billedByMonth[m.key] = 0; collectedByMonth[m.key] = 0; });

  invoices.forEach(inv => {
    const key = inv.date ? inv.date.substring(0, 7) : '';
    if (billedByMonth[key] !== undefined) {
      billedByMonth[key] += inv.total;
      if (inv.status === 'Paid') {
        collectedByMonth[key] += inv.total;
      }
    }
  });

  const barData = {
    labels: months.map(m => m.label),
    datasets: [
      {
        label: 'Total Billed',
        data: months.map(m => billedByMonth[m.key]),
        backgroundColor: 'rgba(138, 75, 243, 0.7)',
        borderColor: 'rgba(138, 75, 243, 1)',
        borderWidth: 1.5,
        borderRadius: 6,
        borderSkipped: false
      },
      {
        label: 'Total Collected',
        data: months.map(m => collectedByMonth[m.key]),
        backgroundColor: 'rgba(16,185,129,0.7)',
        borderColor: 'rgba(16,185,129,1)',
        borderWidth: 1.5,
        borderRadius: 6,
        borderSkipped: false
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'rgba(255,255,255,0.7)',
          font: { size: 12 },
          usePointStyle: true,
          pointStyleWidth: 8,
          padding: 12
        }
      },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ${fmt(ctx.raw)}`
        }
      }
    },
    scales: {
      x: {
        ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 11 } },
        grid: { color: 'rgba(255,255,255,0.04)' }
      },
      y: {
        ticks: {
          color: 'rgba(255,255,255,0.5)',
          font: { size: 11 },
          callback: (v) => {
            if (v >= 100000) return `₹${(v/100000).toFixed(1)}L`;
            if (v >= 1000) return `₹${(v/1000).toFixed(0)}K`;
            return `₹${v}`;
          }
        },
        grid: { color: 'rgba(255,255,255,0.06)' },
        border: { dash: [4, 4] }
      }
    }
  };

  // ── Markdown bold parser ──────────────────────────────────
  const parseMarkdown = (text) =>
    text.split('**').map((chunk, i) =>
      i % 2 === 1 ? <strong key={i} style={{ color: '#fff' }}>{chunk}</strong> : chunk
    );

  // ── Transactions totals removed ───────────────────────────

  const panelStyle = { background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 'var(--radius)', padding: '28px' };

  return (
    <div className="layout-wrapper">
      <Sidebar />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Navbar />

        <main className="main-content animate-fade-in">

          {/* ── Page Header ─────────────────────────────── */}
          <div className="page-header">
            <div>
              <h1 className="page-title">Business Overview</h1>
              <p className="page-subtitle">Live financial snapshot — invoices, cash flow and AI insights</p>
            </div>
            <button onClick={fetchDashboardData} className="btn btn-secondary" style={{ padding: '10px 18px' }} disabled={loading}>
              <RefreshCw size={14} className={loading ? 'spin' : ''} />
              Refresh
            </button>
          </div>

          {/* ── Row 1: 4 KPI Cards ───────────────────────── */}
          <div className="stats-grid" style={{ marginBottom: '24px' }}>
            <div className="glass-panel stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="stat-label">Total Billed</span>
                <Receipt size={18} style={{ color: 'hsl(var(--primary))' }} />
              </div>
              <h2 className="stat-value">{fmt(totalBilled)}</h2>
              <span className="stat-desc">{invoices.length} invoices total</span>
            </div>

            <div className="glass-panel stat-card income">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="stat-label">Collected</span>
                <CheckCircle size={18} style={{ color: 'hsl(var(--income))' }} />
              </div>
              <h2 className="stat-value" style={{ color: 'hsl(var(--income))' }}>{fmt(totalCollected)}</h2>
              <span className="stat-desc">{paid.length} paid invoices</span>
            </div>

            <div className="glass-panel stat-card invoice">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="stat-label">Pending</span>
                <Clock size={18} style={{ color: 'hsl(var(--invoice))' }} />
              </div>
              <h2 className="stat-value" style={{ color: 'hsl(var(--invoice))' }}>{fmt(totalPending)}</h2>
              <span className="stat-desc">{unpaid.length} awaiting payment</span>
            </div>

            <div className="glass-panel stat-card expense">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="stat-label">Overdue</span>
                <AlertCircle size={18} style={{ color: 'hsl(var(--expense))' }} />
              </div>
              <h2 className="stat-value" style={{ color: 'hsl(var(--expense))' }}>{fmt(totalOverdue)}</h2>
              <span className="stat-desc">{overdue.length} past due date</span>
            </div>
          </div>

          {/* ── Row 2: Doughnut + Bar Chart ──────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px', marginBottom: '24px' }} className="chart-grid">

            {/* Doughnut — Invoice Status Breakdown */}
            <div style={panelStyle}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Receipt size={16} style={{ color: 'hsl(var(--invoice))' }} />
                Invoice Status
              </h3>
              <p style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', marginBottom: '20px' }}>Breakdown by payment status</p>

              {hasDoughnutData ? (
                <div style={{ height: '220px', position: 'relative' }}>
                  <Doughnut data={doughnutData} options={doughnutOptions} />
                  {/* Centre label */}
                  <div style={{ position: 'absolute', top: '44%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{invoices.length}</div>
                    <div style={{ fontSize: '0.72rem', color: 'hsl(var(--text-muted))', marginTop: '2px' }}>Total</div>
                  </div>
                </div>
              ) : (
                <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'hsl(var(--text-muted))', fontSize: '0.88rem' }}>
                  No invoices yet
                </div>
              )}
            </div>

            {/* Bar Chart — Billed vs Collected per month */}
            <div style={panelStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BarChart2 size={16} style={{ color: 'hsl(var(--primary))' }} />
                    Revenue Overview — Last 6 Months
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', marginTop: '4px' }}>Monthly billing vs collected payments from invoices</p>
                </div>
              </div>
              <div style={{ height: '230px', marginTop: '16px' }}>
                <Bar data={barData} options={barOptions} />
              </div>
            </div>
          </div>

          {/* ── Row 3: Top Customers + AI Advisor ────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }} className="chart-grid">

            {/* Top Customers */}
            <div style={panelStyle}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Users size={16} style={{ color: 'hsl(var(--primary))' }} />
                Top Clients by Revenue
              </h3>
              <p style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', marginBottom: '20px' }}>Ranked by total invoice value</p>

              {topCustomers.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {topCustomers.map((c, idx) => {
                    const pct = totalBilled > 0 ? (c.total / totalBilled) * 100 : 0;
                    const colors = ['hsl(var(--primary))', 'hsl(var(--income))', 'hsl(var(--invoice))', 'hsl(var(--ai))', 'hsl(var(--expense))'];
                    return (
                      <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {/* Rank avatar */}
                        <div style={{
                          width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                          background: `${colors[idx]}20`,
                          border: `1.5px solid ${colors[idx]}50`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.85rem', fontWeight: 700, color: colors[idx]
                        }}>
                          {idx + 1}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                            <span style={{ fontWeight: 600, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                            <span style={{ fontWeight: 700, fontSize: '0.88rem', color: colors[idx], flexShrink: 0, marginLeft: '8px' }}>{fmt(c.total)}</span>
                          </div>
                          {/* Progress bar */}
                          <div style={{ height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${pct}%`, background: colors[idx], borderRadius: '99px', transition: 'width 0.6s ease' }} />
                          </div>
                          <span style={{ fontSize: '0.72rem', color: 'hsl(var(--text-muted))', marginTop: '3px', display: 'block' }}>
                            {c.count} invoice{c.count !== 1 ? 's' : ''} · {pct.toFixed(0)}% of total
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '32px 0', color: 'hsl(var(--text-muted))', fontSize: '0.88rem' }}>
                  No customer invoices yet
                </div>
              )}
            </div>

            {/* AI CFO Advisor */}
            <div style={{ ...panelStyle, position: 'relative', overflow: 'hidden' }}>
              <div className="ai-glow-orb" style={{ top: '-40px', right: '-40px', opacity: 0.4 }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', position: 'relative', zIndex: 1 }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={16} style={{ color: 'hsl(var(--ai))' }} />
                  AI CFO Advisor
                </h3>
                <button onClick={fetchAIInsights} disabled={aiLoading} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--ai))' }} title="Refresh insights">
                  <RefreshCw size={14} className={aiLoading ? 'spin' : ''} />
                </button>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', marginBottom: '16px', position: 'relative', zIndex: 1 }}>
                Smart insights powered by your financial data
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem', lineHeight: 1.55, position: 'relative', zIndex: 1, maxHeight: '260px', overflowY: 'auto' }}>
                {aiLoading ? (
                  <div style={{ textAlign: 'center', color: 'hsl(var(--text-muted))', padding: '24px 0' }}>
                    Analysing your accounts...
                  </div>
                ) : aiInsights.length > 0 ? (
                  aiInsights.map((insight, idx) => (
                    <div key={idx} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 'var(--radius-sm)', padding: '10px 14px' }}>
                      {parseMarkdown(insight)}
                    </div>
                  ))
                ) : (
                  <div style={{ color: 'hsl(var(--text-secondary))', fontStyle: 'italic', fontSize: '0.88rem' }}>
                    Click refresh to generate AI insights.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Row 5: Quick Actions ─────────────────────── */}
          <div style={{ ...panelStyle, padding: '20px 24px' }}>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 600, marginBottom: '14px', color: 'hsl(var(--text-secondary))' }}>Quick Actions</h3>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link to="/invoices" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                <PlusCircle size={15} /> Create Invoice
              </Link>
              <Link to="/customers" className="btn btn-secondary" style={{ textDecoration: 'none' }}>
                <PlusCircle size={15} /> Add Customer
              </Link>
              <Link to="/reports" className="btn btn-secondary" style={{ textDecoration: 'none' }}>
                <TrendingUp size={15} /> View Reports
              </Link>
            </div>
          </div>

        </main>
      </div>

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @media (max-width: 1100px) {
          .chart-grid { grid-template-columns: 1fr !important; }
          .tx-strip { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 768px) {
          .tx-strip { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
