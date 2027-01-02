// What a street has at its kerb and a motorway has not: bus stops, kiosks, benches, bins, scooters and cars left there. OpenStreetMap puts a few bus stops of the road beside Αττική Οδός on the motorway itself, and the map then furnished its
// edge like that of any street. Whatever stands at the edge of a motorway, and nearer to it than to any other street, goes. Lights and zebras stay: on a motorway they are only where a slip road ends at a street of the town.
// On the side roads (παράδρομοι) next to one hardly anybody parks: of the cars that the map left there as in a street with houses, one in FEW stays.
//   node tools/roadside.mjs        works on the map as it is (the sheets that SHEETS names), before pieces.mjs; may run as often as one likes. DRY=1: only says what and where
import fs from 'node:fs';
import { motorway } from '../src/game/motorways.js';
import { liftAt } from '../src/game/decks.js';
import { CHUNK, Hash, rnd, X0, Z0 } from './geo.mjs';
import { far, whole } from './halfup.mjs';
import { open, write } from './patch.mjs';
import { inPublic } from './whole.mjs';

const Q = 50, EDGE = 9, LIFTED = 1.5, SIDE = 45, ALONG = 0.9, LONG = 1500, FEW = 7, SHEETS = (process.env.SHEETS || 'map,south,dytika,attica').split(','), DRY = !!process.env.DRY; // metres from the edge of the road that are still its side; of a bridge, whose underside is another place; from the edge of a motorway to that of its side road, and how parallel the two are (a cosine); of a motorway with a name, for a few short streets of the centre are as fast and as bare on the map. One without a name is one only outside the centre
const STUFF = ['scooter', 'bin', 'flower tub', 'cabinet', , 'bench', 'bollard', 'post box', 'park lamp'], LEAVES = new Set([3]); // the cabinets of the telephone may stand there
const nav = whole(), long = new Map(), hash = new Hash(25), sum = {}, where = {};
for (const e of nav.edges) if (e?.main && motorway(nav, e)) long.set(e.name, (long.get(e.name) || 0) + e.len);
const first = nav.edges.length - JSON.parse(fs.readFileSync(inPublic('attica/graph.json'), 'utf8')).edges.length; // the streets round Athens come last
const fast = (e) => motorway(nav, e) && (nav.names[e.name]?.[0] ? long.get(e.name) > LONG : e.i >= first);
for (const e of nav.edges) if (e?.main) for (let k = 1, s = 0; k < e.pts.length; k++) {
  const [a, b] = [e.pts[k - 1], e.pts[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (Math.abs(liftAt(e, s + l / 2)) < LIFTED) hash.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), { e, a, b, u: [(b[0] - a[0]) / (l || 1), (b[1] - a[1]) / (l || 1)], fast: fast(e) });
  s += l;
}
/** Is that the side of a motorway? */
function beside(x, z, reach = EDGE) {
  let own = Infinity, other = Infinity;
  for (const { e, a, b, fast } of hash.query(x - 40, z - 40, x + 40, z + 40)) { const d = far(x, z, a, b) - e.hw; if (fast) own = Math.min(own, d); else other = Math.min(other, d); }
  return own < reach && own < other;
}
/** Or that of the road that runs along one? */
function aside(x, z) {
  let by = null, best = 8;
  const all = [...hash.query(x - SIDE - 20, z - SIDE - 20, x + SIDE + 20, z + SIDE + 20)];
  for (const q of all) { const d = far(x, z, q.a, q.b) - q.e.hw; if (d < best) (best = d), (by = q); }
  return !!by && !by.fast && all.some((q) => q.fast && Math.abs(q.u[0] * by.u[0] + q.u[1] * by.u[1]) > ALONG && far(x, z, q.a, q.b) - q.e.hw < SIDE);
}
const goes = (what, x, z) => { sum[what] = (sum[what] || 0) + 1, (where[what] ??= []).push(`${Math.round(x)},${Math.round(z)}`); return false; };

for (const sheet of SHEETS) {
  const file = inPublic(`${sheet}/stops.json`), stops = JSON.parse(fs.readFileSync(file, 'utf8'));
  const left = stops.filter(([i, , , x, z]) => !((nav.edges[i] && fast(nav.edges[i])) || beside(x / 10, z / 10)) || goes(`${sheet} stop called at`, x / 10, z / 10));
  if (!DRY && left.length < stops.length) fs.writeFileSync(file, JSON.stringify(left));
  const dir = inPublic(`${sheet}/c`);
  for (const f of fs.readdirSync(dir)) {
    const [i, j] = f.split('.')[0].split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    if (![...hash.query(ox, oz, ox + CHUNK, oz + CHUNK)].some((q) => q.fast)) continue;
    const c = open(`${dir}/${f}`), at = (x, z) => [ox + x / Q, oz + z / Q];
    let n = 0;
    const list = (a, what) => a?.filter(([x, z]) => !beside(...at(x, z)) || (n++, goes(`${sheet} ${what}`, ...at(x, z))));
    const rows = (a, w, what, is = beside) => { if (!a) return a; const out = []; for (let k = 0; k < a.length; k += w) { const p = at(a[k], a[k + 1]), kind = what(a, k); kind && is(...p) ? (n++, goes(`${sheet} ${kind}`, ...p)) : out.push(...a.slice(k, k + w)); } return a.constructor.from(out); };
    (c.halts = list(c.halts, 'bus stop')), (c.kiosks = list(c.kiosks, 'kiosk'));
    c.s.stuff = rows(c.s.stuff, 4, (a, k) => !LEAVES.has(a[k + 3]) && STUFF[a[k + 3]]), (c.s.cars = rows(c.s.cars, 4, () => 'parked car'));
    c.s.cars = rows(c.s.cars, 4, (a, k) => 'car in a side road', (x, z) => rnd(Math.round(x * 10), Math.round(z * 10), 71) > 1 / FEW && aside(x, z));
    if (n && !DRY) write(`${dir}/${f}`, c);
  }
}
for (const k of Object.keys(sum).sort()) console.log(k, sum[k], where[k].slice(0, 6).join(' '));

// The shelters with a poster have numbers without gaps (SOUTHERN in src/world/posters.js): where some went, those with the highest numbers of the newest sheet take theirs
if (!DRY && SHEETS.includes('attica')) {
  const FIRST = 4000, taken = new Set(), own = [];
  for (const sheet of ['map', 'south', 'dytika', 'attica']) for (const f of fs.readdirSync(inPublic(`${sheet}/c`))) for (const [k, h] of (open(inPublic(`${sheet}/c/${f}`)).halts || []).entries()) if (h[3] >= FIRST) {
    taken.add(h[3]);
    if (sheet === 'attica') own.push([h[3], f, k]);
  }
  const gaps = [], moved = new Map();
  for (let n = FIRST; n < FIRST + taken.size; n++) if (!taken.has(n)) gaps.push(n);
  for (const [n, f, k] of own.sort((a, b) => b[0] - a[0]).slice(0, gaps.length)) n >= FIRST + taken.size && (moved.get(f) || moved.set(f, []).get(f)).push([k, gaps.shift()]);
  if (gaps.length) throw new Error(`${gaps.length} numbers of shelters are free, and no shelter of the newest sheet can take them`);
  for (const [f, l] of moved) { const file = inPublic(`attica/c/${f}`), c = open(file); for (const [k, n] of l) c.halts[k][3] = n; write(file, c); }
  console.log(`${taken.size} shelters from ${FIRST} on, for SOUTHERN in src/world/posters.js`);
}
