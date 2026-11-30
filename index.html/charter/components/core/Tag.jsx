import React, { useState } from 'react';
import { Icon } from './Icon.jsx';
export function Tag({ selected, onRemove, onClick, children, style }) {
  const [hover, setHover] = useState(false);
  return <span onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 12px', borderRadius: 'var(--radius-pill)', cursor: onClick ? 'pointer' : 'default', background: selected ? 'var(--neon-magenta)' : hover && onClick ? 'var(--cosmos-700)' : 'var(--cosmos-800)', color: selected ? 'var(--fg-on-neon)' : 'var(--fg-2)', border: '1px solid ' + (selected ? 'var(--neon-magenta)' : 'var(--cosmos-600)'), boxShadow: selected ? 'var(--glow-magenta)' : 'none', font: '500 13px/1 var(--font-sans)', transition: 'all var(--dur-base)', ...style }}>
    {children}{onRemove && <span role="button" aria-label="Remove" onClick={e => { e.stopPropagation(); onRemove(); }} style={{ display: 'inline-flex', cursor: 'pointer', opacity: .8 }}><Icon name="x" size={14} /></span>}
  </span>;
}