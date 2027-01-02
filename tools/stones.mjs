// Where a road got wider at a toll station (tools/plazas.mjs, motorway.mjs) some kerbs of before still lay on the asphalt, and the game took what is between two of them for an island with lamps and hedges, in the middle of the lanes.
//   node tools/stones.mjs        takes away those that have asphalt on both sides, near the stations. Some seconds, and may run as often as one likes: after motorway.mjs
import fs from 'node:fs';
import { CHUNK, pointInRing, X0, Z0 } from './geo.mjs';
import { open, write } from './patch.mjs';
import { inPublic } from './whole.mjs';
import { ROADS } from '#here';

const Q = 50, ROUND = 160, SIDE = 0.35; // stored units per metre; metres round a station, and from a kerb to where it is looked at
const names = new Map();
for (const { at: [x, z] } of ROADS.tolls) for (const a of [-ROUND, 0, ROUND]) for (const b of [-ROUND, 0, ROUND]) { const k = `${Math.floor((x + a - X0) / CHUNK)}_${Math.floor((z + b - Z0) / CHUNK)}`; names.has(k) ? names.get(k).push([x, z]) : names.set(k, [[x, z]]); }
let gone = 0;
for (const [name, near] of names) {
  const f = inPublic(`attica/c/${name}.bin`);
  if (!fs.existsSync(f)) continue;
  const c = open(f), [i, j] = name.split('_').map(Number), { kerb: K, asphaltP: P, asphaltI: I } = c.s, keep = [];
  if (!K || !I) continue;
  const tri = [];
  for (let k = 0; k < I.length; k += 3) { const t = [0, 1, 2].map((q) => [P[I[k + q] * 2], P[I[k + q] * 2 + 1]]), xs = t.map((p) => p[0]), zs = t.map((p) => p[1]); tri.push([Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), t]); }
  const road = (x, z) => tri.some(([a, b, u, v, t]) => x >= a && x <= b && z >= u && z <= v && pointInRing(x, z, t));
  for (let k = 0; k < K.length; k += 4) {
    const [ax, az, bx, bz] = K.subarray(k, k + 4), l = Math.hypot(bx - ax, bz - az) || 1, x = (ax + bx) / 2, z = (az + bz) / 2, u = (-(bz - az) / l) * SIDE * Q, v = ((bx - ax) / l) * SIDE * Q;
    const close = near.some(([p, q]) => Math.hypot(X0 + i * CHUNK + x / Q - p, Z0 + j * CHUNK + z / Q - q) < ROUND);
    if (close && road(x + u, z + v) && road(x - u, z - v)) gone++; else keep.push(ax, az, bx, bz);
  }
  if (keep.length < K.length) (c.s.kerb = Int16Array.from(keep)), write(f, c);
}
console.log(gone, 'kerbs lay on the asphalt of a toll station');
