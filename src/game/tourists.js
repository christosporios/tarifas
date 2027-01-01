// Tourists behind a guide with a raised umbrella. They cross in the centre just when the cars have got their green, and everybody waits until the last one has taken his picture.
// Where and when follows from the city's clock, the lights and the map. So the city server and every page know it by themselves, and the traffic minds them like whoever else is on a zebra (flow.js).
import { CITY } from '#here';
import { rnd } from '../../tools/grid.mjs';
import { hourAt } from './clock.js';
import { called, ours, SELDOM } from './seldom.js';

const SLOT = 300, EARLY = 9, LATE = 21; // seconds: in each of these a zebra may have one group. And the hours of the city in which they are out
const MET = 0.75; // so often in a real hour would a driver be before the zebra while they wait or cross, if every one of them had a group in each slot: at 25 km/h in a model, day and night together
const SHARE = SELDOM.tourists / MET;
const NEAR = 0.6; // of what counts as the centre (CITY.heart)
const HALF = [2.7, 6.5]; // metres from the middle of the street to its kerb, at least and at most: more would take them too long
export const MANY = 9, ACROSS = 3; // with the guide, and how many walk side by side
const APART = 60; // metres between two groups
const PACE = 1.2, ROW = 1.1, PICTURE = 3; // m/s, seconds from one row to the next, and for which the last one stops in the middle of the road
const HEED = 2.5; // seconds before the first step from which on the cars keep off: whoever comes along at full speed has to have time to brake
export const BEFORE = 20, AFTER = 15; // seconds that they stand at the kerb, and on the other side

/** Metres from the middle of the road at which one of them is so many seconds after the first step, from one side (-) to the other. wide: from the middle to where they stand. */
export function along(i, t, wide) {
  const row = Math.floor(i / ACROSS), on = Math.max(0, t - row * ROW) * PACE, last = i === MANY - 1, stop = wide + 0.5; // he stops right after the middle
  return Math.min(wide, -wide + (last && on > stop ? Math.max(stop, on - PICTURE * PACE) : on));
}
export const lasts = (wide) => (2 * wide) / PACE + (MANY / ACROSS - 1) * ROW + PICTURE;

export class Tours {
  constructor(nav) {
    Object.assign(this, { nav, key: '', all: [] });
  }
  /** The groups of now: { x, z: the middle of the zebra, h: which way the street goes, wide, from: the moment of the first step, seconds that they take, n }. t: the city's time in seconds. */
  now(t) {
    if (!ours()) return this.all;
    const { nav } = this, slot = Math.floor(t / SLOT), key = `${slot} ${nav.grown} ${nav.trams?.gates?.size}`;
    if (key === this.key) return this.all;
    // a page gets its map in pieces (pieces.js), so it knows no more of a light than the street has, and works this out anew with each of them
    const were = this.all, all = [];
    for (const e of nav.edges) if (e?.stop && e.main && !e.up && e.cls >= 2 && e.cls <= 4 && e.hw >= HALF[0] && e.hw <= HALF[1]) for (const dir of e.one ? [1] : [1, -1]) if (e.stop[dir]) for (const n of [slot - 1, slot]) {
      const o = this.group(e, dir, n);
      if (o) all.push(were.find((q) => q.id === o.id) || o);
    }
    // of two near each other the same one goes on every page, in whatever order the streets have come
    this.key = key;
    return (this.all = all.filter((o) => !all.some((q) => q.n === o.n && q.rank < o.rank && Math.hypot(q.x - o.x, q.z - o.z) < APART)));
  }
  group(e, dir, slot) {
    const { nav } = this, { heart } = CITY, N = nav.nodes[dir > 0 ? e.b : e.a], end = nav.zebra(e, +(dir > 0));
    if (end === null || N.all.reduce((n, o) => n + (o.cls < 6) * ((o.a === o.b) + 1), 0) < N.deg) return null; // the rest of the junction has not come yet
    const [x, z, dx, dz] = nav.at(e, dir > 0 ? end : e.len - end, dir);
    if (Math.hypot(x - heart.x, z - heart.z) > heart.round * NEAR) return null;
    const a = Math.round(x), b = Math.round(z); // by where it is: streets do not have the same numbers on every page
    if (!called('tourists') && rnd(a * 31 + b, slot, 59) > SHARE) return null;
    if (nav.trams?.gates?.has(e.stop[dir].cl)) return null; // nobody knows that far ahead when a tram comes
    if (![e.hw + 1, e.hw + 4].every((v) => nav.offRoad(x - dz * v, z + dx * v) && nav.offRoad(x + dz * v, z - dx * v))) return null; // an island is no place for nine people
    let t = slot * SLOT + BEFORE + rnd(a, b, slot) * (called('tourists') ? 1 : SLOT - 60);
    const hour = hourAt(t * 1000), go = (at) => nav.signal(e, dir, at) === 0;
    if (!called('tourists') && (hour < EARLY || hour > LATE)) return null;
    for (const end = t + 120; go(t); t++) if (t > end) return null;
    for (const end = t + 120; !go(t); t += 0.5) if (t > end) return null;
    const wide = e.hw + 0.8;
    return { id: `${a} ${b} ${slot}`, rank: rnd(a, b * 13 + slot, 61), n: slot, x, z, h: Math.atan2(dz, dx), wide, from: t + 1, secs: lasts(wide), side: rnd(a, b, 7) < 0.5 ? 1 : -1 };
  }
  /** Where one is who is so many metres along the street from the zebra and across it, in the direction in which they walk. */
  static at({ x, z, h, side }, u, v) {
    const c = Math.cos(h), s = Math.sin(h);
    return [x + c * u - s * v * side, z + s * u + c * v * side];
  }
  /** Adds what the cars have to mind to those who are on a zebra. */
  mind(t, walkers) {
    for (const o of this.now(t)) {
      const at = t - o.from;
      if (at < -HEED || at > o.secs) continue;
      const last = Math.min(...Array.from({ length: MANY }, (_, i) => along(i, at, o.wide)));
      for (let v = Math.min(last, o.wide - 1); v < o.wide; v += 1.6) { const [x, z] = Tours.at(o, 0, v); walkers.push({ x, z, h: o.h, v: 0, on: true }); } // over the whole street ahead of them, or the far lane would drive on until they are in it
    }
  }
}
