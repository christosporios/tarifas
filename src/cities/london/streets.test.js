// What makes the streets of London those of London, and that no other city pays for it.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'london'; // before anything asks which city it is
globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const { CHUNK, X0, Z0 } = await import('../../../tools/geo.mjs'), look = (await import('./look.js')).default, posts = await import('./posts.js'), terrace = await import('./terrace.js');
const MAP = new URL('../../../public/london/map/c/', import.meta.url), Q = 1 / 50, RED = 128, YELLOW = 1;

/** A section of a piece of the map, as numbers. */
const pieces = readdirSync(MAP).map((f) => {
  const b = readFileSync(new URL(f, MAP)), l = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + l)), [i, j] = f.split('.')[0].split('_').map(Number);
  return { i, j, of: (name) => { const s = head.s[name]; return s ? new Int16Array(b.buffer.slice(b.byteOffset + 4 + l + s[1], b.byteOffset + 4 + l + s[1] + s[2] * 2)) : []; } };
});
/** Metres of line of one colour within so many metres of a place. */
const painted = (x, z, r, bit) => pieces.reduce((sum, p) => { const m = p.of('mark'), ox = X0 + p.i * CHUNK, oz = Z0 + p.j * CHUNK; for (let k = 0; k < m.length; k += 6) if (m[k + 5] & bit && Math.hypot(ox + m[k] * Q - x, oz + m[k + 1] * Q - z) < r) sum += Math.hypot(m[k + 2] - m[k], m[k + 3] - m[k + 1]) * Q; return sum; }, 0);

/** Metres of white paint round a place. */
const white = (x, z, r) => pieces.reduce((sum, p) => { const ox = X0 + p.i * CHUNK, oz = Z0 + p.j * CHUNK; if (x < ox - r || x > ox + CHUNK + r || z < oz - r || z > oz + CHUNK + r) return sum; const m = p.of('mark'); for (let k = 0; k < m.length; k += 6) if (!(m[k + 5] & 255) && Math.hypot(ox + ((m[k] + m[k + 2]) / 2) * Q - x, oz + ((m[k + 1] + m[k + 3]) / 2) * Q - z) < r) sum += Math.hypot(m[k + 2] - m[k], m[k + 3] - m[k + 1]) * Q; return sum; }, 0);

test('no red line, partition, slab or colour of London is in the look of another city', async () => {
  const own = ['divide', 'paint', 'tar', 'fresh', 'flags', 'kept', 'shell', 'amber'];
  for (const k of own) assert.ok(look[k], k);
  for (const city of ['athens', 'thessaloniki', 'patra', 'larissa', 'volos']) { const other = (await import(`../${city}/look.js`)).default; for (const k of own) assert.equal(other[k], undefined, `${city}: ${k}`); }
});

test('Park Lane has red lines at its kerbs, and Moscow Road yellow ones', () => {
  const at = (lat, lon) => [-(lon + 0.159) * 69350, -(lat - 51.51) * 111250];
  assert.ok(painted(...at(51.508, -0.1548), 60, RED) > 100, 'Park Lane');
  assert.equal(painted(...at(51.5122, -0.1868), 60, RED), 0), assert.ok(painted(...at(51.5122, -0.1868), 60, YELLOW) > 60, 'Moscow Road');
});

test('there is a fence round the parks, and a cab does not get through it', () => {
  let fences = 0, beacons = 0;
  for (const p of pieces) {
    const s = { own: p.of('own'), iron: p.of('iron') };
    posts.tend({ s, ox: X0 + p.i * CHUNK, oz: Z0 + p.j * CHUNK }, p.i, p.j);
    (fences += s.iron.length / 6), (beacons += s.own.filter((v, k) => k % 4 === 3 && !v).length);
    const things = [], n = s.own.filter((v, k) => k % 4 === 3 && !v).length;
    for (let k = 0; k < s.own.length; k += 4) if (s.own[k + 3]) things.push([s.own[k] * Q, s.own[k + 1] * Q, s.own[k + 2], s.own[k + 3]]);
    assert.equal(posts.walls(p.i, p.j).length, s.iron.length / 6 + n + blocks(things).length);
  }
  assert.ok(fences > 1500, `${fences} stretches`), assert.ok(beacons > 60, `${beacons} beacons`);
});

test('every large building is of a kind that the wall shader knows', () => {
  const seen = new Set();
  for (let seed = 1; seed < 400; seed++) {
    const ring = [[0, 0, 1, 2], [30, 0, 0, 0], [30, 20, 0, 0], [0, 20, 0, 0]], b = { style: 1, levels: 6, area: 600, seed, y: 0, rings: [ring] };
    terrace.mark(b, false, seed * 7 - 1400, seed * 3);
    assert.ok(b.folk.w >= terrace.STUCCO && b.folk.w <= terrace.PORTLAND), seen.add(b.folk.w);
  }
  assert.deepEqual([...seen].sort(), [terrace.STUCCO, terrace.RED, terrace.PORTLAND]);
  assert.ok(terrace.PORTLAND < 7.5 && terrace.STUCCO + terrace.SHOPS > 7.5, 'what `choose` in terrace-look.js takes for a house with shops');
});

test('in the mirror nothing of the partition stands before the face of a passenger', async () => {
  const THREE = await import('three'), kit = await import('../../cab/kit.js'), { Box3, Matrix4, Vector3, Ray } = THREE, parts = [], M = new Proxy({}, { get: () => ({}) });
  look.divide({ THREE, ...kit }, (g, mat, x = 0, y = 0, z = 0) => { g.applyMatrix4(new Matrix4().makeTranslation(x, y, z)), g.computeBoundingBox(), parts.push({ box: g.boundingBox, clear: !!mat.transparent }); return {}; }, M);
  const mirror = new Vector3(0.325, 1.338, -0.045);
  for (const side of [1, -1]) for (const [dy, dz] of [[0, 0], [0.06, 0.05], [0.06, -0.05], [-0.1, 0]]) {
    const to = new Vector3(-1.115, 1.262 + dy, side * 0.262 + dz), ray = new Ray(mirror, to.clone().sub(mirror).normalize()), hit = parts.filter((p) => !p.clear && ray.intersectBox(p.box, new Vector3()));
    assert.equal(hit.length, 0, `${side} ${dy} ${dz}: ${JSON.stringify(hit.map((p) => p.box))}`);
  }
  assert.ok(parts.some((p) => p.clear), 'there is glass in it');
  assert.ok(new Box3().setFromPoints(parts.flatMap((p) => [p.box.min, p.box.max])).max.x < -0.7, 'behind the headrest of the driver');
});

const { blocks } = await import('./furniture.js'), { ISLE, NARROW, ISLAND } = await import('../../../tools/cities/london-street.mjs');
/** All that stands at the streets: [x, z, a, kind]. */
const standing = pieces.flatMap((p) => { const s = p.of('own'), out = []; for (let k = 0; k < s.length; k += 4) out.push([X0 + p.i * CHUNK + s[k] * Q, Z0 + p.j * CHUNK + s[k + 1] * Q, s[k + 2] / 1000, s[k + 3]]); return out; });

test('no car on its way goes through an island, a hydrant or a stand for bicycles', async () => {
  const { Nav } = await import('../../game/nav.js'), { sheet } = await import('../../../tools/whole.mjs'), { graph, places, stops } = sheet('map'), nav = new Nav().read(graph, places, stops), hit = [], n = {};
  for (const [x, z, a, kind] of standing) {
    n[kind] = (n[kind] || 0) + 1;
    if (kind === 14 || kind === 15) continue; // slabs, which are flat
    const half = kind === ISLE ? ISLAND.wide : kind === NARROW ? ISLAND.narrow : 0.1;
    const on = nav.nearest(x, z, 20, (e) => e.cls < 6 && !e.up && e.main);
    if (!on || on.s < 0.5 || on.s > on.e.len - 0.5) continue;
    const [px, pz, u, v] = nav.at(on.e, on.s, 1), o = (x - px) * -v + (z - pz) * u;
    for (const lane of [...(on.e.fwd || []), ...(on.e.bwd || []).map((w) => -w)]) if (Math.abs(o - lane) < half + 0.83) hit.push([kind, Math.round(x), Math.round(z), +(o - lane).toFixed(2)]);
  }
  for (const [kind, least] of [[1, 1500], [3, 1500], [4, 400], [ISLE, 60], [NARROW, 60], [14, 800]]) assert.ok(n[kind] > least, `${kind}: ${n[kind]}`);
  assert.deepEqual(hit.slice(0, 10), [], `${hit.length}`);
});

test('cars are left in painted bays only: none on the large roads, or in a mews', async () => {
  const { Nav } = await import('../../game/nav.js'), { sheet } = await import('../../../tools/whole.mjs'), { PLATE } = await import('./furniture.js'), { graph, places, stops } = sheet('map'), nav = new Nav().read(graph, places, stops);
  let all = 0, wrong = [], lined = 0, tried = 0;
  for (const p of pieces) {
    const s = p.of('cars'), ox = X0 + p.i * CHUNK, oz = Z0 + p.j * CHUNK;
    for (let k = 0; k < s.length; k += 4) {
      const x = ox + s[k] * Q, z = oz + s[k + 1] * Q, hit = nav.nearest(x, z, 9, (e) => e.cls < 6 && (e.kerbside || e.kerbleft));
      all++;
      if (!hit || hit.e.cls < 3 || /\b(Mews|Oxford Street|Park Lane|Regent Street|Bayswater Road)\b/.test(nav.names[hit.e.name]?.[0] || '')) wrong.push([Math.round(x), Math.round(z)]);
      if (all % 90 === 0) tried++, (lined += white(x, z, 3.4) > 1 ? 1 : 0);
    }
  }
  assert.ok(all > 100000 && all < 160000, `${all} cars`), assert.ok(wrong.length < all * 0.005, `${wrong.length}: ${JSON.stringify(wrong.slice(0, 9))}`), assert.ok(lined > tried * 0.97, `${lined} of ${tried} stand beside a line`);
  const bays = standing.filter(([, , , kind]) => kind >= PLATE), of = (k) => bays.filter((b) => b[3] === PLATE + k).length;
  assert.ok(bays.length > 2500, `${bays.length} bays`), assert.ok([1, 2, 3].every((k) => of(k) > 60), 'for the disabled, for loading, for motorcycles');
});

test('every part of town says what its houses are painted in, and has shops that are its own', async () => {
  const quarters = (await import('./quarters.js')).default, { LOCAL } = await import('./trades.js'), { paint, quarter } = await import('../../world/quarters.js');
  for (const [look, ring, own] of quarters) {
    assert.ok(own.paint?.length, `${look}: without colours the whole piece stays away`), assert.ok(LOCAL[look]?.length > 2, `${look}: shops`);
    assert.notEqual(paint({ q: look, style: 1, seed: 5, theirs: own }), undefined);
    const [x, z] = ring.reduce((s, p) => [s[0] + p[0] / ring.length, s[1] + p[1] / ring.length], [0, 0]); if (ring.length === 4) assert.equal(quarter(x, z), look);
  }
});

test('the houses far away have as many colours as the map has numbers for them', async () => assert.equal(look.tints.length, (await import('../../../tools/geo.mjs')).TINTS.length));

test('no garden wall, hedge, porch or railing stands before a garage, a nail salon or the front behind a pump', async () => {
  const { plan } = await import('../../game/stations.js'), { GARAGES } = await import('./garages-map.js'), { SALONS } = await import('./salons-map.js'), { FUEL } = await import('./fuel-map.js');
  assert.deepEqual([terrace.beside(0, 20, [[5, 9]]), terrace.beside(0, 20, [[-3, 4], [18, 30]]), terrace.beside(2, 6, [[1, 9]]), terrace.beside(0, 9)], [[[0, 5], [9, 20]], [[4, 18]], [], [[0, 9]]]);
  for (const s of [GARAGES[0], SALONS[0], FUEL.find((row) => row[5] === 1)].map(plan)) for (const [w, seed] of [[terrace.STUCCO, 3], [terrace.STOCK, 8], [terrace.COUNCIL, 5], [terrace.VILLA, 6]]) {
    const c = { ox: Math.floor(s.x / CHUNK) * CHUNK, oz: Math.floor(s.z / CHUNK) * CHUNK }, at = (u, v, f) => { const [x, z] = s.at(u, v); return [x - c.ox, z - c.oz, f]; };
    const b = { seed, y: 0, y0: 0, top: 12, fh: 3, levels: 4, gf: 3.6, tint: 0xffffff, rings: [[at(-15, s.back, 1), at(15, s.back, 0), at(15, s.back + 10, 0), at(-15, s.back + 10, 0)]], folk: { w, homes: true, low: 3.7, roof: 0 } }, made = [];
    terrace.ready(b, c, () => 6);
    b.folk.yard[0] = 4; // as if the house stood that far back
    const note = (...q) => made.push(q), P = { quad: (...q) => note(q.slice(0, 4)), box: (m, R, F, a, d, h) => note([-a, a].flatMap((k) => [[m[0] + k, m[1], m[2]], [m[0] + k, m[1] + h, m[2]]])), thin: (p, q) => note([p, q]) };
    terrace.timber(P, b, { i: 0, len: 30, n: 12, flag: 1, fine: true, at: (u, o, y) => [u, y, o], N3: [0, 0, 1], R3: [1, 0, 0], LL: [-1, 0, 0], UP: [0, 1, 0], DN: [0, -1, 0], R: [1, 0, 0], F: [0, 0, 1], ground: () => 0 });
    const before = made.flat().filter((ps) => ps.some((p) => p[1] > 0.3 && p[1] < 2.2) && ps.some((p) => p[2] > 0.4) && Math.min(...ps.map((p) => p[0])) < 18 && Math.max(...ps.map((p) => p[0])) > 12);
    assert.ok(made.length > 8 && !before.length, `${w}: ${JSON.stringify(before[0])}`);
  }
});
