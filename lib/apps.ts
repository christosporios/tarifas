// How our own apps do, by version: from what they note about themselves (src/native.js, docs/apps.md). A browser is not in here, that is lib/smooth.ts.
import { type SQL, sql } from 'drizzle-orm';
import { APPS, older } from '../src/apps.js';
import { rows } from './db';

export const FEW = 25; // pictures a second: a half minute with fewer counts as slow
export const HOT = 2; // of `heat`: from here on the system slows the device down
const CRASHES = 40; // places, the most frequent first

/** Which of them: all, or only this app, version or model. */
type Which = [days: number, app?: string, version?: string, model?: string];
type Counted = { halves: number; fps: number | null; ms: number | null; end: number | null; slow: number | null; gpu: number | null; memory: number | null; most: number | null; hot: number | null; saver: number | null; scale: number | null; late: number | null; missed: number | null; sound: number | null; uses: number; air: number | null; air90: number | null; gaps: number | null };
export type Version = Counted & { app: string; version: string; builds: string[]; webs: string[]; players: number; visits: number; hours: number; crashes: number };
export type Crash = { app: string; kind: string; name: string | null; place: string | null; frames: string[]; times: number; players: number; versions: string[]; builds: string[]; models: string[]; ran: number | null; last: number };
export type Route = { route: string; uses: number; air: number | null; air90: number | null; gaps: number | null };
export type Apps = { versions: Version[]; crashes: Crash[]; places: number; routes: Route[] };

const only = ([days, app, version, model]: Which) => sql`at > now() - ${days}::int * interval '1 day' ${app ? sql`and app = ${app}` : sql``} ${version ? sql`and version = ${version}` : sql``} ${model ? sql`and model = ${model}` : sql``}`;
/** One row for each note of an app: whose, and what is in it. */
const notes = (which: SQL, what: SQL) => sql`(select a.*, e ->> 1 as what, e -> 2 as m from apps a join logs l on l.visit = a.visit, jsonb_array_elements(l.items) e where ${which} and ${what})`;
/** A number out of a note. The notes were checked as they came in, but not those that an older release of ours let in. */
const num = (k: string) => sql`(case when jsonb_typeof(m -> ${k}) = 'number' then (m ->> ${k})::float8 end)`, half = (k: string) => sql`(percentile_cont(0.5) within group (order by ${num(k)}))::float8`;
const share = (is: SQL, of: SQL) => sql`(count(*) filter (where ${is}))::float8 / nullif(count(*) filter (where ${of}), 0)`;
/** So many in an hour of driving, of those halves whose app counts them. */
const hourly = (k: string) => sql`sum(${num(k)}) * 3600 / nullif(sum(${num('secs')}) filter (where ${num(k)} is not null), 0)`;
const AIR = sql`count(*) filter (where what = 'app air')::int as uses, (percentile_cont(0.5) within group (order by ${num('ms')}) filter (where what = 'app air'))::float8 as air, (percentile_cont(0.9) within group (order by ${num('ms')}) filter (where what = 'app air'))::float8 as air90, (avg(${num('gaps')}) filter (where what = 'app air'))::float8 as gaps`;

/** The numbers inside a version string count as numbers: 1.10 is after 1.9. */
const later = (a: string, b: string) => b.localeCompare(a, 'en', { numeric: true }), rank = (app: string) => APPS.indexOf(app);
const NONE: Counted = { halves: 0, fps: null, ms: null, end: null, slow: null, gpu: null, memory: null, most: null, hot: null, saver: null, scale: null, late: null, missed: null, sound: null, uses: 0, air: null, air90: null, gaps: null };

/** Each version, the newest first. Every half minute of driving counts as much as every other, whoever drove it: what stands there is what one of them was like, half were better. A crash belongs to the version that crashed, not to the one that told of it. */
export async function apps(...which: Which): Promise<Apps> {
  const [days, app, , model] = which, mine = only(which), wide = only([days, app, undefined, model]), version = which[2];
  const [seen, counted, fell, routes] = await Promise.all([
    rows<Pick<Version, 'app' | 'version' | 'builds' | 'webs' | 'players' | 'visits' | 'hours'>>(sql`
      select app, version, array_remove(array_agg(distinct build), null) as builds, array_remove(array_agg(distinct web), null) as webs, count(distinct s.who)::int as players, count(*)::int as visits, coalesce(sum(s.secs), 0)::float8 / 3600 as hours
      from apps left join lateral (select min(player_id::text) as who, sum(seconds) as secs from sessions where sessions.visit = apps.visit) s on true where ${mine} group by app, version`),
    rows<Counted & { app: string; version: string }>(sql`
      select app, version, count(*) filter (where what = 'app half')::int as halves, ${AIR},
        ${half('fps')} as fps, (percentile_cont(0.5) within group (order by ${num('ms')}) filter (where what = 'app half'))::float8 as ms, ${half('end')} as end, ${half('gpu')} as gpu, ${half('memory')} as memory, max(${num('memory')}) as most, ${half('scale')} as scale,
        ${share(sql`${num('fps')} < ${FEW}`, sql`${num('fps')} is not null`)} as slow, ${share(sql`${num('heat')} >= ${HOT}`, sql`${num('heat')} is not null`)} as hot, ${share(sql`m -> 'saver' = 'true'`, sql`m ? 'saver'`)} as saver,
        ${hourly('late')} as late, ${hourly('missed')} as missed, ${hourly('sound')} as sound
      from ${notes(mine, sql`e ->> 1 in ('app half', 'app air')`)} n group by app, version`),
    rows<Omit<Crash, 'last'> & { last: Date | string; all: Record<string, number> }>(sql`
      with c as (select app, coalesce(m ->> 'version', version) as version, coalesce(m ->> 'build', case when m ? 'version' then null else build end) as build, model, m ->> 'kind' as kind, m ->> 'name' as name, m ->> 'place' as place, m -> 'frames' as frames, ${num('ran')} as ran, at,
          coalesce((select min(player_id::text) from sessions s where s.visit = n.visit), n.visit::text) as who from ${notes(wide, sql`e ->> 1 = 'app crash'`)} n),
        v as (select app, kind, name, place, version, count(*) as n from c group by 1, 2, 3, 4, 5)
      select app, kind, name, place, coalesce((array_agg(frames order by at desc) filter (where jsonb_typeof(frames) = 'array'))[1], '[]') as frames, count(*)::int as times, count(distinct who)::int as players, array_agg(distinct version) as versions,
        array_remove(array_agg(distinct build), null) as builds, array_remove(array_agg(distinct model), null) as models, (percentile_cont(0.5) within group (order by ran))::float8 as ran, max(at) as last,
        (select jsonb_object_agg(v.version, v.n) from v where v.app = c.app and v.kind is not distinct from c.kind and v.name is not distinct from c.name and v.place is not distinct from c.place) as all
      from c where ${version ? sql`version = ${version}` : sql`true`} group by app, kind, name, place order by times desc, last desc`),
    rows<Route>(sql`select coalesce(m ->> 'route', 'other') as route, ${AIR} from ${notes(mine, sql`e ->> 1 = 'app air'`)} n group by 1 order by uses desc`),
  ]);
  const crashed = new Map<string, number>(), key = (r: { app: string; version: string }) => `${r.app} ${r.version}`;
  for (const c of fell) for (const [v, n] of Object.entries(c.all)) if (!version || v === version) crashed.set(`${c.app} ${v}`, (crashed.get(`${c.app} ${v}`) || 0) + Number(n));
  const has = new Set(seen.map(key)), gone = [...crashed.keys()].filter((k) => !has.has(k)).map((k) => ({ app: k.split(' ')[0], version: k.split(' ')[1], builds: [], webs: [], players: 0, visits: 0, hours: 0 })); // everybody has the next one by now, which told of it
  const versions = [...seen, ...gone].map((s) => ({ ...NONE, ...s, ...counted.find((c) => key(c) === key(s)), crashes: crashed.get(key(s)) || 0 }));
  return {
    versions: versions.sort((a, b) => rank(a.app) - rank(b.app) || later(a.version, b.version)), places: fell.length, routes,
    crashes: fell.slice(0, CRASHES).map(({ all: _, ...c }) => ({ ...c, versions: c.versions.sort(later), last: +new Date(c.last) })),
  };
}

export type Choices = { app: string; versions: string[]; models: { model: string; visits: number }[] }[];
/** What there is to choose from in these days. */
export async function choices(days: number): Promise<Choices> {
  const list = await rows<{ app: string; version: string; model: string | null; visits: number }>(sql`select app, version, model, count(*)::int as visits from apps where ${only([days])} group by 1, 2, 3`);
  return [...Map.groupBy(list, (r) => r.app)].sort(([a], [b]) => rank(a) - rank(b)).map(([app, all]) => ({
    app, versions: [...new Set(all.map((r) => r.version))].sort(later),
    models: [...Map.groupBy(all.filter((r) => r.model), (r) => r.model!)].map(([model, l]) => ({ model, visits: l.reduce((n, r) => n + r.visits, 0) })).sort((a, b) => b.visits - a.visits || a.model.localeCompare(b.model)),
  }));
}

type On = { version: string; day: number; week: number };
/** How far the newest version of an app has got. day, week: players of the last 24 hours and 7 days, by the version that each had the last time. days: since it was named, how many played on each and how many of them with it. saw, pressed: people who were told in an older one that it is there, and who pressed the button. */
export type Spread = { app: string; version: string; on: On[]; day: number; week: number; newDay: number; newWeek: number; days: { day: string; players: number; new: number }[]; saw: number; pressed: number };
const LONG = 30; // days of the curve
/** Whose visit it was. Before a first shift the server does not know. */
const WHO = sql`(select min(player_id::text) from sessions s where s.visit = a.visit)`;
/** Which version players had the last time, in the last 7 days. */
export const had = () => rows<On & { app: string }>(sql`
  with l as (select distinct on (app, who) app, version, at from (select app, version, at, ${WHO} as who from apps a where at > now() - interval '7 days') a where who is not null order by app, who, at desc)
  select app, version, count(*) filter (where at > now() - interval '1 day')::int as day, count(*)::int as week from l group by 1, 2`);
/** out: the newest of each, from lib/releases.ts. */
export async function reached(out: { app: string; version: string; since: number }[]): Promise<Spread[]> {
  const [last, days, told] = await Promise.all([
    had(),
    rows<{ app: string; day: string; version: string; n: number }>(sql`
      with l as (select distinct on (app, who, day) app, version, day from (select app, version, at, to_char(at at time zone 'Europe/Athens', 'YYYY-MM-DD') as day, ${WHO} as who from apps a where at > now() - ${LONG}::int * interval '1 day') a where who is not null order by app, who, day, at desc)
      select app, day, version, count(*)::int as n from l group by 1, 2, 3 order by day`),
    rows<{ app: string; to: string; saw: number; pressed: number }>(sql`
      select app, m ->> 'to' as to, count(distinct who)::int as saw, count(distinct who) filter (where m -> 'opened' = 'true')::int as pressed
      from (select a.app, a.m, coalesce(${WHO}, a.visit::text) as who from ${notes(sql`true`, sql`e ->> 1 = 'newer'`)} a) n group by 1, 2`),
  ]);
  return out.map(({ app, version, since }) => {
    const on = last.filter((r) => r.app === app).map(({ version, day, week }) => ({ version, day, week })).sort((a, b) => later(a.version, b.version)), has = (v: string) => v === version || older(version, v); // whoever makes it has the next one already
    const sum = (list: On[], k: 'day' | 'week') => list.reduce((n, r) => n + r[k], 0), mine = on.filter((r) => has(r.version)), first = new Date(since).toLocaleDateString('sv', { timeZone: 'Europe/Athens' }), t = told.find((r) => r.app === app && r.to === version);
    return {
      app, version, on, day: sum(on, 'day'), week: sum(on, 'week'), newDay: sum(mine, 'day'), newWeek: sum(mine, 'week'), saw: t?.saw || 0, pressed: t?.pressed || 0,
      days: [...Map.groupBy(days.filter((r) => r.app === app && r.day >= first), (r) => r.day)].map(([day, l]) => ({ day, players: l.reduce((n, r) => n + r.n, 0), new: l.reduce((n, r) => n + (has(r.version) ? r.n : 0), 0) })),
    };
  });
}
