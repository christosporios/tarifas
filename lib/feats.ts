// What stands on /pinakides under each plate, the same lines for everybody so that owners can compare: what they have driven, whom they have met and a few things done on the road. Apart from lib/owners.ts, which the city server reads and which needs none of this.
import { sql } from 'drizzle-orm';
import { DEEDS } from '../src/game/deeds.js';
import { NAMES } from '../src/game/guests.js';
import { purse } from '../src/game/saved.js';
import { rows } from './db';
import { type Listed, shown } from './owners';

/** Of DEEDS: what anybody can do in every city, all year, and would not mind strangers reading. No tobacco, no gestures, no fines. */
const SHOWN = ['stand', 'coffee', 'souvlaki', 'washer', 'market', 'march'] as const;
/** stars: on average, null before the first. met: of GUESTS. best: euros of the game that their dearest ride brought, with the tip and what the stories were worth. did: [what it is called, how often], always all of them and in the same order. */
export type Feats = { rides: number; km: number; stars: number | null; met: number; best: number; did: [string, number][] };
export const GUESTS = NAMES.length;

type Row = { id: string; rides: number; km: number; best: number; tarifas: string | null; deeds: string | null; guests: string | null };
const parse = (text: string | null): unknown => { try { return JSON.parse(text || 'null'); } catch { return null; } };
/** Rides, kilometres and the dearest ride are from our books. The rest comes out of a browser, so nothing of it is taken for what it should be. */
export function feats({ rides, km, best, tarifas, deeds, guests }: Omit<Row, 'id'>): Feats {
  const { stars } = purse(tarifas), met = parse(guests), did = ((parse(deeds) as { did?: Record<string, unknown> } | null)?.did ?? {}) as Record<string, unknown>;
  const times = (id: string) => { const n = did[id]; return typeof n === 'number' && n > 0 ? Math.min(Math.floor(n), 99_999) : 0; };
  return {
    rides, km: Math.floor(km), best, stars: stars.length ? stars.reduce((a: number, b: number) => a + b, 0) / stars.length : null,
    met: Array.isArray(met) ? NAMES.filter((id) => met.includes(id)).length : 0,
    did: SHOWN.map((k) => { const [name, of] = DEEDS[k] as [string, string[]]; return [name, of.reduce((n, id) => n + times(id), 0)]; }),
  };
}

const FRESH = 300_000; // milliseconds: anybody can open the page as often as they like, and adding up all rides each time would be dear
let last: { at: number; of: Map<string, Feats> } | null = null;
export const again = () => void (last = null); // for tests
async function all(ids: string[]) {
  if (last && Date.now() - last.at < FRESH && ids.every((id) => last!.of.has(id))) return last.of;
  const l = await rows<Row>(sql`
    select d.player_id as id, r.rides, r.best, (select coalesce(sum(km), 0)::float8 from sessions where player_id = d.player_id) as km,
      s.items->>'tarifas' as tarifas, s.items->>'tarifas-deeds' as deeds, s.items->>'tarifas-guests' as guests
    from deeds d left join saves s on s.player_id = d.player_id
      cross join lateral (select count(*)::int as rides, greatest(coalesce(max(coalesce(fare, 0) + coalesce(tip, 0) + coalesce(story, 0) - coalesce(cut, 0)), 0), 0)::float8 as best from rides where player_id = d.player_id and outcome = 'paid') r
    where d.player_id = any(${sql.param(`{${ids.join(',')}}`)}::uuid[])`);
  return (last = { at: Date.now(), of: new Map(l.map(({ id, ...r }) => [id, feats(r)])) }).of;
}
/** All plates for the page, the newest first, and nothing that says whose they are. Who stands there is looked up at every visit, so whoever has deleted everything is gone at once. */
export async function listed(): Promise<(Listed & { feats: Feats })[]> {
  const l = await shown(), of = l.length ? await all(l.map((r) => r.id)) : new Map<string, Feats>();
  return l.flatMap(({ id, ...r }) => { const f = of.get(id); return f ? [{ ...r, feats: f }] : []; });
}
