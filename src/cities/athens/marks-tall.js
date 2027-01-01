// What of marks.js is seen from far off: footbridges with a shape of their own, a neon sign, a lighthouse on land. `far` goes into the mesh of the houses, which reaches further than the props, and has plain colours only.
import { type } from '../../world/letters.js';
import { LIT, STEEL, WHITE } from './marks-frame.js';

const RUST = 0x6b4634, PANE = 0x9dbdb0, CONCRETE = 0xb9b6ad;
export const ROOM = 5.2; // metres from the road to the underside of a footbridge

/** How high the underside of a deck has to be: over the highest ground it crosses, its ends apart. */
const over = (F, half) => { let y = -1e9; for (let u = -half * 0.75; u <= half * 0.75; u += 2) y = Math.max(y, F.ground(u, 0)); return y + ROOM; };
/** A deck in pieces from -half to half, bent up a little: wide each way from its middle, so thick. Calls back with where it is there and how high its floor is. */
function deck(F, half, n, wide, thick, low, bow, col, rail) {
  const y = (u) => low + bow * (1 - (u / half) ** 2);
  for (let k = 0; k < n; k++) {
    const [a, b] = [k, k + 1].map((e) => -half + (2 * half * e) / n), end = (u) => [[u, -wide, y(u)], [u, wide, y(u)], [u, wide, y(u) + thick], [u, -wide, y(u) + thick]];
    F.solid(end(a), end(b), col, undefined, k === 0);
    for (const v of rail) F.block([(a + b) / 2, v], [(b - a) / 2, 0.03], [(b - a) / 2, 0.03], y((a + b) / 2) + thick, y((a + b) / 2) + thick + 1.15, PANE);
  }
  return (u) => y(u) + thick;
}
/** A flight of steps with its cheeks, from one place to another. */
const stairs = (F, [u, v, w], [x, y, z], half) => { const l = Math.hypot(x - u, y - v), n = [(-(y - v) / l) * half, ((x - u) / l) * half], end = (a, b, c) => [[a - n[0], b - n[1], c - 0.35], [a + n[0], b + n[1], c - 0.35], [a + n[0], b + n[1], c + 0.75], [a - n[0], b - n[1], c + 0.75]]; F.solid(end(u, v, w), end(x, y, z), WHITE); };

/** The footbridge of Santiago Calatrava at the Katehaki metro station: a white mast bent like a bow, 50 m high, holds the deck by fifteen parallel ropes. */
const MAST = 50, bow = (t) => 44 + 7.5 * (1 - (1 - t) ** 2);
export function katehaki(F, fine) {
  const half = 47, floor = deck(F, half, fine ? 14 : 8, 2.1, 0.7, over(F, half), 0.6, WHITE, [2.05]), foot = F.ground(44, -3.4) - 0.5;
  // the girder is on the side of the ropes
  for (let k = 0, n = fine ? 14 : 8; k < n; k++) { const [a, b] = [k, k + 1].map((e) => -half + (2 * half * e) / n), end = (u) => { const t = 0.75 + 0.75 * (0.5 + u / half / 2); return [[u, -2.8, floor(u) - 0.7], [u, -2, floor(u) - 0.7], [u, -2, floor(u) + t], [u, -2.8, floor(u) + t]]; }; F.solid(end(a), end(b), WHITE); }
  const at = (t) => { const u = bow(t), a = 2.2 - 1.8 * t, b = 1.1 - 0.75 * t, w = foot + (MAST - foot) * t; return [[u + a, -3.4 + b, w], [u + a, -3.4 - b, w], [u - a, -3.4 - b, w], [u - a, -3.4 + b, w]]; };
  for (let k = 0, n = fine ? 12 : 7; k < n; k++) F.solid(at(k / n), at((k + 1) / n), WHITE);
  for (let k = 0; k < 15; k += fine ? 1 : 2) { const t = 0.3 + 0.67 * (k / 14), u = 30 - 72 * (k / 14); F.rod([bow(t) - 2.2 + 1.8 * t, -3.4, foot + (MAST - foot) * t], [u, -2.4, floor(u) + 0.6], 0.045, 0.045, 3, STEEL); }
  for (const s of [-1, 1]) F.rod([bow(1), -3.4, MAST - 0.5], [55, -3.4 + s, F.ground(55, -3.4 + s) - 0.2], 0.05, 0.05, 3, STEEL);
  F.block([-41, 0], [0.9, 1.6], [0.9, 1.6], F.ground(-41, 0) - 1, floor(-41) - 0.6, WHITE), F.block([44, 0], [0.9, 1.6], [0.9, 1.6], F.ground(44, 0) - 1, floor(44) - 0.6, WHITE);
  stairs(F, [-26, 3.6, floor(-26)], [-41, 3.6, F.ground(-41, 3.6)], 1.1), stairs(F, [47, 1.2, floor(47)], [59, 1.2, F.ground(59, 1.2)], 1.1);
}
/** Over the coast road and the tram at Kalamaki: the deck hangs from two white arches, a lift of glass at each end. */
export function kalamaki(F, fine) {
  const half = 22.6, low = over(F, half), n = fine ? 14 : 8, floor = deck(F, half, n, 1.7, 0.45, low, 0.3, WHITE, [-1.65, 1.65]);
  for (const v of [-1.95, 1.95]) {
    const at = (k) => { const u = -half + (2 * half * k) / n; return [u, v * (1 - 0.25 * (1 - (u / half) ** 2)), low + 7.6 * (1 - (u / half) ** 2)]; };
    for (let k = 0; k < n; k++) F.rod(at(k), at(k + 1), 0.24, 0.24, fine ? 6 : 4, WHITE);
    for (let k = 1; k < n; k++) { const p = at(k); F.rod(p, [p[0], v * 0.9, floor(p[0])], 0.05, 0.05, 3, STEEL); }
  }
  for (const u of [-24, 24]) { F.block([u, 0], [1.3, 1.4], [1.3, 1.4], F.ground(u, 0) - 1, low + 3.4, PANE), F.block([u, 0], [1.45, 1.55], [1.45, 1.55], low + 3.4, low + 3.65, WHITE); for (const a of [-1, 1]) for (const b of [-1, 1]) F.block([u + a * 1.25, b * 1.35], [0.12, 0.12], [0.12, 0.12], F.ground(u, 0) - 1, low + 3.4, WHITE); }
}
/** Over Kifisias at Psychiko: green glass on both sides of the deck, between two towers of concrete. */
export function kifisias(F, fine) {
  const half = 19.6, low = over(F, half), floor = deck(F, half, fine ? 10 : 6, 1.7, 0.5, low, 0.25, 0xc9ccc8, []), n = fine ? 16 : 8;
  for (const v of [-1.68, 1.68]) for (let k = 0; k < n; k++) { const u = -half + (2 * half * (k + 0.5)) / n; F.block([u, v], [half / n - 0.05, 0.04], [half / n - 0.05, 0.04], floor(u), floor(u) + (k % 2 ? 2 : 2.25), 0x8fc4b2); }
  for (let k = 1; fine && k < 12; k++) { const u = -half + (2 * half * k) / 12; F.block([u, 0], [0.1, 1.9], [0.1, 1.9], floor(u) - 0.75, floor(u) - 0.45, 0xdfe1dc); }
  for (const u of [-21, 21]) F.block([u, 0], [1.4, 1.7], [1.4, 1.7], F.ground(u, 0) - 1, low - 0.1, CONCRETE), F.block([u, 0], [1.35, 1.65], [1.35, 1.65], low - 0.1, low + 3.2, 0x8fc4b2), F.block([u, 0], [1.5, 1.8], [1.5, 1.8], low + 3.2, low + 3.5, CONCRETE);
}
/** The footbridge of the port over Ακτή Καλλιμασιώτη, from the electric railway to the ships: ropes from one white mast hold the deck; a round balcony, a lift and two pairs of stairs on the quay, one flight and a lift at the station.
    Where it runs is from OpenStreetMap (way 142266167 and its stairs), its shape by eye from Commons: Piraeus ISAP terminus from the port side.JPG, Piraeus port pedestrian bridge.jpg. */
export function olp(F, fine) {
  const half = 20.2, low = over(F, half), n = fine ? 10 : 6, floor = deck(F, half, n, 1.6, 0.4, low, 0.25, 0xd5d8d6, []), w = floor(-half), top = 22, foot = F.ground(-18.7, 0) - 0.5, RAIL = 0xc6cbcc;
  const rail = (p, q, posts) => { F.rod([p[0], p[1], p[2] + 1.1], [q[0], q[1], q[2] + 1.1], 0.045, 0.045, 3, RAIL); if (fine) F.rod([p[0], p[1], p[2] + 0.55], [q[0], q[1], q[2] + 0.55], 0.025, 0.025, 3, RAIL); for (let k = 0; k <= posts; k++) { const m = [0, 1, 2].map((e) => p[e] + ((q[e] - p[e]) * k) / posts); F.rod(m, [m[0], m[1], m[2] + 1.1], 0.03, 0.03, 3, RAIL); } };
  for (const v of [-1.55, 1.55]) for (let k = 0; k < n; k++) { const [a, b] = [k, k + 1].map((e) => -half + (2 * half * e) / n); if (a > -17) rail([a, v, floor(a)], [b, v, floor(b)], fine ? 2 : 1); }
  // the round balcony on the quay
  const R = 3.7, on = (t) => [-21 + R * Math.cos(t), R * Math.sin(t), w], sides = fine ? 14 : 8;
  F.drum([-21, 0], [2.6, 2.6], [R, R], w - 0.5, w, sides, 0xd5d8d6, undefined);
  for (const from of [0.62, 1.14]) for (let k = 0, m = fine ? 4 : 2; k < m; k++) { const t = (e) => Math.PI * (from + (0.24 * e) / m); rail(on(t(k)), on(t(k + 1)), 1); } // open where the lift is
  // stairs and a moving one beside them, to the north and to the south
  for (const [s, far] of [[-1, 16.3], [1, 21]]) for (const [u, moving] of [[-20.2, 0], [-17.2, 1]]) {
    const end = far, b = 1.5, y = F.ground(u, s * end), wide = moving ? 0.75 : 1.05, col = moving ? 0x4d5357 : 0xbfc3c2, cut = (v, h) => [[u - wide, s * v, h - 0.4], [u + wide, s * v, h - 0.4], [u + wide, s * v, h], [u - wide, s * v, h]];
    F.solid(cut(b, w), cut(end, y + 0.1), col, undefined, true);
    if (fine && !moving) for (let k = 1; k < 11; k++) { const t = k / 11, v = b + (end - b) * t; F.block([u, s * v], [wide, 0.17], [wide, 0.17], w + (y - w) * t - 0.1, w + (y - w) * t + 0.1, 0xdadcd8); }
    for (const e of [-wide, wide]) rail([u + e, s * b, w], [u + e, s * end, y], fine ? 4 : 2);
  }
  // the mast: thin at the foot, broad where the ropes begin, a point at the top
  const cut = (y, a, b, u = 0) => [[a, b], [a, -b], [-a, -b], [-a, b]].map(([p, q]) => [-18.7 + u + p, q, y]);
  for (const [p, q] of [[cut(foot, 0.4, 0.3), cut(w + 1, 0.55, 0.34)], [cut(w + 1, 0.55, 0.34), cut(16, 0.95, 0.38, -0.15)], [cut(16, 0.95, 0.38, -0.15), cut(top, 0.12, 0.12, 0.5)]]) F.solid(p, q, WHITE);
  for (let k = 0; k < 6; k++) for (const v of [-1.5, 1.5]) { const u = -11 + k * 5; F.rod([-18.2, 0, 13.6 + k * 1.5], [u, v, floor(u)], 0.035, 0.035, 3, STEEL); }
  for (const v of [-1.6, 1.6]) F.rod([-19.3, 0, 16.4], [-23.8, v, w], 0.09, 0.09, fine ? 5 : 3, WHITE);
  // lifts of green glass, and what else carries the deck
  const lift = (u, v, half) => { const y = F.ground(u, v); F.block([u, v], [half, half], [half, half], y - 0.6, w + 3.2, 0x6f9c98), F.block([u, v], [half + 0.1, half + 0.1], [half + 0.1, half + 0.1], w + 3.2, w + 3.4, STEEL); for (const a of [-1, 1]) for (const b of [-1, 1]) F.block([u + a * half, v + b * half], [0.08, 0.08], [0.08, 0.08], y - 0.6, w + 3.2, STEEL); };
  lift(-23.6, 0, 1.1), lift(15.2, 2.9, 1.1);
  for (const v of [-1, 1]) F.rod([18.6, v * 0.5, F.ground(18.6, 0) - 0.5], [18.6, v * 1.3, low], 0.2, 0.2, fine ? 6 : 4, WHITE);
  stairs(F, [half, 0, floor(half) - 0.4], [31.2, 0, F.ground(31.2, 0) - 0.4], 1.5);
}
const GLOBE = 20.9, WIDE = 4.7;
/** The old sign of Olympic Airways: a globe of white neon with the five rings and one more. */
export function olympic(F, fine) {
  const n = fine ? 28 : 16, X = [0, 1, 0], Y = [0, 0, 1];
  for (const v of [-2.6, 2.6]) F.block([0, v], [0.22, 0.22], [0.22, 0.22], -0.6, 17.2, STEEL);
  for (const w of [8, 10.6, 13]) F.block([0, 0], [0.16, 3.3], [0.16, 3.3], w, w + 2, 0xd9dcda, undefined, true);
  F.hoop([0, 0, GLOBE], X, Y, WIDE, 0.14, n, WHITE), F.block([0, 0], [0.12, 5], [0.12, 5], 16.9, 19.3, 0x23303c, undefined, true);
}
export function neon(F, fine) {
  const n = fine ? 22 : 10, WIRE = 0x8a99a6, X = [0, 1, 0], Y = [0, 0, 1];
  F.hoop([0, 0, GLOBE], X, Y, WIDE, 0.17, n, WIRE, LIT);
  // the meridians are narrower the nearer they are to the middle
  for (const s of [0.33, 0.7]) { const at = (k) => { const t = (k / n) * 2 * Math.PI; return [0, WIDE * s * Math.cos(t), GLOBE + WIDE * Math.sin(t)]; }; for (let k = 0; k < n; k++) F.rod(at(k), at(k + 1), 0.05, 0.05, 3, WIRE, LIT); }
  for (const s of [-0.1, 0.33, 0.68]) { const e = Math.sqrt(1 - s * s) * WIDE; F.rod([0, -e, GLOBE + s * WIDE], [0, e, GLOBE + s * WIDE], 0.05, 0.05, 3, WIRE, LIT); }
  [[0, 3.5, 0xb07a18], [-0.45, 2.3, 0x8a99a6], [0.5, 1.6, 0x1d3f9a], [-0.35, 0.8, 0xa01c22], [0.5, 0.2, 0x8a99a6], [0, -0.7, 0xb07a18]].forEach(([v, w, col], k) => { for (const s of [-1, 1]) F.hoop([s * (0.2 + 0.04 * (k % 3)), v, GLOBE + w], X, Y, 0.95, 0.12, fine ? 14 : 7, col, LIT); });
  return [[3, 0, 1, 7, 1.4, 1.6, 1.9], [-3, 0, 1, 7, 1.4, 1.6, 1.9]];
}
/** What is written on them, as `boards` in seafront.js, but in the frame of the mark: [right, up]. */
export const WRITTEN = {
  olympic: [{ w: 512, h: 128, v: 0, up: 18.1, hw: 5, hh: 1.2, gap: 0.16, lit: 1.3, draw(g) {
    (g.fillStyle = '#23303c'), g.fillRect(0, 0, 512, 128), (g.fillStyle = '#f4f7f8'), (g.textAlign = 'center'), g.save(), g.transform(1, 0, -0.22, 1, 14, 0);
    (g.font = type('plain', 82)), g.fillText('OLYMPIC', 256, 74, 470), (g.font = type('plain', 40)), g.fillText('A I R W A Y S', 256, 116, 380), g.restore();
  } }],
};
/** The lighthouse of Acharnon: a shaft of rusty steel on four splayed legs, half moons of green neon on its sides. */
export function lighthouse(F, fine) {
  const n = fine ? 10 : 6;
  for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) F.rod([a * 1.5, b * 1.5, -0.4], [a * 0.45, b * 0.45, 3.2], 0.16, 0.2, 4, RUST);
  F.drum([0, 0], [0.55, 0.8], [0.5, 0.72], 2.6, 14.6, n, RUST), F.drum([0, 0], [0.5, 0.72], [0.15, 0.7], 14.6, 15.2, n, RUST);
}
export function moons(F, fine) {
  const n = fine ? 8 : 5;
  for (const [w, s] of [[5.6, -1], [7.4, 1], [9.4, 1], [11.6, -1]]) for (let e = 0; e < (fine ? 3 : 1); e++) {
    const R = 1.25 - e * 0.28, at = (k) => { const t = -Math.PI / 2 + (k / n) * Math.PI; return [0, s * (0.72 + 0.62 * R * Math.cos(t)), w + R * Math.sin(t)]; };
    for (let k = 0; k < n; k++) F.rod(at(k), at(k + 1), 0.05, 0.05, 3, 0x1f8f78, LIT);
  }
  F.block([0.56, 0], [0.04, 0.05], [0.04, 0.05], 5, 7.6, 0x1f8f78, LIT);
  return [[2, 0, 3, 5, 0.6, 2.6, 2]];
}
