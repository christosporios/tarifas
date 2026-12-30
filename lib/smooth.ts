// How smoothly the game runs for the people who play it, from what their pages note every half minute. The same count for every release, so that one that made it worse shows.
import { sql } from 'drizzle-orm';
import { rows } from './db';

export const SLOW = 50; // ms from one picture to the next: under 20 a second
const SHORT = 120; // seconds: whoever drove no longer than that in all may have left because of it
const EARLY = 60; // seconds of pictures: who loses the graphics before that has too little memory for the city, or a fault in a shader, and later it is something they did or met
const DEVICES = ['phones', 'iPhone', 'Android', 'computers'] as const;
type Device = (typeof DEVICES)[number];

type Visit = { player: string; at: Date | string; touch: boolean; secs: number; ms: number | null; n: number; fine: number | null; own: boolean; lost: boolean; early: boolean; away: boolean; killed: boolean; chosen: boolean; build: string | null; system: string | null; card: string | null };
export type Smooth = { group: string; device: Device; players: number; counted: number; slow: number; ms: number | null; fine: number | null; lost: number; early: number; away: number; closed: number; minutes: number; short: number; shortSlow: number; shortLost: number; hand: number; handSlow: number };

/** Adreno 610, Mali-G57, PowerVR and so on, out of what the browser says. A page can say anything, so nothing else of it gets into the table. */
const chip = (card: string | null) => card?.match(/Adreno \(TM\) \d+|Mali-\w+|Immortalis-\w+|PowerVR|Xclipse \w+/)?.[0].replace(' (TM)', '') || '?';
const middle = (list: number[]) => (list.sort((a, b) => a - b), list.length ? (list[(list.length - 1) >> 1] + list[list.length >> 1]) / 2 : null);

/** Of the last minutes, in spans of so many of them, or by the version of the game. ms is the mean over all half minutes of a player, so a moment in which the page was covered does not make a slow phone (sessions.frame_ms is such a moment). fine: how finely it was drawn, the same way: 1 is what the level says. Whoever has chosen the level by hand stands apart (hand, handSlow) and is in none of the other numbers: until the afternoon of 27 Dec 2026 they got all of it, however slowly, and were not counted at all, though they were a quarter of the phones. away: the graphics were lost while the page was covered, which Android does to save memory and nobody sees. Our own apps are not in here: they have a count of their own (lib/apps.ts), and until 29 Dec 2026 the one for iPhones said 16 ms whatever it took; the first of them are known by their build, app or trial. By card: Androids only, iPhones do not say which one they have. */
export async function smooth(minutes: number, by: 'span' | 'build' | 'card', span = minutes): Promise<Smooth[]> {
  // what a page says is not to be trusted: a word where a number should be must not stop the count
  const list = (await rows<Visit>(sql`
    with s as (select visit, min(player_id::text) as player, min(started_at) as at, bool_or(touch) as touch, sum(seconds)::int as secs from sessions where started_at > now() - ${minutes} * interval '1 minute' and visit is not null group by visit)
    select s.player, s.at, s.touch, s.secs, n.* from s, lateral (
      select avg(ms) as ms, count(ms)::int as n, avg(fine) as fine, coalesce(bool_or(what = 'lost' and not covered), false) as lost, coalesce(bool_or(what = 'lost' and not covered and seen < ${EARLY}), false) as early, coalesce(bool_or(what = 'lost' and covered), false) as away, coalesce(bool_or(what = 'killed'), false) as killed, coalesce(bool_or(chosen), false) as chosen, coalesce(bool_or(what = 'app' or build in ('app', 'trial')), false) as own, max(build) as build, max(system) as system, max(card) as card from (
        select e ->> 1 as what, case when e ->> 1 = 'speed' and jsonb_typeof(e -> 2 -> 'ms') = 'number' and (e -> 2 ->> 'ms')::float8 between 1 and 999 then (e -> 2 ->> 'ms')::float8 end as ms,
               case when e ->> 1 = 'speed' and jsonb_typeof(e -> 2 -> 'scale') = 'number' and (e -> 2 ->> 'scale')::float8 between 0.1 and 9 then (e -> 2 ->> 'scale')::float8 end as fine,
               case when e ->> 1 = 'open' then left(e -> 2 ->> 'build', 12) end as build, case when e ->> 1 = 'open' then left(e -> 2 ->> 'system', 20) end as system,
               case when e ->> 1 = 'picture' then left(e -> 2 ->> 'card', 120) end as card, e ->> 1 = 'picture' and e -> 2 -> 'chosen' is not null as chosen,
               case when e ->> 1 = 'lost' and jsonb_typeof(e -> 2 -> 'seen') = 'number' then (e -> 2 ->> 'seen')::float8 end as seen,
               coalesce(lag(e ->> 1) over (partition by e ->> 1 in ('away', 'back', 'lost') order by case when jsonb_typeof(e -> 0) = 'number' then (e ->> 0)::float8 end) = 'away', false) as covered
        from logs l, jsonb_array_elements(l.items) e where l.visit = s.visit and e ->> 1 in ('open', 'picture', 'speed', 'lost', 'killed', 'away', 'back', 'app')) e) n
    order by s.at`)).filter((v) => !v.own);
  const now = Date.now(), first = new Map<string, number>();
  const time = (v: Visit) => +new Date(v.at);
  for (const v of list) if (v.build && !first.has(v.build)) first.set(v.build, time(v));
  // spans end now, so the last one is always whole
  const group = (v: Visit) => (by === 'build' ? v.build || '?' : by === 'card' ? chip(v.card) : new Date(now - (Math.floor((now - time(v)) / 6e4 / span) + 1) * span * 6e4).toISOString());
  const is: Record<Device, (v: Visit) => boolean> = { phones: (v) => v.touch, iPhone: (v) => v.touch && /^(iP|Mac)/.test(v.system || ''), Android: (v) => v.touch && v.system === 'Android', computers: (v) => !v.touch };
  const out: Smooth[] = [];
  for (const [name, all] of Map.groupBy(list, group)) for (const device of by === 'card' ? (['Android'] as const) : DEVICES) {
    const [people, hand] = [false, true].map((chosen) => [...Map.groupBy(all.filter((v) => is[device](v) && v.chosen === chosen), (v) => v.player).values()].map((l) => {
      const n = l.reduce((sum, v) => sum + v.n, 0), drawn = l.filter((v) => v.fine !== null), of = drawn.reduce((sum, v) => sum + v.n, 0);
      return { ms: n ? l.reduce((sum, v) => sum + (v.ms || 0) * v.n, 0) / n : null, fine: of ? drawn.reduce((sum, v) => sum + v.fine! * v.n, 0) / of : null, secs: l.reduce((sum, v) => sum + v.secs, 0), lost: l.some((v) => v.lost), early: l.some((v) => v.early), away: l.some((v) => v.away), closed: l.some((v) => v.killed) };
    }));
    if (!people.length && !hand.length) continue;
    const count = (f: (p: (typeof people)[number]) => unknown) => people.filter(f).length, ms = people.flatMap((p) => p.ms ?? []), slow = (p: { ms: number | null }) => p.ms !== null && p.ms > SLOW, short = (p: { secs: number }) => p.secs < SHORT;
    out.push({
      group: name, device, players: people.length, counted: ms.length, slow: count(slow), ms: middle(ms), fine: middle(people.flatMap((p) => p.fine ?? [])), lost: count((p) => p.lost), early: count((p) => p.early), away: count((p) => p.away), closed: count((p) => p.closed),
      minutes: Math.round(people.reduce((sum, p) => sum + p.secs, 0) / 60), short: count(short), shortSlow: count((p) => short(p) && slow(p)), shortLost: count((p) => short(p) && (p.lost || p.closed)), hand: hand.length, handSlow: hand.filter(slow).length,
    });
  }
  return by === 'build' ? out.sort((a, b) => (first.get(a.group) || 0) - (first.get(b.group) || 0)) : by === 'card' ? out.sort((a, b) => b.minutes - a.minutes) : out;
}
