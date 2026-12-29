// What Christmas is made of: the tree, what hangs across the streets, and a triangle to go with a song. All of it is
// painted with the material of street.things, so that nothing new has to be compiled.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit } from './kit.js';

const WARM = 0xffc778, GOLD = 0xffa63a, WHITE = 0xfff1d6, BLUE = 0x7fb4ff, RED = 0xff5a3c, DEEP = 0x3d78ff;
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
function span(len, few, along = WARM, down = [GOLD, WARM]) {
  const k = new Kit(), dip = (z) => -len * 0.035 * (1 - (2 * z / len) ** 2), n = Math.round(len / (few ? 0.95 : 0.62)), pts = [];
  for (let i = 0; i <= 10; i++) pts.push([0, dip(len * (i / 10 - 0.5)), len * (i / 10 - 0.5)]);
  k.rod(pts, 0.014, 0x22201d, {}, 10, 3);
  for (let i = 1; i < n; i++) {
    const z = len * (i / n - 0.5), y = dip(z);
    bulb(k, 0, y - 0.05, z, 0.075, along, NIGHT, few);
    if (i % 2 || Math.abs(z) < 1.3) continue; // the figure hangs in the middle
    const long = 1 + (i / 2) % 3;
    k.box(0.012, long * 0.3, 0.012, 0, y - long * 0.3, z, 0x22201d, {});
    for (let j = 1; j <= long; j++) bulb(k, 0, y - j * 0.3, z, 0.07, down[j % 2], NIGHT, few);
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

/** The arm of those that have one: from the post, over the figure, with a stay under it. They are drawn at 0.56 of their size. */
const arm = (y) => new Kit().tube([0, y, -1.75], [0, y, 0.12], 0.055, 0.045, 0x22201d, { rough: 0.5 }, 6).tube([0, y - 0.62, -1.7], [0, y, -0.95], 0.036, 0.036, 0x22201d, { rough: 0.5 }, 5).box(0.16, 0.16, 0.05, 0, y - 0.08, -1.72, 0x22201d).box(0.13, 0.12, 0.05, 0, y - 0.68, -1.72, 0x22201d).done();

/** The big wheel: how high its axle is, how far from it the cabins hang, and how many. 33 metres in all, as that of the Πεδίον του Άρεως. */
export const HUB = 17.4, RIM = 15.4, CABINS = 16;
const neon3 = (k, a, b, c) => k.tube(a, b, 0.05, 0.05, c, NIGHT, 4);
/** A wooden stall, open towards +x, with its light on. */
function hut(few, cloth) {
  const k = new Kit(), WOOD = 0x5f4a38, DARK = 0x3b2c21, O = { rough: 0.85 }, snow = 0xe9e6dc;
  k.box(2, 0.5, 3, 0, -0.35, 0, DARK, O).box(0.08, 2.2, 3, -0.96, 0.1, 0, WOOD, O).box(0.08, 1, 3, 0.96, 0.1, 0, WOOD, O).box(0.42, 0.06, 3.1, 1.05, 1.08, 0, DARK, O).box(1.8, 0.05, 2.9, 0, 2.2, 0, WARM, { glow: 5, rough: 0.8 });
  for (const s of [-1, 1]) k.box(2, 2.2, 0.08, 0, 0.1, s * 1.46, WOOD, O).box(0.1, 2.2, 0.1, 0.95, 0.1, s * 1.44, DARK, O);
  for (const s of [-1, 1]) k.at(s * 0.66, 2.62, 0, 0, -s * 0.62).box(1.65, 0.08, 3.5, 0, 0, 0, DARK, O).box(1.5, 0.05, 3.3, 0, 0.08, 0, snow, O).at();
  for (let y = 0.45; y < 2.2; y += 0.35) { // the boards
    k.box(0.02, 0.03, 3, -1.01, y, 0, DARK, O);
    for (const s of [-1, 1]) k.box(1.96, 0.03, 0.02, 0, y, s * 1.51, DARK, O);
  }
  for (let i = 0, n = few ? 6 : 11; i <= n; i++) bulb(k, -1.34, 2.12, -1.6 + (3.2 * i) / n, 0.05, WARM, NIGHT, true); // from the avenue one sees their backs
  k.at(1.3, 2.02, 0, 0, -0.45).box(0.8, 0.04, 3.1, 0, 0, 0, cloth, O).at();
  for (let i = 0; i < 4; i++) k.box(0.2, 0.16 + 0.06 * (i % 3), 0.34, 0.95, 1.14, -1.05 + i * 0.7, [0xb4231d, 0xd8b24a, 0xe2ddd0, 0x2c6b45][i], { rough: 0.6 });
  for (let i = 0, n = few ? 8 : 14; i <= n; i++) bulb(k, 1.68, 1.8 - 0.07 * Math.abs(Math.sin(i * 0.9)), -1.6 + (3.2 * i) / n, 0.05, i % 3 ? WARM : RED, NIGHT, true);
  return k.done();
}

/** What only some cities hang up, made for those that name it (LOOK.life.xmas). */
const own = {
  /** A chandelier: three rings one below the other, and strings of glass from each to the next. */
  lustre(few) {
    const k = new Kit(), rings = [[0.78, 0.3, 7], [0.24, 0.72, few ? 10 : 15], [-0.42, 1.08, few ? 14 : 22]], n = few ? 6 : 9;
    rings.forEach(([y, r, m], t) => {
      const round = Array.from({ length: 17 }, (_, i) => [Math.cos((i / 16) * Math.PI * 2) * r, y, Math.sin((i / 16) * Math.PI * 2) * r]);
      k.rod(round, 0.022, 0xb98f45, { rough: 0.35 }, 16, 4);
      for (let i = 0; i < m; i++) bulb(k, Math.cos(((i + 0.5) / m) * Math.PI * 2) * r, y + 0.1, Math.sin(((i + 0.5) / m) * Math.PI * 2) * r, 0.075, t % 2 ? WHITE : WARM, NIGHT, few);
      const [y1, r1] = rings[t + 1] || [-0.98, 0.1];
      for (let i = 0; i < n; i++) for (let j = 1, a = ((i + t / 2) / n) * Math.PI * 2; j < 6; j++) { const u = j / 6, q = r + (r1 - r) * u; bulb(k, Math.cos(a) * q, y + (y1 - y) * u - 0.2 * Math.sin(u * Math.PI), Math.sin(a) * q, 0.036, WHITE, NIGHT, true); }
    });
    return k.tube([0, 0.78, 0], [0, 1.4, 0], 0.02, 0.02, 0xb98f45, { rough: 0.35 }, 5).ball(0, -1.04, 0, 0.11, 0.13, 0.11, WARM, NIGHT, 8).done();
  },
  bluestar() {
    const k = new Kit();
    neon(k, star(0.92, 0.38), DEEP, 0.042), neon(k, star(0.55, 0.23), BLUE, 0.03);
    for (let i = -3; i <= 3; i++) for (let j = 0; j < 5 - Math.abs(i); j++) bulb(k, 0, -0.62 - 0.1 * Math.abs(i) - j * 0.2, i * 0.24, 0.05, j % 2 ? BLUE : DEEP, NIGHT, true);
    return hook(k, 0.92).done();
  },
  blueflake() {
    const k = new Kit();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2, p = (d, o = 0) => [Math.sin(a) * d + Math.cos(a) * o, Math.cos(a) * d - Math.sin(a) * o];
      neon(k, [p(0.1), p(1.05)], BLUE, 0.034, false), neon(k, [p(0.95, 0.27), p(0.62), p(0.95, -0.27)], DEEP, 0.03, false);
    }
    return hook(k, 1).done();
  },
  /** A ship and a star that hang from an arm on the lamp post, 95 cm away from it: in the open by the sea one sees at once what holds them. */
  postship: () => mergeGeometries([figures.ship(), arm(1.6)]), poststar: () => mergeGeometries([figures.star(), arm(1.25)]),
  /** What carries the big wheel. Its rim turns in the plane of x and y, round HUB. */
  wheelframe() {
    const k = new Kit(), IRON = 0xe6e9ee, O = { rough: 0.45 };
    k.box(13, 0.9, 5.4, 0, -0.5, 0, 0x3a3f47).box(13.1, 0.12, 5.5, 0, 0.38, 0, 0x8d949e, O);
    for (const s of [-1, 1]) {
      for (const u of [-1, 1]) k.tube([u * 5.6, 0.4, s * 2.3], [0, HUB, s * 1.35], 0.24, 0.17, IRON, O, 8), neon3(k, [u * 5.66, 0.6, s * 2.46], [u * 0.2, HUB - 0.5, s * 1.55], BLUE);
      k.tube([-3.55, 6.6, s * 1.97], [3.55, 6.6, s * 1.97], 0.1, 0.1, IRON, O, 6);
    }
    return k.tube([0, HUB, -1.6], [0, HUB, 1.6], 0.42, 0.42, 0x8d949e, O, 14).done();
  },
  wheelrim(few) {
    const k = new Kit(), n = CABINS, IRON = 0xe6e9ee, O = { rough: 0.45 };
    for (const s of [-1, 1]) {
      k.add(new THREE.TorusGeometry(RIM, 0.1, 5, few ? 40 : 72).translate(0, 0, s * 0.95), IRON, O).add(new THREE.TorusGeometry(RIM - 0.22, 0.11, 4, few ? 40 : 72).translate(0, 0, s * 1.02), WHITE, NIGHT);
      k.add(new THREE.TorusGeometry(RIM * 0.55, 0.09, 4, few ? 28 : 48).translate(0, 0, s * 0.98), BLUE, NIGHT);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, c = Math.cos(a), b = Math.sin(a);
        k.tube([c * 0.4, b * 0.4, s * 1.1], [c * RIM, b * RIM, s * 0.95], 0.05, 0.05, IRON, O, 4);
        for (let d = 2; d < RIM - 0.5; d += few ? 1.6 : 0.9) bulb(k, c * d, b * d, s * 1.16, 0.17, i % 2 ? BLUE : WHITE, NIGHT, true);
      }
    }
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; k.tube([Math.cos(a) * RIM, Math.sin(a) * RIM, -0.95], [Math.cos(a) * RIM, Math.sin(a) * RIM, 0.95], 0.06, 0.06, IRON, O, 5); }
    return k.done();
  },
  /** It hangs from its origin, and keeps hanging whichever way the wheel stands. */
  gondola() {
    const k = new Kit(), O = { rough: 0.35 };
    k.box(0.08, 0.5, 1.5, 0, -0.45, 0, 0xc9ced6, O).box(1.5, 0.12, 1.5, 0, -0.55, 0, 0xf2f4f7, O).box(1.42, 0.8, 1.42, 0, -2.0, 0, 0xf2f4f7, O).box(1.44, 0.07, 1.44, 0, -1.3, 0, BLUE, NIGHT);
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.07, 0.75, 0.07, x * 0.66, -1.25, z * 0.66, 0xc9ced6, O);
    return k.box(1.3, 0.62, 1.3, 0, -1.2, 0, 0x2b3440, { rough: 0.12 }).done();
  },
  hut0: (few) => hut(few, 0x8c2a22), hut1: (few) => hut(few, 0x2f5a3c),
  /** Over a path: metal, with strings of white bulbs that hang from it like a curtain drawn aside. */
  arch(few) {
    const k = new Kit(), W = 2.5, up = (t) => [0, 2.3 + Math.sin(t) * 1.6, -Math.cos(t) * W], pts = [[0, 0, -W], ...Array.from({ length: 11 }, (_, i) => up((i / 10) * Math.PI)), [0, 0, W]];
    k.rod(pts, 0.045, 0x3a3f47, { rough: 0.5 }, 26, 5);
    for (let i = 1, n = few ? 10 : 17; i < n; i++) {
      const [, y, z] = up((i / n) * Math.PI), long = 0.35 + 1.9 * Math.abs(z / W) ** 2;
      for (let d = 0; d < long; d += few ? 0.34 : 0.21) bulb(k, 0.05, y - d, z, 0.042, WHITE, NIGHT, true);
    }
    return k.done();
  },
  blueshort: (few) => span(11, few, DEEP, [BLUE, DEEP]), bluewide: (few) => span(23, few, DEEP, [BLUE, DEEP]),
};
/** A wooden soldier four metres tall, who looks towards +x. */
export function nutcracker() {
  const k = new Kit(), RED = 0xa5211c, GOLD = 0xd2a63c, SKIN = 0xe3b48c, BLACK = 0x17171a, SNOW = 0xf1ece0, shine = { rough: 0.35 }, O = { rough: 0.55 };
  k.box(1.5, 0.3, 1.5, 0, 0, 0, 0x1f4a33, O).box(1.36, 0.1, 1.36, 0, 0.3, 0, GOLD, shine);
  for (const s of [-1, 1]) {
    k.box(0.52, 0.16, 0.3, 0.08, 0.4, s * 0.24, BLACK, shine).tube([0, 0.5, s * 0.24], [0, 1.15, s * 0.24], 0.17, 0.19, BLACK, shine, 12).tube([0, 1.15, s * 0.24], [0, 1.75, s * 0.22], 0.17, 0.2, SNOW, O, 12);
    k.tube([0, 2.62, s * 0.55], [0.05, 2.05, s * 0.7], 0.16, 0.14, RED, O, 10).tube([0.05, 2.05, s * 0.7], [0.2, 1.72, s * 0.66], 0.14, 0.13, RED, O, 10).tube([0.18, 1.76, s * 0.665], [0.22, 1.68, s * 0.655], 0.155, 0.155, GOLD, shine, 10).ball(0.25, 1.58, s * 0.65, 0.13, 0.14, 0.12, SNOW, O, 9);
    k.at(0, 2.7, s * 0.52).lathe([[0.25, 0], [0.22, 0.06], [0.02, 0.12]], GOLD, shine, 12).at();
    k.ball(0.31, 3.27, s * 0.13, 0.03, 0.045, 0.04, BLACK, shine, 8).ball(0.3, 3.12, s * 0.19, 0.03, 0.05, 0.055, 0xd9776a, O, 8).tube([0.335, 3.1, s * 0.02], [0.3, 3.07, s * 0.2], 0.04, 0.012, BLACK, O, 6);
  }
  k.tube([0, 1.68, 0], [0, 2.78, 0], 0.54, 0.44, RED, O, 18).tube([0, 1.96, 0], [0, 2.1, 0], 0.53, 0.52, BLACK, shine, 18).box(0.06, 0.18, 0.22, 0.52, 1.94, 0, GOLD, shine).box(0.05, 0.66, 0.2, 0.455, 2.12, 0, SNOW, O);
  for (const y of [2.24, 2.42, 2.6]) for (const s of [-1, 1]) k.ball(0.47, y, s * 0.16, 0.04, 0.04, 0.04, GOLD, shine, 7);
  k.tube([0, 2.76, 0], [0, 2.88, 0], 0.26, 0.26, GOLD, shine, 14).tube([0, 2.86, 0], [0, 3.46, 0], 0.32, 0.33, SKIN, O, 18).ball(0.35, 3.16, 0, 0.05, 0.06, 0.045, 0xd99a78, O, 8);
  k.box(0.07, 0.09, 0.26, 0.29, 2.98, 0, SNOW, shine).box(0.1, 0.3, 0.3, 0.27, 2.7, 0, SNOW, { rough: 0.95 }).tube([-0.04, 2.8, 0], [-0.04, 3.4, 0], 0.335, 0.335, SNOW, { rough: 0.95 }, 14);
  k.tube([0, 3.42, 0], [0, 4.1, 0], 0.36, 0.42, BLACK, { rough: 0.7 }, 18).tube([0, 3.42, 0], [0, 3.52, 0], 0.375, 0.375, GOLD, shine, 18).tube([0, 4.04, 0], [0, 4.12, 0], 0.43, 0.43, GOLD, shine, 18).ball(0.4, 3.8, 0, 0.05, 0.13, 0.13, GOLD, shine, 9).ball(0.3, 4.3, 0, 0.09, 0.24, 0.09, SNOW, { rough: 0.95 }, 9);
  k.box(0.34, 0.03, 0.4, 0.4, 3.42, 0, BLACK, shine);
  return k.rod([[0.27, 0.4, 0.66], [0.27, 3.5, 0.66]], 0.035, GOLD, shine, 1, 8).ball(0.27, 3.58, 0.66, 0.1, 0.1, 0.1, RED, shine, 10).done();
}

/** Bulbs of all colours along a balcony, one metre long until it is stretched. */
function rail() {
  const k = new Kit(), N = 13;
  for (let i = 0; i < N; i++) k.add(new THREE.OctahedronGeometry(1).scale(0.036, 0.045, 0.036 / 3).translate(0, -0.07 * Math.abs(Math.sin((i / (N - 1)) * Math.PI * 3)), i / (N - 1) - 0.5), [RED, WARM, 0x58d06a, BLUE, GOLD][i % 5], NIGHT);
  return k.done();
}
/** Wound round a trunk 20 cm in radius and three metres of its height; larger for thicker ones. */
function coil(few) {
  const k = new Kit(), N = few ? 26 : 48, at = (t) => { const a = t * Math.PI * 2 * 9, r = 0.235 - 0.06 * t; return [Math.cos(a) * r, 0.35 + t * 2.7, Math.sin(a) * r]; };
  for (let i = 0; i < N; i++) bulb(k, ...at((i + 0.5) / N), few ? 0.045 : 0.036, i % 4 ? WARM : GOLD, NIGHT, true);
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

/** A skin over rings of points that are each closed in themselves. at(row, angle): one of the points. round: after the last ring comes the first one again. */
function skin(rows, seg, at, round) {
  const P = [], I = [], id = (r, i) => (r % rows) * seg + (i % seg);
  for (let r = 0; r < rows; r++) for (let i = 0; i < seg; i++) P.push(...at(r, (i / seg) * Math.PI * 2));
  for (let r = 0; r < rows - (round ? 0 : 1); r++) for (let i = 0; i < seg; i++) I.push(id(r, i), id(r + 1, i), id(r, i + 1), id(r, i + 1), id(r + 1, i), id(r + 1, i + 1));
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)).setIndex(I);
  g.computeVertexNormals();
  return g;
}
/** The band of a Santa hat, as high as its middle: how far that is from the middle of the head, ahead and to the side, and how thick it is: outwards, inwards, and up and down. Its inner edge is inside of every head
 *  and its outer one outside, also over long hair, so nothing can be seen between hat and head: see kalanta.test.js. */
export const BAND = { ahead: 0.107, aside: 0.098, thick: 0.023, deep: 0.048, high: 0.029, tilt: 0.13 };
const BAG = [[0, -0.005, 0.107], [0, 0.03, 0.107], [0.003, 0.064, 0.098], [0.013, 0.096, 0.081], [0.027, 0.117, 0.067], [0.045, 0.129, 0.055], [0.065, 0.13, 0.046], [0.084, 0.12, 0.038], [0.099, 0.099, 0.03], [0.107, 0.071, 0.022], [0.113, 0.044, 0.014]]; // its red part: how far to the side it hangs, how high, how wide
/** A Santa hat, for a head whose middle is at the origin, at the height of the forehead. side: over which ear it hangs, 1 the right one. */
function cap(side) {
  const FUR = 0xf1ece0, O = { rough: 1 }, a = side * 2.05, D = [Math.cos(a), Math.sin(a)], lump = (i) => 0.86 + 0.28 * noise(i), k = new Kit().at(0, 0, 0, 0, BAND.tilt);
  k.add(skin(BAG.length, 14, (r, t) => {
    const [u, y, w] = BAG[r], [u0, y0] = BAG[Math.max(r - 1, 0)], [u1, y1] = BAG[Math.min(r + 1, BAG.length - 1)], l = Math.hypot(u1 - u0, y1 - y0), c = Math.cos(t) * w, s = Math.sin(t) * w, out = u + (c * (y1 - y0)) / l;
    return [(D[0] * out - D[1] * s) * 1.05, y - (c * (u1 - u0)) / l, (D[1] * out + D[0] * s) * 0.97];
  }), 0xb3201c, { rough: 0.95 });
  k.add(skin(8, 22, (r, t) => {
    const f = (r / 8) * Math.PI * 2, q = lump(r * 22 + Math.round(t * 3.5) + 5), o = Math.cos(f) * (Math.cos(f) > 0 ? BAND.thick * q : BAND.deep);
    return [Math.cos(t) * (BAND.ahead + o), Math.sin(f) * BAND.high * q, Math.sin(t) * (BAND.aside + o)];
  }, true), FUR, O);
  return k.ball(D[0] * 0.128, 0.022, D[1] * 0.124, 0.032, 0.032, 0.032, FUR, O, 9).at().done();
}

/** few: for weak machines. more: what this city has of its own. */
export const ornaments = (few, more = []) => ({
  triangle: triangle(), cap: cap(1), cap1: cap(-1), sparks0: sparks(0, few), sparks1: sparks(1, few), glow0: sparks(0, true, true), glow1: sparks(1, true, true),
  short: span(11, few), wide: span(23, few), rail: rail(), small: small(few), coil: coil(few), ...Object.fromEntries(Object.entries(figures).map(([k, f]) => [k, f()])), ...Object.fromEntries(more.map((k) => [k, own[k](few)])),
});
export { fir };
