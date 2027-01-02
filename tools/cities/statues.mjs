// People and horses of bronze and marble, made of round skins; for squares that a cab drives round.
import { MARBLE, SLABS, circle } from '../site.mjs';
import { lerp } from './shapes.mjs';

const BRONZE = 0x54695f, turn = ([x, z], a) => [Math.cos(a) * x - Math.sin(a) * z, Math.sin(a) * x + Math.cos(a) * z];
/** A round limb through points [ahead, up, aside], each with its thickness, or two of them: [along, across]. */
function limb(S, at, look, k, line, col, sides = 8) {
  const P = line.map(([a, y, s]) => [a, y, s]);
  S.skin(line.map(([a, y, s, r], i) => {
    const b = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], d = [0, 1, 2].map((e) => c[e] - b[e]), l = Math.hypot(...d) || 1, w = d.map((v) => v / l), [ra, rb] = Array.isArray(r) ? r : [r, r];
    // two directions across the limb: aside, and what is square to both
    let q = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    const f = q[0] * w[0] + q[1] * w[1] + q[2] * w[2];
    q = q.map((v, e) => v - f * w[e]);
    const m = Math.hypot(...q), u = q.map((v) => v / m), v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    return Array.from({ length: sides }, (_, n) => {
      const t = (n / sides) * 2 * Math.PI, e = [a, y, s].map((o, j) => o + u[j] * Math.cos(t) * rb + v[j] * Math.sin(t) * ra), [x, z] = turn([e[0] * k, e[2] * k], look);
      return [at[0] + x, at[1] + e[1] * k, at[2] + z];
    });
  }), col, { smooth: true, flood: 0.8 });
}
/** Somebody who stands. at: [x, height of the feet, z]; look: where he looks, an angle from east to south; tall: metres. robe: down to the feet; coat: to the knees; arm: 'up', 'out' or none. */
export function person(S, at, look, tall, { col = BRONZE, robe, coat = true, arm, staff } = {}) {
  const k = tall / 1.8, L = (line, sides) => limb(S, at, look, k, line, col, sides);
  if (robe) L([[0, 0, 0, [0.25, 0.3]], [0, 0.5, 0, [0.2, 0.25]], [0, 1, 0, [0.17, 0.21]], [0, 1.35, 0, [0.16, 0.24]], [0, 1.5, 0, [0.09, 0.12]]], 10);
  else {
    for (const s of [-0.11, 0.11]) L([[s * 0.5 + 0.07, 0, s, [0.14, 0.07]], [s * 0.5, 0.09, s, 0.075], [s * 0.3, 0.5, s, 0.085], [0, 0.95, s * 0.8, 0.11]]);
    L([[0, coat ? 0.55 : 0.88, 0, coat ? [0.21, 0.25] : [0.13, 0.17]], [0, 1, 0, [0.14, 0.18]], [0, 1.35, 0, [0.15, 0.23]], [0, 1.5, 0, [0.08, 0.11]]], 10);
  }
  L([[0, 1.46, 0, 0.065], [0.01, 1.56, 0, 0.075], [0.02, 1.67, 0, [0.115, 0.09]], [0.01, 1.77, 0, [0.085, 0.07]], [0, 1.81, 0, 0.02]]);
  L([[0, 1.42, -0.23, 0.07], [0.02, 1.12, -0.29, 0.055], [0.12, 0.88, -0.26, 0.045]]);
  if (arm === 'up') L([[0, 1.42, 0.23, 0.07], [0.12, 1.62, 0.33, 0.055], [0.22, 1.95, 0.36, 0.045]]);
  else if (arm === 'out') L([[0, 1.42, 0.23, 0.07], [0.22, 1.3, 0.32, 0.055], [0.5, 1.34, 0.32, 0.045]]);
  else L([[0, 1.42, 0.23, 0.07], [0.03, 1.12, 0.29, 0.055], [0.2, 1.05, 0.2, 0.045]]);
  if (staff) L([[0.24, 0, 0.36, 0.018], [0.24, staff, 0.36, 0.018]], 5);
}
/** A horse with its rider. rear: how steeply it goes up, as an angle; tall: height of its back in metres when it stands. */
export function rider(S, at, look, tall, { col = BRONZE, rear = 0, cape } = {}) {
  const k = tall / 1.55, c = Math.cos(rear), s = Math.sin(rear), B = ([a, y, o, r]) => [(a + 0.55) * c - (y - 0.9) * s - 0.55, 0.9 + (a + 0.55) * s + (y - 0.9) * c, o, r], L = (line, sides) => limb(S, at, look, k, line, col, sides), T = (line, sides) => L(line.map(B), sides);
  T([[-0.82, 1.25, 0, 0.1], [-0.72, 1.24, 0, [0.29, 0.27]], [-0.4, 1.23, 0, [0.31, 0.28]], [0.05, 1.2, 0, [0.3, 0.27]], [0.42, 1.25, 0, [0.31, 0.25]], [0.66, 1.33, 0, [0.2, 0.17]]], 12);
  T([[0.45, 1.3, 0, [0.25, 0.16]], [0.72, 1.62, 0, [0.19, 0.12]], [0.9, 1.92, 0, [0.14, 0.09]], [1, 2.02, 0, [0.1, 0.07]]], 10);
  T([[0.88, 2.04, 0, [0.11, 0.09]], [1.08, 1.96, 0, [0.12, 0.085]], [1.34, 1.74, 0, [0.075, 0.055]], [1.42, 1.67, 0, 0.04]], 8);
  for (const o of [-0.06, 0.06]) T([[0.92, 2.1, o, 0.03], [0.92, 2.2, o, 0.008]], 5);
  T([[-0.8, 1.38, 0, 0.05], [-1, 1.3, 0, 0.09], [-1.12, 0.95, 0, 0.09], [-1.08, 0.6, 0, 0.02]], 7);
  for (const o of [-0.14, 0.14]) {
    // the hind legs stand, the front ones step or paw the air
    const h = B([-0.62, 1.05, o, 0]);
    L([[h[0], h[1], o, 0.16], [h[0] + 0.16, 0.72, o, 0.095], [h[0] - 0.1, 0.42, o, 0.06], [h[0] + 0.02, 0.1, o, 0.045], [h[0] + 0.07, 0, o, 0.06]], 7);
    if (rear) T([[0.5, 1.12, o, 0.13], [0.86, 0.98 + o * 0.8, o, 0.075], [0.78, 0.68 + o, o, 0.05], [0.62, 0.56 + o, o, 0.055]], 7);
    else if (o > 0) L([[0.5, 1.08, o, 0.12], [0.74, 0.86, o, 0.07], [0.7, 0.55, o, 0.045], [0.62, 0.46, o, 0.055]], 7);
    else L([[0.5, 1.08, o, 0.12], [0.5, 0.58, o, 0.065], [0.5, 0.1, o, 0.045], [0.55, 0, o, 0.06]], 7);
  }
  // the rider sits upright, however steep the horse
  const p = B([-0.02, 1.48, 0, 0]), R = ([a, y, o, r]) => [p[0] + a + rear * 0.12, p[1] + y, o, r], U = (line, sides) => L(line.map(R), sides);
  U([[-0.05, -0.1, 0, [0.17, 0.21]], [-0.02, 0.2, 0, [0.13, 0.17]], [0.03, 0.55, 0, [0.15, 0.22]], [0.04, 0.7, 0, [0.07, 0.1]]], 10);
  U([[0.04, 0.68, 0, 0.06], [0.06, 0.84, 0, [0.115, 0.09]], [0.05, 0.96, 0, 0.06]], 8);
  for (const o of [-1, 1]) U([[0, 0, o * 0.14, 0.11], [0.3, -0.12, o * 0.32, 0.085], [0.24, -0.5, o * 0.35, 0.055], [0.36, -0.58, o * 0.35, 0.05]], 7);
  U([[0.03, 0.6, -0.22, 0.065], [0.14, 0.32, -0.28, 0.05], [0.36, 0.3, -0.12, 0.04]], 7), U([[0.03, 0.6, 0.22, 0.065], [-0.02, 0.32, 0.36, 0.05], [0.2, 0.18, 0.4, 0.04]], 7);
  if (cape) U([[-0.06, 0.62, 0, [0.05, 0.2]], [-0.34, 0.36, 0, [0.04, 0.26]], [-0.72, 0.14, 0, [0.03, 0.3]]], 8);
}
/** A block of marble for them to stand on: [w, h, d] metres, turned like them. */
export function plinth(S, [x, z], look, [w, h, d], { col = MARBLE, steps = 1, room = 0.6 } = {}) {
  const q = (e) => [[-w / 2 - e, -d / 2 - e], [w / 2 + e, -d / 2 - e], [w / 2 + e, d / 2 + e], [-w / 2 - e, d / 2 + e]].map((p) => turn(p, look)).map(([a, b]) => [x + a, z + b]);
  for (let k = steps; k > 0; k--) S.prism(q(0.25 + k * 0.35), 0, (steps - k + 1) * 0.16, 0xcfc8b8);
  S.prism(q(0), 0, h, col, { pat: [SLABS, 1.4, h / Math.max(1, Math.round(h / 0.9))], flood: 0.7 }), S.prism(q(0.12), h - 0.22, h, col, { flood: 0.7 }), S.prism(q(0.14), 0, 0.4 + steps * 0.16, col, { flood: 0.7 });
  S.block(q(room + steps * 0.35));
}
export { BRONZE, limb, turn, circle, lerp };
