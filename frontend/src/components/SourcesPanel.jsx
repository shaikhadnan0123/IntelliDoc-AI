import React, { useEffect, useRef, useState } from 'react';
import { Database, FileText, Layers, Bookmark, ChevronDown, ChevronUp, X } from 'lucide-react';

/**
 * Compute cosine similarity percentage cleanly from ChromaDB L2 squared distance
 * (SentenceTransformer all-MiniLM-L6-v2 outputs L2-normalized vectors where d^2 = 2*(1 - cos)).
 */
function computeSimilarityPercent(source) {
  if (typeof source.similarity === 'number') {
    return Math.max(0, Math.min(100, Math.round(source.similarity)));
  }
  const distance = typeof source.distance === 'number' ? source.distance : 0;
  const cosineSim = 1 - distance / 2;
  return Math.max(0, Math.min(100, Math.round(cosineSim * 100)));
}

export default function SourcesPanel({
  sources = [],
  highlightedCitation = null,
  onSelectSourceCard,
  onClearHighlight,
  isSample = false,
}) {
  const cardRefs = useRef({});
  const [expandedChunks, setExpandedChunks] = useState({});

  // Scroll the highlighted chunk smoothly into view whenever a citation like [Page 5] is clicked
  useEffect(() => {
    if (!highlightedCitation || !sources || sources.length === 0) return;

    let targetIndex = -1;
    if (typeof highlightedCitation.index === 'number') {
      targetIndex = highlightedCitation.index;
    } else if (highlightedCitation.page !== undefined && highlightedCitation.page !== null) {
      targetIndex = sources.findIndex(
        (s) => Number(s.page) === Number(highlightedCitation.page)
      );
    }

    if (targetIndex >= 0 && cardRefs.current[targetIndex]) {
      cardRefs.current[targetIndex].scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [highlightedCitation, sources]);

  const toggleExpand = (e, idx) => {
    e.stopPropagation();
    setExpandedChunks((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  if (!sources || sources.length === 0) {
    return (
      <div
        style={{
          padding: '2.5rem 1.25rem',
          textAlign: 'center',
          color: 'var(--text-secondary)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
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
            marginBottom: '0.9rem',
          }}
        >
          <Database style={{ width: '22px', height: '22px', color: 'var(--accent)' }} />
        </div>
        <p style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-heading)' }}>
          Source Inspector
        </p>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.35rem', lineHeight: 1.5, maxWidth: '260px' }}>
          Retrieved chunks, page numbers, and similarity scores appear here. Click any{' '}
          <span className="citation-chip" style={{ cursor: 'default', fontSize: '0.72rem' }}>
            [Page 5]
          </span>{' '}
          citation to highlight its matching chunk.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {/* Panel Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Layers style={{ width: '17px', height: '17px', color: 'var(--accent)' }} />
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-heading)' }}>
            Retrieved Sources
          </h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          {isSample && (
            <span className="badge badge-indigo" style={{ fontSize: '0.66rem' }}>
              Sample
            </span>
          )}
          <span className="badge badge-teal">
            Top-{sources.length} Chunks
          </span>
        </div>
      </div>

      {/* Active Citation Highlight Pill */}
      {highlightedCitation?.page !== undefined && highlightedCitation?.page !== null && (
        <div
          className="animate-fade-in"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            padding: '0.5rem 0.75rem',
            borderRadius: '8px',
            backgroundColor: 'var(--citation-bg)',
            border: '1px solid var(--citation-border)',
            color: 'var(--citation-text)',
            fontSize: '0.76rem',
            fontWeight: 600,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Bookmark style={{ width: '13px', height: '13px' }} />
            <span>Highlighted Citation: Page {highlightedCitation.page}</span>
          </div>
          {onClearHighlight && (
            <button
              type="button"
              onClick={onClearHighlight}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--citation-text)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                fontSize: '0.72rem',
                fontWeight: 600,
              }}
              title="Clear citation highlight"
            >
              <X style={{ width: '14px', height: '14px' }} />
            </button>
          )}
        </div>
      )}

      {/* Source Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {sources.map((source, idx) => {
          const distance = typeof source.distance === 'number' ? source.distance : 0;
          const similarityScore = computeSimilarityPercent(source);

          const isHighlightedByIndex =
            highlightedCitation &&
            typeof highlightedCitation.index === 'number' &&
            highlightedCitation.index === idx;
          const isHighlightedByPage =
            highlightedCitation &&
            highlightedCitation.index === undefined &&
            highlightedCitation.page !== undefined &&
            Number(source.page) === Number(highlightedCitation.page);
          const isHighlighted = Boolean(isHighlightedByIndex || isHighlightedByPage);

          const isExpanded = Boolean(expandedChunks[idx] || isHighlighted);
          const textContent = source.text || '';
          const isLongText = textContent.length > 260;

          return (
            <div
              key={`${source.filename || 'doc'}-${source.page}-${idx}`}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onClick={() => onSelectSourceCard && onSelectSourceCard({ page: source.page, index: idx })}
              className={`source-card ${isHighlighted ? 'source-card-cited' : ''}`}
            >
              {/* Card Top Metadata Row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  marginBottom: '0.6rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      color: 'var(--text-secondary)',
                      backgroundColor: 'var(--bg-surface-subtle)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '5px',
                      padding: '0.1rem 0.38rem',
                      flexShrink: 0,
                    }}
                  >
                    #{idx + 1}
                  </span>
                  <FileText style={{ width: '14px', height: '14px', color: 'var(--primary)', flexShrink: 0 }} />
                  <span
                    title={source.filename || 'Document'}
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: 'var(--text-heading)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {source.filename || 'Document'}
                  </span>
                </div>

                {/* Page Reference Pill — Amber exclusively for citations/page refs */}
                {source.page !== undefined && (
                  <span
                    className={`citation-chip ${isHighlighted ? 'active' : ''}`}
                    style={{ flexShrink: 0, fontSize: '0.72rem' }}
                  >
                    <Bookmark style={{ width: '10px', height: '10px' }} />
                    Page {source.page}
                  </span>
                )}
              </div>

              {/* Optional section subtitle */}
              {source.section && (
                <div
                  style={{
                    fontSize: '0.73rem',
                    fontWeight: 600,
                    color: isHighlighted ? 'var(--citation-text)' : 'var(--primary)',
                    marginBottom: '0.5rem',
                  }}
                >
                  Section: {source.section}
                </div>
              )}

              {/* Similarity Score Meter (Teal = Retrieval Match) */}
              <div style={{ marginBottom: '0.65rem' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.72rem',
                    marginBottom: '0.3rem',
                  }}
                >
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                    Similarity Score
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <span className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                      dist {distance.toFixed(4)}
                    </span>
                    <span style={{ fontWeight: 700, color: 'var(--accent)' }}>
                      {similarityScore}%
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: '5px',
                    backgroundColor: 'var(--bg-surface-subtle)',
                    borderRadius: '9999px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${similarityScore}%`,
                      background: 'linear-gradient(90deg, #0D9488 0%, #14B8A6 100%)',
                      borderRadius: '9999px',
                    }}
                  />
                </div>
              </div>

              {/* Retrieved Chunk Text */}
              <div
                style={{
                  backgroundColor: isHighlighted ? '#FEF3C7' : 'var(--bg-canvas)',
                  border: `1px solid ${isHighlighted ? '#F59E0B' : 'var(--border-color)'}`,
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.7rem 0.75rem',
                  fontSize: '0.8rem',
                  color: 'var(--text-main)',
                  lineHeight: 1.6,
                  maxHeight: isExpanded ? 'none' : '128px',
                  overflowY: isExpanded ? 'visible' : 'hidden',
                  position: 'relative',
                }}
              >
                {textContent}
              </div>

              {isLongText && (
                <button
                  type="button"
                  onClick={(e) => toggleExpand(e, idx)}
                  style={{
                    marginTop: '0.4rem',
                    background: 'none',
                    border: 'none',
                    color: 'var(--primary)',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.2rem',
                  }}
                >
                  {isExpanded ? (
                    <>
                      <ChevronUp style={{ width: '13px', height: '13px' }} />
                      <span>Collapse chunk</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown style={{ width: '13px', height: '13px' }} />
                      <span>Read full chunk</span>
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
