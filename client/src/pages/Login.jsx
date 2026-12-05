import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, AlertCircle } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return setError('Please fill in all fields');
    }

    setError('');
    setSubmitting(true);

    const result = await login(email, password);
    setSubmitting(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.error || 'Login failed. Please try again.');
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '20px',
        position: 'relative'
      }}
    >
      {/* Decorative floating background elements */}
      <div 
        className="ai-glow-orb" 
        style={{ top: '25%', left: '30%', width: '250px', height: '250px', opacity: 0.8 }}
      />
      <div 
        className="ai-glow-orb" 
        style={{ bottom: '25%', right: '30%', width: '300px', height: '300px', background: 'radial-gradient(circle, hsla(var(--primary), 0.2) 0%, transparent 70%)', opacity: 0.6 }}
      />

      <div
        className="glass-panel animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '420px',
          padding: '40px 32px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
          zIndex: 10
        }}
      >
        {/* Brand header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--ai)))',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 'bold',
              fontSize: '1.4rem',
              boxShadow: '0 0 20px rgba(138, 75, 243, 0.5)',
              marginBottom: '16px'
            }}
          >
            A
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '0.5px' }}>
            Welcome to Antigravity
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', marginTop: '6px' }}>
            Sign in to manage your billing & invoices
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              color: 'hsl(var(--expense))',
              fontSize: '0.85rem',
              marginBottom: '24px'
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Email input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', fontWeight: 500 }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail 
                size={18} 
                style={{ 
                  position: 'absolute', 
                  left: '14px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  color: 'hsl(var(--text-muted))' 
                }} 
              />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input"
                style={{ paddingLeft: '44px' }}
                disabled={submitting}
                required
              />
            </div>
          </div>

          {/* Password input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', fontWeight: 500 }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock 
                size={18} 
                style={{ 
                  position: 'absolute', 
                  left: '14px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  color: 'hsl(var(--text-muted))' 
                }} 
              />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="glass-input"
                style={{ paddingLeft: '44px' }}
                disabled={submitting}
                required
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '14px', marginTop: '10px' }}
            disabled={submitting}
          >
            {submitting ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* Redirect Link */}
        <div style={{ textAlign: 'center', marginTop: '32px', fontSize: '0.85rem' }}>
          <span style={{ color: 'hsl(var(--text-secondary))' }}>Don't have an account? </span>
          <Link 
            to="/register" 
            style={{ 
              color: 'hsl(var(--primary))', 
              textDecoration: 'none', 
              fontWeight: 500,
              transition: 'var(--transition-smooth)'
            }}
            onMouseOver={(e) => e.target.style.filter = 'brightness(1.2)'}
            onMouseOut={(e) => e.target.style.filter = 'none'}
          >
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
