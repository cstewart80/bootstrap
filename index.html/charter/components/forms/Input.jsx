import React, { useState } from 'react';
const label = { font: '700 12px/1 var(--font-mono)', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--text-meta)' };
export function Input({ label: lbl, hint, error, disabled, style, inputStyle, ...rest }) {
  const [focus, setFocus] = useState(false);
  const bd = error ? 'var(--danger)' : focus ? 'var(--neon-magenta)' : 'var(--cosmos-600)';
  return <label style={{ display: 'flex', flexDirection: 'column', gap: 8, opacity: disabled ? .45 : 1, ...style }}>
    {lbl && <span style={label}>{lbl}</span>}
    <input disabled={disabled} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} {...rest}
      style={{ height: 44, padding: '0 14px', borderRadius: 'var(--radius-md)', background: 'var(--surface-input)', border: '2px solid ' + bd, boxShadow: focus && !error ? 'var(--glow-magenta)' : 'none', color: 'var(--fg-1)', font: '400 15px var(--font-sans)', outline: 'none', transition: 'all var(--dur-base)', ...inputStyle }} />
    {(error || hint) && <span style={{ font: '400 13px var(--font-sans)', color: error ? 'var(--danger)' : 'var(--fg-3)' }}>{error || hint}</span>}
  </label>;
}