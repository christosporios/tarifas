// Junctions that lay in a pit because a tunnel begins right behind them: on the ground, with a ramp that gets down in time (tools/flat.mjs).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { PLACE } from '../../tools/cities/index.mjs';
import { flat, ramp } from '../../tools/flat.mjs';
import { whole } from '../../tools/whole.mjs';
import { liftAt, onStreet } from './decks.js';
import { Nav } from './nav.js';

const { graph, places } = whole(), nav = new Nav().read(graph, places);

test('the map is as the tool leaves it: run node tools/flat.mjs', () => { for (const one of PLACE.flat) assert.equal(flat(nav, one).size, 0); });
test('every street at such a junction begins on the ground, and no ramp is steeper than it may be', () => {
  for (const { on, grade } of PLACE.flat) for (const [x, z] of on) {
    const streets = nav.edges.filter((e) => [e.pts[0], e.pts.at(-1)].some((p) => Math.hypot(p[0] - x, p[1] - z) < 3));
    assert.ok(streets.length > 2);
    for (const e of streets) {
      assert.ok(Math.abs(liftAt(e, Math.hypot(e.pts[0][0] - x, e.pts[0][1] - z) < 3 ? 0 : e.len)) < 0.05);
      for (let s = 1; s <= e.len; s++) assert.ok(Math.abs(liftAt(e, s) - liftAt(e, s - 1)) < grade + 0.03, `${e.i} ${s}`);
    }
  }
  assert.ok(ramp(0, 0.2) === 0 && Math.abs(ramp(3, 0.2) - 0.3) < 1e-9 && Math.abs(ramp(13, 0.2) - 2.3) < 1e-9);
});
test('whoever drives in the tunnel has room under every street above it', () => {
  for (const { on, within } of PLACE.flat) {
    const inn = ([x, z]) => within.some(([a, b, u, v]) => x > a && x < u && z > b && z < v), low = nav.edges.filter((e) => e.up && Math.min(...e.up) < -4 && e.pts.some(inn)), above = nav.edges.filter((e) => !e.up && e.cls < 6);
    assert.ok(low.length);
    for (const e of low) for (let s = 0; s <= e.len; s += 0.5) { const [x, z] = nav.at(e, s); if (!on.some((p) => Math.hypot(p[0] - x, p[1] - z) < 14)) for (const o of above) if (Math.abs(o.pts[0][0] - x) < 400 && onStreet(o, x, z)[0] < o.hw) assert.ok(liftAt(e, s) < -3.1, `${e.i} ${s} ${liftAt(e, s)}`); }
  }
});
test('round the junction there is ground everywhere but in the ramp, and nothing of the pit is left to run into', () => {
  const [i, j] = [-5, 40], b = fs.readFileSync(new URL('../../public/south/c/-5_40.bin', import.meta.url)), n = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + n)), T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  const s = Object.fromEntries(Object.entries(head.s).map(([k, [t, off, len]]) => [k, new T[t](b.buffer.slice(b.byteOffset + 4 + n + off, b.byteOffset + 4 + n + off + len * T[t].BYTES_PER_ELEMENT))]));
  const on = (x, z) => Object.keys(s).some((k) => { const P = s[k.slice(0, -1) + 'P'], I = s[k]; if (!k.endsWith('I') || k === 'deckI' || !P) return false; for (let q = 0; q < I.length; q += 3) { let m = 0; for (let e = 0; e < 3; e++) { const c = I[q + e] * 2, d = I[q + ((e + 1) % 3)] * 2; m += (P[d] - P[c]) * (z - P[c + 1]) - (P[d + 1] - P[c + 1]) * (x - P[c]) >= 0 ? 1 : -1; } if (Math.abs(m) === 3) return true; } return false; });
  let open = 0, all = 0;
  for (let x = -5669.9; x < -5520; x += 1.7) for (let z = 3325.3; z < 3421; z += 1.7) { all++; if (!on((x - ox) * 50, (z - oz) * 50)) { const ramps = [-5579.3, -5587].some((r) => Math.abs(x - r) < 4) && z > 3414; if (!ramps) open++; } }
  assert.ok(open < all * 0.0005, `${open} of ${all}`);
  for (let k = 0; k < s.rails.length; k += 6) { const x = ox + s.rails[k] / 50, z = oz + s.rails[k + 1] / 50; assert.ok(!(x > -5670 && x < -5525 && z > 3330 && z < 3418), `${x} ${z}`); }
});
