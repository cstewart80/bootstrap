import React from 'react';
const TONES = { magenta: ['rgba(240,60,240,.16)', 'var(--neon-magenta-soft)', 'var(--neon-magenta)'], blue: ['rgba(42,27,255,.22)', '#B9B3FF', 'var(--electric-blue)'], gold: ['rgba(245,197,24,.14)', 'var(--league-gold)', 'var(--league-gold-deep)'], success: ['rgba(59,209,111,.14)', 'var(--success)', 'var(--success)'], danger: ['rgba(255,77,109,.14)', 'var(--danger)', 'var(--danger)'], neutral: ['var(--cosmos-800)', 'var(--fg-2)', 'var(--cosmos-600)'] };
export function Badge({ tone = 'magenta', dot, children, style }) {
  const [bg, fg, bd] = TONES[tone] || TONES.magenta;
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 22, padding: '0 9px', borderRadius: 'var(--radius-pill)', background: bg, color: fg, border: '1px solid ' + bd, font: '700 11px/1 var(--font-mono)', letterSpacing: '.1em', textTransform: 'uppercase', whiteSpace: 'nowrap', ...style }}>
    {dot && <span style={{ width: 6, height: 6, borderRadius: 3, background: fg, boxShadow: '0 0 6px ' + fg }} />}{children}</span>;
}