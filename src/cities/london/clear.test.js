// Nothing stands in the way of who drives in London: the houses of the map against the middle of every lane, and the walls of the famous ones.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
process.env.CITY_ID = 'london'; // before anything asks which city it is
globalThis.location = new URL('http://localhost/?q=light');
const { CHUNK, X0, Z0, pointInRing } = await import('../../../tools/geo.mjs'), { Nav } = await import('../../game/nav.js'), { sheet } = await import('../../../tools/whole.mjs');
const MAP = new URL('../../../public/london/map/', import.meta.url), Q = 1 / 50, CELL = 32;

test('no house stands on a lane', () => {
  const { graph, places, stops } = sheet('map'), nav = new Nav().read(graph, places, stops), cells = new Map(), hit = [];
  let houses = 0;
  for (const f of readdirSync(new URL('c/', MAP))) {
    const b = readFileSync(new URL('c/' + f, MAP)), l = b.readUInt32LE(0), s = JSON.parse(b.subarray(4, 4 + l)).s.bld, [i, j] = f.split('.')[0].split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    if (!s) continue;
    const B = new Int16Array(b.buffer.slice(b.byteOffset + 4 + l + s[1], b.byteOffset + 4 + l + s[1] + s[2] * 2));
    for (let p = 0; p < B.length; houses++) {
      const n = B[p + 5], rings = [];
      p += 6;
      for (let r = 0; r < n; r++) { const many = B[p++], ring = []; for (let k = 0; k < many; k++, p += 3) ring.push([ox + B[p] * Q, oz + B[p + 1] * Q]); rings.push(ring); }
      let [x0, z0, x1, z1] = [1e9, 1e9, -1e9, -1e9];
      for (const [x, z] of rings[0]) (x0 = Math.min(x0, x)), (z0 = Math.min(z0, z)), (x1 = Math.max(x1, x)), (z1 = Math.max(z1, z));
      for (let x = Math.floor(x0 / CELL); x <= x1 / CELL; x++) for (let z = Math.floor(z0 / CELL); z <= z1 / CELL; z++) { const key = x * 65536 + z; cells.get(key)?.push(rings) ?? cells.set(key, [rings]); }
    }
  }
  const taken = (x, z) => cells.get(Math.floor(x / CELL) * 65536 + Math.floor(z / CELL))?.some(([outer, ...holes]) => pointInRing(x, z, outer) && !holes.some((h) => pointInRing(x, z, h)));
  let lanes = 0;
  for (const e of nav.edges) if (e && e.cls < 6 && e.main && !e.up) for (const o of [...(e.fwd || []), ...(e.bwd || []).map((v) => -v)]) {
    lanes++;
    for (let s = 1; s < e.len - 1; s += 2) { const [x, z, u, v] = nav.at(e, s, 1); if (taken(x - v * o, z + u * o)) { hit.push(`${Math.round(x)},${Math.round(z)}`); break; } }
  }
  assert.ok(houses > 200000 && lanes > 50000, `${houses} houses, ${lanes} lanes`);
  assert.deepEqual(hit.slice(0, 12), [], `${hit.length} of ${lanes} lanes`);
});
