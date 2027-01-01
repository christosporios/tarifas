// Lets the fast roads climb evenly. Their bridges go up five metres and come down again within the length that a street in town has for it, on ground that knows a point every 25 m and nothing of cuttings and banks: the
// ring road of Thessaloniki went up and down at 10 to 20 % at every junction, where a real one stays below six or seven. A real one has banks towards its bridges, and the street under them lies in a dip. So this moves the ground
// under and beside those roads until they do too. How high a street is above the ground stays as it is, and with it the room under every bridge; the bridges and cuttings themselves are built again for the new ground.
//   CITY_ID=thessaloniki node tools/even.mjs [--dry: only says what it would do]     on the map as it is, last of all that moves the ground (ground, gentle, tunnels, camber); then more, dividers, fuel, greens and pieces
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as G from './geo.mjs';
import { PLACE } from './cities/index.mjs';
import { ease, putGround, still, theGround, under } from './camber.mjs';
import { gentle, under as halves } from './gentle.mjs';
import { patcher, piecesOf, write } from './patch.mjs';
import { inPublic } from './whole.mjs';
import { bores } from './tunnels.mjs';
import { liftAt } from '../src/game/decks.js';

const STEP = 10, LONG = 3; // metres between two places looked at, and how many of those are between the three that say how quickly a road bends up or down
const MOST = [0.05, 0.065], BEND = [0.018, 0.03]; // how steep a fast road and its slip roads may be, and by how much that may change over STEP * LONG metres
const LEAN = 0.035, NEAR = 160; // how much streets may lean, and how far from a fast road they are looked after
const WORTH = { climb: 6, bend: 3, lean: 1, hold: 0.7, let: 0.0004 };
const ROUNDS = 8, TURNS = 150, C = G.CELL;

export const isFast = (e) => e.cls === 0;
/** Those that shall climb evenly: PLACE.evened names others with bridges as steep as in a town. */
const climbs = (nav) => (e) => isFast(e) || !!PLACE.evened?.test(nav.names[e.name]?.[0] || '');
/** Metres above the sea of a street, so far along. */
export const heightOf = (nav, H) => (e, s) => { const [x, z] = nav.at(e, s); return H(x, z) + liftAt(e, s); };
/** How steep the fast roads are: the share of them above 7 % and above 10 %, and the most. */
export function steepness(nav, H, which = isFast) {
  const y = heightOf(nav, H);
  let n = 0, over = 0, lots = 0, most = 0;
  for (const e of nav.edges) if (which(e)) for (let s = 0; s + STEP <= e.len; s += STEP) { const v = Math.abs(y(e, s + STEP) - y(e, s)) / STEP; n++, (over += v > 0.07), (lots += v > 0.1), (most = Math.max(most, v)); }
  return { over: over / n, lots: lots / n, most };
}

/** Moves the points of h that are not `stays`. */
export function even(h, nav, { sheet, stays }) {
  const rows = [], fast = nav.edges.filter(climbs(nav)), of = new Set(fast), near = new Set();
  const corner = (x, z, by, to) => { // adds `by` times the height there to a row
    const t = under(x, z, sheet);
    if (!t) return false;
    const [a, b, c, way] = t, [i, j] = [(x - sheet.x0) / C, (z - sheet.z0) / C], p = way > 0 ? i - Math.floor(i) : 1 - (i - Math.floor(i)), q = way > 0 ? j - Math.floor(j) : 1 - (j - Math.floor(j));
    for (const [k, w] of [[a, 1 - p - q], [b, p], [c, q]]) to.set(k, (to.get(k) || 0) + w * by);
    return true;
  };
  const row = (spots, may, worth, add = 0) => { const to = new Map(); if (spots.every(([x, z, by]) => corner(x, z, by, to)) && ![...to.keys()].every(stays)) rows.push({ k: [...to.keys()], w: [...to.values()], may, worth, add }); };
  /** Where a road is so many metres from the start of e, on into the next one that goes the same way. */
  const on = (e, s) => {
    for (let turn = 0; turn < 6 && (s < 0 || s > e.len); turn++) {
      const end = s > e.len, node = end ? e.b : e.a, [, , dx, dz] = nav.at(e, end ? e.len : 0), more = end ? s - e.len : -s;
      let best = null, straight = 0.9;
      for (const o of nav.nodes[node].all) {
        if (o === e || !of.has(o) || (end ? o.a : o.b) !== node) continue;
        const [, , ox, oz] = nav.at(o, end ? 0 : o.len), v = ox * dx + oz * dz + (o.name === e.name ? 0.05 : 0);
        if (v > straight) (straight = v), (best = o);
      }
      if (!best) return null;
      (e = best), (s = end ? more : best.len - more);
    }
    return s < 0 || s > e.len ? null : [e, s];
  };
  for (const e of fast) {
    const slip = +!(e.name >= 0 && nav.names[e.name]?.[0]), n = Math.max(1, Math.round(e.len / STEP)), worth = (e.len / n / STEP) * (slip ? 0.5 : 1);
    for (let k = 0; k < n; k++) {
      const s = ((k + 0.5) / n) * e.len, at = [-1, 0, 1].map((m) => on(e, s + m * STEP * LONG)), side = [on(e, s - STEP / 2), on(e, s + STEP / 2)];
      const spots = (list, by) => list.map(([o, d], m) => [...nav.at(o, d).slice(0, 2), by[m]]), up = (list, by) => list.reduce((sum, [o, d], m) => sum + liftAt(o, d) * by[m], 0);
      if (side.every(Boolean)) { const by = [-1 / STEP, 1 / STEP]; row(spots(side, by), MOST[slip], WORTH.climb * worth, up(side, by)); }
      if (at.every(Boolean)) { const L = STEP * LONG, by = [1 / L, -2 / L, 1 / L]; row(spots(at, by), BEND[slip], WORTH.bend * worth, up(at, by)); }
      const [x, z] = nav.at(e, s);
      for (const { e: o } of nav.hash.query(x - NEAR, z - NEAR, x + NEAR, z + NEAR)) if (o.cls < 6) near.add(o);
    }
  }
  for (const e of near) {
    const n = Math.max(1, Math.round(e.len / STEP)), worth = e.len / n / STEP;
    for (let k = 0; k < n; k++) {
      const s = ((k + 0.5) / n) * e.len, [x, z, dx, dz] = nav.at(e, s), w = Math.min(e.hw, 6);
      row([[x + dz * w, z - dx * w, 0.5 / w], [x - dz * w, z + dx * w, -0.5 / w]], LEAN, WORTH.lean * worth);
      if (!of.has(e)) row([[x + dx * 5, z + dz * 5, 0.1], [x - dx * 5, z - dz * 5, -0.1]], 0, WORTH.hold * worth); // and climbs as it did
    }
  }
  const spot = new Map();
  for (const r of rows) r.k = r.k.map((k) => { if (!spot.has(k)) spot.set(k, spot.size); return spot.get(k); });
  const at = [...spot.keys()], N = at.length, was = Float64Array.from(at, (k) => h[k]), free = at.map((k) => !stays(k)), d = new Float64Array(N), dot = (a, b) => { let s = 0; for (let k = 0; k < N; k++) s += a[k] * b[k]; return s; };
  const slope = (v, r) => { let s = 0; for (let q = 0; q < r.k.length; q++) s += r.w[q] * v[r.k[q]]; return s; }, add = (out, r, v) => { for (let q = 0; q < r.k.length; q++) out[r.k[q]] += r.w[q] * v; }, all = (f) => Float64Array.from(at, (_, k) => (free[k] ? f(k) : 0));
  const times = (v) => { const out = new Float64Array(N); for (const r of rows) if (r.on) add(out, r, r.on * slope(v, r)); return all((k) => out[k] + WORTH.let * v[k]); };
  for (let round = 0; round < ROUNDS; round++) {
    const want = new Float64Array(N), own = new Float64Array(N).fill(WORTH.let), now = was.map((v, k) => v + d[k]);
    for (const r of rows) {
      const s = slope(now, r) + r.add, most = r.may * 0.85;
      r.on = !r.may || Math.abs(s) > most ? r.worth : 0;
      if (r.may && r.on) add(want, r, r.on * (Math.sign(s) * most - r.add - slope(was, r)));
      if (r.on) r.k.forEach((k, q) => { own[k] += r.on * r.w[q] ** 2; });
    }
    const first = times(d), left = all((k) => want[k] - first[k]);
    let z = all((k) => left[k] / own[k]), p = z, rz = dot(left, z);
    for (let turn = 0, end = rz * 1e-6; turn < TURNS && rz > end; turn++) {
      const q = times(p), a = rz / dot(p, q);
      for (let k = 0; k < N; k++) (d[k] += a * p[k]), (left[k] -= a * q[k]);
      z = all((k) => left[k] / own[k]);
      const next = dot(left, z), b = next / rz, before = p;
      p = all((k) => z[k] + b * before[k]), (rz = next);
    }
  }
  at.forEach((k, i) => { if (free[i]) h[k] = Math.round((was[i] + d[i]) * 10) / 10; });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = theGround(), { nav, sheet, base } = all, { fixed } = await still(all), solid = base.slice(), stays = (k) => fixed[k] === 1, streets = nav.edges.map((e) => [e.pts, e.hw]), dry = process.argv.includes('--dry');
  even(solid, nav, { sheet, stays });
  gentle(solid, streets, { sheet, still: stays, rounds: 300 });
  ease(solid, base, halves(streets, sheet), sheet.nx);
  const H = G.makeHeight(solid, sheet), old = G.makeHeight(base, sheet), says = ({ over, lots, most }) => `${(over * 100).toFixed(1)} % steeper than 7 %, ${(lots * 100).toFixed(1)} % steeper than 10 %, the most is ${(most * 100).toFixed(0)} %`;
  console.log('fast roads\n  before:', says(steepness(nav, old, climbs(nav))), '\n  after: ', says(steepness(nav, H, climbs(nav))));
  const moved = nav.edges.filter((e) => { if (e.up) for (let s = 0; s <= e.len; s += 5) { const [x, z] = nav.at(e, s); if (Math.abs(H(x, z) - old(x, z)) > 0.04) return true; } return false; }), again = new Set(moved.map((e) => e.i));
  putGround(all, solid, dry);
  console.log(moved.length, 'bridges and cuttings stand on ground that moved');
  if (!dry) {
    for (const { all: through } of bores(nav)) for (const { e } of through) e.roof = e.bore = true; // or a tunnel through a hill comes back with holes in its roof: the map does not say which streets are one
    const patch = patcher(nav, H, (e) => again.has(e.i));
    let pieces = 0;
    for (const name of piecesOf(nav, moved)) {
      const file = all.sheets.map((s) => inPublic(`${s.name}/c/${name}.bin`)).find((f) => fs.existsSync(f)), r = file && patch(name, file);
      if (r) write(file, r.c), pieces++;
    }
    console.log('built again in', pieces, 'pieces');
  }
}
