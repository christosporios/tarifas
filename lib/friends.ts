// Three friends, a pass: whoever brings three new players who drive for more than ten minutes and finish a ride gets one for 24 hours (the owner's word of 28 Dec 2026; those earned before are for three days, and stay so). The page is /filoi, a link is /f/<code>.
// Each player gets it once. A friend is in front of the queue on their first visit. What the sender sees of them is how long they have driven, without a name and without a day.
// A private window is a new player to us, so who counts goes by the network as well: nobody from that of the sender, and from any other two friends. Who else has played there does not matter, because phones share their address with strangers: on 26 Dec 2026, after one day of keeping them, one address in eight already had more than one player. Where a crowd is (CROWD in lib/bans.ts) the sender is told by the kind of browser too, and each sender has two of their own. /filoi and /oroi say so.
import { randomBytes, randomUUID } from 'node:crypto';
import { and, eq, isNotNull, sql } from 'drizzle-orm';
import { invited, invites, passes } from '../db/schema';
import { CROWD, banned, came, played, seen } from './bans';
import { link, make, read, shown } from './codes';
import { db, rows } from './db';
import { count, sign, today } from './guard';
import { alone } from './hours';
import { went } from './moves';
import { counted, period } from './period';
import { current, settled } from './settings';
import { SITE } from './site';

export const NEED = 3; // friends
export const LONG = 600; // seconds that each has to drive for longer than
export const HOURS = 24; // that the pass is good for. One that was made before has its own, so what is said of it goes by that
export const ROOM = 2; // friends who count from one network
const SIGNS = 5; // of a code. Those of a pass have eight, so one field takes both
export const friendly = (text: string) => read(text, SIGNS);
export const linkOf = (code: string) => `${SITE}/f/${code}`;

/** What kind of browser this is, as a word that nobody can read back. */
export const device = (h: Headers) => (h.get('user-agent') ? sign('device' + h.get('user-agent')).slice(0, 10) : null);
const from = (h: Headers) => h.get('x-forwarded-for') || undefined;

type Mine = typeof invites.$inferSelect;
/** The link of this player, made now if they have none. Null: there are no new ones for now. h: when they ask for it themselves, and not when we make one for a receipt that they have sent. */
export async function invite(player: string, h?: Headers): Promise<Mine | null> {
  const d = await db(), had = async () => (await d.select().from(invites).where(eq(invites.playerId, player)))[0], mark = h ? device(h) : null;
  let mine = await had();
  if (!mine) {
    if ((await current()).friends !== 'on' || (await went(player))) return null; // theirs is on the device to which they have gone, and there is one pass for each
    for (let i = 0; i < 5 && !mine; i++) mine = (await d.insert(invites).values({ code: make(SIGNS), playerId: player, key: randomBytes(15).toString('base64url'), device: mark }).onConflictDoNothing().returning())[0] ?? (await had()); // somebody may have that code, or they asked twice in the same moment
    if (!mine) throw new Error('no code');
    await count({ 'friends:link': 1 });
  } else if (mark && !mine.device) await d.update(invites).set({ device: mark }).where(eq(invites.code, mine.code));
  if (h) await seen(player, from(h)); // also of whoever has never driven: a friend who plays from there does not count
  return mine;
}

/** The code of whoever has sent this receipt (lib/share.ts): a friend who comes by it counts as well. Null: none for now. */
export async function behind(receipt: string): Promise<string | null> {
  if ((await current()).friends === 'off') return null;
  const [r] = await rows<{ player: string }>(sql`select r.player_id as player from shares s join rides r on r.id = s.ride_id where s.code = ${receipt}`);
  return r ? (await invite(r.player))?.code || null : null;
}

/** Somebody has come to the game by it. Not the sender, who only wants to see it. Of the others we know who plays already and cannot count: null is somebody who has never been here. */
export async function opened(code: string, player: string | null) {
  const knew = !!player && (await played(player));
  const [is] = await rows<{ own: boolean }>(sql`
    update invites set opened = opened + (player_id is distinct from ${player}::uuid)::int, knew = knew + (${knew}::boolean and player_id is distinct from ${player}::uuid)::int
    where code = ${code} returning player_id is not distinct from ${player}::uuid as own`);
  if (is) await count({ [is.own ? 'friends:open:own' : 'friends:open']: 1, ...(knew && !is.own && { 'friends:open:old': 1 }) });
}

export type Bound = 'ok' | 'own' | 'old' | 'unknown';
/** From now on this player is a friend of whoever has that code. The first one stays. own: it is theirs. old: they have finished a ride already, and are not new. */
export async function bind(player: string, code: string, how: 'link' | 'typed', h: Headers): Promise<Bound> {
  const d = await db();
  if ((await current()).friends === 'off') return 'unknown';
  const [who] = await d.select({ player: invites.playerId }).from(invites).where(eq(invites.code, code));
  if (!who) return 'unknown';
  if (who.player === player) return 'own';
  const [had] = await d.select({ code: invited.code }).from(invited).where(eq(invited.playerId, player));
  if (had) return 'ok';
  if (await played(player)) return 'old';
  await d.insert(invited).values({ playerId: player, code, how, device: device(h) }).onConflictDoNothing();
  return 'ok';
}

type Sql = ReturnType<typeof sql>;
/** Whether this address is one that strangers share. */
const shared = (ip: Sql, but: Sql) => sql`(select count(*) from addresses c where c.ip = ${ip} and c.player_id <> ${but} and exists (select 1 from rides r where r.player_id = c.player_id and r.outcome = 'paid')) >= ${CROWD}::int`;
/** Whether they go in front of those who wait: a friend of whoever has that code, who has never driven. Not from the network of the sender, and only two from any other, or else a private window would do it every time. In a crowd it is so for each kind of browser. */
async function ahead(player: string | null, code: string, h: Headers): Promise<boolean> {
  const ip = came(from(h)), who = player || randomUUID(), mark = device(h);
  if ((await current()).friends === 'off') return false;
  const [r] = await rows<{ ok: boolean }>(sql`
    with here as (select a.player_id, ${shared(sql`${ip}::text`, sql`${who}::uuid`)} as shared from addresses a where a.ip = ${ip} and a.player_id <> ${who}::uuid)
    select not exists (select 1 from sessions where player_id = ${who}::uuid)
      and not exists (select 1 from here join invites v using (player_id) where v.code = ${code} and (not shared or v.device = ${mark}))
      and (select count(*) from here join invited o using (player_id) where not shared or o.device = ${mark}) < ${ROOM}::int as ok`);
  return r.ok;
}
const sentBy = async (player: string) => (await rows<{ code: string }>(sql`select code from invited where player_id = ${player}::uuid`))[0]?.code;
/** The same for somebody who is about to join, once they are bound to a sender. */
export async function first(player: string, h: Headers) {
  const code = await sentBy(player);
  return !!code && ahead(player, code, h);
}

/** What the first page says to whoever has come by a link, or has typed a code: own, it is their own; new, somebody has sent them; old, the same, but they have played before and do not count. first: and they do not wait. Null: nothing. */
export async function greeting(player: string | null, code: string | null, h: Headers): Promise<{ is: 'own' | 'new' | 'old'; first?: true } | null> {
  if ((await current()).friends === 'off') return null;
  const [r] = await rows<{ mine: string | null; sender: string | null }>(sql`select (select code from invited where player_id = ${player}::uuid) as mine, (select player_id from invites where code = ${code}) as sender`);
  if (!r.mine && r.sender && r.sender === player) return { is: 'own' };
  if (!r.mine && !r.sender) return null;
  if (player && (await played(player))) return r.mine ? null : { is: 'old' };
  return { is: 'new', ...((await ahead(player, r.mine || code!, h)) && { first: true as const }) };
}

/** A friend starts a shift. */
export async function began(player: string) {
  const [is] = await rows(sql`select 1 from invited where player_id = ${player}::uuid and (select count(*) from sessions where player_id = ${player}::uuid) = 1`);
  if (is) await count({ 'friends:began': 1 });
}

/** Why this friend (i, of invited) cannot count for their sender (v, of invites), as far as one knows by now: they have played where the sender does, or two have counted from there already. */
const home = sql`exists (select 1 from addresses a join addresses b on b.ip = a.ip and b.player_id = v.player_id where a.player_id = i.player_id and (not ${shared(sql`a.ip`, sql`i.player_id`)} or v.device = i.device))`;
const network = sql`exists (select 1 from addresses a join addresses b on b.ip = a.ip and b.player_id <> a.player_id join invited o on o.player_id = b.player_id
  where a.player_id = i.player_id and o.counted_at is not null and (o.code = i.code or not ${shared(sql`a.ip`, sql`i.player_id`)}) group by a.ip having count(*) >= ${ROOM}::int)`;

/** Something has been written down of this player's shift or ride: whether they count from now on for whoever has sent them, or never will. h: of whoever has told us. */
export async function check(player: string, h: Headers) {
  if ((await current()).friends === 'off' || !(await rows(sql`select 1 from invited where player_id = ${player}::uuid and counted_at is null and refused is null`)).length) return;
  await seen(player, from(h)); // the city writes it down as well. But whoever only sends us reports and never goes there would have played nowhere, and count from anywhere
  const [is] = await rows<{ code: string; home: boolean; network: boolean }>(sql`
    select i.code, ${home} as home, ${network} as network from invited i join invites v on v.code = i.code
    where i.player_id = ${player}::uuid and i.counted_at is null and i.refused is null
      and (select sum(seconds) from sessions where player_id = i.player_id) > ${LONG}::int and exists (select 1 from rides where player_id = i.player_id and outcome = 'paid')`);
  if (!is || (await banned(player))) return;
  const refused = is.home ? 'home' : is.network ? 'network' : null;
  const done = await rows(sql`update invited set ${refused ? sql`refused = ${refused}` : sql`counted_at = now()`} where player_id = ${player}::uuid and counted_at is null and refused is null returning code`);
  if (!done.length) return; // two pages of theirs told us in the same moment
  await count({ [refused ? `friends:no:${refused}` : 'friends:counted']: 1 });
  if (!refused) await reward(is.code);
}

/** The pass for this link, if it has earned one and the day has one left. False: it has to wait until tomorrow. Also when an admin has closed it since: nobody counts any more then, and what was earned before stays earned (/oroi). */
export async function reward(code: string): Promise<boolean> {
  const { rewards, banned: out } = await settled();
  const is = await alone(async (t, now) => {
    const [r] = await rows<{ player: string; counted: number; day: number }>(sql`
      select v.player_id as player, (select count(*) from invited where code = v.code and counted_at is not null)::int as counted,
        (select count(*) from passes where kind = 'referral' and (created_at at time zone 'Europe/Athens')::date = ${today})::int as day
      from invites v where v.code = ${code} and v.pass_id is null`, t);
    if (!r || r.counted < NEED || (out[r.player] || 0) > now) return 'none';
    if (r.day >= rewards) return 'late';
    const id = `c_${randomBytes(12).toString('hex')}`;
    await t.insert(passes).values({ id, code: make(), kind: 'referral', name: code, hours: HOURS, cents: 0 });
    await t.update(invites).set({ passId: id }).where(eq(invites.code, code));
    return 'made';
  });
  if (is === 'made') await count({ 'friends:pass': 1 });
  return is !== 'late';
}
const EVERY = 300e3;
let looked = 0;
/** Those who came after the last pass of a day, the first of them first. */
export async function due(now = Date.now()) {
  if (now - looked < EVERY) return;
  looked = now;
  const wait = await rows<{ code: string }>(sql`select code from invited join invites using (code) where counted_at is not null and pass_id is null group by code having count(*) >= ${NEED}::int order by max(counted_at)`);
  for (const { code } of wait) if (!(await reward(code))) return;
}

/** hours: how long the pass is good for. */
export type News = { counted: number; pass?: true; hours?: number };
/** What the sender has not heard in their cab yet, each thing once: that a friend counts, with how many do by now, and then that the pass is there. With all of them and no pass the day has none left, which shows after a moment: until then the pass is being made. told_at is when the last thing that they know of happened. */
export async function news(player: string): Promise<News | null> {
  const off = (await current()).friends === 'off';
  const [is] = await rows<{ counted: number; pass: boolean; hours: number | null }>(sql`
    with v as (
      select i.code, f.counted, p.id is not null as pass, p.hours, case when i.pass_id is null then f.last else p.created_at end as at
      from invites i left join passes p on p.id = i.pass_id
        cross join lateral (select count(*)::int as counted, max(counted_at) as last from invited where code = i.code and counted_at is not null) f
      where i.player_id = ${player}::uuid
    )
    update invites i set told_at = v.at from v
    where i.code = v.code and v.at is not null and (i.told_at is null or i.told_at < v.at) and (v.pass or (not ${off}::boolean and (v.counted < ${NEED}::int or v.at < now() - interval '1 minute')))
    returning v.counted, v.pass, v.hours`);
  return is ? { counted: is.counted, ...(is.pass && { pass: true as const, hours: is.hours! }) } : null;
}
/** Whether one that they have earned still waits for them to start it. */
export const waiting = async (player: string) => (await rows(sql`select 1 from invites v join passes p on p.id = v.pass_id where v.player_id = ${player}::uuid and p.until is null and p.refunded_at is null`)).length > 0;

/** How long somebody has driven, as others may know it: minutes in the first hour, and then half hours, so that nobody can follow when a friend plays. */
export const about = (seconds: number) => { const m = Math.floor(seconds / 60); return m < 60 ? m : Math.floor(m / 30) * 30; };
export type Why = 'home' | 'network';
/** minutes: see about(). counts: null as long as it is open. why: they do not count: they play from the network of the sender, or two have counted from theirs already. It is said as soon as it shows, and not only once they have driven for long enough. */
export type Friend = { minutes: number; counts: boolean | null; why?: Why };
export type State = { code: string; link: string; key: string; opened: number; knew: number; friends: Friend[]; pass: { code: string; link: string; is: 'new' | 'good' | 'over'; hours: number } | null; late: boolean; fresh: boolean };
/** What /filoi shows, to the player themselves or to whoever has the key of theirs. The friends who count first, then the others by how long they have driven. late: they have earned it, and it comes on one of the next days. Null: there is no such link, or it is closed and they have earned nothing. knew: how many of the openings were by somebody who plays already. fresh: nobody has ever driven in this browser, so they probably play somewhere else, and the pass should come there. */
export async function state(of: { player: string } | { key: string }): Promise<State | null> {
  const d = await db(), [v] = await d.select().from(invites).where('key' in of ? eq(invites.key, of.key) : eq(invites.playerId, of.player));
  if (!v) return null;
  const all = await rows<{ seconds: number; counted: boolean; why: Why | null }>(sql`
    select coalesce(s.seconds, 0)::int as seconds, i.counted_at is not null as counted, w.why
    from invited i join invites v on v.code = i.code left join lateral (select sum(seconds) as seconds, count(*) as n from sessions where player_id = i.player_id) s on true
      cross join lateral (select coalesce(i.refused, case when i.counted_at is not null then null when ${home} then 'home' when ${network} then 'network' end) as why) w
    where i.code = ${v.code} and (s.n > 0 or i.counted_at is not null) order by i.counted_at nulls last, w.why is not null, s.seconds desc nulls last limit 100`);
  const ripe = all.filter((f) => f.counted).length >= NEED;
  if (!ripe && !v.passId && (await current()).friends === 'off') return null; // their link brings nobody any more
  if (ripe && !v.passId && (await reward(v.code))) [v.passId] = (await d.select({ id: invites.passId }).from(invites).where(eq(invites.code, v.code))).map((r) => r.id);
  const [p] = v.passId ? await d.select().from(passes).where(eq(passes.id, v.passId)) : [];
  return {
    code: v.code, link: linkOf(v.code), key: v.key, opened: v.opened, knew: v.knew,
    friends: all.map((f) => ({ minutes: Math.max(about(f.seconds), f.counted ? LONG / 60 : 0), counts: f.counted || (f.why ? false : null), ...(f.why && { why: f.why }) })), // of whoever has had everything deleted only this is left
    pass: p?.code ? { code: shown(p.code), link: link(p.code), is: p.refundedAt || (p.until && +p.until <= Date.now()) ? 'over' : p.until ? 'good' : 'new', hours: p.hours } : null,
    late: ripe && !v.passId,
    fresh: 'player' in of && !(await rows(sql`select 1 from sessions where player_id = ${of.player}::uuid and seconds > 0 limit 1`)).length,
  };
}

/** Everything about this player is to go: their link with all that hangs on it, and themselves as a friend. */
export async function forget(player: string) {
  const d = await db();
  await d.delete(invites).where(eq(invites.playerId, player));
  await d.update(invited).set({ playerId: randomUUID(), device: null }).where(and(eq(invited.playerId, player), isNotNull(invited.countedAt)));
  await d.delete(invited).where(eq(invited.playerId, player));
}

export const STEPS = ['page', 'link', 'sent', 'open', 'open:old', 'began', 'counted', 'no:home', 'no:network', 'pass'] as const;
export type Step = (typeof STEPS)[number];
/** Day by day: how often the page was opened, links made, sent or copied, and opened by somebody, of these by who plays already; the friends who began to drive, who count, and who do not; and the passes. fresh: all new players of that day. The first day first. The last 24 hours by the hour (lib/period.ts). */
export async function numbers(days: number): Promise<({ day: string; fresh: number } & Record<Step, number>)[]> {
  const { each, hourly, inside, name, of } = period(days), l = await rows<{ day: string; key: string; n: number }>(sql`
    select ${name('at')} as day, substr(key, 9) as key, n from ${hourly ? counted : sql`(select day as at, key, n from usage where day > ${today} - ${days}::int)`} u where key like 'friends:%'
    union all select ${name('at')}, 'fresh', n from (select ${of('created_at')} as at, count(*)::int as n from players where ${inside('created_at')} group by 1) p
    ${hourly ? sql`union all select ${name('at')}, 'fresh', 0 from ${each} e` : sql``}`); // every hour is there, also one in which nothing was
  const none = Object.fromEntries([...STEPS, 'fresh'].map((k) => [k, 0])) as Record<Step | 'fresh', number>, all = new Map<string, Record<string, number>>();
  for (const { day, key, n } of l) if (key in none) (all.get(day) || all.set(day, { ...none }).get(day)!)[key] += n; // open:own is only in the counts by day
  return [...all].filter(([, v]) => hourly || STEPS.some((k) => v[k])).sort(([a], [b]) => (a < b ? -1 : 1)).map(([day, v]) => ({ day, ...(v as Record<Step | 'fresh', number>) }));
}
