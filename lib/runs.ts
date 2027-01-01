// Whether a package of adverts (lib/packs.ts) is out at a moment. The posters, the radio and the passengers all go by this.
import { sql } from 'drizzle-orm';

export type Span = { on: boolean; starts: number | null; ends: number | null }; // milliseconds since 1970
/** wait: it is switched on, and its first moment is still to come. */
export type State = 'off' | 'wait' | 'runs' | 'over';
export const state = ({ on, starts, ends }: Span, t = Date.now()): State => (ends !== null && ends <= t ? 'over' : !on ? 'off' : starts !== null && starts > t ? 'wait' : 'runs');
export const runs = (p: Span, t?: number) => state(p, t) === 'runs';
/** The same in a query, about a row of `packs` that is called p there. */
export const RUNS = sql`(p.running and (p.starts is null or p.starts <= now()) and (p.ends is null or p.ends > now()))`;

/** The most of the shelters that packages have at any one moment from now on, in percent: two that follow each other may both have all of them. */
export function reserved(all: (Span & { share: number | null })[], t = Date.now()): number {
  const at = [t, ...all.flatMap((p) => (p.starts !== null && p.starts > t ? [p.starts] : []))]; // it only grows when one begins
  return Math.max(...at.map((m) => all.reduce((n, p) => n + (runs(p, m) ? p.share || 0 : 0), 0)));
}
