import * as React from 'react';
/** Underlined tab bar with neon indicator. */
export interface TabsProps { items: (string | { value: string; label: string })[]; value: string; onChange?: (value: string) => void; style?: React.CSSProperties; }
export declare function Tabs(props: TabsProps): JSX.Element;