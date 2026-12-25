// What Christmas is made of: the tree, what hangs across the streets, and a triangle to go with a song. All of it is
// painted with the material of street.things, so that nothing new has to be compiled.
import * as THREE from 'three';
import { Kit } from './kit.js';

const WARM = 0xffc778, GOLD = 0xffa63a, WHITE = 0xfff1d6, BLUE = 0x7fb4ff, RED = 0xff5a3c;
const NIGHT = { glow: 9, rough: 0.5 }; // lit after dark; by day it is glass
const noise = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** A bulb. few: with four faces instead of eight. */
const bulb = (k, x, y, z, r, c, o = NIGHT, few) => k.add((few ? new THREE.TetrahedronGeometry(r * 1.35) : new THREE.OctahedronGeometry(r)).translate(x, y, z), c, o);
/** A glowing tube through some points of the plane across the street: [z, y]. */
const neon = (k, pts, c, r = 0.035, close = true) => {
  for (let i = 0; i < pts.length - (close ? 0 : 1); i++) {
    const [z0, y0] = pts[i], [z1, y1] = pts[(i + 1) % pts.length];
    k.tube([0, y0, z0], [0, y1, z1], r, r, c, NIGHT, 5);
  }
};
const star = (R, r, n = 5, up = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = (i / n) * Math.PI, q = i % 2 ? r : R; return [Math.sin(a) * q, Math.cos(a) * q + up]; });

// ---------------------------------------------------------------- the tree, 1 = eighteen metres to the tip
export const FIR = { h: 18, r: 4.3 };
const edge = (t) => FIR.r * (1 - t) ** 0.92 + 0.12; // how wide it is, from the lowest branch (0) to the tip (1)
const at = (t, a, out = 0) => [Math.cos(a) * (edge(t) + out), 1.7 + t * (FIR.h - 1.9), Math.sin(a) * (edge(t) + out)];

/** Branches, tier over tier, and what stands under them. */
function fir() {
  const k = new Kit(), TIERS = 13, n = 26, P = [], col = [], I = [], a = new THREE.Color(0x07140c), b = new THREE.Color(0x1d3f27), c = new THREE.Color();
  for (let t = 0; t < TIERS; t++) {
    const u = t / TIERS, v = (t + 1.45) / TIERS, y0 = at(u, 0)[1] - 0.25, y1 = at(Math.min(v, 1), 0)[1], w = edge(u) + 0.12;
    for (let i = 0; i <= n; i++) {
      const g = (i / n) * Math.PI * 2, j = noise((i % n) + t * 31), long = i % 2 ? 0.8 : 1;
      P.push(Math.cos(g) * w * long * (0.93 + 0.12 * j), y0 - (i % 2 ? 0 : 0.22) + 0.16 * j, Math.sin(g) * w * long * (0.93 + 0.12 * j), Math.cos(g + 0.1) * 0.3 * edge(Math.min(v, 1)), y1, Math.sin(g + 0.1) * 0.3 * edge(Math.min(v, 1)));
      for (const f of [0.55 + 0.45 * j, 0.05]) c.copy(a).lerp(b, f).toArray(col, col.length);
      if (i < n) { const q = (t * (n + 1) + i) * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)).setAttribute('color', new THREE.Float32BufferAttribute(col, 3)).setIndex(I);
  g.computeVertexNormals();
  k.add(g, 0xffffff, { rough: 0.95 });
  k.tube([0, 0, 0], [0, 2.2, 0], 0.3, 0.26, 0x3d2a1b, {}, 9);
  k.lathe([[0, 0.34], [3.5, 0.34], [3.6, 0.28], [3.6, 0]], 0x7c1d1a, { rough: 0.8 }, 28);
  // gifts for nobody in particular
  [[1.9, 0.3, 0.9, 0xb4231d, WHITE], [2.5, 1.2, 0.7, 0x1f4f7a, 0xe8c25a], [2.3, 2.2, 1.0, 0x2c6b45, 0xd8b24a], [2.6, 3.1, 0.6, 0xe2ddd0, 0xb4231d], [2.1, 4.0, 0.9, 0x8a2350, 0xe8dcc0], [2.6, 5.0, 0.75, 0xd2a63c, 0x7c1d1a], [2.2, 5.8, 0.6, 0x1f4f7a, WHITE]].forEach(([d, u, s, paper, bow]) => {
    k.at(Math.cos(u) * d, 0.34, Math.sin(u) * d, -u * 1.7).box(s, s * 0.8, s, 0, 0, 0, paper, { rough: 0.4 }).box(s * 1.01, s * 0.81, s * 0.16, 0, 0, 0, bow, { rough: 0.4 }).box(s * 0.16, s * 0.815, s * 1.01, 0, 0, 0, bow, { rough: 0.4 }).ball(0, s * 0.86, 0, s * 0.16, s * 0.1, s * 0.16, bow, {}, 6).at();
  });
  k.m = null;
  return k.done();
}
/** The bulbs of the tree, in two halves that take turns; far: fewer and thicker, for the end of the street. */
function sparks(half, few, far) {
  const k = new Kit(), rows = far ? 10 : few ? 17 : 25;
  for (let i = 0; i < rows; i++) {
    const t = (i + 0.35) / rows, n = Math.max(3, Math.round((edge(t) * 6.3) / (far ? 1.5 : few ? 0.85 : 0.52)));
    for (let j = 0; j < n; j++) if ((j + i) % 2 === half) bulb(k, ...at(t, ((j + (i % 3) / 3) / n) * Math.PI * 2, 0.06), far ? 0.2 : 0.1, half ? GOLD : WARM, { glow: far ? 9.9 : 9, rough: 0.5 }, few || far);
  }
  if (half) return k.done();
  if (!far) for (let i = 0; i < 44; i++) k.ball(...at(0.04 + 0.86 * noise(i), i * 2.4, 0.02), 0.22, 0.22, 0.22, [0xb01f1a, 0xd49a2c, 0xd8d8de][i % 3], { rough: -0.18 }, few ? 6 : 9);
  // the star is lit by day too
  for (const q of [0, Math.PI / 2]) {
    const s = star(1.05, 0.42), g = new THREE.ExtrudeGeometry(new THREE.Shape(s.map((p) => new THREE.Vector2(...p))), { depth: 0.1, bevelEnabled: false }).translate(0, 0, -0.05).rotateY(q);
    k.at(0, FIR.h + 0.75, 0).add(g, 0xffcf7a, { glow: 13, rough: 0.4 }).at();
  }
  return k.done();
}

// ---------------------------------------------------------------- over the street: x along it, z across
/** From wall to wall, len metres when it is not stretched: a wire with bulbs and short strings that hang from it. */
function span(len, few) {
  const k = new Kit(), dip = (z) => -len * 0.035 * (1 - (2 * z / len) ** 2), n = Math.round(len / (few ? 0.95 : 0.62)), pts = [];
  for (let i = 0; i <= 10; i++) pts.push([0, dip(len * (i / 10 - 0.5)), len * (i / 10 - 0.5)]);
  k.rod(pts, 0.014, 0x22201d, {}, 10, 3);
  for (let i = 1; i < n; i++) {
    const z = len * (i / n - 0.5), y = dip(z);
    bulb(k, 0, y - 0.05, z, 0.075, WARM, NIGHT, few);
    if (i % 2 || Math.abs(z) < 1.3) continue; // the figure hangs in the middle
    const long = 1 + (i / 2) % 3;
    k.box(0.012, long * 0.3, 0.012, 0, y - long * 0.3, z, 0x22201d, {});
    for (let j = 1; j <= long; j++) bulb(k, 0, y - j * 0.3, z, 0.07, [GOLD, WARM][j % 2], NIGHT, few);
  }
  return k.done();
}
const hook = (k, up) => k.box(0.014, 0.3, 0.014, 0, up, 0, 0x22201d, {});
/** Figures of bright tube, about two metres high, that look up and down the street. */
const figures = {
  star() {
    const k = new Kit();
    neon(k, star(1.0, 0.42), WARM), neon(k, star(0.62, 0.26), WHITE, 0.026);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; neon(k, [[Math.sin(a) * 1.12, Math.cos(a) * 1.12], [Math.sin(a) * 1.4, Math.cos(a) * 1.4]], GOLD, 0.03, false); }
    return hook(k, 1).done();
  },
  ship() {
    const k = new Kit();
    neon(k, [[-1.15, -0.35], [1.2, -0.35], [0.85, -0.95], [-0.8, -0.95]], WARM, 0.04), neon(k, [[-1.05, -0.62], [1.0, -0.62]], GOLD, 0.028, false);
    neon(k, [[0, -0.35], [0, 1.1]], WHITE, 0.034, false), neon(k, [[0.08, 1.0], [0.95, -0.15], [0.08, -0.15]], BLUE), neon(k, [[-0.08, 0.82], [-0.8, -0.15], [-0.08, -0.15]], BLUE);
    neon(k, star(0.2, 0.08, 5, 1.24), WARM, 0.024);
    return hook(k, 1.35).done();
  },
  bell() {
    const k = new Kit(), half = [[0.12, 0.85], [0.42, 0.62], [0.55, 0.1], [0.62, -0.35], [0.9, -0.62]];
    neon(k, [...half, ...half.map(([z, y]) => [-z, y]).reverse()], GOLD, 0.04), neon(k, [[-0.72, -0.48], [0.72, -0.48]], WARM, 0.028, false);
    neon(k, Array.from({ length: 8 }, (_, i) => [Math.sin(i * 0.785) * 0.16, -0.8 + Math.cos(i * 0.785) * 0.16]), WHITE, 0.03);
    neon(k, [[0, 0.88], [0.5, 1.12], [0.42, 0.78]], RED), neon(k, [[0, 0.88], [-0.5, 1.12], [-0.42, 0.78]], RED);
    return hook(k, 0.9).done();
  },
  flake() {
    const k = new Kit();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2, p = (d, o = 0) => [Math.sin(a) * d + Math.cos(a) * o, Math.cos(a) * d - Math.sin(a) * o];
      neon(k, [p(0.1), p(1.05)], WHITE, 0.034, false), neon(k, [p(0.95, 0.27), p(0.62), p(0.95, -0.27)], BLUE, 0.028, false);
    }
    return hook(k, 1).done();
  },
};

/** Bulbs of all colours along a balcony, one metre long until it is stretched. */
function rail() {
  const k = new Kit(), N = 13;
  for (let i = 0; i < N; i++) k.add(new THREE.OctahedronGeometry(1).scale(0.036, 0.045, 0.036 / 3).translate(0, -0.07 * Math.abs(Math.sin((i / (N - 1)) * Math.PI * 3)), i / (N - 1) - 0.5), [RED, WARM, 0x58d06a, BLUE, GOLD][i % 5], NIGHT);
  return k.done();
}
/** As tall as somebody, for the smaller squares. */
function small(few) {
  const k = new Kit();
  k.lathe([[0.34, 0], [0.4, 0.42], [0, 0.42]], 0x7c1d1a, { rough: 0.7 }, 10);
  for (let t = 0; t < 5; t++) k.lathe([[1.0 - t * 0.17, 0.62 + t * 0.5], [0.55 - t * 0.1, 0.98 + t * 0.5], [0.12, 1.35 + t * 0.5]], [0x1c4527, 0x255431][t % 2], { rough: 0.95 }, 9);
  for (let i = 0; i < (few ? 26 : 46); i++) { const t = (i + 0.5) / (few ? 26 : 46), r = 1.0 * (1 - t) + 0.08; bulb(k, Math.cos(i * 2.4) * r, 0.62 + t * 2.4, Math.sin(i * 2.4) * r, 0.045, [WARM, RED, WHITE, GOLD][i % 4], NIGHT, true); }
  k.at(0, 3.32, 0).add(new THREE.OctahedronGeometry(0.17), 0xffcf7a, { glow: 13 }).at();
  return k.done();
}
/** Held by its string; the beater is in the other hand. */
const triangle = () => new Kit().rod([[0, -0.02, 0], [0, -0.17, 0.095], [0, -0.17, -0.085], [0, -0.035, -0.012]], 0.0055, 0xd9dde0, { rough: -0.2 }, 18, 5).tube([0, 0.02, 0], [0, -0.03, 0], 0.002, 0.002, 0xb8483a, {}, 3).done();

/** A red cap with a bobble, for a head whose crown is at the origin. */
const cap = () => new Kit().lathe([[0.108, -0.03], [0.116, 0.0], [0.108, 0.03]], 0xf1ece0, { rough: 1 }, 12).at(-0.012, 0.02, 0, 0, 0.5).lathe([[0.104, 0], [0.092, 0.07], [0.05, 0.15], [0.012, 0.21]], 0xb3201c, { rough: 0.95 }, 12).ball(0, 0.225, 0, 0.034, 0.034, 0.034, 0xf1ece0, { rough: 1 }, 7).at().done();

/** few: for weak machines. */
export const ornaments = (few) => ({
  triangle: triangle(), cap: cap(), sparks0: sparks(0, few), sparks1: sparks(1, few), glow0: sparks(0, true, true), glow1: sparks(1, true, true),
  short: span(11, few), wide: span(23, few), rail: rail(), small: small(few), ...Object.fromEntries(Object.entries(figures).map(([k, f]) => [k, f()])),
});
export { fir };
