// The noise barrier between a street and the railway beside it, which OpenStreetMap does not have.  CITY_ID=larissa node tools/railside.mjs        writes src/cities/<id>/railside-map.js, as LINES in yards-map.js
// PLACE.railside names the streets, and PLACE.guarded those with a guard rail along the carriageway: { names, east, west: [from which z, to which] on either side }.
// It stands behind the pavement on the side of the tracks, with a gap where another street, a house or a track is in its way. Again when those streets change, then halfup, stands and poles.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PLACE } from './cities/index.mjs';
import { Hash } from './geo.mjs';
import { far, Town, whole } from './halfup.mjs';
import { houses } from './lonely.mjs';
import { inCity, inPublic } from './whole.mjs';
import { liftAt } from '../src/game/decks.js';

const STEP = 4, REACH = 40; // metres from one point to the next, and how far from the street its railway may be
const BACK = 0.3, TRACK = 2.6; // metres behind the pavement, and from the middle of a track
const GUARD = 0.45; // metres from the kerb to a guard rail
const SHORT = 10; // metres: a shorter piece is none
export const SEED = 9001, RAIL = 9002; // see LOOKS in the city's ground.js

/** Guard rails: with gaps where a street comes in, where a house is in the way, and on a bridge, which has walls. */
function guards(nav, walls) {
  const out = [];
  for (const { names, east = [], west = [] } of PLACE.guarded || []) for (const e of nav.edges) {
    if (!e || e.one || !names.test(nav.names[e.name]?.[0] || '')) continue;
    const n = Math.max(1, Math.round(e.len / STEP));
    for (const side of [1, -1]) {
      let run = [];
      for (let k = 0; k <= n; k++) {
        const s = (k / n) * e.len, [mx, mz, dx, dz] = nav.at(e, s), o = side * (e.hw + GUARD), x = mx - dz * o, z = mz + dx * o;
        const free = (x > mx ? east : west).some(([a, b]) => z > a && z < b) && Math.abs(liftAt(e, s)) < 0.25 && near(walls, x, z, 1) >= 1 && ![...nav.hash.query(x - 12, z - 12, x + 12, z + 12)].some(({ e: f, k: i }) => f.name !== e.name && far(x, z, f.pts[i - 1], f.pts[i]) < f.hw + 1.5);
        if (free) run.push([x, z]);
        if ((!free || k === n) && run.length) out.push(run), (run = []);
      }
    }
  }
  return joined(out);
}
const near = (h, x, z, r) => [...h.query(x - r, z - r, x + r, z + r)].reduce((d, [a, b]) => Math.min(d, far(x, z, a, b)), r);
/** The next block goes on where this one ends. */
function joined(out) {
  for (let k = 0; k < out.length; k++) for (let m = 0; m < out.length; m++) if (k !== m && out[k].length && out[m].length && Math.hypot(out[k].at(-1)[0] - out[m][0][0], out[k].at(-1)[1] - out[m][0][1]) < 3) out[k].push(...out[m].splice(0)), (m = -1);
  return out;
}
export function lines(nav, town) {
  const rail = new Hash(20), walls = houses(town), out = [];
  for (const t of JSON.parse(fs.readFileSync(inPublic('map/rail.json'), 'utf8')).tracks) {
    let [x, z] = [t[0] / 10, t[1] / 10];
    for (let k = 2; k < t.length; k += 2) { const a = [x, z]; (x += t[k] / 10), (z += t[k + 1] / 10); rail.insert(Math.min(a[0], x), Math.min(a[1], z), Math.max(a[0], x), Math.max(a[1], z), [a, [x, z]]); }
  }
  for (const e of nav.edges) {
    if (!e || e.up || !PLACE.railside?.test(nav.names[e.name]?.[0] || '')) continue;
    const at = (s, o) => { const [x, z, dx, dz] = nav.at(e, s); return [x - dz * o, z + dx * o]; }, n = Math.max(1, Math.round(e.len / STEP)), off = e.hw + e.walk + BACK;
    const [r, l] = [1, -1].map((v) => near(rail, ...at(e.len / 2, v * off), REACH));
    if (Math.min(r, l) >= REACH) continue;
    let run = [];
    for (let k = 0; k <= n; k++) {
      const [x, z] = at((k / n) * e.len, (r < l ? 1 : -1) * off);
      const free = near(rail, x, z, TRACK) >= TRACK && near(walls, x, z, 1) >= 1 && ![...nav.hash.query(x - 12, z - 12, x + 12, z + 12)].some(({ e: o, k: i }) => o !== e && far(x, z, o.pts[i - 1], o.pts[i]) < o.hw + 0.4);
      if (free) run.push([x, z]);
      if ((!free || k === n) && run.length) out.push(run), (run = []);
    }
  }
  joined(out);
  const long = (r) => r.reduce((s, p, k) => (k ? s + Math.hypot(p[0] - r[k - 1][0], p[1] - r[k - 1][1]) : 0), 0);
  const rows = (all, seed) => all.filter((r) => long(r) > SHORT).map((r) => { const q = r.map((p) => p.map((v) => Math.round(v * 10))); return [1, seed, ...q.flatMap((p, k) => (k ? [p[0] - q[k - 1][0], p[1] - q[k - 1][1]] : p))]; });
  return [...rows(out, SEED), ...rows(guards(nav, walls), RAIL)];
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = lines(whole(), new Town());
  fs.writeFileSync(inCity('railside-map.js'), `// Made by tools/railside.mjs: do not change it by hand. The noise barriers along the railway and the guard rails of roads, as LINES in yards-map.js.\nexport const RAILSIDE = ${JSON.stringify(all)};\n`);
  console.log(all.length, 'pieces', all.map((l) => l.slice(4).reduce((s, v, k, a) => (k % 2 ? s : s + Math.hypot(v, a[k + 1]) / 10), 0)).map(Math.round).join(' '), 'metres');
}
