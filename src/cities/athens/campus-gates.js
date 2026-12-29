// The gates of the two campuses in Ζωγράφου, Πολυτεχνειούπολη and Πανεπιστημιούπολη, as photographs of 2016 to 2024 show them. One of the `sites` in ground.js.
// Each stands in a frame of its own (marks-frame.js) between or over its carriageways: u points out to the street, v to the right of who looks that way. All leaves and barriers are open, for a cab must get in.
// No photograph shows the gate of Καισαριανή: that one is made like its sister in Ζωγράφου and bears no name.
// The gate on Ταξίλου is a small one for people on foot: OpenStreetMap has it on the footway there, the photographs only the dark fence to both sides, so it is of the same iron.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { here } from '../../world/grounds.js';
import { type } from '../../world/letters.js';
import { BARS, GLASS, LIT, PLAIN, frame } from './marks-frame.js';

const Q = 1 / 50, KERB = 0.14;
const YELLOW = 0xe0c184, IRON = 0x24292b, GREEN = 0x23463a, RED = 0xa82a22, CONCRETE = 0xb3b0a6, WHITE = 0xe6e4dc, PEACH = 0xdcb48c, ROOF = 0x6f4a38;
/** kind, middle, heading out to the street; feet: what stops a cab, [u0, v0, u1, v1]; clear: how near no fence comes (tools/campus-edge.mjs). */
export const GATES = [
  { kind: 'zografou', x: 3824.5, z: -57.2, h: 2.484, clear: 10, feet: [[-1.6, -1.2, 1.4, 1.2], [-1.6, 8.3, 1.6, 9.5], [-1.6, -9.5, 1.6, -8.3]] },
  { kind: 'kokkinopoulou', x: 4058.8, z: -755.4, h: -2.484, clear: 10, feet: [[-1.7, -0.6, 1.7, 1], [-0.2, 7.8, 0.2, 8.2], [-0.2, -8.6, 0.2, -8.2]] },
  { kind: 'xenonon', x: 3840.5, z: -606, h: -2.264, clear: 9, feet: [[-3.2, 8.55, -2.8, 8.95], [-0.2, -9.2, 0.2, -8.8]] },
  { kind: 'katechaki', x: 4338, z: -648, h: -0.849, clear: 11, feet: [[-3.2, -1.9, 1, 1.9], [1.2, -0.9, 3, 0.9], [-3.4, 9, 3.4, 10], [-3.4, -10, 3.4, -9]] },
  { kind: 'ilisia', x: 4131.5, z: 523, h: -1.65, clear: 5.5, feet: [[-0.25, 4.4, 0.25, 4.9], [-0.25, -4.9, 0.25, -4.4], [0.6, 4.3, 1, 4.7]] },
  { kind: 'kaisariani', x: 3487.2, z: 957, h: 1.79, clear: 7, feet: [[-0.3, 5, 0.3, 5.6], [-0.3, -5.6, 0.3, -5], [-3.8, 6, -1.4, 8]] },
  { kind: 'taxilou', x: 2707.9, z: 333.5, h: -1.006, clear: 2.6, feet: [[-0.12, 1.6, 0.12, 1.84], [-0.12, -1.84, 0.12, -1.6]] },
];
/** For src/world/islands.js, as in islands.js: the islands that the gates stand on have grey kerbs, no hedge and no lamps but those of the gate (2 + 8 of FACT, which cannot be imported here: it asks '#ground'). What it makes up for an avenue went through the lodges. */
export const ISLANDS = GATES.map(({ x, z, h }) => { const u = Math.cos(h), v = Math.sin(h); return [10, x - 12 * u, z - 12 * v, 24 * u, 24 * v]; });
/** The box that the map has for the guard house of Κοκκινοπούλου. */
export const GONE = { '34_23': [[24609, 0.5]] };

const inPiece = (i, j) => GATES.filter(({ x, z }) => here(x, z, X0 + i * CHUNK, Z0 + j * CHUNK));
const on = ({ x, z, h }, u, v) => [x + Math.cos(h) * u - Math.sin(h) * v, z + Math.sin(h) * u + Math.cos(h) * v];

/** What several of them have: F the frame, and laid through it railings, a leaf of a gate and a barrier. */
function kit(P, F, fine) {
  const box = (u0, v0, u1, v1, w0, w1, col, layer) => F.block([(u0 + u1) / 2, (v0 + v1) / 2], [(u1 - u0) / 2, (v1 - v0) / 2], [(u1 - u0) / 2, (v1 - v0) / 2], w0, w1, col, layer, w0 > 0.5);
  const rails = (a, b, w0, w1, col) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = [[...b, w0], [...a, w0], [...a, w1], [...b, w1]].map(F.at), d = [p[0][0] - p[1][0], p[0][2] - p[1][2]], n = [d[1] / l, 0, -d[0] / l];
    P.quad(...p, n, BARS, col, l / 1.55);
  };
  const leaf = (a, b, high, col) => {
    rails(a, b, 0.15, high, col);
    for (const w of [0.12, high]) F.rod([...a, w], [...b, w], 0.045, 0.045, 4, col);
    if (fine) for (const p of [a, b]) F.rod([...p, 0], [...p, high + 0.05], 0.05, 0.05, 4, col);
  };
  const barrier = (u, v, lean, col = RED) => {
    box(u - 0.17, v - 0.17, u + 0.17, v + 0.17, -0.2, 1.05, col);
    const at = (t) => [u, v + lean * t * 0.5, 0.95 + t * 3.3];
    for (let k = 0; k < (fine ? 6 : 1); k++) F.rod(at(k / 6), at(fine ? (k + 1) / 6 : 1), 0.045, 0.045, 4, k % 2 ? 0xb3261e : 0xf0efe9);
  };
  const lamp = (u, v, arms) => {
    F.rod([u, v, 0], [u, v, 8], 0.09, 0.06, 5, 0x8d9294);
    return arms.map(([a, b]) => { F.rod([u, v, 7.9], [u + a, v + b, 8.3], 0.04, 0.04, 4, 0x8d9294); F.block([u + a, v + b], [0.16, 0.16], [0.2, 0.2], 8.2, 8.32, 0xfff2d8, LIT, true); return [u + a, v + b, 8.2, 1, 0.86, 0.62, 1]; });
  };
  return { box, rails, leaf, barrier, lamp };
}

const BUILD = {
  /** Two yellow blocks with a flat steel arch between them, and the guard house under it. */
  zografou(P, F, fine) {
    const { box, rails, leaf, barrier } = kit(P, F, fine), n = fine ? 12 : 6, S = 8.6, top = (v) => 5.1 + 1.9 * (1 - (v / S) ** 2), low = (v) => 4.5 + 1.35 * (1 - (v / S) ** 2), at = (k) => -S + (2 * S * k) / n;
    for (const s of [-1, 1]) {
      box(-1.6, s * 8.9 - 0.6, 1.6, s * 8.9 + 0.6, -0.6, 5.1, YELLOW), box(-1.65, s * 8.9 - 0.65, 1.65, s * 8.9 + 0.65, 5.1, 5.2, 0xc9ad76);
      leaf([-1.7, s * 8.1], [-6.4, s * 8.1], 2.7, IRON);
    }
    for (let k = 0; k < n; k++) {
      const a = at(k), b = at(k + 1), m = (a + b) / 2;
      F.face([[1.7, a, top(a)], [1.7, b, top(b)], [-4.6, b, top(b)], [-4.6, a, top(a)]], [0, 0, 1], 0x3a4042);
      F.face([[1.7, a, top(a) - 0.1], [1.7, b, top(b) - 0.1], [-4.6, b, top(b) - 0.1], [-4.6, a, top(a) - 0.1]], [0, 0, -1], 0x2c3133);
      for (const u of [1.7, -4.6]) F.face([[u, a, top(a) - 0.16], [u, b, top(b) - 0.16], [u, b, top(b) + 0.04], [u, a, top(a) + 0.04]], [u, 0, 0], IRON);
      F.rod([1.6, a, low(a)], [1.6, b, low(b)], 0.055, 0.055, 4, IRON);
      if (fine) F.rod([1.6, a, low(a)], [1.6, m, top(m) - 0.1], 0.035, 0.035, 3, IRON), F.rod([1.6, m, top(m) - 0.1], [1.6, b, low(b)], 0.035, 0.035, 3, IRON), F.rod([1.6, b, top(b) - 0.12], [-4.6, b, top(b) - 0.12], 0.05, 0.05, 3, IRON);
    }
    box(-1.6, -1.2, 1.4, 1.2, -0.6, 2.8, YELLOW);
    F.block([-0.1, 0], [1.7, 1.25], [0.05, 0.05], 2.8, 3.75, ROOF, PLAIN, true);
    F.face([[1.42, -0.7, 1.1], [1.42, 0.7, 1.1], [1.42, 0.7, 2.2], [1.42, -0.7, 2.2]], [1, 0, 0], 0x2f3436, GLASS), rails([1.46, -0.7], [1.46, 0.7], 1.1, 2.2, IRON);
    // the steel hoops that keep cars off the pavement in front
    if (fine) for (const v of [9.2, -9.2]) for (const u of [3.4, 5.2]) F.rod([u, v, 0], [u, v, 0.9], 0.04, 0.04, 4, IRON), F.rod([u, v, 0.9], [u + 0.9, v, 0.9], 0.04, 0.04, 4, IRON), F.rod([u + 0.9, v, 0.9], [u + 0.9, v, 0], 0.04, 0.04, 4, IRON);
    return [[-1, 4.6, 4.9, 1, 0.9, 0.7, 0.8], [-1, -4.6, 4.9, 1, 0.9, 0.7, 0.8]];
  },
  /** The white box between the ways of Κοκκινοπούλου, with the name on its roof. */
  kokkinopoulou(P, F, fine) {
    const { box, leaf, barrier, lamp } = kit(P, F, fine);
    box(-1.7, -0.6, 1.7, 1, -0.6, 2.7, WHITE), box(-2.1, -0.95, 2.1, 1.02, 2.7, 2.95, 0xcfccc2);
    F.face([[1.72, -0.4, 1], [1.72, 0.8, 1], [1.72, 0.8, 2.2], [1.72, -0.4, 2.2]], [1, 0, 0], 0x9fb4bd, GLASS);
    for (const s of [-1, 1]) F.face([[-1, 0.2 + s * 0.82, 1], [1, 0.2 + s * 0.82, 1], [1, 0.2 + s * 0.82, 2.2], [-1, 0.2 + s * 0.82, 2.2]], [0, s, 0], 0x9fb4bd, GLASS);
    box(0.4, -1.2, 0.5, 1, 2.95, 3.95, WHITE);
    for (const [v, s] of [[8, 1], [-8.4, -1]]) F.block([0, v], [0.2, 0.2], [0.2, 0.2], -0.4, 2.7, GREEN), leaf([-0.4, v], [-5, v + s * 0.2], 2.3, GREEN);
    barrier(-2.2, 0.7, 0.5), barrier(-2.2, -0.4, -1);
    return lamp(-3.2, 0.2, [[0, 1], [0, -1], [1, 0], [-1, 0]]);
  },
  /** Before the halls of residence: iron leaves. A street of the campus runs right behind them, so one has slid along the fence. For the other there is no room between the lanes: only its post is there. */
  xenonon(P, F, fine) {
    const { box, leaf, lamp } = kit(P, F, fine);
    for (const [u, v] of [[-3, 8.75], [0, -9]]) box(u - 0.18, v - 0.18, u + 0.18, v + 0.18, -0.4, 2.5, GREEN);
    leaf([0, -9.2], [0, -14.6], 2.1, GREEN);
    return lamp(0.8, -9.6, [[0, 1.2]]);
  },
  /** The concrete portal of Κατεχάκη with the red house under it and the red mast through it. */
  katechaki(P, F, fine) {
    const { box, barrier, rails } = kit(P, F, fine);
    for (const s of [-1, 1]) box(-3.4, s * 9.55 - 0.45, 3.4, s * 9.55 + 0.45, -0.8, 5.7, CONCRETE);
    for (const [a, b] of [[-3.4, -1.6], [1.4, 3.4]]) box(a, -10, b, 10, 5.7, 6.9, CONCRETE);
    F.face([[-1.6, -9, 6.5], [1.4, -9, 6.5], [1.4, 9, 6.5], [-1.6, 9, 6.5]], [0, 0, -1], 0x6f6d67);
    box(-3.2, -1.9, 0.9, 1.9, -0.6, 3.5, RED);
    for (const s of [-1, 1]) {
      F.face([[-2.8, s * 1.93, 1], [0.4, s * 1.93, 1], [0.4, s * 1.93, 2.15], [-2.8, s * 1.93, 2.15]], [0, s, 0], WHITE);
      F.face([[-2.7, s * 1.96, 1.1], [0.3, s * 1.96, 1.1], [0.3, s * 1.96, 2.05], [-2.7, s * 1.96, 2.05]], [0, s, 0], 0x7d929b, GLASS);
    }
    F.face([[0.93, -1.6, 1], [0.93, 1.6, 1], [0.93, 1.6, 2.15], [0.93, -1.6, 2.15]], [1, 0, 0], WHITE), F.face([[0.96, -1.5, 1.1], [0.96, 1.5, 1.1], [0.96, 1.5, 2.05], [0.96, -1.5, 2.05]], [1, 0, 0], 0x7d929b, GLASS);
    // the mast stands in front of the house and leaves the portal between its two beams
    const m = [[3.7, -0.8], [3.7, 0.8], [5.1, 0.8], [5.1, -0.8]], top = 12.5, step = 2.5;
    for (const p of m) F.rod([...p, 0], [...p, top], 0.11, 0.11, 4, RED);
    for (let w = step; w <= top; w += step) m.forEach((p, k) => { const q = m[(k + 1) % 4]; F.rod([...p, w], [...q, w], 0.07, 0.07, 3, RED); if (fine) F.rod([...(w % 5 ? p : q), w - step], [...(w % 5 ? q : p), w], 0.05, 0.05, 3, RED); });
    F.rod([4.4, 0.8, 7.6], [4.4, 6.4, 10.4], 0.1, 0.1, 4, RED), F.rod([4.4, 0.8, 10], [4.4, 6.4, 10.4], 0.08, 0.08, 4, RED);
    for (const [v, a] of [[2.8, 1.4], [6.2, 1.4]]) F.rod([4.4, v, 7.7 + v * 0.42], [2.6, v, 6.9], 0.03, 0.03, 3, 0x4a4a48);
    for (const [k, u] of [-6, -9.5, -13, -16.5].entries()) F.rod([u, 0, -0.3], [u, 0, 5.2 - k * 0.8], 0.13, 0.13, 6, RED);
    barrier(-3.9, 1.7, 1), barrier(-3.9, -1.7, -1);
    rails([-2.6, 9.05], [2.4, 9.05], 0.1, 4.2, 0x8c918f);
    return [[0, 5.4, 5.4, 1, 0.93, 0.78, 1], [0, -5.4, 5.4, 1, 0.93, 0.78, 1]];
  },
  /** Green iron leaves between pale posts, and a barrier with stripes. */
  ilisia(P, F, fine) {
    const { box, leaf, barrier } = kit(P, F, fine);
    for (const [v, s] of [[4.65, 1], [-4.65, -1]]) box(-0.25, v - 0.25, 0.25, v + 0.25, -0.4, 2.7, WHITE), box(-0.3, v - 0.3, 0.3, v + 0.3, 2.7, 2.8, 0xc9c6bb), leaf([-0.4, v + s * 0.1], [-4.4, v + s * 0.4], 2.3, 0x3d7a5a);
    barrier(0.8, 4.5, 1, WHITE);
    return [];
  },
  taxilou(P, F, fine) {
    const { box, leaf } = kit(P, F, fine);
    for (const s of [-1, 1]) box(-0.12, s * 1.72 - 0.12, 0.12, s * 1.72 + 0.12, -0.3, 2.3, IRON), leaf([-0.14, s * 1.62], [-1.6, s * 1.75], 2, IRON);
    return [];
  },
  kaisariani(P, F, fine) {
    const { box, leaf, barrier, lamp } = kit(P, F, fine);
    for (const [v, s] of [[5.3, 1], [-5.3, -1]]) box(-0.3, v - 0.3, 0.3, v + 0.3, -0.5, 2.7, WHITE), box(-0.36, v - 0.36, 0.36, v + 0.36, 2.7, 2.82, 0xc9c6bb), leaf([-0.45, v + s * 0.1], [-5.4, v + s * 0.5], 2.3, 0x3d7a5a);
    box(-3.8, 6.1, -1.4, 8, -0.5, 2.6, WHITE), box(-4, 5.95, -1.2, 8.2, 2.6, 2.75, 0xcfccc2);
    F.face([[-1.37, 6.4, 1], [-1.37, 7.7, 1], [-1.37, 7.7, 2.1], [-1.37, 6.4, 2.1]], [1, 0, 0], 0x9fb4bd, GLASS), F.face([[-3.4, 6.07, 1], [-1.8, 6.07, 1], [-1.8, 6.07, 2.1], [-3.4, 6.07, 2.1]], [0, -1, 0], 0x9fb4bd, GLASS);
    barrier(0.8, 5.3, 1);
    return lamp(1.2, -5.6, [[0, 0.9]]);
  },
};

/** The seal of the Polytechnic from afar: a ring with a figure in it. */
function seal(g, x, y, r, col) {
  (g.strokeStyle = g.fillStyle = col), (g.lineWidth = r * 0.12);
  for (const k of [1, 0.72]) g.beginPath(), g.arc(x, y, r * k, 0, 7), g.stroke();
  g.beginPath(), g.arc(x + r * 0.05, y - r * 0.38, r * 0.13, 0, 7), g.fill();
  (g.lineWidth = r * 0.16), (g.lineCap = 'round'), g.beginPath();
  for (const [a, b, c, d] of [[0, -0.2, -0.05, 0.15], [-0.05, 0.15, 0.25, 0.3], [0.25, 0.3, 0.15, 0.55], [-0.05, 0.15, -0.3, 0.5], [0, -0.1, 0.35, -0.3], [0, -0.1, -0.35, 0.05]]) g.moveTo(x + a * r, y + b * r), g.lineTo(x + c * r, y + d * r);
  g.stroke();
}
const ground = (g, w, h, col) => { (g.fillStyle = col), g.fillRect(0, 0, w, h); };
const say = (g, text, x, y, size, col, wide) => { (g.fillStyle = col), (g.textAlign = 'left'), (g.font = type('plain', size)), g.fillText(text, x, y, wide); };
const NAME = 'ΕΘΝΙΚΟ ΜΕΤΣΟΒΙΟ ΠΟΛΥΤΕΧΝΕΙΟ';
/** By gate: where in its frame, half as wide and high, which way it looks (1 the street, -1 the campus, 2 and -2 to the sides), the size of the picture and what is on it. */
const WRITTEN = {
  zografou: [{ u: 1.85, v: -1.6, w: 6.05, hw: 4.2, hh: 0.34, px: [620, 50], draw: (g) => (ground(g, 620, 50, '#d9dbd9'), seal(g, 30, 25, 19, '#2b3338'), say(g, NAME, 64, 35, 30, '#2b3338', 540)) }],
  kokkinopoulou: [{ u: 0.54, v: -0.1, w: 3.45, hw: 1.08, hh: 0.48, px: [250, 112], draw: (g) => (ground(g, 250, 112, '#eceae3'), seal(g, 42, 56, 32, '#2f3a40'), NAME.split(' ').forEach((t, k) => say(g, t, 88, 36 + k * 30, 23, '#2f3a40', 152))) }],
  katechaki: [2, -2, 1].map((way) => ({ u: way === 1 ? 0.95 : -1.2, v: way === 1 ? 0 : Math.sign(way) * 1.95, w: 2.85, hw: 1.5, hh: 0.5, way, px: [330, 110], draw: (g) => (ground(g, 330, 110, '#a02a22'), seal(g, 58, 55, 38, '#3a2523'), NAME.split(' ').forEach((t, k) => say(g, t, 118, 34 + k * 32, 26, '#e8ded6', 200))) })),
};

export function walls(i, j) {
  return inPiece(i, j).flatMap((G) => G.feet.flatMap(([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d]].map(([u, v], k, r) => [...on(G, u, v), ...on(G, ...r[(k + 1) % 4])])));
}
/** Whatever the map has where they stand. */
export function tend(c, i, j) {
  const own = inPiece(i, j), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  if (!own.length) return;
  if (GONE[`${i}_${j}`]) c.gone = [...GONE[`${i}_${j}`], ...(c.gone || [])];
  const near = (x, z) => own.some(({ feet, ...G }) => feet.some(([a, b, d, e]) => { const [px, pz] = on(G, (a + d) / 2, (b + e) / 2); return Math.hypot(x - px, z - pz) < 2 + Math.max(d - a, e - b) / 2; }));
  for (const k of ['trees', 'stuff', 'lamps']) {
    const S = c.s[k], out = [];
    if (!S) continue;
    for (let q = 0; q < S.length; q += 4) if (!near(ox + S[q] * Q, oz + S[q + 1] * Q)) out.push(...S.slice(q, q + 4));
    c.s[k] = S.constructor.from(out);
  }
}
export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  return { spots: [], glows: inPiece(i, j).flatMap((G) => {
    const y = H(G.x, G.z) + KERB, F = frame(P, G.x - ox, y, G.z - oz, G.h);
    return BUILD[G.kind](P, F, fine).map(([u, v, w, ...light]) => { const [x, z] = on(G, u, v); return [x - ox, y + w, z - oz, ...light]; });
  }) };
}
export function boards(i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  return inPiece(i, j).flatMap((G) => (WRITTEN[G.kind] || []).map(({ u, v, w, hw, hh, way = 1, px, draw }) => {
    const [x, z] = on(G, u, v), t = G.h + { 1: 0, 2: Math.PI / 2, '-2': -Math.PI / 2 }[way];
    return { key: `gate ${G.kind}`, w: px[0], h: px[1], draw, x: x - ox, y: H(G.x, G.z) + KERB + w, z: z - oz, r: [Math.sin(t), -Math.cos(t)], hw, hh, lit: 0.12, gap: 0 };
  }));
}
