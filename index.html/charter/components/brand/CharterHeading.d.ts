import * as React from 'react';
/** Charter-style heading: h1 gold uppercase centered; h2/h3 with ■ marker. */
export interface CharterHeadingProps { level?: 1 | 2 | 3; marker?: boolean; gold?: boolean; children?: React.ReactNode; style?: React.CSSProperties; }
export declare function CharterHeading(props: CharterHeadingProps): JSX.Element;