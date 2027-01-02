// The streets of Athens that are stairs. On the map they are strips of paving that run up the hill like a ramp. This works out where each has room for its steps, from OpenStreetMap (data/raw/**/tile_*.json, the same raw files
// as the map), the pieces of the map and the lie of the ground; src/world/stairs.js builds them as a piece comes in, so nobody has to load the map again. Writes src/cities/<id>/stairs-map.js.
//   usage: node tools/stairs.mjs        half a minute. Again when streets, houses or the heights change
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY } from '#here';
import * as G from './geo.mjs';
import { PLACE } from './cities/index.mjs';
import { piece } from './greens.mjs';
import { ground, inCity, inPublic, says } from './whole.mjs';
import { LEAST, STEEP } from '../src/world/stairs.js';
import { taken } from '../src/world/works.js';

const { CHUNK, X0, Z0 } = G, RAW = fileURLToPath(new URL(`../data/raw/${CITY.files}`, import.meta.url)), hyp = Math.hypot;
const MOST = 2.6, SMALLEST = 0.9, AIR = 0.35, STEP = 0.5; // metres: half as wide as the widest and the narrowest, what stays free beside them, and how closely we look
const SEEN = 70; // metres from a street: further away nobody sees them
const WAIT = /^(yes|true|1|covered)$/;

const H = ground();
const files = [RAW, `${RAW}south/`, `${RAW}dytika/`, `${RAW}attica/`].filter((d) => fs.existsSync(d)).flatMap((d) => fs.readdirSync(d).filter((f) => /^tile_.*\.json$/.test(f)).map((f) => d + f)), ways = new Map();
if (!files.length) throw new Error(`no raw map in ${RAW}`);
for (const f of files) for (const { type, id, tags: t = {}, geometry: g } of JSON.parse(fs.readFileSync(f)).elements) {
  if (type !== 'way' || t.highway !== 'steps' || !g || t.conveying || t.indoor || t.level || WAIT.test(t.tunnel) || WAIT.test(t.bridge) || WAIT.test(t.covered) || +t.layer || /no|private/.test(t.access)) continue;
  ways.set(id, { t, line: g.map((p) => [G.toX(p.lon), G.toZ(p.lat)]) });
}

const streets = new Set(), square = (x, z, u = 0, v = 0) => `${Math.floor(x / 10) + u}_${Math.floor(z / 10) + v}`; // of ten metres, those with a street
/** Whether a street of its piece is so near that somebody sees it. */
const seen = (x, z) => { const n = Math.ceil(SEEN / 10); for (let u = -n; u <= n; u++) for (let v = -n; v <= n; v++) if (streets.has(square(x, z, u, v))) return true; return false; };
const cache = new Map(), at = (i, j) => { const k = `${i}_${j}`; if (!cache.has(k)) cache.set(k, open(i, j)); return cache.get(k); };
/** What is in a piece, in squares of five metres: the ways one drives and walks on, and the houses. */
function open(i, j) {
  const map = piece(i, j), N = 50;
  if (!map) return null;
  const by = (list, m) => { const g = Array.from({ length: N * N }, () => []), to = (v) => Math.max(0, Math.min(N - 1, Math.floor(v / 5))); for (const r of list) { const xs = r.map((p) => p[0] - map.ox), zs = r.map((p) => p[1] - map.oz); for (let z = to(Math.min(...zs) - m); z <= to(Math.max(...zs) + m); z++) for (let x = to(Math.min(...xs) - m); x <= to(Math.max(...xs) + m); x++) g[z * N + x].push(r); } return (x, z) => g[to(z - map.oz) * N + to(x - map.ox)]; };
  for (const t of map.tris('asphalt')) for (const p of t) streets.add(square(...p));
  return { road: by(map.tris('asphalt'), 0), walk: by(map.tris('walk'), 0), ped: by(map.tris('ped'), 0), house: by(map.house, 4) };
}
const here = (x, z) => at(Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)), on = (what, x, z) => here(x, z)?.[what](x, z).some((t) => G.pointInRing(x, z, t));
const off = (x, z, r) => r.reduce((d, a, k) => { const b = r[(k + 1) % r.length], vx = b[0] - a[0], vz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz || 1))); return Math.min(d, hyp(x - a[0] - vx * t, z - a[1] - vz * t)); }, 1e9);

const out = {}, count = { ways: ways.size, stairs: 0, metres: 0, steps: 0 };
for (const [, { t, line }] of ways) {
  // its points half a metre apart, without those on a street or its pavement
  const p = [];
  for (let k = 1; k < line.length; k++) { const [a, b] = [line[k - 1], line[k]], n = Math.max(1, Math.round(hyp(b[0] - a[0], b[1] - a[1]) / STEP)); for (let q = k > 1 ? 1 : 0; q <= n; q++) p.push([a[0] + ((b[0] - a[0]) * q) / n, a[1] + ((b[1] - a[1]) * q) / n, q === n || !q]); }
  const fits = ([x, z]) => here(x, z) && on('ped', x, z) && !on('road', x, z) && !on('walk', x, z) && !on('house', x, z) && !PLACE.tended?.(x, z) && !taken(x, z, 2);
  let runs = [[]];
  for (const q of p) fits(q) ? runs.at(-1).push(q) : runs.at(-1).length && runs.push([]);
  runs = runs.filter((r) => (r.length - 1) * STEP >= 2 && seen(...r[r.length >> 1]));
  for (const r of runs) {
    // as wide as there is room for between the houses
    const room = r.map(([x, z]) => Math.min(9, ...here(x, z).house(x, z).map((h) => off(x, z, h)))).sort((a, b) => a - b)[Math.floor(r.length * 0.1)] - AIR;
    const half = Math.min(MOST, room, parseFloat(t.width) / 2 || (t.name ? MOST : 1.7));
    if (half < SMALLEST) continue;
    const pts = r.filter((q, k) => !k || k === r.length - 1 || q[2]).map(([x, z]) => [x, z]), len = pts.reduce((s, q, k) => (k ? s + hyp(q[0] - pts[k - 1][0], q[1] - pts[k - 1][1]) : 0), 0), ys = pts.map((q) => H(...q)), climb = ys.reduce((s, y, k) => (k ? s + Math.abs(y - ys[k - 1]) : 0), 0);
    if (climb < LEAST || climb / len < STEEP) continue;
    if (ys.at(-1) < ys[0]) pts.reverse(); // from the foot to the top
    const m = pts[pts.length >> 1], i = Math.floor((m[0] - X0) / CHUNK), j = Math.floor((m[1] - Z0) / CHUNK), rail = /yes|right|left|both|center|centre/.test(t.handrail) || t.name ? 1 : 0;
    (out[`${i}_${j}`] ??= []).push([Math.round(half * 10), rail, ...pts.flatMap(([x, z]) => [Math.round((x - X0 - i * CHUNK) * 10), Math.round((z - Z0 - j * CHUNK) * 10)])]);
    count.stairs++, (count.metres += len), (count.steps += climb / 0.17);
  }
}
// Stairs of a part whose raw map isn't here stay as they were
if (files.some((f) => !f.startsWith(`${RAW}tile_`)) && !files.some((f) => f.startsWith(`${RAW}tile_`))) {
  const { STAIRS } = await says('stairs-map.js'), fresh = { ...out };
  for (const k in out) delete out[k];
  Object.assign(out, STAIRS);
  for (const k in fresh) if (!STAIRS[k]) out[k] = fresh[k];
}
const text = `// Written by tools/stairs.mjs. The stairs of each piece of the map: half their width, whether they have a handrail, and then their line from the foot to the top, all in tenths of a metre from the corner of the piece.\n// © OpenStreetMap contributors, ODbL\nexport const STAIRS = ${JSON.stringify(out)};\n`;
fs.writeFileSync(inCity('stairs-map.js'), text);
console.log(count, `${(text.length / 1024) | 0} KB`);
