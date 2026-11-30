import * as React from 'react';
/**
 * Content container on cosmos surfaces.
 * @startingPoint section="Surfaces" subtitle="Default, neon, nebula and charter cards" viewport="700x300"
 */
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> { variant?: 'default' | 'neon' | 'nebula' | 'charter'; interactive?: boolean; padding?: number | string; children?: React.ReactNode; }
export declare function Card(props: CardProps): JSX.Element;