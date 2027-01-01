// Who writes what the passengers say: Opus as before, or Sonnet, which costs half. A trial (lib/trials.ts) since the owner's word of 28 December 2026, with a switch in change_settings (lib/mcp.ts). Drawn by player and not by ride, so that it shows as well whether they come back, and nobody hears two kinds of passengers.
// Sonnet 5.6 had it for a quarter of an hour that evening. In made-up talks it had been as good and as quick, but with players 34 of 100 answers began late and 9 of 100 of those by Opus, because it stopped to think first. Sonnet 5.5 costs the same and can do without that. It is a trial of its own (`sonnet55`), so nobody from the first one is in it.
// KIN: left alone Sonnet spoke of its mother all the time.
import { sql } from 'drizzle-orm';
import { rows } from './db';
import { today } from './guard';
import { current } from './settings';
import { type Arm, apart, enrol, says, till } from './trials';
import type { Trial } from './talk/services';
import { type Pair, young } from './talk/two';

export const KIN = 'Leave your mother and the rest of your family out of it, unless the driver has asked about them.';
export const SONNET: Trial = { model: 'claude-sonnet-5-5', add: KIN };
/** Two who got in together are written by Sonnet, whatever the switch says, and with a child by Opus (YOUNG in lib/talk/two.ts says why). They are not counted in the trial. Without KIN: they are each other's family. */
export const pairs = (id: Pair): Trial | undefined => (young(id) ? undefined : { model: SONNET.model });
export const LATE = 1500; // milliseconds until the first word from which on an answer counts as late

/** Somebody is about to be answered: which half they are in, or null, and how their passengers are written. It never fails: then it is as before, and they are not counted. */
export async function writer(player: string): Promise<{ arm: Arm | null; how?: Trial }> {
  try {
    const { sonnet } = await current(), arm = sonnet === 'trial' ? await enrol('sonnet55', player, 100) : null;
    return { arm, how: sonnet === 'all' || arm === 'on' ? SONNET : undefined };
  } catch (e) {
    console.warn('[writer]', (e as Error).message);
    return { arm: null };
  }
}

/** One half since each of them was drawn. rides: on which something was said, begun after that. answers: on those. minutes: at the wheel, on shifts begun after that. story: the marks for what the driver told, 0 to 3. next: drove on the day after they were drawn, out of `due`, those for whom that day is over. lines, late: answers with a line of their own, and those of them that took longer than LATE to begin. */
export type Half = { people: number; rides: number; answers: number; minutes: number; story: number | null; next: number; due: number; lines: number; late: number; buyers: number; cents: number };
const DAY = (t: string) => sql.raw(`(${t} at time zone 'Europe/Athens')::date`);

/** How it goes. What counts is whether they drive again on the next day. */
export async function written() {
  const [list, used, paid] = await Promise.all([
    rows<{ arm: Arm; people: number; rides: number; answers: number; minutes: number; story: number | null; next: number; due: number }>(sql`
      with t as materialized (select player_id as player, arm, at from trials where name = 'sonnet55'),
      a as (select t.player, count(*) as answers, count(distinct a.ride_id) as rides from t join answers a on a.player_id = t.player join rides r on r.id = a.ride_id and r.started_at >= t.at group by 1),
      m as (select t.player, sum(r.score) as marks, count(r.score) as marked from t join rides r on r.player_id = t.player and r.started_at >= t.at group by 1),
      s as (select t.player, coalesce(sum(s.seconds) filter (where s.started_at >= t.at), 0) as secs, bool_or(${DAY('s.started_at')} = ${DAY('t.at')} + 1) as next from t join sessions s on s.player_id = t.player and s.started_at >= t.at - interval '1 day' group by 1)
      select t.arm, count(*)::int as people, coalesce(sum(a.rides), 0)::int as rides, coalesce(sum(a.answers), 0)::int as answers, (coalesce(sum(s.secs), 0) / 60)::float as minutes, (sum(m.marks) / nullif(sum(m.marked), 0))::float as story,
        count(*) filter (where s.next and ${DAY('t.at')} < ${today} - 1)::int as next, count(*) filter (where ${DAY('t.at')} < ${today} - 1)::int as due
      from t left join a using (player) left join m using (player) left join s using (player) group by 1`),
    rows<{ key: string; n: number }>(sql`select key, sum(n)::int as n from usage where key like 'used:writer55:%' group by 1`),
    till('sonnet55'),
  ]);
  const of = (arm: Arm): Half => {
    const { people = 0, rides = 0, answers = 0, minutes = 0, story = null, next = 0, due = 0 } = list.find((r) => r.arm === arm) || {}, n = (what: string) => used.find((u) => u.key === `used:writer55:${arm}${what}`)?.n || 0;
    return { people, rides, answers, minutes, story, next, due, lines: n(''), late: n(':late'), buyers: paid[arm].buyers, cents: paid[arm].cents };
  };
  const on = of('on'), off = of('off'), back = (h: Half) => ({ n: h.next, of: h.due });
  return { on, off, apart: apart(back(on), back(off)), says: says('sonnet55', back(on), back(off)) };
}
