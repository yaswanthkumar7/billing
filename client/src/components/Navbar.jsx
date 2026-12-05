import { useAuth } from '../context/AuthContext';
import { Calendar, Bell } from 'lucide-react';

const Navbar = () => {
  const { user } = useAuth();

  const getTodayDate = () => {
    return new Date().toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 40px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        background: 'rgba(13, 17, 23, 0.25)',
        backdropFilter: 'blur(10px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        marginLeft: '260px',
        transition: 'var(--transition-smooth)'
      }}
      className="navbar-header"
    >
      {/* Welcome Greeting */}
      <div>
        <p style={{ fontSize: '0.78rem', color: 'hsl(var(--text-muted))', fontWeight: 400, letterSpacing: '0.02em' }}>
          Welcome back,
        </p>
        <h2 style={{
          fontSize: '1.15rem',
          fontWeight: 700,
          marginTop: '1px',
          background: 'linear-gradient(135deg, #fff 40%, hsl(var(--text-secondary)) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          {user?.username || 'User'}
        </h2>
      </div>

      {/* Right Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Date Display */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            padding: '8px 16px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.82rem',
            color: 'hsl(var(--text-secondary))'
          }}
        >
          <Calendar size={13} />
          <span>{getTodayDate()}</span>
        </div>

        {/* Notification bell */}
        <button
          style={{
            width: '38px',
            height: '38px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'hsl(var(--text-secondary))',
            transition: 'var(--transition-smooth)'
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'}
          title="Notifications"
        >
          <Bell size={15} />
        </button>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .navbar-header {
            margin-left: 80px !important;
            padding: 16px 24px !important;
          }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
