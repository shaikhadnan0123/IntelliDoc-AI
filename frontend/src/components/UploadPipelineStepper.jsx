import React from 'react';
import { CheckCircle2, Loader2, AlertCircle, Upload, Scissors, Cpu, Database } from 'lucide-react';

export const PIPELINE_STEPS = [
  { id: 'upload', label: 'Upload', detail: 'Transferring PDF to FastAPI', icon: Upload },
  { id: 'chunking', label: 'Chunking 500/50', detail: '500 words, 50-word overlap', icon: Scissors },
  { id: 'embedding', label: 'Embedding', detail: 'all-MiniLM-L6-v2 vectors', icon: Cpu },
  { id: 'indexed', label: 'Indexed in ChromaDB', detail: 'Ready for retrieval', icon: Database },
];

export const MAX_PDF_BYTES = 10 * 1024 * 1024; // Matches backend MAX_UPLOAD_SIZE (10 MB)

/**
 * Validate a dropped or selected PDF file before sending to backend.
 * @param {File} selectedFile
 * @returns {string|null} Error message or null if valid
 */
export function validatePdfFile(selectedFile) {
  if (!selectedFile) return 'No file selected.';
  if (!selectedFile.name.toLowerCase().endsWith('.pdf')) {
    return 'Invalid file format. Only PDF (.pdf) files are allowed.';
  }
  if (selectedFile.size === 0) {
    return 'Uploaded PDF file is empty.';
  }
  if (selectedFile.size > MAX_PDF_BYTES) {
    return 'PDF exceeds 10 MB backend limit.';
  }
  return null;
}

/**
 * Live 4-step PDF ingestion pipeline visualizer:
 * Upload -> Chunking 500/50 -> Embedding -> Indexed in ChromaDB
 */
export default function UploadPipelineStepper({
  currentStage = null,
  uploadProgress = 0,
  hasError = false,
  variant = 'light', // 'dark' (Sidebar Slate 900) | 'light' (Modal #FFFFFF)
  compact = false,
}) {
  if (!currentStage) return null;

  const isDark = variant === 'dark';
  const stageIndex = PIPELINE_STEPS.findIndex((s) => s.id === currentStage);
  const isCompletedAll = currentStage === 'indexed' && !hasError;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? '0.4rem' : '0.55rem',
        padding: compact ? '0.65rem' : '0.85rem',
        borderRadius: 'var(--radius-sm)',
        backgroundColor: isDark ? 'rgba(30, 41, 59, 0.85)' : 'var(--bg-surface-subtle)',
        border: `1px solid ${isDark ? '#334155' : 'var(--border-color)'}`,
      }}
    >
      {PIPELINE_STEPS.map((step, idx) => {
        const isDone = isCompletedAll ? true : stageIndex > idx;
        const isActive = !isCompletedAll && stageIndex === idx && !hasError;
        const isFailed = hasError && stageIndex === idx;
        const StepIcon = step.icon;

        let statusColor = isDark ? '#64748B' : '#94A3B8';
        let labelColor = isDark ? '#94A3B8' : '#64748B';
        let rowBg = 'transparent';

        if (isDone) {
          statusColor = '#14B8A6';
          labelColor = isDark ? '#F8FAFC' : '#0F172A';
        } else if (isActive) {
          statusColor = '#4F46E5';
          labelColor = isDark ? '#FFFFFF' : '#0F172A';
          rowBg = isDark ? 'rgba(79, 70, 229, 0.18)' : 'rgba(79, 70, 229, 0.08)';
        } else if (isFailed) {
          statusColor = '#DC2626';
          labelColor = isDark ? '#FCA5A5' : '#DC2626';
          rowBg = isDark ? 'rgba(220, 38, 38, 0.14)' : '#FEF2F2';
        }

        return (
          <div
            key={step.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
              padding: compact ? '0.3rem 0.45rem' : '0.45rem 0.6rem',
              borderRadius: '6px',
              backgroundColor: rowBg,
              transition: 'background-color 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
              {isDone ? (
                <CheckCircle2 style={{ width: '15px', height: '15px', color: statusColor, flexShrink: 0 }} />
              ) : isActive ? (
                <Loader2 className="animate-spin" style={{ width: '15px', height: '15px', color: statusColor, flexShrink: 0 }} />
              ) : isFailed ? (
                <AlertCircle style={{ width: '15px', height: '15px', color: statusColor, flexShrink: 0 }} />
              ) : (
                <StepIcon style={{ width: '14px', height: '14px', color: statusColor, flexShrink: 0 }} />
              )}

              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: compact ? '0.74rem' : '0.8rem',
                    fontWeight: isActive || isDone ? 600 : 500,
                    color: labelColor,
                    lineHeight: 1.25,
                  }}
                >
                  {step.label}
                </div>
                {!compact && (
                  <div
                    style={{
                      fontSize: '0.7rem',
                      color: isDark ? '#94A3B8' : '#64748B',
                      lineHeight: 1.2,
                    }}
                  >
                    {step.detail}
                  </div>
                )}
              </div>
            </div>

            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 600,
                color: isDone
                  ? '#0D9488'
                  : isActive
                  ? '#4F46E5'
                  : isFailed
                  ? '#DC2626'
                  : isDark
                  ? '#64748B'
                  : '#94A3B8',
                flexShrink: 0,
              }}
            >
              {isDone
                ? 'Done'
                : isActive
                ? step.id === 'upload'
                  ? `${uploadProgress}%`
                  : 'Running'
                : isFailed
                ? 'Failed'
                : 'Queued'}
            </span>
          </div>
        );
      })}
    </div>
  );
}
