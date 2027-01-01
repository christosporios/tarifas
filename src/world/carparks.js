// Car parks: those of Πολυτεχνειούπολη in Athens, and all of Patra's. The map has only the lanes in them and paves all between as a square: here it is asphalt level with the lanes, with bays and cars, and a kerb round the whole.
// One of the `sites` (src/cities/<id>/ground.js). Which and where: carparks-map.js of the city, by tools/carparks.mjs.
import earcut from 'earcut';
import { CHUNK, X0, Z0, rnd } from '../../tools/geo.mjs';
import { bound, here, lay, meets } from './grounds.js';

const Q = 1 / 50, hyp = Math.hypot, ASPHALT = 0, SOFT = [1, 2, 3, 4, 8], WHITE = 0;
const FULL = 0.55; // of the bays, on a working day

export function inside(ring, x, z) {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [ax, az] = ring[i], [bx, bz] = ring[j]; if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) odd = !odd; }
  return odd;
}
const hits = (P, I, x, z) => {
  for (let k = 0; k < I.length; k += 3) {
    const [ax, az, bx, bz, cx, cz] = [0, 1, 2].flatMap((e) => [P[I[k + e] * 2], P[I[k + e] * 2 + 1]]), s = (bx - ax) * (z - az) - (bz - az) * (x - ax), t = (cx - bx) * (z - bz) - (cz - bz) * (x - bx), u = (ax - cx) * (z - cz) - (az - cz) * (x - cx);
    if ((s >= 0 && t >= 0 && u >= 0) || (s <= 0 && t <= 0 && u <= 0)) return true;
  }
  return false;
};

/** The car parks of a city, by the outlines and the bays of its carparks-map.js. */
export function carparks({ LOTS, BAYS, full = FULL }) {
  const lots = LOTS.map((l) => { const id = earcut(l); return { b: bound(l), ring: l.reduce((r, v, k) => (k % 2 ? r : [...r, [v, l[k + 1]]]), []), tris: id.reduce((t, v, k) => (k % 3 ? t : [...t, [v, id[k + 1], id[k + 2]].flatMap((i) => [l[i * 2], l[i * 2 + 1]])]), []) }; });
  return { tend: (c, i, j, fine) => tend(lots, BAYS, c, i, j, fine, full) };
}

/** Changes a piece of the map as it comes in. */
function tend(lots, BAYS, c, i, j, fine, full) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, { s } = c, near = lots.filter(({ b }) => meets(b, ox, oz));
  if (!near.length) return;
  const within = (x, z) => near.some(({ ring }) => inside(ring, x, z)), put = (...v) => v.map((x, k) => Math.round((x - (k % 2 ? oz : ox)) / Q));
  for (const { tris } of near) for (const t of tris) lay(c, ox, oz, ASPHALT, SOFT, t);
  // the kerbs of the lanes go, and one comes round the lot, but not where a lane goes in, nor where it ends at a house
  const K = s.kerb || [], kerb = [];
  const road = (x, z) => hits(s.asphaltP, s.asphaltI, (x - ox) / Q, (z - oz) / Q), beside = (x, z) => near.some(({ b }) => x > b[0] - 2 && x < b[2] + 2 && z > b[1] - 2 && z < b[3] + 2);
  for (let k = 0; k < K.length; k += 4) {
    const dx = K[k + 2] - K[k], dz = K[k + 3] - K[k + 1], l = hyp(dx, dz) || 1, x = ox + ((K[k] + K[k + 2]) / 2) * Q, z = oz + ((K[k + 1] + K[k + 3]) / 2) * Q, u = (-dz / l) * 0.6, v = (dx / l) * 0.6;
    // where a lot begins right behind the kerb of a street, a lone stone would stand between asphalt and asphalt
    if (!within(x, z) && !(beside(x, z) && road(x + u, z + v) && road(x - u, z - v))) kerb.push(K[k], K[k + 1], K[k + 2], K[k + 3]);
  }
  const paved = SOFT.map((l) => ['asphalt', 'walk', 'ped', 'grass', 'forest', 'pitch', 'water', 'rock', 'ground'][l]).filter((l) => s[l + 'P']);
  for (const { ring } of near) ring.forEach((a, k) => {
    const b = ring[(k + 1) % ring.length], l = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l)), at = (t) => [a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n];
    let out = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], from = -1;
    const [mx, mz] = at(n / 2), turn = inside(ring, mx + out[0] * 0.1, mz + out[1] * 0.1);
    if (turn) out = [-out[0], -out[1]];
    for (let t = 0; t <= n; t++) {
      const [x, z] = at(t + 0.5), free = t < n && here(x, z, ox, oz) && !within(x + out[0] * 0.3, z + out[1] * 0.3) && paved.some((p) => hits(s[p + 'P'], s[p + 'I'], (x + out[0] * 0.3 - ox) / Q, (z + out[1] * 0.3 - oz) / Q));
      if (free && from < 0) from = t;
      if (!free && from >= 0) kerb.push(...(turn ? put(...at(t), ...at(from)) : put(...at(from), ...at(t)))), (from = -1);
    }
  });
  s.kerb = Int16Array.from(kerb);
  for (const name of ['stuff', 'trees']) if (s[name]) s[name] = s[name].filter((_, k, S) => !within(ox + S[k - (k % 4)] * Q, oz + S[k - (k % 4) + 1] * Q));
  const mark = [...(s.mark || [])], cars = [...(s.cars || [])].filter((_, k, S) => !within(ox + S[k - (k % 4)] * Q, oz + S[k - (k % 4) + 1] * Q));
  for (let k = 0; k < BAYS.length; k += 3) {
    const [x, z, h] = [BAYS[k], BAYS[k + 1], BAYS[k + 2]], f = [Math.cos(h), Math.sin(h)], q = rnd(x * 10, z * 10, 7);
    if (!here(x, z, ox, oz)) continue;
    for (const w of [-1.25, 1.25]) mark.push(...put(x - f[1] * w - f[0] * 2.3, z + f[0] * w - f[1] * 2.3, x - f[1] * w + f[0] * 2.3, z + f[0] * w + f[1] * 2.3), 10, WHITE);
    if (q < (fine ? full : full / 2)) cars.push(...put(x + 0.3 * (q - 0.3), z), Math.round((h + (rnd(x, z, 8) < 0.3 ? Math.PI : 0)) * 1000), 10 * (3 + Math.floor(70 * rnd(x, z, 9))) + [0, 2, 7, 4, 1, 8, 5, 3][Math.floor(8 * rnd(x, z, 5))]);
  }
  (s.mark = Int16Array.from(mark)), (s.cars = Int32Array.from(cars));
}
