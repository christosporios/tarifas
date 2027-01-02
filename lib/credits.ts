// What is left at ElevenLabs, which speaks for the passengers and writes down what the drivers say. That is what the plan has: once it is gone ElevenLabs goes on from the money on the account, which it can top up by itself, and which cannot be read here. So this only warns.
// If there is none either, ElevenLabs refuses, and only then no passenger answers anybody, not even those who paid, and nothing can be bought (ranDry in lib/guard.ts).
// The city server asks for it every quarter of an hour (server/index.ts), and get_server and get_city tell Claude (lib/mcp.ts). Other work on the same account counts as well.
import { sql } from 'drizzle-orm';
import { settings } from '../db/schema';
import { db, rows } from './db';
import { today } from './guard';
import { key } from './keys';

const DAY = 86400e3, BACK = 3; // days that the pace is measured over, at most
const KEY = 'credits', COUNT = 'credits:voice';
/** used, of: since the last new ones came. more: how many may be used on top of that, for money. until: when new ones come. at: when all this was true. trouble: why it could not be read since. */
export type Credits = { at?: number; used?: number; of?: number; more?: number | 'unlimited'; until?: number; trouble?: string };
type Known = Required<Omit<Credits, 'trouble'>> & Pick<Credits, 'trouble'>;
const known = (c: Credits): c is Known => c.at !== undefined;

/** Asks ElevenLabs. The key needs the permission to read the user. */
export async function ask(now = Date.now()): Promise<Known> {
  const r = await fetch('https://api.elevenlabs.io/v1/user/subscription', { headers: { 'xi-api-key': key('ELEVENLABS_API_KEY') }, signal: AbortSignal.timeout(10_000) });
  if (!r.ok) {
    const text = await r.text(), says = (() => { try { return JSON.parse(text).detail?.message; } catch {} })();
    throw new Error(`ElevenLabs ${r.status} ${says || text.slice(0, 200)}`);
  }
  const v = await r.json();
  return { at: now, used: v.character_count, of: v.character_limit, more: v.max_credit_limit_extension ?? 0, until: (v.next_character_count_reset_unix ?? 0) * 1000 };
}
/** Asks and writes it down: the last answer, and the last count of each day. */
export async function note(now = Date.now()) {
  if (!key('ELEVENLABS_API_KEY')) return;
  const d = await db(), value: Credits = await ask(now).catch(async (e) => ({ ...(await credits()), trouble: (e as Error).message }));
  await d.insert(settings).values({ key: KEY, value }).onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: sql`now()` } });
  if (!value.trouble) await rows(sql`insert into usage (day, key, n) values (${today}, ${COUNT}, ${value.used}) on conflict (day, key) do update set n = excluded.n returning n`);
}
export const credits = async (): Promise<Credits> => (await rows<{ value: Credits }>(sql`select value from settings where key = ${KEY}`))[0]?.value ?? {};

/** Credits a day, from now back to the end of a day before. days: the last count of each day and when that day ended, the latest first. Null: that takes a whole day, and since new ones came there was none. */
export function pace({ at, used }: Pick<Known, 'at' | 'used'>, days: { end: number; n: number }[]) {
  let from = { end: at, n: used };
  for (const d of days) {
    if (d.n > from.n || at - d.end > BACK * DAY) break; // it only ever grows, until new ones come
    from = d;
  }
  return at - from.end < DAY ? null : ((used - from.n) / (at - from.end)) * DAY;
}
/** All of it, and when it will be gone if things go on like this. Null: not known, or never. */
export async function left() {
  const c = await credits();
  if (!known(c)) return { ...c, left: null, pace: null, gone: null };
  const days = await rows<{ end: number; n: number }>(sql`
    select (extract(epoch from (day + 1)::timestamp at time zone 'Europe/Athens') * 1000)::float8 as end, n from usage where key = ${COUNT} and day < ${today} order by day desc limit ${BACK + 1}`);
  const rest = c.more === 'unlimited' ? null : Math.max(0, c.of + c.more - c.used), a = pace(c, days);
  return { ...c, left: rest, pace: a, gone: rest !== null && a ? c.at + (rest / a) * DAY : null };
}
export type Left = Awaited<ReturnType<typeof left>>;
/** How many were used by the end of each of the last days, the earliest first, as far back as it only grew: since new ones last came. */
export async function counted(days = 35): Promise<{ end: number; n: number }[]> {
  const list = await rows<{ end: number; n: number }>(sql`
    select (extract(epoch from (day + 1)::timestamp at time zone 'Europe/Athens') * 1000)::float8 as end, n from usage where key = ${COUNT} and day < ${today} and day >= ${today} - ${days}::int order by day desc`);
  const older = list.findIndex((d, i) => i > 0 && d.n > list[i - 1].n);
  return (older < 0 ? list : list.slice(0, older)).reverse();
}

const on = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/Athens' });
/** What somebody should look at, in words, as worries() in lib/box.ts. */
export function short(c: Left, now = Date.now()): string[] {
  const then = 'Then the voices go on from the money on the account there, which cannot be read here. Without any, no passenger answers and no pass can be bought';
  return [
    ...(c.left === 0 ? [`the plan at ElevenLabs has no credits left until ${on(c.until!)}. ${then}`]
      : c.gone && c.gone < c.until! ? [`at the pace of the last days the credits of the plan at ElevenLabs are gone on ${on(c.gone)}, and new ones come on ${on(c.until!)}. ${then}`]
      : c.left !== null && c.pace === null && c.left < c.of! / 10 ? [`${Math.round((c.left / c.of!) * 100)}% of the credits of the plan at ElevenLabs are left, and new ones come on ${on(c.until!)}. ${then}`] : []),
    ...(c.trouble && now - (c.at || 0) > DAY ? [`the credits at ElevenLabs cannot be read: ${c.trouble}`] : []),
  ];
}
