import React, { useState, useEffect } from 'react';
import {
  LogIn,
  UserPlus,
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { loginUser, registerUser, getCurrentUser } from '../services/api';

export default function AuthModal({ isOpen, onClose, onAuthSuccess, initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const resetAndClose = () => {
    setEmail('');
    setPassword('');
    setError(null);
    setSuccessMessage(null);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      if (mode === 'register') {
        await registerUser(email, password);
        setSuccessMessage('Account created! Signing you in...');
        await loginUser(email, password);
        const user = await getCurrentUser();
        if (onAuthSuccess) onAuthSuccess(user);
        setTimeout(() => resetAndClose(), 900);
      } else {
        await loginUser(email, password);
        const user = await getCurrentUser();
        setSuccessMessage('Signed in successfully.');
        if (onAuthSuccess) onAuthSuccess(user);
        setTimeout(() => resetAndClose(), 600);
      }
    } catch (err) {
      console.error('Auth error:', err);
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (roleType = 'user') => {
    const demoEmail = roleType === 'admin' ? 'admin@example.com' : 'user@example.com';
    const demoPassword = 'password123';

    setEmail(demoEmail);
    setPassword(demoPassword);
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      if (mode === 'register') {
        try {
          await registerUser(demoEmail, demoPassword);
        } catch {
          // Ignore duplicate registration error and proceed to login
        }
      }
      await loginUser(demoEmail, demoPassword);
      const user = (await getCurrentUser()) || { email: demoEmail, role: roleType };
      setSuccessMessage(`Signed in as ${roleType.toUpperCase()}.`);
      if (onAuthSuccess) onAuthSuccess(user);
      setTimeout(() => resetAndClose(), 600);
    } catch (err) {
      setError(err.message || 'Quick demo sign-in failed. Verify FastAPI is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
      }}
      onClick={resetAndClose}
    >
      <div
        className="surface-card modal-glass-container animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '430px',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: 'var(--radius-lg)',
          padding: '1.75rem',
          position: 'relative',
          boxShadow: 'var(--shadow-modal)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={resetAndClose}
          style={{
            position: 'absolute',
            top: '1.15rem',
            right: '1.15rem',
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            padding: '0.25rem',
          }}
        >
          <X style={{ width: '20px', height: '20px' }} />
        </button>

        {/* Brand Icon & Title */}
        <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              margin: '0 auto 0.75rem auto',
              borderRadius: '12px',
              backgroundColor: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ShieldCheck style={{ width: '24px', height: '24px', color: '#ffffff' }} />
          </div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-heading)' }}>
            {mode === 'login' ? 'Sign in to IntelliDoc-AI' : 'Create an Account'}
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
            {mode === 'login'
              ? 'Access your isolated PDF library & ChromaDB retrieval'
              : 'Register to upload PDFs and ask cited questions'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          style={{
            display: 'flex',
            backgroundColor: 'var(--bg-surface-subtle)',
            border: '1px solid var(--border-color)',
            padding: '4px',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '1.25rem',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            style={{
              flex: 1,
              padding: '0.48rem',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: mode === 'login' ? 'var(--primary)' : 'transparent',
              color: mode === 'login' ? '#ffffff' : 'var(--text-secondary)',
              fontSize: '0.84rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.35rem',
            }}
          >
            <LogIn style={{ width: '14px', height: '14px' }} />
            <span>Sign In</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            style={{
              flex: 1,
              padding: '0.48rem',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: mode === 'register' ? 'var(--primary)' : 'transparent',
              color: mode === 'register' ? '#ffffff' : 'var(--text-secondary)',
              fontSize: '0.84rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.35rem',
            }}
          >
            <UserPlus style={{ width: '14px', height: '14px' }} />
            <span>Register</span>
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              padding: '0.7rem 0.9rem',
              backgroundColor: 'var(--danger-soft)',
              border: '1px solid var(--danger-border)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '1rem',
              color: 'var(--danger)',
              fontSize: '0.82rem',
            }}
          >
            <AlertCircle style={{ width: '16px', height: '16px', flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              padding: '0.7rem 0.9rem',
              backgroundColor: 'var(--accent-soft)',
              border: '1px solid var(--accent-border)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '1rem',
              color: 'var(--accent)',
              fontSize: '0.82rem',
              fontWeight: 500,
            }}
          >
            <CheckCircle2 style={{ width: '16px', height: '16px', flexShrink: 0 }} />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail
                style={{
                  position: 'absolute',
                  left: '11px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '15px',
                  height: '15px',
                  color: 'var(--text-secondary)',
                }}
              />
              <input
                type="email"
                required
                placeholder="user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.8rem 0.6rem 2.3rem',
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-main)',
                  fontSize: '0.86rem',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                style={{
                  position: 'absolute',
                  left: '11px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '15px',
                  height: '15px',
                  color: 'var(--text-secondary)',
                }}
              />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem 2.3rem 0.6rem 2.3rem',
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-main)',
                  fontSize: '0.86rem',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: '2px',
                }}
              >
                {showPassword ? <EyeOff style={{ width: '15px', height: '15px' }} /> : <Eye style={{ width: '15px', height: '15px' }} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '0.68rem', marginTop: '0.25rem' }}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" style={{ width: '15px', height: '15px' }} />
                <span>Authenticating...</span>
              </>
            ) : mode === 'login' ? (
              <>
                <LogIn style={{ width: '15px', height: '15px' }} />
                <span>Sign In</span>
              </>
            ) : (
              <>
                <UserPlus style={{ width: '15px', height: '15px' }} />
                <span>Create Account</span>
              </>
            )}
          </button>
        </form>

        {/* Demo Quick Login */}
        <div style={{ position: 'relative', margin: '1.2rem 0 0.9rem 0', textAlign: 'center' }}>
          <div style={{ height: '1px', backgroundColor: 'var(--border-color)', width: '100%' }} />
          <span
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: 'var(--bg-surface)',
              padding: '0 0.55rem',
              fontSize: '0.68rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Quick Demo Access
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => handleQuickLogin('user')}
            className="btn-secondary"
            disabled={loading}
            style={{ padding: '0.52rem', fontSize: '0.78rem' }}
          >
            <Sparkles style={{ width: '14px', height: '14px', color: 'var(--primary)' }} />
            <span>User Demo</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickLogin('admin')}
            className="btn-danger-outline"
            disabled={loading}
            style={{ padding: '0.52rem', fontSize: '0.78rem' }}
          >
            <ShieldCheck style={{ width: '14px', height: '14px', color: 'var(--danger)' }} />
            <span>Admin Demo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
