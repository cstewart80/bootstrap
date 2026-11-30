import * as React from 'react';
/** Tracked mono uppercase line (charter masthead / footer). */
export interface MetaLineProps { children?: React.ReactNode; align?: 'left' | 'center' | 'right'; color?: string; style?: React.CSSProperties; }
export declare function MetaLine(props: MetaLineProps): JSX.Element;