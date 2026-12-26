// Front yards: a wall only before homes and empty plots, always behind the pavement, with a way to the door.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { CENTRE, pointInRing } from '../../tools/geo.mjs';
import { build, edges, plots, tend, walls, yarded } from './plots.js';

const Q = 1 / 50, at = (f) => new URL(`../../public/map/${f}`, import.meta.url);
/** The ground of a piece of the map. */
function piece(i, j) {
  const buf = fs.readFileSync(at(`c/${i}_${j}.bin`)), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), n = new DataView(ab).getUint32(0, true), T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, s = {};
  for (const [name, [t, off, len]] of Object.entries(JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))).s)) s[name] = new T[t](ab, 4 + n + off, len);
  return s;
}
/** A street from west to east: a pavement three metres wide, bare ground north of it, z from 50 down to 0. */
const slab = (x0, z0, x1, z1) => [Int16Array.from([x0, z0, x1, z0, x1, z1, x0, z1].map((v) => v / Q)), Uint16Array.from([0, 1, 2, 0, 2, 3])];
const street = () => { const [walkP, walkI] = slab(0, 50, 200, 53), [groundP, groundI] = slab(0, 0, 200, 50); return { walkP, walkI, groundP, groundI }; };
/** A house whose front looks at that street, so many metres behind the pavement. The front goes from east to west, as in the map. */
const house = (x, back, more = {}, w = 14) => ({ seed: 11 + x, style: 0, levels: 4, q: 0, homely: true, rings: [[[x + w, 50 - back, 1], [x, 50 - back, 0], [x, 38 - back, 0], [x + w, 38 - back, 0]].map((p, i, a) => (i === 0 ? p : [p[0], p[1], a[i][2]]))], ...more });
const door = (b, len) => len / 2, length = ({ a, z }) => Math.hypot(z[0] - a[0], z[1] - a[1]), all = (list) => list.reduce((n, p) => n + length(p), 0);

test('the edge of a pavement is where bare ground begins, not the kerb', () => {
  const lines = edges(street());
  assert.equal(lines.length, 1);
  assert.ok(lines[0].every(([, z]) => z === 50), JSON.stringify(lines));
});
test('a home that stands back gets a wall along the pavement with a gate at its door', () => {
  const list = plots(street(), [house(60, 5)], { door }), gates = list.filter((p) => p.gate === 1);
  assert.equal(gates.length, 1);
  assert.ok(Math.abs((gates[0].a[0] + gates[0].z[0]) / 2 - 67) < 0.7, `${gates[0].a} ${gates[0].z}`);
  assert.ok(all(list) > 12 && all(list) < 18, `${all(list)}`);
  for (const p of list) assert.ok(p.a[1] < 50 && p.a[1] > 49.5 && p.n[1] < -0.99 && p.deep.every((g) => Math.abs(g - 5) < 0.3), JSON.stringify(p));
  assert.ok(yarded(list)(67, 47) && !yarded(list)(67, 51) && !yarded(list)(100, 47));
});
test('shops, houses at the pavement and whatever stands there keep their front free', () => {
  const none = (b, more = {}) => assert.equal(plots(street(), [b], { door, ...more }).filter((p) => p.a[0] < b.rings[0][0][0] && p.z[0] > b.rings[0][1][0]).length, 0);
  none(house(60, 0.4));
  none(house(60, 5, { homely: false, kept: true }));
  none(house(60, 5, { homely: false, style: 2 }));
  none(house(60, 5, { own: { i: 0, back: 2 } }));
  none(house(60, 5), { others: [[40, 49.5, 100, 49.5]] });
  const list = plots(street(), [house(60, 5)], { door, blocks: [[67, 50, 3.4]] });
  for (const { a, z } of list) for (let t = 0; t <= 1; t += 0.1) assert.ok(Math.hypot(a[0] + (z[0] - a[0]) * t - 67, a[1] + (z[1] - a[1]) * t - 50) > 2.5);
});
test('yards belong to areas where houses stand by themselves; in rows only those well back have one, and between high houses or warehouses nobody', () => {
  const row = (gap, back, more) => plots(street(), Array.from({ length: 8 }, (_, k) => house(20 + k * (14 + gap), back, more)), { door });
  assert.ok(all(row(6, 2)) > 120, 'by themselves, two metres back'); // and the wall goes on between them
  assert.equal(all(row(0, 2)), 0, 'wall to wall, two metres back');
  assert.ok(all(row(0, 4)) > 100, 'wall to wall, four metres back');
  assert.equal(all(row(0, 4, { levels: 7 })), 0, 'the centre');
  assert.equal(all(row(6, 4, { area: 900 })), 0, 'warehouses');
  const rows = Array.from({ length: 8 }, (_, k) => house(20 + k * 14 + (k > 3 ? 20 : 0), 0.4)); // an empty plot between rows that stand at the pavement stays open
  assert.equal(all(plots(street(), rows, { door })), 0);
});
test('on busy streets in such an area most blocks that stand back have flats and no shops, and those near the pavement keep theirs', () => {
  let far = 0, near = 0;
  for (let seed = 0; seed < 200; seed++) for (const back of [5, 2]) { const b = house(60, back, { homely: false, seed }), { homes } = plots(street(), [b], { door }); assert.equal(homes.has(seed), b.homely); back === 5 ? (far += b.homely) : (near += b.homely); }
  assert.ok(far > 130 && far < 170, `${far}`);
  assert.equal(near, 0);
});
test('all of it stands behind the pavements of the real map, in no house, and a slow phone gets the fewest shapes', () => {
  let metres = 0, looks = 0;
  const out = [], count = { fine: 0, plain: 0, poor: 0 };
  for (let i = 1; i < CENTRE.ni; i += 8) for (let j = 1; j < CENTRE.nj; j += 7) {
    if (!fs.existsSync(at(`c/${i}_${j}.bin`))) continue;
    const s = piece(i, j), P = s.walkP, I = s.walkI, list = plots(s, [], { door }), walk = [];
    // no houses at all: then nothing says that anybody has a yard there
    assert.equal(list.length, 0);
    const homes = [];
    for (const line of edges(s)) for (let k = 1; k < line.length; k++) {
      const [a, b] = [line[k - 1], line[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      if (l < 12 || homes.length > 40) continue;
      const m = (u, o) => [a[0] + ((b[0] - a[0]) * u) / l + n[0] * o, a[1] + ((b[1] - a[1]) * u) / l + n[1] * o];
      homes.push({ seed: homes.length * 7 + i, style: 0, levels: 5, q: 0, homely: true, rings: [[[...m(11, 4), 1], [...m(1, 4), 0], [...m(1, 12), 0], [...m(11, 12), 0]]] });
    }
    const real = plots(s, homes, { door });
    for (let k = 0; P && k < I.length; k += 3) { const r = [0, 1, 2].map((e) => [P[I[k + e] * 2] * Q, P[I[k + e] * 2 + 1] * Q]); walk.push([r, Math.min(...r.map((q) => q[0])), Math.max(...r.map((q) => q[0]))]); }
    for (const p of real) {
      metres += length(p);
      assert.ok(length(p) < 40 && p.deep.every((g) => g > 0) && Math.abs(Math.hypot(...p.n) - 1) < 1e-6);
      for (const t of [0.05, 0.5, 0.95]) { // a straight wall cannot follow a bend to the inch
        const q = [0, 1].map((e) => p.a[e] + (p.z[e] - p.a[e]) * t + p.n[e] * 0.25); looks++, walk.some(([r, w, e]) => q[0] > w && q[0] < e && pointInRing(...q, r)) && out.push(`${i}_${j} ${q}`); }
    }
    assert.equal(walls(real).length, real.length);
    for (const [name, fine, poor] of [['fine', true, false], ['plain', false, false], ['poor', false, true]]) {
      const own = (p) => assert.ok(p.every(Number.isFinite)), P = { quad: (a, b, c, d, N, pic) => { [a, b, c, d].forEach(own), assert.ok(pic >= 0), (count[name] += 1); }, box: (c) => { own(c), (count[name] += 5); } };
      build(P, real, () => 1, fine, poor);
    }
    const had = s.trees?.length || 0;
    tend({ s, plots: real }, 0, 0, false);
    assert.equal(s.trees?.length || 0, had, 'weak machines get no more trees');
  }
  assert.ok(out.length < looks * 0.004, `walls on the pavement: ${out.length} of ${looks}: ${out.slice(0, 5)}`); // slivers of a few centimetres that the map has between two pavements
  assert.ok(metres > 500, `${metres | 0} m`);
  assert.ok(count.poor < count.plain * 0.75 && count.plain < count.fine * 0.7, JSON.stringify(count));
});
