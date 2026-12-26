import type { ReactNode } from 'react';
import { Sub } from './nav';

/** The top of a page: the name of its part, what goes with it, at the right what changes the page, and under it the pages of the part. */
export function Head({ title, when, more, children }: { title: ReactNode; when?: ReactNode; more?: Record<string, ReactNode>; children?: ReactNode }) {
  return (
    <>
      <div className="head">{typeof title === 'string' ? <h1>{title}</h1> : title}{when}{children && <div className="right">{children}</div>}</div>
      <Sub more={more} />
    </>
  );
}
