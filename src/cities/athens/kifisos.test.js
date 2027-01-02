// The motorway beside the Kifisos: its rails, boards and glass are where the lanes of today are, none of it stands in a lane, and there is nothing but concrete between it and the river.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { everything } from '../../../tools/delta-signs.mjs';
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { rails, write } from '../../../tools/kifisos.mjs';
import { liftAt, onStreet } from '../../game/decks.js';
import { RAILS } from './dividers.js';
import { GANTRIES, GLASS, INNER } from './kifisos-map.js';
import { between, build, lanes, tend, walls } from './kifisos.js';
import { RIVERS, spot, tend as river } from './rivers.js';

const nav = everything(), r = RIVERS.find((v) => v.name === 'Κηφισός'), Q = 1 / 50, { abs, floor, hypot, max, min } = Math;
/** How far a place is from the next lanes on its level: below 0 in them. */
const kerb = (x, z, up = 0) => min(...[...new Set([...nav.hash.query(x - 30, z - 30, x + 30, z + 30)].map(({ e }) => e))].filter((e) => e.cls < 7).map((e) => { const [d, s] = onStreet(e, x, z); return abs(liftAt(e, s) - up) > 2.5 ? 99 : d - e.hw; }), 99);
function load(k) {
  const f = ['south', 'map'].map((n) => new URL(`../../../public/${n}/c/${k}.bin`, import.meta.url)).find((u) => fs.existsSync(u));
  if (!f) return null;
  const b = fs.readFileSync(f), n = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + n)), s = {}, T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array, i4: Int32Array, u1: Uint8Array, i1: Int8Array, f4: Float32Array }, [i, j] = k.split('_').map(Number);
  for (const [q, [t, off, len]] of Object.entries(head.s)) s[q] = new T[t](b.buffer.slice(b.byteOffset + 4 + n + off, b.byteOffset + 4 + n + off + len * T[t].BYTES_PER_ELEMENT));
  return { ...head, s, ox: X0 + i * CHUNK, oz: Z0 + j * CHUNK, i, j };
}
const area = (P, I) => { let s = 0; for (let k = 0; k < (I?.length || 0); k += 3) { const [a, b, c] = [I[k] * 2, I[k + 1] * 2, I[k + 2] * 2]; s += abs((P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[c] - P[a])) / 2; } return s * Q * Q; };
const on = (P, I, x, z) => { for (let k = 0; k < (I?.length || 0); k += 3) { let t = 0; for (let e = 0; e < 3; e++) { const a = I[k + e] * 2, b = I[k + ((e + 1) % 3)] * 2; t += (P[b] - P[a]) * (z - P[a + 1]) - (P[b + 1] - P[a + 1]) * (x - P[a]) >= 0 ? 1 : -1; } if (abs(t) === 3) return true; } return false; };

test('all of it belongs to the lanes of today: node --import tsx tools/kifisos.mjs, then tools/dividers.mjs', () => {
  assert.equal(fs.readFileSync(new URL('./kifisos-map.js', import.meta.url), 'utf8').replace(/\r/g, ''), write(nav));
  const all = new Set(Object.entries(RAILS).flatMap(([k, l]) => { const [i, j] = k.split('_').map(Number); return l.filter(([kind]) => !(kind & 2)).flatMap(([, ...v]) => v.flatMap((_, q) => (q % 2 ? [] : `${Math.round((X0 + i * CHUNK) * 100 + v[q])} ${Math.round((Z0 + j * CHUNK) * 100 + v[q + 1])}`))); }));
  const near = ([x, z]) => [-1, 0, 1].some((a) => [-1, 0, 1].some((b) => all.has(`${Math.round(x * 100) + a} ${Math.round(z * 100) + b}`)));
  for (const { pts } of rails(nav)) for (const p of pts) assert.ok(near(p), `no rail at ${p}`);
});

test('no rail, post or glass stands in a lane, and no rail closes a street that comes in or leaves', () => {
  const all = rails(nav);
  assert.ok(all.length > 20);
  for (const { pts } of all) for (let k = 1; k < pts.length; k++) {
    const [a, b] = [pts[k - 1], pts[k]], n = Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 2);
    for (let q = 0; q <= n; q++) { const x = a[0] + ((b[0] - a[0]) * q) / n, z = a[1] + ((b[1] - a[1]) * q) / n; assert.ok(kerb(x, z) > 0.1, `${x}, ${z}: ${kerb(x, z)}`); }
  }
  for (const [x, z, a, up, left, right] of GANTRIES) for (const o of [-left, right]) { const p = [x / 10 - (Math.sin(a / 1000) * o) / 100, z / 10 + (Math.cos(a / 1000) * o) / 100]; assert.ok(kerb(...p, up / 100) > 0.35, `post at ${p}: ${kerb(...p, up / 100)}`); }
  for (const g of GLASS) for (let k = 0; k < g.length; k += 3) assert.ok(g[k + 2] > 150 && kerb(g[k] / 10, g[k + 1] / 10, g[k + 2] / 100) > 0.1);
});

test('between the lanes and the river there is concrete, with nothing on it, and every lane is still there', () => {
  const keys = new Set(INNER.flatMap(([s]) => [-15, 0, 15].map((o) => spot(r, s, o))).map(([x, z]) => `${floor((x - X0) / CHUNK)}_${floor((z - Z0) / CHUNK)}`));
  let bare = 0;
  for (const c of [...keys].map(load).filter(Boolean)) {
    river(c, c.i, c.j, true);
    const road = area(c.s.asphaltP, c.s.asphaltI);
    tend(c, c.i, c.j, true);
    assert.ok(abs(area(c.s.asphaltP, c.s.asphaltI) - road) < 1);
    bare += area(c.s.ledgeP, c.s.ledgeI);
    for (const kind of ['trees', 'stuff', 'cars']) for (let k = 0; k < (c.s[kind]?.length || 0); k += 4) assert.ok(!between(c.ox + c.s[kind][k] * Q, c.oz + c.s[kind][k + 1] * Q), `${kind} on the concrete`);
    for (const [at] of INNER) for (const side of [0, 1]) {
      const s = at + 4, o = (lanes(s, side) - 0.8) * (side ? 1 : -1), [x, z] = spot(r, s, o), u = (x - c.ox) / Q, v = (z - c.oz) / Q;
      if (s < 125 || s > 1355 || abs(s - 1050) < 12 || u < 9 || v < 9 || u > CHUNK / Q - 9 || v > CHUNK / Q - 9) continue;
      assert.ok(['ledge', 'bed', 'asphalt'].some((l) => on(c.s[l + 'P'], c.s[l + 'I'], u, v)), `${s} ${o}: no concrete`);
    }
  }
  assert.ok(bare > 6000, `${bare}`);
  assert.ok(lanes(600, 0) > 12 && lanes(600, 1) > 12 && !lanes(5000, 0));
});

test('the boards and the glass are built, and what is built stays small', () => {
  let boxes = 0;
  const P = { box: (...a) => { assert.ok(a.flat().every((v) => typeof v === 'number' && !Number.isNaN(v))); boxes++; }, thin: () => boxes++, quad: () => boxes++ };
  for (const [x, z] of [...GANTRIES, [GLASS[0][0], GLASS[0][1]]]) { const i = floor((x / 10 - X0) / CHUNK), j = floor((z / 10 - Z0) / CHUNK); boxes = 0, build(P, i, j, () => 0, true), walls(i, j); assert.ok(boxes > 5 && boxes < 700, `${boxes}`); }
  assert.ok(max(...GLASS.map((g) => g.length)) < 300);
});
