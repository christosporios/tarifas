// Trials: something is done one way for one half of the players and as before for the other, until it is known which is better. A new one is a line in TRIALS, a call of enrol() where the two ways part, and arm() for whoever has to know later.
// The draw is made here and not in the browser, and it is written down, so that whoever is counted is exactly who was drawn, and nobody changes sides. `brakes` is from before this and draws in the browser (half() in src/level.js).
import { createHash } from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import { trials } from '../db/schema';
import { db, rows } from './db';
import { OURS } from './money';

export type Arm = 'on' | 'off';
/** per: how many are needed in each half before anything is said about it. That is decided before the trial begins: whoever looks every day and stops when it looks good finds something in every second trial of nothing. */
/** part: how much of them get it, where that is not one half. */
export const TRIALS = {
  tutorial: { per: 1500 }, // the first ride with the passenger who says how things are done, of 1100 to 1700 metres. It ended on 29 December 2026 with no difference: 52.5 in a hundred drove for half an hour with that passenger, and 50.8 without (1618 and 1603 of them)
  shorter: { per: 1600 }, // the same for a few hours of that evening, with a ride that was to be a third shorter and was not where most shifts start. Nothing was read from it
  near: { per: 1600 }, // the same, with that shorter ride wherever a shift starts. It ran for the night of 30 December, and outside Athens most of those rides were as long as before: somebody waves before the server has said which half it is. Nothing was read from it
  close: { per: 1600 }, // the same passenger, and at last a ride of about 1100 metres wherever the shift starts (FAR in src/game/host.js): enough to see 5 in a hundred more or fewer who drive for half an hour, four times out of five, where about half do
  sonnet55: { per: 600 }, // who writes for the passengers (lib/writer.ts): enough to see 8 in a hundred more or fewer who drive again the next day, four times out of five, if about four in ten do
  story: { per: 600 }, // whether passengers take up what the driver made up earlier (lib/story.ts): the same question and the same number
  storyMost: { per: 600, part: 0.9 }, // the same once nine in ten have it (from 2 January 2027). A trial of its own: whoever was drawn by halves on other days cannot be counted together with these
} satisfies Record<string, { per: number; part?: number }>;
export type Trial = keyof typeof TRIALS;
const part = (name: Trial) => (TRIALS[name] as { per: number; part?: number }).part ?? 0.5;
/** Which of them the first passenger is in now (lib/tutorial.ts), and which it was in before. Whoever tries another version of it takes another name here: then it counts from nothing, and nobody who had the last one is in it. */
export const FIRST = 'close' satisfies Trial, BEFORE = ['near', 'shorter', 'tutorial'] as const satisfies Trial[];
/** The last of them that ran to its end. It stays beside the one that runs now, which has nothing to show at first. */
export const ENDED = 'tutorial' satisfies Trial;

/** A number from 0 up to 1 that is always the same for this player and this purpose, and says nothing about any other. */
export const lot = (purpose: string, player: string) => createHash('sha256').update(`${purpose}:${player}`).digest().readUInt32BE() / 2 ** 32;
/** Which half they would be in, or null: not in the trial at all. share: how many in a hundred are. The two are drawn apart, so a larger share takes in more people and moves nobody. */
export const drawn = (name: Trial, player: string, share: number): Arm | null => (lot(`${name}:in`, player) * 100 < share ? (lot(`${name}:arm`, player) < part(name) ? 'on' : 'off') : null);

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
/** What a trial says so far. early: too few of them yet. uneven: the two are not of the sizes that a fair draw gives, so something loses people on one side, and the rest is worth nothing. Then better, worse, or same: no difference that these numbers could show. */
export type Says = 'early' | 'uneven' | 'better' | 'worse' | 'same';
export function says(name: Trial, on: { n: number; of: number }, off: { n: number; of: number }): Says {
  const all = on.of + off.of, p = part(name);
  if (all >= 100 && Math.abs(on.of - all * p) / Math.sqrt(all * p * (1 - p)) > 3.29) return 'uneven'; // once in a thousand by chance
  if (Math.min(on.of, off.of) < TRIALS[name].per) return 'early';
  const d = apart(on, off)!;
  return d.from > 0 ? 'better' : d.to < 0 ? 'worse' : 'same';
}
