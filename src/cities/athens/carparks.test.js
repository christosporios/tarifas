import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { BAYS } from './carparks-map.js';
import { tend } from './carparks.js';

const Q = 1 / 50;
const graph = JSON.parse(fs.readFileSync(new URL('../../../public/map/graph.json', import.meta.url), 'utf8'));

test('no bay stands in a lane, or a cab could not pass', () => {
  const parts = graph.edges.flatMap((e) => Array.from({ length: e[9].length / 2 - 1 }, (_, k) => [...e[9].slice(k * 2, k * 2 + 4).map((v) => v / 10), e[5] / 10]));
  for (let k = 0; k < BAYS.length; k += 3) {
    const [x, z, h] = BAYS.slice(k, k + 3), rim = [-2.3, 0, 2.3].map((u) => [x + Math.cos(h) * u, z + Math.sin(h) * u]);
    for (const [ax, az, bx, bz, hw] of parts) {
      if (Math.min(ax, bx) > x + 9 || Math.max(ax, bx) < x - 9 || Math.min(az, bz) > z + 9 || Math.max(az, bz) < z - 9) continue;
      for (const [px, pz] of rim) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1))); assert.ok(Math.hypot(px - ax - dx * t, pz - az - dz * t) > hw, `${x}, ${z}: run tools/carparks.mjs again`); }
    }
  }
});

test('the paving of a lot becomes asphalt, its trees go and cars come', () => {
  const [x, z] = BAYS, i = Math.floor((x - X0) / CHUNK), j = Math.floor((z - Z0) / CHUNK), all = CHUNK / Q, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  const c = { s: { pedP: Int16Array.from([0, 0, all, 0, all, all, 0, all]), pedI: Uint16Array.from([0, 1, 2, 0, 2, 3]), trees: Int16Array.from([Math.round((x - ox) / Q), Math.round((z - oz) / Q), 2, 50, 1, 1, 2, 50]) } };
  tend(c, i, j, true);
  const size = (P, I) => { let s = 0; for (let k = 0; k < I.length; k += 3) { const [a, b, d] = [0, 1, 2].map((e) => [P[I[k + e] * 2] * Q, P[I[k + e] * 2 + 1] * Q]); s += Math.abs((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])) / 2; } return s; };
  const laid = size(c.s.asphaltP, c.s.asphaltI);
  assert.ok(laid > 300 && Math.abs(laid + size(c.s.pedP, c.s.pedI) - CHUNK * CHUNK) < 5, `${laid} m²`);
  assert.equal(c.s.trees.length, 4);
  assert.ok(c.s.cars.length > 0 && c.s.mark.length % 6 === 0 && c.s.kerb.length > 0);
});
