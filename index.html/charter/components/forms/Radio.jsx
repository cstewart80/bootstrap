import React from 'react';
export function Radio({ checked, onChange, label, name, value, disabled, style }) {
  return <label style={{ display: 'inline-flex', alignItems: 'center', gap: 12, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? .45 : 1, color: 'var(--fg-2)', font: '400 15px/1.45 var(--font-sans)', ...style }}>
    <input type="radio" name={name} value={value} checked={!!checked} disabled={disabled} onChange={() => onChange && onChange(value)} style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }} />
    <span style={{ flex: 'none', width: 22, height: 22, borderRadius: '50%', border: '2px solid var(--neon-magenta)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxShadow: checked ? 'var(--glow-magenta)' : 'none' }}>{checked && <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--neon-magenta)' }} />}</span>
    {label && <span>{label}</span>}
  </label>;
}