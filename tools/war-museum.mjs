// The War Museum (Valentis, 1975) and what stands in its grounds. Places are counted from the north-west corner of its upper storey: u metres along Βασιλίσσης Σοφίας towards Ριζάρη, v metres away from the avenue.
// Which exhibits there are, and where, is from dated photographs of 2021 to 2026 (Wikimedia Commons, Mapillary): several have come, gone or moved over the years, so older pictures mislead.
// Where they stand was measured in Mapillary panoramas of August 2022, taken from the avenue.
import { GLASS, SLABS, circle, grow } from './site.mjs';

const { PI, cos, sin } = Math, SAND = 0xdcc294, STEEL = 0x555a5e, FIN = 0xaeaa9e, EDGE = 0xcfc8b4, PAVING = 0x4c4f55, FLOOR = 0xe4ddcf, RAIL = 0xe9e9e4, BLUE = 0x2f62ae, PALE = 0xf2f2ee;
const NW = [901.8, -7.2], E = [0.9648, -0.263], O = [0.263, 0.9648], SIDE = 48.8, DEEP = 46.9; // the outline on the map is this square
const at = (u, v) => [NW[0] + E[0] * u + O[0] * v, NW[1] + E[1] * u + O[1] * v], quad = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
/** How high the marble floor and the paved yard lie. The avenue runs higher than Ριζάρη, and the ground of the map falls more evenly than the real one, which has walls: the yard is level where the photographs show it so. */
const levels = (H) => { const floor = H(...at(24, -13)) + 0.85; return { floor, yard: floor - 1.8 }; };
const ground = (S, u, v) => Math.max(S.H(...at(u, v)) + 0.09, levels(S.H).yard);
/** What the map has as the height of the building. tools/again.mjs keeps it whatever a recipe says, so all heights are counted from it. */
const BASE = 107.98;
/** From here on heights count from y, in metres of the map; 0 as a lower edge means down to the ground. */
function from(S, y) {
  S.steps = true, S.y = BASE, S.up = y - BASE;
  // a prism takes any lower edge under 0.4 for a foundation and pulls it down, but slabs hang at and below the floor here
  const prism = S.prism, d = 9;
  S.prism = (ring, y0, y1, col, o = {}) => {
    if (!y0) return prism.call(S, ring, y0, y1, col, o);
    S.up -= d, prism.call(S, ring, y0 + d, y1 + d, col, { ...o, from: (o.from ?? y0) + d }), S.up += d;
  };
}

/** A thin rail on posts, along points [u, v]. */
function rail(S, line, y, col, { h = 1, step = 2.4, bars = [1, 0.5], t = 0.035 } = {}) {
  for (let k = 1; k < line.length; k++) {
    const F = S.face(at(...line[k - 1]), at(...line[k]), at(-999, 999)), n = Math.max(1, Math.round(F.L / step)), g = [0, F.L].map((u) => y(...F.at(u, 0))), up = (u) => g[0] + ((g[1] - g[0]) * u) / F.L;
    for (const b of bars) S.skin([0, F.L].map((u) => [[-t, 0], [t, 0], [t, t * 2], [-t, t * 2]].map(([v, e]) => { const [x, z] = F.at(u, v); return [x, up(u) + h * b - t + e, z]; })), col);
    for (let i = k > 1 ? 1 : 0; i <= n; i++) { const u = (F.L * i) / n, c = F.at(u, 0); S.skin([0, h].map((e) => circle(...c, t, 3).map(([x, z]) => [x, up(u) + e - (e ? 0 : 0.1), z])), col); }
  }
}

export function warMuseum(S, own) {
  const court = own[0].rings[1], holes = court ? [court] : undefined, { floor, yard } = levels(S.H), n = 7, bay = SIDE / n, back = 6.7, low = 5.4, top = 14.1;
  from(S, floor);
  const box = (u0, u1, v0, v1, y0, y1, col, o) => S.prism(quad(u0, u1, v0, v1), y0, y1, col, o);
  // the floor that everything stands on: a slab that reaches out over a dark basement, and the terrace behind the building, a storey above the café on the side of Ριζάρη
  box(0.4, 50.3, 1, 47, 0, -0.55, 0x3c3d3c);
  box(-1.6, 51.4, -0.4, 47, -0.55, 0, EDGE, { roof: FLOOR });
  box(0, 54.2, 47, 56.4, 0, 0, SAND, { pat: [SLABS, 0.75, 1.6], roof: FLOOR, flood: 0.4 }), box(48.8, 54.2, 34, 47, 0, 0, SAND, { pat: [SLABS, 0.75, 1.6], roof: FLOOR, flood: 0.4 });
  for (const q of [[0, 54.2, 56.1, 56.4], [53.9, 54.2, 34, 56.4], [0, 0.3, 47, 56.4], [51.4, 54.2, 34, 34.3]]) box(...q, 0, 0.95, SAND, { pat: [SLABS, 1.5, 2.4], flood: 0.4 });
  box(54.1, 54.35, 40, 55.6, -5.6, -2.5, 0x2d3336, { pat: [GLASS, 3, 3.1], from: -5.6, lit: 0.9 });
  // the ground floor stands back under the upper one and opens towards the yard: a hall with a cream wall at its end and a red one on either side
  const A = back, B = SIDE - back, C = DEEP - back, a = bay * 2, b = bay * 5, hall = 15.5, walls = [[A, A], [B, A], [B, C], [A, C], [A, b], [hall, b], [hall, a], [A, a]].map((p) => at(...p));
  S.prism(walls, 0, low, 0x34383a, { pat: [GLASS, bay / 3, 2.75], from: 0, lit: 0.75, holes });
  box(hall - 0.1, hall - 0.02, a, b, 2.9, low, 0xd9c79c, { flood: 0.9 });
  for (const v of [a + 0.02, b - 0.12]) box(A, hall, v, v + 0.1, 0, low, 0x9b2a24, { flood: 0.8 });
  const N = S.face(at(0, 0), at(SIDE, 0), at(20, 20)), R = S.face(at(SIDE, 0), at(SIDE, DEEP), at(20, 20)), T = S.face(at(SIDE, DEEP), at(0, DEEP), at(20, 20)), W = S.face(at(0, DEEP), at(0, 0), at(20, 20));
  for (const [F, blind] of [[N, []], [R, [5]], [T, [1, 5]], [W, [1, 5]]]) {
    const w = F.L / n;
    for (let k = 1; k < n; k++) {
      const u = w * k;
      F.box(u - 0.24, u + 0.24, -0.1, 0.8, low + 0.55, top + 0.2, FIN, { flood: 0.5 });
      F.box(u - 0.35, u + 0.35, -back - 0.1, -back + 0.6, 0, low, STEEL);
      S.skin([[-back + 0.5, low - 0.75, low], [0.3, low + 0.15, low + 0.6]].map(([v, y0, y1]) => [[u - 0.16, y0], [u + 0.16, y0], [u + 0.16, y1], [u - 0.16, y1]].map(([p, y]) => { const [x, z] = F.at(p, v); return [x, y, z]; })), 0x8b8a80);
    }
    for (let k = 1; k < n - 1; k++) {
      if (F === W && k > 1 && k < 5) continue;
      if (blind.includes(k)) F.box(w * k + 0.3, w * (k + 1) - 0.3, -back - 0.1, -back + 0.25, 0, low - 0.1, SAND, { pat: [SLABS, 0.75, 1.6], flood: 0.7 });
      else F.box(w * k + 0.3, w * (k + 1) - 0.3, -back, -back + 0.1, 2.3, 4.2, 0x6f675d, { pat: [SLABS, bay / 6, 1.9], from: 2.3 }); // blinds
    }
  }
  // the upper floor hangs lower than its ceiling, and each slab of it is cut off by a fin
  S.prism(grow([at(0, 0), at(SIDE, 0), at(SIDE, DEEP), at(0, DEEP)], -0.35), low - 0.16, low + 0.3, 0x85877a, { holes, flood: 0.6 });
  S.prism([at(0, 0), at(SIDE, 0), at(SIDE, DEEP), at(0, DEEP)], low - 0.1, top, SAND, { pat: [SLABS, 0.75, 1.6], from: low - 0.1, holes: holes || [], roof: 0xcac3b2, flood: 0.55 });
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { const [u, v] = [8.6 + i * 2.6, a + 2.5 + k * 5]; box(u, u + 0.9, v, v + 0.9, low - 0.2, low - 0.1, 0xfff1d0, { flood: 1 }); }
  // its name stands beside both entrances
  for (const [F, k] of [[W, 5], [R, 5]]) F.sign('ΠΟΛΕΜΙΚΟ', w7(F, k) - 0.7, -back + 0.27, 3.75, 0.42, 0x3f3a30, { glow: 0.8 }), F.sign('ΜΟΥΣΕΙΟ', w7(F, k) + 0.75, -back + 0.27, 3.15, 0.42, 0x3f3a30, { glow: 0.8 });
  // white marble steps to the yard, and a taller flight down to Ριζάρη
  for (let k = 0, n = 11; k < n; k++) box(-1.6 - (n - k) * 0.36, -1.6, a, b, 0, -((n - k) * 1.8) / (n + 1), FLOOR);
  const foot = S.H(...at(61.5, 25)) + 0.1 - floor, m = Math.round(-foot / 0.17);
  for (let k = 0; k < m; k++) box(51.3, 51.4 + (k + 1) * 0.42, 19.5, 30.5, 0, (foot * (k + 1)) / m, FLOOR);
  // the yard: dark slabs, level but for the ramp up to the pavement of the avenue
  const paved = (v) => (v < -4 ? [-27, -18.5 + (v + 10.6) * 0.45] : v < 2 ? [-27.5, -15.5 + ((v + 4) / 6) * 14.8] : [-27.5, -0.7]);
  const top0 = (u, v) => Math.max(S.H(...at(u, v)) + 0.09 - floor, yard - floor);
  S.skin([-10.8, -8.5, -6, -4, -2, 0, 2, 5, 8, 11, 14, 46].map((v) => { const [p, q] = paved(v), L = Array.from({ length: 8 }, (_, k) => p + ((q - p) * k) / 7); return [...L.map((u) => [u, top0(u, v)]), [q, yard - floor - 4.5], [p, yard - floor - 4.5]].map(([u, y]) => { const [x, z] = at(u, v); return [x, y, z]; }); }), PAVING);
  box(-27.5, 0, 45.8, 46.1, 0, yard - floor + 1.5, 0xcbb489), box(-27.8, -27.5, 22, 46.1, 0, yard - floor + 1.5, 0xcbb489);
  S.block([at(-27, -10.8), at(51, -10.8), at(51, 19)], false), S.block(quad(51.4, 58, 19.5, 30.5)), S.block([at(-27, -10.8), at(-27.5, 46)], false);
}
const w7 = (F, k) => (F.L / 7) * (k + 0.5);

// ---------------------------------------------------------------- the exhibits
/** Something that stands at (u, v) and looks along `way`, in degrees of the compass. a: metres ahead of its middle, b: to its right, h: up. */
function thing(S, u, v, way, base = ground(S, u, v)) {
  const [x, z] = at(u, v), t = (way * PI) / 180, d = [sin(t), -cos(t)], r = [cos(t), sin(t)], put = (a, b, h) => [x + d[0] * a + r[0] * b, base + h - S.y - S.up, z + d[1] * a + r[1] * b];
  const o = { flood: 0.4 };
  return {
    put, o,
    /** A body along a: stations [a, half as wide, lowest, highest, how far aside]. under: the colour of its belly. */
    hull(list, col, { n = 8, under = col, ...more } = {}) {
      S.skin(list.map(([a, w, h0, h1, b = 0]) => Array.from({ length: n }, (_, k) => { const g = ((k + 0.5) / n) * 2 * PI; return put(a, b + w * sin(g), (h0 + h1) / 2 - ((h1 - h0) / 2) * cos(g)); })), under === col ? col : Array.from({ length: n }, (_, k) => (cos(((k + 1) / n) * 2 * PI) > 0.5 ? under : col)), { smooth: true, ...o, ...more });
    },
    /** A flat thing between two edges [a from, a to, b, h], t thick. */
    blade(p, q, col, t = 0.1, upright = false) {
      S.skin([p, q].map(([a0, a1, b, h], k) => { const e = (k ? 0.4 : 1) * t / 2; return upright ? [put(a0, b - e, h), put(a1, b - e, h), put(a1, b + e, h), put(a0, b + e, h)] : [put(a0, b, h - e), put(a1, b, h - e), put(a1, b, h + e), put(a0, b, h + e)]; }), col, o);
    },
    /** A bar from one point [a, b, h] to another. */
    bar(p, q, w, col, n = 4) {
      const [P, Q] = [put(...p), put(...q)], D = [0, 1, 2].map((k) => Q[k] - P[k]), l = Math.hypot(...D), f = D.map((e) => e / l), s = Math.abs(f[1]) > 0.9 ? [1, 0, 0] : [f[2] / Math.hypot(f[0], f[2]), 0, -f[0] / Math.hypot(f[0], f[2])], y = [f[1] * s[2] - f[2] * s[1], f[2] * s[0] - f[0] * s[2], f[0] * s[1] - f[1] * s[0]], [w0, w1] = [].concat(w, w);
      S.skin([[P, w0], [Q, w1]].map(([c, e]) => Array.from({ length: n }, (_, k) => { const g = ((k + 0.5) / n) * 2 * PI; return c.map((v, i) => v + (s[i] * cos(g) + y[i] * sin(g)) * e); })), col, { ...o, smooth: n > 5 });
    },
    wheel(a, b, r, col = 0x26272a, w = 0.16, rim) {
      const disc = (r0, e, c, n) => S.skin([-e, e].map((s) => Array.from({ length: n }, (_, k) => { const g = (k / n) * 2 * PI; return put(a + r0 * cos(g), b + s, r + r0 * sin(g)); })), c, o);
      disc(r, w / 2, col, 10), rim && disc(r * 0.55, w / 2 + 0.02, rim, 7);
    },
    /** An old wheel: a rim, spokes and a hub. */
    spoked(a, b, r, col) {
      const ring = (q, s) => Array.from({ length: 13 }, (_, k) => { const g = (k / 12) * 2 * PI; return [a + q * cos(g), b + s, r + q * sin(g)]; }), [p, q] = [ring(r, 0), ring(r * 0.86, 0)];
      S.skin(p.map((_, k) => [[p[k], -0.04], [p[k], 0.04], [q[k], 0.04], [q[k], -0.04]].map(([[x, y, h], e]) => put(x, y + e, h))), col, o);
      for (let k = 0; k < 5; k++) { const g = (k / 5) * PI; this.bar([a - r * 0.9 * cos(g), b, r - r * 0.9 * sin(g)], [a + r * 0.9 * cos(g), b, r + r * 0.9 * sin(g)], 0.035, col); }
      this.bar([a, b - 0.13, r], [a, b + 0.13, r], 0.11, col, 6);
    },
    /** The roundel of the Air Force on both sides, and words there. */
    roundel(a, b, h, r) {
      for (const s of [-1, 1]) for (const [k, [q, c]] of [[1, BLUE], [0.68, PALE], [0.36, BLUE]].entries()) S.skin([0, 0.012].map((e) => Array.from({ length: 10 }, (_, i) => { const g = (i / 10) * 2 * PI; return put(a + r * q * cos(g), s * (b + k * 0.012 + e), h + r * q * sin(g)); })), c, o);
    },
    word(text, a, b, h, size, col = 0x1d1f1c) {
      for (const s of [-1, 1]) { const [p, q] = [put(a - s, s * b, 0), put(a + s, s * b, 0)], F = S.face([p[0], p[2]], [q[0], q[2]], [x, z]); F.sign(text, 1, 0, h + base - S.y - S.up, size, col); }
    },
    /** Greece on a fin: blue, white, blue. */
    flash(a, b, h, w, t) { for (const [k, c] of [BLUE, PALE, BLUE].entries()) for (const s of [-1, 1]) this.blade([a - (k * w) / 3, a - ((k + 1) * w) / 3, s * b, h], [a - (k * w) / 3, a - ((k + 1) * w) / 3, s * b, h + t], c, 0.02, true); },
  };
}
const GREEN = 0x596539, TAN = 0xb4895c, FOREST = 0x46542f, BELLY = 0xc6c8b6, BLACK = 0x25272a, OLIVE = 0x43492f, GREY = 0x8d979d, METAL = 0xb9bfc2, RED = 0xa5281f, GLASSY = 0x4d5a5c, GEAR = 0x9a9d98;
/** Undercarriage: a leg and a wheel for each [a, b, height of the leg, radius]. */
const legs = (P, list) => { for (const [a, b, h, r] of list) P.bar([a, b * 0.8, h], [a, b, r], 0.06, GEAR), P.wheel(a, b, r, BLACK, 0.2, GEAR); };

/** Lockheed F-104G, FG-695: a pencil with razor blades for wings and its tail on top. */
function starfighter(P) {
  const o = { under: BELLY };
  P.bar([8.9, 0, 1.75], [8, 0, 1.75], [0.03, 0.07], 0xd8523f);
  P.hull([[8.1, 0.06, 1.7, 1.82], [7, 0.3, 1.45, 2.05], [5.7, 0.48, 1.25, 2.25]], BLACK);
  P.hull([[5.7, 0.48, 1.25, 2.25], [4.4, 0.58, 1.12, 2.4], [2.4, 0.64, 1.05, 2.5]], FOREST, o), P.hull([[2.4, 0.64, 1.05, 2.5], [0, 0.74, 1, 2.6]], TAN, o), P.hull([[0, 0.74, 1, 2.6], [-2.6, 0.74, 1, 2.62]], GREEN, o), P.hull([[-2.6, 0.74, 1, 2.62], [-4.4, 0.66, 1.1, 2.6], [-5.8, 0.56, 1.25, 2.4]], TAN, o), P.hull([[-5.8, 0.56, 1.25, 2.4], [-7.2, 0.5, 1.32, 2.3]], TAN, o), P.hull([[-7.2, 0.5, 1.32, 2.3], [-7.24, 0.48, 1.34, 2.28]], RED);
  P.hull([[5.1, 0.1, 2.2, 2.3], [4.2, 0.36, 2.1, 2.82], [3.1, 0.36, 2.2, 2.85], [2, 0.2, 2.3, 2.6]], GLASSY);
  for (const s of [-1, 1]) {
    P.hull([[1.6, 0.26, 1.35, 2.25, s * 0.78], [0.8, 0.34, 1.25, 2.35, s * 0.76], [-2, 0.3, 1.25, 2.3, s * 0.66]], s > 0 ? GREEN : FOREST), P.hull([[1.62, 0.2, 1.42, 2.18, s * 0.8], [1.6, 0.24, 1.38, 2.22, s * 0.79]], BLACK);
    P.blade([0.1, -3.7, s * 0.7, 1.95], [-1.1, -3, s * 3.3, 1.5], s > 0 ? FOREST : TAN);
    P.hull([[1.6, 0.05, 1.4, 1.5, s * 3.5], [0.6, 0.24, 1.22, 1.7, s * 3.5], [-2.6, 0.24, 1.22, 1.7, s * 3.5], [-3.8, 0.04, 1.42, 1.5, s * 3.5]], GREEN, { under: BELLY, n: 6 });
    P.blade([-6.4, -8.2, 0, 4.12], [-7.4, -8.2, s * 1.82, 4.08], GREEN);
  }
  P.blade([-4, -7.4, 0, 2.35], [-6.5, -8.1, 0, 4.1], GREEN, 0.16, true);
  P.roundel(1.3, 1.06, 1.8, 0.3), P.flash(-6.1, 0.09, 2.95, 0.75, 0.5), P.word('FG-695', -3.7, 0.72, 1.95, 0.42), P.word('6695', -6.6, 0.1, 3.65, 0.26);
  legs(P, [[-1.7, 1.35, 1.25, 0.36], [-1.7, -1.35, 1.25, 0.36], [4.5, 0, 1.2, 0.24]]);
}
/** Northrop F-5A, 689071: small, blue-grey, a needle for a nose and a missile on either wingtip. */
function freedom(P) {
  const grey = 0x7f8f9c, o = { under: 0xa9b4bb };
  P.hull([[7.2, 0.03, 1.5, 1.56], [5.8, 0.28, 1.28, 1.78], [4.4, 0.42, 1.12, 2], [2.6, 0.5, 1.02, 2.15], [1.2, 0.56, 1, 2.2], [-2, 0.72, 1, 2.1], [-4.6, 0.72, 1.12, 2], [-6.4, 0.5, 1.3, 1.85]], grey, o), P.hull([[-6.4, 0.46, 1.34, 1.82], [-6.9, 0.42, 1.38, 1.78]], 0x4a4d50);
  P.hull([[4.4, 0.08, 1.95, 2.02], [3.5, 0.32, 1.95, 2.5], [2.4, 0.32, 2, 2.52], [0.4, 0.2, 2.05, 2.3]], GLASSY);
  for (const s of [-1, 1]) {
    P.hull([[1.4, 0.22, 1.2, 1.95, s * 0.66], [0, 0.3, 1.12, 2, s * 0.62], [-3, 0.22, 1.2, 1.9, s * 0.6]], grey), P.hull([[1.44, 0.18, 1.25, 1.9, s * 0.68], [1.4, 0.2, 1.22, 1.93, s * 0.67]], RED);
    P.blade([1, -2.7, s * 0.8, 1.25], [-1.2, -2.5, s * 3.85, 1.25], grey);
    P.bar([0.6, s * 3.95, 1.25], [-2.3, s * 3.95, 1.25], 0.08, PALE, 6), P.blade([-1.9, -2.4, s * 3.65, 1.25], [-1.9, -2.4, s * 4.25, 1.25], PALE, 0.04);
    P.blade([-4.6, -6.3, s * 0.6, 1.35], [-5.9, -6.6, s * 2.1, 1.3], grey);
  }
  P.blade([-3.2, -6, 0, 1.95], [-5.4, -6.5, 0, 4], grey, 0.16, true);
  P.hull([[2, 0.03, 0.62, 0.7], [1, 0.24, 0.42, 0.9], [-1.6, 0.24, 0.42, 0.9], [-2.8, 0.03, 0.62, 0.7]], 0xa9b4bb, { n: 6 });
  P.roundel(-0.3, 0.94, 1.6, 0.28), P.flash(-5.2, 0.09, 2.9, 0.6, 0.45), P.word('689071', -5.4, 0.12, 2.55, 0.3), P.word('ΠΑ', 3.2, 0.5, 1.6, 0.3);
  legs(P, [[-1.4, 1.65, 1.2, 0.3], [-1.4, -1.65, 1.2, 0.3], [3.9, 0, 1.2, 0.22]]);
}
/** Republic F-84F, 37216: a fat body with a red cover in its mouth, swept wings, 216 on its cheeks. */
function thunderstreak(P) {
  const o = { under: BELLY, n: 10 };
  P.hull([[6.5, 0.42, 1.35, 2.25], [6.2, 0.56, 1.2, 2.4], [5, 0.7, 1, 2.6]], TAN, o), P.hull([[6.54, 0.34, 1.42, 2.18], [6.5, 0.38, 1.38, 2.22]], RED);
  P.hull([[5, 0.7, 1, 2.6], [3.4, 0.8, 0.9, 2.72], [2, 0.84, 0.88, 2.8]], FOREST, o), P.hull([[2, 0.84, 0.88, 2.8], [0, 0.84, 0.9, 2.8]], TAN, o), P.hull([[0, 0.84, 0.9, 2.8], [-3.4, 0.7, 1.15, 2.7], [-5.6, 0.48, 1.4, 2.45], [-6.2, 0.4, 1.48, 2.35]], GREEN, o);
  P.hull([[4.4, 0.1, 2.5, 2.62], [3.4, 0.4, 2.5, 3.2], [2.1, 0.42, 2.6, 3.28], [0.2, 0.34, 2.6, 3.05], [-2, 0.1, 2.5, 2.8]], [GLASSY, GLASSY, GREEN, GREEN, GLASSY, GLASSY, GLASSY, GLASSY], { n: 8 });
  for (const s of [-1, 1]) {
    P.blade([2.2, -1.6, s * 0.7, 1.55], [-2, -3.7, s * 5.1, 1.78], s > 0 ? GREEN : TAN, 0.2), P.blade([-1.72, -3.72, s * 4.7, 1.77], [-2, -3.72, s * 5.12, 1.79], RED, 0.16);
    P.blade([-4.8, -6.2, s * 0.1, 2.95], [-6.2, -7, s * 1.9, 3], TAN, 0.12);
  }
  P.blade([-3.3, -6.2, 0, 2.5], [-6, -7.1, 0, 4.4], TAN, 0.2, true);
  P.roundel(-2.6, 0.78, 1.95, 0.32), P.word('216', 4.2, 0.8, 1.8, 0.8), P.word('37216', -5.7, 0.14, 3.35, 0.32), P.flash(-6, 0.12, 3.65, 0.5, 0.4);
  legs(P, [[-0.8, 2.1, 1.5, 0.42], [-0.8, -2.1, 1.5, 0.42], [5, 0, 1.1, 0.3]]);
}
/** North American F-86D, 51-6171: a black nose over a red mouth. */
function sabre(P) {
  const skin = 0x5d615a, o = { under: 0x8c9088, n: 10 };
  P.hull([[6.1, 0.08, 1.95, 2.1], [5.6, 0.36, 1.7, 2.36], [4.6, 0.52, 1.6, 2.5]], BLACK), P.hull([[5.35, 0.36, 1.05, 1.6], [5.3, 0.42, 1, 1.66]], RED);
  P.hull([[5.3, 0.48, 0.96, 1.72], [4.6, 0.6, 0.92, 2.5], [3, 0.74, 0.88, 2.65], [0, 0.8, 0.88, 2.65], [-3, 0.68, 1.05, 2.5], [-5.4, 0.48, 1.3, 2.3]], skin, o), P.hull([[-5.4, 0.44, 1.35, 2.25], [-5.7, 0.4, 1.4, 2.2]], BLACK);
  P.hull([[4.4, 0.1, 2.42, 2.52], [3.5, 0.38, 2.4, 3.12], [2.4, 0.4, 2.5, 3.15], [1, 0.12, 2.5, 2.75]], GLASSY);
  for (const s of [-1, 1]) P.blade([1.9, -1.4, s * 0.7, 1.15], [-2.2, -3.8, s * 5.6, 1.45], skin, 0.2), P.blade([-4, -5.2, s * 0.4, 2.3], [-5.2, -6, s * 1.9, 2.5], skin, 0.1);
  P.blade([-2.8, -5.4, 0, 2.4], [-5.3, -6.3, 0, 4.5], skin, 0.18, true);
  P.roundel(-2.1, 0.78, 1.8, 0.34), P.flash(-5.2, 0.11, 3.5, 0.5, 0.42), P.word('FU-404', 1.6, 0.82, 1.9, 0.5, 0x2a2c2a);
  legs(P, [[-0.7, 1.7, 1.2, 0.36], [-0.7, -1.7, 1.2, 0.36], [4.4, 0, 1, 0.3]]);
}
/** North American T-6G, 93500: silver, sitting on its tail, with a round engine and a long glasshouse. */
function texan(P) {
  const up = (a) => 1.95 + a * 0.16, body = [[3.3, 0.55, 0.55], [3.1, 0.66, 0.66], [2.1, 0.66, 0.66], [1.9, 0.52, 0.6], [0, 0.5, 0.7], [-2, 0.36, 0.52], [-4.2, 0.12, 0.24]].map(([a, w, h]) => [a, w, up(a) - h, up(a) + h]);
  P.hull(body, METAL, { n: 10 }), P.hull([[3.36, 0.4, up(3.3) - 0.4, up(3.3) + 0.4], [3.3, 0.5, up(3.3) - 0.5, up(3.3) + 0.5]], BLACK);
  P.hull([[1.9, 0.1, up(1.9) + 0.45, up(1.9) + 0.62], [1.4, 0.36, up(1.4) + 0.4, up(1.4) + 1.1], [-1, 0.36, up(-1) + 0.4, up(-1) + 1.05], [-2, 0.14, up(-2) + 0.35, up(-2) + 0.6]], GLASSY);
  for (const s of [-1, 1]) {
    P.blade([2, -0.6, s * 0.4, 1.45], [1.1, -0.2, s * 6.4, 1.95], METAL, 0.24), P.blade([-3.2, -4.4, s * 0.1, 1.5], [-3.6, -4.5, s * 1.95, 1.52], METAL, 0.08);
    P.bar([3.5, 0, up(3.5)], [3.5, s * 0.55, up(3.5) + s * 1.2], [0.1, 0.07], BLACK), P.bar([3.5, s * 0.5, up(3.5) + s * 1.08], [3.5, s * 0.57, up(3.5) + s * 1.28], 0.08, 0xd9b23a);
  }
  for (const [k, c] of [[0, BLUE], [1, PALE], [2, BLUE], [3, PALE], [4, BLUE]]) P.blade([-3.5 - k * 0.2, -3.7 - k * 0.2, 0, 1.55], [-3.75 - k * 0.17, -3.92 - k * 0.17, 0, 2.7], c, 0.12, true);
  P.roundel(-1.7, 0.44, up(-1.7), 0.36), P.word('93500', -0.6, 0.53, up(-0.6), 0.36);
  legs(P, [[1.5, 1.35, 1.4, 0.36], [1.5, -1.35, 1.4, 0.36], [-4, 0, 1.2, 0.16]]);
}
/** Bell UH-1H, ΕΣ839, tied down on the lawn. */
function huey(P) {
  const o = { n: 10 }, col = 0x3a3d33;
  P.hull([[4.6, 0.2, 0.95, 1.3], [4.1, 0.8, 0.62, 1.75], [3.2, 1.15, 0.5, 2.35], [2.2, 1.28, 0.48, 2.6], [-1.6, 1.28, 0.48, 2.6], [-2.8, 0.8, 0.9, 2.45], [-3.6, 0.42, 1.35, 2.3]], col, o), P.hull([[-3.6, 0.4, 1.4, 2.25], [-8.2, 0.16, 1.85, 2.2]], col, { n: 6 });
  P.hull([[3.95, 0.7, 1.5, 1.8], [3.1, 1.02, 1.6, 2.46], [2.8, 1, 1.9, 2.5]], 0x59686c, o), P.hull([[1.6, 0.4, 2.5, 2.8], [0.6, 0.6, 2.5, 3.05], [-1.6, 0.55, 2.4, 3], [-2.7, 0.26, 2.45, 2.85]], col);
  for (const s of [-1, 1]) {
    for (const [a, l] of [[2.2, 0.75], [0.2, 1.5]]) P.blade([a, a - l, s * 1.3, 1.35], [a, a - l, s * 1.24, 2.2], 0x59686c, 0.06);
    P.bar([3, s * 1.3, 0.1], [-2, s * 1.3, 0.1], 0.05, BLACK), P.bar([3, s * 1.3, 0.1], [3.4, s * 1.3, 0.3], 0.05, BLACK);
    for (const a of [1.9, -1]) P.bar([a, s * 0.6, 0.55], [a, s * 1.3, 0.1], 0.045, BLACK);
    P.blade([-6.2, -7, s * 0.1, 2.05], [-6.3, -7, s * 1.4, 2.05], col, 0.08), P.bar([0, 0, 3.92], [s * 7.2, s * 0.9, 3.72], [0.16, 0.13], BLACK);
  }
  P.bar([0, 0, 2.9], [0, 0, 4], 0.08, BLACK), P.blade([-7.4, -8.4, 0, 2.1], [-8.5, -9.1, 0, 3.6], col, 0.16, true), P.bar([-8.7, 0.22, 2.5], [-8.7, 0.22, 4.4], 0.09, BLACK);
  P.roundel(-4.3, 0.38, 1.85, 0.2), P.word('ΕΣ839', -5.6, 0.36, 1.95, 0.3, 0xe8e8e2);
}
/** CosMoS CE2F/X60, on which two frogmen rode under water: turquoise since it came here. */
function rider(P) {
  const col = 0x2cb3b0, y = 1.45;
  P.hull([[3.5, 0.08, y - 0.08, y + 0.08], [3.3, 0.26, y - 0.26, y + 0.26], [2.5, 0.4, y - 0.4, y + 0.4], [-1.7, 0.4, y - 0.4, y + 0.4], [-2.8, 0.2, y - 0.2, y + 0.2]], col, { n: 10 });
  P.hull([[1.6, 0.1, y + 0.3, y + 0.45], [1, 0.32, y + 0.25, y + 0.85], [-1.4, 0.34, y + 0.25, y + 0.85], [-1.9, 0.3, y + 0.2, y + 0.6]], col), P.hull([[0.9, 0.2, y - 0.75, y - 0.3], [-1, 0.2, y - 0.75, y - 0.3]], col, { n: 6 });
  for (const a of [0.75, -0.35]) P.blade([a, a - 0.45, -0.2, y + 0.87], [a, a - 0.45, 0.2, y + 0.87], 0x4d463e, 0.03);
  P.hull([[-2.4, 0.42, y - 0.42, y + 0.42], [-2.9, 0.42, y - 0.42, y + 0.42]], col), P.blade([-2.8, -3.5, 0, y - 0.75], [-2.8, -3.5, 0, y + 0.75], col, 0.08, true), P.blade([-2.9, -3.5, -0.75, y], [-2.9, -3.5, 0.75, y], col, 0.08);
  for (const a of [1.9, -1.7]) for (const s of [-1, 1]) for (const e of [-0.3, 0.3]) P.bar([a, s * 0.2, y - 0.35], [a + e, s * 0.45, 0], 0.035, BLACK);
}
/** A field gun: barrel, shield, trail and two wheels. */
function gun(P, { col, barrel = 2.4, high = 1.2, lift = 0.35, shield, trail = 2.6, r = 0.62, spokes, wide = 0.75, w = [0.13, 0.08], tube = col }) {
  if (spokes) for (const s of [-1, 1]) P.spoked(0, s * wide, r, spokes);
  else for (const s of [-1, 1]) P.wheel(0, s * wide, r, BLACK, 0.24, col);
  P.bar([0, -wide, r], [0, wide, r], 0.07, col), P.bar([-0.8, 0, high - lift * 0.4], [barrel, 0, high + barrel * lift], w, tube, 8), P.bar([-0.3, 0, high - 0.24], [barrel * 0.45, 0, high - 0.2 + barrel * lift * 0.45], 0.1, col);
  P.bar([0.1, 0, r + 0.1], [-trail, 0, 0.12], [0.2, 0.12], col), P.bar([0, 0, r], [0, 0, high], 0.16, col);
  if (shield) for (const s of [-1, 1]) P.blade([0.4, 0.34, s * 0.14, r * 0.75], [0.2, 0.14, s * 0.14, high + 0.65], col, 0.02), S0(P, s, shield, r, high);
}
/** One half of a gun's shield. */
const S0 = (P, s, col, r, high) => P.blade([0.44, 0.38, s * 0.14, (r + high) / 2 + 0.25], [0.44, 0.38, s * 0.8, (r + high) / 2 + 0.25], col, high + 0.6 - r * 0.6);
/** Marmon-Herrington Mk IVF: a coffin on four tall wheels with a gun on top. */
function armoured(P) {
  const col = 0x5a5a42, plate = (list) => P.hull(list, col, { n: 4, smooth: false });
  const box = (a0, a1, w, h0, h1, c = col, w1 = w) => P.hull([[a0, w * 1.414, (h0 + h1) / 2 - (h1 - h0) * 0.707, (h0 + h1) / 2 + (h1 - h0) * 0.707], [a1, w1 * 1.414, (h0 + h1) / 2 - (h1 - h0) * 0.707, (h0 + h1) / 2 + (h1 - h0) * 0.707]], c, { n: 4, smooth: false });
  box(-2.1, 1.1, 0.85, 0.75, 1.65), box(1.1, 2.3, 0.85, 0.75, 1.4, col, 0.4), box(-1, 0.9, 0.72, 1.7, 2.35), box(-1.2, 1, 1.05, 0.7, 0.85, 0x4c4c38);
  for (const a of [1.5, -1.4]) for (const s of [-1, 1]) P.wheel(a, s * 0.95, 0.52, BLACK, 0.3, col), P.blade([a + 0.75, a - 0.75, s * 0.75, 1.12], [a + 0.7, a - 0.7, s * 1.15, 1.06], col, 0.06);
  P.bar([0.9, 0, 2.05], [2.7, 0, 2.3], [0.07, 0.05], col, 6), P.wheel(-2.25, 0, 0.45, BLACK, 0.2);
}
/** A missile on its launcher: how long, how thick, how steep. */
function missile(P, long, r, up, h, col, dark, fins) {
  const c = cos(up), s = sin(up), p = (t, e = 0) => [t * c - e * s, h + t * s + e * c], L = (t0, t1, r0, r1, k) => { const [a, y] = p(t0), [b, z] = p(t1); P.bar([a, 0, y], [b, 0, z], [r0, r1], k, 8); };
  L(-long / 2, long * 0.2, r, r, col), L(long * 0.2, long / 2, r, 0.02, col), L(-long / 2 - 0.05, -long * 0.3, r * 1.04, r * 1.04, dark);
  for (const [t0, t1, e] of fins) { const [[a, y], [b, z]] = [p(t0), p(t1)]; for (const g of [-1, 1]) P.blade([a, b, g * r, (y + z) / 2], [b + 0.05, b, g * (r + e), z], dark, 0.05); const q = p(t0, r + e); P.bar([a, 0, y], [q[0] - (t0 - t1) * c, 0, q[1] - (t0 - t1) * s], 0.05, dark); }
  for (const a of [-long * 0.22, long * 0.18]) for (const g of [-1, 1]) P.bar([a * c, 0, h + a * s - r], [a * c, g * 0.4, 0], 0.045, 0xb9bdbb);
}
/** A light gun on a post, as ships have them. */
function mounted(P, col, { long = 2.2, high = 1.35, twin = false, plates = false } = {}) {
  P.bar([0, 0, 0], [0, 0, high], [0.32, 0.2], col, 8);
  for (const s of twin ? [-0.12, 0.12] : [0]) P.bar([-0.6, s, high + 0.1], [long, s, high + 0.45], [0.09, 0.04], twin ? 0x3a3c40 : col, 6);
  P.hull([[0.35, 0.3, high - 0.25, high + 0.4], [-0.5, 0.3, high - 0.25, high + 0.4]], col, { n: 4, smooth: false });
  if (plates) for (const s of [-1, 1]) P.blade([0.55, 0.5, s * 0.2, high + 0.15], [0.55, 0.5, s * 0.85, high + 0.15], col, 1);
}
/** Farman MF.7 «Δαίδαλος», the first aeroplane of the Greek army, 1912: a copy, hung in the hall. */
function farman(P) {
  const cloth = 0xe9e2cb, wood = 0x9a6334;
  P.blade([1, -0.7, -5.2, 1.7], [1, -0.7, 5.2, 1.7], cloth, 0.08), P.blade([0.9, -0.5, -3.6, 0.1], [0.9, -0.5, 3.6, 0.1], cloth, 0.08);
  for (const s of [-1, 1]) { P.blade([1.02, -0.72, s * 4.1, 1.72], [1.02, -0.72, s * 4.6, 1.72], 0x4b93cf, 0.1); for (const b of [1, 2.3, 3.5]) for (const a of [0.7, -0.4]) P.bar([a, s * b, 0.1], [a, s * b, 1.7], 0.03, wood); P.bar([-0.5, s * 1, 0.9], [-5, s * 0.8, 1], 0.03, wood), P.bar([0.8, s * 1, 0.1], [3, s * 0.4, 0.5], 0.03, wood); }
  P.blade([-4.6, -5.7, -1.5, 1.1], [-4.6, -5.7, 1.5, 1.1], cloth, 0.06), P.blade([3.3, 2.7, -1.1, 0.6], [3.3, 2.7, 1.1, 0.6], cloth, 0.05), P.hull([[1.7, 0.2, 0.2, 0.6], [0, 0.3, 0.1, 0.8]], wood, { n: 6 });
}

/** What stands in the yard, on the lawn and on the terraces: seen from the streets round it, and no further. */
export function warMuseumYard(S) {
  const { floor } = levels(S.H), put = (u, v, way, y) => thing(S, u, v, way, y);
  from(S, floor);
  // the yard
  starfighter(put(-5.4, 7, 176)), freedom(put(-16.3, 18, 112)), thunderstreak(put(-17.4, 31.5, 20)), sabre(put(-6.8, 33.5, 345)), texan(put(-14.6, 40.6, 300)), missile(put(-22.4, 25.2, 60), 5, 0.18, 0.75, 1.9, 0xd9d8cf, 0x3a4148, [[-0.9, -2.3, 0.42]]), missile(put(-24.4, 41, 70), 9.6, 0.2, 0.6, 3.2, 0xe3e4de, FOREST, [[-3.2, -4.6, 0.5], [0.8, -0.4, 0.4], [3.4, 3, 0.25]]);
  armoured(put(-23, 2, 15)), gun(put(-14.4, 3, 262), { col: 0x30342c, shield: 0x343a38, r: 0.66 });
  { const P = put(-3.6, 9.4, 260); P.hull([[1.3, 0.52, 0.6, 1.64], [0.9, 0.5, 0.62, 1.62], [-0.2, 0.4, 0.72, 1.52], [-1.9, 0.44, 0.68, 1.56]], METAL, { n: 10 }), P.hull([[1.34, 0.44, 0.68, 1.56], [1.3, 0.46, 0.66, 1.58]], 0x4f5456, { n: 10 }); for (const a of [0.8, -1.3]) for (const s of [-1, 1]) P.wheel(a, s * 0.55, 0.2, BLACK, 0.14); } // the engine of a jet
  { const P = put(-4.6, 12.2, 300); mounted(P, 0x9aa3a5, { long: 2.4, high: 1.4, plates: true }), P.bar([1.6, 0, 1.8], [2.6, 0, 1.96], [0.08, 0.15], 0x9aa3a5, 8); }
  { const P = put(-3.2, 37.4, 355); for (const [b, h] of [[-0.35, 0.75], [0.35, 0.75], [0, 1.35]]) P.bar([-2.6, b, h], [2.6, b, h], 0.3, 0x9fabb0, 10); for (const a of [-1.2, 1.2]) P.bar([a, 0, 0], [a, 0, 0.6], 0.3, 0x7c868a); }
  // between them posts with chains, on white feet
  for (const [u, v] of [[-26.5, -9], [-24, -9.8], [-21.5, -9.8], [-9.5, 10], [-9, 15.4], [-3.5, 17.5], [-11.5, 13.5], [-9.6, 17], [-10.2, 21.5], [-13.5, 24.5], [-12, 29], [-10.5, 27.5], [-19.5, 9.5], [-20.5, 5]]) { const P = put(u, v, 0); P.hull([[0.17, 0.24, -0.05, 0.42], [-0.17, 0.24, -0.05, 0.42]], 0xd6d2c6, { n: 4, smooth: false }), P.bar([0, 0, 0.2], [0, 0, 1.1], 0.05, 0x8f9596); }
  // the lawn
  const g = (u, v) => S.H(...at(u, v)) + 0.05;
  huey(put(10.5, -3.9, 73, g(10.5, -3.9)));
  { const F = S.face(at(18.6, -8.9), at(20.2, -8.9), at(19, 0)), y = g(19.4, -9) - floor; F.box(0, F.L, -0.35, 0, y - 0.3, y + 2.5, 0xece8de, { flood: 0.6 }), F.box(0.3, F.L - 0.3, 0, 0.09, y + 1.1, y + 2.3, 0xd8d3c6, { flood: 0.6 }); } // a stele with a relief
  { const [x, z] = at(-17.6, -8.4), y = g(-17.6, -8.4) - floor, F = S.face([x, z], at(-16.6, -8.4), at(-17, 0)); S.skin([[-0.2, 0.09], [9, 0.05]].map(([h, r]) => circle(x, z, r, 6).map(([p, q]) => [p, y + h, q])), 0xe6e6e1); for (let k = 0; k < 9; k++) F.box(0.06, 1.95, -0.012, 0.012, y + 8.75 - k * 0.145 - 0.145, y + 8.75 - k * 0.145, k % 2 ? 0xf4f4f0 : BLUE, { flood: 0.7 }); F.box(0.06, 0.78, -0.02, 0.02, y + 8.75 - 5 * 0.145, y + 8.75, BLUE, { flood: 0.7 }), F.box(0.06, 0.78, -0.025, 0.025, y + 8.75 - 3 * 0.145, y + 8.75 - 2 * 0.145, 0xf4f4f0, { flood: 0.7 }), F.box(0.35, 0.49, -0.025, 0.025, y + 8.75 - 5 * 0.145, y + 8.75, 0xf4f4f0, { flood: 0.7 }); }
  // the terraces
  const up = (u, v, way) => put(u, v, way, floor);
  { const P = up(0.6, 1.8, 0); P.bar([0, 0, 0], [0, 0, 1.75], 0.62, 0x7f8c80, 10), P.bar([0, 0, 1.75], [0, 0, 2.15], [0.62, 0.3], 0x7f8c80, 10), P.bar([0, 0, 0], [0, 0, 0.3], 0.64, 0xb0483c, 10); }
  gun(up(49.6, 3.4, 20), { col: 0xc0a23a, r: 0.6, spokes: 0xc0a23a, barrel: 1.7, trail: 3 });
  { const P = up(49.4, 15.5, 60), wood = 0x6a3a26; P.bar([-0.9, 0, 0.75], [1.7, 0, 1.35], [0.24, 0.16], 0x3f3835, 10), P.bar([-0.9, 0, 0.5], [0.8, 0, 0.6], 0.22, wood); for (const a of [-0.6, 0.6]) for (const s of [-1, 1]) P.wheel(a, s * 0.4, 0.2, wood, 0.12); }
  { const P = up(3.4, 52.6, 345); P.bar([0, 0, 0], [0, 0, 1.35], 0.95, 0xd9d3bd, 6), P.hull([[1.1, 1.1, 1.35, 2.15], [0.6, 1.4, 1.35, 2.25], [-1.1, 1.3, 1.35, 2.2]], 0x515540, { n: 6, smooth: false }), P.bar([1, 0, 1.75], [3.7, 0, 1.9], [0.09, 0.07], 0x515540, 6), P.bar([3.6, 0, 1.9], [3.9, 0, 1.92], 0.12, 0x515540, 6); }
  { const P = up(14.5, 53.6, 320), col = 0x9a9b9b; P.bar([0, 0, 0.75], [0, 0, 1.85], 0.72, col, 12), P.bar([0, 0, 1.85], [0, 0, 2.3], [0.72, 0.28], col, 12), P.bar([0.4, 0, 1.9], [1.7, 0, 2.1], [0.09, 0.07], col, 6); for (const s of [-1, 1]) P.spoked(0, s * 0.85, 0.72, 0x5d6362); }
  mounted(up(43.5, 52.2, 100), 0x9ea5a9, { long: 1.5, twin: true, plates: true }), mounted(up(47.5, 51.4, 95), 0x9ea5a9, { long: 2.5 }), mounted(up(52.6, 36.6, 30), 0x8fb9c6, { long: 1.6, high: 1.15 }), gun(up(51, 47, 85), { col: 0x8fb3c0, r: 0.75, spokes: 0x8a6a48, barrel: 1.9, trail: 2.4, tube: BLACK });
  farman(put(10.6, 23.2, 285, floor + 3)), sioux(up(8.9, 16.4, 270));
  rider(put(60.2, 32.4, 82, S.H(...at(60.2, 32.4)) + 0.12));
  // a board with the hours, a tall one by the yard, rails round the terrace, down the steps and along the lawns
  const sheet = (u, v, w, h0, h1, col, y) => { const F = S.face(at(u, v), at(u + w, v), at(u, v + 9)); F.box(0, F.L, -0.05, 0.05, y - floor + h0, y - floor + h1, col, { flood: 0.6 }); for (const e of [0, F.L]) F.box(e - 0.05, e + 0.05, -0.05, 0.05, y - floor - 0.2, y - floor + h1 + 0.05, 0xc9ccca); return F; };
  sheet(-16.6, -7.6, 1.1, 0.7, 4.2, 0xdcc9a4, g(-16.6, -7.6));
  { const F = S.face(at(62.4, 18.6), at(62.4, 20.6), at(50, 19)), y = S.H(...at(62.4, 19)) + 0.1 - floor; F.box(0, 1.9, -0.05, 0.05, y + 0.8, y + 2.1, 0xbfc3c4, { flood: 0.6 }); for (const e of [0, 1.9]) F.box(e - 0.05, e + 0.05, -0.05, 0.05, y - 0.2, y + 2.15, 0x9da2a3); F.sign('ΠΟΛΕΜΙΚΟ ΜΟΥΣΕΙΟ', 0.95, 0.06, y + 1.8, 0.14, 0x33383a, { glow: 0.6 }), F.sign('WAR MUSEUM', 0.95, 0.06, y + 1.5, 0.12, 0x33383a, { glow: 0.6 }); }
  const flat = () => 0, soil = (x, z) => S.H(x, z) + 0.05 - floor;
  rail(S, [[-1.5, 13.2], [-1.5, -0.3], [51.3, -0.3], [51.3, 19.4]], flat, RAIL), rail(S, [[51.3, 30.6], [51.3, 34]], flat, RAIL);
  rail(S, [[-11.5, -10.5], [51.5, -10.5]], soil, 0x9aa39d, { h: 0.85, step: 3 }), rail(S, [[58.6, -8.6], [58.6, 18.8]], soil, 0x59605c, { h: 0.85, step: 3 });
  const low = S.H(...at(61.5, 25)) + 0.1 - floor;
  for (const v of [19.5, 25, 30.5]) S.skin([[51.4, 0.95], [60, low + 0.95]].map(([u, y]) => [[-0.04, 0], [0.04, 0], [0.04, 0.07], [-0.04, 0.07]].map(([e, h]) => { const [x, z] = at(u, v + e); return [x, y + h, z]; })), RAIL);
  for (const v of [13.5, 33.4]) S.skin([[-1.6, 0.95], [-5.6, -0.85]].map(([u, y]) => [[-0.04, 0], [0.04, 0], [0.04, 0.07], [-0.04, 0.07]].map(([e, h]) => { const [x, z] = at(u, v + e); return [x, y + h, z]; })), RAIL);
}
/** Bell OH-13S, ΕΣ709: a glass ball with a lattice for a tail, inside the hall. */
function sioux(P) {
  const col = 0x4b5a3c;
  P.hull([[1.5, 0.3, 0.8, 1.5], [1.1, 0.68, 0.5, 1.9], [0.3, 0.76, 0.45, 2], [-0.4, 0.5, 0.6, 1.8]], 0x9fb0b2, { n: 10 }), P.hull([[-0.3, 0.45, 0.6, 1.4], [-1.3, 0.35, 0.8, 1.3]], 0x3f443b, { n: 6 });
  for (const s of [-1, 1]) { P.bar([1.5, s, 0.08], [-1.4, s, 0.08], 0.04, BLACK), P.hull([[-0.2, 0.2, 1.75, 2.2, s * 0.45], [-1.2, 0.2, 1.75, 2.2, s * 0.45]], col, { n: 6 }), P.bar([-1, s * 0.3, 0.9], [-6.6, 0, 1.6], 0.03, BLACK), P.bar([0, 0, 2.75], [s * 5.1, 0, 2.62], [0.12, 0.1], 0x2f332c); for (const a of [0.9, -0.7]) P.bar([a, s * 0.4, 0.6], [a, s, 0.08], 0.035, BLACK); }
  P.bar([-1, 0, 1.6], [-6.6, 0, 1.75], 0.03, BLACK), P.bar([-0.5, 0, 1.4], [0, 0, 2.8], 0.06, 0x8b8f8c), P.bar([-6.7, 0.12, 0.9], [-6.7, 0.12, 2.6], 0.05, PALE);
}
