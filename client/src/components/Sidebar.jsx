import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Receipt, 
  Users, 
  BarChart3,
  Sparkles, 
  Settings, 
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();

  return (
    <aside 
      className="glass-panel" 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        width: '260px',
        borderRadius: 0,
        borderTop: 0,
        borderLeft: 0,
        borderBottom: 0,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 100,
        padding: '24px 16px'
      }}
    >
      {/* Brand Section */}
      <div 
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '0 8px 32px 8px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
        }}
      >
        <div 
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--ai)))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold',
            fontSize: '1.2rem',
            boxShadow: '0 0 15px rgba(138, 75, 243, 0.4)'
          }}
        >
          {(user?.companyName || user?.username || 'A').charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '0.5px' }}>{user?.companyName || user?.username || 'My Business'}</h2>
          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', fontWeight: 500 }}>ACCOUNTS & BILLING</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav style={{ flex: 1, marginTop: '32px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <NavLink 
          to="/" 
          end
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink 
          to="/invoices" 
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <Receipt size={18} />
          <span>Invoices</span>
        </NavLink>


        <NavLink 
          to="/customers" 
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <Users size={18} />
          <span>Customers</span>
        </NavLink>



        <NavLink 
          to="/reports" 
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <BarChart3 size={18} />
          <span>Reports</span>
        </NavLink>

        <NavLink 
          to="/ai-assistant" 
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          style={{
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Sparkles size={18} style={{ color: 'hsl(var(--ai))' }} />
          <span style={{ fontWeight: 600 }}>AI Assistant</span>
          <span 
            className="badge" 
            style={{ 
              position: 'absolute', 
              right: '12px', 
              fontSize: '0.6rem', 
              padding: '2px 6px',
              background: 'hsla(var(--ai), 0.2)',
              color: 'hsl(var(--ai))',
              border: '1px solid hsla(var(--ai), 0.4)'
            }}
          >
            PRO
          </span>
        </NavLink>

        <NavLink 
          to="/settings" 
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <Settings size={18} />
          <span>Settings</span>
        </NavLink>
      </nav>

      {/* User Footer Profile */}
      <div 
        style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          paddingTop: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '0 8px' }}>
          <div 
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--ai)))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.95rem',
              color: '#fff',
              flexShrink: 0
            }}
          >
            {user?.username ? user.username.charAt(0).toUpperCase() : 'M'}
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <h4 style={{ fontSize: '0.82rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'hsl(var(--text-primary))' }}>
              {user?.companyName || user?.username || 'Merchant'}
            </h4>
            <p style={{ fontSize: '0.72rem', color: 'hsl(var(--text-muted))', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.email}
            </p>
          </div>
        </div>
        
        <button 
          onClick={logout}
          className="sidebar-link" 
          style={{ 
            width: '100%', 
            background: 'none', 
            border: 'none', 
            cursor: 'pointer',
            textAlign: 'left',
            color: 'hsl(var(--expense))'
          }}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>

      {/* Styled Link Injection */}
      <style>{`
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          color: hsl(var(--text-secondary));
          text-decoration: none;
          font-size: 0.95rem;
          font-weight: 500;
          border-radius: var(--radius-sm);
          transition: var(--transition-smooth);
        }

        .sidebar-link:hover {
          background: rgba(255, 255, 255, 0.03);
          color: hsl(var(--text-primary));
        }

        .sidebar-link.active {
          background: hsla(var(--primary), 0.15);
          color: hsl(var(--text-primary));
          border: 1px solid hsla(var(--primary), 0.25);
        }

        .sidebar-link.active svg {
          color: hsl(var(--primary));
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
