import React, { useState } from 'react';
export function Card({ variant = 'default', interactive, padding = 24, children, style, ...rest }) {
  const [hover, setHover] = useState(false); const on = interactive && hover;
  const v = { default: { background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', boxShadow: on ? 'var(--glow-magenta)' : 'var(--shadow-card)' },
    neon: { background: 'var(--surface-cosmic)', border: '2px solid var(--neon-magenta)', boxShadow: on ? 'var(--glow-magenta-strong)' : 'var(--glow-magenta)' },
    nebula: { background: 'var(--gradient-nebula)', border: '1px solid var(--cosmos-600)', boxShadow: on ? 'var(--glow-blue)' : 'var(--shadow-card)' },
    charter: { background: 'var(--void)', border: 'none', borderRadius: 0, boxShadow: 'none' } }[variant];
  return <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} {...rest}
    style={{ borderRadius: 'var(--radius-lg)', padding, color: 'var(--text-body)', cursor: interactive ? 'pointer' : undefined, transform: on ? 'translateY(-2px)' : 'none', transition: 'box-shadow var(--dur-base) var(--ease-glow), transform var(--dur-base) var(--ease-out)', ...v, ...style }}>{children}</div>;
}