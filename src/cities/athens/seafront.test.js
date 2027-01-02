// The fence, the gates and the tables by the water: none of it stands in a street, in a house or in the sea.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { houses } from '../../../tools/more.mjs';
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { both } from '../../game/sheets.js';
import { Nav } from '../../game/nav.js';
import { along } from '../../world/grounds.js';
import { boards, build, FENCES, footprints, GATES, TABLES, walls } from './seafront.js';
import { ENDS, LANES, LION, LORRIES, MASTS, onQuay, PAVED, QUEUE, SQUARE } from './port.js';
import { MAST, masts, pave } from './quay.js';
import { height } from '../../world/lights.js';

const at = (f) => new URL(`../../../public/${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const sheet = (n) => ({ graph: read(`${n}/graph.json`), places: read(`${n}/places.json`), stops: read(`${n}/stops.json`) }), { graph, places } = both(sheet('map'), sheet('south')), nav = new Nav().read(graph, places);
const away = (x, z, [a, b], [c, d]) => { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(a + vx * t - x, b + vz * t - z); };
/** Metres from the kerb of the nearest street. */
const near = nav.edges.filter((e) => e.pts.some(([x, z]) => x < -6300 && z > 2700 && z < 4600)).flatMap((e) => e.pts.slice(1).map((q, k) => [e.pts[k], q, e.hw]));
const street = (x, z) => { let d = 30; for (const [p, q, hw] of near) if (Math.abs(p[0] + q[0] - 2 * x) < Math.abs(p[0] - q[0]) + 2 * (d + hw) && Math.abs(p[1] + q[1] - 2 * z) < Math.abs(p[1] - q[1]) + 2 * (d + hw)) d = Math.min(d, away(x, z, p, q) - hw); return d; };
/** Every metre of a line [x, z, x, z, ...]. */
function* metres(l) { for (let q = 0; q + 3 < l.length; q += 2) { const [a, b, c, d] = l.slice(q, q + 4), n = Math.ceil(Math.hypot(c - a, d - b)); for (let k = 0; k <= n; k++) yield [a + ((c - a) * k) / n, b + ((d - b) * k) / n]; } }
const pieceOf = (x, z) => [Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK)];
const PIECES = [...new Set([...FENCES, ...TABLES].flatMap((l) => [...metres(l)]).concat(footprints().flat()).map((p) => pieceOf(...p).join()))].map((k) => k.split(',').map(Number));

test('the fence leaves the streets of the port open, and so does all that stands behind it', () => {
  for (const l of FENCES) for (const [x, z] of metres(l)) assert.ok(street(x, z) > 0.2, `fence ${x.toFixed(1)} ${z.toFixed(1)}: ${street(x, z).toFixed(2)}`);
  for (const r of footprints()) for (const [x, z] of metres([...r, r[0]].flat())) assert.ok(street(x, z) > 0.8, `${x.toFixed(1)} ${z.toFixed(1)}: ${street(x, z).toFixed(2)}`);
  for (const l of TABLES) along(l, 7.4, (x, z, dx, dz) => { for (const u of [-2.9, 2.9]) for (const v of [-1.9, 1.9]) assert.ok(street(x + dx * u - dz * v, z + dz * u + dx * v) > 1.5, `table ${x.toFixed(1)} ${z.toFixed(1)}`); });
});
test('a street leads through every gate, and a lorry fits under it', () => {
  for (const [no, , , , x, z, , far] of GATES) if (no !== 'Ε6') { const hit = nav.nearest(x, z, 20); assert.ok(hit.d < 4 && far > hit.e.hw + 1, `${no}: ${hit.d.toFixed(1)} m from street ${hit.e.i}`); }
  const signs = GATES.flatMap((g) => boards(...pieceOf(g[4], g[5]), () => 0).filter((s) => s.key === `gate${g[0]}`));
  assert.ok(signs.length === GATES.length && signs.every((s) => s.y - s.hh > 4.9));
});
test('nothing stands in a house', () => {
  const inside = ([x, z], r) => r.reduce((odd, a, i) => { const b = r[(i + 1) % r.length]; return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false), all = [...footprints().flat()];
  for (const l of TABLES) along(l, 7.4, (x, z) => all.push([x, z]));
  for (const [i, j] of PIECES) if (fs.existsSync(at(`south/c/${i}_${j}.bin`))) for (const h of houses(at(`south/c/${i}_${j}.bin`), i, j)) for (const p of all) assert.ok(!inside(p, h.rings[0]), `${p} in ${h.seed}`);
});
test('each piece builds its own part, once, and a cab stops at every gate', () => {
  const quads = [], P = { quad: (...c) => quads.push(c), box: (c, ...r) => quads.push([c, ...r]) }, H = () => 1, signs = [];
  for (const [i, j] of PIECES) {
    const { glows, spots } = build(P, i, j, H, true);
    assert.ok(glows.length % 7 === 0 && spots.length % 3 === 0 && [...glows, ...spots].every(Number.isFinite));
    signs.push(...boards(i, j, H).map((s) => s.key));
    assert.ok(walls(i, j).flat().every(Number.isFinite));
  }
  assert.ok(quads.length > 1500 && quads.every((q) => q.slice(0, 1).flat(2).every(Number.isFinite)));
  assert.deepEqual(signs.filter((k) => k.startsWith('gate')).sort(), GATES.map((g) => `gate${g[0]}`).sort());
  assert.deepEqual(signs.filter((k) => k.startsWith('lane')), ['lane1', 'lane2', 'lane3']);
  assert.deepEqual(build(P, 0, 0, H, true), { glows: [], spots: [] }); // and nothing in the centre
});

// ---------------------------------------------------------------- the quays
const QUAYS = [[-17, 38], [-17, 39], [-17, 40], [-16, 38], [-15, 38], [-15, 39], [-16, 39]].filter(([i, j]) => fs.existsSync(at(`south/c/${i}_${j}.bin`)));
/** A piece of the map as the worker has it. */
function piece(i, j) {
  const buf = fs.readFileSync(at(`south/c/${i}_${j}.bin`)), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), n = new DataView(ab).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, s = {};
  for (const [name, [t, off, len]] of Object.entries(head.s)) s[name] = new T[t](ab, 4 + n + off, len);
  return { ...head, s, ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK };
}
const paved = (i, j, fine = true) => { const c = piece(i, j); pave(c, c.ox, c.oz, fine); return c; };
/** Every triangle of one sort of ground: its three corners, in metres of the world. */
function* triangles(c, l) { const P = c.s[l + 'P'], I = c.s[l + 'I']; if (P) for (let k = 0; k < I.length; k += 3) yield [0, 1, 2].map((e) => [c.ox + P[I[k + e] * 2] / 50, c.oz + P[I[k + e] * 2 + 1] / 50]); }
const size = ([a, b, d]) => Math.abs((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])) / 2, middle = (t) => [0, 1].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3);
const RAISED = ['walk', 'ped', 'ground', 'grass', 'forest'];

test('the quays are asphalt from the street to the water, without a hole', () => {
  const area = (c, ls) => ls.reduce((s, l) => { for (const t of triangles(c, l)) s += size(t); return s; }, 0);
  let more = 0;
  for (const [i, j] of QUAYS) {
    const was = piece(i, j), now = paved(i, j), all = ['asphalt', ...RAISED, 'pitch', 'water', 'rock'];
    assert.ok(Math.abs(area(was, all) - area(now, all)) < 3, `${i}_${j}: ${area(was, all)} m2 were ${area(now, all)}`);
    more += area(now, ['asphalt']) - area(was, ['asphalt']);
    for (const l of RAISED) for (const t of triangles(now, l)) if (size(t) > 0.5) assert.ok(!onQuay(...middle(t)), `${l} at ${middle(t).map((v) => v.toFixed(1))}`);
    for (const t of triangles(now, 'ground')) if (size(t) > 0.5) for (const [x, z] of [middle(t)]) assert.ok(!PAVED.some(([ax, az, bx, , , bz]) => x > ax && x < bx && z > az && z < bz), `no slabs at ${x.toFixed(1)} ${z.toFixed(1)}`);
    for (let k = 0, S = now.s.stuff || []; k < S.length; k += 4) assert.ok(!onQuay(now.ox + S[k] / 50, now.oz + S[k + 1] / 50));
  }
  assert.ok(more > 15000, `${more} m2`);
});
test('there is a kerb wherever paving meets the asphalt of the quays, and none on them', () => {
  const kerbs = [], ends = [], onEnd = (p) => ENDS.some(([ax, az, bx, bz]) => away(...p, [ax, az], [bx, bz]) < 0.05);
  for (const [i, j] of QUAYS) {
    const c = paved(i, j), K = c.s.kerb || [];
    for (let k = 0; k < K.length; k += 4) kerbs.push([[c.ox + K[k] / 50, c.oz + K[k + 1] / 50], [c.ox + K[k + 2] / 50, c.oz + K[k + 3] / 50]]);
    for (const l of RAISED) for (const t of triangles(c, l)) for (let e = 0; e < 3; e++) if (onEnd(t[e]) && onEnd(t[(e + 1) % 3])) ends.push([t[e], t[(e + 1) % 3]]);
  }
  const quay = kerbs.filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.1 && [0.1, 0.5, 0.9].every((t) => onQuay(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) && !(onEnd(a) && onEnd(b)));
  assert.deepEqual(quay, []);
  // the ends: every metre of paving there has its kerb
  for (const [ax, az, bx, bz] of ENDS) {
    let raised = 0, kerbed = 0;
    for (const [x, z] of metres([ax, az, bx, bz])) {
      const on = (list) => list.some(([a, b]) => away(...a, [ax, az], [bx, bz]) < 0.05 && away(...b, [ax, az], [bx, bz]) < 0.05 && away(x, z, a, b) < 0.05);
      if (on(ends)) raised++, on(kerbs) && kerbed++;
    }
    assert.ok(raised > 5 && kerbed === raised, `${kerbed} of ${raised} m at ${ax} ${az}`);
  }
});
test('masts, lorries, cars and passengers on the quays stand on them, clear of the streets and of one another', () => {
  const round = [...MASTS.map(([x, z]) => [x, z, 0.8]), ...[LANES.x[0] - 2, LANES.x[2] + 2].map((x) => [x, LANES.gantry, 0.3]), ...QUEUE.map(([, x, z]) => [x, z, 0.3])], long = footprints().filter((r) => onQuay(...r[0]));
  const within = ([x, z], r) => r.reduce((odd, a, i) => { const b = r[(i + 1) % r.length]; return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
  let waiting = 0;
  for (const [i, j] of QUAYS) {
    const c = paved(i, j), S = c.s.cars || [], had = (piece(i, j).s.cars || []).length;
    for (let k = had; k < S.length; k += 4) {
      const x = c.ox + S[k] / 50, z = c.oz + S[k + 1] / 50, u = [Math.cos(S[k + 2] / 1000), Math.sin(S[k + 2] / 1000)];
      waiting++, long.push([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [x + u[0] * a * 2.3 - u[1] * b * 0.9, z + u[1] * a * 2.3 + u[0] * b * 0.9]));
    }
    assert.ok((paved(i, j, false).s.cars || []).length <= S.length);
  }
  assert.ok(waiting > 15 && LORRIES.length === 4);
  round.forEach(([x, z, r], k) => {
    assert.ok(onQuay(x, z), `${x} ${z}`), assert.ok(street(x, z) > r + 0.6, `${x} ${z}: ${street(x, z).toFixed(2)} m from the street`);
    for (const o of round.slice(k + 1)) assert.ok(Math.hypot(o[0] - x, o[1] - z) > r + o[2], `${x} ${z} and ${o}`);
    for (const q of long) assert.ok(!within([x, z], q) && Math.min(...q.map((a, e) => away(x, z, a, q[(e + 1) % 4]))) > r, `${x} ${z} in ${q[0]}`);
  });
  long.forEach((q, k) => { for (const o of long.slice(k + 1)) for (const p of metres([...q, q[0]].flat())) assert.ok(!within(p, o), `${p} in ${o[0]}`); });
  for (const q of long) for (const [x, z] of metres([...q, q[0]].flat())) assert.ok(onQuay(x, z) && street(x, z) > 0.8);
});
test('nobody stands higher than the asphalt there, and behind the street the pavement is as high as before', () => {
  for (const [, x, z] of QUEUE) assert.equal(nav.offRoad(x, z), false);
  assert.equal(nav.offRoad(-8649, 3040), true); // before the terminal
  assert.equal(nav.offRoad(-8155, 3060), true); // the promenade of Ακτή Καλλιμασιώτη
  assert.equal(onQuay(0, 0), false);
});
test('the light of a mast hangs where its lamps are', () => {
  const all = QUAYS.flatMap(([i, j]) => masts(X0 + i * CHUNK, Z0 + j * CHUNK, () => 2));
  assert.equal(all.length, MASTS.length);
  for (const m of all) assert.ok(m.length === 7 && Math.abs(height(m[3]) - MAST) < 1);
});
for (const [name, x, z] of [['Pasalimani clock', -7552.6, 4034.8], ['Papanikolis', -7809.2, 4770.1]]) test(`only the tree inside the ${name} is removed`, () => {
  const [i, j] = pieceOf(x, z), { ox, oz, s } = piece(i, j), kept = [];
  for (let k = 0; k < s.trees.length; k += 4) {
    if (Math.hypot(ox + s.trees[k] / 50 - x, oz + s.trees[k + 1] / 50 - z) > 1) kept.push(...s.trees.slice(k, k + 4));
  }
  assert.equal(kept.length, s.trees.length - 4);
  assert.deepEqual([...paved(i, j).s.trees], kept);
});
test('no tree stands on the lion or before the columns of the theatre, and the other quays are paved without a hole', () => {
  const trees = (c, [x, z, r]) => { const T = c.s.trees || []; let n = 0; for (let k = 0; k < T.length; k += 4) n += Math.hypot(c.ox + T[k] / 50 - x, c.oz + T[k + 1] / 50 - z) < r; return n; };
  assert.ok(trees(piece(...pieceOf(...SQUARE)), SQUARE) > 0), assert.equal(trees(paved(...pieceOf(...SQUARE)), SQUARE), 0);
  const [i, j] = pieceOf(...LION);
  assert.equal(trees(paved(i, j), LION), 0);
  assert.equal(paved(i, j).s.trees.length % 4, 0);
  const sum = (c, l) => { let s = 0; for (const t of triangles(c, l)) s += size(t); return s; }, was = piece(i, j), now = paved(i, j);
  assert.ok(sum(now, 'ped') > sum(was, 'ped') + 1000);
  assert.ok(Math.abs(sum(now, 'ped') + sum(now, 'ground') - sum(was, 'ped') - sum(was, 'ground')) < 3);
});
