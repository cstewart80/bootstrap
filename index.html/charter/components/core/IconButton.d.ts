import * as React from 'react';
/** Circular icon-only button. */
export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { /** Lucide name */ icon: string; /** a11y label */ label: string; variant?: 'outline' | 'solid' | 'ghost'; size?: number; }
export declare function IconButton(props: IconButtonProps): JSX.Element;