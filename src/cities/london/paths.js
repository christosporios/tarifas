// Where everybody in the parks of London is at a time: nothing but sums, for walks.js.
import { rnd } from '../../../tools/grid.mjs';
import { WALKS } from './walks-map.js';

const { atan2, cos, floor, hypot, max, min, sin } = Math;
const EACH = [75, 30]; // metres of a path for each person, in a park like any other and in one that many visit
export const RUNS = 0.1; // how many of them run

/** How many are out at an hour of the day, from 0 to 1. */
export const out = (hour) => (hour < 6 || hour >= 23 ? 0.06 : hour < 8 ? 0.35 : hour < 17.5 ? 1 : hour < 20 ? 0.5 : 0.2);

/** Walks with their lengths, and squares of the map to find them by. */
export class Paths {
  constructor(list = WALKS) {
    this.squares = new Map();
    this.all = list.map(([busy, ...v], n) => {
      const cum = [0];
      for (let k = 2; k < v.length; k += 2) cum.push(cum.at(-1) + hypot(v[k] - v[k - 2], v[k + 1] - v[k - 1]) / 10);
      const w = { n, v, cum, len: cum.at(-1), many: max(1, Math.round(cum.at(-1) / EACH[busy])) };
      for (let s = 0; s <= w.len; s += 50) { const [x, z] = this.at(w, s), k = `${floor(x / 200)}_${floor(z / 200)}`; (this.squares.get(k) ?? this.squares.set(k, new Set()).get(k)).add(w); }
      return w;
    });
  }
  /** The place s metres along a walk, and which way it runs there. */
  at({ v, cum }, s) {
    let k = 1;
    while (k < cum.length - 1 && cum[k] < s) k++;
    const t = min(1, max(0, (s - cum[k - 1]) / (cum[k] - cum[k - 1] || 1))), a = (k - 1) * 2, dx = v[a + 2] - v[a], dz = v[a + 3] - v[a + 1];
    return [(v[a] + dx * t) / 10, (v[a + 1] + dz * t) / 10, atan2(dz, dx)];
  }
  /** Those that come near a place. */
  near(x, z) {
    const found = new Set();
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const w of this.squares.get(`${floor(x / 200) + i}_${floor(z / 200) + j}`) ?? []) found.add(w);
    return found;
  }
  /** Where number k of a walk is at a time: up and down it, each at their own pace and on their own side. Returns [x, z, heading]. */
  who(w, k, t) {
    const r = (q) => rnd(w.n, k, q), runs = r(961) < RUNS, v = runs ? 2.6 + 0.6 * r(962) : 1.05 + 0.4 * r(962), both = 2 * w.len, s = (((v * t + r(963) * both) % both) + both) % both, back = s > w.len, [x, z, h] = this.at(w, back ? both - s : s), way = back ? h + Math.PI : h, side = 0.35 + 0.5 * r(964);
    return [x - sin(way) * side, z + cos(way) * side, way, runs];
  }
}
