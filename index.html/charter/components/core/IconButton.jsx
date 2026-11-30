import React, { useState } from 'react';
import { Icon } from './Icon.jsx';
export function IconButton({ icon, label, variant = 'outline', size = 40, disabled, style, ...rest }) {
  const [hover, setHover] = useState(false); const on = hover && !disabled;
  const v = { outline: { background: on ? 'rgba(240,60,240,.12)' : 'transparent', border: '2px solid var(--neon-magenta)', color: 'var(--neon-magenta-soft)', boxShadow: on ? 'var(--glow-magenta)' : 'none' },
    solid: { background: 'var(--neon-magenta)', border: '2px solid transparent', color: 'var(--fg-on-neon)', boxShadow: on ? 'var(--glow-magenta-strong)' : 'var(--glow-magenta)' },
    ghost: { background: on ? 'rgba(255,255,255,.08)' : 'transparent', border: '2px solid transparent', color: 'var(--fg-2)', boxShadow: 'none' } }[variant];
  return <button aria-label={label} title={label} disabled={disabled} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} {...rest}
    style={{ width: size, height: size, borderRadius: 'var(--radius-pill)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? .4 : 1, transition: 'all var(--dur-base) var(--ease-glow)', ...v, ...style }}>
    <Icon name={icon} size={Math.round(size * .45)} />
  </button>;
}