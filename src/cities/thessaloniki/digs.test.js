// The palace of Galerius and the Agora: their floors fill what their walls stand round, and nothing of the ground above is left hanging over them.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is
const [{ DIGS, tend }, { CHUNK, ringArea, X0, Z0 }, { open }, { inPublic }] = await Promise.all(['./digs.js', '../../../tools/geo.mjs', '../../../tools/halfup.mjs', '../../../tools/whole.mjs'].map((f) => import(f)));
const only = { skip: !existsSync(inPublic('map/graph.json')) && 'its map is not here yet' }, Q = 1 / 50;
const pairs = (p) => Array.from({ length: p.length / 2 }, (_, k) => [p[k * 2], p[k * 2 + 1]]), size = (r) => Math.abs(ringArea(r));
const within = (ring, x, z) => ring.reduce((odd, a, i) => { const b = ring[(i + 1) % ring.length]; return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
// the pieces keep their corners in steps of two centimetres, so a sliver along the edge is no fault
const inwards = (ring, x, z) => within(ring, x, z) && ring.every(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return Math.abs((bx - ax) * (z - az) - (bz - az) * (x - ax)) > 0.1 * Math.hypot(bx - ax, bz - az); });
/** The triangles of one sort of ground in a piece, in world metres. */
const triangles = (c, name, ox, oz) => { const P = c.s[name + 'P'], I = c.s[name + 'I']; return P ? Array.from({ length: I.length / 3 }, (_, k) => [0, 1, 2].map((e) => [ox + P[I[k * 3 + e] * 2] * Q, oz + P[I[k * 3 + e] * 2 + 1] * Q])) : []; };

test('the floors are convex and fill the rim', () => {
  for (const [name, { deep, rim, floors }] of Object.entries(DIGS)) {
    for (const [sort, ...poly] of floors) {
      const r = pairs(poly), turns = r.map((a, i) => { const b = r[(i + 1) % r.length], c = r[(i + 2) % r.length]; return Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])); });
      assert.ok(turns.every((t) => t === turns[0]), `${name}: ${poly}`), assert.ok(sort in deep);
    }
    const sum = floors.reduce((s, [, ...poly]) => s + size(pairs(poly)), 0);
    assert.ok(Math.abs(sum - size(rim)) < size(rim) * 0.005, `${name}: ${sum} of ${size(rim)} square metres`);
  }
});
test('nothing of the ground above is left over them, and no street goes through', only, () => {
  for (const [name, { deep, rim }] of Object.entries(DIGS)) {
    const [xs, zs] = [0, 1].map((k) => rim.map((p) => p[k])), at = (v, o) => Math.floor((v - o) / CHUNK);
    let laid = 0;
    for (let i = at(Math.min(...xs), X0); i <= at(Math.max(...xs), X0); i++) for (let j = at(Math.min(...zs), Z0); j <= at(Math.max(...zs), Z0); j++) {
      const c = open(inPublic(`map/c/${i}_${j}.bin`)), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
      tend(c, i, j);
      assert.deepEqual(c.sunk, deep);
      for (const sort of Object.keys(deep)) for (const t of triangles(c, sort, ox, oz)) laid += size(t);
      for (const above of ['asphalt', 'walk', 'ped', 'grass', 'forest', 'ground']) for (const t of triangles(c, above, ox, oz)) {
        const [x, z] = [0, 1].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3);
        assert.ok(size(t) < 0.5 || !inwards(rim, x, z), `${name}: ${above} at ${x.toFixed(1)}, ${z.toFixed(1)}`);
      }
      const T = c.s.trees || [];
      for (let k = 0; k < T.length; k += 4) assert.ok(!within(rim, ox + T[k] * Q, oz + T[k + 1] * Q), `${name}: a tree`);
    }
    assert.ok(Math.abs(laid - size(rim)) < size(rim) * 0.02, `${name}: ${laid.toFixed(0)} of ${size(rim).toFixed(0)} square metres of floor`);
  }
});
