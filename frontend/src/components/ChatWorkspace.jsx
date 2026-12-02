import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Layers,
  FileText,
  Bot,
  AlertCircle,
  RefreshCcw,
  HelpCircle,
  X,
  Folder,
  PanelRightOpen,
  PanelRightClose,
  Bookmark,
  Play,
  LogIn,
} from 'lucide-react';
import ChatMessage from './ChatMessage';
import SourcesPanel from './SourcesPanel';
import { askQuestion } from '../services/api';

const STARTER_QUESTIONS = [
  {
    prompt: 'What type of learning uses labeled data?',
    tag: 'Example • Page 5',
  },
  {
    prompt: 'What is the difference between supervised and unsupervised learning?',
    tag: 'Comparison',
  },
  {
    prompt: 'Explain overfitting and how cross-validation prevents it.',
    tag: 'Concepts',
  },
  {
    prompt: 'How does reinforcement learning work?',
    tag: 'Overview',
  },
];

// Built-in interactive walkthrough matching app/vector_store.py real example
const SAMPLE_WALKTHROUGH_SOURCES = [
  {
    filename: 'machine_learning.pdf',
    page: 5,
    distance: 0.2412,
    section: 'Supervised Learning',
    text: 'Supervised learning uses labeled training data. Each training example consists of an input vector paired with a known target output label. During training, the algorithm learns a mapping function from inputs to outputs so it can accurately predict labels for unseen data.',
  },
  {
    filename: 'machine_learning.pdf',
    page: 8,
    distance: 0.4836,
    section: 'Classification',
    text: 'Classification predicts categories such as spam or not spam from labeled historical examples. Alongside regression (which predicts continuous numerical values), classification is one of the primary tasks in supervised learning.',
  },
  {
    filename: 'machine_learning.pdf',
    page: 1,
    distance: 0.692,
    section: 'Introduction',
    text: 'Machine learning is a branch of artificial intelligence focused on building systems that learn patterns from data rather than relying solely on explicitly programmed rules.',
  },
];

export default function ChatWorkspace({
  selectedDoc,
  onClearFilter,
  documents = [],
  onOpenSidebar,
  currentUser,
  onOpenAuth,
}) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Right Source Panel state (open by default on wide desktop so 3-column workspace is clear)
  const [activeSources, setActiveSources] = useState([]);
  const [activeSourcesMeta, setActiveSourcesMeta] = useState({ messageId: null, isSample: false });
  const [highlightedCitation, setHighlightedCitation] = useState(null);
  const [showSourcesDrawer, setShowSourcesDrawer] = useState(() => {
    return typeof window !== 'undefined' && window.innerWidth >= 1120;
  });

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (queryText) => {
    const questionToAsk = (queryText ?? inputValue).trim();
    if (!questionToAsk || loading) return;

    if (!currentUser) {
      setError('Please sign in first to run live RAG queries against your uploaded PDFs, or try the interactive sample walkthrough below.');
      return;
    }

    setError(null);
    setInputValue('');

    const userMsgId = `u-${Date.now()}`;
    const userMessage = {
      id: userMsgId,
      role: 'user',
      content: questionToAsk,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const historyForApi = messages.filter((m) => !m.isSample);
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const responseData = await askQuestion({
        question: questionToAsk,
        filename: selectedDoc,
        history: historyForApi,
      });

      const assistantMsgId = `a-${Date.now()}`;
      const retrievedSources = responseData.sources || [];
      const assistantMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: responseData.answer || 'No answer generated.',
        sources: retrievedSources,
        evaluation: responseData.evaluation || null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (retrievedSources.length > 0) {
        setActiveSources(retrievedSources);
        setActiveSourcesMeta({ messageId: assistantMsgId, isSample: false });
        setHighlightedCitation(null);
        setShowSourcesDrawer(true);
      }
    } catch (err) {
      console.error('Ask Question error:', err);
      setError(err.message || 'Error contacting IntelliDoc AI backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSampleExample = () => {
    setError(null);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const sampleAssistantId = `sample-a-${Date.now()}`;

    const sampleUserMsg = {
      id: `sample-u-${Date.now()}`,
      role: 'user',
      content: 'What type of learning uses labeled data?',
      isSample: true,
      timestamp: now,
    };

    const sampleAssistantMsg = {
      id: sampleAssistantId,
      role: 'assistant',
      isSample: true,
      content:
        '**Supervised Learning** uses labeled training data to learn the relationship between input features and known target outputs [Page 5].\n\n- **How it works:** Each training sample includes an input vector paired with a ground-truth label so the model can generalize to unseen data [Page 5].\n- **Common tasks:** Classification (e.g., predicting spam vs. non-spam) and regression [Page 8].',
      sources: SAMPLE_WALKTHROUGH_SOURCES,
      evaluation: {
        faithfulness_score: 98,
        relevance_score: 97,
        grounded: true,
        explanation:
          'Directly supported by retrieved chunk on Page 5 stating that supervised learning uses labeled training data, plus classification context on Page 8.',
      },
      timestamp: now,
    };

    setMessages([sampleUserMsg, sampleAssistantMsg]);
    setActiveSources(SAMPLE_WALKTHROUGH_SOURCES);
    setActiveSourcesMeta({ messageId: sampleAssistantId, isSample: true });
    setHighlightedCitation({ page: 5, nonce: Date.now() });
    setShowSourcesDrawer(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleToggleSources = (sources, messageId = null, isSample = false) => {
    setActiveSources(sources || []);
    setActiveSourcesMeta({ messageId, isSample });
    setShowSourcesDrawer(true);
  };

  const handleSelectCitation = ({ page, sources, messageId, isSample }) => {
    setActiveSources(sources || []);
    setActiveSourcesMeta({ messageId, isSample });
    setHighlightedCitation({ page, nonce: Date.now() });
    setShowSourcesDrawer(true);
  };

  const handleSelectSourceCard = ({ page, index }) => {
    setHighlightedCitation({ page, index, nonce: Date.now() });
  };

  const clearChat = () => {
    setMessages([]);
    setActiveSources([]);
    setActiveSourcesMeta({ messageId: null, isSample: false });
    setHighlightedCitation(null);
    setError(null);
  };

  return (
    <div style={{ flex: 1, display: 'flex', height: 'calc(100vh - 64px)', overflow: 'hidden', position: 'relative', backgroundColor: 'var(--bg-canvas)' }}>
      {/* Center Chat Column */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0, position: 'relative' }}>
        {/* Workspace Context Scope Bar */}
        <div
          style={{
            padding: '0.6rem 1.25rem',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: 'var(--bg-surface)',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
            {onOpenSidebar && (
              <button
                onClick={onOpenSidebar}
                className="btn-secondary mobile-only"
                style={{ padding: '0.3rem 0.55rem', fontSize: '0.76rem' }}
                title="Open Document Library"
              >
                <Folder style={{ width: '14px', height: '14px', color: 'var(--primary)' }} />
                <span>Docs</span>
              </button>
            )}

            <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-secondary)' }} className="desktop-only">
              Search Scope:
            </span>

            {selectedDoc ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                <span
                  className="badge badge-indigo"
                  style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis' }}
                >
                  <FileText style={{ width: '12px', height: '12px', flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{selectedDoc}</span>
                </span>
                <button
                  onClick={onClearFilter}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    fontSize: '0.74rem',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    flexShrink: 0,
                  }}
                >
                  All docs
                </button>
              </div>
            ) : (
              <span className="badge badge-slate">
                <Layers style={{ width: '12px', height: '12px', color: 'var(--accent)' }} />
                <span>All Indexed PDFs ({documents.length})</span>
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {messages.length > 0 && (
              <button
                onClick={clearChat}
                className="btn-secondary"
                style={{ padding: '0.35rem 0.7rem', fontSize: '0.76rem' }}
                title="Clear Conversation"
              >
                <RefreshCcw style={{ width: '13px', height: '13px' }} />
                <span>Clear</span>
              </button>
            )}

            <button
              onClick={() => setShowSourcesDrawer((prev) => !prev)}
              className="btn-secondary"
              style={{
                padding: '0.35rem 0.75rem',
                fontSize: '0.76rem',
                borderColor: showSourcesDrawer ? 'var(--accent-border)' : 'var(--border-color)',
                backgroundColor: showSourcesDrawer ? 'var(--accent-soft)' : 'var(--bg-surface)',
                color: showSourcesDrawer ? 'var(--accent)' : 'var(--text-main)',
              }}
            >
              {showSourcesDrawer ? (
                <PanelRightClose style={{ width: '14px', height: '14px' }} />
              ) : (
                <PanelRightOpen style={{ width: '14px', height: '14px' }} />
              )}
              <span>Sources{activeSources.length > 0 ? ` (${activeSources.length})` : ''}</span>
            </button>
          </div>
        </div>

        {/* Feed / Empty State */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {messages.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2rem 1.25rem',
                maxWidth: '720px',
                width: '100%',
                margin: '0 auto',
              }}
            >
              <div
                className="surface-card"
                style={{
                  width: '100%',
                  padding: '2rem',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    backgroundColor: 'var(--primary-soft)',
                    border: '1px solid var(--primary-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1rem auto',
                  }}
                >
                  <FileText style={{ width: '24px', height: '24px', color: 'var(--primary)' }} />
                </div>

                <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-heading)', marginBottom: '0.45rem' }}>
                  Verified Answers From Your Documents
                </h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '540px', margin: '0 auto 1.5rem auto', lineHeight: 1.6 }}>
                  Ask any question across your uploaded PDFs. Every answer links directly to{' '}
                  <span className="citation-chip" style={{ cursor: 'default', fontSize: '0.76rem' }}>
                    <Bookmark style={{ width: '10px', height: '10px' }} />
                    [Page 5]
                  </span>{' '}
                  citations, chunk text, and ChromaDB similarity scores in the right panel.
                </p>

                {/* Suggested Prompts Grid */}
                <div style={{ textAlign: 'left', marginBottom: '1.25rem' }}>
                  <p
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: 'var(--text-secondary)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      marginBottom: '0.65rem',
                    }}
                  >
                    Suggested Questions
                  </p>
                  <div
                    className="starter-prompts-grid"
                    style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}
                  >
                    {STARTER_QUESTIONS.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSend(item.prompt)}
                        className="surface-card-interactive"
                        style={{
                          padding: '0.85rem 0.95rem',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.35rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
                          <HelpCircle style={{ width: '15px', height: '15px', color: 'var(--primary)', flexShrink: 0 }} />
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              color: idx === 0 ? 'var(--citation-text)' : 'var(--text-secondary)',
                              backgroundColor: idx === 0 ? 'var(--citation-bg)' : 'var(--bg-surface-subtle)',
                              border: `1px solid ${idx === 0 ? 'var(--citation-border)' : 'var(--border-color)'}`,
                              borderRadius: '5px',
                              padding: '0.08rem 0.4rem',
                            }}
                          >
                            {item.tag}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.83rem', fontWeight: 500, color: 'var(--text-main)', lineHeight: 1.45 }}>
                          {item.prompt}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interactive Recruiter Sample Walkthrough */}
                <div
                  style={{
                    paddingTop: '1rem',
                    borderTop: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                  }}
                >
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Want to inspect citation highlighting immediately?
                  </span>
                  <button
                    type="button"
                    onClick={handleLoadSampleExample}
                    className="btn-secondary"
                    style={{
                      borderColor: 'var(--accent-border)',
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                      fontWeight: 600,
                      fontSize: '0.78rem',
                    }}
                  >
                    <Play style={{ width: '13px', height: '13px' }} />
                    <span>Preview Sample: Supervised Learning [Page 5]</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ padding: '0.75rem 0 1.25rem 0', maxWidth: '880px', width: '100%', margin: '0 auto' }}>
              {messages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  message={msg}
                  onToggleSources={handleToggleSources}
                  onSelectCitation={handleSelectCitation}
                  highlightedCitation={highlightedCitation}
                  isActiveMessageSources={activeSourcesMeta.messageId === msg.id}
                />
              ))}
            </div>
          )}

          {/* Retrieval Progress Indicator */}
          {loading && (
            <div style={{ padding: '0.5rem 1.25rem', maxWidth: '880px', width: '100%', margin: '0 auto' }}>
              <div
                className="surface-card animate-fade-in"
                style={{
                  padding: '1rem 1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                }}
              >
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
                  }}
                >
                  <Bot style={{ width: '18px', height: '18px', color: '#ffffff' }} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-heading)' }}>
                      Retrieving Top-K chunks from ChromaDB
                    </span>
                    <div className="typing-indicator">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', display: 'block', marginTop: '0.15rem' }}>
                    Generating grounded response & evaluating faithfulness...
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Error / Auth Prompt Banner */}
          {error && (
            <div style={{ padding: '0.5rem 1.25rem', maxWidth: '880px', width: '100%', margin: '0 auto' }}>
              <div
                className="animate-fade-in"
                style={{
                  padding: '0.8rem 1rem',
                  backgroundColor: 'var(--danger-soft)',
                  border: '1px solid var(--danger-border)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--danger)',
                  fontSize: '0.83rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  <AlertCircle style={{ width: '17px', height: '17px', flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
                {!currentUser && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={handleLoadSampleExample}
                      className="btn-secondary"
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                    >
                      Preview Sample
                    </button>
                    {onOpenAuth && (
                      <button
                        type="button"
                        onClick={() => onOpenAuth('login')}
                        className="btn-primary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                      >
                        <LogIn style={{ width: '13px', height: '13px' }} />
                        <span>Sign In</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Form Bar */}
        <div
          style={{
            padding: '0.85rem 1.25rem 0.75rem 1.25rem',
            borderTop: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div style={{ maxWidth: '840px', margin: '0 auto' }}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '0.65rem',
                backgroundColor: 'var(--bg-canvas)',
                border: '1px solid var(--border-strong)',
                borderRadius: 'var(--radius-md)',
                padding: '0.45rem 0.5rem 0.45rem 0.85rem',
              }}
            >
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  selectedDoc
                    ? `Ask a question about "${selectedDoc}"...`
                    : 'Ask a question across your indexed documents...'
                }
                rows={1}
                style={{
                  flex: 1,
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: 'var(--text-main)',
                  fontSize: '0.92rem',
                  outline: 'none',
                  resize: 'none',
                  fontFamily: 'Inter, sans-serif',
                  maxHeight: '120px',
                  padding: '0.45rem 0',
                  lineHeight: 1.5,
                }}
              />

              {/* Teal #0D9488 Ask Button */}
              <button
                type="submit"
                className="btn-ask"
                disabled={!inputValue.trim() || loading}
                style={{ padding: '0.55rem 1.05rem' }}
              >
                <Send style={{ width: '15px', height: '15px' }} />
                <span>Ask</span>
              </button>
            </form>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '0.4rem',
                padding: '0 0.25rem',
                fontSize: '0.7rem',
                color: 'var(--text-secondary)',
              }}
            >
              <span>
                Press <strong>Enter</strong> to ask, <strong>Shift + Enter</strong> for new line
              </span>
              <span>ChromaDB Top-5 Vector Retrieval</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Source Panel */}
      {showSourcesDrawer && (
        <aside
          className="sources-panel-drawer"
          style={{
            width: '380px',
            height: '100%',
            borderLeft: '1px solid var(--border-color)',
            overflowY: 'auto',
            padding: '1rem',
            backgroundColor: 'var(--bg-canvas)',
            flexShrink: 0,
            zIndex: 35,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.4rem' }} className="mobile-only">
            <button
              onClick={() => setShowSourcesDrawer(false)}
              className="btn-secondary"
              style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
            >
              <X style={{ width: '14px', height: '14px' }} />
              <span>Close Sources</span>
            </button>
          </div>
          <SourcesPanel
            sources={activeSources}
            highlightedCitation={highlightedCitation}
            onSelectSourceCard={handleSelectSourceCard}
            onClearHighlight={() => setHighlightedCitation(null)}
            isSample={activeSourcesMeta.isSample}
          />
        </aside>
      )}
    </div>
  );
}
