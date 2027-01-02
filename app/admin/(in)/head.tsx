import Link from 'next/link';
import type { ReactNode } from 'react';
import { Fill } from './fill';
import { Sub } from './nav';
import { CLOCK, SPANS, at, span } from './say';

/** The top of a page: the name of its part, what goes with it, at the right what changes the page, and under it the pages of the part. from: when its numbers were counted (asOf in lib/counts.ts), which may be some minutes ago, or a promise of it where the page does not wait for them. */
export function Head({ title, when, from, more, children }: { title: ReactNode; when?: ReactNode; from?: number | Promise<number>; more?: Record<string, ReactNode>; children?: ReactNode }) {
  return (
    <>
      <div className="head">{typeof title === 'string' ? <h1>{title}</h1> : title}{when}{from !== undefined && <span className="when">{typeof from === 'number' ? `Αριθμοί από τις ${at(from, CLOCK)}` : <Fill of={from} wait="Μετράει…">{(t) => `Αριθμοί από τις ${at(t, CLOCK)}`}</Fill>}</span>}{children && <div className="right">{children}</div>}</div>
      <Sub more={more} />
    </>
  );
}
/** How far back a page of numbers goes. to: its address with so many days. */
export const Back = ({ days, to }: { days: number; to: (days: number) => string }) => <nav className="pick spans" aria-label="Διάστημα">{SPANS.map((d) => <Link key={d} href={to(d)} aria-current={d === days ? 'true' : undefined}>{span(d)}</Link>)}</nav>;
