import React from 'react';
export function CharterHeading({ level = 2, marker = true, gold, children, style }) {
  if (level === 1) return <h1 style={{ margin: 0, font: 'var(--type-charter-h1)', color: 'var(--fg-gold)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-caps)', textAlign: 'center', textWrap: 'balance', ...style }}>{children}</h1>;
  const Tag = level === 3 ? 'h3' : 'h2';
  return <Tag style={{ margin: 0, display: 'flex', alignItems: 'baseline', gap: 10, font: level === 3 ? 'var(--type-h3)' : 'var(--type-h2)', color: gold ? 'var(--fg-gold)' : 'var(--fg-1)', ...style }}>
    {marker && <span aria-hidden="true" style={{ color: 'var(--neon-magenta)', fontSize: '.7em', textShadow: '0 0 8px var(--neon-magenta)' }}>■</span>}{children}
  </Tag>;
}