import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { bridged, packed, rows, squares, standing, DOOR, NEXT, REACH } from '../../tools/poles.mjs';
import { everything } from '../../tools/dividers.mjs';
import { pointInRing } from '../../tools/geo.mjs';
import { onStreet } from '../game/decks.js';
import { block, piece, poles, polesIn, read, ready } from './poles.js';
import { KOLONAKI, PLAKA, quarter } from './quarters.js';
import { columns, waiting, waits } from './unfinished.js';

const file = fs.readFileSync(new URL('../cities/athens/poles.bin', import.meta.url)), buf = file.buffer.slice(file.byteOffset, file.byteOffset + file.length), nav = everything(), stand = standing(nav), all = [...read(buf).values()].flat(), wood = all.filter((p) => p.r);

test('the poles belong to the map as it is: if not, run tools/poles.mjs again', () => {
  const list = new Int16Array(buf);
  assert.ok(Buffer.from(Int16Array.from(rows(nav, stand).flatMap(packed)).buffer).equals(file), 'run node tools/poles.mjs');
  assert.ok(wood.length > 50000 && wood.length < 160000, `${wood.length}`);
  assert.equal(wood.filter(({ x, z }) => Math.hypot(x, z) < 1000 || [KOLONAKI, PLAKA].includes(quarter(x, z))).length, 0, 'none where the cables lie under the street');
  const own = [...squares(list)].flatMap(([k, row]) => [...read(Int16Array.from(row).buffer).values()].flat().filter((p) => p.r && block(p.x, p.z) === k));
  assert.equal(own.length, wood.length, 'each in the square that it stands in, once');
  for (const [k, row] of squares(list)) assert.ok(row.length < 20000, `${k}: ${row.length * 2} bytes`);
});

test('they stand at the kerb, look at their street, and no cable is too long', () => {
  let away = 0; // on a hairpin bend one may
  for (const { x, z, r, next } of wood.filter((_, k) => k % 11 === 0)) {
    const near = [...nav.hash.query(x - 12, z - 12, x + 12, z + 12)].filter(({ e }) => e.cls <= 6).map(({ e }) => [onStreet(e, x, z)[0] - e.hw, e]).sort((a, b) => a[0] - b[0])[0];
    assert.ok(near[0] > 0.15 && near[0] < 0.6, `${x} ${z}: ${near[0]} m from the asphalt`);
    if (onStreet(near[1], x + r[0], z + r[1])[0] > near[0] + near[1].hw - 0.4) away++;
    if (next) { const l = Math.hypot(next[0] - x, next[1] - z); assert.ok(l > NEXT && l <= REACH + 0.2, `${l} m`); }
  }
  assert.ok(away < 18, `${away} look away`);
});

test('no cable goes through a bridge, where it would lie on the road up there', () => {
  assert.deepEqual(all.filter((p) => p.next && bridged(nav, [p.x, p.z], p.next)).map((p) => [p.x, p.z]), []);
});

test('none stands before a front door, in a house or through a balcony', () => {
  const doors = [], through = [];
  for (const { x, z } of wood) {
    if ([...stand.doors.query(x, z, x, z)].some(([a, b, c, s]) => Math.abs((x - a) * c + (z - b) * s) < DOOR[0] - 0.1 && Math.abs((z - b) * c - (x - a) * s) < DOOR[1] - 0.1)) doors.push([x, z]);
    if ([...stand.houses.query(x, z, x, z)].some((h) => pointInRing(x, z, h.ring))) through.push([x, z]);
  }
  assert.deepEqual([doors.slice(0, 3), through.slice(0, 3)], [[], []]);
});

test('cables hang clear of lorries, go to a few houses, and a piece without its list has none', async () => {
  const flat = () => 0, load = async (name) => { const at = await import(`./poles.js?${name}`); return at; };
  await ready(async () => { throw new Error('gone'); }, 0, 0);
  assert.equal(polesIn(0, 0).length, 0);
  const again = await load('again'), row = Int16Array.from([1, 1, 3, 90, 90, 330, 0, 330, 0, 1, 1, 1002, 90, 90, 0, 300]);
  await again.ready(async (path, as, of) => (assert.match(path, /^pieces\/poles\/-?\d+_-?\d+\.bin$/), of(row.buffer)), ...piece(0, 0));
  assert.deepEqual(again.polesIn(0, 0).map((p) => [p.x, p.z, p.next]), [[10, 10, [43, 10]], [43, 10, [76, 10]], [76, 10, undefined]]);
  const house = { style: 1, seed: 3, y: 0, top: 4, rings: [[[14, 13, 1], [6, 13, 1], [6, 22, 0], [14, 22, 0]]] }, houses = [house, { ...house, seed: 4 }, { ...house, seed: 5, style: 6 }];
  const draw = (...a) => { const P = { quad() {}, box: () => P.n++, thin: () => P.n++, n: 0 }, W = again.poles(P, houses, 0, 0, flat, ...a); return { W, n: P.n }; };
  const [fine, phone, few] = [draw(true), draw(false), draw(false, true)];
  for (const { W } of [fine, phone, few]) {
    assert.equal(W.length % 6, 0);
    assert.ok(W.every(Number.isFinite) && W.every((v, k) => k % 3 !== 1 || v > 3.4));
    for (let k = 0; k < W.length; k += 6) if (W[k] > 15) assert.ok(W[k + 1] > 4.9, `${W[k + 1]} m over the street`);
  }
  assert.ok(few.W.length < phone.W.length / 2 && phone.W.length < fine.W.length, `${few.W.length} ${phone.W.length} ${fine.W.length}`);
  assert.ok(few.n <= 6 && few.n <= phone.n && phone.n < fine.n, `${few.n} ${phone.n} ${fine.n}`);
  // where a pole was taken away, the cables of its row go on
  again.fell(0, 0, (x) => x === 43);
  const less = draw(false, true);
  assert.equal(again.polesIn(0, 0).length, 2), assert.ok(less.n < few.n), assert.equal(less.W.length, few.W.length);
});

test('on roofs that wait the columns stand within the walls, seldom in the centre, and phones have few', () => {
  const b = (seed, more) => ({ style: 0, levels: 2, area: 90, seed, top: 6, y: 0, up: [], rings: [[[0, 0, 1], [9, 0, 2], [9, 10, 0], [0, 10, 0]]], ...more }), share = (...a) => Array.from({ length: 2000 }, (_, k) => waits(b(k), ...a)).filter(Boolean).length / 2000;
  assert.ok(share(-7000, false) > 0.3 && share(-7000, false) < 0.4 && share(0, true) < 0.09);
  for (const no of [{ style: 1 }, { levels: 5 }, { area: 900 }, { up: [1] }, { kept: true }]) assert.ok(!waits(b(1, no), -7000, false));
  const count = (fine) => { let n = 0; waiting({ quad: () => n++, box: () => (n += 5), thin: () => (n += 3) }, b(1), fine); return n; };
  assert.ok(count(true) > 60 && count(false) < count(true) / 2.5, `${count(false)} of ${count(true)}`);
  for (const fine of [true, false]) for (const [x, z] of columns(b(1), fine)) assert.ok(x > 0.2 && x < 8.8 && z > 0.2 && z < 9.8);
});
