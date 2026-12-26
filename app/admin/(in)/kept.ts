import { afar } from '@/lib/afar';
import type { Range } from '@/lib/crowd';
import { met, talk } from '@/lib/events';
import { money } from '@/lib/money';
import { byCity, daily, stats } from '@/lib/stats';
import { FIRST } from '@/src/cities/signs.js';

const FRESH = 60_000; // milliseconds

/** Whoever asks for the same within a minute gets the same answer. */
function kept<A extends (string | number | undefined)[], T>(ask: (...of: A) => Promise<T>) {
  const known = new Map<string, { at: number; is: Promise<T> }>();
  return (...of: A): Promise<T> => {
    const key = JSON.stringify(of), was = known.get(key);
    if (was && Date.now() - was.at < FRESH) return was.is;
    const now = { at: Date.now(), is: ask(...of) };
    known.set(key, now);
    now.is.catch(() => known.get(key) === now && known.delete(key));
    return now.is;
  };
}
/** The sums over many days, which are much work and change little. Never what an admin can change. */
export const sums = kept(stats), played = kept(daily), earned = kept(money), spoke = kept(talk), small = kept(met), apart = kept(byCity), spread = kept((days: Range, city: string = FIRST) => afar(days, city));
