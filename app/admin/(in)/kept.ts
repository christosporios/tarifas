import { afar } from '@/lib/afar';
import { today as soon } from '@/lib/counts';
import type { Range } from '@/lib/crowd';
import { hostedTalk, tried } from '@/lib/firsttime';
import { guests } from '@/lib/guests';
import { kept } from '@/lib/minute';
import { heed } from '@/lib/sofar';
import { bought, buyers, hourly, queues } from '@/lib/sold';
import { given } from '@/lib/strikes';
import { towns } from '@/lib/towns';
import { FIRST } from '@/src/cities/signs.js';
import type { Glance } from './nav';

// the big ones, which are counted ahead and may be some minutes old: each page says from when they are, with asOf
export { asOf, atWheel as drove, cash as earned, crowds as arrived, hours as weekly, inEach as apart, newcomers, numbers as sums, purses, reached as far, returned as again, road as small, talks, today as soon, wireless as spoke } from '@/lib/counts';
/** The sums over many days that are less work, kept for a minute. Never what an admin can change. */
export const struck = kept(given), spread = kept((days: Range, city: string = FIRST) => afar(days, city)), sales = kept(bought), waits = kept(queues), byHour = kept(hourly), payers = kept(buyers), trial = kept(tried), hosts = kept(hostedTalk), rare = kept(guests);

/** What the rail says beside its names. The cities are asked each time, the day's numbers at most once a minute. */
export async function glance(): Promise<Glance> {
  const [all, { now }] = await Promise.all([towns(), soon()]);
  return { towns: all.list, players: now.players, paid: now.paid, heed: (await heed(all)).length, at: Date.now() };
}
