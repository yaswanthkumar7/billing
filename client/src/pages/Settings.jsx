import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import {
  Save,
  CheckCircle2,
  AlertTriangle,
  Building2,
  User,
  Phone,
  MapPin,
  CreditCard,
  QrCode,
  Lock,
  Globe,
  Receipt,
  Percent,
  Mail,
  Hash,
  Info
} from 'lucide-react';

const CURRENCIES = [
  { code: 'INR', label: '₹ Indian Rupee' },
  { code: 'USD', label: '$ US Dollar' },
  { code: 'EUR', label: '€ Euro' },
  { code: 'GBP', label: '£ British Pound' },
  { code: 'AED', label: 'د.إ UAE Dirham' },
];

const sectionStyle = {
  padding: '28px 32px',
  borderBottom: '1px solid rgba(255,255,255,0.05)',
};

const labelStyle = {
  fontSize: '0.82rem',
  color: 'hsl(var(--text-secondary))',
  fontWeight: 500,
  marginBottom: '7px',
  display: 'flex',
  alignItems: 'center',
  gap: '5px',
};

const hintStyle = {
  fontSize: '0.75rem',
  color: 'hsl(var(--text-muted))',
  marginTop: '5px',
};

const SectionHeader = ({ icon: Icon, title, subtitle }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '22px' }}>
    <div style={{
      width: '34px', height: '34px', borderRadius: '8px',
      background: 'hsla(var(--primary), 0.12)',
      border: '1px solid hsla(var(--primary), 0.2)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0
    }}>
      <Icon size={16} style={{ color: 'hsl(var(--primary))' }} />
    </div>
    <div>
      <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{title}</h3>
      {subtitle && <p style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', marginTop: '2px' }}>{subtitle}</p>}
    </div>
  </div>
);

const StatusBanner = ({ section, status }) => {
  if (status.section !== section || !status.msg) return null;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '8px',
      padding: '12px 16px', borderRadius: 'var(--radius-sm)',
      marginTop: '16px', fontSize: '0.87rem',
      background: status.type === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
      border: `1px solid ${status.type === 'success' ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
      color: status.type === 'success' ? 'hsl(var(--income))' : 'hsl(var(--expense))'
    }}>
      {status.type === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
      <span>{status.msg}</span>
    </div>
  );
};

const Settings = () => {
  const { user, updateSettings, API_URL, token } = useAuth();

  // Profile
  const [username, setUsername] = useState('');
  // Business
  const [companyName, setCompanyName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  // Payment / UPI
  const [upiId, setUpiId] = useState('');
  const [upiName, setUpiName] = useState('');
  // Preferences
  const [currency, setCurrency] = useState('INR');
  const [defaultTax, setDefaultTax] = useState('');
  const [invoicePrefix, setInvoicePrefix] = useState('');
  // Password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [status, setStatus] = useState({ type: '', msg: '', section: '' });
  const [saving, setSaving] = useState('');

  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setCompanyName(user.companyName || '');
      setAddress(user.address || '');
      setPhone(user.phone || '');
      setGstNumber(user.gstNumber || '');
      setUpiId(user.upiId || '');
      setUpiName(user.upiName || '');
      setCurrency(user.currency || 'INR');
      setDefaultTax(user.defaultTax !== undefined ? String(user.defaultTax) : '');
      setInvoicePrefix(user.invoicePrefix || '');
    }
  }, [user]);

  const showStatus = (type, msg, section) => {
    setStatus({ type, msg, section });
    setTimeout(() => setStatus({ type: '', msg: '', section: '' }), 4000);
  };

  // Save profile + business + UPI + preferences in one call
  const handleSave = async (section) => {
    setSaving(section);
    const payload = {
      username, companyName, address, phone, gstNumber,
      upiId, upiName, currency,
      defaultTax: defaultTax !== '' ? parseFloat(defaultTax) : undefined,
      invoicePrefix
    };
    const result = await updateSettings(payload);
    setSaving('');
    if (result.success) {
      showStatus('success', 'Settings saved successfully!', section);
    } else {
      showStatus('error', result.error || 'Failed to save settings', section);
    }
  };

  // Change password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      return showStatus('error', 'Please fill all password fields.', 'password');
    }
    if (newPassword !== confirmPassword) {
      return showStatus('error', 'New passwords do not match.', 'password');
    }
    if (newPassword.length < 6) {
      return showStatus('error', 'New password must be at least 6 characters.', 'password');
    }
    setSaving('password');
    try {
      const res = await fetch(`${API_URL}/auth/change-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      setSaving('');
      if (res.ok) {
        setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
        showStatus('success', 'Password updated successfully!', 'password');
      } else {
        showStatus('error', data.message || 'Failed to change password', 'password');
      }
    } catch {
      setSaving('');
      showStatus('error', 'Network error. Please try again.', 'password');
    }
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
              <h1 className="page-title">
                {user?.companyName ? `${user.companyName} — Settings` : 'Account Settings'}
              </h1>
              <p className="page-subtitle">
                Manage your profile, business info, payment methods and preferences
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }} className="settings-grid">

            {/* ── LEFT COLUMN ── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

              {/* 1. Identity / Profile */}
              <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={sectionStyle}>
                  <SectionHeader icon={User} title="Your Profile" subtitle="How you appear across the app" />

                  {/* Avatar preview */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '22px' }}>
                    <div style={{
                      width: '64px', height: '64px', borderRadius: '50%',
                      background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--ai)))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.6rem', fontWeight: 700, color: '#fff', flexShrink: 0
                    }}>
                      {(companyName || username || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>{companyName || username || 'Your Name'}</p>
                      <p style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', marginTop: '3px' }}>{user?.email}</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label style={labelStyle}><User size={12} /> Display Name / Username</label>
                      <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="glass-input" placeholder="Your name" />
                      <p style={hintStyle}>This is shown in the sidebar and invoice footers</p>
                    </div>
                    <div>
                      <label style={labelStyle}><Mail size={12} /> Registered Email</label>
                      <input type="email" value={user?.email || ''} className="glass-input" disabled style={{ opacity: 0.5, cursor: 'not-allowed' }} />
                      <p style={hintStyle}>Email cannot be changed. Contact support if needed.</p>
                    </div>
                  </div>

                  <button className="btn btn-primary" style={{ marginTop: '20px', padding: '10px 24px' }} onClick={() => handleSave('profile')} disabled={saving === 'profile'}>
                    <Save size={15} /> {saving === 'profile' ? 'Saving...' : 'Save Profile'}
                  </button>
                  <StatusBanner section="profile" status={status} />
                </div>
              </div>

              {/* 2. Payment / UPI */}
              <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={sectionStyle}>
                  <SectionHeader icon={QrCode} title="UPI & Payment" subtitle="Used for scan-to-pay QR on invoices" />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label style={labelStyle}><CreditCard size={12} /> UPI ID</label>
                      <input type="text" value={upiId} onChange={e => setUpiId(e.target.value)} className="glass-input" placeholder="yourname@upi" />
                    </div>
                    <div>
                      <label style={labelStyle}><User size={12} /> UPI Payee Name</label>
                      <input type="text" value={upiName} onChange={e => setUpiName(e.target.value)} className="glass-input" placeholder="Name shown on payment screen" />
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginTop: '14px', padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.14)', fontSize: '0.8rem', color: 'hsl(var(--text-secondary))' }}>
                    <Info size={13} style={{ color: 'hsl(var(--primary))', flexShrink: 0 }} />
                    UPI QR codes are auto-generated on each invoice using these details.
                  </div>

                  <button className="btn btn-primary" style={{ marginTop: '20px', padding: '10px 24px' }} onClick={() => handleSave('upi')} disabled={saving === 'upi'}>
                    <Save size={15} /> {saving === 'upi' ? 'Saving...' : 'Save Payment Info'}
                  </button>
                  <StatusBanner section="upi" status={status} />
                </div>
              </div>

              {/* 3. Change Password */}
              <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={sectionStyle}>
                  <SectionHeader icon={Lock} title="Change Password" subtitle="Keep your account secure" />
                  <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label style={labelStyle}><Lock size={12} /> Current Password</label>
                      <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="glass-input" placeholder="••••••••" />
                    </div>
                    <div>
                      <label style={labelStyle}><Lock size={12} /> New Password</label>
                      <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="glass-input" placeholder="Min. 6 characters" />
                    </div>
                    <div>
                      <label style={labelStyle}><Lock size={12} /> Confirm New Password</label>
                      <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="glass-input" placeholder="Re-enter new password" />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '10px 24px' }} disabled={saving === 'password'}>
                      <Lock size={15} /> {saving === 'password' ? 'Updating...' : 'Update Password'}
                    </button>
                  </form>
                  <StatusBanner section="password" status={status} />
                </div>
              </div>

            </div>

            {/* ── RIGHT COLUMN ── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

              {/* 4. Business Info */}
              <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={sectionStyle}>
                  <SectionHeader icon={Building2} title="Business Profile" subtitle="Appears on all invoices you generate" />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label style={labelStyle}><Building2 size={12} /> Company / Business Name</label>
                      <input type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} className="glass-input" placeholder="e.g. Acme Technologies Pvt. Ltd." />
                      <p style={hintStyle}>Shown in sidebar header and on invoice letterhead</p>
                    </div>
                    <div>
                      <label style={labelStyle}><Phone size={12} /> Business Phone</label>
                      <input type="text" value={phone} onChange={e => setPhone(e.target.value)} className="glass-input" placeholder="+91 98765 43210" />
                    </div>
                    <div>
                      <label style={labelStyle}><Hash size={12} /> GST / Tax Registration Number</label>
                      <input type="text" value={gstNumber} onChange={e => setGstNumber(e.target.value)} className="glass-input" placeholder="27AAAAA0000A1Z5" />
                      <p style={hintStyle}>Optional — printed on invoices if provided</p>
                    </div>
                    <div>
                      <label style={labelStyle}><MapPin size={12} /> Registered Business Address</label>
                      <textarea value={address} onChange={e => setAddress(e.target.value)} className="glass-input" rows={3} style={{ resize: 'vertical' }} placeholder="123 Tech Park, Phase 1, Bangalore, Karnataka 560001" />
                    </div>
                  </div>

                  <button className="btn btn-primary" style={{ marginTop: '20px', padding: '10px 24px' }} onClick={() => handleSave('business')} disabled={saving === 'business'}>
                    <Save size={15} /> {saving === 'business' ? 'Saving...' : 'Save Business Info'}
                  </button>
                  <StatusBanner section="business" status={status} />
                </div>
              </div>

              {/* 5. Invoice Preferences */}
              <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={sectionStyle}>
                  <SectionHeader icon={Receipt} title="Invoice Preferences" subtitle="Default values used when creating invoices" />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }} className="modal-row">
                      <div>
                        <label style={labelStyle}><Globe size={12} /> Currency</label>
                        <select value={currency} onChange={e => setCurrency(e.target.value)} className="glass-input">
                          {CURRENCIES.map(c => (
                            <option key={c.code} value={c.code}>{c.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label style={labelStyle}><Percent size={12} /> Default Tax Rate (%)</label>
                        <input type="number" value={defaultTax} onChange={e => setDefaultTax(e.target.value)} className="glass-input" placeholder="18" min="0" max="100" />
                        <p style={hintStyle}>Pre-filled when creating invoices</p>
                      </div>
                    </div>
                    <div>
                      <label style={labelStyle}><Receipt size={12} /> Invoice Number Prefix</label>
                      <input type="text" value={invoicePrefix} onChange={e => setInvoicePrefix(e.target.value)} className="glass-input" placeholder="INV- (default)" maxLength={10} />
                      <p style={hintStyle}>e.g. "ACME-" → invoices will be ACME-1001, ACME-1002…</p>
                    </div>
                  </div>

                  <button className="btn btn-primary" style={{ marginTop: '20px', padding: '10px 24px' }} onClick={() => handleSave('prefs')} disabled={saving === 'prefs'}>
                    <Save size={15} /> {saving === 'prefs' ? 'Saving...' : 'Save Preferences'}
                  </button>
                  <StatusBanner section="prefs" status={status} />
                </div>
              </div>

              {/* 6. Account Summary card */}
              <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={sectionStyle}>
                  <SectionHeader icon={Info} title="Account Summary" subtitle="Read-only overview of your account" />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.87rem' }}>
                    {[
                      { label: 'Registered Email', value: user?.email },
                      { label: 'Username', value: user?.username },
                      { label: 'Company Name', value: user?.companyName || '—' },
                      { label: 'GST Number', value: user?.gstNumber || '—' },
                      { label: 'UPI ID', value: user?.upiId || '—' },
                      { label: 'Currency', value: user?.currency || 'INR' },
                    ].map(row => (
                      <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '10px' }}>
                        <span style={{ color: 'hsl(var(--text-secondary))' }}>{row.label}</span>
                        <span style={{ fontWeight: 600 }}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </main>
      </div>

      <style>{`
        @media (max-width: 1100px) {
          .settings-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 768px) {
          .modal-row { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default Settings;
