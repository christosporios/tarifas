// The bridges and underpasses that are drawn (tools/decks.mjs) are where the game thinks they are (src/game/decks.js), and nothing stands in the way there.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CHUNK, Hash, makeHeight, X0, Z0 } from '../../tools/geo.mjs';
import { readHeights } from '../../tools/gentle.mjs';
import { liftAt } from '../game/decks.js';
import { LIFTS, PIECES, STREETS } from '../game/lifts.js';
import { Nav } from '../game/nav.js';

const file = (f) => new URL(`../../public/${f}`, import.meta.url), read = (f) => JSON.parse(readFileSync(file(f), 'utf8'));
const nav = new Nav().read(read('map/graph.json'), read('map/places.json')), H = makeHeight(readHeights(file('map/height.bin').pathname)), Q = 1 / 50;

/** Every triangle and every wall of the bridges, in metres. */
const faces = new Hash(6), walls = new Hash(12), pieces = PIECES.split(' ');
for (const name of pieces) {
  const buf = readFileSync(file(`levels/c/${name}.bin`)), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), n = new DataView(ab).getUint32(0, true), { s } = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n)));
  const T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, get = (k) => (s[k] ? new T[s[k][0]](ab, 4 + n + s[k][1], s[k][2]) : []), P = get('deckP'), I = get('deckI'), R = get('rails');
  const [ox, oz] = name.split('_').map((v, k) => [X0, Z0][k] + v * CHUNK), corner = (v) => [ox + P[v * 4] * Q, P[v * 4 + 2] * Q, oz + P[v * 4 + 1] * Q];
  for (let k = 0; k < I.length; k += 3) {
    const t = [corner(I[k]), corner(I[k + 1]), corner(I[k + 2])], xs = t.map((p) => p[0]), zs = t.map((p) => p[2]);
    faces.insert(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), { t, road: P[I[k] * 4 + 3] < 2 });
  }
  for (let k = 0; k < R.length; k += 6) {
    const [x0, z0, x1, z1, lo, hi] = [...R.slice(k, k + 6)].map((v) => v * Q), w = [ox + x0, oz + z0, ox + x1, oz + z1, lo, hi];
    walls.insert(Math.min(w[0], w[2]), Math.min(w[1], w[3]), Math.max(w[0], w[2]), Math.max(w[1], w[3]), w);
  }
}
/** The heights at which something flat is drawn there. */
function layers(x, z) {
  const out = [];
  for (const { t: [a, b, c], road } of faces.query(x, z, x, z)) {
    const D = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
    if (Math.abs(D) < 1e-4) continue; // upright
    const u = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / D, v = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / D;
    if (u >= -0.001 && v >= -0.001 && u + v <= 1.001) out.push({ y: a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v, road });
  }
  return out;
}
const driven = nav.edges.filter((e) => e.main && e.cls < 6), at = ({ x, z }, y) => `${Math.round(x)},${Math.round(z)} at ${y.toFixed(1)} m`;
/** Along the lanes of every street that goes over a bridge or comes close to one: each(x, z, how high it is there, how high the road is, direction). */
function drive(list, each) {
  for (const e of list) for (const [lanes, dir] of [[e.fwd, 1], [e.bwd, -1]]) for (const off of lanes || []) for (let s = 2; s < e.len - 2; s += 2) {
    const [x, z, dx, dz] = nav.at(e, s, dir), along = dir > 0 ? s : e.len - s, px = x - dz * off, pz = z + dx * off, up = liftAt(e, along);
    each(px, pz, up, H(px, pz) + nav.decks.at(px, pz, up), dx, dz, e);
  }
}

test('the heights and the pieces belong to the map of today: node tools/levels.mjs', () => {
  assert.equal(nav.edges.length, STREETS);
  assert.ok(LIFTS.length > 200 && nav.decks);
  assert.deepEqual(readdirSync(file('levels/c')).sort(), pieces.map((p) => p + '.bin').sort());
});
test('every road that is up in the air or down in a cutting is drawn at that height', () => {
  const wrong = [];
  let n = 0;
  drive(driven.filter((e) => e.up), (x, z, up, y, dx, dz, e) => {
    if (Math.abs(up) < 0.3) return;
    n++;
    if (!layers(x, z).some((l) => l.road && Math.abs(l.y - y) < 0.3)) wrong.push(`${e.i} ${at({ x, z }, up)}: ${layers(x, z).filter((l) => l.road).map((l) => (l.y - y).toFixed(2))}`);
  });
  assert.ok(n > 8000, `${n}`);
  assert.ok(wrong.length < 15, `two ramps that lie too close to each other share the asphalt between them, but that is rare: ${wrong.length} of ${n}, ${wrong.join('; ')}`);
});
test('nothing hangs lower than a van is high over any road', () => {
  const low = [];
  let n = 0;
  drive(driven.filter((e) => faces.query(...e.pts.reduce(([a, b, c, d], [x, z]) => [Math.min(a, x), Math.min(b, z), Math.max(c, x), Math.max(d, z)], [1e9, 1e9, -1e9, -1e9])).size), (x, z, up, y, dx, dz, e) => {
    n++;
    const over = layers(x, z).filter((l) => l.y > y + 0.35 && l.y < y + 2.3);
    if (over.length) low.push(`${e.i} ${at({ x, z }, up)}: ${over.map((l) => (l.y - y).toFixed(2))}`);
  });
  assert.ok(n > 40000, `${n}`);
  assert.ok(low.length < n / 1000, `where there is no room for a longer ramp a car may touch what is above it, but that is rare: ${low.length} of ${n}, ${low.slice(0, 9).join('; ')}`);
});
test('no wall stands across a lane', () => {
  // half a metre of a corner that reaches into the edge of one is no wall
  const shut = new Map();
  drive(driven, (x, z, up, y, dx, dz, e) => {
    for (const [ax, az, bx, bz, lo, hi] of walls.query(x - 2, z - 2, x + 2, z + 2)) {
      if (y + 1.6 < lo || y + 0.1 > hi) continue;
      // does the way from here to 2 m on cross it, with half a car to either side?
      const cross = (px, pz) => { const X = dx * 2 * (bz - az) - dz * 2 * (bx - ax); if (Math.abs(X) < 1e-6) return false; const t = ((ax - px) * (bz - az) - (az - pz) * (bx - ax)) / X, u = ((ax - px) * dz * 2 - (az - pz) * dx * 2) / X; return t >= 0 && t <= 1 && u >= 0 && u <= 1; };
      if (![-0.8, 0, 0.8].some((o) => cross(x - dz * o, z + dx * o))) continue;
      const street = `${e.i} ${nav.names[e.name]?.[0]}`;
      shut.set(street, [...(shut.get(street) || []), at({ x, z }, up)]);
      break;
    }
  });
  assert.deepEqual([...shut].filter(([, v]) => v.length > 1).map(([k, v]) => `${k}: ${v.length} times, ${v[0]}`), []);
});
