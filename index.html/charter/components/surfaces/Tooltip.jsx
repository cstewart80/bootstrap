import React, { useState } from 'react';
export function Tooltip({ content, placement = 'top', children }) {
  const [show, setShow] = useState(false);
  const pos = placement === 'bottom' ? { top: '100%', marginTop: 8 } : { bottom: '100%', marginBottom: 8 };
  return <span onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)} onFocus={() => setShow(true)} onBlur={() => setShow(false)} style={{ position: 'relative', display: 'inline-flex' }}>
    {children}
    <span role="tooltip" style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', ...pos, whiteSpace: 'nowrap', padding: '6px 10px', borderRadius: 'var(--radius-sm)', background: 'var(--cosmos-950)', border: '1px solid var(--neon-magenta)', boxShadow: 'var(--glow-magenta)', color: 'var(--fg-1)', font: '400 12px/1.3 var(--font-mono)', letterSpacing: '.04em', pointerEvents: 'none', opacity: show ? 1 : 0, transition: 'opacity var(--dur-fast)', zIndex: 50 }}>{content}</span>
  </span>;
}