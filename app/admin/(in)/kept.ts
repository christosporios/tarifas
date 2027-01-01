import { afar } from '@/lib/afar';
import { came, cohorts, reach, week } from '@/lib/back';
import type { Range } from '@/lib/crowd';
import { aside } from '@/lib/db';
import { economy } from '@/lib/economy';
import { met, talk } from '@/lib/events';
import { firsts, hostedTalk, tried } from '@/lib/firsttime';
import { guests } from '@/lib/guests';
import { kept } from '@/lib/minute';
import { money } from '@/lib/money';
import { heed, sofar } from '@/lib/sofar';
import { bought, buyers, hourly, queues } from '@/lib/sold';
import { byCity, stats, wheel } from '@/lib/stats';
import { given } from '@/lib/strikes';
import { towns } from '@/lib/towns';
import { FIRST } from '@/src/cities/signs.js';
import type { Glance } from './nav';

/** For the sums that take seconds: on the panel's one connection (lib/db.ts), one after the other, so that no player waits for them. All others are short, and would wait there for these: on 31 December 2026 every page of the panel did. */
const slow = <A extends (string | number | undefined)[], T>(ask: (...of: A) => Promise<T>) => kept((...of: A) => aside(() => ask(...of)));
/** The sums over many days, which are much work and change little. Never what an admin can change. */
export const sums = slow(stats), earned = kept(money), spoke = slow(talk), struck = kept(given), small = slow(met), apart = kept(byCity), drove = kept(wheel), spread = kept((days: Range, city: string = FIRST) => afar(days, city));
export const arrived = kept(came), again = kept(cohorts), weekly = kept(week), far = slow(reach), sales = kept(bought), waits = kept(queues), byHour = kept(hourly), payers = kept(buyers), purses = slow(economy), newcomers = kept(firsts), trial = kept(tried), hosts = kept(hostedTalk), rare = kept(guests);

const day = kept(sofar);
let last: { at: number; is: Awaited<ReturnType<typeof sofar>> } | undefined;
/** The day so far. Every page needs it for the rail, and it goes through all that was said today, so nobody waits for it who can have the one before: that is a minute old, or as old as the last page that somebody opened, but never more than ten minutes. */
export async function soon() {
  const next = day().then((is) => ((last = { at: Date.now(), is }), is));
  if (!last || Date.now() - last.at > 600_000) return next;
  next.catch(() => {}); // whoever asks next hears of it, if it goes on
  return last.is;
}

/** What the rail says beside its names. The cities are asked each time, the day's numbers at most once a minute. */
export async function glance(): Promise<Glance> {
  const [all, { now }] = await Promise.all([towns(), soon()]);
  return { towns: all.list, players: now.players, paid: now.paid, heed: (await heed(all)).length, at: Date.now() };
}
