// Trials: something is done one way for one half of the players and as before for the other, until it is known which is better. A new one is a line in TRIALS, a call of enrol() where the two ways part, and arm() for whoever has to know later.
// The draw is made here and not in the browser, and it is written down, so that whoever is counted is exactly who was drawn, and nobody changes sides. `onward`, `taste` and `brakes` are from before this and draw in the browser (half() in src/level.js).
import { createHash } from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import { trials } from '../db/schema';
import { db, rows } from './db';
import { OURS } from './money';

export type Arm = 'on' | 'off';
/** per: how many are needed in each half before anything is said about it. That is decided before the trial begins: whoever looks every day and stops when it looks good finds something in every second trial of nothing. */
export const TRIALS = {
  tutorial: { per: 1500 }, // enough to see 5 in a hundred more or fewer who drive for half an hour, four times out of five, where a bit more than one in three do. Until the evening of its first day it was decided by the second passenger, with 1600
  pick: { per: 3800 }, // the passes in the queue as a choice (lib/pick.ts): enough to see half as many buyers again, four times out of five
  sonnet55: { per: 600 }, // who writes for the passengers (lib/writer.ts): enough to see 8 in a hundred more or fewer who drive again the next day, four times out of five, if about four in ten do
} satisfies Record<string, { per: number }>;
export type Trial = keyof typeof TRIALS;

/** A number from 0 up to 1 that is always the same for this player and this purpose, and says nothing about any other. */
export const lot = (purpose: string, player: string) => createHash('sha256').update(`${purpose}:${player}`).digest().readUInt32BE() / 2 ** 32;
/** Which half they would be in, or null: not in the trial at all. share: how many in a hundred are. The two are drawn apart, so a larger share takes in more people and moves nobody. */
export const drawn = (name: Trial, player: string, share: number): Arm | null => (lot(`${name}:in`, player) * 100 < share ? (lot(`${name}:arm`, player) < 0.5 ? 'on' : 'off') : null);

/** The half that somebody is in, if they are. */
export async function arm(name: Trial, player: string): Promise<Arm | null> {
  const [r] = await (await db()).select({ arm: trials.arm }).from(trials).where(and(eq(trials.name, name), eq(trials.playerId, player)));
  return r?.arm ?? null;
}
/** Draws for somebody who is there for the first time, writes it down and says which half it is. They need not have driven yet: the number in their cookie is enough. */
export async function enrol(name: Trial, player: string, share: number): Promise<Arm | null> {
  const to = drawn(name, player, share);
  if (to) await (await db()).insert(trials).values({ name, playerId: player, arm: to }).onConflictDoNothing();
  return to && arm(name, player);
}

/** What each half has paid since it was drawn: how many are in it, how many of them bought a pass, how many passes, and cents before tax and fees. Without what went back, also when it was only the difference to a lower price: whoever got that stays a buyer. Passes that were given are not in it. days: only those drawn in the last so many. */
export type Till = { people: number; buyers: number; passes: number; cents: number };
export async function till(name: Trial, days = 365): Promise<Record<Arm, Till>> {
  const list = await rows<Till & { arm: Arm }>(sql`
    select t.arm, count(distinct t.player_id)::int as people, count(distinct p.player_id)::int as buyers, count(p.id)::int as passes, coalesce(sum(${OURS}), 0)::int as cents
    from trials t left join passes p on p.player_id = t.player_id and p.kind = 'paid' and p.refunded_at is null and p.created_at >= t.at
    where t.name = ${name} and t.at >= now() - ${days}::int * interval '1 day' group by 1`);
  const of = (arm: Arm) => { const { people = 0, buyers = 0, passes = 0, cents = 0 } = list.find((r) => r.arm === arm) || {}; return { people, buyers, passes, cents }; };
  return { on: of('on'), off: of('off') };
}

/** With fewer than this in one of the halves it is always said out of how many, and that they are few: one of one is 100%, and says nothing. */
export const FEW = 30;

const Z = 1.96; // for 95 in a hundred
/** How far two parts of a whole are from each other, in shares of 1, and between which two numbers that is in 95 of 100 trials like this one. */
export type Apart = { on: number; off: number; by: number; from: number; to: number };
/** Null: one of the halves is empty. Newcombe's way, which is right for small numbers and for parts near none and all as well. */
export function apart(on: { n: number; of: number }, off: { n: number; of: number }): Apart | null {
  if (!on.of || !off.of) return null;
  const [a, b] = [on, off].map(({ n, of }) => {
    const p = n / of, d = 1 + Z ** 2 / of, mid = (p + Z ** 2 / (2 * of)) / d, half = (Z * Math.sqrt((p * (1 - p)) / of + Z ** 2 / (4 * of ** 2))) / d;
    return { p, low: mid - half, high: mid + half };
  });
  const by = a.p - b.p;
  return { on: a.p, off: b.p, by, from: by - Math.hypot(a.p - a.low, b.high - b.p), to: by + Math.hypot(a.high - a.p, b.p - b.low) };
}
/** What a trial says so far. early: too few of them yet. uneven: the halves are too different in size for a fair draw, so something loses people on one side, and the rest is worth nothing. Then better, worse, or same: no difference that these numbers could show. */
export type Says = 'early' | 'uneven' | 'better' | 'worse' | 'same';
export function says(name: Trial, on: { n: number; of: number }, off: { n: number; of: number }): Says {
  const all = on.of + off.of;
  if (all >= 100 && Math.abs(on.of - off.of) / Math.sqrt(all) > 3.29) return 'uneven'; // once in a thousand by chance
  if (Math.min(on.of, off.of) < TRIALS[name].per) return 'early';
  const d = apart(on, off)!;
  return d.from > 0 ? 'better' : d.to < 0 ? 'worse' : 'same';
}
