// Heraklion's map: that what was drawn for it stands on its streets, that what lies over the streets belongs to the streets as they are,
// and that the map's own files are whole. Has the map been made anew? Then see docs/heraklion.md and rerun tools/avenues.mjs.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

// #here (src/here/node.js) read the environment before this line ran, when the imports above were evaluated: under `npm test` that is Athens unless CITY_ID=heraklion was given.
const RUNS_HERAKLION = process.env.CITY_ID === 'heraklion';
process.env.CITY_ID = 'heraklion'; // before anything asks which city it is: every test file is a process of its own

const [{ PLACE }, { inPublic }, { everything }, { CHUNK }] = await Promise.all(['cities/index', 'whole', 'dividers', 'geo'].map((f) => import(`../../../tools/${f}.mjs`)));
const HERE = existsSync(inPublic('map/graph.json')), only = { skip: !HERE && 'its map is not here yet' }, read = (f) => JSON.parse(readFileSync(inPublic(`map/${f}.json`), 'utf8'));
const city = (await import('./city.js')).default, roads = (await import('./roads.js')).default, { DOORS, EXTRA, PLACES, SOUTHERN } = await import('./doors.js');
const graph = read('graph'), places = read('places'), stops = read('stops'), index = read('index'), nav = everything();

test('every famous building that somebody drew stands in the map', only, () => {
  const there = new Set(read('landmarks').map((l) => l.name));
  assert.deepEqual(PLACE.landmarks.map(([name]) => name).filter((name) => !there.has(name)), []);
});

test('and so does every place that a passenger may ask for', only, () => {
  const there = new Map(read('places').famous.map(([to, en, x, z, e]) => [to, { en, x, z, e }]));
  assert.deepEqual(PLACE.famous.map(([, , to]) => to).filter((to) => !there.has(to)), []);
  for (const [, , to, en] of PLACE.famous) {
    const f = there.get(to);
    assert.equal(f.en, en, `${to}: the map calls it ${f.en}, not ${en}`);
    const e = nav.edges[f.e];
    assert.ok(e && e.main, `${en} has no main street of the map to stop on`);
    const hit = nav.nearest(f.x / 10, f.z / 10, 5, (q) => q.i === f.e);
    assert.ok(hit && hit.d < 1, `${en}: the cab does not stop on its street`);
  }
});

test('every place of doors.js stands on its street of the map or beside one, and shift starts and spawns sit on main streets', only, () => {
  const [x0, z0] = [city.x0, city.z0], [ni, nj] = city.centre.sheet.slice(2);
  const inside = (x, z, what) => assert.ok(x >= x0 && x <= x0 + ni * CHUNK && z >= z0 && z <= z0 + nj * CHUNK, `${what} lies outside the map sheet at ${x}, ${z}`);
  for (const [, en, street, x, z, px, pz] of [...DOORS, ...PLACES, ...SOUTHERN]) {
    inside(x, z, en);
    inside(px, pz, `${en} door`);
    const hit = nav.nearest(x, z, 25, (e) => e.main && nav.names[e.name]?.[0] === street);
    assert.ok(hit, `${en} is not beside ${street} at ${x}, ${z}`);
    const row = nav.places.famous.find((f) => f[1] === en);
    assert.ok(row, `${en} did not make it into the map's places`);
    const e = nav.edges[row[4]];
    assert.ok(e && e.main && nav.names[e.name]?.[0] === street, `${en} stops on the wrong street`);
    assert.ok(Math.hypot(row[2] / 10 - x, row[3] / 10 - z) <= 25.5, `${en}: the cab stops ${Math.hypot(row[2] / 10 - x, row[3] / 10 - z)} m from where doors.js puts it`);
    assert.deepEqual([row[5], row[6]], [Math.round(px * 10), Math.round(pz * 10)], `${en}: its door moved`);
  }
  for (const [, en, x, z] of EXTRA) {
    inside(x, z, en);
    assert.ok(nav.nearest(x, z, 100, (e) => e.cls < 6), `${en} is not within 100 m of a street at ${x}, ${z}`);
  }
  for (const [name, x, z] of roads.spawns) {
    inside(x, z, name);
    assert.ok(nav.nearest(x, z, 60, (e) => e.main && e.cls < 5), `spawn ${name} is not beside a main street at ${x}, ${z}`);
  }
  const s = roads.start;
  inside(s.x, s.z, 'the shift start');
  assert.ok(nav.nearest(s.x, s.z, 25, (e) => e.main && nav.names[e.name]?.[0] === s.street), `the shift start is not on ${s.street}`);
});

test('no two places that a passenger may ask for share a name', only, () => {
  assert.equal(new Set(places.famous.map((f) => f[0])).size, places.famous.length, 'two famous places share a Greek prompt');
  assert.equal(new Set(places.famous.map((f) => f[1])).size, places.famous.length, 'two famous places share an English name');
  assert.equal(new Set(PLACE.famous.map((f) => f[2])).size, PLACE.famous.length, 'two PLACE.famous rows share a Greek prompt');
  assert.equal(new Set(PLACE.famous.map((f) => f[3])).size, PLACE.famous.length, 'two PLACE.famous rows share an English name');
  for (const [label, list] of [['PLACES', PLACES], ['EXTRA', EXTRA]]) {
    assert.equal(new Set(list.map((p) => p[0])).size, list.length, `${label}: two places share a Greek prompt`);
    assert.equal(new Set(list.map((p) => p[1])).size, list.length, `${label}: two places share an English name`);
  }
  const famous = new Set(places.famous.map((f) => f[1])), placesEn = new Set(PLACES.map((p) => p[1]));
  assert.deepEqual(EXTRA.map((p) => p[1]).filter((en) => placesEn.has(en) || famous.has(en)), [], 'EXTRA repeats a place that is already on the map or in PLACES');
});

test('arrows, overhead boards, ends, guides and cinemas belong to the streets as they are', only, async () => {
  const [{ ARROWS, OVER, CINEMAS, ENDS, GUIDES }, { arrows, over, cinemas, ends, guides }] = await Promise.all([import('./avenues-map.js'), import('../../../tools/avenues.mjs')]);
  assert.deepEqual(ARROWS, arrows(nav), 'CITY_ID=heraklion node tools/avenues.mjs');
  assert.deepEqual(OVER, over(nav).out, 'CITY_ID=heraklion node tools/avenues.mjs');
  assert.deepEqual(CINEMAS, cinemas(), 'CITY_ID=heraklion node tools/avenues.mjs');
  assert.deepEqual(ENDS, ends(nav), 'CITY_ID=heraklion node tools/avenues.mjs');
  assert.deepEqual(GUIDES, await guides(nav), 'CITY_ID=heraklion node tools/avenues.mjs');
  assert.ok(Object.keys(OVER).length > 0, 'no direction board hangs over the lanes: CITY_ID=heraklion node tools/avenues.mjs');
});

test('the Venetian harbour has its yachts, and no boat lies outside the map sheet', only, () => {
  const boats = read('boats');
  assert.ok(boats.length > 100, `${boats.length} boats`);
  assert.ok(boats.filter((q) => q[3] === 3).length >= 5, 'no large yachts in the harbour');
  assert.ok(boats.some(([, , , kind, length]) => kind === 3 && length >= 180), 'no yacht of 18 m or more');
  for (const [x, z] of boats) assert.ok(x / 10 > 0 && x / 10 < 600 && z / 10 < -300 && z / 10 > -650, `boat at ${x / 10}, ${z / 10} is not in the Venetian harbour`);
});

test('the quarters of Heraklion are rings inside the sheet with the looks of old town, harbour, Nea Alikarnassos, Ammoudara/Gazi and Knossos', async () => {
  // #here is the city the process was started for: under `npm test` that is Athens, so the shared lookup (which reads Athens) is only called when CITY_ID=heraklion. The rings are checked either way, with the same winding rule as src/world/quarters.js.
  const { KASTELLA, MIKROLIMANO, RIVIERA, SMYRNI } = await import('../../world/looks.js');
  const [x0, z0] = [city.x0, city.z0], side = city.centre.sheet[2] * CHUNK;
  assert.ok(city.quarters.length >= 5, `${city.quarters.length} quarters`);
  for (const [look, ring, own] of city.quarters) {
    assert.ok(look >= 1 && look <= 10, `look ${look}`);
    assert.ok(Array.isArray(ring) && ring.length >= 3, 'a quarter ring is not a ring');
    for (const [x, z] of ring) assert.ok(Number.isFinite(x) && Number.isFinite(z) && x >= x0 && x <= x0 + side && z >= z0 && z <= z0 + side, `corner ${x}, ${z} outside the sheet`);
    assert.ok(own && Array.isArray(own.paint) && own.paint.length >= 6 && Array.isArray(own.dishes) && own.dishes.length >= 3, `quarter ${look} has no colours or dishes of its own`);
    for (const line of own.dishes) assert.equal(line.length, 4, `dish board ${line}`);
    assert.ok(Number.isInteger(own.palms) && own.palms >= 0 && own.palms <= 10, `palms of quarter ${look}`);
  }
  const quarter = (x, z) => {
    for (const [look, ring] of city.quarters) {
      let inside = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if (ring[i][1] > z !== ring[j][1] > z && x < ((ring[j][0] - ring[i][0]) * (z - ring[i][1])) / (ring[j][1] - ring[i][1]) + ring[i][0]) inside = !inside;
      if (inside) return look;
    }
    return 0;
  };
  const spots = [
    ['Lions', 0, 0, KASTELLA], ['Kornarou', 46, 286, KASTELLA], ['Agios Dimitrios', 91, -295, KASTELLA], ['Agios Minas', -244, 181, KASTELLA],
    ['Chanioporta', -772, 104, KASTELLA], ['Gate of Jesus', 180, 531, KASTELLA], ['Eleftherias Square', 305, 140, KASTELLA],
    ['Venetian harbour', 366, -375, MIKROLIMANO], ['25 Avgoustou north', 140, -350, MIKROLIMANO], ['Koules', 335, -393, MIKROLIMANO],
    ['Nea Alikarnassos', 2181, 40, SMYRNI], ['Nea Alikarnassos town hall', 2128, -375, SMYRNI],
    ['Ammoudara', -5050, 363, RIVIERA], ['Ammoudara beach', -5900, 410, RIVIERA], ['Gazi', -4931, 1163, RIVIERA],
    ['Knossos', 2743, 4558, KASTELLA], ['Airport', 3700, 351, 0], ['University', -4400, 3342, 0],
  ];
  for (const [name, x, z, look] of spots) assert.equal(quarter(x, z), look, name);
  if (RUNS_HERAKLION) {
    const { quarter: q, theirs, plant } = await import('../../world/quarters.js');
    for (const [name, x, z, look] of spots) assert.equal(q(x, z), look, `${name} via src/world/quarters.js`);
    assert.equal(theirs(0, 0).dishes.length, 4);
    assert.equal(theirs(3700, 351).paint, undefined);
    const palmsIn = (x, z) => {
      const c = { s: { trees: Array.from({ length: 400 }, (_, k) => [(k % 20) * 5, Math.floor(k / 20) * 5, 1, 30]).flat() } };
      plant(c, x, z, 1);
      return c.s.trees.filter((_, k) => k % 4 === 2).filter((kind) => kind === 4 || kind === 8).length;
    };
    assert.ok(palmsIn(-6000, 300) > 80, `Ammoudara has ${palmsIn(-6000, 300)} palms of 400 trees`);
    assert.equal(palmsIn(3700, 351), 0, 'palms at the airport');
  }
});

test('street names that OpenStreetMap had wrong are corrected, and the sea is north', only, () => {
  const names = new Set(graph.names.map((n) => n[0]));
  for (const bad of ['Διαλiνομιχάλη', 'Πάροδος Μπακογιάννη Πάυλου 79', 'Οδός Αγιου Νεκταριου', 'Οδός Βελισαριου']) assert.ok(!names.has(bad), `still spelled ${bad}`);
  for (const good of ['Διαλινομιχάλη', 'Πάροδος Μπακογιάννη Παύλου 79', 'Οδός Αγίου Νεκταρίου', 'Οδός Βελισσαρίου']) assert.ok(names.has(good), `missing ${good}`);
});

test('the sea lies north of the city, and the streets and places stand on land', only, async () => {
  const { SEA } = await import('./coast.js');
  assert.equal(city.seaSide, 'north');
  for (const r of SEA) assert.ok(Array.isArray(r) && r.length >= 6 && r.length % 2 === 0, 'a sea ring is not a ring');
  const wet = (x, z) => SEA.reduce((n, r) => { for (let i = 0; i < r.length - 2; i += 2) if (r[i + 1] > z !== r[i + 3] > z && x < r[i] + ((z - r[i + 1]) * (r[i + 2] - r[i])) / (r[i + 3] - r[i + 1])) n++; return n; }, 0) % 2 === 1;
  for (const [x, z] of [[0, -1500], [-4000, -1500], [5000, -1500], [3000, -1500], [-6000, -1500], [1000, -1100], [0, -1000], [-2000, -1000]]) assert.ok(wet(x, z), `sea at ${x} ${z}`);
  for (const [x, z] of [[0, 0], [0, 3000], [-3000, 2000], [3000, 2000], [255, -363], [5000, 0]]) assert.ok(!wet(x, z), `land at ${x} ${z}`);
  for (const [to, en, , x, z] of [...DOORS, ...PLACES, ...SOUTHERN]) assert.ok(!wet(x, z), `${en} (${to}) stands in the sea`);
  for (const [to, en, x, z] of EXTRA) assert.ok(!wet(x, z), `${en} (${to}) stands in the sea`);
  for (const [name, x, z] of roads.spawns) assert.ok(!wet(x, z), `spawn ${name} is in the sea`);
  for (const f of places.famous) assert.ok(!wet(f[2] / 10, f[3] / 10), `${f[1]} stands in the sea`);
  const edges = graph.edges.filter((e) => e[2] < 5), out = edges.filter((e) => { const m = (e[9].length >> 2) * 2; return wet(e[9][m] / 10, e[9][m + 1] / 10); });
  assert.ok(out.length < edges.length * 0.002, `${out.length} of ${edges.length} streets are in the sea`);
});

test('Psiloritis rises in the south-west, the northern sea is flat, and phones can draw it', async () => {
  const { unfold, HALF } = await import('../../world/hills-shape.js'), file = readFileSync(new URL('./hills/shape.bin', import.meta.url)), { points: p, sides } = unfold(Uint8Array.from(file).buffer);
  let area = 0;
  const edges = new Map();
  for (const t of sides) for (let k = 0; k < t.length; k += 3) {
    const [a, b, c] = [0, 1, 2].map((e) => [0, 1, 2].map((q) => p[t[k + e] * 3 + q])), twice = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    assert.ok(twice > 0, 'a hill triangle is upside down');
    area += twice / 2;
    for (const [u, v] of [[0, 1], [1, 2], [2, 0]]) { const key = [t[k + u], t[k + v]].sort((x, y) => x - y).join(); edges.set(key, (edges.get(key) || 0) + 1); }
  }
  assert.ok(Math.abs(area - (2 * HALF) ** 2) < 1, `the hills cover ${area} m2`);
  for (const [key, n] of edges) if (n === 1) { const [a, b] = key.split(',').map((v) => p.subarray(v * 3, v * 3 + 3)); assert.ok([0, 2].some((q) => a[q] === b[q] && Math.abs(a[q]) === HALF), `a crack at ${a}`); }
  let high = -Infinity, at = 0, southHigh = -Infinity;
  for (let k = 0; k < p.length; k += 3) {
    assert.ok(Number.isFinite(p[k + 1]) && p[k + 1] > -100 && p[k + 1] < 4000, `height ${p[k + 1]} m at ${p[k]}, ${p[k + 2]}`);
    if (p[k + 1] > high) (high = p[k + 1]), (at = k);
    if (p[k + 2] > 10000) southHigh = Math.max(southHigh, p[k + 1]);
    if (Math.abs(p[k]) <= 3000 && p[k + 2] < -1750) assert.ok(p[k + 1] <= 1, `a hill of ${p[k + 1]} m over the northern sea at ${p[k]}, ${p[k + 2]}`);
  }
  assert.ok(high > 1500 && high < 3000, `the highest hill is ${high} m`);
  assert.ok(p[at + 2] > 5000 && p[at] < -15000 && Math.hypot(p[at], p[at + 2]) > 15000, `the highest hill is at ${Math.round(p[at])}, ${Math.round(p[at + 2])}, not Psiloritis in the south-west`);
  assert.ok(southHigh > 1000, `the south only rises to ${southHigh} m`);
  assert.ok(Math.max(...sides.map((t) => t.length / 3)) < 15000 && sides.reduce((n, t) => n + t.length / 3, 0) < 35000, `${sides.map((t) => t.length / 3)} triangles`);
});

test('the map is whole: every chunk in the index is a file, and the graph loads', only, async () => {
  const { Nav } = await import('../../game/nav.js'), dir = inPublic('map/c'), files = readdirSync(dir).filter((f) => f.endsWith('.bin')).sort();
  assert.ok(index.length > 0 && files.length > 0, 'the map has no chunks');
  assert.equal(new Set(index.map(([i, j]) => `${i}_${j}`)).size, index.length, 'a chunk is listed twice in index.json');
  assert.deepEqual(files, index.map(([i, j]) => `${i}_${j}.bin`).sort(), 'index.json and the chunk files disagree');
  const [ni, nj] = city.centre.sheet.slice(2), SIZES = { i2: 2, u2: 2, u4: 4 };
  let directions = 0;
  for (const [i, j] of index) {
    assert.ok(Number.isInteger(i) && Number.isInteger(j) && i >= 0 && j >= 0 && i < ni && j < nj, `chunk ${i}_${j} lies outside the sheet`);
    const b = readFileSync(`${dir}/${i}_${j}.bin`), n = b.length >= 4 ? b.readUInt32LE(0) : 0;
    assert.ok(n > 0 && 4 + n <= b.length, `chunk ${i}_${j} is cut short`);
    const head = JSON.parse(b.subarray(4, 4 + n).toString('utf8')), body = b.length - (4 + n);
    assert.ok(typeof head.nb === 'number' && head.s && typeof head.s === 'object', `chunk ${i}_${j} has no header`);
    for (const [part, [type, off, len]] of Object.entries(head.s)) {
      const size = SIZES[type];
      assert.ok(size && Number.isInteger(off) && Number.isInteger(len) && off >= 0 && len >= 0 && off + len * size <= body, `chunk ${i}_${j}: ${part} overruns the file`);
    }
    for (const k of ['signs', 'shops', 'kiosks', 'traffic', 'halts']) assert.ok(Array.isArray(head[k]), `chunk ${i}_${j}: ${k} is missing`);
    for (const t of head.traffic) if (t[3]?.[0]?.[0] === 10) directions++;
  }
  assert.ok(directions >= 50, `only ${directions} direction boards in the chunks`);
  const loaded = new Nav().read(graph, places);
  assert.equal(loaded.nodes.length, graph.nodes.length);
  assert.equal(loaded.edges.length, graph.edges.length);
  assert.ok(loaded.edges.every(Boolean) && loaded.stops.length > 0, 'the graph did not load');
  for (const e of graph.edges) assert.ok(e[0] >= 0 && e[0] < graph.nodes.length && e[1] >= 0 && e[1] < graph.nodes.length && e[3] >= 0 && e[3] < graph.names.length, 'a street points nowhere');
  for (const f of places.famous) assert.ok(f[4] >= 0 && f[4] < graph.edges.length, `${f[1]} points at no street`);
  for (const a of places.addresses) assert.ok(a[4] >= 0 && a[4] < graph.edges.length, `address ${a[0]} ${a[1]} points at no street`);
  for (const s of stops) assert.ok(s[0] >= 0 && s[0] < graph.edges.length, 'a bus stop points at no street');
});
