// The quay of Πασαλιμάνι, Νικολάου Γουλανδρή in the map: OpenStreetMap has it as a street, but it is where people walk beside the boats, below the street and behind a wall of stone. Here it is paved from
// that wall to the water, with bollards where it begins, so that no cab takes it for a street. Nothing drives or parks there (tools/promenade.mjs says so in graph.json). All places in world metres.
// Of the worker and the tests: what it changes in a piece of the map, what it builds there and what stops a cab, as the other `sites` of ground.js.
import { CHUNK, rnd, X0, Z0 } from '../../../tools/geo.mjs';
import { lay } from '../../world/grounds.js';

const Q = 1 / 50, KERB = 0.14, PLAIN = 0, PED = 2, ASPHALT = 0, hyp = Math.hypot;

/** The middle of the quay, from the bollards at the yacht club round the basin to its other end. */
export const WALK = [
  -7624.3, 4435.1, -7639.2, 4420, -7669.9, 4399.1, -7675.9, 4397.4, -7728.6, 4384.7, -7743.7, 4385.9, -7759.3, 4385.1, -7768.1, 4382.2, -7772.6, 4380.7, -7790.5, 4368.6, -7794.6, 4364.2, -7796.7, 4360.7, -7808.2, 4333.8,
  -7809.1, 4327.3, -7811.4, 4285.5, -7811.7, 4278.2, -7798.2, 4239.7, -7791.5, 4222.4, -7784.5, 4208.3, -7763, 4168.4, -7760.9, 4165.8, -7757.8, 4162.6, -7695.8, 4110.3, -7671.8, 4089.5, -7668.7, 4087.4, -7665.5, 4086,
  -7596.4, 4065.1, -7592.5, 4064.3, -7587.4, 4064.3, -7582.9, 4064.6, -7513.6, 4074.6, -7509.1, 4075.4, -7505.8, 4076.3, -7479.3, 4091, -7477.3, 4092.4, -7471.5, 4097.4, -7465.7, 4101.2, -7434.2, 4124, -7430.9, 4127.4,
  -7428.9, 4130.4, -7415.2, 4172.4, -7402.4, 4209, -7397.1, 4227.9, -7396.3, 4232.9, -7395.8, 4239.2, -7398.2, 4255.4, -7410.2, 4330.4, -7416.1, 4364.5, -7418.3, 4369.6, -7420.5, 4372.8, -7446.4, 4403.7, -7468.5, 4431.3, -7474.6, 4431.5,
];
export const WIDE = 6.3; // metres to each side of it that are paved: as far as the map has asphalt, and no other street is so near
const HIGH = 0.8, THICK = 0.2, BEHIND = 6.9, GAP = 1.3, EVERY = 48, FROM = 6, TO = WALK.length / 2 - 2; // the wall: its size, how far from the middle, openings for people, too narrow for a cab, and the points of WALK between which it stands
const POST = 0.09;

const at = (k) => [WALK[2 * k], WALK[2 * k + 1]], MANY = WALK.length / 2;
const [ax, az] = at(0), [bx, bz] = at(1), L0 = hyp(bx - ax, bz - az), D = [(bx - ax) / L0, (bz - az) / L0], N = [D[1], -D[0]]; // along the quay where it begins, and across it, to the land
/** Where one comes in by car: across the quay, from the water to the garden. */
export const MOUTH = [ax - N[0] * 5.6, az - N[1] * 5.6, ax + N[0] * 6.5, az + N[1] * 6.5];
export const BOLLARDS = Array.from({ length: 9 }, (_, k) => [MOUTH[0] + ((MOUTH[2] - MOUTH[0]) * k) / 8, MOUTH[1] + ((MOUTH[3] - MOUTH[1]) * k) / 8]);

/** A line beside the quay, on the side of the land. */
function beside(from, to, far) {
  const out = [];
  for (let k = from; k <= to; k++) {
    const dirs = [[k - 1, k], [k, k + 1]].filter(([a, b]) => a >= 0 && b < MANY).map(([a, b]) => { const [p, q] = [at(a), at(b)], l = hyp(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; });
    const u = dirs.reduce((s, d) => [s[0] + d[1], s[1] - d[0]], [0, 0]), l = hyp(...u), n = [u[0] / l, u[1] / l], wide = far / Math.max(0.5, n[0] * dirs[0][1] - n[1] * dirs[0][0]), [x, z] = at(k);
    out.push([x + n[0] * wide, z + n[1] * wide]);
  }
  return out;
}
/** The wall: from the bollards to the first house, and from the last one round the basin to the water. Between them the houses stand in the way. */
export const WALL = [[[MOUTH[2], MOUTH[3]], [-7643.6, 4423.6]], [[-7733.4, 4393.6], ...beside(FROM, TO, BEHIND), [-7467, 4440.3], [-7473.5, 4441.6], [-7480.5, 4437.6]]];
/** The same in straight pieces with the openings left out: [ax, az, bx, bz]. */
export const STONES = WALL.flatMap((line) => {
  const out = [];
  let run = EVERY / 2; // metres since the last opening
  for (let k = 1; k < line.length; k++) {
    const [p, q] = [line[k - 1], line[k]], l = hyp(q[0] - p[0], q[1] - p[1]), to = (t) => [p[0] + ((q[0] - p[0]) * t) / l, p[1] + ((q[1] - p[1]) * t) / l];
    let s = 0;
    for (let open = Math.max(1, EVERY - run); open + GAP + 1 < l; open += EVERY) out.push([...to(s), ...to(open)]), (s = open + GAP), (run = -open - GAP);
    out.push([...to(s), ...q]), (run += l);
  }
  return out;
});

const here = (x, z, ox, oz) => x >= ox && x < ox + CHUNK && z >= oz && z < oz + CHUNK;
const near = (ox, oz) => ox < -7380 && ox + CHUNK > -7830 && oz < 4460 && oz + CHUNK > 4045;
/** Is a place on what is paved here? */
export function onWalk(x, z) {
  if (x < -7830 || x > -7380 || z < 4045 || z > 4460 || (x - ax) * D[0] + (z - az) * D[1] < 0 && hyp(x - ax, z - az) < 30) return false;
  for (let k = 1; k < MANY; k++) {
    const [a, b] = at(k - 1), [c, d] = at(k), u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v)));
    if (hyp(x - a - u * t, z - b - v * t) < WIDE) return true;
  }
  return false;
}

/** Paving in place of the asphalt, and with it go the kerbs, the lines and the parked cars. */
export function tend(c, i, j) {
  const { ox, oz, s } = c;
  if (!near(ox, oz)) return;
  for (let k = 1; k < MANY; k++) {
    const [a, b] = at(k - 1), [p, q] = at(k), l = hyp(p - a, q - b), u = ((p - a) / l) * WIDE, v = ((q - b) / l) * WIDE;
    lay(c, ox, oz, PED, [ASPHALT], [a + v, b - u, p + v, q - u, p - v, q + u, a - v, b + u]);
    lay(c, ox, oz, PED, [ASPHALT], Array.from({ length: 12 }, (_, n) => [p + WIDE * Math.cos((n * Math.PI) / 6), q + WIDE * Math.sin((n * Math.PI) / 6)]).flat());
  }
  const on = (x, z) => onWalk(ox + x * Q, oz + z * Q);
  const kerb = Array.from(s.kerb || []).filter((_, n, K) => { const k = n - (n % 4); return !on((K[k] + K[k + 2]) / 2, (K[k + 1] + K[k + 3]) / 2); });
  // one where the asphalt ends, the paving to its left
  const half = 4.3, e = [ax - N[0] * half, az - N[1] * half, ax + N[0] * half, az + N[1] * half];
  if (here(ax, az, ox, oz)) kerb.push(...e.map((v, k) => Math.round((v - (k % 2 ? oz : ox)) / Q)));
  s.kerb = Int16Array.from(kerb);
  if (s.mark) s.mark = s.mark.filter((_, n, M) => { const k = n - (n % 6); return !on((M[k] + M[k + 2]) / 2, (M[k + 1] + M[k + 3]) / 2); });
  // the trees and benches of the map that are in the way of the wall
  const clear = (x, z) => STONES.every(([a, b, p, q]) => { const u = p - a, v = q - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))); return hyp(x - a - u * t, z - b - v * t) > 0.55; });
  for (const l of ['trees', 'stuff']) if (s[l]) s[l] = s[l].filter((_, n, T) => clear(ox + T[n - (n % 4)] * Q, oz + T[n - (n % 4) + 1] * Q));
  if (s.cars) s.cars = s.cars.filter((_, n, C) => !on(C[n - (n % 4)], C[n - (n % 4) + 1]));
}

/** What stops a cab. */
export function walls(i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  if (!near(ox, oz)) return [];
  return [...STONES.filter(([a, b, c, d]) => here((a + c) / 2, (b + d) / 2, ox, oz)), ...BOLLARDS.filter(([x, z]) => here(x, z, ox, oz)).flatMap(([x, z]) => [[x - POST, z, x + POST, z], [x, z - POST, x, z + POST]])];
}

export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  if (near(ox, oz)) {
    for (const [x, z] of BOLLARDS) if (here(x, z, ox, oz)) {
      const y = H(x, z) + KERB, c = [x - ox, y, z - oz];
      P.box(c, [1, 0], [0, 1], POST, POST, 0.95, PLAIN, 0x2e3437), P.box([c[0], y + 0.72, c[2]], [1, 0], [0, 1], POST + 0.008, POST + 0.008, 0.1, PLAIN, 0xe8e6dc);
    }
    // blocks of pale stone, each a little other than the next, under a flat cap
    for (const [a, b, c, d] of STONES) {
      if (!here((a + c) / 2, (b + d) / 2, ox, oz)) continue;
      const l = hyp(c - a, d - b), f = [(c - a) / l, (d - b) / l], r = [-f[1], f[0]], many = Math.max(1, Math.round(l / (fine ? 1.1 : 6))), half = l / many / 2;
      for (let k = 0; k < many; k++) {
        const t = (2 * k + 1) * half, x = a + f[0] * t, z = b + f[1] * t, y = H(x, z) + KERB, p = [x - ox, y - 0.3, z - oz];
        for (const [low, high, n] of fine ? [[0, 0.68, 0], [0.68, 0.42, 1]] : [[0, 1.1, 0]]) P.box([p[0], p[1] + low, p[2]], f, r, half - (fine ? 0.012 : 0), THICK - (fine ? 0.01 * n : 0), high - (fine ? 0.015 : 0), PLAIN, [0xb9ae98, 0xc4b9a3, 0xaea38e, 0xbfb6a4][Math.floor(4 * rnd(Math.round(x * 3), Math.round(z * 3), n))]);
        P.box([p[0], y + HIGH, p[2]], f, r, half + 0.005, THICK + 0.05, 0.08, PLAIN, 0xd2cabb);
      }
    }
  }
  return { glows: [], spots: [] };
}
