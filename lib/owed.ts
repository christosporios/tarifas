// Whoever has paid for a pass and is then off the wireless, or kept out of the city, for long gets the money for what is left of it back, by itself (the owner, 29 December 2026). From how many days on an admin says (`refundDays` in lib/settings.ts), and 0 is nobody.
// Here it is only written down, at the moment in which they are cut off: so nothing from before the switch was on ever counts. The city server does that as well, and knows nothing of Stripe. The letter and the money: lib/refunds.ts.
import { and, eq, gt, inArray, isNotNull, isNull, sql } from 'drizzle-orm';
import { passes, rebates, refunds } from '../db/schema';
import { db } from './db';
import { HOUR, alone, row } from './hours';
import { settled } from './settings';
import { why as wrong } from './why';

export const DAY = 24 * HOUR;
export const WAITS = DAY; // so long after they were cut off the money goes, or sooner if the pass would be over by then, and until then they have the pass: if it was a mistake an admin takes it back, and nothing has happened
const SLACK = 60_000; // a strike is judged some seconds before it gets here

/** How much of the price goes back: the part for the time that was left when they were cut off, as for whoever changes their mind (app/(text)/oroi). So nobody plays for most of a pass and then has themselves cut off to have it for nothing (the owner's choice). left: how much there still is of the pass's own hours, in milliseconds. */
export const part = ({ cents, hours, left }: { cents: number; hours: number; left: number }) => Math.min(cents, Math.ceil((cents * left) / (hours * HOUR)));

/** These numbers of one player have just been taken off the air, or are kept out, until then. Nothing that goes wrong here may let them speak again, so it only says so in the log. */
export async function owe(why: 'quiet' | 'banned', players: string[], until: number) {
  try {
    const { refundDays: days } = await settled(), from = Date.now(), least = from + days * DAY - SLACK;
    if (!days || until < least || !(await (await db()).select({ id: passes.id }).from(passes).where(and(inArray(passes.playerId, players), eq(passes.kind, 'paid'), isNull(passes.refundedAt), gt(passes.until, new Date()))).limit(1)).length) return;
    await alone(async (t, now) => {
      for (const player of players) for (const { id, left, until: ends } of await row(t, player, now)) {
        const [p] = await t.select().from(passes).where(and(eq(passes.id, id), eq(passes.kind, 'paid'), gt(passes.cents, 0), isNotNull(passes.payment)));
        if (!p) continue;
        // what they have back already, or are about to get, because the price went down (lib/rebates.ts)
        const [{ back }] = await t.select({ back: sql<number>`coalesce(sum(${rebates.cents}), 0)::int` }).from(rebates).where(and(eq(rebates.passId, id), inArray(rebates.state, ['going', 'done']))), paid = p.cents - back;
        const it = { why, at: new Date(now), least: new Date(least), due: new Date(now + Math.min(WAITS, (ends - now) / 2)), cents: part({ cents: paid, hours: p.hours, left }), state: 'waits' as const, told: null, tries: 0, trouble: null };
        // who is cut off once more while the first time still holds gets nothing new. After that was taken back it begins again
        await t.insert(refunds).values({ passId: id, ...it }).onConflictDoUpdate({ target: refunds.passId, set: it, setWhere: sql`${refunds.state} = 'kept'` });
      }
    });
  } catch (e) {
    console.warn('[refunds]', wrong(e));
  }
}
