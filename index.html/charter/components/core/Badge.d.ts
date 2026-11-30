import * as React from 'react';
/** Small mono status label. */
export interface BadgeProps { tone?: 'magenta' | 'blue' | 'gold' | 'success' | 'danger' | 'neutral'; dot?: boolean; children?: React.ReactNode; style?: React.CSSProperties; }
export declare function Badge(props: BadgeProps): JSX.Element;