import * as React from 'react';
/** Modal with pride top rule and blurred overlay. */
export interface DialogProps { open: boolean; onClose?: () => void; title?: React.ReactNode; children?: React.ReactNode; footer?: React.ReactNode; width?: number; }
export declare function Dialog(props: DialogProps): JSX.Element | null;