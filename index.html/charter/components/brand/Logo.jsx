import React from 'react';
const SRC = { full: 'gwigl-logo.png', emblem: 'gwigl-emblem-crop.png', wordmark: 'gwigl-wordmark-crop.png' };
export function Logo({ variant = 'full', size = 160, base = 'assets/', alt = 'Golden Wingers Intergalactic League', style }) {
  const ratio = variant === 'wordmark' ? 190 / 760 : 1;
  return <img src={base + SRC[variant]} alt={alt} width={size} height={Math.round(size * ratio)} style={{ display: 'block', borderRadius: variant === 'full' ? 'var(--radius-sm)' : 4, objectFit: 'cover', ...style }} />;
}