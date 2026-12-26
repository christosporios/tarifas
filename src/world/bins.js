// The big bins on wheels at the kerb: green, grey or bare metal for rubbish, blue for recycling, a few yellow ones. They widen towards the top and have a round lid, which
// some people leave open. What did not fit stands beside them: tied bags and pressed cartons.
import { rnd } from '../../tools/grid.mjs';

const PLAIN = 0; // layer of the props without a picture
const LOOKS = [[0x2f5a35, 0x274b2d], [0x2c5c9a, 0x244d84], [0x3c4143, 0x25292b], [0xc9a224, 0xb28c1c], [0x7c8385, 0x666d70]], DARK = 0x17191b, CARTON = 0xa9835a;
const BAGS = [0x17191c, 0x17191c, 0x1d2023, 0x24479a, 0xd2d2cc];
const FOOT = [0.52, 0.33, 0.18], RIM = [0.63, 0.47, 1.02]; // half as wide, half as deep, how high
const APART = 2.2; // nearer than this the next thing is a neighbour, and nothing is put down between the two

/** Which sides of a bin are free: [towards -r, towards +r]. S: things on the pavement as in the pieces of the map, k: this one. */
export function free(S, k) {
  const c = Math.cos(S[k + 2] / 1000), s = Math.sin(S[k + 2] / 1000), out = [true, true];
  for (let o = 0; o < S.length; o += 4) {
    const x = (S[o] - S[k]) / 50, z = (S[o + 1] - S[k + 1]) / 50, u = x * c + z * s;
    if (o !== k && Math.abs(u) < APART && Math.abs(z * c - x * s) < 1) out[+(u > 0)] = false;
  }
  return out;
}

/**
 * One bin. P: where the shapes go; at(u, v, h): a place, u to its right, v to the side with the pedal and h up; r, n: these two ways on the ground.
 * look: 0 green, 1 blue, 2 dark grey, 3 yellow, 4 bare metal. dice(k): numbers of its own from 0 to 1. sides: see free(). fine: a machine with room for more shapes.
 */
export function bin(P, at, r, n, look, dice, sides, fine) {
  const [body, lid] = LOOKS[look], open = dice(1) < 0.28;
  const way = (u, h, v) => [r[0] * u + n[0] * v, h, r[1] * u + n[1] * v], box = (u, v, h, hu, hv, hh, col) => P.box(at(u, v, h), r, n, hu, hv, hh, PLAIN, col);
  const [w0, d0, y0] = FOOT, [w1, d1, y1] = RIM;
  for (const s of [1, -1]) {
    P.quad(at(-w0 * s, d0 * s, y0), at(w0 * s, d0 * s, y0), at(w1 * s, d1 * s, y1), at(-w1 * s, d1 * s, y1), way(0, -0.16, s), PLAIN, body);
    P.quad(at(w0 * s, d0 * s, y0), at(w0 * s, -d0 * s, y0), at(w1 * s, -d1 * s, y1), at(w1 * s, d1 * s, y1), way(s, -0.13, 0), PLAIN, body);
    if (fine) {
      for (const u of [-0.3, 0, 0.3]) P.quad(at(u - 0.025 * s, 0.365 * s, 0.3), at(u + 0.025 * s, 0.365 * s, 0.3), at(u + 0.025 * s, 0.475 * s, 0.94), at(u - 0.025 * s, 0.475 * s, 0.94), way(0, -0.16, s), PLAIN, lid);
      box(0.7 * s, 0, 0.84, 0.06, 0.05, 0.05, DARK);
      for (const v of [-0.26, 0.26]) box(0.44 * s, v, 0, 0.04, 0.09, 0.18, DARK);
    } else box(0.44 * s, 0, 0, 0.04, 0.32, 0.19, DARK);
  }
  box(0, 0, 0.97, 0.67, 0.5, 0.06, lid);

  // the lid is half a barrel lying on its side; open, it has swung round to hang behind
  const steps = fine ? 6 : 4, edge = [];
  for (let k = 0; k <= steps; k++) { const a = (k / steps) * Math.PI, v = Math.cos(a) * 0.5, h = Math.sin(a) * 0.3; edge.push(open ? [-0.5 - h * 0.7, 1.53 - v * 0.98] : [v, 1.03 + h]); }
  for (let k = 0; k < steps; k++) {
    const [v0, h0] = edge[k], [v1, h1] = edge[k + 1];
    P.quad(at(-0.64, v0, h0), at(0.64, v0, h0), at(0.64, v1, h1), at(-0.64, v1, h1), way(0, v0 - v1, h1 - h0), PLAIN, lid);
  }
  for (const s of [-1, 1]) for (let k = 1; k < steps; k += 2) {
    const end = [0, k, k + 1, Math.min(k + 2, steps)].map((e) => at(0.64 * s, ...edge[e]));
    P.quad(...(open === s > 0 ? end : end.reverse()), way(s, 0, 0), PLAIN, lid);
  }

  /** A tied bag, as wide as it is full. */
  const bag = (u, v, h, wide, turn) => {
    const rings = fine ? [[0.74, 0], [1, 0.32], [0.98, 0.8], [0.62, 1.2], [0.13, 1.42], [0.26, 1.62]] : [[0.74, 0], [1, 0.5], [0.7, 1.12], [0.12, 1.45]], m = fine ? 8 : 6, col = BAGS[Math.floor(dice(turn) * BAGS.length)];
    const p = (k, j) => { const a = ((k % m) / m) * 6.2832 + turn, e = wide * rings[j][0] * (1 + 0.13 * Math.sin(k * 2.4 + j * 1.7 + turn)); return at(u + Math.cos(a) * e, v + Math.sin(a) * e, h + rings[j][1] * wide); };
    for (let j = 0; j + 1 < rings.length; j++) for (let k = 0; k < m; k++) {
      const a = ((k + 0.5) / m) * 6.2832 + turn, out = rings[j + 1][1] - rings[j][1], up = rings[j][0] - rings[j + 1][0], l = Math.hypot(out, up);
      P.quad(p(k + 1, j), p(k, j), p(k, j + 1), p(k + 1, j + 1), way((Math.cos(a) * out) / l, up / l, (Math.sin(a) * out) / l), PLAIN, col);
    }
  };
  if (open) bag(0.24, 0.02, 0.92, 0.3, 20), bag(-0.27, 0.05, 0.9, 0.27, 21);
  const where = sides[0] && sides[1] ? (dice(4) < 0.5 ? -1 : 1) : sides[1] ? 1 : sides[0] ? -1 : 0;
  if (!where) return;
  if (dice(14) < 0.45) { // whoever drives comes along the kerb and looks at this side: as wide as the bin, the carton would be all one sees of it
    const w = where * (0.16 + 0.12 * dice(15)), v = 0.22 * (dice(16) - 0.5), h = 0.45 + 0.35 * dice(17), u = where * (0.55 + 0.1 * h);
    P.quad(at(where * 0.9, v + w, 0), at(where * 0.9, v - w, 0), at(u, v - w, h), at(u, v + w, h), way(where, 0.3, 0), PLAIN, CARTON);
  }
  const many = dice(2) < 0.7 ? 1 + Math.floor(dice(3) * (fine ? 3.4 : 2)) : 0;
  for (let k = 0; k < many; k++) bag(where * (1.02 + 0.36 * (k % 2)), -0.24 + 0.24 * k, 0, 0.22 + 0.08 * dice(6 + k), 30 + k);
}

/** The numbers of a bin at x, z in its piece of the city. */
export const own = (x, z) => (k) => rnd(Math.round(x * 50), Math.round(z * 50), 900 + k);
