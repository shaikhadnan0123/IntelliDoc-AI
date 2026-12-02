import React from 'react';
import { ShieldCheck, Code2 } from 'lucide-react';

export default function Footer({ compact = false, variant = 'light' }) {
  const isDark = variant === 'dark';

  return (
    <footer
      style={{
        padding: compact ? '0.6rem 0.85rem' : '0.7rem 1.25rem',
        borderTop: `1px solid ${isDark ? 'rgba(148, 163, 184, 0.14)' : 'var(--border-color)'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.4rem',
        fontSize: '0.72rem',
        color: isDark ? '#94A3B8' : 'var(--text-secondary)',
        backgroundColor: isDark ? '#0F172A' : 'var(--bg-surface)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <Code2 style={{ width: '13px', height: '13px', color: isDark ? '#818CF8' : 'var(--primary)' }} />
        <span>Built by</span>
        <span
          style={{
            fontWeight: 700,
            color: isDark ? '#F8FAFC' : 'var(--text-heading)',
          }}
        >
          Shaikh Adnan
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <ShieldCheck style={{ width: '13px', height: '13px', color: isDark ? '#14B8A6' : 'var(--accent)' }} />
        <span style={{ color: isDark ? '#94A3B8' : 'var(--text-secondary)' }}>
          © {new Date().getFullYear()} IntelliDoc-AI
        </span>
      </div>
    </footer>
  );
}
