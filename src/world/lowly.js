// The low houses of Νίκαια, Κορυδαλλός, Κερατσίνι and Δραπετσώνα: those of the refugees of 1922 and what their grandchildren built on top. No map has them, so tools/infill.mjs made them up.
// Each says with its front wall that it is one of them, and how deep the yard before it is. From that follows what is here: a wall with an iron gate, pots, a vine, and the stair outside
// that every upper floor got when a daughter was married. Called by chunk.worker.js, and it goes into the props of the piece it stands in: nothing here is a draw call of its own.
import { rnd } from '../../tools/grid.mjs';
import { HEDGE, layer } from './grounds.js';

const PLAIN = 0, BARS = 1, ORNATE = 2, PLANT = 7;
const LIME = [0xf2ead8, 0xe9d6ae, 0xf4f1ea, 0xd9a878, 0xeadfc6, 0xc9d3cf, 0xe6c08c, 0xf0ebe0, 0xd98f73, 0xdcd3c0, 0xb9c9d2, 0xefe3c6]; // lime wash, ochre, and what was left over in the tin
const IRON = [0x27402f, 0x2f5c86, 0x5d2a22, 0x3a3d40], CEMENT = 0xd6d1c6, GATE = 1.05, STEPS = 15;
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(r * a.length))];

/** The number that a wall has in the map (tools/chunk-worker.mjs): what sort of wall, how busy the street before it is, and at the front of such a house one more than its yard is deep, in decimetres. */
export const wall = (v) => [v & 3, (v >> 2) & 3];
export const yard = (v) => ((v >> 4) - 1) / 10; // less than nothing: it is no such house

/** What the map says of such a house, made fit to be drawn: b.own is its front, { i, back }. Without a shop the rooms are low, and so is the house.
    Behind a wall and a gate nobody keeps a shop. Where the map has one (`shop`) the yard is an open forecourt instead. */
export function settle(b, shop) {
  if (shop) b.own.back = 0;
  else if (b.own.back > 0 && b.style === 0 && b.levels > 1) b.homely = true;
  b.low = b.levels < 2 || b.style === 1 || !!b.homely;
  if (b.levels > 1) b.height = (b.low ? 3.4 : 4.1) + 3 * (b.levels - 1);
  b.paint = pick(LIME, rnd(b.seed, 47));
}

/** What stops a cab before the house: [a, b], relative to the piece. */
export function walls(b) {
  const { i, back } = b.own, ring = b.rings[0].map(([x, z]) => [x, z]);
  if (!(back > 0)) return [];
  const A = ring[i], B = ring[(i + 1) % ring.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, n = [((B[1] - A[1]) / l) * back, (-(B[0] - A[0]) / l) * back], a = [A[0] + n[0], A[1] + n[1]], z = [B[0] + n[0], B[1] + n[1]];
  return [[a, z], [A, a], [z, B]];
}

/** The yard. at(u, o, y): a place before the front, u along it and o out of it. ground(u, o): how high the pavement is there. fine: a machine with room for more shapes; the others see
    the same yard, but the stair is a ramp and there is one plant where there were three. */
export function court(P, b, len, at, { R, F, N3, R3, UP }, ground, fine) {
  const D = b.own.back, r = (k) => rnd(b.seed, 900 + k), GREEN = layer(HEDGE, fine);
  if (!(D > 0)) return;
  const high = 0.85 + 0.5 * r(1), g = 0.6 + r(2) * (len - GATE - 1.2), plaster = r(3) < 0.5 ? b.tint : 0xf4f1ea, iron = pick(IRON, r(4)), rail = r(5) < 0.6, O = D - 0.1, ring = b.rings[0], open = [ring[(b.own.i + 1) % 4][2], ring[(b.own.i + 3) % 4][2]];
  for (const [a, z] of [[0, g], [g + GATE, len]]) {
    const y = Math.min(ground(a, D), ground(z, D)), h = high + Math.abs(ground(a, D) - ground(z, D)), t = y + h; // up the hill it is level all the same
    P.quad(at(a, D, y - 0.1), at(z, D, y - 0.1), at(z, D, t), at(a, D, t), N3, PLAIN, plaster);
    P.quad(at(a, D + 0.03, t), at(z, D + 0.03, t), at(z, D - 0.2, t), at(a, D - 0.2, t), UP, PLAIN, 0xd9d5cb);
    if (fine) {
      P.quad(at(a, D + 0.03, t - 0.06), at(z, D + 0.03, t - 0.06), at(z, D + 0.03, t), at(a, D + 0.03, t), N3, PLAIN, 0xd9d5cb);
      for (const [u, s] of a ? [[a, -1]] : [[z, 1]]) P.quad(at(u, D - 0.09 + 0.09 * s, y), at(u, D - 0.09 - 0.09 * s, y), at(u, D - 0.09 - 0.09 * s, t), at(u, D - 0.09 + 0.09 * s, t), [R3[0] * s, 0, R3[2] * s], PLAIN, plaster); // its end at the gate
    }
    if (rail) P.quad(at(a, O, t), at(z, O, t), at(z, O, t + 0.65), at(a, O, t + 0.65), N3, BARS, iron, (z - a) / 1.6, 1);
    if (fine) for (let u = a + 0.45; u < z - 0.3; u += 0.8) { if (rnd(b.seed, u * 9, 903) < 0.45) P.quad(at(u - 0.36, D - 0.38, t - 0.55), at(u + 0.36, D - 0.38, t - 0.55), at(u + 0.36, D - 0.38, t + 0.55), at(u - 0.36, D - 0.38, t + 0.55), N3, PLANT, u % 0.3 < 0.15 ? 0xffffff : 0xdfe6cf); }
    else if (z - a > 1.4 && r(a ? 8 : 9) < 0.7) { const u = (a + z) / 2, w = Math.min(0.8, (z - a) / 2 - 0.1); P.quad(at(u - w, D - 0.38, t - 0.5), at(u + w, D - 0.38, t - 0.5), at(u + w, D - 0.38, t + 0.6), at(u - w, D - 0.38, t + 0.6), N3, GREEN, 0xffffff, w * 1.4, 1); }
  }
  const y = ground(g + GATE / 2, D);
  P.quad(at(g, D - 0.06, y + 0.05), at(g + GATE, D - 0.06, y + 0.05), at(g + GATE, D - 0.06, y + 1.75), at(g, D - 0.06, y + 1.75), N3, ORNATE, iron, 0.8, 1);
  // where nobody has built next door the yard has a wall of its own
  for (const [u, s, sort] of [[0, -1, open[0]], [len, 1, open[1]]]) {
    if (!sort) continue;
    const t = Math.min(ground(u, 0), ground(u, D)) + high, side = [R3[0] * s, 0, R3[2] * s];
    P.quad(at(u, s > 0 ? D : 0, t - high - 0.1), at(u, s > 0 ? 0 : D, t - high - 0.1), at(u, s > 0 ? 0 : D, t), at(u, s > 0 ? D : 0, t), side, PLAIN, plaster);
    if (fine) P.quad(at(u - 0.18 * s, s > 0 ? 0 : D, t - high), at(u - 0.18 * s, s > 0 ? D : 0, t - high), at(u - 0.18 * s, s > 0 ? D : 0, t), at(u - 0.18 * s, s > 0 ? 0 : D, t), [-side[0], 0, -side[2]], PLAIN, plaster), P.quad(at(u, 0, t), at(u, D, t), at(u - 0.2 * s, D, t), at(u - 0.2 * s, 0, t), UP, PLAIN, 0xd9d5cb);
  }
  if (b.levels > 1 && D > 1.8 && r(6) < 0.75) return stair(P, b, len, at, { R, F, N3, R3, UP }, r(7) < 0.5, fine);
  if (!fine || D < 2.3 || r(10) > 0.45) return;
  // a vine on four sticks, over the table
  const u0 = 0.3 + r(11) * (len - 3.6), u1 = u0 + 3, h = b.y + 2.45;
  for (const u of [u0, u1]) P.thin(at(u, D - 0.45, ground(u, D)), at(u, D - 0.45, h), 0.035, N3, R3, 0x6e4c36);
  P.quad(at(u0 - 0.2, D - 0.3, h), at(u1 + 0.2, D - 0.3, h), at(u1 + 0.2, 0.05, h + 0.12), at(u0 - 0.2, 0.05, h + 0.12), UP, GREEN, 0xc9d3a8, 3, 1.6);
  P.quad(at(u0 - 0.2, 0.05, h + 0.1), at(u1 + 0.2, 0.05, h + 0.1), at(u1 + 0.2, D - 0.3, h - 0.02), at(u0 - 0.2, D - 0.3, h - 0.02), [0, -1, 0], GREEN, 0x8f9a72, 3, 1.6);
  P.quad(at(u0 - 0.2, D - 0.3, h - 0.28), at(u1 + 0.2, D - 0.3, h - 0.28), at(u1 + 0.2, D - 0.3, h + 0.02), at(u0 - 0.2, D - 0.3, h + 0.02), N3, GREEN, 0xb9c49a, 3, 0.35);
}

/** The upper floor belongs to the daughter, and has a stair of its own along the front. */
function stair(P, b, len, at, { R, F, N3, R3, UP }, turn, fine) {
  const W = 0.93, run = Math.min(0.27, (len - 1.25) / STEPS), y0 = b.y - 0.1, top = b.y + b.gf, up = (top - y0) / STEPS, a = 0.15, z = a + STEPS * run, e = Math.min(z + 1.1, len - 0.02), s = turn ? -1 : 1, U = (u) => (turn ? len - u : u);
  /** A quad whose corners were counted from the other end when the stair goes the other way. */
  const quad = (p, n, ...rest) => { const q = p.map(([u, o, y]) => at(U(u), o, y)); P.quad(...(turn ? [q[1], q[0], q[3], q[2]] : q), n, ...rest); };
  if (fine) for (let k = 0; k < STEPS; k++) {
    const u = a + k * run, y = y0 + (k + 1) * up, back = [-R3[0] * s, 0, -R3[2] * s];
    quad([[u, 0, y - up], [u, W, y - up], [u, W, y], [u, 0, y]], back, PLAIN, 0xc9c4b8);
    quad([[u, W, y], [u + run, W, y], [u + run, 0, y], [u, 0, y]], UP, PLAIN, CEMENT);
  } else quad([[a, W, y0 + up / 2], [z, W, top], [z, 0, top], [a, 0, y0 + up / 2]], [-R3[0] * s * 0.7, 0.7, -R3[2] * s * 0.7], PLAIN, CEMENT);
  quad([[a, W, y0], [z, W, y0], [z, W, top], [a, W, y0 + up]], N3, PLAIN, b.tint); // there is a store under it
  quad([[z, W, y0], [e, W, y0], [e, W, top], [z, W, top]], N3, PLAIN, b.tint);
  quad([[e, W, y0], [e, 0, y0], [e, 0, top], [e, W, top]], [R3[0] * s, 0, R3[2] * s], PLAIN, b.tint);
  quad([[z, W + 0.04, top], [e, W + 0.04, top], [e, 0, top], [z, 0, top]], UP, PLAIN, CEMENT);
  const iron = pick(IRON, rnd(b.seed, 914));
  quad([[a, W - 0.04, y0 + up], [z, W - 0.04, top], [z, W - 0.04, top + 0.9], [a, W - 0.04, y0 + up + 0.9]], N3, BARS, iron, 2.4, 1);
  quad([[z, W - 0.04, top], [e, W - 0.04, top], [e, W - 0.04, top + 0.9], [z, W - 0.04, top + 0.9]], N3, BARS, iron, 0.7, 1);
  if (fine) quad([[e - 0.03, W, top], [e - 0.03, 0, top], [e - 0.03, 0, top + 0.9], [e - 0.03, W, top + 0.9]], [R3[0] * s, 0, R3[2] * s], BARS, iron, 0.6, 1);
  if (fine) { const u = (a + z) / 2 + run * 2; quad([[u, W + 0.01, y0], [u + 0.62, W + 0.01, y0], [u + 0.62, W + 0.01, y0 + 1.35], [u, W + 0.01, y0 + 1.35]], N3, PLAIN, iron); } // the door of the store
}
