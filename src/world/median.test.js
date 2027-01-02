// The guard rails down the middle of the wide avenues: where they run, what they leave open, and that no cab gets through.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHUNK, Hash, X0, Z0 } from '../../tools/geo.mjs';
import { dividers, everything, pieces } from '../../tools/dividers.mjs';
import { Car } from '../cab/drive.js';
import { liftAt, onStreet } from '../game/decks.js';
import { NARROW } from '../cities/athens/narrow.js';
import { Way } from '../game/way.js';
import { between } from './between.js';
import { RAILS } from '../cities/athens/dividers.js';
import { bars, clear, draw, hedges, palms, rails } from './median.js';

const nav = everything(), H = () => 0, keys = Object.keys(RAILS).map((k) => k.split('_').map(Number));
const all = keys.flatMap(([i, j]) => rails(i, j)), parts = all.flatMap(({ red, pts }) => pts.slice(1).map((b, k) => ({ red, a: pts[k], b, len: Math.hypot(b[0] - pts[k][0], b[1] - pts[k][1]) })));
const steps = parts.flatMap(({ a, b, len, red }) => Array.from({ length: Math.ceil(len / 3) }, (_, k, n = Math.ceil(len / 3)) => ({ red, x: a[0] + ((b[0] - a[0]) * (k + 0.5)) / n, z: a[1] + ((b[1] - a[1]) * (k + 0.5)) / n, up: a[2] + ((b[2] - a[2]) * (k + 0.5)) / n, dx: (b[0] - a[0]) / len, dz: (b[1] - a[1]) / len })));

test('the rails are those of the map as it is now', () => {
  const { runs, into } = dividers(nav);
  assert.deepEqual(pieces(runs), RAILS, 'after a change of the streets: node tools/dividers.mjs');
  assert.deepEqual([...into].filter(([, m]) => m > 0.1).sort((a, b) => a[0] - b[0]).map(([i, m]) => [i, Math.round(m * 100)]), NARROW);
});

test('Συγγρού is divided nearly from one end to the other', () => {
  const far = parts.filter((p) => p.red).reduce((s, p) => s + p.len, 0);
  assert.ok(far > 4200 && far < 4600, `${Math.round(far)} m`);
});

test('no street that crosses is closed', () => {
  const shut = new Set();
  for (const { a, b } of parts) for (const { e, k } of nav.hash.query(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]))) {
    if (e.cls > 5) continue;
    const [p, q] = [e.pts[k - 1], e.pts[k]], side = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]);
    if (side(a, b, p) * side(a, b, q) >= 0 || side(p, q, a) * side(p, q, b) >= 0) continue;
    if (Math.abs(liftAt(e, onStreet(e, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)[1]) - (a[2] + b[2]) / 2) < 2) shut.add(`${nav.names[e.name]?.[0]} ${e.i} at ${p.map(Math.round)}`);
  }
  assert.deepEqual([...shut], []);
});

test('the cars keep off them', () => {
  const near = new Map();
  for (const { x, z, up, dx, dz } of steps) for (const { e } of nav.hash.query(x - 16, z - 16, x + 16, z + 16)) {
    if (e.cls > 5) continue;
    const [d, s] = onStreet(e, x, z);
    if (d > e.hw + 1 || s < 1 || s > e.len - 1 || Math.abs(liftAt(e, s) - up) > 2) continue;
    const [cx, cz, ux, uz] = nav.at(e, s), across = (z - cz) * ux - (x - cx) * uz;
    if (Math.abs(ux * dx + uz * dz) < 0.9) continue;
    for (const o of [...e.fwd, ...e.bwd.map((v) => -v)]) if (Math.abs(o - across) < 1.05) near.set(e.i, `${nav.names[e.name]?.[0]} ${e.i}: ${Math.abs(o - across).toFixed(2)} m at ${Math.round(x)},${Math.round(z)}`);
  }
  assert.deepEqual([...near.values()], []);
});

test('no cab gets through, however fast and on however slow a phone', () => {
  const cross = (rail) => {
    const lines = new Hash(12);
    if (rail) for (let x = -200; x < 200; x += 20) lines.insert(x, 0, x + 20, 0, [x, 0, x + 20, 0, 0.98, -0.5]);
    const city = { H, rocks: null, around: () => [{ rails: lines, walls: new Hash(12) }] };
    let over = 0, n = 0;
    for (const dt of [1 / 60, 0.06]) for (const deg of [15, 40, 65, 90]) for (const v of [8, 16, 25, 40]) for (let off = 0; off < 1; off += 0.25) {
      const c = new Car(city, null), h = (-deg * Math.PI) / 180, run = 3 / Math.sin(-h) + 2.2 + off;
      c.place(-Math.cos(h) * run, -Math.sin(h) * run, h), (c.v = v);
      for (let t = 0; t < 2; t += dt) c.update(dt, { gas: 1, brake: 0, steer: 0 }, 0, []);
      n++, (over += c.z < 0);
    }
    return over / n;
  };
  assert.equal(cross(true), 0);
  assert.equal(cross(false), 1);
});

/** The city as a cab meets it, with all rails at once and nothing else. */
const lines = new Hash(12), city = { H, rocks: null, around: () => [{ rails: lines, walls: new Hash(12) }], barred: (...way) => between(lines, ...way) };
for (const k of keys) { const B = bars(...k, H); for (let q = 0; q < B.length; q += 6) { const [a, b, c, d, from, to] = B.subarray(q, q + 6); lines.insert(Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d), [a, b, c, d, to, from]); } }

test('the passenger never takes the other side for the street that the cab is on, not even when it drives against the traffic', () => {
  const ways = new Way(nav, [['x', 'x', 9e6, 9e6]], city);
  const nobody = ({ x, z }) => [...nav.hash.query(x - 14, z - 14, x + 14, z + 14)].every(({ e }) => { const [d, s] = onStreet(e, x, z); return d > 20 || city.barred(x, z, ...nav.at(e, s)); });
  let n = 0, wrong = 0;
  for (const { x, z, up, dx, dz } of steps.filter((_, k) => k % 5 === 0)) for (const s of [1, -1]) for (const deg of [0, 40, 180]) {
    const me = { x: x - dz * 1.2 * s, z: z + dx * 1.2 * s, h: Math.atan2(dz * s, dx * s) + (deg * Math.PI) / 180, deck: up }, hit = ways.here(me);
    // between two rails, as on the concrete beside the Kifisos, there is no street that one could be on
    if (nobody(me)) continue;
    n++, (wrong += city.barred(me.x, me.z, ...nav.at(hit.e, hit.s)));
  }
  assert.ok(wrong < n * 0.003, `${wrong} of ${n}`);
});

test('a cab that has run into a rail gets free again', () => {
  const some = steps.filter((p, k) => k % 97 === 0 && !p.up);
  assert.ok(some.length > 80);
  for (const [k, { x, z, dx, dz }] of some.entries()) {
    const s = k & 1 ? 1 : -1, c = new Car(city, null), go = (secs, input) => { const from = [c.x, c.z]; let far = 0; for (let t = 0; t < secs; t += 1 / 30) c.update(1 / 30, { gas: 0, brake: 0, steer: 0, ...input }, 0, []), (far = Math.max(far, Math.hypot(c.x - from[0], c.z - from[1]))); return far; };
    c.place(x - dz * 3 * s, z + dx * 3 * s, k * 0.7);
    go(3, { gas: 1, steer: (k % 3) - 1 }), go(2, { brake: 1 });
    assert.ok(go(3, { brake: 1 }) > 2 || go(3, { gas: 1 }) > 2, `stuck at ${Math.round(c.x)},${Math.round(c.z)}`);
  }
});

test('what a car runs into is what one sees', () => {
  for (const [i, j] of keys) {
    const B = bars(i, j, H), seen = [];
    draw(i, j, H, true, (...q) => seen.push(q));
    assert.equal(B.length / 12, rails(i, j).reduce((s, r) => s + r.pts.length - 1, 0));
    for (const [a, b, c, d, n, col] of seen) {
      const u = [0, 1, 2].map((k) => b[k] - a[k]), v = [0, 1, 2].map((k) => d[k] - a[k]), face = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      assert.ok(face[0] * n[0] + face[1] * n[1] + face[2] * n[2] > 0, 'every face looks out');
      assert.ok([...a, ...b, ...c, ...d].every(Number.isFinite) && col > 0);
    }
  }
});

const grown = keys.flatMap(([i, j]) => { const c = { s: {} }; palms(c, i, j); return Array.from({ length: (c.s.trees?.length || 0) / 4 }, (_, k) => [X0 + i * CHUNK + c.s.trees[k * 4] / 50, Z0 + j * CHUNK + c.s.trees[k * 4 + 1] / 50, c.s.trees[k * 4 + 2]]); });
test('palms stand on Συγγρού from Πάντειο to the sea, in one row', () => {
  const n = grown.filter(([, z, kind]) => z > 2200 && kind === 4).length;
  assert.ok(n > 150 && n < 330, `${n} palms`);
});

/** Is x, z between the two sides of Αλεξάνδρας? */
const alexandras = ([x, z]) => [...nav.hash.query(x - 9, z - 9, x + 9, z + 9)].some(({ e }) => nav.names[e.name]?.[0] === 'Αλεξάνδρας');
test('Αλεξάνδρας has its hedge from the park to Κηφισίας, with trees in it, and its lanes stay where they were', () => {
  const run = all.filter((r) => r.green && r.pts.every(alexandras)), xs = run.flatMap((r) => r.pts.map(([x]) => x)), far = run.reduce((s, { pts }) => s + pts.slice(1).reduce((t, b, k) => t + Math.hypot(b[0] - pts[k][0], b[1] - pts[k][1]), 0), 0);
  assert.ok(far > 1700 && far < 2100 && Math.min(...xs) < -90 && Math.max(...xs) > 2300, `${Math.round(far)} m from ${Math.min(...xs)} to ${Math.max(...xs)}`);
  assert.deepEqual(NARROW.filter(([i]) => nav.names[nav.edges[i].name]?.[0] === 'Αλεξάνδρας'), []);
  const trees = grown.filter(alexandras);
  assert.ok(trees.filter((t) => t[2] === 4).length > 10 && trees.filter((t) => t[2] === 3).length > 10, `${trees.length} trees`);
  for (const [x, z] of trees) for (const { e } of nav.hash.query(x - 9, z - 9, x + 9, z + 9)) assert.ok(e.cls > 5 || onStreet(e, x, z)[0] > e.hw - 0.1, `a tree on the road at ${Math.round(x)},${Math.round(z)}`);
});

test('a hedge grows on Αμφιθέας, Ελευθερίας, Αλίμου and Αλεξάνδρας, and its leaves hide what is drawn from afar', () => {
  const far = all.filter((r) => r.green).reduce((s, { pts }) => s + pts.slice(1).reduce((t, b, k) => t + Math.hypot(b[0] - pts[k][0], b[1] - pts[k][1]), 0), 0);
  assert.ok(far > 6000 && far < 8400, `${Math.round(far)} m`);
  const green = keys.filter((k) => rails(...k).some((r) => r.green));
  for (const [i, j] of green) for (const fine of [true, false]) {
    const leaves = [], body = [];
    hedges({ quad: (a, b, c, d, n) => leaves.push([a, b, c, d, n]) }, i, j, H, fine);
    draw(i, j, H, fine, (...q) => body.push(q));
    for (const [a, b, , d, n] of leaves) {
      const u = [0, 1, 2].map((k) => b[k] - a[k]), v = [0, 1, 2].map((k) => d[k] - a[k]);
      assert.ok((u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] > 0, 'every face looks out');
      assert.ok([...a, ...b, ...d].every((w) => Number.isFinite(w) && w > -35 && w < CHUNK + 35), 'measured from the corner of its piece');
    }
    assert.ok(leaves.length > 2 && Math.max(...leaves.flatMap((q) => q.slice(0, 4).map((p) => p[1]))) < 1.3, 'one sees over it');
    if (rails(i, j).every((r) => r.green)) assert.ok(Math.max(...body.flatMap((q) => q.slice(0, 4).map((p) => p[1]))) < Math.max(...leaves.flatMap((q) => q.slice(0, 4).map((p) => p[1]))));
  }
});

test('nobody has left a scooter on an island, and those along the pavement are still there', () => {
  const [i, j] = keys[0], { a, b, len } = parts.find((p) => p.len > 20 && [p.a, p.b].every(([x, z]) => Math.floor((x - X0) / CHUNK) === i && Math.floor((z - Z0) / CHUNK) === j));
  const at = (o, type) => [Math.round(((a[0] + b[0]) / 2 - ((b[1] - a[1]) / len) * o - X0 - i * CHUNK) * 50), Math.round(((a[1] + b[1]) / 2 + ((b[0] - a[0]) / len) * o - Z0 - j * CHUNK) * 50), 0, type];
  const c = { s: { stuff: Int16Array.of(...at(0.2, 0), ...at(3, 0), ...at(12, 0), ...at(0.3, 2), ...at(3, 2), ...at(2, 5)) } };
  clear(c, i, j);
  assert.deepEqual(Array.from(c.s.stuff), [...at(12, 0), ...at(3, 2), ...at(2, 5)]);
});
