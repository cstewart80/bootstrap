import React from 'react';
export function PrideRule({ short, width = 180, style }) {
  return <div role="presentation" style={{ height: short ? 'var(--rule-pride-short)' : 'var(--rule-pride)', width: short ? width : '100%', margin: short ? '0 auto' : 0, background: 'var(--gradient-pride)', ...style }} />;
}