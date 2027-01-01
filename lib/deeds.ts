// Cabs of their own (src/game/deed.js): who has one, its plate, and what stands on its doors. The game money for it is taken in the browser, where all of it is; here is the one thing that counts, whether they have driven for it, and that no two have the same plate.
import { sql } from 'drizzle-orm';
import { deeds } from '../db/schema';
import { CITIES } from '../src/cities/all.js';
import { PRICE, TRIES, barred, common, figures, lettering } from '../src/game/deed.js';
import { mapOf } from '../src/cities/signs.js';
import type { Id } from './city';
import { db, rows } from './db';
import { again, count } from './guard';
import { extremist, slurs } from './shield';
import type { Kind } from './talk/lettering';
import { veterans } from './veterans';
import { why } from './why';

/** pick: they may still choose the figures of its plate, once. */
export type Deed = { plate: string; text: string; shut?: true; pick?: true };
/** Why nothing came of it: what WHY in src/game/deed.js has words for. rank, money: by our books they have not driven enough for it yet. none: they have no cab of their own. */
export type No = Exclude<Kind, 'none'> | 'signs' | 'many' | 'shut' | 'late' | 'rank' | 'money' | 'none' | 'name' | 'digits' | 'barred' | 'taken' | 'picked';

const lettersOf = (city: Id): string => CITIES[mapOf(city) as keyof typeof CITIES].plates.cabs;
let taken: Set<string> | null = null;
const COMMON = () => (taken ??= new Set(Object.values(CITIES).flatMap((c) => common(c.plates.cabs)))); // an owner drives in all cities

const read = async (player: string) => (await rows<{ plate: string; text: string; shut: boolean; picked: boolean; city: Id }>(sql`select plate, text, shut, picked, city from deeds where player_id = ${player}`))[0];
export async function deed(player: string): Promise<Deed | null> {
  const is = await read(player);
  return is ? { plate: is.plate, text: is.text, ...(is.shut && { shut: true as const }), ...(!is.picked && { pick: true as const }) } : null;
}
/** They have the money in their browser and want it. new: it is theirs from now on, and the page takes the money. Whoever asks again gets the same one. Nobody gets one without figures for its plate (digits) and a name or nickname for its doors (said), which is checked as in `write`. told: the page says that it will stand on /pinakides, and so it does, here and below. */
export async function buy(player: string, city: Id, digits: string, said: string, ask: Ask, told = false): Promise<{ deed: Deed; new?: true } | { no: No }> {
  const had = await deed(player);
  if (had) return { deed: had };
  const want = figures(digits), text = lettering(said);
  if (!want) return { no: 'digits' };
  if (barred(want)) return { no: 'barred' };
  if (text === null) return { no: 'signs' };
  if (!text) return { no: 'name' };
  if (!(await veterans([player])).length) return { no: 'rank' };
  const [{ brought }] = await rows<{ brought: number }>(sql`select coalesce(sum(greatest(fare + tip + story - coalesce(cut, 0), 0)), 0)::float8 as brought from rides where player_id = ${player} and outcome = 'paid'`);
  if (brought < PRICE) return { no: 'money' };
  const all = those(lettersOf(city), want).filter((plate) => !COMMON().has(plate)), gone = new Set((await rows<{ plate: string }>(sql`select plate from deeds where plate like ${'%-' + want}`)).map((r) => r.plate));
  if (all.every((plate) => gone.has(plate))) return { no: 'taken' }; // before anybody looks at the text
  if (!(await again(player, 'door', TRIES))) return { no: 'many' };
  const is = await judge(text, ask);
  if (is !== 'none') return { no: is };
  const d = await db();
  for (const plate of all) {
    if ((await d.insert(deeds).values({ playerId: player, plate, city, text, picked: true, listed: told }).onConflictDoNothing().returning({ plate: deeds.plate })).length) {
      await tell(), await count({ 'deed:new': 1 });
      return { deed: { plate, text }, new: true };
    }
    const now = await deed(player); // two pages at once
    if (now) return { deed: now };
  }
  return { no: 'taken' };
}
/** The figures are theirs to choose, the letters are those of the town: where the first is taken with them, the next. */
const those = (letters: string, want: string) => [...letters].map((l) => `TA${l}-${want}`);
/** On the first day plates came by chance, and whoever has one of those chooses its figures after all. Once: the plate is what others know them by. It keeps its letters if it can. */
export async function pick(player: string, said: string, told = false): Promise<{ deed: Deed } | { no: No }> {
  const had = await read(player), want = figures(said);
  if (!had) return { no: 'none' };
  if (had.picked) return { no: 'picked' };
  if (!want) return { no: 'digits' };
  if (barred(want)) return { no: 'barred' };
  for (const plate of new Set(those(had.plate[2] + lettersOf(had.city), want))) {
    if (COMMON().has(plate)) continue;
    const done = await rows(sql`update deeds set plate = ${plate}, picked = true, listed = listed or ${told} where player_id = ${player} and not picked and not exists (select 1 from deeds where plate = ${plate} and player_id <> ${player}) returning 1`);
    if (!done.length) continue;
    await tell(), await count({ 'deed:pick': 1 });
    return { deed: (await deed(player))! };
  }
  return { no: 'taken' };
}
/** The cities look at once. */
const tell = () => rows(sql`select pg_notify('city', '')`);

const NUMBERS = /(?<!\d)(?:14\D*)?88(?!\d)/; // of the Nazis. Whoever was born in 1988 can write all of it
/** What it may be without asking anybody. */
export const plainly = (text: string): 'hate' | null => (NUMBERS.test(text) || extremist(text, 0, []) || slurs(text) ? 'hate' : null);
/** The small Claude, `lettering` in lib/talk/services.ts. */
type Ask = (text: string) => Promise<Kind>;
async function judge(text: string, ask: Ask) {
  const is = plainly(text) || (await ask(text).catch((e) => (console.warn('[door]', why(e)), 'late' as const)));
  await count({ [`door:${is}`]: 1 });
  return is;
}
/** Another text for the doors, or '' for none. Nothing stands there that was not checked: if nobody answers, the one before stays. */
export async function write(player: string, said: string, ask: Ask, told = false): Promise<{ deed: Deed } | { no: No }> {
  const had = await deed(player), text = lettering(said);
  if (!had) return { no: 'none' };
  if (text === null) return { no: 'signs' };
  if (text === had.text) return { deed: had };
  if (text) {
    if (had.shut) return { no: 'shut' };
    const [turn] = await rows(sql`
      update deeds set tries = case when tries_at > now() - interval '1 day' then tries + 1 else 1 end, tries_at = case when tries_at > now() - interval '1 day' then tries_at else now() end
      where player_id = ${player} and (tries < ${TRIES} or tries_at is null or tries_at <= now() - interval '1 day') returning 1`);
    if (!turn) return { no: 'many' };
    const is = await judge(text, ask);
    if (is !== 'none') return { no: is };
  }
  const [now] = await rows(sql`update deeds set text = ${text}, listed = listed or ${told} where player_id = ${player} and (not shut or ${text} = '') returning 1`); // an admin may have been quicker
  if (!now) return { no: 'shut' };
  await tell();
  return { deed: { ...had, text } };
}
/** An admin takes the text off, and they cannot write another one. Or they may again. False: they have no cab of their own. */
export async function wipe(player: string, shut: boolean) {
  const done = await rows(sql`update deeds set shut = ${shut}, text = case when ${shut} then '' else text end where player_id = ${player} returning 1`);
  if (done.length) await tell();
  return done.length > 0;
}
