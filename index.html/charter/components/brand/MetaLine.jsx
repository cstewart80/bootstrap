import React from 'react';
export function MetaLine({ children, align = 'center', color, style }) {
  return <div style={{ font: 'var(--type-meta)', letterSpacing: 'var(--tracking-meta)', textTransform: 'uppercase', color: color || 'var(--text-meta)', textAlign: align, ...style }}>{children}</div>;
}