import React, { useState, useMemo } from 'react';
import {
  Bot,
  User,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
  ShieldCheck,
  Bookmark,
} from 'lucide-react';
import EvaluationCard from './EvaluationCard';

/**
 * Render inline formatting (**bold**, `code`) and clickable [Page N] / Page N citations.
 */
function renderInlineTokens(text, onCitationClick, activeCitationPage) {
  if (!text) return null;

  // Match [Page 5], (Page 5), Page 5, page 5, [p. 5], **bold**, or `code`
  const tokenRegex = /(\[?\b[Pp](?:age|\.)\s*(\d+)\b\]?|\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const fullMatch = match[0];
    const pageNumStr = match[2];

    if (pageNumStr) {
      const pageNum = parseInt(pageNumStr, 10);
      const isActive = activeCitationPage === pageNum;
      parts.push(
        <button
          key={`${match.index}-p${pageNum}`}
          type="button"
          onClick={() => onCitationClick && onCitationClick(pageNum)}
          className={`citation-chip ${isActive ? 'active' : ''}`}
          title={`Highlight retrieved chunk from Page ${pageNum}`}
          style={{ margin: '0 2px' }}
        >
          <Bookmark style={{ width: '11px', height: '11px' }} />
          <span>[Page {pageNum}]</span>
        </button>
      );
    } else if (fullMatch.startsWith('**') && fullMatch.endsWith('**')) {
      parts.push(
        <strong key={`${match.index}-b`} style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
          {fullMatch.slice(2, -2)}
        </strong>
      );
    } else if (fullMatch.startsWith('`') && fullMatch.endsWith('`')) {
      parts.push(
        <code
          key={`${match.index}-c`}
          style={{
            backgroundColor: 'var(--bg-surface-subtle)',
            border: '1px solid var(--border-color)',
            borderRadius: '4px',
            padding: '0.05rem 0.35rem',
            fontSize: '0.84em',
            color: 'var(--text-heading)',
          }}
        >
          {fullMatch.slice(1, -1)}
        </code>
      );
    } else {
      parts.push(fullMatch);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function FormattedAnswer({ content, onCitationClick, activeCitationPage }) {
  const lines = (content || '').split('\n');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} style={{ height: '0.25rem' }} />;
        }

        const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', paddingLeft: '0.25rem' }}>
              <span style={{ color: 'var(--accent)', fontWeight: 700, lineHeight: 1.65 }}>•</span>
              <span style={{ flex: 1 }}>
                {renderInlineTokens(bulletMatch[1], onCitationClick, activeCitationPage)}
              </span>
            </div>
          );
        }

        const numberedMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
        if (numberedMatch) {
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', paddingLeft: '0.25rem' }}>
              <span style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.88rem', lineHeight: 1.65 }}>
                {numberedMatch[1]}
              </span>
              <span style={{ flex: 1 }}>
                {renderInlineTokens(numberedMatch[2], onCitationClick, activeCitationPage)}
              </span>
            </div>
          );
        }

        return (
          <p key={idx} style={{ margin: 0 }}>
            {renderInlineTokens(line, onCitationClick, activeCitationPage)}
          </p>
        );
      })}
    </div>
  );
}

export default function ChatMessage({
  message,
  onToggleSources,
  onSelectCitation,
  highlightedCitation,
  isActiveMessageSources = false,
}) {
  const [copied, setCopied] = useState(false);
  const [showEvaluation, setShowEvaluation] = useState(true);

  const isUser = message.role === 'user';

  // Unique cited pages ordered by retrieval rank so user can always click [Page X]
  const uniqueCitedPages = useMemo(() => {
    if (!message.sources || message.sources.length === 0) return [];
    const seen = new Set();
    const list = [];
    message.sources.forEach((src, idx) => {
      if (src.page !== undefined && src.page !== null) {
        const key = `${src.page}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push({
            page: src.page,
            filename: src.filename,
            section: src.section,
            rank: idx + 1,
          });
        }
      }
    });
    return list;
  }, [message.sources]);

  const activeCitationPage =
    isActiveMessageSources && highlightedCitation?.page ? highlightedCitation.page : null;

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCitationClick = (pageNum) => {
    if (onSelectCitation) {
      onSelectCitation({
        page: pageNum,
        sources: message.sources || [],
        messageId: message.id,
        isSample: !!message.isSample,
      });
    }
  };

  if (isUser) {
    return (
      <div
        className="animate-fade-in"
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          padding: '0.65rem 1.25rem',
        }}
      >
        <div
          style={{
            maxWidth: '78%',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem',
            flexDirection: 'row-reverse',
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: '2px',
            }}
          >
            <User style={{ width: '16px', height: '16px', color: '#ffffff' }} />
          </div>

          <div
            style={{
              backgroundColor: 'var(--primary)',
              color: '#ffffff',
              padding: '0.75rem 1rem',
              borderRadius: '12px 12px 2px 12px',
              boxShadow: 'var(--shadow-xs)',
              fontSize: '0.92rem',
              lineHeight: 1.55,
            }}
          >
            <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{message.content}</p>
            <span
              style={{
                display: 'block',
                fontSize: '0.68rem',
                color: '#E0E7FF',
                marginTop: '0.35rem',
                textAlign: 'right',
              }}
            >
              {message.timestamp || 'Just now'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="animate-fade-in"
      style={{
        padding: '0.65rem 1.25rem',
      }}
    >
      <div
        className="surface-card"
        style={{
          padding: '1.15rem 1.25rem',
          display: 'flex',
          gap: '0.9rem',
        }}
      >
        {/* Assistant Teal Avatar */}
        <div
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '9px',
            backgroundColor: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            marginTop: '2px',
          }}
        >
          <Bot style={{ width: '18px', height: '18px', color: '#ffffff' }} />
        </div>

        {/* Message Body */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Author Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem',
              marginBottom: '0.55rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-heading)' }}>
                IntelliDoc Assistant
              </span>
              {message.isSample && (
                <span className="badge badge-indigo" style={{ fontSize: '0.68rem', padding: '0.12rem 0.45rem' }}>
                  Sample Walkthrough
                </span>
              )}
              <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                {message.timestamp || 'Just now'}
              </span>
            </div>

            <button
              onClick={handleCopy}
              className="btn-secondary"
              style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem' }}
              title="Copy Answer"
            >
              {copied ? (
                <Check style={{ width: '13px', height: '13px', color: 'var(--accent)' }} />
              ) : (
                <Copy style={{ width: '13px', height: '13px' }} />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* Readable Prose with Inline Clickable [Page X] Citations */}
          <div
            style={{
              fontSize: '0.935rem',
              lineHeight: 1.7,
              color: 'var(--text-main)',
              maxWidth: '72ch',
            }}
          >
            <FormattedAnswer
              content={message.content}
              onCitationClick={handleCitationClick}
              activeCitationPage={activeCitationPage}
            />
          </div>

          {/* Clickable Citations & Retrieval Controls */}
          <div
            style={{
              marginTop: '0.95rem',
              paddingTop: '0.8rem',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem',
            }}
          >
            {/* Amber Cited Pages Strip */}
            {uniqueCitedPages.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    marginRight: '0.15rem',
                  }}
                >
                  Citations:
                </span>
                {uniqueCitedPages.map((item) => {
                  const isActive = activeCitationPage === item.page;
                  return (
                    <button
                      key={item.page}
                      type="button"
                      onClick={() => handleCitationClick(item.page)}
                      className={`citation-chip ${isActive ? 'active' : ''}`}
                      title={`Click to highlight chunk on Page ${item.page}${item.filename ? ` (${item.filename})` : ''}`}
                    >
                      <Bookmark style={{ width: '11px', height: '11px' }} />
                      <span>[Page {item.page}]</span>
                      {item.section && (
                        <span style={{ fontWeight: 500, opacity: 0.85 }}>• {item.section}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Metadata Action Pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
              {message.sources && message.sources.length > 0 && (
                <button
                  type="button"
                  onClick={() => onToggleSources && onToggleSources(message.sources, message.id, message.isSample)}
                  className="badge badge-teal"
                  style={{ cursor: 'pointer', padding: '0.3rem 0.7rem' }}
                >
                  <Layers style={{ width: '13px', height: '13px' }} />
                  <span>{message.sources.length} Sources Retrieved</span>
                </button>
              )}

              {message.evaluation && (
                <button
                  type="button"
                  onClick={() => setShowEvaluation(!showEvaluation)}
                  className={message.evaluation.grounded ? 'badge badge-indigo' : 'badge badge-danger'}
                  style={{ cursor: 'pointer', padding: '0.3rem 0.7rem' }}
                >
                  <ShieldCheck style={{ width: '13px', height: '13px' }} />
                  <span>Faithfulness: {message.evaluation.faithfulness_score}%</span>
                  {showEvaluation ? (
                    <ChevronUp style={{ width: '13px', height: '13px' }} />
                  ) : (
                    <ChevronDown style={{ width: '13px', height: '13px' }} />
                  )}
                </button>
              )}
            </div>
          </div>

          {/* RAG Evaluation Card */}
          {message.evaluation && showEvaluation && (
            <EvaluationCard evaluation={message.evaluation} />
          )}
        </div>
      </div>
    </div>
  );
}
