import * as React from 'react';
/** Hover/focus hint. */
export interface TooltipProps { content: React.ReactNode; placement?: 'top' | 'bottom'; children: React.ReactNode; }
export declare function Tooltip(props: TooltipProps): JSX.Element;