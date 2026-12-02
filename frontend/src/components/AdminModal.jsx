import React, { useState } from 'react';
import {
  Shield,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Database,
  FileText,
  X,
  RefreshCw,
  Loader2,
  Info,
} from 'lucide-react';
import { deleteDocument, testAdminAccess } from '../services/api';

export default function AdminModal({
  isOpen,
  onClose,
  documents = [],
  currentUser,
  onRefreshDocs,
}) {
  const [deletingDoc, setDeletingDoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [verifyingRbac, setVerifyingRbac] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const isAdmin =
    currentUser?.role === 'admin' ||
    currentUser?.is_admin === true ||
    currentUser?.email === 'admin@example.com';

  const handleVerifyRbac = async () => {
    setVerifyingRbac(true);
    setError(null);
    setMessage(null);
    try {
      const res = await testAdminAccess();
      setMessage(`RBAC Verified: ${res.email} (${res.role})`);
    } catch (err) {
      setError(err.message || 'RBAC verification failed.');
    } finally {
      setVerifyingRbac(false);
    }
  };

  const handleDelete = async (filename) => {
    if (!filename) return;

    setDeletingDoc(filename);
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      await deleteDocument(filename);
      setMessage(`Document "${filename}" and its vector embeddings were deleted.`);
      if (onRefreshDocs) await onRefreshDocs();
    } catch (err) {
      console.error('Delete error:', err);
      setError(err.message || `Failed to delete "${filename}".`);
    } finally {
      setLoading(false);
      setDeletingDoc(null);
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
        zIndex: 110,
      }}
      onClick={onClose}
    >
      <div
        className="surface-card modal-glass-container animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '640px',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: 'var(--radius-lg)',
          padding: '1.5rem',
          position: 'relative',
          boxShadow: 'var(--shadow-modal)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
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

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.35rem' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '11px',
              backgroundColor: 'var(--danger-soft)',
              border: '1px solid var(--danger-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Shield style={{ width: '22px', height: '22px', color: 'var(--danger)' }} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-heading)' }}>
                Admin Console
              </h2>
              <span className="badge badge-danger">RBAC Protected</span>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
              Verify administrator privileges and inspect indexed document storage.
            </p>
          </div>
        </div>

        {!isAdmin ? (
          <div
            style={{
              padding: '1.75rem',
              textAlign: 'center',
              backgroundColor: 'var(--danger-soft)',
              border: '1px solid var(--danger-border)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <AlertTriangle style={{ width: '36px', height: '36px', color: 'var(--danger)', margin: '0 auto 0.65rem auto' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-heading)' }}>
              Admin Privileges Required
            </h3>
            <p
              style={{
                fontSize: '0.83rem',
                color: 'var(--text-secondary)',
                maxWidth: '420px',
                margin: '0.35rem auto 1.15rem auto',
              }}
            >
              Your current session ({currentUser?.email || 'Guest'}) does not have administrator permissions.
            </p>
            <button onClick={onClose} className="btn-secondary">
              Close Console
            </button>
          </div>
        ) : (
          <>
            {message && (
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
                <span>{message}</span>
              </div>
            )}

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
                <AlertTriangle style={{ width: '16px', height: '16px', flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            {/* Summary Bar */}
            <div
              style={{
                padding: '0.9rem 1rem',
                marginBottom: '1rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-canvas)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Database style={{ width: '19px', height: '19px', color: 'var(--primary)' }} />
                <div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-heading)' }}>
                    Indexed Documents ({documents.length})
                  </span>
                  <p style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                    Stored in ChromaDB & PostgreSQL
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  onClick={handleVerifyRbac}
                  disabled={verifyingRbac}
                  className="btn-secondary"
                  style={{ fontSize: '0.76rem', padding: '0.4rem 0.7rem' }}
                >
                  {verifyingRbac ? (
                    <Loader2 className="animate-spin" style={{ width: '13px', height: '13px' }} />
                  ) : (
                    <Shield style={{ width: '13px', height: '13px', color: 'var(--accent)' }} />
                  )}
                  <span>Verify RBAC</span>
                </button>
                <button
                  onClick={onRefreshDocs}
                  className="btn-secondary"
                  style={{ fontSize: '0.76rem', padding: '0.4rem 0.7rem' }}
                >
                  <RefreshCw style={{ width: '13px', height: '13px' }} />
                  <span>Sync</span>
                </button>
              </div>
            </div>

            {/* Document List */}
            <div style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {documents.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  <FileText style={{ width: '32px', height: '32px', margin: '0 auto 0.5rem auto', opacity: 0.35 }} />
                  <p style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-heading)' }}>
                    No Indexed Documents
                  </p>
                  <p style={{ fontSize: '0.75rem', marginTop: '0.2rem' }}>
                    Upload a PDF to populate ChromaDB.
                  </p>
                </div>
              ) : (
                documents.map((doc) => (
                  <div
                    key={doc}
                    style={{
                      padding: '0.75rem 0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-surface)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                      <FileText style={{ width: '17px', height: '17px', color: 'var(--primary)', flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <p
                          style={{
                            fontSize: '0.84rem',
                            fontWeight: 600,
                            color: 'var(--text-heading)',
                            textOverflow: 'ellipsis',
                            overflow: 'hidden',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {doc}
                        </p>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                          ChromaDB Vector Index
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDelete(doc)}
                      disabled={loading && deletingDoc === doc}
                      className="btn-danger-outline"
                      style={{ flexShrink: 0 }}
                    >
                      {loading && deletingDoc === doc ? (
                        <>
                          <Loader2 className="animate-spin" style={{ width: '13px', height: '13px' }} />
                          <span>Deleting...</span>
                        </>
                      ) : (
                        <>
                          <Trash2 style={{ width: '13px', height: '13px' }} />
                          <span>Delete</span>
                        </>
                      )}
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Info Note */}
            <div
              style={{
                marginTop: '1rem',
                padding: '0.7rem 0.9rem',
                backgroundColor: 'var(--bg-canvas)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.55rem',
                fontSize: '0.76rem',
                color: 'var(--text-secondary)',
              }}
            >
              <Info style={{ width: '15px', height: '15px', color: 'var(--primary)', flexShrink: 0 }} />
              <span>
                Admin access is validated by FastAPI via JWT role verification (<code>/test-admin</code>).
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
