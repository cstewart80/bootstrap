import React from 'react';
export function Switch({ checked, onChange, label, disabled, style }) {
  return <label style={{ display: 'inline-flex', alignItems: 'center', gap: 12, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? .45 : 1, color: 'var(--fg-2)', font: '400 15px var(--font-sans)', ...style }}>
    <button type="button" role="switch" aria-checked={!!checked} disabled={disabled} onClick={() => onChange && onChange(!checked)}
      style={{ position: 'relative', width: 46, height: 26, borderRadius: 13, padding: 0, cursor: 'inherit', border: '2px solid ' + (checked ? 'var(--neon-magenta)' : 'var(--cosmos-600)'), background: checked ? 'rgba(240,60,240,.25)' : 'var(--surface-input)', boxShadow: checked ? 'var(--glow-magenta)' : 'none', transition: 'all var(--dur-base) var(--ease-out)' }}>
      <span style={{ position: 'absolute', top: 2, left: checked ? 22 : 2, width: 18, height: 18, borderRadius: 9, background: checked ? 'var(--neon-magenta)' : 'var(--fg-3)', transition: 'left var(--dur-base) var(--ease-out)' }} />
    </button>
    {label && <span>{label}</span>}
  </label>;
}