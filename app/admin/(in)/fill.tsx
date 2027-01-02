import { type ReactNode, Suspense } from 'react';

async function There<T>({ of, children }: { of: Promise<T>; children: (is: T) => ReactNode }) {
  let is: T;
  try { is = await of; } catch { return <span className="soft">Δεν μετρήθηκε. Δοκιμάστε ξανά σε ένα λεπτό.</span>; }
  return children(is);
}
/** What has to wait for its numbers, while the page around it is there already. of: made before anything is awaited, so that they are all asked at once. wait: what stands there meanwhile. */
export function Fill<T>({ of, wait, children }: { of: Promise<T>; wait?: ReactNode; children: (is: T) => ReactNode }) {
  of.catch(() => {}); // it may fail before its place is drawn
  return <Suspense fallback={wait ?? <p className="soft" role="status">Μετράει…</p>}><There of={of}>{children}</There></Suspense>;
}
/** The tiles on top, as they stand until their numbers are there. */
export const Blank = ({ names }: { names: string[] }) => <div className="tiles t5" aria-busy="true">{names.map((name) => <div key={name} className="tile"><span>{name}</span><b className="soft">…</b><small>μετράει</small></div>)}</div>;
