import * as React from 'react';
/** GWIGL raster logo. Pass base = relative path to the assets/ folder. */
export interface LogoProps { variant?: 'full' | 'emblem' | 'wordmark'; size?: number; base?: string; alt?: string; style?: React.CSSProperties; }
export declare function Logo(props: LogoProps): JSX.Element;