// The bins: lit from the side that is lit, cheap on phones, and nothing of theirs in the next one.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bin, free, own } from './bins.js';

/** Collects quads: four corners and the way they face. */
class Shapes {
  quads = [];
  quad(a, b, c, d, n) { this.quads.push([[a, b, c, d], n]); }
  box(o, r, n, hr, hn, h) {
    const p = (u, v, y) => [o[0] + r[0] * hr * u + n[0] * hn * v, o[1] + h * y, o[2] + r[1] * hr * u + n[1] * hn * v];
    for (const s of [1, -1]) this.quad(p(-s, s, 0), p(s, s, 0), p(s, s, 1), p(-s, s, 1), [n[0] * s, 0, n[1] * s]), this.quad(p(s, s, 0), p(s, -s, 0), p(s, -s, 1), p(s, s, 1), [r[0] * s, 0, r[1] * s]);
    this.quad(p(-1, 1, 1), p(1, 1, 1), p(1, -1, 1), p(-1, -1, 1), [0, 1, 0]);
  }
}
const place = (x, z, a) => { const r = [Math.cos(a), Math.sin(a)], n = [-r[1], r[0]]; return [(u, v, h) => [x + r[0] * u + n[0] * v, h, z + r[1] * u + n[1] * v], r, n]; };
const make = (x, z, a, sides, fine) => { const P = new Shapes(); bin(P, ...place(x, z, a), 0, own(x, z), sides, fine); return P.quads; };
const sub = (a, b) => a.map((v, k) => v - b[k]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

test('every shape faces the way that its light says', () => {
  for (let k = 0; k < 60; k++) for (const fine of [true, false]) for (const [[a, b, c, d], n] of make(k * 3.1, 5, k * 0.7, [true, true], fine)) {
    const way = cross(sub(c, a), sub(d, b));
    assert.ok(dot(way, n) > 0.5 * Math.hypot(...way) * Math.hypot(...n), `${k} ${fine} ${n}`);
  }
});

test('on phones at most half as many shapes again as the forty of the boxes they were', () => {
  let phone = 0, computer = 0;
  for (let k = 0; k < 400; k++) (phone += make(k * 3.1, 5, 0, [true, false], false).length), (computer += make(k * 3.1, 5, 0, [true, false], true).length);
  assert.ok(phone / 400 < 60, `${phone / 400}`);
  assert.ok(computer / 400 < 170, `${computer / 400}`);
});

test('bags and cartons go to the free side and stay on the pavement', () => {
  const S = [0, 0, 0, 1, 73, 0, 0, 1, 500, 0, 0, 1]; // two bins side by side along x, and one far off
  assert.deepEqual([free(S, 0), free(S, 4), free(S, 8)], [[true, false], [false, true], [true, true]]);
  for (let k = 0; k < 200; k++) for (const [corners] of make(k * 3.1, 5, 0, [true, false], true)) for (const [x, , z] of corners) {
    assert.ok(x - k * 3.1 < 0.78, `into the next one: ${x - k * 3.1}`);
    assert.ok(z - 5 > -0.78 && z - 5 < 0.8, `off the pavement: ${z - 5}`);
  }
});
