import * as React from 'react';
/** Lucide icon (CDN, masked so it takes currentColor). */
export interface IconProps { /** Lucide icon name, kebab-case e.g. "sparkles" */ name: string; size?: number; color?: string; style?: React.CSSProperties; }
export declare function Icon(props: IconProps): JSX.Element;