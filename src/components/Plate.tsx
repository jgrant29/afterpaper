import { useMemo } from 'react';
import type { Paper } from '../data/papers';
import { plate } from '../lib/draw';

/** A paper's hand-inked illustration. The SVG is generated (and seeded) once per paper and size. */
export function Plate({ paper, w, h, salt = '', className = '' }: { paper: Paper; w: number; h: number; salt?: string; className?: string }) {
  const svg = useMemo(() => plate(paper, w, h, salt), [paper, w, h, salt]);
  return <span className={`press block ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}

/** A static SVG string (logo, background bloom). */
export function Svg({ html, className = '' }: { html: string; className?: string }) {
  return <span className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}
