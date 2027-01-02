// More of the buildings that everybody knows in London, and its monuments: the second half of london-landmarks.mjs, which says how to read them. x goes WEST here.
import { ARCHED, GLASS, NEO, PLAIN, PUNCHED, SHOP, SLABS, circle, grow, palace, portico, range, rect } from '../site.mjs';
import { across, light } from '../more.mjs';
import { arch, lerp, mid, ring, row } from './shapes.mjs';
import { limb, person, plinth as stand, rider } from './statues.mjs';

/** A cab stops at the stone and not before it: many of them stand between two lanes. */
const plinth = (S, at, look, size, o) => stand(S, at, look, size, { room: 0.05, ...o });
const PORTLAND = 0xd9d3c4, PALE = 0xe6e1d4, LEAD = 0x767d80, SLATE = 0x565d66, BRONZE = 0x3b3f38, GOLD = 0xd6aa3c, GRANITE = 0xa9a49a, MARBLE = 0xece8dd, COPPER = 0x86a99a;
const level = (S, y, c, r, n = 20) => circle(...c, r, n).map(([x, z]) => [x, y, z]);
const turned = ([x, z], a, points) => points.map(([u, v]) => [x + Math.cos(a) * u - Math.sin(a) * v, z + Math.sin(a) * u + Math.cos(a) * v]);

// ---------------------------------------------------------------- monuments
/** The fountain of Piccadilly Circus, by Gilbert, 1893: everybody calls him Eros, and he is his brother Anteros, of aluminium, on one foot, with the bow in his hand. */
function eros(S, [b]) {
  const c = mid(b.rings[0]), D = 0x3f4a42; (S.flood = 1);
  for (const [r, y] of [[6.2, 0.18], [5.7, 0.36], [5.2, 0.54], [4.7, 0.72]]) S.prism(circle(...c, r, 8), 0, y, GRANITE);
  S.block(circle(...c, 5, 8)), S.prism(circle(...c, 3.3, 8), 0.7, 1.5, D);
  S.skin([level(S, 1.5, c, 3, 16), level(S, 2.1, c, 2.2, 16), level(S, 2.7, c, 1.3, 16), level(S, 3.4, c, 1.05, 16), level(S, 4.1, c, 1.9, 16), level(S, 4.35, c, 2, 16), level(S, 4.5, c, 1.2, 16), level(S, 5.4, c, 0.75, 16), level(S, 6.2, c, 0.95, 16), level(S, 6.4, c, 0.5, 16), level(S, 7.2, c, 0.3, 16), level(S, 7.7, c, 0.42, 16)], D, { smooth: true });
  const A = 0xb9bfc2, L = (line) => limb(S, [c[0], 7.7, c[1]], 0.9, 1.3, line, A);
  L([[0, 0, 0, 0.05], [0.05, 0.5, 0, 0.075], [0.12, 0.95, 0, 0.11], [0.2, 1.3, 0, [0.12, 0.17]], [0.28, 1.5, 0, 0.06], [0.33, 1.66, 0, 0.1], [0.34, 1.78, 0, 0.03]]), L([[0.1, 0.9, 0.05, 0.09], [-0.35, 0.75, 0.08, 0.07], [-0.75, 0.95, 0.08, 0.04]]), L([[0.25, 1.4, 0.18, 0.055], [0.6, 1.5, 0.25, 0.045], [0.95, 1.55, 0.25, 0.03]]), L([[0.25, 1.4, -0.18, 0.055], [-0.05, 1.3, -0.35, 0.045], [0.2, 1.5, -0.42, 0.03]]);
  for (const s of [-1, 1]) L([[0.15, 1.35, s * 0.08, [0.16, 0.03]], [-0.15, 1.75, s * 0.4, [0.24, 0.03]], [-0.45, 2, s * 0.75, [0.05, 0.02]]]);
  L([[0.85, 0.95, 0.25, 0.02], [1.02, 1.3, 0.25, 0.025], [0.98, 1.6, 0.25, 0.025], [0.8, 2.05, 0.25, 0.02]]);
}
/** The Duke of York's Column, 1834: 42 m with the man himself, who owed two million when he died. */
function yorkColumn(S, [b]) {
  const c = mid(b.rings[0]), q = (h) => turned(c, 0.55, [[-h, -h], [h, -h], [h, h], [-h, h]]); (S.flood = 1);
  S.prism(q(4), 0, 0.8, GRANITE), S.prism(q(3.3), 0.8, 2, GRANITE), S.prism(q(2.8), 2, 7, 0xb3a596, { pat: [SLABS, 1.6, 0.9] }), S.prism(q(3.1), 7, 7.6, GRANITE), S.block(q(3.4));
  S.skin([level(S, 7.6, c, 2.2), level(S, 8.3, c, 1.8), level(S, 20, c, 1.72), level(S, 32.6, c, 1.5), level(S, 33.4, c, 2.1)], 0xb3a596, { smooth: true }), S.prism(q(2.2), 33.4, 34.2, GRANITE), S.prism(circle(...c, 1.3, 12), 34.2, 37, GRANITE), S.prism(circle(...c, 1.35, 12), 37, 38, GRANITE, { shape: 5, rh: 0.9 }), person(S, [c[0], 37.7, c[1]], 1.1, 4.2, { col: BRONZE });
}
/** Boadicea and her daughters, by Thornycroft, 1902: a chariot with knives at its wheels and no reins on the horses, opposite Big Ben. */
function boadicea(S, [b]) {
  const c = mid(b.rings[0]), a = 2.75, f = (u, v) => turned(c, a, [[u, v]])[0], B = 0x3c463f; (S.flood = 1);
  plinth(S, c, a, [7, 2.9, 3.6], { col: GRANITE, steps: 1 });
  for (const v of [-0.85, 0.85]) horse(S, [f(1.7, v)[0], 2.9, f(1.7, v)[1]], a, 2, B, 0.35);
  S.prism(turned(c, a, [[-2.6, -0.9], [-0.9, -0.9], [-0.9, 0.9], [-2.6, 0.9]]), 3.5, 4.5, B);
  for (const s of [-1, 1]) S.skin([1.02, 1.16].map((v) => Array.from({ length: 16 }, (_, k) => { const t = (k / 16) * 6.2832, [x, z] = f(-1.8 + Math.cos(t) * 0.95, s * v); return [x, 3.85 + Math.sin(t) * 0.95, z]; })), B);
  const P = f(-1.7, 0); person(S, [P[0], 4.3, P[1]], a, 2.7, { col: B, robe: true, arm: 'up', staff: 2.6 });
  for (const v of [-0.6, 0.6]) { const p = f(-2.1, v); person(S, [p[0], 4.2, p[1]], a, 1.9, { col: B, robe: true }); }
}
/** A horse without a rider. */
function horse(S, at, look, tall, col, rear = 0) {
  const k = tall / 1.55, c = Math.cos(rear), s = Math.sin(rear), B = ([a, y, o, r]) => [(a + 0.55) * c - (y - 0.9) * s - 0.55, 0.9 + (a + 0.55) * s + (y - 0.9) * c, o, r], L = (line, sides) => limb(S, at, look, k, line, col, sides), T = (line, sides) => L(line.map(B), sides);
  T([[-0.82, 1.25, 0, 0.1], [-0.72, 1.24, 0, [0.29, 0.27]], [-0.4, 1.23, 0, [0.31, 0.28]], [0.05, 1.2, 0, [0.3, 0.27]], [0.42, 1.25, 0, [0.31, 0.25]], [0.66, 1.33, 0, [0.2, 0.17]]], 10);
  T([[0.45, 1.3, 0, [0.25, 0.16]], [0.72, 1.62, 0, [0.19, 0.12]], [0.9, 1.92, 0, [0.14, 0.09]], [1, 2.02, 0, [0.1, 0.07]]], 8), T([[0.88, 2.04, 0, [0.11, 0.09]], [1.08, 1.96, 0, [0.12, 0.085]], [1.34, 1.74, 0, [0.075, 0.055]], [1.42, 1.67, 0, 0.04]], 8), T([[-0.8, 1.38, 0, 0.05], [-1, 1.3, 0, 0.09], [-1.12, 0.95, 0, 0.09], [-1.08, 0.6, 0, 0.02]], 6);
  for (const o of [-0.14, 0.14]) { const h = B([-0.62, 1.05, o, 0]); L([[h[0], h[1], o, 0.16], [h[0] + 0.16, 0.72, o, 0.095], [h[0] - 0.1, 0.42, o, 0.06], [h[0] + 0.02, 0.1, o, 0.045], [h[0] + 0.07, 0, o, 0.06]], 6), T([[0.5, 1.12, o, 0.13], [0.86, 0.98 + o * 0.8, o, 0.075], [0.78, 0.68 + o, o, 0.05], [0.62, 0.56 + o, o, 0.055]], 6); }
}
/** The Albert Memorial, by George Gilbert Scott, 1872: Albert in gold leaf under a canopy of granite, mosaic and lead, 54 m high. */
function albert(S) {
  const c = [1299, 842], q = (h) => turned(c, 0, [[-h, -h], [h, -h], [h, h], [-h, h]]); S.settle([c], 0.5), (S.flood = 1);
  for (let k = 0; k < 10; k++) S.prism(q(19 - k), 0, 0.3 * (k + 1), 0xc3beb2);
  S.block(q(18)), S.prism(q(7), 3, 4.2, GRANITE), S.prism(q(6), 4.2, 7.6, MARBLE), S.prism(q(6.4), 7.6, 8.2, MARBLE);
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    for (const [e, f] of [[0, 0], [1.1, 0], [0, 1.1]]) S.prism(circle(c[0] + u * (4.9 - e), c[1] + v * (4.9 - f), 0.42, 10), 8.2, 19, e || f ? 0x8f5a4c : 0x7b7d80);
    S.prism(circle(c[0] + u * 4.7, c[1] + v * 4.7, 1.2, 8), 19, 20.2, GOLD), S.prism(circle(c[0] + u * 5.2, c[1] + v * 5.2, 0.9, 8), 20, 34, 0xa79c8c), S.prism(circle(c[0] + u * 5.2, c[1] + v * 5.2, 1, 8), 34, 39, LEAD, { shape: 6, rh: 4.9 });
    plinth(S, [c[0] + u * 16, c[1] + v * 16], 0, [4.4, 1.6, 4.4], { col: MARBLE, steps: 0 }), person(S, [c[0] + u * 16, 1.6, c[1] + v * 16], Math.atan2(v, u), 3, { col: MARBLE, robe: true }), person(S, [c[0] + u * 14.8, 1.6, c[1] + v * 16.4], Math.atan2(v, u), 2.4, { col: MARBLE });
  }
  for (const F of S.faces(q(5.6))) {
    arch(F, F.L / 2, 3.9, -1.2, 0, 19.6, 25, 0xb9ad9a, { n: 14 }), ring(F, F.L / 2, 3.9, 0.45, -0.2, 0.2, 19.6, GOLD, { n: 14 });
    F.S.prism(F.quad(0.2, F.L - 0.2, -1.2, 0.1), 25, 33.5, 0x6d7f9a, { shape: 1, rh: 8.3, dir: across(F, 90), roof: LEAD }), F.pediment(0.9, F.L - 0.9, -0.1, 0.25, 25.2, 6.8, GOLD, 0x53699a);
  }
  S.prism(q(3.2), 29, 37, LEAD), S.skin([level(S, 37, c, 2.9, 8), level(S, 40, c, 1.9, 8), level(S, 40.2, c, 2.3, 8), level(S, 45, c, 1, 8), level(S, 45.2, c, 1.4, 8), level(S, 51, c, 0.2, 8)], 0x8b8f86), S.prism(circle(...c, 0.16, 6), 50.5, 54.5, GOLD), S.prism([[c[0] - 1, c[1] - 0.1], [c[0] + 1, c[1] - 0.1], [c[0] + 1, c[1] + 0.1], [c[0] - 1, c[1] + 0.1]], 52.6, 52.9, GOLD);
  S.prism(q(1.9), 8.2, 10.4, GRANITE); // he sits, with the catalogue of his Great Exhibition on his knee
  const y = 10.4, L = (line) => limb(S, [c[0], y, c[1]], Math.PI / 2, 2.35, line, GOLD); L([[0, 0.5, 0, [0.22, 0.3]], [-0.04, 0.9, 0, [0.17, 0.26]], [-0.02, 1.15, 0, [0.08, 0.11]], [0.02, 1.32, 0, [0.12, 0.1]], [0, 1.45, 0, 0.03]]); for (const s of [-0.15, 0.15]) L([[0, 0.5, s, 0.14], [0.5, 0.55, s, 0.11], [0.56, 0.1, s, 0.08], [0.66, 0, s, 0.07]]), L([[0, 1.05, s * 1.6, 0.08], [0.12, 0.75, s * 2, 0.06], [0.42, 0.7, s * 1.4, 0.05]]);
  S.prism(circle(...c, 1.1, 8), y, y + 1.3, GOLD);
}

// ---------------------------------------------------------------- buildings with columns
/** A palace of pale stone with a temple front on one side. at: where along the front its middle is, 0 to 1. */
function classic(S, [b], { front: [A, B], h, floors, wall = PORTLAND, bay = 4, n = 6, wide, r = 0.6, y0 = 1.6, y1, v = 4, gable = 3, steps = 8, at = 0.5, attic = 0, roof = LEAD, ground = 0 }) {
  const R = b.rings[0], c = mid(R), F = S.face(A, B, c), m = F.L * at; (S.flood = 0.9), S.settle([F.at(m, 2), F.at(2, 2), F.at(F.L - 2, 2)], 0.5);
  palace(S, R, { h, floors, wall, trim: PALE, bay, attic, roof, ground, holes: b.rings.length > 1 ? b.rings.slice(1) : undefined, flood: 0.8 });
  portico(F, m - wide / 2, m + wide / 2, n, { v, r, y0, y1: y1 ?? h - 2, gable, col: PALE, steps, inner: PORTLAND });
  return { R, c, F, m };
}
/** St Martin-in-the-Fields, by Gibbs, 1726: a temple with a steeple on it, which half of America has copied since. */
function stMartin(S, b) {
  b = [{ ...b[0], rings: [[[-2226.7, 117.7], [-2226.7, 142.8], [-2268.8, 142.5], [-2268.6, 117.4]]] }]; // without its porch, which looks west over the square
  const { c, F, m } = classic(S, b, { front: [[-2226.7, 117.7], [-2226.7, 142.8]], h: 15, floors: 2, n: 6, wide: 21, r: 0.75, y0: 2.4, y1: 13.2, v: 7, gable: 4.4, steps: 11, bay: 5.5, roof: LEAD }), T = F.at(m, -5.5), q = (h) => F.quad(m - h, m + h, -5.5 - h, -5.5 + h);
  S.prism(grow(b[0].rings[0], -0.4), 15, 19.5, LEAD, { shape: 1, rh: 4.4, dir: across(F, 90), roof: LEAD });
  S.prism(q(4), 15, 25, PORTLAND, { pat: [ARCHED, 4, 8.5], from: 15.5 }), S.prism(q(4.4), 24.6, 25.4, PALE), S.prism(q(3.5), 25.4, 34, PORTLAND, { pat: [ARCHED, 3.5, 8] }), S.prism(q(3.9), 33.6, 34.3, PALE), S.prism(circle(...T, 3, 8), 34.3, 42, PORTLAND, { pat: [ARCHED, 2.2, 7] }), S.prism(circle(...T, 3.4, 8), 41.7, 42.3, PALE);
  const lv = (y, r) => level(S, y, T, r, 8); S.skin([lv(42.3, 2.7), lv(44, 2), lv(52, 1), lv(58.5, 0.12)], PALE), S.prism(circle(...T, 0.4, 8), 57.8, 58.7, GOLD), S.prism(circle(...T, 0.06, 4), 58.5, 61, GOLD);
  for (const W of S.faces(q(3.95))) { const d = (k, v) => Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * 6.2832, [x, z] = W.at(W.L / 2 + Math.cos(t) * k, v); return [x, 29 + Math.sin(t) * k, z]; }); S.skin([d(1.3, -0.5), d(1.3, 0.1)], 0x24416e, { flood: 1 }), S.skin([d(1.1, -0.5), d(1.1, 0.14)], GOLD, { flood: 1 }), S.skin([d(0.95, -0.5), d(0.95, 0.17)], 0x24416e, { flood: 1 }); }
}
const exchange = (S, b) => { const { F, m } = classic(S, b, { front: [[-4957.3, -378.2], [-4941.1, -413.5]], h: 20, floors: 3, n: 8, wide: 29, r: 0.85, y0: 2.6, y1: 16, v: 6, gable: 5, steps: 12, ground: 1 }), T = F.at(m, -70); S.prism(circle(...T, 2.6, 8), 20, 36, PORTLAND, { pat: [ARCHED, 2, 5] }), S.prism(circle(...T, 2.9, 12), 36, 42, LEAD, { shape: 5, rh: 5.8 }), S.prism(circle(...T, 0.07, 4), 41.8, 45, GOLD); };
const mansion = (S, b) => classic(S, b, { front: [[-4822, -365.7], [-4852.6, -356.5]], h: 21, floors: 4, n: 6, wide: 20, r: 0.75, y0: 4.6, y1: 17, v: 5, gable: 4, steps: 14, attic: 0 });
const tate = (S, b) => { const { F, m } = classic(S, b, { front: [[-2234.2, 2126], [-2224.8, 2144.3]], h: 16, floors: 2, n: 6, wide: 19, r: 0.8, y0: 3.2, y1: 14, v: 4, gable: 4.4, steps: 16, bay: 6 }), T = F.at(m, -16); S.prism(circle(...T, 9, 24), 16, 20, PORTLAND), S.prism(circle(...T, 8.6, 24), 20, 27, 0x8c9a98, { shape: 5, rh: 6.8 }), person(S, [F.at(m, 2)[0], 20.2, F.at(m, 2)[1]], Math.PI, 4, { col: BRONZE, robe: true, staff: 2.4 }); };
const war = (S, b) => { const { F, m } = classic(S, b, { front: [[-3510.2, 1527.3], [-3489.2, 1521.9]], h: 15, floors: 3, wall: 0xb79a72, n: 6, wide: 19, r: 0.75, y0: 2.2, y1: 13, v: 5, gable: 3.8, steps: 10 }), T = F.at(m, -14); S.prism(circle(...T, 6.4, 20), 15, 25, PORTLAND, { pat: [ARCHED, 2.5, 8] }), S.prism(circle(...T, 6.8, 20), 24.6, 25.4, PALE), S.prism(circle(...T, 6.3, 24), 25.4, 35, COPPER, { shape: 5, rh: 9.4 }), S.prism(circle(...T, 1, 8), 34.6, 37, PALE), S.prism(circle(...T, 1.1, 8), 37, 38.6, COPPER, { shape: 5, rh: 1.5 }); for (const s of [-1, 1]) { const p = F.at(m + s * 2.6, 32), q = F.at(m + s * 2.6, 17); S.skin([0, 1].map((k) => circle(0, 0, k ? 0.3 : 0.55, 10).map(([e, f]) => [lerp(q[0], p[0], k) + e, 3 + k * 2.4 + f, lerp(q[1], p[1], k)])), 0x59625c); } };
const apsley = (S, b) => classic(S, b, { front: [[-495.5, 743.5], [-525.4, 731.1]], h: 17.5, floors: 3, wall: 0xd3bf96, n: 4, wide: 15, r: 0.7, y0: 6, y1: 15.2, v: 2.4, gable: 3.4, steps: 0 });
/** The Banqueting House, by Inigo Jones, 1622: the first house in London that was not Gothic. King Charles stepped out of one of its windows to have his head cut off. */
const banqueting = (S, b) => { const { R, c } = classic(S, b, { front: [[-2283.6, 589.7], [-2289.8, 625.7]], h: 19, floors: 3, n: 2, wide: 3, r: 0.2, y0: 0.4, y1: 4, v: 0.5, gable: 0, steps: 0, bay: 5.1 }); for (const F of S.around(R)) if (F.L > 34) for (const [y0, y1] of [[4.6, 10.4], [11.2, 17]]) F.columns(range(1.4, F.L - 1.4, 8), 0.35, 0.42, y0, y1, PALE), F.box(0, F.L, 0, 0.9, y1, y1 + 0.7, PALE); };
const festival = (S, [b]) => { const R = b.rings[0]; (S.flood = 1), S.settle(R, 0.5), S.prism(R, 0, 5, 0x3c4a50, { pat: [GLASS, 3, 4.6], lit: 1 }), S.prism(grow(R, 0.8), 5, 6, PALE), S.prism(R, 6, 16, 0x6d8488, { pat: [GLASS, 2.4, 5], lit: 0.9 }), S.prism(grow(R, 0.8), 16, 19, PORTLAND), S.prism(grow(R, -14), 19, 29, PORTLAND, { roof: COPPER }), S.prism(grow(R, -13), 28.4, 29.6, 0x8fb0a2, { shape: 4, rh: 1 }); };
/** All Souls, by Nash, 1824: the church at the bend of Regent Street, with a round porch and a spire as sharp as a pencil. */
function allSouls(S, [b]) {
  const R = b.rings[0], c = mid(R), T = [-1099.5, -893]; (S.flood = 1), S.settle(R, 0.5), S.prism(R, 0, 13, PORTLAND, { pat: [PUNCHED, 3.6, 6] }), S.prism(grow(R, 0.4), 12.6, 13.4, PALE, { roof: LEAD });
  S.prism(circle(...T, 7, 24), 0, 1.4, PALE), S.prism(circle(...T, 4.4, 20), 1.4, 13, PORTLAND);
  for (let k = 0; k < 12; k++) { const t = (k / 12) * 6.2832, p = [T[0] + Math.cos(t) * 6.2, T[1] + Math.sin(t) * 6.2]; S.prism(circle(...p, 0.48, 10), 1.4, 10.6, PALE); }
  S.prism(circle(...T, 6.9, 24), 10.6, 12.6, PALE), S.prism(circle(...T, 4.2, 20), 12.6, 21, PORTLAND);
  for (let k = 0; k < 14; k++) { const t = (k / 14) * 6.2832; S.prism(circle(T[0] + Math.cos(t) * 3.9, T[1] + Math.sin(t) * 3.9, 0.3, 8), 14, 20, PALE); }
  S.prism(circle(...T, 4.5, 20), 20, 21, PALE); const lv = (y, r) => level(S, y, T, r, 14); S.skin([lv(21, 3.2), lv(40, 0.08)], PALE); S.block(circle(...T, 6.6, 12));
}
/** Liberty, 1924: a Tudor shop built from the timbers of two ships of the line. */
function liberty(S, [b]) {
  const R = b.rings[0], c = mid(R), PLASTER = 0xe9e3d2, OAK = 0x2c231c; (S.flood = 1), S.settle(R, 0.5), S.prism(R, 0, 4.6, 0x2a211b, { pat: [SHOP, 3.6, 4.4], lit: 1 }), S.prism(grow(R, 0.5), 4.6, 5, OAK), S.prism(R, 5, 18, PLASTER), S.prism(grow(R, 0.3), 18, 18.5, OAK), S.prism(R, 18.2, 25, 0x6a5348, { shape: 2, rh: 6.6, roof: 0x6a5348 });
  for (const F of S.around(R)) {
    if (F.L < 9) continue;
    const n = Math.round(F.L / 1.25); for (const y of [5, 9.2, 13.5, 17.7]) F.box(0, F.L, 0, 0.14, y, y + 0.34, OAK); for (let k = 0; k <= n; k++) F.box((F.L * k) / n - 0.11, (F.L * k) / n + 0.11, 0, 0.12, 5, 18, OAK);
    for (let u = 4; u < F.L - 2; u += 7.4) { for (const y of [6.3, 10.5, 14.8]) F.box(u - 1.7, u + 1.7, 0, 0.75, y, y + 2.3, 0x33404a, { pat: [GLASS, 0.5, 0.7], lit: 0.8 }), F.box(u - 1.85, u + 1.85, 0, 0.9, y - 0.3, y, OAK); F.box(u - 2.6, u + 2.6, -4, 0.5, 18, 24, PLASTER, { shape: 1, rh: 4.6, dir: across(F, 90), roof: 0x6a5348 }), light(F, u, 1.6, 18.7, 20.6, { v: 0.55, frame: OAK, flat: true }); for (const s of [-1, 1]) F.beam(u, 23.7, u + s * 2.9, 18.3, 0.34, 0.5, 0.64, OAK); }
    F.box(F.L / 2 - 1.1, F.L / 2 - 0.1, -4.4, -3.2, 24, 29, 0x9c5138);
  }
}
const fortnum = (S, [b]) => { const R = b.rings[0]; (S.flood = 1), S.settle(R, 0.5), palace(S, R, { h: 25, floors: 6, wall: 0xa65a48, trim: PALE, bay: 3.4, ground: 1, shade: 0x5fb3a3, roof: LEAD, flood: 0.9 }); const F = S.around(R).filter((f) => f.L > 20).sort((p, q) => p.at(p.L / 2, 0)[1] - q.at(q.L / 2, 0)[1])[0], m = F.L / 2, d = (k, v) => Array.from({ length: 18 }, (_, i) => { const t = (i / 18) * 6.2832, [x, z] = F.at(m + Math.cos(t) * k, v); return [x, 10.5 + Math.sin(t) * k, z]; }); F.box(m - 1.9, m + 1.9, 0, 1.1, 6.4, 13.4, 0x6fb7a7), S.skin([d(1.35, 1), d(1.35, 1.25)], GOLD), S.skin([d(1.15, 1), d(1.15, 1.32)], 0xf1eee2), F.pediment(m - 2.1, m + 2.1, 0, 1.3, 13.4, 1.4, GOLD, 0x6fb7a7); };
/** The big screen on the roundabout at Waterloo: a drum of glass with a picture all round. */
const imax = (S, [b]) => { const c = mid(b.rings[0]); (S.flood = 1), S.settle(b.rings[0], 0.4), S.prism(circle(...c, 17, 32), 0, 5, 0x3a444a, { pat: [GLASS, 2, 4], lit: 1 }), S.prism(circle(...c, 20, 40), 5, 24, 0x6b8f9c, { pat: [GLASS, 2.4, 3.2], lit: 0.7 }), S.prism(circle(...c, 20.1, 40), 9, 20, 0xb4473a), S.prism(circle(...c, 20.4, 40), 23.6, 24.6, 0xd5d8d5); };
/** Horse Guards, by Kent, 1759: three arches, and a clock with a black mark at two, when a king was beheaded across the street. */
function guards(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([-2251.2, 619.5], [-2220.3, 625.6], [-2235, 560]); (S.flood = 1), S.settle(R, 0.5), palace(S, R, { h: 13, floors: 2, wall: PORTLAND, trim: PALE, bay: 4.2, roof: LEAD });
  const T = [c[0], c[1]], q = (h) => turned(T, 0.19, [[-h, -h], [h, -h], [h, h], [-h, h]]); S.prism(q(7), 12, 17, PORTLAND, { pat: [ARCHED, 4.6, 4.5] }), S.prism(q(4), 17, 24, PORTLAND, { pat: [ARCHED, 4, 6] }), S.prism(q(4.3), 23.6, 24.2, PALE), S.prism(circle(...T, 2.9, 8), 24.2, 29, PORTLAND, { pat: [ARCHED, 2.2, 4.4] }), S.prism(circle(...T, 3.1, 16), 29, 32.4, LEAD, { shape: 5, rh: 3.3 }), S.prism(circle(...T, 0.1, 5), 32, 35, GOLD);
  for (const W of S.faces(q(4.05))) { const d = (k, v) => Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * 6.2832, [x, z] = W.at(W.L / 2 + Math.cos(t) * k, v); return [x, 21 + Math.sin(t) * k, z]; }); S.skin([d(1.4, -0.2), d(1.4, 0.12)], 0xf1eee2, { flood: 1 }); }
}

/** Saint Sophia of Moscow Road, by Oldrid Scott, 1879: where the Greeks of London go to church, in yellow and red brick bands under a low dome. */
function sophia(S, [b]) {
  const R = b.rings[0], c = [2250.5, -275], a = 0.31, q = (u0, u1, v0, v1) => turned(c, a, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]), B = 0xb08a5c, BAND = 0x9a4a34; (S.flood = 1), S.settle(R, 0.5);
  S.prism(R, 0, 9, B, { pat: [ARCHED, 3.4, 7.5] }); for (const y of [1.2, 3.6, 6, 8.4]) S.prism(grow(R, 0.06), y, y + 0.45, BAND); S.prism(grow(R, 0.35), 9, 9.5, PALE, { roof: LEAD });
  for (const [u0, u1, v0, v1] of [[-11, 11, -5, 5], [-5, 5, -14, 14]]) { const p = q(u0, u1, v0, v1); S.prism(p, 9, 14, B), S.prism(grow(p, 0.07), 11, 11.5, BAND), S.prism(grow(p, 0.07), 13, 13.5, BAND), S.prism(grow(p, 0.25), 14, 17, B, { shape: 1, rh: 2.8, dir: u1 > v1 ? a : a + Math.PI / 2, roof: LEAD }); }
  S.prism(circle(...c, 6.2, 20), 14, 18.6, B, { pat: [ARCHED, 1.95, 4] }), S.prism(circle(...c, 6.3, 20), 15, 15.4, BAND), S.prism(circle(...c, 6.6, 20), 18.4, 19, PALE), S.prism(circle(...c, 6.4, 24), 19, 23.6, LEAD, { shape: 5, rh: 4.5 }), S.prism(circle(...c, 0.5, 8), 23.3, 24.2, GOLD);
  S.prism(circle(...c, 0.08, 4), 24, 26.6, GOLD), S.prism(turned(c, a, [[-0.7, -0.07], [0.7, -0.07], [0.7, 0.07], [-0.7, 0.07]]), 25.5, 25.7, GOLD);
}
/** The Brompton Oratory, 1884: a piece of Rome in Knightsbridge, its dome 61 m high. */
function oratory(S, [b]) {
  const R = b.rings[0], F = S.face([740.1, 1475.8], [703.8, 1459.1], mid(R)), T = F.at(F.L / 2, -48), m = F.L / 2; (S.flood = 1), S.settle(R, 0.5), S.prism(R, 0, 17, PORTLAND, { pat: [ARCHED, 5, 9] }), S.prism(grow(R, 0.5), 16.5, 17.4, PALE, { roof: LEAD });
  F.box(m - 11, m + 11, -6, 0.6, 0, 25, PORTLAND), F.pediment(m - 11, m + 11, -2, 1, 25, 4.6, PALE, PORTLAND);
  for (const u of range(m - 10, m + 10, 6)) F.columns([u], 1.1, 0.55, 1.6, 12, PALE), F.columns([u], 1, 0.45, 14, 23.6, PALE);
  for (const [y, v] of [[12, 1.9], [23.6, 1.7]]) F.box(m - 11.6, m + 11.6, 0, v, y, y + 1.3, PALE); F.box(m - 1.7, m + 1.7, 0.5, 0.8, 1.6, 7.5, 0x2c221b), F.box(1, m - 12, -4, 0.7, 0, 15, PORTLAND), F.box(m + 12, F.L - 1, -4, 0.7, 0, 15, PORTLAND);
  S.prism(circle(...T, 9.5, 24), 17, 31, PORTLAND, { pat: [ARCHED, 3.7, 11] }), S.prism(circle(...T, 10.1, 24), 30.4, 31.4, PALE), S.prism(circle(...T, 9.3, 28), 31.4, 47, LEAD, { shape: 5, rh: 15 }), S.prism(circle(...T, 2.2, 10), 46, 53, PORTLAND, { pat: [ARCHED, 1.4, 5] }), S.prism(circle(...T, 2.4, 10), 53, 57.5, LEAD, { shape: 5, rh: 4.3 }), S.prism(circle(...T, 0.1, 4), 57, 61, GOLD);
}
/** Somerset House, by Chambers, 1776: round a court where people skate at Christmas, and along the river. */
const somerset = (S, [b]) => { (S.flood = 1), S.settle(b.rings[0], 0.5), palace(S, b.rings[0], { h: 19, floors: 4, wall: PORTLAND, trim: PALE, bay: 3.8, ground: 1, roof: LEAD, holes: b.rings.slice(1), flood: 0.9 }); };
/** St James's Palace, 1536: dark red brick, and the gatehouse of Henry VIII with its two towers and its clock. */
function stJames(S, [b]) {
  const R = b.rings[0], BRICK = 0x6f3f30; (S.flood = 0.9), S.settle(R, 0.5), palace(S, R, { h: 11, floors: 3, wall: BRICK, trim: 0xc9bda6, bay: 3.6, roof: LEAD, holes: b.rings.slice(1) });
  const N = S.around(R).filter((f) => f.L > 9).sort((p, q) => p.at(p.L / 2, 0)[1] - p.at(p.L / 2, 0)[0] * 0.2 - (q.at(q.L / 2, 0)[1] - q.at(q.L / 2, 0)[0] * 0.2))[0], m = N.L / 2;
  N.box(m - 3, m + 3, -7, 0.4, 0, 17, BRICK), N.box(m - 1.8, m + 1.8, 0.3, 0.55, 0, 4.6, 0x241c17), N.box(m - 1.1, m + 1.1, 0.3, 0.6, 12.6, 14.8, 0xf0ead8);
  for (const s of [-1, 1]) { const p = N.at(m + s * 4.4, -0.4); S.prism(circle(...p, 1.9, 8), 0, 19, BRICK, { pat: [PUNCHED, 1.5, 4] }), S.prism(circle(...p, 2.1, 8), 18.6, 19.2, 0xc9bda6); for (let k = 0; k < 8; k++) { const t = (k / 8) * 6.2832 + 0.39; S.prism(circle(p[0] + Math.cos(t) * 1.75, p[1] + Math.sin(t) * 1.75, 0.34, 4), 19.2, 20.1, BRICK); } }
}
/** The Queen's House at Greenwich, by Inigo Jones, 1635, white between its colonnades. */
const queens = (S, b) => { (S.flood = 1), S.settle(b[0].rings[0], 0.5), palace(S, b[0].rings[0], { h: 12, floors: 2, wall: 0xf1ece0, trim: 0xf7f3e9, bay: 5, roof: LEAD, holes: b[0].rings.slice(1) }); };
/** The Guards of the Crimean War, 1861, cast from Russian cannon, with Honour above them. */
function crimea(S, [b]) {
  const c = mid(b.rings[0]), a = -1.1; (S.flood = 1), plinth(S, c, a, [5, 4.4, 4.4], { col: GRANITE, steps: 2 }), S.prism(turned(c, a, [[-1.4, -1.2], [1.4, -1.2], [1.4, 1.2], [-1.4, 1.2]]), 4.4, 7.4, GRANITE);
  const H = [c[0], 7.4, c[1]]; person(S, H, a, 3, { col: BRONZE, robe: true, arm: 'up' }); for (const v of [-1.5, 0, 1.5]) { const [p] = turned(c, a, [[1.9, v]]); person(S, [p[0], 4.4, p[1]], a, 2.6, { col: BRONZE }); }
}

/** The lights of Piccadilly Circus, there since 1908: one bright screen round the corner of a house. What they say is ours. */
function lights(S, [b]) {
  const R = b.rings[0], c = mid(R), W = [[-1711.6, -45.2], [-1707.2, -35.4], [-1705.5, -31.5], [-1703.1, -28.7], [-1700.5, -27.4], [-1697.4, -26.8], [-1693.8, -26.9], [-1690.6, -28], [-1680.5, -32.3]], COL = [0xd8342c, 0x1c4fa0, 0xf0b429, 0x1f8a5a, 0xe9e9ee]; (S.flood = 1), S.settle(R, 0.5);
  palace(S, R, { h: 24, floors: 6, wall: PORTLAND, trim: PALE, bay: 3.6, ground: 1, roof: LEAD });
  W.slice(1).forEach((q, i) => {
    const F = S.face(W[i], q, c), k = i < 1 ? 0 : i < 4 ? 1 : i < 7 ? 2 : 3;
    F.box(0, F.L, 0, 0.5, 5.2, 21.4, 0x15171b), F.box(0, F.L, 0.4, 0.62, 13.6, 21, COL[k === 3 ? 0 : k], { flood: 1, lit: 1 }), F.box(0, F.L, 0.4, 0.62, 9.6, 13.3, COL[(k + 2) % 5], { flood: 1, lit: 1 }), F.box(0, F.L, 0.4, 0.62, 5.6, 9.3, COL[(k + 3) % 5], { flood: 1, lit: 1 });
  });
  const A = S.face(W[0], W[1], c), B = S.face(W[7], W[8], c), M = S.face(W[4], W[5], c);
  for (const [F, big, two, three] of [[A, 'ΤΑΡΙΦΑΣ', 'TEA, NOW', 'MIND THE CAB'], [B, 'ΤΑΡΙΦΑΣ', 'RAIN LATER', 'RAIN NOW']]) F.sign(big, F.L / 2, 0.68, 16.4, 1.9, 0xffffff, { glow: 1 }), F.sign(two, F.L / 2, 0.68, 11, 1.2, 0xffffff, { glow: 1 }), F.sign(three, F.L / 2, 0.68, 7, 1, 0x15171b, { glow: 1 });
  M.sign('TAXI', M.L / 2, 0.75, 16.6, 1.3, 0xffffff, { glow: 1 });
}

export const MORE = [
  ['The lights of Piccadilly Circus', ['w153661809'], lights],
  ['Eros', ['w583928480'], eros], ['The Duke of York’s Column', ['w297204228'], yorkColumn, 1800], ['The Albert Memorial', [[1280, 823], [1318, 823], [1318, 861], [1280, 861]], albert, 1800],
  ['Boadicea', ['w231879495'], boadicea, 1200],
  ['St Martin-in-the-Fields', ['w30734422'], stMartin, 1600], ['The Royal Exchange', ['w367646970'], exchange], ['The Mansion House', ['w33695114'], mansion], ['Tate Britain', ['w24553580'], tate], ['The Imperial War Museum', ['w8614496'], war], ['Apsley House', ['w120316250'], apsley],
  ['The Banqueting House', ['w140470549'], banqueting], ['Horse Guards', ['w133153176'], guards], ['The Royal Festival Hall', ['w5987419'], festival], ['All Souls', ['w27922125'], allSouls], ['Liberty', ['w48180840'], liberty], ['Fortnum', ['w211484721'], fortnum], ['The IMAX', ['w123444154'], imax],
  ['Saint Sophia', ['w121375101'], sophia, 900], ['The Brompton Oratory', ['w851727368'], oratory, 1400], ['Somerset House', ['r23096607'], somerset], ['St James’s Palace', ['r545040'], stJames], ['The Queen’s House', ['r15327162'], queens], ['The Guards Crimean War Memorial', ['w572758808'], crimea],
];
