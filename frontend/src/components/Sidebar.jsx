import React, { useState, useRef } from 'react';
import {
  FileText,
  Search,
  Folder,
  CheckCircle2,
  Layers,
  Trash2,
  X,
  UploadCloud,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { deleteDocument, uploadDocumentWithProgress } from '../services/api';
import UploadPipelineStepper, { validatePdfFile } from './UploadPipelineStepper';
import Footer from './Footer';

export default function Sidebar({
  documents = [],
  selectedDoc,
  onSelectDoc,
  onOpenUpload,
  loading = false,
  currentUser,
  onRefreshDocs,
  onUploadSuccess,
  onRequireAuth,
  isOpen = true,
  onCloseSidebar,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingFile, setDeletingFile] = useState(null);

  // Inline drag-and-drop PDF ingestion state
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadError, setUploadError] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);

  const fileInputRef = useRef(null);

  const isAdmin =
    currentUser?.role === 'admin' ||
    currentUser?.is_admin === true ||
    currentUser?.email === 'admin@example.com';

  const filteredDocs = documents.filter((doc) =>
    doc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (e, filename) => {
    e.stopPropagation();
    if (
      !window.confirm(
        `Delete "${filename}"? This removes the document and its indexed vectors.`
      )
    ) {
      return;
    }

    setDeletingFile(filename);
    try {
      await deleteDocument(filename);
      if (selectedDoc === filename) {
        onSelectDoc(null);
      }
      if (onRefreshDocs) {
        await onRefreshDocs();
      }
    } catch (err) {
      alert(err.message || `Failed to delete document ${filename}`);
    } finally {
      setDeletingFile(null);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processPdfUpload = async (file) => {
    if (!file) return;
    setUploadError(null);
    setUploadResult(null);

    if (!currentUser) {
      setUploadError('Sign in first to upload and index PDFs.');
      return;
    }

    const validationError = validatePdfFile(file);
    if (validationError) {
      setUploadError(validationError);
      return;
    }

    setUploading(true);
    setUploadFileName(file.name);
    setUploadProgress(0);
    setUploadStage('upload');

    try {
      const responseData = await uploadDocumentWithProgress(file, {
        onProgress: (pct) => setUploadProgress(pct),
        onStageChange: (stage) => setUploadStage(stage),
      });

      setUploadResult(responseData);
      if (onUploadSuccess) {
        await onUploadSuccess(responseData);
      }
      if (responseData?.filename) {
        onSelectDoc(responseData.filename);
      }
    } catch (err) {
      setUploadError(err.message || 'Failed to ingest PDF.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (uploading) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processPdfUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processPdfUpload(e.target.files[0]);
      e.target.value = '';
    }
  };

  const clearUploadFeedback = () => {
    setUploadStage(null);
    setUploadError(null);
    setUploadResult(null);
    setUploadFileName('');
    setUploadProgress(0);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      <div
        className="mobile-backdrop"
        onClick={onCloseSidebar}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(3px)',
          zIndex: 40,
        }}
      />

      <aside
        className="sidebar-drawer chrome-scroll"
        style={{
          width: '308px',
          height: 'calc(100vh - 64px)',
          borderRight: '1px solid #1E293B',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          backgroundColor: '#0F172A',
          color: '#F8FAFC',
          zIndex: 45,
        }}
      >
        {/* Sidebar Header */}
        <div style={{ padding: '1rem 1rem 0.85rem 1rem', borderBottom: '1px solid rgba(148, 163, 184, 0.14)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Folder style={{ width: '17px', height: '17px', color: '#818CF8' }} />
              <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#F8FAFC' }}>
                Documents
              </h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  padding: '0.15rem 0.5rem',
                  borderRadius: '9999px',
                  backgroundColor: 'rgba(79, 70, 229, 0.2)',
                  color: '#A5B4FC',
                  border: '1px solid rgba(79, 70, 229, 0.4)',
                }}
              >
                {documents.length} PDFs
              </span>
              {onCloseSidebar && (
                <button
                  onClick={onCloseSidebar}
                  title="Collapse Document Sidebar"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#94A3B8',
                    cursor: 'pointer',
                    padding: '0.25rem',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <X style={{ width: '16px', height: '16px' }} />
                </button>
              )}
            </div>
          </div>

          {/* Search Input */}
          <div style={{ position: 'relative' }}>
            <Search
              style={{
                position: 'absolute',
                left: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '14px',
                height: '14px',
                color: '#64748B',
              }}
            />
            <input
              type="text"
              placeholder="Filter indexed PDFs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.5rem 0.7rem 0.5rem 2.1rem',
                backgroundColor: '#1E293B',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#F8FAFC',
                fontSize: '0.8rem',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* Inline Drag-and-Drop PDF Upload + Live Pipeline Steps */}
        <div style={{ padding: '0.85rem 0.9rem', borderBottom: '1px solid rgba(148, 163, 184, 0.14)' }}>
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => !uploading && fileInputRef.current?.click()}
            style={{
              border: dragActive
                ? '1.5px dashed #14B8A6'
                : '1.5px dashed #334155',
              backgroundColor: dragActive
                ? 'rgba(13, 148, 136, 0.14)'
                : 'rgba(30, 41, 59, 0.55)',
              borderRadius: '10px',
              padding: '0.8rem 0.75rem',
              textAlign: 'center',
              cursor: uploading ? 'default' : 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <UploadCloud
                style={{
                  width: '18px',
                  height: '18px',
                  color: dragActive ? '#14B8A6' : '#818CF8',
                  flexShrink: 0,
                }}
              />
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#F8FAFC' }}>
                {uploading ? 'Indexing PDF...' : 'Drop PDF or click to upload'}
              </span>
            </div>
            <p style={{ fontSize: '0.68rem', color: '#94A3B8', marginTop: '0.25rem' }}>
              {uploadFileName && (uploading || uploadResult)
                ? uploadFileName
                : 'Chunking 500/50 • ChromaDB (max 10 MB)'}
            </p>
          </div>

          {/* Live Steps (Upload -> Chunking 500/50 -> Embedding -> Indexed in ChromaDB) */}
          {uploadStage && (
            <div style={{ marginTop: '0.6rem' }}>
              <UploadPipelineStepper
                currentStage={uploadStage}
                uploadProgress={uploadProgress}
                hasError={!!uploadError}
                variant="dark"
                compact={true}
              />
            </div>
          )}

          {/* Upload Result Banner */}
          {uploadResult && (
            <div
              style={{
                marginTop: '0.55rem',
                padding: '0.5rem 0.65rem',
                borderRadius: '8px',
                backgroundColor: 'rgba(13, 148, 136, 0.16)',
                border: '1px solid rgba(20, 184, 166, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.4rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', minWidth: 0 }}>
                <CheckCircle2 style={{ width: '14px', height: '14px', color: '#14B8A6', flexShrink: 0 }} />
                <span style={{ fontSize: '0.72rem', color: '#99F6E4', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  Indexed {uploadResult.chunks || uploadResult.total_chunks} chunks
                </span>
              </div>
              <button
                onClick={clearUploadFeedback}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: '0.68rem' }}
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Upload Error Banner */}
          {uploadError && (
            <div
              style={{
                marginTop: '0.55rem',
                padding: '0.5rem 0.65rem',
                borderRadius: '8px',
                backgroundColor: 'rgba(220, 38, 38, 0.16)',
                border: '1px solid rgba(220, 38, 38, 0.45)',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '0.4rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem', minWidth: 0 }}>
                <AlertCircle style={{ width: '14px', height: '14px', color: '#FCA5A5', flexShrink: 0, marginTop: '1px' }} />
                <span style={{ fontSize: '0.72rem', color: '#FECACA', lineHeight: 1.35 }}>
                  {uploadError}
                  {!currentUser && onRequireAuth && (
                    <>
                      {' '}
                      <button
                        type="button"
                        onClick={onRequireAuth}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#FFFFFF',
                          textDecoration: 'underline',
                          fontWeight: 600,
                          cursor: 'pointer',
                          fontSize: '0.72rem',
                        }}
                      >
                        Sign in
                      </button>
                    </>
                  )}
                </span>
              </div>
              <button
                onClick={clearUploadFeedback}
                style={{ background: 'none', border: 'none', color: '#FCA5A5', cursor: 'pointer' }}
              >
                <X style={{ width: '13px', height: '13px' }} />
              </button>
            </div>
          )}
        </div>

        {/* Retrieval Scope Header */}
        <div style={{ padding: '0.75rem 0.9rem 0.35rem 0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.67rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748B' }}>
            Retrieval Scope
          </span>
          <button
            onClick={onOpenUpload}
            style={{
              background: 'none',
              border: 'none',
              color: '#818CF8',
              fontSize: '0.7rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            + Upload Modal
          </button>
        </div>

        {/* All Documents Scope Button */}
        <div style={{ padding: '0 0.75rem' }}>
          <button
            onClick={() => onSelectDoc(null)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.65rem 0.75rem',
              borderRadius: '8px',
              border: selectedDoc === null ? '1px solid #4F46E5' : '1px solid transparent',
              backgroundColor: selectedDoc === null ? '#4F46E5' : 'transparent',
              color: selectedDoc === null ? '#FFFFFF' : '#CBD5E1',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 0.16s ease',
              marginBottom: '0.35rem',
            }}
            onMouseEnter={(e) => {
              if (selectedDoc === null) e.currentTarget.style.backgroundColor = '#4338CA';
              else e.currentTarget.style.backgroundColor = '#1E293B';
            }}
            onMouseLeave={(e) => {
              if (selectedDoc === null) e.currentTarget.style.backgroundColor = '#4F46E5';
              else e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Layers style={{ width: '15px', height: '15px', color: selectedDoc === null ? '#FFFFFF' : '#14B8A6' }} />
              <div>
                <p style={{ fontSize: '0.82rem', fontWeight: 600, lineHeight: 1.25 }}>All Documents</p>
                <p style={{ fontSize: '0.68rem', color: selectedDoc === null ? '#E0E7FF' : '#64748B' }}>
                  Global ChromaDB search
                </p>
              </div>
            </div>
            {selectedDoc === null && (
              <CheckCircle2 style={{ width: '15px', height: '15px', color: '#FFFFFF', flexShrink: 0 }} />
            )}
          </button>
        </div>

        {/* Indexed Document List */}
        <div className="chrome-scroll" style={{ flex: 1, overflowY: 'auto', padding: '0 0.75rem 0.75rem 0.75rem' }}>
          {!currentUser ? (
            <div
              style={{
                marginTop: '0.5rem',
                padding: '1rem 0.85rem',
                borderRadius: '8px',
                backgroundColor: '#1E293B',
                border: '1px solid #334155',
                textAlign: 'center',
              }}
            >
              <Lock style={{ width: '20px', height: '20px', color: '#94A3B8', margin: '0 auto 0.45rem auto' }} />
              <p style={{ fontSize: '0.78rem', fontWeight: 600, color: '#E2E8F0' }}>
                Sign in to view your library
              </p>
              <p style={{ fontSize: '0.7rem', color: '#94A3B8', marginTop: '0.2rem', marginBottom: '0.65rem' }}>
                Documents are isolated per authenticated user.
              </p>
              {onRequireAuth && (
                <button
                  onClick={onRequireAuth}
                  className="btn-primary"
                  style={{ width: '100%', padding: '0.45rem 0.75rem', fontSize: '0.78rem' }}
                >
                  Sign In / Quick Demo
                </button>
              )}
            </div>
          ) : loading ? (
            <div style={{ padding: '1.75rem 0.5rem', textAlign: 'center', color: '#94A3B8', fontSize: '0.8rem' }}>
              Loading indexed PDFs...
            </div>
          ) : filteredDocs.length === 0 ? (
            <div style={{ padding: '1.75rem 0.75rem', textAlign: 'center', color: '#94A3B8' }}>
              <FileText style={{ width: '28px', height: '28px', margin: '0 auto 0.5rem auto', opacity: 0.35 }} />
              <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#CBD5E1' }}>No documents found</p>
              <p style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '0.2rem' }}>
                Drop a PDF above to start indexing.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              {filteredDocs.map((doc) => {
                const isSelected = selectedDoc === doc;
                const isDeleting = deletingFile === doc;

                return (
                  <div
                    key={doc}
                    onClick={() => onSelectDoc(doc)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.45rem',
                      padding: '0.6rem 0.75rem',
                      borderRadius: '8px',
                      border: isSelected ? '1px solid #4F46E5' : '1px solid transparent',
                      backgroundColor: isSelected ? '#4F46E5' : 'transparent',
                      color: isSelected ? '#FFFFFF' : '#CBD5E1',
                      cursor: 'pointer',
                      transition: 'background-color 0.16s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (isSelected) e.currentTarget.style.backgroundColor = '#4338CA';
                      else e.currentTarget.style.backgroundColor = '#1E293B';
                    }}
                    onMouseLeave={(e) => {
                      if (isSelected) e.currentTarget.style.backgroundColor = '#4F46E5';
                      else e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', minWidth: 0 }}>
                      <FileText
                        style={{
                          width: '15px',
                          height: '15px',
                          color: isSelected ? '#FFFFFF' : '#818CF8',
                          flexShrink: 0,
                        }}
                      />
                      <span
                        title={doc}
                        style={{
                          fontSize: '0.8rem',
                          fontWeight: isSelected ? 600 : 500,
                          textOverflow: 'ellipsis',
                          overflow: 'hidden',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {doc}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
                      {isAdmin && (
                        <button
                          onClick={(e) => handleDelete(e, doc)}
                          disabled={isDeleting}
                          title="Delete document (Admin)"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: isSelected ? '#FECACA' : '#DC2626',
                            cursor: 'pointer',
                            padding: '0.2rem',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            opacity: 0.85,
                          }}
                        >
                          <Trash2 style={{ width: '13px', height: '13px' }} />
                        </button>
                      )}
                      {isSelected && (
                        <CheckCircle2 style={{ width: '14px', height: '14px', color: '#FFFFFF' }} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Compact Dark Chrome Footer */}
        <Footer compact={true} variant="dark" />
      </aside>
    </>
  );
}
