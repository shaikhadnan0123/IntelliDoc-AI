import React from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export default function EvaluationCard({ evaluation }) {
  if (!evaluation) return null;

  const {
    faithfulness_score = 0,
    relevance_score = 0,
    grounded = false,
    explanation = 'No explanation provided.',
  } = evaluation;

  return (
    <div
      className="animate-fade-in"
      style={{
        padding: '1rem',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--bg-canvas)',
        marginTop: '0.85rem',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
          marginBottom: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <ShieldCheck style={{ width: '17px', height: '17px', color: 'var(--primary)' }} />
          <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-heading)' }}>
            RAG Answer Evaluation
          </h4>
        </div>

        {grounded ? (
          <span className="badge badge-teal">
            <CheckCircle2 style={{ width: '13px', height: '13px' }} />
            Grounded in Document
          </span>
        ) : (
          <span className="badge badge-danger">
            <AlertTriangle style={{ width: '13px', height: '13px' }} />
            Not Grounded
          </span>
        )}
      </div>

      {/* Score Grid */}
      <div
        className="eval-score-grid"
        style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.85rem' }}
      >
        {/* Faithfulness Score */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Faithfulness
            </span>
            <span
              style={{
                fontSize: '0.92rem',
                fontWeight: 700,
                color: faithfulness_score >= 70 ? 'var(--accent)' : 'var(--danger)',
              }}
            >
              {faithfulness_score}%
            </span>
          </div>
          <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-surface-subtle)', borderRadius: '9999px', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${faithfulness_score}%`,
                background: faithfulness_score >= 70 ? 'linear-gradient(90deg, #0D9488 0%, #14B8A6 100%)' : 'var(--danger)',
                transition: 'width 0.45s ease-out',
                borderRadius: '9999px',
              }}
            />
          </div>
        </div>

        {/* Relevance Score */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Relevance
            </span>
            <span
              style={{
                fontSize: '0.92rem',
                fontWeight: 700,
                color: relevance_score >= 70 ? 'var(--primary)' : 'var(--danger)',
              }}
            >
              {relevance_score}%
            </span>
          </div>
          <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-surface-subtle)', borderRadius: '9999px', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${relevance_score}%`,
                backgroundColor: relevance_score >= 70 ? 'var(--primary)' : 'var(--danger)',
                transition: 'width 0.45s ease-out',
                borderRadius: '9999px',
              }}
            />
          </div>
        </div>
      </div>

      {/* Explanation */}
      <div
        style={{
          display: 'flex',
          gap: '0.6rem',
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.65rem 0.85rem',
          fontSize: '0.8rem',
          lineHeight: 1.5,
        }}
      >
        <Info style={{ width: '16px', height: '16px', color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
        <div>
          <span style={{ fontWeight: 600, color: 'var(--text-heading)', marginRight: '0.35rem' }}>
            Rationale:
          </span>
          <span style={{ color: 'var(--text-secondary)' }}>{explanation}</span>
        </div>
      </div>
    </div>
  );
}
