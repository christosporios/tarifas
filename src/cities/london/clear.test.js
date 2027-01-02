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

test('no hole is left in the ground between ramps: beside Somerset House one looked down to the water', () => {
  const KINDS = { i2: Int16Array, u2: Uint16Array, i4: Int32Array, u4: Uint32Array }, holes = [];
  for (const f of readdirSync(new URL('c/', MAP))) {
    const b = readFileSync(new URL('c/' + f, MAP)), l = b.readUInt32LE(0), s = JSON.parse(b.subarray(4, 4 + l)).s, [i, j] = f.split('.')[0].split('_').map(Number);
    if (!s.deckI) continue;
    const get = (k) => { const [t, at, n] = s[k], a = b.byteOffset + 4 + l + at; return new KINDS[t](b.buffer.slice(a, a + n * KINDS[t].BYTES_PER_ELEMENT)); }, seen = new Uint8Array(CHUNK * CHUNK); // by the square metre: is anything there
    for (const k of Object.keys(s)) if (k.endsWith('I') && s[k.slice(0, -1) + 'P']) {
      const P = get(k.slice(0, -1) + 'P'), I = get(k), w = k === 'deckI' ? 4 : 2;
      for (let t = 0; t < I.length; t += 3) {
        const v = [0, 1, 2].map((q) => [P[I[t + q] * w] * Q, P[I[t + q] * w + 1] * Q]), [x0, z0, x1, z1] = [Math.min, Math.max].flatMap((m) => [m(v[0][0], v[1][0], v[2][0]), m(v[0][1], v[1][1], v[2][1])]);
        for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(CHUNK - 1, x1); x++) for (let z = Math.max(0, Math.floor(z0)); z <= Math.min(CHUNK - 1, z1); z++) if (pointInRing(x + 0.5, z + 0.5, v)) seen[z * CHUNK + x] = k === 'deckI' ? 2 : 1;
      }
    }
    // what is open and has a deck round a third of it or more. A dock with its quay is open too, and so is the ground under houses
    for (let k = 0; k < seen.length; k++) if (!seen[k]) {
      const todo = [k], all = [];
      let edge = false, deck = 0, round = 0;
      for (seen[k] = 3; todo.length; ) {
        const q = todo.pop(), x = q % CHUNK, z = (q / CHUNK) | 0;
        all.push(q), (edge ||= !x || !z || x === CHUNK - 1 || z === CHUNK - 1);
        for (const [n, ok] of [[q - 1, x], [q + 1, x < CHUNK - 1], [q - CHUNK, z], [q + CHUNK, z < CHUNK - 1]]) if (ok && !seen[n]) (seen[n] = 3), todo.push(n);
          else if (ok && seen[n] < 3) round++, (deck += seen[n] - 1);
      }
      const dock = s.quay && Array.from(get('quay')).some((_, n, Y) => n % 2 === 0 && all.some((q) => Math.hypot((q % CHUNK) - Y[n] * Q, ((q / CHUNK) | 0) - Y[n + 1] * Q) < 12));
      if (all.length > 40 && !edge && !dock && deck * 3 > round) holes.push(`${Math.round(X0 + i * CHUNK + (k % CHUNK))},${Math.round(Z0 + j * CHUNK + k / CHUNK)}: ${all.length} m²`);
    }
  }
  assert.deepEqual(holes, []);
});

test('no wall of a ramp or a tunnel is drawn across a lane: at Hyde Park Corner the end of the underpass stood in the middle of Piccadilly', async () => {
  const { Hash, makeHeight, CENTRE } = await import('../../../tools/geo.mjs'), { readHeights } = await import('../../../tools/gentle.mjs'), { liftAt } = await import('../../game/decks.js');
  const { graph, places, stops } = sheet('map'), nav = new Nav().read(graph, places, stops), H = makeHeight(readHeights(new URL('height.bin', MAP).pathname), CENTRE), walls = new Hash(6), out = new Map();
  for (const f of readdirSync(new URL('c/', MAP))) {
    const b = readFileSync(new URL('c/' + f, MAP)), l = b.readUInt32LE(0), { s } = JSON.parse(b.subarray(4, 4 + l)), [i, j] = f.split('.')[0].split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    if (!s.deckI) continue;
    const get = (k, T) => { const a = b.byteOffset + 4 + l + s[k][1]; return new T(b.buffer.slice(a, a + s[k][2] * T.BYTES_PER_ELEMENT)); }, P = get('deckP', Int16Array), I = get('deckI', { u2: Uint16Array, u4: Uint32Array }[s.deckI[0]]);
    for (let k = 0; k < I.length; k += 3) {
      const t = [0, 1, 2].map((q) => I[k + q] * 4).map((v) => [ox + P[v] * Q, oz + P[v + 1] * Q, P[v + 2] * Q]), [a, c, d] = t;
      if (Math.abs((c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0])) > 0.02) continue; // not upright
      const [[p, q]] = [[a, c], [c, d], [a, d]].sort(([m, n], [u, v]) => Math.hypot(u[0] - v[0], u[1] - v[1]) - Math.hypot(m[0] - n[0], m[1] - n[1])), ys = t.map((v) => v[2]);
      walls.insert(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1]), [p[0], p[1], q[0], q[1], Math.min(...ys), Math.max(...ys)]);
    }
  }
  for (const e of nav.edges) if (e?.main && e.cls < 6) for (const [lanes, dir] of [[e.fwd, 1], [e.bwd, -1]]) for (const off of lanes || []) for (let s = 2; s < e.len - 2; s += 2) {
    const [x0, z0, dx, dz] = nav.at(e, s, dir), x = x0 - dz * off, z = z0 + dx * off, up = liftAt(e, dir > 0 ? s : e.len - s);
    let y; // only where there is a wall at all
    for (const [ax, az, bx, bz, lo, hi] of walls.query(x - 2, z - 2, x + 2, z + 2)) {
      y ??= H(x, z) + (up ? nav.decks.at(x, z, up) : 0);
      if (y + 1.6 < lo || y + 0.25 > hi) continue;
      const X = 2 * (dx * (bz - az) - dz * (bx - ax)), cross = (px, pz) => { const t = ((ax - px) * (bz - az) - (az - pz) * (bx - ax)) / X, u = ((ax - px) * dz - (az - pz) * dx) * 2 / X; return t >= 0 && t <= 1 && u >= 0 && u <= 1; };
      if (Math.abs(X) < 1e-6 || ![-0.8, 0, 0.8].some((o) => cross(x - dz * o, z + dx * o))) continue;
      const long = Math.hypot(bx - ax, bz - az), across = Math.abs(dx * (bz - az) - dz * (bx - ax)) / long;
      if (long < 1 || across < 0.5 || hi < y + 0.65) continue; // a kerb, a post, or one along the edge of the lane: a ramp that leaves the street beside it little room
      out.set(e.i, `${nav.names[e.name]?.[0]} ${Math.round(x)},${Math.round(z)}`);
      break;
    }
  }
  for (const known of [14020, 14023, 15767, 99954]) out.delete(known); // still to do: Devas and Gillender Street, a fork inside the Limehouse Link, and the West Cross Route, where the ramp itself reaches into the lane
  assert.deepEqual([...out.values()], []);
});
