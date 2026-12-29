// What the panel and Claude see of lib/friends.ts: every code that has brought somebody, what its friends did afterwards, and what that cost. A friend is whoever came by a link, a typed code or a receipt and began a shift; that somebody only opened a link is counted, but nobody knows who it was.
// All of it follows from what is written down anyway: shifts, rides and payments. So it is right from the first friend on, whenever one looks.
import { sql } from 'drizzle-orm';
import { rows } from './db';
import type { Why } from './friends';
import { OURS, answer } from './money';
import { period } from './period';

/** By what the codes can stand in order. */
const BY = { counted: sql`count(f.counted_at)`, came: sql`count(*)`, opened: sql`v.opened`, hours: sql`sum(f.seconds)`, rides: sql`sum(f.rides)`, paid: sql`sum(f.cents)`, last: sql`max(f.at)` };
export type Order = keyof typeof BY;
export const ORDERS = Object.keys(BY) as Order[];

/** A shift s that is from after the friend i came. One can start it a moment before we write down who has sent them, and type a code in the middle of one. */
const SINCE = sql`greatest(s.seen_at, s.started_at + interval '1 minute') > i.at`;
const day = (t: ReturnType<typeof sql>) => sql`(${t} at time zone 'Europe/Athens')::date`;
/** The friends with what each of them did since they came, one line each. Many have looked at the game before: how long they drove then is in before. days: later ones on which they drove, and a night that goes on after midnight is none. Bought: passes paid for after somebody had sent them, without what went back. A friend who has had everything deleted only stands there if they had counted, and then without a player. */
const FRIENDS = sql`(
  select i.*, s.seconds, s.before, s.days, s.city, s.touch, s.last, r.rides, p.cents, exists (select 1 from players where id = i.player_id) as known from invited i
  left join lateral (
    select coalesce(sum(seconds) filter (where ${SINCE}), 0)::int as seconds, coalesce(sum(seconds) filter (where not ${SINCE}), 0)::int as before, (count(*) filter (where ${SINCE}))::int as shifts,
      (count(distinct ${day(sql`started_at`)}) filter (where ${day(sql`started_at`)} > ${day(sql`i.at`)} and started_at > i.at + interval '6 hours'))::int as days,
      max(seen_at) as last, (array_agg(city order by started_at) filter (where ${SINCE}))[1] as city, (array_agg(touch order by started_at) filter (where ${SINCE}))[1] as touch
    from sessions s where player_id = i.player_id) s on true
  left join lateral (select count(*)::int as rides from rides where player_id = i.player_id and outcome = 'paid') r on true
  left join lateral (select coalesce(sum(${OURS}), 0)::int as cents from passes where player_id = i.player_id and kind = 'paid' and refunded_at is null and created_at > i.at) p on true
  where s.shifts > 0 or i.counted_at is not null)`;
const ms = (t: ReturnType<typeof sql>) => sql`(extract(epoch from ${t}) * 1000)::float8`;
/** Answers of passengers on the pass p. */
const SAID = sql`(select coalesce(sum(n), 0)::int from usage where key = 'friend:' || p.id || ':turn')`;

/** One code. opened: how often its link was. came: friends who began to drive, and of these counted, or not because of home or network (see Friend in lib/friends.ts); back: drove on a later day than the one on which they came; bought: paid for a pass. seconds, rides, cents: of all of them together, since they came. last: when the last of them came. pass: what its owner got for it, and cost what the answers on that took, in euros, an estimate. */
export type Referral = { code: string; player: string; opened: number; came: number; counted: number; home: number; network: number; back: number; bought: number; seconds: number; rides: number; cents: number; last: number; pass: 'new' | 'good' | 'over' | 'gone' | null; cost: number };
/** All codes by which at least one friend came, or that one. of: how many there are. */
export async function referrals({ by = 'counted', page = 0, most = 50, code = null }: { by?: Order; page?: number; most?: number; code?: string | null } = {}): Promise<{ list: Referral[]; of: number }> {
  const [list, each] = await Promise.all([
    rows<Omit<Referral, 'cost'> & { said: number; of: number }>(sql`
      select c.code, c.player, c.opened, c.came, c.counted, c.home, c.network, c.back, c.bought, c.seconds, c.rides, c.cents, c.of, ${ms(sql`c.late`)} as last, case when p.id is null then null when p.refunded_at is not null then 'gone' when p.until is null then 'new' when p.until > now() then 'good' else 'over' end as pass, ${SAID} as said
      from (
        select v.code, v.player_id as player, v.opened, v.pass_id, count(*)::int as came, count(f.counted_at)::int as counted, (count(*) filter (where f.refused = 'home'))::int as home, (count(*) filter (where f.refused = 'network'))::int as network,
          (count(*) filter (where f.days > 0))::int as back, (count(*) filter (where f.cents > 0))::int as bought, sum(f.seconds)::int as seconds, sum(f.rides)::int as rides, sum(f.cents)::int as cents, max(f.at) as late, (count(*) over ())::int as of,
          row_number() over (order by ${BY[by]} desc, count(*) desc, sum(f.seconds) desc, v.code) as place
        from invites v join ${FRIENDS} f on f.code = v.code where ${code}::text is null or v.code = ${code} group by v.code
      ) c left join passes p on p.id = c.pass_id order by place limit ${most}::int offset ${page * most}::int`),
    answer(),
  ]);
  return { of: list[0]?.of || 0, list: list.map(({ said, of: _, ...r }) => ({ ...r, cost: said * (each || 0) })) };
}

/** One friend. player: null once they have had everything deleted. at: when they came by the link or typed the code. seconds: driven since then, and before: until then, which counts for the ten minutes as well (lib/friends.ts). days: on how many later ones they drove. last: when they were last seen at the wheel. why: they do not count, and why. */
export type Brought = { player: string | null; at: number; how: 'link' | 'typed'; city: string | null; touch: boolean | null; seconds: number; before: number; rides: number; days: number; last: number | null; cents: number; counted: boolean; why: Why | null };
/** The friends of one code, the last to come first. */
export const broughtBy = (code: string, most = 200) => rows<Brought>(sql`
  select case when known then player_id end as player, ${ms(sql`at`)} as at, how, city, touch, seconds, before, rides, days, ${ms(sql`last`)} as last, cents, counted_at is not null as counted, refused as why
  from ${FRIENDS} f where code = ${code} order by f.at desc limit ${most}::int`);

/** What these days have cost and brought, all codes together. cost: of the answers on the passes that were earned in them, in euros, an estimate. bought: friends who paid for a pass in them, and cents how much. */
export async function worth(days: number): Promise<{ cost: number; bought: number; cents: number }> {
  const { inside } = period(days), [[{ said }], [paid], each] = await Promise.all([
    rows<{ said: number }>(sql`select coalesce(sum(${SAID}), 0)::int as said from passes p where kind = 'referral' and ${inside('created_at')}`),
    rows<{ bought: number; cents: number }>(sql`
      select count(distinct i.player_id)::int as bought, coalesce(sum(${OURS}), 0)::int as cents from invited i join passes p on p.player_id = i.player_id
      where p.kind = 'paid' and p.refunded_at is null and p.created_at > i.at and ${inside('p.created_at')}`),
    answer(),
  ]);
  return { cost: said * (each || 0), ...paid };
}

/** What a player's card says of it. brought: their own code, once a friend has come by it. by: who has sent them. */
export async function circle(player: string): Promise<{ brought: { code: string; came: number; counted: number } | null; by: { player: string; code: string } | null }> {
  const [[mine], [theirs]] = await Promise.all([
    rows<{ code: string; came: number; counted: number }>(sql`select f.code, count(*)::int as came, count(f.counted_at)::int as counted from invites v join ${FRIENDS} f on f.code = v.code where v.player_id = ${player}::uuid group by f.code`),
    rows<{ player: string; code: string }>(sql`select v.player_id as player, v.code from invited i join invites v on v.code = i.code where i.player_id = ${player}::uuid`),
  ]);
  return { brought: mine || null, by: theirs || null };
}
