import React from 'react';
import { Icon } from '../core/Icon.jsx';
export function Checkbox({ checked, onChange, label, disabled, style }) {
  return <label style={{ display: 'inline-flex', alignItems: 'flex-start', gap: 12, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? .45 : 1, color: 'var(--fg-2)', font: '400 15px/1.45 var(--font-sans)', ...style }}>
    <input type="checkbox" checked={!!checked} disabled={disabled} onChange={e => onChange && onChange(e.target.checked)} style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }} />
    <span style={{ flex: 'none', width: 22, height: 22, marginTop: 0, borderRadius: 'var(--radius-sm)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--neon-magenta)', background: checked ? 'var(--neon-magenta)' : 'transparent', boxShadow: checked ? 'var(--glow-magenta)' : 'none', color: 'var(--fg-on-neon)', transition: 'all var(--dur-base)' }}>{checked && <Icon name="check" size={14} />}</span>
    {label && <span>{label}</span>}
  </label>;
}