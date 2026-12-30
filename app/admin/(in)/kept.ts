import { afar } from '@/lib/afar';
import { apps, choices } from '@/lib/apps';
import { came, cohorts, reach, week } from '@/lib/back';
import type { Range } from '@/lib/crowd';
import { economy } from '@/lib/economy';
import { met, talk } from '@/lib/events';
import { firsts, hostedTalk, tried } from '@/lib/firsttime';
import { kept } from '@/lib/minute';
import { money } from '@/lib/money';
import { heed, sofar } from '@/lib/sofar';
import { bought, buyers, queues } from '@/lib/sold';
import { byCity, stats, wheel } from '@/lib/stats';
import { given } from '@/lib/strikes';
import { towns } from '@/lib/towns';
import { FIRST } from '@/src/cities/signs.js';
import type { Glance } from './nav';

/** The sums over many days, which are much work and change little. Never what an admin can change. */
export const sums = kept(stats), earned = kept(money), spoke = kept(talk), struck = kept(given), small = kept(met), apart = kept(byCity), drove = kept(wheel), spread = kept((days: Range, city: string = FIRST) => afar(days, city));
export const soon = kept(sofar), arrived = kept(came), again = kept(cohorts), weekly = kept(week), far = kept(reach), sales = kept(bought), waits = kept(queues), payers = kept(buyers), purses = kept(economy), newcomers = kept(firsts), trial = kept(tried), hosts = kept(hostedTalk), natives = kept(apps), chosen = kept(choices);

/** What the rail says beside its names. The cities are asked each time, the day's numbers at most once a minute. */
export async function glance(): Promise<Glance> {
  const [all, { now }] = await Promise.all([towns(), soon()]);
  return { towns: all.list, players: now.players, paid: now.paid, heed: (await heed(all)).length, at: Date.now() };
}
