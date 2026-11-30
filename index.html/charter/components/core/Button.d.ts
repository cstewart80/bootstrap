import * as React from 'react';
/**
 * Pill-shaped neon action button.
 * @startingPoint section="Core" subtitle="Neon pill buttons in five variants" viewport="700x260"
 */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'glass' | 'gold' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  /** Lucide icon name before label */ icon?: string;
  /** Lucide icon name after label */ iconRight?: string;
  fullWidth?: boolean;
  children?: React.ReactNode;
}
export declare function Button(props: ButtonProps): JSX.Element;