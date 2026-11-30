import * as React from 'react';
/** Labeled text field. */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { label?: string; hint?: string; error?: string; inputStyle?: React.CSSProperties; }
export declare function Input(props: InputProps): JSX.Element;