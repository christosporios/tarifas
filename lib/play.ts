// What a game leaves behind: players, shifts, rides and what was said in them.
import { randomUUID } from 'node:crypto';
import { and, eq, inArray, isNotNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { answers, events, logs, moves, passes, players, prompts, rides, sessions, trials } from '../db/schema';
import { worth } from '../src/game/tales.js';
import { forget as forgetAddresses } from './bans';
import { forget as forgetFriends } from './friends';
import { forget as forgetRammings } from './rams';
import { forget as forgetRides } from './riders';
import { EDGE, cityOf } from './city';
import { db } from './db';
import { alone } from './hours';
import { droveThem, gotIn } from './packs';
import { LEVELS } from './levels';
import { Log } from './log';
import { turns } from './mates';
import { forgetClaims } from './claims';
import { found } from './left';
import { former } from './moves';
import { settled } from './settings';
import { systemOf } from './systems';
import { RHYTHMS, type Question } from './talk/ask';
import type { Quick, Verdict } from './talk/services';
import { HOSTS } from './talk/roles';
import type { Pair } from './talk/two';
import { LIVE } from './talk/voices';
import { why } from './why';
import { NAMES } from '../src/game/pairs.js';

const words = (max: number) => z.string().transform((s) => s.slice(0, max)), num = (max: number) => z.number().transform((n) => (n < 1e-6 ? 0 : Math.min(max, n))); // a cab that has all but stopped drives 5e-108 km, and a `real` in the database refuses that
/** What a machine is like. Whoever has switched the notes off sends '' and 0 (src/allow.js), and nothing is kept. */
const maybe = <T,>(s: z.ZodType<T>) => s.transform((v) => v || null);
/** Metres from the middle of the city. A page from before this was added does not send them. */
const metres = z.number().transform((n) => Math.round(Math.min(EDGE, Math.max(-EDGE, n)))).optional();
const place = { x: metres, z: metres };
/** A page from before there were others says nothing. */
export const city = z.string().optional().catch(undefined).transform(cityOf);
/** Forty-five seconds of a fast talker are about 850 letters. */
export const line = z.object({ who: z.enum(['d', 'p']), text: words(1200), prompt: z.string().regex(/^[\w-]{1,40}$/).optional().catch(undefined) });
const ride = { session: z.uuid(), ride: z.uuid() };

export const Start = z.object({ touch: z.boolean(), quality: maybe(words(10)), hour: num(24), weather: words(10), loadMs: maybe(num(600_000).transform(Math.round)), system: words(20).optional().catch(undefined), visit: z.uuid().optional(), city, fresh: z.boolean().optional().catch(undefined), ...place }); // fresh: no passenger has paid them yet, as far as the browser knows. A page from before the tutorial says nothing
export const Beat = z.object({ session: z.uuid(), seconds: num(120), her: num(120).optional().catch(undefined), km: num(10), frameMs: num(1000), thinned: z.partialRecord(z.enum(LEVELS), num(120)).optional().catch(undefined), log: Log.optional().catch(undefined), hear: z.boolean().optional().catch(undefined), ...place }); // her: of the seconds, those of a ταξιτζού. A page from before 29 Dec 2026 says nothing. hear: somebody is there for the answer
export const Board = z.object({ ...ride, passenger: words(60), voice: words(20), tourist: z.boolean(), destination: words(120), city, sponsor: z.string().max(20).optional() }); // sponsor: the package of the advertiser whose passenger this is
export const Ride = z.object({
  ...ride, outcome: z.enum(['paid', 'left']), seconds: num(20_000), km: num(200), talk: z.array(line).max(200),
  paid: z.object({ fare: num(500), tip: num(500), story: num(1500), cut: num(1500), stars: num(5), times: num(3) }).optional(),
});
/** Lines of a conversation that go to Claude at the most. */
const TALK = 40;
export const Turn = z.object({
  ...ride, city, who: z.enum(LIVE), english: z.boolean().default(false),
  person: z.object({ name: words(60), about: words(260), woman: z.boolean().optional(), away: z.boolean().optional(), facts: z.array(words(120)).max(3).optional() }), scene: words(1500), talk: z.array(line).min(1).max(TALK),
  asked: z.array(words(120)).max(40), rumour: words(90).optional(), map: words(4000).optional(), rhythm: z.enum(RHYTHMS),
  prompt: words(40).optional(), fresh: z.boolean().optional(), sells: z.boolean().optional(), typed: z.boolean().default(false),
  money: z.object({ meter: num(500), owes: num(500), extra: num(50).optional(), deal: num(500).optional(), gives: num(500).optional() }).optional(), // when they speak of paying (src/game/haggle.js)
  pair: z.enum(NAMES as [Pair, ...Pair[]]).optional().catch(undefined), // two who got in together
  host: z.enum(HOSTS).optional().catch(undefined), // the passenger who says how things are done, and whether the driver has a pass
});
export type Turn = z.infer<typeof Turn>;

export async function start(player: string | null, { fresh: _, system, ...s }: z.infer<typeof Start>) {
  const d = await db(), id = player || randomUUID();
  await d.insert(players).values({ id }).onConflictDoUpdate({ target: players.id, set: { seenAt: sql`now()` } });
  const [{ session }] = await d.insert(sessions).values({ playerId: id, ...s, system: systemOf(system, s.touch) }).returning({ session: sessions.id });
  return { player: id, session };
}
/** Time played, as the game tells it, but never more than has really gone by. */
export async function beat(player: string, b: z.infer<typeof Beat>) {
  const less = Object.entries(b.thinned || {}).filter(([, secs]) => secs >= 0.5), old = sql`coalesce(${sessions.thinned}, '{}')`;
  await (await db()).update(sessions).set({
    seenAt: sql`now()`, ...(Math.round(b.seconds) > 0 && { droveAt: sql`now()` }), x: b.x, z: b.z, km: sql`${sessions.km} + ${b.km}`, ...(b.frameMs && { frameMs: b.frameMs }),
    seconds: sql`least(${sessions.seconds} + ${Math.round(b.seconds)}, extract(epoch from now() - ${sessions.startedAt})::int + 5)`,
    ...(b.her !== undefined && { her: sql`coalesce(${sessions.her}, 0) + ${Math.round(b.her)}` }),
    ...(less.length && { thinned: sql`${old} || jsonb_build_object(${sql.join(less.map(([level, secs]) => sql`${level}::text, coalesce((${sessions.thinned} ->> ${level}::text)::int, 0) + ${Math.round(secs)}::int`), sql`, `)})` }),
  }).where(and(eq(sessions.id, b.session), eq(sessions.playerId, player)));
}
/** The ride's row, made by whatever comes first: the door closing or the first words. False if the shift is not this player's. */
async function open(player: string, r: { session: string; ride: string }) {
  const d = await db();
  const [own] = await d.select({ id: sessions.id }).from(sessions).where(and(eq(sessions.id, r.session), eq(sessions.playerId, player)));
  if (!own) return false;
  await d.insert(rides).values({ id: r.ride, sessionId: r.session, playerId: player }).onConflictDoNothing();
  return true;
}
const mine = (player: string, id: string) => and(eq(rides.id, id), eq(rides.playerId, player));

export async function board(player: string, b: z.infer<typeof Board>) {
  if (!(await open(player, b))) return;
  await (await db()).update(rides).set({ passenger: b.passenger, voice: b.voice, tourist: b.tourist, destination: b.destination }).where(mine(player, b.ride));
  if (b.sponsor) await gotIn(player, b.ride, b.voice, b.sponsor).catch((e) => console.warn('[play] sponsor:', why(e)));
}
export async function finish(player: string, r: z.infer<typeof Ride>) {
  if (!(await open(player, r))) return;
  // once paid, a ride stays paid
  await (await db()).update(rides).set({ outcome: r.outcome, endedAt: sql`now()`, seconds: Math.round(r.seconds), km: r.km, transcript: r.talk, ...r.paid }).where(and(mine(player, r.ride), sql`${rides.outcome} <> 'paid'`));
  if (r.outcome === 'paid') await droveThem(player, r.ride).catch((e) => console.warn('[play] sponsor:', why(e)));
}

/** What the driver is answering: the subject the passenger brought up, or else the last question. Remarks about the driving may have come after it. */
function question(talk: Turn['talk'], opener?: { el: string; en: string | null }): string {
  const before = talk.slice(0, -1), since = before.slice(before.findLastIndex((l) => l.who === 'd') + 1);
  const subject = since.findLast((l) => l.text === opener?.el || l.text === opener?.en), asks = since.findLast((l) => /[;?]/.test(l.text));
  return (subject || asks || since[0])?.text || '';
}
/** Writes down what the driver said, before anybody answers it. */
export async function heard(player: string, t: Turn) {
  const said = t.talk.at(-1)!;
  if (t.rhythm === 'alone' || said.who !== 'd' || !(await open(player, t))) return null;
  const d = await db(), [own] = await d.select({ id: rides.id }).from(rides).where(mine(player, t.ride));
  if (!own) return null;
  const [opener] = t.prompt ? await d.select({ id: prompts.id, el: prompts.el, en: prompts.en }).from(prompts).where(eq(prompts.id, t.prompt)) : [];
  const [a] = await d.insert(answers).values({ rideId: t.ride, playerId: player, promptId: opener?.id ?? null, asked: question(t.talk, opener), text: said.text, typed: t.typed }).returning({ id: answers.id });
  return a.id;
}
export async function replied(id: string, reply: string, q: Quick) {
  await (await db()).update(answers).set({ reply, theme: q.way && !((q.marks?.absurd || 0) > 3.5) ? 'way' : q.theme, // only asked for directions
    absurd: q.marks?.absurd, real: q.marks?.real, taxi: q.marks?.taxi }).where(eq(answers.id, id));
}
/** The conversation as the server knows it: what the driver really said, not what the page says they said. */
export async function said(player: string, ride: string) {
  const list = await (await db()).select().from(answers).where(and(eq(answers.rideId, ride), eq(answers.playerId, player))).orderBy(answers.createdAt).limit(40);
  const talk: Question['talk'] = [], add = (who: 'd' | 'p', text: string) => void (text && text !== talk.at(-1)?.text && talk.push({ who, text }));
  for (const a of list) add('p', a.asked), add('d', a.text), add('p', a.reply);
  return talk;
}
export async function judged(player: string, ride: string, { company: _, fits: __, ...v }: Verdict) { // the score is that of the stories
  await (await db()).update(rides).set({ ...v, score: worth(v) }).where(mine(player, ride));
}
/** The notes on how it went for them: once they have switched those off (src/allow.js), or with all the rest. */
export async function unlog(player: string) {
  const d = await db();
  for (const t of [logs, events]) await d.delete(t).where(inArray(t.visit, d.select({ visit: sql<string>`${sessions.visit}` }).from(sessions).where(and(eq(sessions.playerId, player), isNotNull(sessions.visit)))));
  await d.update(sessions).set({ system: null, quality: null, frameMs: null, loadMs: null, thinned: null }).where(eq(sessions.playerId, player));
}
/** Everything about this player is to go, also what stands under the numbers that they gave up when something came here from another device. */
export async function forget(player: string) {
  for (const one of [player, ...(await former(player))]) await drop(one);
}
async function drop(player: string) {
  const d = await db();
  await unlog(player);
  const { quiet, banned, parked } = await settled(), nobody = Math.max(quiet[player] || 0, banned[player] || 0, parked[player] || 0) > Date.now() ? player : randomUUID(); // who is off the air or kept out is still so, and what we keep for that is this number: with another one the code would bring them back as if nothing had been
  await alone((t) => t.update(passes).set({ playerId: nobody }).where(eq(passes.playerId, player))); // the books only say that somebody paid. All that they had stays together: the code from the menu still brings it back
  await d.update(passes).set({ thingsTo: null }).where(eq(passes.thingsTo, player));
  await forgetFriends(player); // before their shifts are gone
  await d.transaction(async (t) => (await turns(t, player), await t.delete(players).where(eq(players.id, player)))); // not while somebody asks them to be friends
  await forgetAddresses(player);
  await forgetRammings(player);
  await forgetRides(player);
  await forgetClaims(player);
  await found([player]);
  await d.delete(trials).where(eq(trials.playerId, player));
  await d.delete(moves).where(eq(moves.to, player));
  await d.update(moves).set({ from: randomUUID() }).where(eq(moves.from, player)); // whoever has it now has still got it from somewhere
}