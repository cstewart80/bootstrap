import React from 'react';
export function Tabs({ items = [], value, onChange, style }) {
  return <div role="tablist" style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border-subtle)', overflowX: 'auto', ...style }}>
    {items.map(it => { const id = typeof it === 'string' ? it : it.value; const lbl = typeof it === 'string' ? it : it.label; const on = id === value;
      return <button key={id} role="tab" aria-selected={on} onClick={() => onChange && onChange(id)}
        style={{ position: 'relative', background: 'none', border: 'none', padding: '12px 16px', cursor: 'pointer', whiteSpace: 'nowrap', font: (on ? '700' : '500') + ' 15px/1 var(--font-sans)', color: on ? 'var(--fg-1)' : 'var(--fg-3)', textShadow: on ? 'var(--glow-text-magenta)' : 'none', transition: 'color var(--dur-base)' }}>
        {lbl}<span style={{ position: 'absolute', left: 8, right: 8, bottom: -1, height: 3, borderRadius: 2, background: on ? 'var(--neon-magenta)' : 'transparent', boxShadow: on ? '0 0 10px var(--neon-magenta)' : 'none' }} />
      </button>; })}
  </div>;
}