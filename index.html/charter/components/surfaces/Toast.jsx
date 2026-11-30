import React from 'react';
import { Icon } from '../core/Icon.jsx';
const T = { success: ['check-circle-2', 'var(--success)'], info: ['sparkles', 'var(--neon-magenta)'], warning: ['alert-triangle', 'var(--league-gold)'], danger: ['octagon-alert', 'var(--danger)'] };
export function Toast({ tone = 'info', title, children, onClose, style }) {
  const [ic, c] = T[tone] || T.info;
  return <div role="status" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', width: 360, maxWidth: '100%', padding: '14px 14px 14px 16px', background: 'var(--surface-raised)', border: '1px solid var(--cosmos-600)', borderRadius: 'var(--radius-md)', boxShadow: '0 0 0 1px ' + c + ', 0 0 18px -4px ' + c + ', var(--shadow-pop)', ...style }}>
    <Icon name={ic} size={20} color={c} style={{ marginTop: 1 }} />
    <div style={{ flex: 1, minWidth: 0 }}>{title && <div style={{ font: '700 15px/1.3 var(--font-sans)', color: 'var(--fg-1)' }}>{title}</div>}{children && <div style={{ font: '400 14px/1.45 var(--font-sans)', color: 'var(--fg-2)', marginTop: 2 }}>{children}</div>}</div>
    {onClose && <span role="button" aria-label="Dismiss" onClick={onClose} style={{ cursor: 'pointer', color: 'var(--fg-3)' }}><Icon name="x" size={16} /></span>}
  </div>;
}