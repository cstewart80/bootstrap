import * as React from 'react';
/** Native select styled as a neon field. */
export interface SelectProps { label?: string; options: (string | { value: string; label: string })[]; value?: string; onChange?: (v: string) => void; placeholder?: string; disabled?: boolean; style?: React.CSSProperties; }
export declare function Select(props: SelectProps): JSX.Element;