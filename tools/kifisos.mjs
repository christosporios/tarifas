// The motorway on both sides of the Kifisos in Ρέντης and Μοσχάτο, and its viaduct beside ΣΚΑΪ, from photographs of somebody who lives there. The map has lanes, pavements with trees beside them, and nothing else.
// This works out, for the map as it is, where its guard rails run, what lies between its lanes and the river, what its green boards say and where there are posts with glass between them:  node --import tsx tools/kifisos.mjs
// Writes src/cities/athens/kifisos-map.js, which kifisos.js beside it lays and builds. The rails go with those of the avenues (tools/dividers.mjs): run that as well.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY } from '#here';
import { liftAt, onStreet } from '../src/game/decks.js';
import { RIVERS, spot } from '../src/cities/athens/rivers.js';
import { DECK_WALL } from './decks.mjs';
import { everything, forks, gantries, noses } from './delta-signs.mjs';
import { inCity } from './whole.mjs';

const { abs, hypot, max, min, round } = Math;
const PIRAEUS = ['ΠΕΙΡΑΙΑΣ', 'PEIRAIAS'], GLYFADA = ['ΓΛΥΦΑΔΑ', 'GLYFADA'], SEF = ['Σ.Ε.Φ.', 'S.E.F.'], LAMIA = ['ΛΑΜΙΑ', 'LAMIA'], KORINTHOS = ['ΚΟΡΙΝΘΟΣ', 'KORINTHOS'], NIKEA = ['ΝΙΚΑΙΑ', 'NIKAIA'], RENTIS = ['ΡΕΝΤΗΣ', 'RENTIS'], TAVROS = ['ΤΑΥΡΟΣ', 'TAVROS'], MOSCHATO = ['ΜΟΣΧΑΤΟ', 'MOSCHATO'], MARKET = ['ΛΑΧΑΝΑΓΟΡΑ', 'MARKET'];
/** As FORKS in delta-signs.mjs. Where each exit goes to: destination=* of OpenStreetMap, and the board before ΣΚΑΪ as on a photograph. */
export const FORKS = [
  { at: [-5276, 390], left: [PIRAEUS, GLYFADA], right: [NIKEA, TAVROS], boards: [45] },
  { at: [-4988, 1047], left: [PIRAEUS, GLYFADA], right: [RENTIS], boards: [230, 14] },
  { at: [-5216, 1754], left: [PIRAEUS, GLYFADA], right: [MOSCHATO, MARKET], boards: [200, 12] },
  { at: [-5488, 3358], left: [GLYFADA, SEF], right: [PIRAEUS], boards: [170, 16] },
  { at: [-5234, 1932], left: [LAMIA, KORINTHOS], right: [MOSCHATO, MARKET], boards: [12] },
  { at: [-4947, 995], left: [LAMIA, KORINTHOS], right: [NIKEA, TAVROS], boards: [180, 12] },
];
const NAME = /^Αθήνα - Θεσσαλονίκη/, FROM = 640, TO = 3120; // the motorway, and between which z
const STEP = 3, RAIL = 0.4, FREE = 0.45, SHORT = 15, OFF = 0.08, WINDOW = 3; // metres: from one place that we look at to the next, from the lanes to a rail, from it to any other lanes, the shortest one, and how far a straight piece may be off the line. WINDOW: steps over which it goes round a lane that begins
const ROOM = [0.5, 9], HIGH = 1.5; // metres: how wide the ground between the motorway and the street beside it is, and from which height on there is glass
/** Along which streets of the viaduct, in the order in which one drives: a place on each. */
const GLASS = [[[-5488, 3330], [-5493, 3400]], [[-5478, 3438], [-5477, 3322]]];
const dm = (v) => round(v * 10);

const main = (nav) => nav.edges.filter((e) => e && e.one && e.cls === 0 && NAME.test(nav.names[e.name]?.[0] || '') && nav.at(e, e.len / 2)[1] > FROM - 200 && nav.at(e, e.len / 2)[1] < TO + 200);
/** Whether any lanes but those of e, and those that it comes from and goes on in, are less than m metres away on this level. */
function taken(nav, e, x, z, up, m) {
  for (const { e: o } of nav.hash.query(x - 14, z - 14, x + 14, z + 14)) {
    if (o === e || o.cls > 6) continue;
    const [d, s] = onStreet(o, x, z);
    if (d < o.hw + m && abs(liftAt(o, s) - up) < 2.5) return true;
  }
  return false;
}
/** Every stretch of the motorway: its places, one every STEP metres, [street, metres along it]. */
function ways(nav) {
  const all = new Set(main(nav)), out = [];
  for (const e of all) {
    if ([...all].some((o) => o.b === e.a)) continue;
    const way = [];
    for (let n = e; n && all.has(n); n = [...all].find((o) => o.a === n.b)) { all.delete(n); for (let s = STEP / 2; s < n.len; s += STEP) way.push([n, s]); }
    out.push(way);
  }
  return out;
}
/** Only the points that a line needs. */
function thin(run) {
  const keep = new Set([0, run.length - 1]), cut = (a, b) => {
    const [ax, az, ay] = run[a], [bx, bz, by] = run[b], l = hypot(bx - ax, bz - az) || 1;
    let worst = 1, at = 0;
    for (let k = a + 1; k < b; k++) { const off = max(abs((run[k][0] - ax) * (bz - az) - (run[k][1] - az) * (bx - ax)) / l / OFF, abs(run[k][2] - ay - ((by - ay) * (k - a)) / (b - a)) / 0.05); if (off > worst) (worst = off), (at = k); }
    if (at) keep.add(at), cut(a, at), cut(at, b);
  };
  cut(0, run.length - 1);
  return [...keep].sort((a, b) => a - b).map((k) => run[k]);
}
/** A rail along both edges of each side, open where a street comes in or leaves: runs as in dividers.mjs. On the viaduct there are walls. */
export function rails(nav) {
  if (CITY.id !== 'athens') return [];
  const out = [];
  for (const way of ways(nav)) for (const side of [-1, 1]) {
    const far = way.map((_, k) => max(...way.slice(max(0, k - WINDOW), k + WINDOW + 1).map(([e]) => e.hw))), o = way.map((_, k) => { const l = far.slice(max(0, k - WINDOW), k + WINDOW + 1); return l.reduce((a, b) => a + b) / l.length + RAIL; });
    let run = [];
    const finish = () => { if (run.length * STEP > SHORT) out.push({ kind: 0, pts: thin(run) }); run = []; };
    way.forEach(([e, s], k) => {
      const [x, z, dx, dz] = nav.at(e, s), up = liftAt(e, s), p = [x - dz * side * o[k], z + dx * side * o[k], 0];
      if (z < FROM || z > TO || abs(up) > 0.15 || taken(nav, e, p[0], p[1], up, FREE)) finish(); else run.push(p);
    });
    finish();
  }
  return out;
}
/** Where the lanes on both sides of the Kifisos begin: [metres down the river, to the left of its middle, to the right], in dm. */
export function inner(nav) {
  const r = RIVERS.find((v) => v.name === 'Κηφισός'), all = main(nav), out = [];
  for (let s = 0; s <= r.long + 5; s += 10) {
    const edge = [-1, 1].map((side) => { for (let o = 6; o < 32; o += 0.1) { const [x, z] = spot(r, s, side * o); if (all.some((e) => { const [d, t] = onStreet(e, x, z); return d < e.hw && abs(liftAt(e, t)) < 2.5; })) return o; } return 0; });
    if (edge[0] && edge[1]) out.push([s, ...edge.map(dm)]);
  }
  return out;
}
/** The ground between the motorway and the street beside it, where nobody walks: [x, z] of the lanes here and of the lanes there, from one place to the next, in dm. */
export function verges(nav) {
  const out = [];
  for (const way of ways(nav)) for (const side of [-1, 1]) {
    let run = [];
    const finish = () => { if (run.length > 3) out.push(run.flat()); run = []; };
    for (const [e, s] of way.filter((_, k) => k % 2 === 0)) {
      const [x, z, dx, dz] = nav.at(e, s), at = (o) => [x - dz * side * o, z + dx * side * o];
      let o = e.hw + 0.1;
      while (o < e.hw + ROOM[1] && !taken(nav, e, ...at(o), 0, 0)) o += 0.1;
      const wide = o - e.hw;
      if (z < FROM || z > TO || abs(liftAt(e, s)) > 0.15 || wide < ROOM[0] || wide >= ROOM[1]) finish(); else run.push([...at(e.hw), ...at(o)].map(dm));
    }
    finish();
  }
  return out;
}
/** The posts with glass on the walls of the viaduct, on the side where the houses are: [x, z in dm, cm above the ground]. */
export function glass(nav) {
  return GLASS.map((places) => {
    const run = [];
    for (const [px, pz] of places) {
      const e = nav.edges.filter((o) => o && o.one && o.cls === 0).sort((a, b) => onStreet(a, px, pz)[0] - onStreet(b, px, pz)[0])[0];
      for (let s = 0; s <= e.len; s += 2) { const [x, z, dx, dz] = nav.at(e, s), up = liftAt(e, s), o = e.hw + DECK_WALL - 0.15, p = [x - dz * o, z + dx * o, up]; if (up > HIGH && !taken(nav, e, p[0], p[1], up, 0.1)) run.push(p); }
    }
    return thin(run).flatMap(([x, z, up]) => [dm(x), dm(z), round(up * 100)]);
  });
}
/** What kifisos-map.js says. */
export function write(nav) {
  const text = (rows) => `[\n${rows.map((r) => `  ${JSON.stringify(r)},\n`).join('')}]`, all = forks(nav, FORKS);
  return `// Written by tools/kifisos.mjs, which says what the numbers mean, and for the boards tools/delta-signs.mjs.\nexport const GANTRIES = ${text(gantries(nav, all))};\nexport const NOSES = ${text(noses(nav, all))};\nexport const INNER = ${JSON.stringify(inner(nav))};\nexport const VERGES = ${text(verges(nav))};\nexport const GLASS = ${text(glass(nav))};\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nav = everything(), r = rails(nav);
  writeFileSync(inCity('kifisos-map.js'), write(nav));
  console.log(r.length, 'rails,', round(r.reduce((s, { pts }) => s + pts.reduce((l, p, k) => l + (k ? hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0), 0), 0)), 'metres;', gantries(nav, forks(nav, FORKS)).length, 'boards,', verges(nav).length, 'verges,', glass(nav).map((g) => g.length / 3).join('+'), 'places with glass');
}
