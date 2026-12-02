import React, { useState, useRef } from 'react';
import { UploadCloud, X, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { uploadDocumentWithProgress } from '../services/api';
import UploadPipelineStepper, { validatePdfFile } from './UploadPipelineStepper';

export default function FileUploadModal({
  isOpen,
  onClose,
  onUploadSuccess,
  currentUser,
  onRequireAuth,
}) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    setError(null);
    setResult(null);
    setUploadStage(null);
    setUploadProgress(0);

    const validationError = validatePdfFile(selectedFile);
    if (validationError) {
      setError(validationError);
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;

    if (!currentUser) {
      setError('Please sign in first to upload and index PDFs.');
      return;
    }

    setUploading(true);
    setError(null);
    setResult(null);
    setUploadStage('upload');
    setUploadProgress(0);

    try {
      const responseData = await uploadDocumentWithProgress(file, {
        onProgress: (pct) => setUploadProgress(pct),
        onStageChange: (stage) => setUploadStage(stage),
      });

      setResult(responseData);
      if (onUploadSuccess) {
        onUploadSuccess(responseData);
      }
    } catch (err) {
      setError(err.message || 'Failed to upload and index document.');
    } finally {
      setUploading(false);
    }
  };

  const resetModal = () => {
    if (uploading) return;
    setFile(null);
    setResult(null);
    setError(null);
    setUploadStage(null);
    setUploadProgress(0);
    onClose();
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
      onClick={resetModal}
    >
      <div
        className="surface-card modal-glass-container animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '520px',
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
          onClick={resetModal}
          disabled={uploading}
          style={{
            position: 'absolute',
            top: '1.15rem',
            right: '1.15rem',
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: uploading ? 'not-allowed' : 'pointer',
            padding: '0.25rem',
          }}
        >
          <X style={{ width: '20px', height: '20px' }} />
        </button>

        {/* Header */}
        <div style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-heading)' }}>
            Upload PDF Document
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
            Ingest your PDF through chunking (500/50), MiniLM embeddings, and ChromaDB indexing.
          </p>
        </div>

        {/* Success View */}
        {result ? (
          <div style={{ padding: '0.5rem 0' }}>
            <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--accent-soft)',
                  border: '1px solid var(--accent-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 0.75rem auto',
                }}
              >
                <CheckCircle2 style={{ width: '26px', height: '26px', color: 'var(--accent)' }} />
              </div>
              <h3 style={{ fontSize: '1.08rem', color: 'var(--text-heading)', fontWeight: 700 }}>
                Indexed in ChromaDB
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                <strong>{result.filename}</strong> is ready for cited retrieval.
              </p>
            </div>

            <UploadPipelineStepper
              currentStage="indexed"
              uploadProgress={100}
              hasError={false}
              variant="light"
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', margin: '1rem 0' }}>
              <div
                style={{
                  padding: '0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-canvas)',
                  textAlign: 'center',
                }}
              >
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Chunks Created</p>
                <p style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)' }}>
                  {result.chunks || result.total_chunks || 'N/A'}
                </p>
              </div>
              <div
                style={{
                  padding: '0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-canvas)',
                  textAlign: 'center',
                }}
              >
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Collection</p>
                <p
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: 'var(--accent)',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    marginTop: '0.25rem',
                  }}
                >
                  {result.collection || 'arise_ml_documents_v2'}
                </p>
              </div>
            </div>

            <button onClick={resetModal} className="btn-ask" style={{ width: '100%', padding: '0.7rem' }}>
              Done & Start Asking
            </button>
          </div>
        ) : (
          <>
            {/* Drag & Drop Zone */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => !uploading && fileInputRef.current?.click()}
              style={{
                border: dragActive
                  ? '2px dashed var(--accent)'
                  : file
                  ? '2px dashed var(--primary)'
                  : '2px dashed var(--border-strong)',
                backgroundColor: dragActive
                  ? 'var(--accent-soft)'
                  : file
                  ? 'var(--primary-soft)'
                  : 'var(--bg-canvas)',
                borderRadius: 'var(--radius-md)',
                padding: '2rem 1.25rem',
                textAlign: 'center',
                cursor: uploading ? 'default' : 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleChange}
                style={{ display: 'none' }}
              />

              {file ? (
                <FileText style={{ width: '40px', height: '40px', color: 'var(--primary)', margin: '0 auto 0.75rem auto' }} />
              ) : (
                <UploadCloud
                  style={{
                    width: '40px',
                    height: '40px',
                    color: dragActive ? 'var(--accent)' : 'var(--text-secondary)',
                    margin: '0 auto 0.75rem auto',
                  }}
                />
              )}

              <p style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-heading)' }}>
                {file ? file.name : 'Click to select or drag a PDF file here'}
              </p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
                {file
                  ? `${(file.size / (1024 * 1024)).toFixed(2)} MB • Ready for 500/50 chunking`
                  : 'Readable PDF files up to 10 MB • 500-word chunks with 50-word overlap'}
              </p>
            </div>

            {/* Live Pipeline Steps */}
            {uploadStage && (
              <div style={{ marginTop: '1rem' }}>
                <UploadPipelineStepper
                  currentStage={uploadStage}
                  uploadProgress={uploadProgress}
                  hasError={!!error}
                  variant="light"
                />
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.65rem',
                  backgroundColor: 'var(--danger-soft)',
                  border: '1px solid var(--danger-border)',
                  padding: '0.7rem 0.9rem',
                  borderRadius: 'var(--radius-sm)',
                  marginTop: '1rem',
                  color: 'var(--danger)',
                  fontSize: '0.83rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertCircle style={{ width: '16px', height: '16px', flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
                {!currentUser && onRequireAuth && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onRequireAuth();
                    }}
                    className="btn-primary"
                    style={{ padding: '0.35rem 0.7rem', fontSize: '0.75rem', flexShrink: 0 }}
                  >
                    Sign In
                  </button>
                )}
              </div>
            )}

            {/* Action Bar */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1.25rem' }}>
              <button onClick={resetModal} className="btn-secondary" disabled={uploading}>
                Cancel
              </button>
              <button
                onClick={handleUpload}
                className="btn-primary"
                disabled={!file || uploading}
              >
                {uploading ? (
                  <>
                    <Loader2 className="animate-spin" style={{ width: '15px', height: '15px' }} />
                    <span>Ingesting PDF...</span>
                  </>
                ) : (
                  <span>Upload & Index</span>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
