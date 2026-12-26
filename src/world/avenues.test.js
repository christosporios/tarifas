import test from 'node:test';
import assert from 'node:assert/strict';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { arrows as rows, over, ways } from '../../tools/avenues.mjs';
import { everything } from '../../tools/dividers.mjs';
import { arrows, arrowsIn, gantry, hangs, KINDS, says } from './avenues.js';
import { ARROWS, OVER, WAYS } from '../cities/athens/avenues-map.js';
import { NAMES, roofNames, width, write } from './roofnames.js';

const nav = everything();

test('what tools/avenues.mjs wrote belongs to the streets as they are: if not, run it again', () => {
  assert.deepEqual(ARROWS, rows(nav));
  assert.deepEqual(OVER, over(nav).out);
  assert.deepEqual(WAYS, ways(nav));
});

const PIECES = [...new Set(ARROWS.map(([x, z]) => `${Math.floor((x / 10 - X0) / CHUNK)} ${Math.floor((z / 10 - Z0) / CHUNK)}`))].map((k) => k.split(' ').map((n, m) => [X0, Z0][m] + n * CHUNK));
test('arrows lie on a street, point along it, and stay in the piece of the map that they are drawn with', () => {
  let n = 0;
  const off = []; // where two streets meet at a narrow angle the nearest one is not always the one they belong to
  for (const [ox, oz] of PIECES) for (const [x, z, u, v, kind] of arrowsIn(ox, oz)) {
    n++;
    assert.ok(x >= ox && x < ox + CHUNK && z >= oz && z < oz + CHUNK && KINDS[kind].length, `${x} ${z}`);
    const { e, s } = nav.nearest(x, z, 20, (e) => { const [, , a, b] = nav.at(e, nav.nearest(x, z, 20, (q) => q === e)?.s ?? 0, 1); return Math.abs(a * u + b * v) > 0.95; }), [a, b] = nav.at(e, s, 1);
    if (Math.hypot(a - x, b - z) > e.hw - 0.5) off.push(`${x} ${z}`);
  }
  assert.ok(n > 4000 && n < 6000 && off.length < n / 200, `${n}, and ${off.length} beside their street: ${off.slice(0, 5)}`);
});
test('they join the markings of their piece, and nothing is lost', () => {
  const [ox, oz] = PIECES[0], c = { s: { mark: Int16Array.from([1, 2, 3, 4, 12, 1]) } };
  arrows(c, ox, oz);
  const M = c.s.mark;
  assert.deepEqual([...M.slice(0, 6)], [1, 2, 3, 4, 12, 1]);
  assert.equal(M.length, 6 + 6 * arrowsIn(ox, oz).reduce((s, a) => s + KINDS[a[4]].length, 0));
  for (let k = 6; k < M.length; k += 6) assert.ok(M[k + 4] > 0 && (M[k + 5] & 1) === 0); // white
});

test('a board over the lanes hangs higher than a bus and reaches the middle of the road', () => {
  const [spot] = Object.keys(OVER), [x, z] = spot.split(' ').map(Number), at = hangs(x, z), hung = [], boxes = [], P = { box: (o, r, n, hr, hn, h) => boxes.push([...o, hr, h]) };
  gantry(P, { plain: 0 }, [0, 0, 0], [1, 0], [0, 1], at, [['a', 'Κηφισιά', 'Kifisia'], ['r', 'Λαμία', 'Lamia']], (lines, o, half) => hung.push([lines.length, ...o, half]));
  assert.equal(hung.length, 2);
  for (const [n, , y, , half] of hung) assert.ok(y - (half * (n * 80 + 10)) / 280 > 4.8);
  assert.ok(Math.abs(hung[0][1]) === at[0] && boxes.flat().every(Number.isFinite));
});

test('on a narrow street the board to the right does not hang in front of the one straight ahead', () => {
  for (const [spot, lines] of Object.entries(WAYS)) {
    const [x, z] = spot.split(' ').map(Number), at = hangs(x, z), hung = [];
    if (at) gantry({ box() {} }, { plain: 0 }, [0, 0, 0], [1, 0], [0, 1], at, [['u', 'Γλυφάδα', 'Glyfada'], ...lines], (_, [far], half) => hung.push([-far, half]));
    if (at) assert.ok(hung[0][0] - hung[0][1] > hung[1][0] + hung[1][1], spot);
  }
});

test('the boards of Syngrou name the districts beside it, and none gets too long to read', () => {
  assert.deepEqual(says(-2128, 2587, [['u', 'Πειραιάς', 'Pireas']]).map((l) => l[1]), ['Πειραιάς', 'Καλλιθέα', 'Ν. Σμύρνη']);
  assert.equal(says(-2800, 3248, [])[0][1], 'Ν. Σμύρνη'); // the last way across
  assert.deepEqual(says(0, 0, [['u', 'Κέντρο', 'Centre']]), [['u', 'Κέντρο', 'Centre']]);
  assert.ok(Object.keys(WAYS).length > 20);
  for (const [spot, lines] of Object.entries(WAYS)) assert.ok(lines.length < 3 && lines.every(([way, greek, latin]) => way === 'r' && greek && latin), spot);
});

test('every letter of the names on the roofs is known, and they fit their frame', () => {
  for (const [words] of NAMES) {
    let far = 0, n = 0;
    write(words, 1, (...c) => { n++; for (const [x, y] of c) assert.ok(x > -0.1 && y > -0.1 && y < 1.1), (far = Math.max(far, x)); });
    assert.ok(Math.abs(far - width(words)) < 0.1 && n < 110, `${words} ${far} ${n}`);
    assert.doesNotMatch(words, /[A-ZΆ-Ώ]/, words); // Greek capitals without accents, and no Latin ones that look alike
  }
});
test('tall blocks on avenues have one, no two alike side by side, and none a low house or a school', () => {
  const house = (seed, levels, style, busy = 3) => ({ seed, levels, style, up: [], top: 30, parapet: 1, rings: [[[0, 0, 1, busy], [0, 24, 0, 0], [20, 24, 0, 0], [20, 0, 0, 0]]] });
  let quads = 0;
  const P = { quad: (...a) => (quads++, assert.ok(a.slice(0, 4).flat().every(Number.isFinite))), box() {} }, L = { globe: 14, plain: 0 }, count = (list) => ((quads = 0), roofNames(P, list, L), quads);
  assert.ok(count(Array.from({ length: 12 }, (_, k) => house(k + 1, 8, 2))) > 300);
  for (const b of [[4, 2], [8, 5], [8, 2, 1]]) assert.equal(count(Array.from({ length: 12 }, (_, k) => house(k + 1, ...b))), 0);
});
