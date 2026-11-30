import React, { useState } from 'react';
import { Icon } from '../core/Icon.jsx';
const label = { font: '700 12px/1 var(--font-mono)', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--text-meta)' };
export function Select({ label: lbl, options = [], value, onChange, placeholder, disabled, style }) {
  const [focus, setFocus] = useState(false);
  return <label style={{ display: 'flex', flexDirection: 'column', gap: 8, opacity: disabled ? .45 : 1, ...style }}>
    {lbl && <span style={label}>{lbl}</span>}
    <span style={{ position: 'relative', display: 'flex' }}>
      <select disabled={disabled} value={value} onChange={e => onChange && onChange(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        style={{ appearance: 'none', width: '100%', height: 44, padding: '0 40px 0 14px', borderRadius: 'var(--radius-md)', background: 'var(--surface-input)', border: '2px solid ' + (focus ? 'var(--neon-magenta)' : 'var(--cosmos-600)'), boxShadow: focus ? 'var(--glow-magenta)' : 'none', color: 'var(--fg-1)', font: '400 15px var(--font-sans)', outline: 'none' }}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(o => typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <Icon name="chevron-down" size={18} color="var(--neon-magenta-soft)" style={{ position: 'absolute', right: 14, top: 13, pointerEvents: 'none' }} />
    </span>
  </label>;
}