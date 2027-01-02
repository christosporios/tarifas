// The toll stations of the motorway, as everybody drives through them: the road opens up into many lanes, some of them for those with a transponder, and as many booths are open as the hour asks for.
// Which ones follows from the city's clock alone, as with the police in check.js, so the city server and every page agree without a word. What the other cars do there is in flow.js, the bars and the signs are in src/street/barriers.js.
import { ROADS } from '#here';
import { hourAt } from './clock.js';

const TURN = 50_000; // milliseconds of the real day for which the same booths stay open
const RUSH = [[0, 0.1], [5, 0.15], [7, 0.8], [8.5, 1], [10, 0.75], [13, 0.65], [16, 0.9], [18.5, 1], [21, 0.5], [24, 0.1]]; // how much of them is needed, by the hour
export const LINE = 1.2; // metres before the middle of the booth where the nose of a car stops, more or less
export const ALONE = 9, LEAST = 0.8, FASTER = 1.9; // seconds somebody stands there with nobody behind, the shortest, and how much quicker it goes for each one who waits: so there is nearly always a short queue, and never a long one
export const SLOW = 8; // m/s in a lane for those with a transponder
/** Whether one of the others has a transponder: one in ten, as Christos wants it. n: its number. */
export const WITH = 0.1, hasPass = (n) => chance(n, 11) < WITH;

const chance = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 1, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const smooth = (t) => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** How much of its full width the road has s metres into it. plaza: { long, fin, fout: metres over which it opens and closes, g0, g1: how wide it is at either end } */
export const spread = ({ long, fin, fout, g0, g1 }, s) => (s < fin ? g0 + (1 - g0) * smooth(clamp(s / fin, 0, 1)) : s > long - fout ? g1 + (1 - g1) * smooth(clamp((long - s) / fout, 0, 1)) : 1);
/** How many seconds one of the others stands at the booth. */
export const takes = (queue, n) => Math.max(LEAST, ALONE / FASTER ** queue) + (n % 9 || queue > 2 ? 0 : 2.5); // now and then somebody looks for change, unless many wait
/** How many of its lanes are open: never fewer than those for a transponder and one more, and by day three: behind one or two booths the queue reached back into the junction. */
export function opened(lanes, pass, id, ms) {
  const h = hourAt(ms), k = Math.max(1, RUSH.findIndex(([t]) => t >= h)), [a, u] = RUSH[k - 1], [b, v] = RUSH[k], need = u + ((v - u) * (h - a)) / (b - a), turn = Math.floor(ms / TURN + chance(id, 7));
  return clamp(Math.round(pass + (lanes - pass) * (0.25 + 0.7 * need) + (chance(id, turn) - 0.5) * 2.4), Math.min(lanes, pass + (need > 0.5 ? 3 : 1)), lanes);
}

/** All of them on one map: `nav.tolls`. */
export class Tolls {
  constructor(nav) {
    this.nav = nav, this.now = NaN, this.next = NaN, this.turn = 0;
    this.all = (ROADS.tolls || []).filter((t) => t.zone).map((t, id) => ({ id, ...t, open: t.lanes.length }));
    this.on = new Map(this.all.flatMap((toll) => toll.zone.edges.map(([i, from], k) => [i, { toll, from, after: toll.zone.edges[k + 1]?.[0] ?? -1 }]))); // by the number of the street: from: how far into the plaza it begins
  }
  /** What there is of one in this street. */
  at(e) { return this.on.get(e.i); }
  /** What time it is, in milliseconds of the city's clock. */
  set(ms) {
    if (!this.all.length || (ms < this.next && ms >= this.now)) return;
    (this.now = ms), (this.next = (Math.floor(ms / 2000) + 1) * 2000);
    for (const t of this.all) {
      const open = opened(t.lanes.length, t.pass.length, t.id, ms);
      if (open === t.open) continue;
      t.open = open, this.turn++;
      for (const [i] of t.zone.edges) { const e = this.nav.edges[i]; if (e) e.ways = null; } // flow.js counts its lanes again
    }
  }
}
