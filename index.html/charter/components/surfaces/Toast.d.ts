import * as React from 'react';
/** Transient notification. Position it yourself (fixed bottom-right). */
export interface ToastProps { tone?: 'success' | 'info' | 'warning' | 'danger'; title?: React.ReactNode; children?: React.ReactNode; onClose?: () => void; style?: React.CSSProperties; }
export declare function Toast(props: ToastProps): JSX.Element;