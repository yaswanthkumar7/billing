import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import { Plus, Search, Edit2, Trash2, Mail, Phone, MapPin, Building } from 'lucide-react';

const Customers = () => {
  const { token, API_URL } = useAuth();
  
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [company, setCompany] = useState('');

  // Search filter
  const [search, setSearch] = useState('');

  const fetchCustomers = async () => {
    setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCustomers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return;

    const payload = { name, email, phone, address, company };

    try {
      let res;
      if (editingId) {
        res = await fetch(`${API_URL}/customers/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch(`${API_URL}/customers`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        fetchCustomers();
        closeModal();
      }
    } catch (error) {
      console.error('Submit customer error:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deleting this customer will not delete their historical invoices, but they will be detached. Proceed?')) return;

    try {
      const res = await fetch(`${API_URL}/customers/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setCustomers(customers.filter(c => c._id !== id));
      }
    } catch (error) {
      console.error('Delete customer error:', error);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setCompany('');
    setModalOpen(true);
  };

  const openEditModal = (c) => {
    setEditingId(c._id);
    setName(c.name);
    setEmail(c.email || '');
    setPhone(c.phone || '');
    setAddress(c.address || '');
    setCompany(c.company || '');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
  };

  const filteredCustomers = customers.filter(c => {
    const term = search.toLowerCase();
    return c.name.toLowerCase().includes(term) ||
      (c.email && c.email.toLowerCase().includes(term)) ||
      (c.company && c.company.toLowerCase().includes(term));
  });

  return (
    <div className="layout-wrapper">
      <Sidebar />
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        
        <main className="main-content animate-fade-in">
          {/* Header */}
          <div className="page-header">
            <div>
              <h1 className="page-title">Client Contacts</h1>
              <p className="page-subtitle">Manage billing information and contract details for your customers</p>
            </div>
            
            <button onClick={openAddModal} className="btn btn-primary">
              <Plus size={16} />
              Add Customer
            </button>
          </div>

          {/* Search Controls */}
          <div 
            className="glass-panel" 
            style={{ 
              padding: '16px 20px', 
              marginBottom: '32px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              maxWidth: '400px'
            }}
          >
            <Search size={18} style={{ color: 'hsl(var(--text-muted))' }} />
            <input
              type="text"
              placeholder="Search by name, email, or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="glass-input"
              style={{ border: 'none', padding: '0', background: 'transparent' }}
            />
          </div>

          {/* Customers List Grid */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'hsl(var(--text-secondary))' }}>
              Loading client database...
            </div>
          ) : filteredCustomers.length > 0 ? (
            <div 
              style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
                gap: '24px' 
              }}
            >
              {filteredCustomers.map((c) => (
                <div 
                  key={c._id} 
                  className="glass-panel" 
                  style={{ 
                    padding: '24px', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    justifyContent: 'space-between',
                    position: 'relative'
                  }}
                >
                  <div>
                    {/* Header: Name and Actions */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{c.name}</h3>
                        {c.company && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'hsl(var(--text-secondary))', marginTop: '4px' }}>
                            <Building size={12} />
                            <span>{c.company}</span>
                          </div>
                        )}
                      </div>
                      
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          onClick={() => openEditModal(c)}
                          className="btn-icon" 
                          style={{ width: '28px', height: '28px' }}
                          title="Edit Details"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button 
                          onClick={() => handleDelete(c._id)}
                          className="btn-icon" 
                          style={{ width: '28px', height: '28px', color: 'hsl(var(--expense))' }}
                          title="Delete Contact"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Contact details */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '14px' }}>
                      {c.email && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Mail size={14} style={{ color: 'hsl(var(--text-muted))' }} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.email}</span>
                        </div>
                      )}
                      {c.phone && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Phone size={14} style={{ color: 'hsl(var(--text-muted))' }} />
                          <span>{c.phone}</span>
                        </div>
                      )}
                      {c.address && (
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                          <MapPin size={14} style={{ color: 'hsl(var(--text-muted))', marginTop: '2px', flexShrink: 0 }} />
                          <span style={{ display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.4 }}>{c.address}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '48px 0', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
              No clients matched your search. Click "Add Customer" to register your first billing contact!
            </div>
          )}
        </main>
      </div>

      {/* Add/Edit Modal */}
      <Modal 
        isOpen={modalOpen} 
        onClose={closeModal} 
        title={editingId ? 'Edit Client Profile' : 'Add Client Contact'}
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Name */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', fontWeight: 500 }}>
              Full Name / Business Name *
            </label>
            <input
              type="text"
              placeholder="e.g. John Doe / Acme Technologies"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="glass-input"
              required
            />
          </div>

          {/* Company */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', fontWeight: 500 }}>
              Company Name (Optional)
            </label>
            <input
              type="text"
              placeholder="Acme Corp"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="glass-input"
            />
          </div>

          {/* Email and Phone */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }} className="modal-row">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', fontWeight: 500 }}>
                Email Address
              </label>
              <input
                type="email"
                placeholder="client@acme.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input"
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', fontWeight: 500 }}>
                Phone Number
              </label>
              <input
                type="text"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="glass-input"
              />
            </div>
          </div>

          {/* Address */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', fontWeight: 500 }}>
              Physical Address (Populates Invoices)
            </label>
            <textarea
              placeholder="456 business road, city center"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="glass-input"
              rows={3}
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '12px' }}>
            <button type="button" onClick={closeModal} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Save Changes' : 'Create Customer'}
            </button>
          </div>

        </form>
      </Modal>

      <style>{`
        @media (max-width: 768px) {
          .modal-row {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Customers;
