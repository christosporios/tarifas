// Something of ours went wrong for a while, and whoever had paid for a pass that was good in that time gets some hours on top, and a letter that says so. An admin does it, by a tool (extend_passes in lib/mcp.ts). When an account of ours is empty the passes get their time back by themselves: ranDry() in lib/guard.ts.
// Each time has a name. Under that it stands in `usage`, for each player by the pass whose payment knows their address, who has had it and how far their letter is. So the same name gives nobody anything twice, and goes on with the letters that are missing if the server stopped between them.
import { inArray, sql } from 'drizzle-orm';
import { passes } from '../db/schema';
import { maybeDb, rows } from './db';
import { sign, today } from './guard';
import { HOUR, alone } from './hours';
import { type Letter, carry, mails, para, sheet } from './letters';
import { settled } from './settings';
import { whose } from './stripes';
import { EVER, child } from './terms';
import { why } from './why';

/** Before the id of a pass, which opens it: so whoever shows what was counted leaves these out (lib/log.ts). */
export const SORRY = 'sorry:';
const WAITS = 0, TAKEN = 1, SENT = 2, FAILED = 3, NONE = 4, MOST = 2; // how far a letter is, and how many go at once: Resend takes ten in a second, and the codes of those who buy go the same way

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
/** What an admin has written, on our paper. */
export const letter = (subject: string, lines: string[]): Letter => ({ subject, text: [...lines, 'Ταρίφας'].join('\n\n') + '\n', html: sheet(`<strong style="font-size:22px;line-height:1.25;font-weight:900">${esc(subject)}</strong>`, lines.map((l) => para(esc(l))).join('\n')) });

/** from, to: when it went wrong. Whoever has bought one since then has lost nothing. */
export type Time = { name: string; from: number; to: number; hours: number };
/** players: who gets the hours. ended: those of them whose last pass has run out since it began, and who have it back for these hours. had: who has had them before, under this name. */
export type Extended = { players: number; ended: number; had: number };

/** All that one of them has moves by the same hours, as with longer() in lib/hours.ts: what waits behind the pass in use keeps its own. So they are for each player once, however many passes they have. only: counts them, and changes nothing. */
export const extend = ({ name, from, to, hours }: Time, only: boolean) => alone(async (t, now): Promise<Extended> => {
  const at = (ms: number) => sql`${new Date(ms).toISOString()}::timestamptz`, head = `${SORRY}${name}:`;
  const all = await rows<{ player: string; id: string; good: boolean; had: boolean }>(sql`
    with p as (select distinct on (player_id) player_id, id from passes where kind = 'paid' and cents > 0 and player_id is not null and refunded_at is null and created_at < ${at(to)} and until > ${at(from)} order by player_id, until desc)
    select p.player_id as player, p.id, exists (select from passes o where o.player_id = p.player_id and o.refunded_at is null and o.until > ${at(now)}) as good,
      exists (select from usage u join passes o on u.key = ${head}::text || o.id where o.player_id = p.player_id) as had from p`, t);
  const gets = all.filter((p) => !p.had), good = gets.filter((p) => p.good), ended = gets.filter((p) => !p.good);
  if (!only) {
    if (good.length) await t.update(passes).set({ until: sql`${passes.until} + ${hours}::int * interval '1 hour'` }).where(sql`${inArray(passes.playerId, good.map((p) => p.player))} and ${passes.refundedAt} is null and ${passes.until} > ${at(now)}`);
    if (ended.length) await t.update(passes).set({ until: new Date(now + hours * HOUR) }).where(inArray(passes.id, ended.map((p) => p.id)));
    if (gets.length) await rows(sql`insert into usage (day, key, n) select ${today}, ${head}::text || id, ${WAITS}::int from passes where ${inArray(passes.id, gets.map((p) => p.id))} returning n`, t);
  }
  return { players: gets.length, ended: ended.length, had: all.length - gets.length };
});

export type Letters = { waiting: number; on_the_way: number; sent: number; failed: number; left_out: number };
/** How far the letters of this name are. */
export async function letters(name: string): Promise<Letters> {
  const n = new Map((await rows<{ is: number; n: number }>(sql`select n::int as is, count(*)::int as n from usage where starts_with(key, ${`${SORRY}${name}:`}) group by 1`)).map((r) => [r.is, r.n])), of = (is: number) => n.get(is) || 0;
  return { waiting: of(WAITS), on_the_way: of(TAKEN), sent: of(SENT), failed: of(FAILED), left_out: of(NONE) };
}

type With = { at?: Parameters<typeof whose>[1]; send?: typeof carry };
/** Writes to all who have had the hours and no letter yet, to the address that they gave to Stripe, which is asked for each time and written down nowhere. One letter for each address. Not to whoever may be a child, is off the wireless for good or kept out, or is getting their money back. */
export async function write(name: string, what: Letter, { at, send = carry }: With = {}) {
  if (!mails() || !(await maybeDb())) return;
  const head = `${SORRY}${name}:`, { quiet, banned } = await settled(), set = (id: string, to: number) => rows(sql`update usage set n = ${to}::int where key = ${head + id} returning n`);
  const list = await rows<{ id: string; player: string | null; back: boolean }>(sql`
    select p.id, p.player_id as player, p.refunded_at is not null or exists (select from refunds r where r.pass_id = p.id and r.state in ('waits', 'failed')) as back from usage u join passes p on u.key = ${head}::text || p.id where starts_with(u.key, ${head}) and u.n = ${WAITS}::int`);
  const one = async ({ id, player, back }: (typeof list)[number]) => {
    if (!(await rows(sql`update usage set n = ${TAKEN}::int where key = ${head + id} and n = ${WAITS}::int returning n`)).length) return; // somebody else is at it
    const off = (player && quiet[player]) || 0;
    if (back || !player || child(off) || off >= EVER || (banned[player] || 0) > Date.now()) return void (await set(id, NONE));
    try {
      const to = (await whose(id, at)).session.customer_details?.email?.trim().toLowerCase();
      await set(id, !to ? NONE : (await send(to, `sorry/${name}/${sign(`sorry ${to}`).slice(0, 24)}`, what)) === 'sent' ? SENT : FAILED);
    } catch (e) {
      console.warn('[sorry]', why(e));
      await set(id, WAITS); // Stripe did not answer: nothing has gone out, and the next call goes on with it
    }
  };
  await Promise.all(Array.from({ length: MOST }, async () => { for (let p; (p = list.pop()); ) await one(p); }));
}
