import React, { useState } from 'react';
import { Icon } from './Icon.jsx';
const SIZES = { sm: { h: 32, px: 14, fs: 13, ic: 14 }, md: { h: 42, px: 20, fs: 15, ic: 16 }, lg: { h: 54, px: 28, fs: 17, ic: 18 } };
export function Button({ variant = 'primary', size = 'md', icon, iconRight, disabled, fullWidth, children, style, ...rest }) {
  const [hover, setHover] = useState(false); const [press, setPress] = useState(false);
  const s = SIZES[size] || SIZES.md; const on = hover && !disabled;
  const v = {
    primary: { background: on ? 'var(--action-primary-hover)' : 'var(--neon-magenta)', color: 'var(--fg-on-neon)', border: '2px solid transparent', boxShadow: on ? 'var(--glow-magenta-strong)' : 'var(--glow-magenta)' },
    secondary: { background: on ? 'rgba(240,60,240,.12)' : 'transparent', color: 'var(--neon-magenta-soft)', border: '2px solid var(--neon-magenta)', boxShadow: on ? 'var(--glow-magenta)' : 'none' },
    glass: { background: 'var(--gradient-glass)', color: 'var(--fg-1)', border: '2px solid ' + (on ? 'var(--neon-magenta)' : 'rgba(240,176,240,.55)'), boxShadow: 'var(--glass-highlight)' + (on ? ',var(--glow-blue)' : '') },
    gold: { background: on ? '#FFD43B' : 'var(--league-gold)', color: 'var(--fg-on-neon)', border: '2px solid transparent', boxShadow: on ? 'var(--glow-gold)' : 'none' },
    ghost: { background: on ? 'rgba(255,255,255,.06)' : 'transparent', color: 'var(--fg-1)', border: '2px solid transparent', boxShadow: 'none' },
  }[variant];
  return <button disabled={disabled} onMouseEnter={() => setHover(true)} onMouseLeave={() => { setHover(false); setPress(false); }} onMouseDown={() => setPress(true)} onMouseUp={() => setPress(false)} {...rest}
    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: s.h, padding: `0 ${s.px}px`, width: fullWidth ? '100%' : undefined, borderRadius: 'var(--radius-pill)', font: `700 ${s.fs}px/1 var(--font-sans)`, letterSpacing: '.02em', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? .4 : 1, transform: press && !disabled ? 'scale(.97)' : 'none', transition: 'box-shadow var(--dur-base) var(--ease-glow), background var(--dur-base), transform var(--dur-fast)', ...v, ...style }}>
    {icon && <Icon name={icon} size={s.ic} />}{children}{iconRight && <Icon name={iconRight} size={s.ic} />}
  </button>;
}