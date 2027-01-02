// What somebody has goes to another device: it is moved, and never copied. The old one shows a code, the new one types it in or reads it as a picture, and from that moment the new one has everything and the old one nothing.
// Whoever types it in gets a new number, under which stands all that the old number had: shifts, rides, talks, friends, passes, and what they are kept out of. So nobody is ever two people, and nothing that there is once comes twice.
// What the new device had until then is not added: it is gone, except for its passes, for which somebody has paid.
import { createHash, randomUUID } from 'node:crypto';
import { and, eq, inArray, isNotNull, isNull, or, sql } from 'drizzle-orm';
import { invited, invites, moves, passes, saves } from '../db/schema';
import { purse, worth } from '../src/game/saved.js';
import { make, read } from './codes';
import { db, rows } from './db';
import { count } from './guard';
import { everywhere } from './city';
import { found, last, renumber } from './left';
import { carry } from './mates';
import { type Tx, alone, lay, put, row } from './hours';
import { type Settings, hold, settled } from './settings';
import { MINOR } from './terms';

export const LIFE = 10; // minutes that a code is good for
export const HANDED = 24 * 60; // and one from the panel, for somebody whose old browser is gone: it goes to them in a letter, which they may read hours later (lib/claims.ts)
export const MOST = 3; // times in 24 hours that it goes to another device, as often as a pass does by its code (OFTEN in lib/pay.ts). src/ui/move.js says so too
const DAY = 24 * 3600e3;
const SIGNS = 6; // of a code. That of a friend has five and that of a pass eight, so one field takes all three
export const moving = (text: string) => read(text, SIGNS);
/** only: the one browser in which it is good. In any other there is no such code, so nobody can pass it on. */
const hashed = (code: string, only = '') => createHash('sha256').update('move ' + code + (only && ` ${only}`)).digest('base64url');
export const shownAs = (code: string) => `${code.slice(0, 3)}-${code.slice(3)}`;

/** What stands on both devices before anybody presses: the money, the rides, the good ones among them, the stars on average, and whether there is a pass that is good. quiet: they may not speak on the wireless, and that comes along. */
export type Has = { money: number; done: number; good: number; stars: number | null; pass?: boolean; quiet?: true };
const has = (s?: { items: Record<string, string>; streets: Record<string, string> }): Has | null => {
  if (!s || !worth({ ...s.items, ...s.streets })) return null;
  const { money, done, good, stars } = purse(s.items.tarifas);
  return { money, done, good, stars: stars.length ? stars.reduce((a, b) => a + b, 0) / stars.length : null };
};
/** Until when nothing can be moved from or to these, or 0. It counts what they have now and all that it came by, though the number was another one each time: so there and back is two, on both devices.
 * A browser that did not hear of its new number (gone) waits a whole day: with a second move, nobody would know the first any more. */
async function rests(players: string[], now: number, t?: Tx) {
  const since = new Date(now - DAY).toISOString();
  let until = 0;
  for (const player of players) {
    const l = await rows<{ at: number; unheard: boolean }>(sql`
      with recursive l as (
        select id, from_id, gone_id, used_at from moves where used_at > ${since}::timestamptz and (from_id = ${player} or to_id = ${player} or gone_id = ${player})
        union select m.id, m.from_id, m.gone_id, m.used_at from moves m join l on m.to_id in (l.from_id, l.gone_id) where m.used_at > ${since}::timestamptz)
      select (extract(epoch from used_at) * 1000)::float8 as at, gone_id = ${player} as unheard from l order by used_at desc`, t);
    const last = l.find((m) => m.unheard) || l[MOST - 1];
    if (last) until = Math.max(until, last.at + DAY);
  }
  return until;
}

/** Whether one of these is kept out of the city. Then nothing goes from there or comes there: whoever took it would be kept out as well, or bring them back in. */
const out = ({ banned }: Settings, now: number, ...players: string[]) => players.some((p) => banned[p] > now);

export type Asked = { is: 'ok'; code: string; left: number; move: string } | { is: 'wait'; at: number } | { is: 'none' | 'out' };
/** What this player has with us and could take along, or null. */
export const holds = async (player: string, t?: Tx) => has((await (t || (await db())).select().from(saves).where(eq(saves.playerId, player)))[0]);
/** A code for all that this player has, and the milliseconds that are left to it. The one before it is good for nothing any more. none: they have nothing yet. out: they are kept out of the city. life: minutes that it is good for. only: the number of the one browser that can type it in. */
export async function ask(player: string, { life = LIFE, only }: { life?: number; only?: string } = {}): Promise<Asked> {
  const d = await db(), now = Date.now(), [mine] = await d.select().from(saves).where(eq(saves.playerId, player));
  if (!has(mine)) return { is: 'none' };
  if (out(await settled(), now, player)) return { is: 'out' };
  const at = await rests([player], now);
  if (at) return { is: 'wait', at };
  await d.delete(moves).where(and(eq(moves.from, player), isNull(moves.usedAt)));
  for (let i = 0; i < 5; i++) {
    const code = make(SIGNS), until = new Date(now + life * 60e3);
    const [made] = await d.insert(moves).values({ hash: hashed(code, only), from: player, until }).onConflictDoNothing().returning({ id: moves.id });
    if (made) return await count({ 'move:code': 1 }), { is: 'ok', code: shownAs(code), left: life * 60e3, move: made.id };
  }
  throw new Error('no code');
}

type No = { is: 'unknown' | 'over' | 'own' | 'out' } | { is: 'wait'; at: number };
/** Whether this player can have what the code stands for. again: they have it already, and did not hear of it. lists: who is kept out. */
async function good(text: string, player: string, now: number, lists: Settings, t?: Tx): Promise<No | { is: 'ok' | 'again'; move: typeof moves.$inferSelect }> {
  const code = moving(text), d = t || (await db());
  if (!code) return { is: 'unknown' };
  const own = hashed(code, player), q = d.select().from(moves).where(inArray(moves.hash, [hashed(code), own])), [move] = await (t ? q.for('update') : q);
  if (!move) return { is: 'unknown' };
  if (move.usedAt && (move.gone === player || (move.to === player && +move.usedAt > now - LIFE * 60e3))) return { is: 'again', move }; // the second: a page that was still open has told them their new number meanwhile, and nothing else
  if (move.usedAt) return { is: move.to === player ? 'own' : 'over' };
  if (move.from === player) return { is: 'own' };
  if (+move.until <= now) return { is: 'over' };
  if (move.hash === own && (await rows(sql`select 1 from players p where id = ${move.from} and (seen_at > ${move.createdAt.toISOString()}::timestamptz or exists (select 1 from sessions where player_id = p.id and seen_at > ${move.createdAt.toISOString()}::timestamptz))`, t)).length) return { is: 'over' }; // their browser is not gone after all: somebody has just played in it
  if (out(lists, now, move.from, player)) return { is: 'out' };
  const at = await rests([move.from, player], now, t);
  return at ? { is: 'wait', at } : { is: 'ok', move };
}
export type Seen = No | { is: 'ok'; has: Has; mine: Has | null };
/** What would come here, and what would go for it, except for a pass, which stays. Nothing happens yet. */
export async function look(text: string, player: string): Promise<Seen> {
  const now = Date.now(), d = await db(), lists = await settled(), { quiet } = lists, is = await good(text, player, now, lists);
  if (!('move' in is)) return is;
  const of = async (id: string) => {
    const [[s], pass] = await Promise.all([d.select().from(saves).where(eq(saves.playerId, id)), rows(sql`select 1 from passes where player_id = ${id} and refunded_at is null and until > now() limit 1`)]), it = has(s);
    return it && { ...it, pass: pass.length > 0, ...(quiet[id] > now && { quiet: true as const }) };
  };
  const [theirs, mine] = await Promise.all([of(is.is === 'again' ? is.move.to! : is.move.from), is.move.to === player ? null : of(player)]);
  return theirs ? { is: 'ok', has: theirs, mine } : { is: 'over' };
}

/** Somebody types in the code of a pass. If whoever holds that pass has something, or whoever had it before, this is a code for all of it, and what it would bring (the owner, 1 January 2027: a browser had been emptied, and the code of the pass was all that its driver had left). Nothing happens yet, and the code of the pass alone still brings only the pass (claim() in lib/pay.ts).
 * A code is also shared, and seen in streams. So nothing is offered of somebody who is at the wheel at this moment. And where there is something already, or the pass has come before, only what looks like a lost browser: this one began after the other was last there, and has fewer rides. Two who share a pass both play, and never see it.
 * unknown: there is no such pass. none: nothing but the pass would come. Not for a prize, whose code many have seen: only for the one that its holder alone sees. */
export async function behind(text: string, player: string): Promise<{ is: 'unknown' | 'none' } | { is: 'ok'; code: string; has: Has; mine: Has | null; here?: true }> {
  const code = read(text), d = await db();
  if (!code) return { is: 'none' }; // of a friend, or whatever it is: pay/back says so
  const [p] = await d.select().from(passes).where(or(eq(passes.code, code), eq(passes.mine, code)));
  if (!p) return { is: 'unknown' };
  if (!p.playerId || p.refundedAt || !p.until || +p.until <= Date.now() || (p.kind === 'prize' && p.code === code)) return { is: 'none' };
  const mine = await holds(player), here = p.playerId === player;
  for (const from of new Set([p.playerId, await last(p.id)])) {
    const theirs = from && from !== player && (await holds(from));
    if (!theirs) continue;
    const [{ later, known }] = await rows<{ later: boolean; known: boolean }>(sql`
      select coalesce(b.created_at > greatest(a.seen_at, (select max(seen_at) from sessions where player_id = a.id)), false) as later, b.id is not null as known from (select ${from}::uuid as id) q left join players a on a.id = q.id left join players b on b.id = ${player}`);
    if ((mine || from !== p.playerId) && !(later && theirs.done > (mine?.done || 0))) return { is: 'none' };
    if ((await everywhere()).some(({ now }) => now.drivers.some((o) => o.id === from))) return { is: 'none' };
    const all = await ask(from, known ? { only: player } : {}), is = all.is === 'ok' && (await look(all.code, player));
    return is && is.is === 'ok' ? { is: 'ok', code: (all as { code: string }).code, has: is.has, mine: is.mine, ...(here && { here: true as const }) } : { is: 'none' };
  }
  return { is: 'none' };
}

/** What stands under the number of a player, and goes to the new one with them. */
const THEIRS = ['sessions', 'rides', 'answers', 'talks', 'likes', 'hearings', 'openings', 'meetings', 'invites', 'invited', 'trials', 'stories', 'deeds'];
export type Taken = No | { is: 'ok'; to: string; v: string; take: Record<string, string> };
/** It goes to this player's browser, all in one step. Two who type it in at the same moment come one after the other, and the second is too late. Whoever did not hear the answer asks again and gets the same. */
export async function take(text: string, player: string): Promise<Taken> {
  const lists = await settled(), { quiet, parked: cabless } = lists;
  const done = await alone(async (t, now): Promise<Taken & { new?: true }> => {
    const is = await good(text, player, now, lists, t);
    const all = async (id: string): Promise<Taken> => { const [s] = await t.select().from(saves).where(eq(saves.playerId, id)); return s && !s.moved ? { is: 'ok', to: id, v: s.v, take: { ...s.items, ...s.streets } } : { is: 'over' }; };
    if (!('move' in is)) return is;
    if (is.is === 'again') return all(is.move.to!);
    const { from } = is.move, to = randomUUID(), [what] = await t.select().from(saves).where(eq(saves.playerId, from)).for('update');
    if (!has(what)) return { is: 'over' }; // they have begun anew since
    const theirs = await row(t, from, now), mine = await row(t, player, now);
    await rows(sql`insert into players (id, created_at) select ${to}::uuid, created_at from players where id = ${from}`, t);
    await friends(t, from, player);
    await carry(t, [from, player], to);
    for (const name of THEIRS) await rows(sql`update ${sql.identifier(name)} set player_id = ${to} where player_id = ${from}`, t);
    await rows(sql`update talks set player_id = ${to} where player_id = ${player} and strike is not null`, t); // whoever was cut off here does not get rid of that by bringing something from elsewhere
    await rows(sql`update rammings set player_id = ${to} where player_id in (${from}, ${player})`, t);
    const parked = Math.max(cabless[from] || 0, cabless[player] || 0);
    if (parked > now) await hold('parked', to, parked, t);
    await rows(sql`insert into addresses (player_id, ip, first_at, last_at, cut_at) select ${to}::uuid, ip, min(first_at), max(last_at), min(cut_at) from addresses where player_id in (${from}, ${player}) group by ip`, t);
    await t.update(passes).set({ playerId: to }).where(or(eq(passes.playerId, from), eq(passes.playerId, player))); // also those that are over: the books say who has bought
    await lay(t, to, mine.reduce(put, theirs), now, theirs);
    const [gone] = await t.delete(saves).where(eq(saves.playerId, player)).returning();
    await t.update(saves).set({ playerId: to, v: randomUUID(), ...(has(gone) && !what.before && { before: gone.items, beforeAt: new Date(now) }) }).where(eq(saves.playerId, from)); // no page from before knows this one, so nobody writes over it. What goes for it stays beside it for two weeks, as after a new game: somebody may have pressed without reading
    await found([from, player], t);
    await t.insert(saves).values({ playerId: from, v: randomUUID(), moved: true });
    await t.update(moves).set({ hash: hashed(moving(text)!), to, gone: player, usedAt: new Date(now) }).where(eq(moves.id, is.move.id));
    const until = [quiet[from], quiet[player]].includes(MINOR) ? MINOR : Math.max(quiet[from] || 0, quiet[player] || 0); // that they are a child goes before everything else
    if (until > now) await hold('quiet', to, until, t), quiet[from] > now && (await hold('quiet', from, quiet[from], t)); // and where they were it is as before
    return { ...(await all(to)), new: true };
  });
  const { new: first, ...is } = done;
  if (first) await count({ 'move:done': 1 });
  return is;
}
/** The link for friends that goes along, if both have one: the one that has brought a pass, or else more friends. The friends of the other come with it. */
async function friends(t: Tx, from: string, player: string) {
  const [on, off] = await rows<{ code: string; player: string }>(sql`
    select i.code, i.player_id as player from invites i where i.player_id in (${from}, ${player})
    order by i.pass_id is not null desc, (select count(*) from invited where code = i.code and counted_at is not null) desc, i.player_id = ${from} desc`, t);
  if (off) await t.update(invited).set({ code: on.code }).where(eq(invited.code, off.code)), await t.delete(invites).where(eq(invites.code, off.code));
  if (on?.player === player) await t.update(invites).set({ playerId: from }).where(eq(invites.code, on.code)); // from there it goes with the rest
}
/** The same player goes on under another number, because their cookie is gone: what they are kept out of, their strikes, and how often they have moved today go along. */
export async function follows(t: Tx, from: string, to: string, { banned, parked, quiet }: Settings) {
  for (const [list, on] of [['banned', banned], ['parked', parked], ['quiet', quiet]] as const) if (on[from] > Date.now()) await hold(list, to, Math.max(on[from], on[to] || 0), t);
  await rows(sql`update talks set player_id = ${to} where player_id = ${from} and strike is not null`, t);
  await rows(sql`update rammings set player_id = ${to} where player_id = ${from}`, t);
  await rows(sql`update deeds set player_id = ${to} where player_id = ${from} and not exists (select 1 from deeds where player_id = ${to})`, t);
  await t.update(moves).set({ to }).where(eq(moves.to, from));
  await renumber(from, to, t);
  await carry(t, [from], to);
}
/** The numbers that were given up when something came here from another device. No browser has them any more, and what stands under them is this player's. */
export const former = async (player: string) => (await rows<{ id: string }>(sql`with recursive l (id) as (select gone_id from moves where to_id = ${player} and gone_id is not null union select gone_id from moves join l on to_id = l.id where gone_id is not null) select id from l`)).map((l) => l.id);
/** Whether this number is one whose player has gone on to another. It is not somebody new, and what there is once for each it has had. */
export const went = async (player: string) => (await rows(sql`select 1 from moves where from_id = ${player} and used_at is not null limit 1`)).length > 0;
/** The number that has come in the place of this one, if its browser never heard of it. */
export const instead = async (player: string) => (await rows<{ to: string }>(sql`select to_id as to from moves where gone_id = ${player} limit 1`))[0]?.to || null;
/** For the card of a player: from where they came and to where they went, by the numbers. */
export async function trail(player: string) {
  const l = await (await db()).select().from(moves).where(and(isNotNull(moves.usedAt), or(eq(moves.from, player), eq(moves.to, player), eq(moves.gone, player)))).orderBy(moves.usedAt);
  return l.map((m) => ({ at: +m.usedAt!, from: m.from, to: m.to!, gone: m.gone! }));
}
