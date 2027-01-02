// The fronts of the cinemas: node --test src/world/cinema.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHUNK } from '../../tools/grid.mjs';
import { cinemas } from '../../tools/avenues.mjs';
import { CINEMAS } from '../cities/athens/avenues-map.js';
import { FILMS, SHUT, cinemasIn, marquee, stretch } from './cinema.js';

/** A wall along x, looking to +z, with a door to the flats in one of its bays. */
const wall = (x, len, more = {}) => {
  const n = Math.max(1, Math.round(len / 3.1));
  return { B: [x, 0], r: [1, 0], n: [0, 1], len, bay: len / n, w: { n, b0: 0, b1: 0 }, b: { y: 0, height: 18, levels: 5 }, busy: 2, by: [], bays: Array(n).fill('w'), ...more };
};

test('the cinemas are those of the map as it is now', () => assert.deepEqual(CINEMAS, cinemas(), 'run node tools/avenues.mjs'));

test('every cinema stands in one piece of the map', () => {
  let n = 0;
  for (let ox = -16500; ox < 20000; ox += CHUNK) for (let oz = -19500; oz < 20000; oz += CHUNK) n += cinemasIn(ox, oz, CHUNK).length;
  assert.equal(n, CINEMAS.length);
});

test('a front is about nine metres wide, close to the place on the map, and leaves the door to the flats alone', () => {
  const W = wall(0, 24.8, { bays: ['w', 'w', 'w', 'd', 'w', 'w', 'w', 'w'] }), got = stretch([wall(60, 20), W], 10, 1);
  assert.equal(got.W, W);
  assert.ok(!W.bays.slice(got.from, got.to).includes('d'));
  assert.equal(got.to - got.from, 3);
  assert.equal(stretch([wall(200, 20)], 10, 1), null, 'too far away');
  assert.equal(stretch([wall(0, 3)], 1, 1), null, 'too narrow');
});

test('whatever it is made of is finite, hangs clear of heads, and is lit unless it is shut', () => {
  for (const shut of [false, true]) for (const len of [4.4, 9, 26]) for (const levels of [1, 6]) {
    const W = wall(0, len, { b: { y: 2, height: levels * 3.7, levels } }), { from, to } = stretch([W], len / 2, 0), lit = [], low = [];
    const P = { quad: (...c) => assert.ok(c.slice(0, 4).flat().every(Number.isFinite)), box: ([x, y, z], r, n, a, b, h) => (assert.ok([x, y, z, a, b, h].every(Number.isFinite) && Math.min(a, b, h) > 0), low.push(y)) };
    const s = { W, u0: from * W.bay + 0.08, u1: to * W.bay - 0.08, at: (u, o) => [u, o], y: 5.15, r: W.r, n: W.n, name: 'Άστορ', film: 3, shut };
    marquee(P, { plain: 0, globe: 14 }, s, (key, w, h) => (assert.ok(w > 0 && w <= 2046 && h > 0, key), key), (j, x, y, z, r, hw, hh, glow) => (assert.ok([x, y, z, hw, hh].every(Number.isFinite)), lit.push(glow)));
    assert.ok(Math.min(...low) >= 5.15);
    assert.equal(lit.some((g) => g > 0), !shut);
  }
});

test('what is written is in capitals without accents, and short enough to read from a cab', () => {
  for (const [title, line] of [...FILMS, SHUT]) for (const t of [title, line]) assert.match(t, /^[Α-ΩΪ0-9 .,:;]+$/), assert.ok(t.length < 41, t);
  assert.equal(new Set(FILMS.map(([t]) => t)).size, FILMS.length);
});
