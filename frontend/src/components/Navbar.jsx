import React, { useState } from 'react';
import {
  Database,
  FileText,
  Upload,
  Sparkles,
  RefreshCw,
  LogIn,
  LogOut,
  Shield,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  MoreVertical,
} from 'lucide-react';

export default function Navbar({
  isConnected,
  docCount,
  onOpenUpload,
  onRefreshDocs,
  selectedDoc,
  currentUser,
  onOpenAuth,
  onLogout,
  onOpenAdmin,
  isSidebarOpen,
  onToggleSidebar,
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isAdmin =
    currentUser?.role === 'admin' ||
    currentUser?.is_admin === true ||
    currentUser?.email === 'admin@example.com';

  return (
    <header
      style={{
        height: '64px',
        borderBottom: '1px solid #1E293B',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1rem',
        zIndex: 50,
        backgroundColor: '#0F172A',
        color: '#F8FAFC',
        position: 'relative',
        flexShrink: 0,
      }}
    >
      {/* Left: Sidebar Toggle & Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        <button
          onClick={onToggleSidebar}
          className="btn-chrome"
          title={isSidebarOpen ? 'Hide Document Sidebar' : 'Show Document Sidebar'}
          style={{ padding: '0.4rem' }}
        >
          {isSidebarOpen ? (
            <PanelLeftClose style={{ width: '17px', height: '17px', color: '#94A3B8' }} />
          ) : (
            <PanelLeftOpen style={{ width: '17px', height: '17px', color: '#818CF8' }} />
          )}
        </button>

        {/* Primary Indigo Logo Mark */}
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '9px',
            backgroundColor: '#4F46E5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Sparkles style={{ width: '18px', height: '18px', color: '#ffffff' }} />
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <h1
              style={{
                fontSize: '1.08rem',
                fontWeight: 700,
                color: '#F8FAFC',
                letterSpacing: '-0.02em',
                whiteSpace: 'nowrap',
              }}
            >
              IntelliDoc-AI
            </h1>
            <span
              className="desktop-only"
              style={{
                fontSize: '0.66rem',
                fontWeight: 600,
                padding: '0.12rem 0.45rem',
                borderRadius: '9999px',
                backgroundColor: 'rgba(13, 148, 136, 0.2)',
                color: '#5EEAD4',
                border: '1px solid rgba(20, 184, 166, 0.35)',
              }}
            >
              Vector RAG
            </span>
          </div>
          <p className="desktop-only" style={{ fontSize: '0.68rem', color: '#94A3B8' }}>
            Grounded Document Intelligence
          </p>
        </div>
      </div>

      {/* Center Scope Pill (Desktop) */}
      <div className="desktop-only">
        {selectedDoc ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              backgroundColor: 'rgba(79, 70, 229, 0.22)',
              border: '1px solid rgba(99, 102, 241, 0.5)',
              padding: '0.32rem 0.8rem',
              borderRadius: '9999px',
              fontSize: '0.78rem',
              color: '#E0E7FF',
              maxWidth: '310px',
            }}
          >
            <FileText style={{ width: '13px', height: '13px', color: '#A5B4FC', flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Scope: <strong>{selectedDoc}</strong>
            </span>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              backgroundColor: '#1E293B',
              border: '1px solid #334155',
              padding: '0.32rem 0.8rem',
              borderRadius: '9999px',
              fontSize: '0.78rem',
              color: '#CBD5E1',
            }}
          >
            <Database style={{ width: '13px', height: '13px', color: '#14B8A6' }} />
            <span>
              Global Search (<strong>{docCount} PDFs</strong>)
            </span>
          </div>
        )}
      </div>

      {/* Right Actions (Desktop) */}
      <div className="desktop-only" style={{ alignItems: 'center', gap: '0.6rem' }}>
        {/* Backend Status */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            backgroundColor: '#1E293B',
            border: '1px solid #334155',
            padding: '0.34rem 0.7rem',
            borderRadius: '9999px',
            fontSize: '0.74rem',
          }}
        >
          <span className={`status-dot ${isConnected ? 'online' : 'offline'}`} />
          <span style={{ color: isConnected ? '#5EEAD4' : '#FCA5A5', fontWeight: 600 }}>
            {isConnected ? 'FastAPI Online' : 'Offline'}
          </span>
        </div>

        {/* Sync Documents */}
        <button
          onClick={onRefreshDocs}
          className="btn-chrome"
          title="Refresh indexed documents"
          style={{ padding: '0.44rem 0.6rem' }}
        >
          <RefreshCw style={{ width: '14px', height: '14px', color: '#94A3B8' }} />
        </button>

        {/* Primary Upload PDF Button (#4F46E5) */}
        <button onClick={onOpenUpload} className="btn-primary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}>
          <Upload style={{ width: '14px', height: '14px' }} />
          <span>Upload PDF</span>
        </button>

        {/* Admin Console Button */}
        <button
          onClick={onOpenAdmin}
          className="btn-chrome"
          style={{
            padding: '0.44rem 0.75rem',
            fontSize: '0.8rem',
            borderColor: isAdmin ? 'rgba(220, 38, 38, 0.5)' : '#334155',
            color: isAdmin ? '#FCA5A5' : '#CBD5E1',
          }}
          title="Admin Panel"
        >
          <Shield style={{ width: '14px', height: '14px', color: isAdmin ? '#F87171' : '#94A3B8' }} />
          <span>Admin</span>
        </button>

        {/* Auth Profile / Sign In */}
        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', borderLeft: '1px solid #1E293B', paddingLeft: '0.6rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                backgroundColor: '#1E293B',
                padding: '0.28rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid #334155',
              }}
            >
              <div
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '6px',
                  backgroundColor: isAdmin ? '#DC2626' : '#4F46E5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: '#ffffff',
                }}
              >
                {currentUser.email.charAt(0).toUpperCase()}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#F8FAFC', lineHeight: 1.15 }}>
                  {currentUser.email}
                </span>
                <span style={{ fontSize: '0.62rem', color: '#94A3B8' }}>
                  {isAdmin ? 'Admin' : currentUser.role || 'User'}
                </span>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="btn-chrome"
              title="Sign Out"
              style={{ padding: '0.44rem 0.55rem', color: '#FCA5A5' }}
            >
              <LogOut style={{ width: '14px', height: '14px' }} />
            </button>
          </div>
        ) : (
          <div style={{ borderLeft: '1px solid #1E293B', paddingLeft: '0.6rem' }}>
            <button
              onClick={() => onOpenAuth('login')}
              className="btn-chrome"
              style={{
                padding: '0.44rem 0.8rem',
                borderColor: '#4F46E5',
                color: '#E0E7FF',
                fontSize: '0.8rem',
              }}
            >
              <LogIn style={{ width: '14px', height: '14px', color: '#818CF8' }} />
              <span>Sign In</span>
            </button>
          </div>
        )}
      </div>

      {/* Right Actions (Mobile) */}
      <div className="mobile-only" style={{ alignItems: 'center', gap: '0.45rem' }}>
        {currentUser ? (
          <button
            onClick={onLogout}
            className="btn-chrome"
            style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem', color: '#FCA5A5' }}
            title="Sign Out"
          >
            <LogOut style={{ width: '13px', height: '13px' }} />
            <span>Sign Out</span>
          </button>
        ) : (
          <button
            onClick={() => onOpenAuth('login')}
            className="btn-primary"
            style={{ padding: '0.38rem 0.7rem', fontSize: '0.76rem' }}
          >
            <LogIn style={{ width: '13px', height: '13px' }} />
            <span>Sign In</span>
          </button>
        )}

        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="btn-chrome"
          style={{ padding: '0.4rem' }}
          title="Menu"
        >
          {isMobileMenuOpen ? (
            <X style={{ width: '17px', height: '17px' }} />
          ) : (
            <MoreVertical style={{ width: '17px', height: '17px' }} />
          )}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {isMobileMenuOpen && (
        <div
          className="animate-slide-up"
          style={{
            position: 'absolute',
            top: '64px',
            left: 0,
            right: 0,
            backgroundColor: '#0F172A',
            borderBottom: '1px solid #1E293B',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.7rem',
            boxShadow: '0 14px 30px rgba(15, 23, 42, 0.35)',
            zIndex: 49,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.5rem 0.75rem',
              backgroundColor: '#1E293B',
              borderRadius: '8px',
              border: '1px solid #334155',
              fontSize: '0.78rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <span className={`status-dot ${isConnected ? 'online' : 'offline'}`} />
              <span style={{ color: isConnected ? '#5EEAD4' : '#FCA5A5', fontWeight: 600 }}>
                {isConnected ? 'FastAPI Online' : 'Backend Offline'}
              </span>
            </div>
            <button
              onClick={() => {
                onRefreshDocs();
                setIsMobileMenuOpen(false);
              }}
              className="btn-chrome"
              style={{ padding: '0.25rem 0.55rem', fontSize: '0.72rem' }}
            >
              <RefreshCw style={{ width: '12px', height: '12px' }} />
              <span>Sync</span>
            </button>
          </div>

          <div
            style={{
              padding: '0.5rem 0.75rem',
              backgroundColor: '#1E293B',
              borderRadius: '8px',
              border: '1px solid #334155',
              fontSize: '0.78rem',
              color: '#CBD5E1',
            }}
          >
            {selectedDoc ? (
              <span>
                Active Scope: <strong style={{ color: '#A5B4FC' }}>{selectedDoc}</strong>
              </span>
            ) : (
              <span>
                Scope: <strong style={{ color: '#5EEAD4' }}>Global ({docCount} PDFs)</strong>
              </span>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <button
              onClick={() => {
                onOpenUpload();
                setIsMobileMenuOpen(false);
              }}
              className="btn-primary"
              style={{ padding: '0.55rem', fontSize: '0.8rem' }}
            >
              <Upload style={{ width: '14px', height: '14px' }} />
              <span>Upload PDF</span>
            </button>

            <button
              onClick={() => {
                onOpenAdmin();
                setIsMobileMenuOpen(false);
              }}
              className="btn-chrome"
              style={{ padding: '0.55rem', fontSize: '0.8rem' }}
            >
              <Shield style={{ width: '14px', height: '14px', color: isAdmin ? '#F87171' : '#94A3B8' }} />
              <span>Admin Panel</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
