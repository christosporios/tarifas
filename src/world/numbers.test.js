import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fill, numbers as all, pieces } from '../../tools/numbers.mjs';
import { inCity, inPublic, says, whole } from '../../tools/whole.mjs';
import { Nav } from '../game/nav.js';
import { SHEETS } from '../game/sheets.js';
import { layer } from './grounds.js';
import { fronts, nth, numbers, plate, plates, read, square } from './numbers.js';
import { quarterPictures } from './quarter-pictures.js';
import { PIC } from './quarters.js';

const { RIM = {} } = await says('rim-map.js'), rim = existsSync(inCity('rim.bin')) && readFileSync(inCity('rim.bin'));
const map = whole(), nav = new Nav().read(map.graph, map.places), told = {}, list = [...pieces({ inPublic, sheets: SHEETS, rim, RIM })], files = all(nav, list, told);
const line = (...no) => no.map((n, k) => ({ s: k * 13, no: n })), run = (odd, ...no) => { const l = line(...no); fill(l, odd, (s) => 1 + (2 * s) / 13); return l.map((h) => h.no); };

test('between two that are known come those that fit, and never one twice while there are enough', () => {
  assert.deepEqual(run(1, 0, 0, 0), [1, 3, 5]);
  assert.deepEqual(run(0, 0, 0, 0), [2, 4, 6]);
  assert.deepEqual(run(1, 21, 0, 0, 27), [21, 23, 25, 27]);
  assert.deepEqual(run(0, 0, 0, 6, 0), [2, 4, 6, 8]);
  assert.deepEqual(run(1, 7, 0, 9), [7, 9, 9], 'a house more than there are numbers has that of its neighbour');
  assert.deepEqual(run(1, 0, 0, 0, 3), [1, 1, 3, 3]);
  assert.deepEqual(run(1, 11, 0, 4, 0, 15), [11, 13, 4, 13, 15], 'one that is out of order stays, and nobody goes by it');
});

test('nearly every front has one, tens of thousands have that of the map, and no number is everywhere', () => {
  const has = told.walls.filter((w) => w.house?.no), count = new Map();
  for (const w of has) count.set(w.house.no, (count.get(w.house.no) || 0) + 1);
  assert.ok(has.length > told.walls.length * 0.98, `${told.walls.length - has.length} of ${told.walls.length} have none`);
  assert.ok(told.used > 40000, `${told.used}`);
  assert.ok(Math.max(...count.values()) < has.length * 0.05 && count.get(27) < has.length * 0.02);
  for (const w of has) assert.ok(w.house.no > 0 && w.house.no < 1000 && Number.isInteger(w.house.no));
});

test('they go up along a street, odd on one side and even on the other', () => {
  let up = 0, steps = 0, kin = 0, sides = 0;
  for (const { H } of told.list) for (const side of [1, -1]) {
    const l = H.filter((h) => h.side === side), odd = l.filter((h) => h.no % 2).length;
    for (let k = 1; k < l.length; k++) steps++, (up += l[k].no >= l[k - 1].no);
    if (l.length > 3) sides++, (kin += Math.max(odd, l.length - odd) > 0.9 * l.length);
  }
  assert.ok(up > steps * 0.98, `${up} of ${steps}`);
  assert.ok(kin > sides * 0.97, `${kin} of ${sides}`);
});

test('a known address is on its own house: 57 Patision is where the map has it', () => {
  const [, , , , , px, pz] = nav.places.addresses.find((a) => nav.names[a[0]][0] === 'Πατησίων' && a[1] === '57'), at = (w) => Math.hypot(w.x - px / 10, w.z - pz / 10);
  assert.ok(told.walls.some((w) => w.house?.no === 57 && w.house.real && at(w) < 30));
});

/** How many fronts chunk.worker.js counts in a piece. */
function count(B) {
  let walls = 0;
  for (let p = 0; p < B.length; ) {
    let rings = B[p + 5];
    for (p += 6; rings--; ) { const m = B[p++], from = p; for (let k = 0; k < m; k++, p += 3) { const e = from + ((k + 1) % m) * 3; walls += fronts(B[p], B[p + 1], B[e], B[e + 1], B[p + 2]); } }
  }
  return walls;
}
test('a page finds those of every piece again, in the order of its walls, and goes on without them', async () => {
  const get = async (path, as, open) => { const v = files.get(path.slice(7, -4)); return open(v.buffer.slice(v.byteOffset, v.byteOffset + v.length)); };
  for (const [k, [sheet, i, j, B]] of list.entries()) {
    const walls = count(B), got = walls && (await numbers(get, sheet, i, j)), mine = told.at[k][3];
    if (walls) assert.ok(got.length === walls && mine.every((w, n) => got[n] === (w.house?.no || 0)), `${sheet} ${i} ${j}: ${got.length} for ${walls} walls`);
  }
  assert.equal(await numbers(async () => { throw new Error('gone'); }, 'south', 99, 99), undefined);
  const seen = new Set();
  for (let a = -4; a < 4; a++) for (let b = -4; b < 4; b++) seen.add(square('map', a, b) + ' ' + nth(a, b));
  assert.equal(seen.size, 64);
  assert.equal(read(new ArrayBuffer(0)).size, 0);
});

test('a plate is two triangles, with three digits four, and its picture is there', () => {
  const P = { quads: [], quad(...q) { this.quads.push(q); return this; }, part(...p) { this.quads.at(-1).push(p); } }, at = (u, o, y) => [u, y, -o];
  plate(P, 57, 5, 2.4, at, [0, 0, -1], true), plate(P, 357, 5, 2.4, at, [0, 0, -1], false);
  assert.equal(P.quads.length, 3);
  const [one, a, b] = P.quads, wide = (q) => q[1][0] - q[0][0];
  assert.ok(Math.abs(wide(one) - wide(a) - wide(b)) < 1e-9 && Math.abs(a[1][0] - b[0][0]) < 1e-9, 'both are as wide, and there is no gap');
  assert.equal(one[5], layer(PIC.numbers, true)), assert.equal(a[5], layer(PIC.numbers, false));
  for (const q of P.quads) for (const v of [q.at(-1)[0], q.at(-1)[1], q.at(-1)[0] + q.at(-1)[2], q.at(-1)[1] + q.at(-1)[3]]) assert.ok(v >= -1e-9 && v <= 1 + 1e-9);
  const painted = (paint) => { const said = [], g = new Proxy({}, { get: (_, k) => (...a) => said.push([k, ...a]), set: (_, k, v) => said.push([k, v]) }); paint(g); return said; };
  assert.deepEqual(painted(quarterPictures(() => 0.5)[PIC.words - PIC.numbers]), painted(plates), 'the third of those of quarters.js');
});
