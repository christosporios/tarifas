// The roads inside the two great campuses of Athens, Πολυτεχνειούπολη (ΕΜΠ) and Πανεπιστημιούπολη (ΕΚΠΑ, with its western part in Ιλίσια). OpenStreetMap calls them `service`, as it does the way to a garage, so the map had lanes of
// 4.4 metres there that no GPS, no traffic and no passenger knew. This makes streets of them: as wide as they are in photographs, one-way where they are, 30 km/h, and joined to the streets outside at the gates that open for cars.
// It works on the map as it is, and does nothing where it has been before.  node tools/campus.mjs
//   graph.json               class, width, speed, the pavements, and that hardly anybody drives there and nobody parks (QUIET and BARE in src/game/nav.js)
//   c/*.bin                  asphalt, pavement and kerb, the double line in the middle of the ring roads, their lamps, and nothing left standing on the road
// Run it after tools/build-map.mjs and tools/levels.mjs, and after it what the README names for a change of streets, from `dividers` on.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY } from '#here';
import { CHUNK, Hash, STEPS, STRIDE, X0, Z0 } from './geo.mjs';
import { open, Town, whole, write } from './halfup.mjs';
import { course, lay } from './widen.mjs';
import { inPublic } from './whole.mjs';

const Q = 50, SPEED = 30, QUIET = 20000, BARE = 40000;
const LAMPS = 32, POST = 0.45; // metres from one lamp to the next, and from the kerb to its post
const SCRAP = 9; // m² of kerb between two roads that nobody would have built
const PASSED = 1.2; // metres beside a road in which a parked car would still stand in it
const { floor, hypot, max, min, round } = Math;

/** The kinds of road: class, half as wide as it is, pavement on the right and on the left, and whether two lines run down its middle and lamps stand along it. */
const RING = { cls: 4, hw: 3.7, walks: [1.7, 1.7], lined: true, lit: true };
const HALF = { cls: 4, hw: 3, walks: [1.7, 0], lit: true }; // one direction of a road with an island in the middle
const CLOSE = { ...HALF, hw: 2.6 }; // where the two directions run so near each other on the map that nothing would be left of the island
const ROAD = { cls: 4, hw: 3, walks: [1.4, 1.4], lit: true };
const LANE = { cls: 5, hw: 2.75, walks: [1.2, 0] };
const GATE = { cls: 4, hw: 3, walks: [0, 0] };

/** The numbers of the streets in graph.json, one after another from the first to the second. What OpenStreetMap has besides them are car parks, ways to a single door, and those behind a gate that is locked for cars. */
const NTUA = [
  [RING, [36144, 36150], [36115, 36122], [36813, 36814], [36635, 36636], [35520, 35523], [35688, 35689], [36756], [35530], [35501, 35504], [36599, 36602], [36694, 36696], [35505, 35515], [36693], [35721, 35722]],
  [{ ...HALF, hw: 2.9 }, [36597, 36598], [36679, 36680], [36750, 36753], [36736]],
  [{ ...HALF, hw: 2.8 }, [36630, 36632], [36637, 36640]],
  [CLOSE, [36606, 36615], [35524, 35529], [35705, 35706], [35703, 35704], [36831, 36835], [36908, 36909], [36903, 36904], [36681], [36758], [36692], [36759, 36760], [36697, 36698], [36701, 36703]],
  // the links between the gate Κοκκινοπούλου and the far side of the avenue
  [GATE, [36910], [36952, 36953], [36907], [36936]],
  [ROAD, [36633, 36634], [36644, 36650], [35903], [36594, 36596]],
  [LANE, [36651], [36625], [36622, 36623], [35540, 35544]],
  [GATE, [36590, 36593], [36603, 36604]],
];
/** Round the student residences the road is as it should be, with cars at both kerbs. It was only shut. */
const OPENED = [[36815, 36825]];
const UOA = [
  [RING, [34979, 34980], [35681, 35684], [35122], [35100, 35102], [35085, 35089], [35073, 35074], [35090, 35094]],
  [HALF, [35182, 35187], [34982], [34896], [34962], [35622, 35625], [35685], [35594, 35596], [35619], [35621], [35108, 35109], [34997, 34999]],
  [{ ...HALF, hw: 2.8 }, [35188], [35009], [34981], [35017]],
  [CLOSE, [35103, 35107], [35075]],
  [ROAD, [34983, 34984], [35119], [35113, 35118], [27248, 27252], [34869], [34842]],
  [LANE, [35076], [27204, 27206], [27271, 27272], [27169, 27171]],
];
/** Κωνσταντίνου Παπαρρηγόπουλου runs under the way on foot from Καισαριανή for sixty metres, and the map leaves out such tunnels, so nobody got from the roundabout to the north of the campus. Here the ground is level and it stays on top of it, and Αντωνίου Παπαδάκη, which ends
    above it, joins it. No street may be added, or all those of the south would get other numbers: three ways round the rows of a car park, which is as easily crossed without them, give theirs. [their number, from where to where: the end or the beginning of a street] */
const TUNNELS = [
  [36716, ['b', 35009], ['a', 34896]],
  [35533, ['b', 34962], ['b', 34984]],
  [35535, ['b', 34984], ['a', 34981]],
];
const NAMED = 34981;

const dm = (v) => round(v * 10), each = (l) => l.flatMap(([a, b = a]) => Array.from({ length: b - a + 1 }, (_, k) => a + k));
/** What every one of these roads becomes, by number. */
export const CAMPUS = new Map([...NTUA, ...UOA].flatMap(([kind, ...l]) => each(l).map((i) => [i, kind])).concat(TUNNELS.map(([i]) => [i, HALF])));

/** The longest stretch on each side of a street on which people can walk, as tools/build-map.mjs writes it: from, to, nearest and furthest from the kerb, in dm. */
function paths(nav, town, e, walks) {
  const sides = [1, -1].map((sgn, m) => {
    let best = null, run = null;
    const n = floor(e.len / STRIDE), others = [...nav.hash.query(min(...e.pts.map((p) => p[0])) - 9, min(...e.pts.map((p) => p[1])) - 9, max(...e.pts.map((p) => p[0])) + 9, max(...e.pts.map((p) => p[1])) + 9)].filter((o) => o.e !== e && o.e.cls < 6);
    for (let k = 0; k <= n; k++) {
      const [x, z, dx, dz] = nav.at(e, (k + 0.5) * STRIDE);
      let mask = 0;
      if (k < n) STEPS.forEach((o, b) => {
        const px = x - dz * sgn * (e.hw + o), pz = z + dx * sgn * (e.hw + o);
        if (o <= walks[m] - 0.25 && town.gap(px, pz) > 0.3 && others.every(({ e: f, k: q }) => course([f.pts[q - 1], f.pts[q]]).of(px, pz).d > f.hw + 0.3)) mask |= 1 << b;
      });
      if (run && run.mask & mask) (run.mask &= mask), (run.to = k);
      else {
        if (run && (!best || run.to - run.from > best.to - best.from)) best = run;
        run = mask ? { from: k, to: k, mask } : null;
      }
    }
    if (!best || best.to - best.from < 3) return [0, 0, 0, 0];
    let lo = 0;
    while (!((best.mask >> lo) & 1)) lo++;
    let hi = lo;
    while ((best.mask >> (hi + 1)) & 1) hi++;
    return [dm((best.from + 0.5) * STRIDE), dm(min((best.to + 0.5) * STRIDE, e.len)), dm(STEPS[lo]), dm(STEPS[hi])];
  }).flat();
  return sides[1] || sides[5] ? sides : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url) && CITY.id === 'athens') {
  const file = inPublic('map/graph.json'), g = JSON.parse(fs.readFileSync(file, 'utf8')), row = (i) => g.edges[i];
  const laid = (i) => row(i)[5] === dm(CAMPUS.get(i).hw) && row(i)[2] === CAMPUS.get(i).cls, todo = [...CAMPUS.keys()].filter((i) => !laid(i));
  if (!todo.length) { console.log('the campuses have their roads'); process.exit(); }
  const at = ([end, i]) => row(i)[end === 'a' ? 0 : 1], joined = new Set(TUNNELS.filter(([i]) => todo.includes(i)).map(([i]) => i));
  for (const [i, from, to] of TUNNELS) if (joined.has(i)) {
    const [a, b] = [at(from), at(to)], ends = [row(i)[0], row(i)[1]];
    row(i)[0] = a, row(i)[1] = b, row(i)[3] = row(NAMED)[3], row(i)[4] = 1, row(i)[9] = [...g.nodes[a].slice(0, 2), ...g.nodes[b].slice(0, 2)];
    for (const n of ends) if (!g.edges.some((t) => t[0] === n || t[1] === n)) throw new Error(`nothing leads to junction ${n} without street ${i}`);
  }
  const was = new Map(todo.map((i) => [i, row(i)[5]]));
  for (const i of todo) { const t = row(i), { cls, hw, walks } = CAMPUS.get(i); (t[2] = cls), (t[5] = dm(hw)), (t[6] = SPEED), (t[7] = 1), (t[10] = dm(max(1.2, ...walks))), (t[11] = QUIET + BARE), (t[12] = 0); }
  for (const i of each(OPENED)) { const t = row(i); (t[6] = SPEED), (t[7] = 1), t[11] < QUIET && (t[11] += QUIET); }
  fs.writeFileSync(file, JSON.stringify(g));

  // ---------------------------------------------------------------- the pieces
  const nav = whole(), town = new Town(), roads = todo.map((i) => nav.edges[i]), by = new Map(roads.map((e) => [e, CAMPUS.get(e.i)]));
  const old = new Map(roads.map((e) => [e, { ...course(e.pts), hw: joined.has(e.i) ? 0.01 : was.get(e.i) / 10, lines: [], walk: e.walk, sides: e.sides }]));
  const near = new Hash(20);
  for (const e of nav.edges) if (e.cls < 6) for (let k = 1; k < e.pts.length; k++) { const [a, b] = [e.pts[k - 1], e.pts[k]]; near.insert(min(a[0], b[0]) - 9, min(a[1], b[1]) - 9, max(a[0], b[0]) + 9, max(a[1], b[1]) + 9, [e, course([a, b])]); }
  /** Metres from a place to the kerb of the nearest of these roads, less than nothing on it, and to that of any other street. */
  const kerb = (x, z, ours) => { let d = 9; for (const [e, c] of near.query(x, z, x, z)) if (by.has(e) === ours) d = min(d, c.of(x, z).d - e.hw); return d; };
  const pieceOf = (x, z) => `${floor((x - X0) / CHUNK)}_${floor((z - Z0) / CHUNK)}`, pieces = new Set(roads.flatMap((e) => Array.from({ length: Math.ceil(e.len / 10) + 1 }, (_, k) => nav.at(e, k * 10)).flatMap(([x, z]) => [-9, 9].flatMap((u) => [-9, 9].map((v) => pieceOf(x + u, z + v))))));
  let felled = 0, gone = 0;
  for (const k of pieces) for (const f of town.files.get(k) || []) {
    const c = open(f), [i, j] = k.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, some = (l, n, stay) => Int16Array.from(Array.from({ length: l.length / n }, (_, q) => [...l.subarray(q * n, q * n + n)]).filter(([x, z]) => stay(ox + x / Q, oz + z / Q)).flat());
    // the pines came up to the narrow lanes, and people walk there now
    if (c.s.trees) { const n = c.s.trees.length; c.s.trees = some(c.s.trees, 4, (x, z) => kerb(x, z, true) > 1.6); felled += (n - c.s.trees.length) / 4; }
    if (c.s.cars) { const n = c.s.cars.length; c.s.cars = some(c.s.cars, 4, (x, z) => kerb(x, z, true) > PASSED || kerb(x, z, false) < 0); gone += (n - c.s.cars.length) / 4; }
    write(f, c);
  }
  const { m2, moved, away, changed } = lay(nav, new Town(), { by, old, nodes: new Map(), touched: new Set(roads), paved: roads, fill: SCRAP });

  // ---------------------------------------------------------------- the lines and the lamps
  const lines = new Map(), lamps = new Map(), put = (map, x, z, v) => { const k = pieceOf(x, z); (map.get(k) ?? map.set(k, []).get(k)).push(v); }, now = new Town();
  const clear = (e, end) => { const N = nav.nodes[end]; return N.deg > 2 ? max(...N.all.filter((o) => o !== e && o.cls < 6).map((o) => o.hw)) + 2 : 0; };
  let next = 0;
  for (const e of roads) {
    const { lined, lit } = by.get(e), from = clear(e, e.a), to = e.len - clear(e, e.b);
    if (lined) for (let s = from; s < to - 1; s += 4) for (const o of [-0.13, 0.13]) {
      const [a, b] = [s, min(s + 4, to)].map((v) => { const [x, z, dx, dz] = nav.at(e, v); return [x - dz * o, z + dx * o]; });
      put(lines, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [a, b]);
    }
    if (lit) for (next = max(next, from + 3); next < to - 2; next += LAMPS) {
      for (const d of [0, 1.5, -1.5, 3]) {
        const [x, z, dx, dz] = nav.at(e, next + d), o = e.hw + POST, px = x - dz * o, pz = z + dx * o;
        if (kerb(px, pz, true) < POST - 0.1 || kerb(px, pz, false) < 0.3 || now.gap(px, pz) < 0.5) continue;
        put(lamps, px, pz, [px, pz, Math.atan2(-dx, dz)]);
        break;
      }
    }
    next = max(0, next - e.len);
  }
  for (const k of new Set([...lines.keys(), ...lamps.keys()])) for (const f of now.files.get(k) || []) {
    const c = open(f), [i, j] = k.split('_').map(Number), X = (x) => round((x - X0 - i * CHUNK) * Q), Z = (z) => round((z - Z0 - j * CHUNK) * Q);
    c.s.mark = Int16Array.from([...(c.s.mark || []), ...(lines.get(k) || []).flatMap(([a, b]) => [X(a[0]), Z(a[1]), X(b[0]), Z(b[1]), 10, 0])]);
    c.s.lamps = Int16Array.from([...(c.s.lamps || []), ...(lamps.get(k) || []).flatMap(([x, z, a]) => [X(x), Z(z), round(a * 1000), 0])]);
    write(f, c);
  }
  const done = new Town();
  for (const e of roads) row(e.i)[12] = paths(nav, done, e, by.get(e).walks);
  for (const n of g.names) if (n[0] === 'Χρήστου Ανδρόυτσου') n[0] = 'Χρήστου Ανδρούτσου'; // OpenStreetMap has the accent on the wrong letter
  fs.writeFileSync(file, JSON.stringify(g));
  console.log(`${roads.length} roads of the campuses, ${(roads.reduce((m, e) => m + e.len, 0) / 1000).toFixed(1)} km: ${round(m2)} m² of new asphalt in ${changed.size} pieces, ${felled} trees gone, ${gone} parked cars, ${moved} things moved back, ${away} went, ${[...lamps.values()].flat().length} lamps`);
}
