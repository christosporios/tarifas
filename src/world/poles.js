// Wooden poles with the electricity and the telephone of quiet streets, in Athens of those in the south, and a cable from them to every second house. Where they stand: tools/poles.mjs, which writes
// poles.bin beside the map. The poles go into the props of the piece that they stand in, the cables with the wires of the trolleybuses, so neither is a draw call of its own.
import { CITY } from '#here';
import { CHUNK, rnd } from '../../tools/grid.mjs';

const WOOD = [0x6d5b49, 0x5f4f40, 0x75685a], CHINA = 0xe9e6dc;
const TALL = 7.9, HALF = 0.11, CABLES = [7.6, 7.35, 7.1, 6.85, 5.95, 5.87], OUT = 0.15; // metres: a pole, half as thick, where its cables hang (electricity above, telephone below), and how far towards the street
const SAG = 0.45, NEAR = 12, FEW = 3; // metres; how far away a house is that hangs on a pole, and how many do
const key = (x, z) => `${Math.floor(x / CHUNK)} ${Math.floor(z / CHUNK)}`; // counted from a corner of a piece, as X0 and Z0 are

let rows = new Map(), asked;
/** Whole metres, how many poles, then the step to each in decimetres, the first one from those metres: see tools/poles.mjs. By piece: [x, z, towards the street in x and z, the next one]. */
export function read(buf) {
  const B = new Int16Array(buf), out = new Map();
  for (let p = 0; p < B.length; ) {
    let x = B[p] * 10, z = B[p + 1] * 10;
    const n = Math.abs(B[p + 2]), side = Math.sign(B[p + 2]), row = [];
    for (p += 3; row.length < n; p += 2) row.push([(x += B[p]) / 10, (z += B[p + 1]) / 10]);
    row.forEach((at, k) => {
      const a = row[Math.max(0, k - 1)], b = row[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, on = key(...at);
      (out.get(on) ?? out.set(on, []).get(on)).push({ x: at[0], z: at[1], r: [((b[1] - a[1]) / l) * side, (-(b[0] - a[0]) / l) * side], next: row[k + 1] });
    });
  }
  return out;
}
/** Asks for the list. Without it the streets have no poles, and nobody waits for them. get: load() of files.js. */
export const ready = (get) => (asked ??= get(CITY.south ? 'south/poles.bin' : 'map/poles.bin', 'arrayBuffer', read).then((r) => (rows = r), () => {}));
export const polesIn = (ox, oz) => rows.get(key(ox + 1, oz + 1)) || [];

/** Draws those of the piece whose corner is ox, oz, houses: those of the piece, already laid out. Gives the cables: from x, y, z to x, y, z, and so on. */
export function poles(P, houses, ox, oz, ground, fine) {
  const W = [];
  const hang = (a, b, sag, n) => {
    for (let k = 0, p = a; k < n; k++) {
      const t = (k + 1) / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
      W.push(...p, ...q), (p = q);
    }
  };
  for (const { x, z, r, next } of polesIn(ox, oz)) {
    const y = ground(x, z), at = [x - ox, y, z - oz], R = [r[0], 0, r[1]], N = [-r[1], 0, r[0]], seed = Math.round(x * 3 + z * 7), hook = (h, [px, py, pz] = at) => [px + r[0] * OUT, py + h, pz + r[1] * OUT];
    P.thin([at[0], y - 0.2, at[2]], [at[0], y + TALL, at[2]], HALF, N, R, WOOD[Math.floor(rnd(seed, 1) * 3)]);
    if (fine) for (const h of CABLES.slice(0, 4)) P.box([at[0] + r[0] * (HALF + 0.03), y + h - 0.05, at[2] + r[1] * (HALF + 0.03)], r, [N[0], N[2]], 0.05, 0.035, 0.09, 0, CHINA);
    if (next) for (const h of CABLES) hang(hook(h), hook(h, [next[0] - ox, ground(...next), next[1] - oz]), SAG, 5);
    const near = [];
    for (const b of houses) {
      if (b.style > 1 || b.top === undefined || rnd(b.seed, 920) < 0.45) continue;
      const ring = b.rings[0];
      ring.forEach((a, i) => {
        if (a[2] !== 1) return;
        const e = ring[(i + 1) % ring.length], dx = e[0] - a[0], dz = e[1] - a[1], t = Math.max(0.12, Math.min(0.88, ((at[0] - a[0]) * dx + (at[2] - a[1]) * dz) / (dx * dx + dz * dz || 1) + 0.3 * (rnd(b.seed, i, 921) - 0.5)));
        const p = [a[0] + dx * t, Math.min(b.top - 0.4, b.y + 5.3), a[1] + dz * t], d = Math.hypot(p[0] - at[0], p[2] - at[2]);
        if (d < NEAR && p[1] < y + CABLES[3] + 1) near.push({ b, p, d });
      });
    }
    const done = new Set();
    for (const { b, p } of near.sort((a, b) => a.d - b.d)) if (!done.has(b) && done.size < FEW) done.add(b), hang(hook(CABLES[3]), p, 0.25, 4);
  }
  return W;
}
