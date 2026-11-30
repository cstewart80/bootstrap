import React from 'react';
import { IconButton } from '../core/IconButton.jsx';
export function Dialog({ open, onClose, title, children, footer, width = 480 }) {
  if (!open) return null;
  return <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'var(--surface-overlay)', backdropFilter: 'blur(var(--blur-overlay))', WebkitBackdropFilter: 'blur(var(--blur-overlay))', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
    <div role="dialog" aria-modal="true" onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: width, background: 'var(--surface-cosmic)', border: '2px solid var(--neon-magenta)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--glow-magenta), var(--shadow-pop)', overflow: 'hidden' }}>
      <div style={{ height: 4, background: 'var(--gradient-pride)' }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '20px 20px 0 24px' }}>
        <h3 style={{ margin: 0, font: 'var(--type-h3)', color: 'var(--fg-1)' }}>{title}</h3>
        {onClose && <IconButton icon="x" label="Close" variant="ghost" size={36} onClick={onClose} />}
      </div>
      <div style={{ padding: '12px 24px 24px', font: 'var(--type-body)', color: 'var(--text-body)' }}>{children}</div>
      {footer && <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, padding: '16px 24px', borderTop: '1px solid var(--border-subtle)' }}>{footer}</div>}
    </div>
  </div>;
}