// The rare passengers of London: what they look like, wear and carry. A bearskin, a raven, a whole dinosaur. Who they are and what they say is in src/game/guests-london.js. How a passenger is put together is in guests.js and costumes.js, which take these in with theirs.
// Numbers count from between the eyes: x forward, y up, z right. The lining of the roof begins at about 0.14: whatever is higher than that is pressed against it, and grows wider instead.
import * as THREE from 'three';
import { turn } from '../side.js';
import { at0, box, chestOf, cover, even, front, move, onHead, roll, round, upTo } from './costumes.js';
import { C, FUR, GLOW, HEAD, METAL, MIDDLE, PROP, V, dirIn, few, glassIn, inHand, ink, lathe, lerp, lock, paint, pipe, place, slab, sm, through, write } from './shapes.js';

export const CUFF = 9;
const TAU = Math.PI * 2, ON = { lift: 0, along: 1 }, OFF = { lift: 0 };
const GOLD = METAL(0xe0a83c), STEEL = METAL(0xc9ccd0), SILVER = METAL(0xb9bdc4), WHITE = C(0xf3f1ea), BLACK = C(0x0b0b0d), LEATHER = C(0x3a2011);

export const LONDON = {
  // Two hours, and a whole tin.
  sterling: {
    look: { top: C(0x9a9da2), legs: C(0x8d9095), hair: C(0xa8abb0), skin: C(0xb3a79e), size: 1.0, kind: [1.05, 0, 0, 0] },
    who: {
      shape: { woman: -1.0, oldMan: 0.55, aged: 0.5, thin: 0.35, long: 0.5, hump: 0.35, noseLong: 0.35, noseBig: 0.2, cheekBones: 0.7, cheeks: -0.25, jaw: 0.25, chinOut: 0.3, chinLong: 0.2, eyesBig: 0.35, browsUp: 0.35, browsTilt: 0.25, mouthWide: 0.1, ears: 0.4, eyeBags: 0.4, lips: -0.1 },
      age: 0.7, woman: false, hair: 'crop', recede: 0.3, bald: 0, beard: 0, wear: 'jacket', scarf: null, under: C(0xa4a7ab), eyes: [0.10, 0.16, 0.20], glasses: null, makeup: 0, lipstick: null, brows: 0.5, seed: 14.7,
      silver: true, tash: 'short', gloves: METAL(0xa9adb3), cuffs: 0.016, holds: 'brolly', wears: ['bowler', 'bow'], smile: -0.1, wide: 0.1,
    },
  },
  // It was not a laugh.
  tibbs: {
    look: { top: C(0xb3121b), legs: C(0x12131a), hair: C(0x0b0a0b), skin: C(0xe0a487), size: 1.03, kind: [1.06, 0, 0, 0] },
    who: {
      shape: { woman: -0.95, square: 0.45, long: 0.15, hump: 0.1, noseLong: 0.15, noseTip: 0.3, noseBig: 0.15, cheekBones: 0.2, cheeks: 0.5, jaw: 0.5, chinWide: 0.5, chinOut: 0.25, eyesBig: 0.65, browsUp: 0.6, browsTilt: 0.35, mouthWide: -0.2, ears: 0.6, lips: -0.2 },
      age: 0.05, woman: false, hair: 'buzz', recede: 0, bald: 0, beard: 0.06, wear: 'tee', thick: 0.010, scarf: null, under: C(0x14161f), eyes: [0.09, 0.15, 0.19], glasses: null, makeup: 0, lipstick: null, brows: 0.9, seed: 23.5,
      gloves: C(0xf1efe8), cuffs: 0.006, holds: 'loosely', wears: ['bearskin', 'collar', 'tunic'], smile: -0.42, wide: 0.75,
    },
  },
  // Nine out of ten. Nobody gets ten.
  thistlewood: {
    look: { top: C(0x8d7aa8), legs: C(0x6a5c80), hair: C(0xd6d3cf), skin: C(0xe6b69c), size: 0.95, kind: [0.88, 0, 0, 0] },
    who: {
      shape: { woman: 1.0, oldWoman: 0.7, aged: 0.55, thin: 0.55, long: 0.45, hump: 0.2, noseLong: 0.35, noseTip: 0.35, noseWide: -0.4, cheekBones: 0.9, cheeks: -0.25, jaw: -0.2, chinOut: 0.25, chinWide: -0.35, eyesBig: 0.35, eyesTilt: 0.2, browsUp: 1.0, browsTilt: 0.2, mouthWide: -0.15, eyeBags: 0.3, lips: -0.1 },
      age: 0.85, woman: true, hair: 'set', recede: 0, bald: 0, beard: 0, wear: 'jacket', scarf: null, under: C(0xf3eef4), eyes: [0.10, 0.17, 0.24], glasses: null, makeup: 0.7, lipstick: C(0xa8324a), brows: 0.75, seed: 31.9,
      gloves: C(0xf6f4ef), cuffs: 0.004, holds: 'palm', hand: 0.03, wears: ['pillbox', 'yoke', 'plug', 'pearls', 'studs', 'brooch'], smile: 0.1, wide: 0.5,
    },
  },
  // He is some way inside.
  nigel: {
    look: { top: C(0x3c8a2e), legs: C(0x3c8a2e), hair: C(0x4a2f1c), skin: C(0xe3a88c), size: 1.06, kind: [1.1, 0, 0, 0] },
    who: {
      shape: { woman: -0.75, round: 0.6, fat: 0.2, noseTip: 0.2, noseLong: 0.1, cheeks: 0.4, jaw: -0.3, chinWide: -0.2, chinLong: -0.2, eyesBig: 0.7, browsUp: 0.8, browsTilt: 1.0, mouthWide: -0.1, ears: 0.2, eyeBags: 0.35, lips: 0 },
      age: 0.3, woman: false, hair: 'shaggy', recede: 0.1, bald: 0, beard: 0.06, wear: 'tee', scarf: null, wrap: C(0xb4484c), under: C(0xd9d58a), eyes: [0.09, 0.06, 0.03], glasses: 'round', frames: C(0x1a1512), makeup: 0, lipstick: null, brows: 0.9, seed: 17.3,
      suit: true, wears: ['dinosaur'], smile: -0.2, wide: 0.7,
    },
  },
  // There are two of them.
  winnie: {
    look: { top: C(0x1a2444), legs: C(0x20222b), hair: C(0x5f3a26), skin: C(0xe2a78c), size: 0.97, kind: [0.9, 0, 0, 0] },
    who: {
      shape: { woman: 0.95, oldWoman: 0.4, aged: 0.35, heavy: 0.45, fat: 0.4, round: 0.6, neckDouble: 0.3, noseTip: 0.5, noseBig: 0.1, cheeks: 0.8, cheekBones: 0.5, jaw: 0, chinWide: 0.2, eyesBig: 0.35, browsUp: 0.5, browsTilt: 0.35, mouthWide: 0.7, lips: 0, eyeBags: 0.3, eyeFold: 0.2 },
      age: 0.5, woman: true, hair: 'mop', mop: { n: 950, long: 0.066, high: 0.036, wide: 0.0060, front: 160 }, recede: 0, bald: 0, beard: 0, wear: 'jacket', scarf: C(0xa3161c), under: C(0xe8e4da), eyes: [0.08, 0.13, 0.09], glasses: null, makeup: 0.35, lipstick: null, brows: 0.75, seed: 40.3,
      gloves: C(0x6a3d1e), holds: 'raven', wears: ['yoke', 'plug', 'piping', 'badge'], smile: 0.5, wide: 0.35,
    },
  },
  // Everything fits.
  hector: {
    look: { top: C(0xa58a5e), legs: C(0x5a4630), hair: C(0x8d8279), skin: C(0xdd9f80), size: 1.0, kind: [1.08, 0, 0, 0] },
    who: {
      shape: { woman: -1.0, oldMan: 0.55, aged: 0.45, long: 0.45, fat: 0.25, hump: 0.55, noseLong: 0.6, noseBig: 0.35, noseDeep: 0.3, cheekBones: 0.5, cheeks: 0.1, jaw: 0.1, chinOut: 0.4, chinWide: 0.1, eyesBig: 0.35, browsUp: 0.9, browsTilt: -0.15, mouthWide: 0.3, ears: 0.6, eyeBags: 0.4, lips: -0.2 },
      age: 0.72, woman: false, hair: 'crop', recede: 0.3, bald: 0, beard: 0.12, wear: 'jacket', scarf: null, wrap: C(0x4a3018), under: C(0xefe9da), eyes: [0.06, 0.10, 0.12], glasses: null, makeup: 0, lipstick: null, brows: 1.0, seed: 8.6,
      checks: true, tash: true, cuffs: 0.012, holds: 'lens', wears: ['cape', 'deerstalker'], smile: 0.15, wide: 0.6,
    },
  },
  // Has anybody seen eleven women in pink?
  jess: {
    look: { top: C(0xf4e9ee), legs: C(0xf0dfe6), hair: C(0xc79a5c), skin: C(0xe2a98a), size: 0.95, kind: [0.88, 1, 0, 0] },
    who: {
      shape: { woman: 1.05, round: 0.45, cheeks: 0.35, cheekBones: 0.5, lips: 0.55, mouthWide: 0.6, noseTip: 0.5, noseBig: -0.3, noseWide: -0.1, eyesBig: 0.7, eyesTilt: 0.3, browsUp: 0.6, browsTilt: 0.45, chinWide: -0.15, jaw: -0.1 },
      age: 0.03, woman: true, hair: 'under', recede: 0, bald: 0, beard: 0, wear: 'tee', wet: 0.35, scarf: null, under: C(0xf7f0f2), eyes: [0.09, 0.15, 0.20], glasses: null, makeup: 1.7, lipstick: C(0xd02a6a), brows: 0.95, seed: 26.8,
      waves: { n: 250, long: 0.25 }, holds: 'loud', hand: 0.03, wears: ['tiara', 'sash', 'hearts'], smile: 0.45, wide: 0.6,
    },
  },
  // Against everything, in the right order.
  spike: {
    look: { top: C(0x16161a), legs: C(0x1b1f2b), hair: C(0x8d8984), skin: C(0xd59a80), size: 1.0, kind: [1.06, 0, 0, 0] },
    who: {
      shape: { woman: -1.05, oldMan: 0.8, aged: 0.8, thin: 0.7, long: 0.35, hump: 0.4, noseLong: 0.3, noseBig: 0.45, noseWide: 0.3, cheekBones: 0.9, cheeks: -0.6, jaw: 0.3, chinOut: 0.4, chinWide: 0.2, eyesBig: 0.15, browsOut: 0.5, browsUp: -0.1, browsTilt: -0.35, mouthWide: 0.5, ears: 0.9, eyeBags: 0.8, eyeFold: 0.4, lips: -0.3 },
      age: 0.95, woman: false, hair: 'buzz', recede: 0.1, bald: 0, beard: 0.3, wear: 'jacket', scarf: null, wrap: C(0xff2f92), under: C(0xe9e4da), eyes: [0.10, 0.16, 0.18], glasses: null, makeup: 0.4, lipstick: null, brows: 0.9, seed: 48.1, wet: 0.5,
      crest: true, holds: 'tomato', wears: ['mohican', 'rivets', 'padlock', 'pins'], smile: -0.15, wide: 0.1,
    },
  },
  // Only to measure them.
  kalliopi: {
    look: { top: C(0x6d1530), legs: C(0x2a1a1e), hair: C(0x2a1a14), skin: C(0xd7a080), size: 0.94, kind: [0.9, 0, 0, 0] },
    who: {
      shape: { woman: 0.95, oldWoman: 0.75, aged: 0.6, heavy: 0.5, fat: 0.5, round: 0.55, neckDouble: 0.4, hump: 0.3, noseLong: 0.3, noseBig: 0.3, cheeks: 0.55, cheekBones: 0.3, chinWide: 0.2, eyesBig: 0.35, browsUp: 0.55, browsTilt: 0.4, mouthWide: 0.3, eyeBags: 0.6, eyeFold: 0.4, lips: -0.1 },
      age: 0.85, woman: true, hair: 'mop', mop: { n: 950, long: 0.052, high: 0.040, wide: 0.0060, front: 120 }, recede: 0, bald: 0, beard: 0, wear: 'coat', thick: 0.014, ruff: true, wrap: C(0x3a2418), scarf: null, under: C(0xf1ead9), eyes: [0.06, 0.03, 0.015], glasses: 'thin', frames: C(0xa98236), makeup: 0.5, lipstick: C(0x9a2c36), brows: 0.9, seed: 35.2,
      holds: 'plan', wears: ['studs', 'plug', 'brooch', 'tape', 'suitcase'], smile: 0.3, wide: 0.2,
    },
  },
  // There are no small parts.
  faidon: {
    look: { top: C(0x5a3d22), legs: C(0x4a321c), hair: C(0x20150f), skin: C(0xd09a76), size: 1.05, kind: [1.08, 0, 0, 0] },
    who: {
      shape: { woman: -0.9, thin: 0.4, long: 0.5, taper: 0.3, hump: 0.3, noseLong: 0.35, noseDeep: 0.3, cheekBones: 0.8, cheeks: -0.3, chinLong: 0.2, jaw: 0, eyesBig: 0.75, browsUp: 0.7, browsTilt: 0.7, mouthWide: 0.2, ears: 0.2, lips: 0.2 },
      age: 0.2, woman: false, hair: 'mop', recede: 0, bald: 0, beard: 0.3, wear: 'tee', scarf: null, under: C(0x2c1d10), eyes: [0.06, 0.035, 0.016], glasses: null, makeup: 0.9, lipstick: null, brows: 0, thickBrows: true, seed: 19.9,
      suit: true, wears: ['tree'], smile: -0.05, wide: 0.6,
    },
  },
};

// ---------------------------------------------------------------- what they are made of
/** rows by columns, each place as f(r, c) gives it, from 0 to 1. */
const net = (out, R, K, f, along = 1, lift = 0) => out.grid(out.smooth(Array.from({ length: R + 1 }, (_, r) => Array.from({ length: K + 1 }, (_, c) => f(r / R, c / K)))), false, along, lift);
const cloth = (shade = 1, kind = 0) => [CUFF, shade, kind, 0];
const solid = (c, dull = 0.6, k = 1) => [PROP + dull * 0.9, ...paint(c, k)];
/** A ball, or an egg. */
const ball = (out, m, r, c, dull, o, [a, b, d] = [1, 1, 1], n = 14) => lathe(out, m.clone().multiply(new THREE.Matrix4().makeScale(a, b, d)), Array.from({ length: 9 }, (_, i) => { const w = lerp(-1.5707, 1.5707, i / 8); return [Math.sin(w) * r, Math.max(0.0002, Math.cos(w) * r), c, dull]; }), n, PROP, o);
/** A claw, a tooth, a stud: from a place out into a direction. */
const spike = (out, at, way, r, long, c, dull, o, n = 8) => lathe(out, place(at, Math.abs(way.y) < 0.9 ? V(0, 1, 0).cross(way) : V(1, 0, 0), way), [[0, r, c, dull], [long * 0.5, r * 0.62, c, dull], [long, 0.0003, c, dull]], n, PROP, o);
/** A leaf or a feather: folded along the middle, and bent down towards its tip. */
function leaf(out, at, way, up, long, wide, c, dull, o = OFF, bend = 0.25) {
  const w = way.clone().normalize(), s = w.clone().cross(up).normalize(), n = s.clone().cross(w);
  out.grid(out.smooth([[0, 0.12], [0.35, 1], [0.7, 0.72], [1, 0.02]].map(([t, k]) => [-1, 0, 1].map((e) => ({ p: at.clone().addScaledVector(w, long * t).addScaledVector(n, -long * bend * t * t + Math.abs(e) * k * wide * 0.35).addScaledVector(s, e * k * wide).toArray(), part: solid(c, dull, e ? 1 : 0.72) })))), false, o.along ?? 0, o.lift ?? 0);
}
/** Things in the hand are made where they are once the arm is up, and turned back with it to where it lies. */
function raised(G) {
  const q = new THREE.Quaternion().setFromAxisAngle(G.held.clone().normalize(), G.held.length()).invert();
  return new THREE.Matrix4().makeTranslation(...G.elbow.toArray()).multiply(new THREE.Matrix4().makeRotationFromQuaternion(q)).multiply(new THREE.Matrix4().makeTranslation(...G.elbow.clone().add(G.up).negate().toArray()));
}

// ---------------------------------------------------------------- in the left hand
export const HELD = {
  /** Nothing, and as straight as that can be done. */
  loosely() {},
  /** Nothing yet. She greets with it. */
  palm() {},
  /** Rolled up. It has never been opened, for the paint. */
  brolly(out, G) {
    const m = glassIn(G), hook = through([[0, 0.02, 0], [0, 0.085, 0], [0.002, 0.118, 0], [0.018, 0.142, 0], [0.042, 0.142, 0], [0.056, 0.120, 0], [0.056, 0.098, 0]].map((p) => V(...p)));
    lathe(out, m, [[-0.30, 0.004, SILVER, 0.4], [-0.28, 0.020, SILVER, 0.5], [-0.10, 0.027, SILVER, 0.5], [-0.035, 0.021, SILVER, 0.5], [-0.030, 0.009, SILVER, 0.35], [0.03, 0.009, SILVER, 0.35]], 12);
    pipe(out, m, Array.from({ length: 24 }, (_, i) => hook.getPointAt(i / 23).toArray()), (i) => (i > 22 ? 0.004 : 0.0092), SILVER, 10, 0.35);
    lathe(out, move(m, 0, 0.060, 0), [[-0.006, 0.0095, SILVER, 0.2], [-0.005, 0.0118, SILVER, 0.2], [0.005, 0.0118, SILVER, 0.2], [0.006, 0.0095, SILVER, 0.2]], 14);
  },
  /** What he sees through it is mostly himself. */
  lens(out, G) {
    const m = raised(G), grip = V().setFromMatrixPosition(glassIn(G)).applyMatrix4(m.clone().invert()), mid = V(0.098, 0.006, -0.050), face = V(1, 0.02, -0.02).normalize(), R = 0.041, skin = C(0xd99c7c), up = V(0, 1, 0);
    const on = m.clone().multiply(place(mid, V(0, 0, -1), face)), flat = (x, z, h) => V(x, h, z).applyMatrix4(on); // x to the left, and z down or up as place() has it
    const s = Math.sign(V(0, 0, 1).transformDirection(place(mid, V(0, 0, -1), face)).y) || 1;
    for (const [far, r, c] of [[0, R, GOLD], [0.0002, R + 0.0005, GOLD]]) pipe(out, on, Array.from({ length: 41 }, (_, i) => [Math.cos((i / 40) * TAU) * r, far, Math.sin((i / 40) * TAU) * r]), 0.0042, c, 8, 0.15);
    lathe(out, on, [[-0.003, R, skin, 0.35], [0.0005, R * 0.8, skin, 0.22], [0.002, R * 0.4, skin, 0.15], [0.0022, 0.0003, skin, 0.15]], 30);
    // his eye, as large as it likes to be seen
    const lid = (x, e) => e * 0.0205 * Math.max(0, 1 - (x / 0.034) ** 2) ** 0.75 * (e > 0 ? 1.12 : 0.85), almond = (h, c, k = 1, dull = 0.08) => net(out, 6, 20, (r, t) => { const x = lerp(-0.0335, 0.0335, t) * k; return { p: flat(x, s * lerp(lid(x / k, -1), lid(x / k, 1), r) * k, h + 0.0022 * (1 - (x / 0.036) ** 2)).toArray(), part: solid(c, dull) }; }, 0, 1);
    almond(0.0019, C(0x8a4a3a), 1.07, 0.4), almond(0.0026, C(0xe9e4dc));
    const disc = (r, h, c, x = 0, z = 0) => lathe(out, on.clone().multiply(new THREE.Matrix4().makeTranslation(x, h, z * s)), [[0, r, c, 0.05], [0.0004, r * 0.98, c, 0.05], [0.0006, 0.0002, c, 0.05]], 24);
    disc(0.0158, 0.0050, C(0x16323c)), disc(0.0142, 0.0054, C(0x4f8a96)), disc(0.0070, 0.0060, C(0x050506)), disc(0.0026, 0.0066, WHITE, 0.0055, 0.0060);
    pipe(out, at0, Array.from({ length: 15 }, (_, i) => { const x = lerp(-0.034, 0.034, i / 14); return flat(x, s * (lid(x, 1) + 0.0006), 0.0052).toArray(); }), 0.0017, C(0x2a1610), 5, 0.6);
    pipe(out, at0, Array.from({ length: 11 }, (_, i) => { const x = lerp(-0.030, 0.030, i / 10); return flat(x, s * (lid(x, 1) * 0.9 + 0.0085), 0.0030).toArray(); }), 0.0008, C(0x9a5f48), 5, 0.6);
    const low = mid.clone().addScaledVector(grip.clone().sub(mid).normalize(), R), way = grip.clone().sub(low).normalize(), h = place(low, V(1, 0, 0), way), long = grip.distanceTo(low);
    lathe(out, m.clone().multiply(h), [[0, 0.0060, GOLD, 0.15], [0.016, 0.0060, GOLD, 0.15], [0.017, 0.0085, GOLD, 0.15], [0.024, 0.0085, GOLD, 0.15], [0.025, 0.0078, LEATHER, 0.3], [0.05, 0.0098, LEATHER, 0.3], [long + 0.04, 0.0105, LEATHER, 0.3], [long + 0.055, 0.0070, LEATHER, 0.3], [long + 0.056, 0.0003, LEATHER, 0.3]], 14);
  },
  /** Organic. */
  tomato(out, G) {
    const m = move(glassIn(G), 0.002, 0.088, 0), red = C(0xc8170c), green = C(0x2f6a1c), N = 30;
    out.grid(out.smooth(Array.from({ length: 15 }, (_, r) => Array.from({ length: N + 1 }, (_, c) => { const v = lerp(-1.5707, 1.5707, r / 14), w = (c / N) * TAU, rib = 1 - 0.055 * Math.abs(Math.cos(w * 2.5)) * sm(-0.9, 0.9, v), k = Math.cos(v) * 0.040 * rib; return { p: V(Math.cos(w) * k, Math.sin(v) * 0.033 - 0.010 * sm(0.014, 0, k) * Math.sign(v), Math.sin(w) * k).applyMatrix4(m).toArray(), part: solid(red, 0.10, 0.9 + 0.15 * Math.sin(v)) }; }))), false, 0, 1);
    for (let i = 0; i < 6; i++) { const w = (i / 6) * TAU, d = V(Math.cos(w), 0.12, Math.sin(w)).transformDirection(m); leaf(out, V(0, 0.025, 0).applyMatrix4(m), d, V(0, 1, 0).transformDirection(m), 0.027, 0.0050, green, 0.6, { lift: 1 }, 0.3); }
    pipe(out, m, [[0, 0.022, 0], [0.001, 0.034, 0], [0.005, 0.043, 0.002]], 0.0022, green, 6, 0.6);
  },
  /** All eleven of them are on it. */
  loud(out, G) {
    const m = place(inHand(G, [0.082, 0.072, 0.0165]), dirIn(G, [1, 0, 0]), dirIn(G, [0, 1, 0])), pink = C(0xff4f9d), flat = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
    slab(out, m, [0.0385, 0.081, 0.0105], 0.011, C(0xffe3ef), pink, [0, 0.25], [GLOW, PROP]);
    for (const y of [0.062, 0.044]) lathe(out, move(m, 0.020, y, -0.0055).multiply(flat), [[0, 0.0080, BLACK, 0.2], [0.002, 0.0078, BLACK, 0.2], [0.0022, 0.0058, STEEL, 0.1], [0.0018, 0.0001, BLACK, 0.05]], 14);
    const at = (u, v) => [V(u, v, -0.0064).applyMatrix4(m), V(0, 0, -1).transformDirection(m)];
    heart(out, at, [0, -0.020], 0.020, WHITE, { lift: 1 });
    G.light = V(0, 0, 0.03).applyMatrix4(m).toArray();
  },
  /** How large a horse is, as far as the neck. */
  plan(out, G) {
    const m = roll(place(inHand(G, [0.082, 0.072, 0.0165]), dirIn(G, [1, 0, 0]), dirIn(G, [0, 1, 0])), 0.10), page = move(m, -0.052, 0.062, 0), pen = C(0x1d2f6e), red = C(0xc21f24), o = { lift: 1 };
    slab(out, page, [0.088, 0.118, 0.0026], 0.003, C(0xf7f3e4), C(0xf7f3e4), [0.7, 0.7]);
    const at = (u, v) => [V(-u, v, -0.0021).applyMatrix4(page), V(0, 0, -1).transformDirection(page)], on = (pts, h, c) => ink(out, pts, h, at, c, 0.6, o);
    for (let i = 0; i < 9; i++) on([[-0.082, 0.096 - i * 0.024], [0.082, 0.096 - i * 0.024]], 0.0004, C(0xa9c3dc));
    const horse = [[-0.050, -0.060], [-0.046, -0.020], [-0.034, 0.018], [-0.016, 0.046], [-0.012, 0.068], [-0.003, 0.050], [0.012, 0.043], [0.030, 0.018], [0.046, -0.010], [0.050, -0.026], [0.040, -0.036], [0.026, -0.028], [0.010, -0.014], [-0.002, -0.022], [0.002, -0.060]];
    on(through(horse.map(([u, v]) => V(u, v, 0))).getPoints(44).map((p) => [p.x, p.y]), 0.0016, pen);
    on([[0.006, 0.024], [0.013, 0.025]], 0.0026, pen), on([[0.041, -0.018], [0.044, -0.016]], 0.0016, pen), on([[0.034, -0.030], [0.044, -0.026]], 0.0008, pen);
    for (let i = 0; i < 6; i++) on([[-0.018 - i * 0.006, 0.042 - i * 0.016], [-0.034 - i * 0.005, 0.040 - i * 0.017]], 0.0012, pen);
    for (const [a, b] of [[[-0.064, -0.060], [-0.064, 0.068]], [[-0.050, -0.076], [0.050, -0.076]]]) { const up = a[0] === b[0]; on([a, b], 0.0011, red); for (const q of [a, b]) on(up ? [[q[0] - 0.006, q[1]], [q[0] + 0.006, q[1]]] : [[q[0], q[1] - 0.006], [q[0], q[1] + 0.006]], 0.0011, red); }
    write(out, '82', [-0.010, -0.100], [0.0085, 0.0150, 0.003], 0.0010, (u, v) => at(u * turn(), v), red, 0.6, o);
  },
  /** Kevin. */
  raven(out, G) {
    const m = raised(G), rest = V(0.171, -0.530, -0.1354).sub(V(-0.045, -0.455, -0.212)).normalize(), o = { lift: 1 }, hide = C(0x6a3d1e), dark = C(0x43240f);
    lathe(out, place(G.wrist.clone(), V(0, 1, 0).cross(rest), rest), [[-0.150, 0.062, dark, 0.7], [-0.152, 0.068, hide, 0.7], [-0.138, 0.067, hide, 0.7], [-0.136, 0.0655, dark, 0.7], [-0.130, 0.0655, dark, 0.7], [-0.128, 0.064, hide, 0.7], [-0.06, 0.049, hide, 0.7], [-0.01, 0.040, hide, 0.7], [0.012, 0.034, hide, 0.7]], 22);
    const feet = V().setFromMatrixPosition(place(G.wrist, V(1, 0, 0), V(0, 1, 0))).applyMatrix4(m.clone().invert()).add(V(0.012, 0.044, 0.0));
    kevin(out, m, feet);
  },
};
function kevin(out, m, feet) {
  const o = { lift: 1 };
  const black = C(0x0d0e14), blue = METAL(0x1c2542), sheen = METAL(0x2a2440), beak = C(0x15151a);
  const B = m.clone().multiply(place(feet, V(0.80, 0, 0.60), V(0, 1, 0))), at = (x, y, z = 0) => V(x, y, z); // in B: x where he looks, y up, z to his right
  const spine = through([[-0.105, 0.020], [-0.070, 0.045], [-0.025, 0.082], [0.012, 0.122], [0.030, 0.165], [0.036, 0.198], [0.050, 0.218], [0.068, 0.218], [0.080, 0.210]].map(([x, y]) => V(x, y, 0))), fat = [[0, 0.010], [0.16, 0.034], [0.34, 0.050], [0.5, 0.047], [0.66, 0.035], [0.78, 0.031], [0.87, 0.030], [0.95, 0.021], [1, 0.006]];
  const wide = (t) => { let i = 1; while (i < fat.length - 1 && t > fat[i][0]) i++; return lerp(fat[i - 1][1], fat[i][1], (t - fat[i - 1][0]) / (fat[i][0] - fat[i - 1][0])); };
  pipe(out, B, Array.from({ length: 31 }, (_, i) => spine.getPointAt(i / 30).toArray()), (i) => wide(i / 30), black, 18, 0.42);
  const put = (p) => p.clone().applyMatrix4(B), dir = (v) => v.clone().transformDirection(B), feather = (p, way, up, long, w, c, bend = 0.12) => leaf(out, put(p), dir(way), dir(up), long, w, c, 0.34, o, bend);
  for (let i = 0; i < 210; i++) { // small ones, from the crown down to the tail
    const t = lerp(0.90, 0.12, i / 209), a = i * 2.39996, c = spine.getPointAt(t), d = spine.getTangentAt(t), n = V(-d.y, d.x, 0), s = V(0, 0, 1), e = n.multiplyScalar(Math.cos(a)).addScaledVector(s, Math.sin(a)), r = wide(t), throat = t > 0.62 && t < 0.82 && e.x > 0.35;
    feather(c.clone().addScaledVector(e, r * 0.97), d.clone().negate().addScaledVector(e, throat ? 0.5 : 0.16), e, lerp(0.026, 0.014, sm(0.5, 0.9, t)) * (throat ? 1.5 : 1), lerp(0.0085, 0.0045, sm(0.5, 0.9, t)), i % 5 === 0 ? blue : i % 7 === 0 ? sheen : black, 0.1);
  }
  for (const s of [-1, 1]) { // the wings, closed: three rows one over the other, the longest over the tail
    for (const [n, x0, y0, far, long, w, c] of [[7, -0.020, 0.066, 0.049, 0.150, 0.0115, black], [7, -0.005, 0.090, 0.052, 0.090, 0.0115, blue], [6, 0.008, 0.112, 0.052, 0.055, 0.0110, black]]) for (let i = 0; i < n; i++) { const k = i / (n - 1); feather(at(x0 + 0.030 * k - 0.012, y0 + 0.022 * k - 0.030 * (1 - k), s * far * lerp(0.80, 1, k)), V(-0.80, -0.56 - 0.16 * (1 - k), -s * 0.16), V(0, 0.15, s), long * lerp(0.72, 1, k), w, i % 3 === 1 ? sheen : c, 0.05); }
    ball(out, B.clone().multiply(new THREE.Matrix4().makeTranslation(0.064, 0.224, s * 0.0235)), 0.0054, C(0x2a1a10), 0.03, o), ball(out, B.clone().multiply(new THREE.Matrix4().makeTranslation(0.0665, 0.2245, s * 0.0258)), 0.0038, C(0x020203), 0.02, o), ball(out, B.clone().multiply(new THREE.Matrix4().makeTranslation(0.0680, 0.2262, s * 0.0290)), 0.0010, WHITE, 0.05, o);
    pipe(out, B, [[-0.010, 0.052, s * 0.020], [0.002, 0.026, s * 0.022], [0.004, 0.002, s * 0.022]], (i) => [0.013, 0.0055, 0.0042][i], black, 8, 0.6);
    for (const a of [-0.45, 0, 0.45, Math.PI]) pipe(out, B, [[0.004, 0.003, s * 0.022], [0.004 + Math.cos(a) * 0.020, 0.005, s * 0.022 + Math.sin(a) * 0.020], [0.004 + Math.cos(a) * 0.032, -0.006, s * 0.022 + Math.sin(a) * 0.032]], (i) => [0.0042, 0.0036, 0.0012][i], black, 6, 0.5);
  }
  for (let i = 0; i < 7; i++) feather(at(-0.085, 0.030 - Math.abs(i - 3) * 0.002, (i - 3) * 0.006), V(-0.72, -0.70, (i - 3) * 0.05), V(-0.6, 0.7, 0), 0.115 - Math.abs(i - 3) * 0.006, 0.0110, i % 2 ? black : blue, 0.02);
  pipe(out, B, [[0.070, 0.2185, 0], [0.088, 0.2165, 0], [0.106, 0.2110, 0], [0.121, 0.2020, 0], [0.128, 0.1925, 0]], (i) => [0.0125, 0.0112, 0.0085, 0.0050, 0.0008][i], beak, 12, 0.16);
  pipe(out, B, [[0.068, 0.2060, 0], [0.088, 0.2035, 0], [0.106, 0.1990, 0], [0.117, 0.1945, 0]], (i) => [0.0095, 0.0072, 0.0045, 0.0008][i], beak, 10, 0.2);
  for (let i = 0; i < 14; i++) feather(at(0.072, 0.220 + 0.006 * Math.cos(i * 1.7), 0.010 * Math.sin(i * 2.1)), V(1, -0.10, 0.25 * Math.sin(i * 2.1)), V(0, 1, 0), 0.020, 0.0022, black, 0.1); // the bristles over it
  pipe(out, B, [[-0.002, 0.010, -0.022], [-0.018, -0.030, -0.020], [-0.030, -0.075, -0.012]], 0.0022, LEATHER, 6, 0.7);
}
function heart(out, at, [x, y], r, c, o) {
  const edge = (w) => [Math.sin(w) ** 3, (13 * Math.cos(w) - 5 * Math.cos(2 * w) - 2 * Math.cos(3 * w) - Math.cos(4 * w)) / 16], N = 24;
  out.grid([1, 0.02].map((k) => Array.from({ length: N + 1 }, (_, i) => { const [u, v] = edge((i / N) * TAU), [p, n] = at(x + u * r * k, y + v * r * k); return { p: p.toArray(), n: n.toArray(), part: solid(c, 0.2) }; })), false, o.along ?? 0, o.lift ?? 0);
}

// ---------------------------------------------------------------- on the head
/** What sticks out of a hat all round, or only here and there. rows: how far out and up each line of it is, as shares of far(a). */
function brim(out, reach, edge, far, rows, part, [from, to] = [0, TAU], n = 48) {
  out.grid(out.smooth(rows.map(([k, up, drop = 0]) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(from, to, i / n), p = onHead(reach, a, upTo(reach, a, edge(a)), 0.006), f = far(a); return { p: p.add(V(Math.cos(a) * f * k, up - drop * f, Math.sin(a) * f * k)).toArray(), part: part(a, k) }; }))), false, 1);
}
function bowler(out, reach) {
  const edge = (a) => lerp(0.040, 0.060, front(a)), s = (d = 0.42, k = 1) => solid(SILVER, d, k);
  cover(out, reach, edge, 16, 44, (t) => [t < 0.02 ? 0.005 : 0.014 + 0.028 * sm(0, 0.5, t), s(0.42, t < 0.34 ? 0.72 : 1)]);
  const a0 = (t) => edge(t) + 0.001;
  brim(out, reach, a0, (a) => 0.030 + 0.012 * Math.cos(a) ** 2, [[0, 0.002], [0.5, -0.001], [0.85, 0.001 + 0.002], [1.05, 0.010], [1.02, 0.014], [0.92, 0.011], [0.7, 0.005], [0, 0.006]], (a, k) => s(0.36, k > 0.9 ? 1.1 : 0.9));
  const p = onHead(reach, 1.45, upTo(reach, 1.45, 0.062), 0.034), m = place(p, V(1, 0, 0), V(0, 1, 0)); // the bow of the ribbon
  for (const e of [-1, 1]) slab(out, move(m, e * 0.010, 0, 0.001), [0.010, 0.0085, 0.005], 0.003, SILVER, SILVER, [0.5, 0.5], [PROP, PROP], ON);
}
function bearskin(out, reach, skin, r) {
  const edge = (a) => lerp(-0.045, 0.036, front(a) ** 0.8), top = 0.176, mid = V(-0.082, 0.070, 0), fur = C(0x08080a), at = (t, a) => { // it cannot go up, so it goes out
    const low = onHead(reach, a, upTo(reach, a, edge(a)), 0.006), v = t * 1.5707, wide = V(Math.cos(a) * 0.137, 0, Math.sin(a) * 0.150), y = lerp(low.y, top, Math.sin(v) ** 0.72 * (1 - 0.06 * sm(0.7, 1, t))), k = sm(0, 0.20, t);
    const out1 = mid.clone().add(wide.multiplyScalar(Math.cos(v) ** 0.34)).setY(y);
    return low.setY(y).lerp(out1, k);
  };
  net(out, 18, 48, (t, c) => ({ p: at(Math.min(0.9999, t), c * TAU).toArray(), part: solid(fur, 1) }));
  for (let i = 0, N = few(1500); i < N; i++) {
    const t = 0.01 + 0.97 * ((i + r()) / N) ** 1.15, a = i * 2.39996, p = at(t, a), o = p.clone().sub(mid).setY(0.030 * t).normalize(), long = lerp(0.030, 0.046, r()), w = lerp(0.0032, 0.0060, r()), way = V((r() - 0.5) * 0.5, -0.85 * (1 - 0.8 * sm(0.72, 0.95, t)), (r() - 0.5) * 0.5).addScaledVector(o, 0.55);
    if (t < 0.10 && Math.cos(a) > 0.4) way.y *= 0.55; // not into his eyes
    lock(out, [0, 0.4, 1].map((k) => p.clone().addScaledVector(o, -0.004).addScaledVector(way, long * k).add(V(0, -0.006 * k * k, 0))).map((q) => q.setY(Math.min(q.y, top + 0.004))), [o.clone().add(V(0, 0.4, 0)).normalize()], (k) => w * (1 - 0.35 * k), { kind: HEAD, tone: r(), shade: (k) => 0.45 + 0.55 * k, seed: r() });
  }
  if (!skin) return;
  // the chain, which ends under the lip and not under the chin
  const line = through([V(-0.040, -0.010, 1), V(0, -0.050, 0.064), V(0, -0.078, 0.040), V(0, -0.086, 0.018), V(0, -0.087, 0)].map((p, i) => (i ? p : V(-0.030, -0.002, 0.082)))), half = Array.from({ length: 26 }, (_, i) => line.getPoint(i / 25)).map((p, i) => { const q = skin(p.z, p.y, 0.010); return V(i < 9 ? lerp(-0.030, Math.max(q.x, 0), sm(0, 9, i)) : q.x, p.y, p.z); });
  for (const s of [-1, 1]) half.forEach((p, i) => { if (i % 1 === 0) ball(out, move(at0, p.x + 0.0030, p.y, s * p.z), 0.0036, GOLD, 0.18, { ...ON, from: i > 6 ? skin(s * p.z, p.y, 0.01).near : -1 }, [1, 1, 1], 8); });
}
function pillbox(out, reach) {
  const felt = C(0x6c5590), dark = C(0x4a3868), m = place(V(-0.046, 0.128, 0.030), V(0.96, -0.10, 0.20), V(0.20, 0.96, 0.30)), rose = C(0xd9a7c2);
  lathe(out, m, [[-0.016, 0.001, felt, 0.9], [-0.018, 0.056, felt, 0.9], [0.014, 0.0585, felt, 0.9], [0.018, 0.0560, felt, 0.9], [0.0195, 0.040, felt, 0.9], [0.0190, 0.0005, felt, 0.9]], 34, PROP, ON);
  lathe(out, m, [[-0.014, 0.0572, dark, 0.5], [-0.013, 0.0600, dark, 0.5], [-0.002, 0.0605, dark, 0.5], [-0.001, 0.0580, dark, 0.5]], 34, PROP, ON);
  const f = V(0.048, -0.002, 0.036).applyMatrix4(m); // a silk flower, and two feathers
  for (let k = 0; k < 3; k++) for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + k * 0.5, tilt = [0.25, 0.8, 1.6][k]; leaf(out, f.clone(), V(0.75 * tilt, Math.sin(a), Math.cos(a) * 0.9 + 0.4 * tilt), V(1, 0.1, 0.5), 0.020 - k * 0.004, 0.0085, rose.clone().multiplyScalar(1 - 0.12 * k), 0.6, ON, -0.3); }
  for (const [y, long] of [[0.30, 0.080], [0.05, 0.066]]) leaf(out, f.clone(), V(-0.55, y, 0.85), V(0.2, 1, 0), long, 0.009, WHITE, 0.7, ON, 0.35);
  // a veil that reaches as far as she allows
  const net1 = C(0x3b2d55), on = (a, t) => onHead(reach, a, upTo(reach, a, lerp(0.085, 0.034 + 0.012 * Math.abs(a), t)), 0.018 + 0.004 * t);
  for (let i = -9; i <= 9; i++) for (const s of [-1, 1]) pipe(out, at0, Array.from({ length: 6 }, (_, k) => on(i * 0.11 + s * k * 0.055, k / 5).toArray()), 0.00045, net1, 3, 0.8, PROP, ON);
}
function deerstalker(out, reach, { wrap }) {
  const edge = (a) => lerp(0.018, 0.056, front(a)), dark = wrap;
  cover(out, reach, edge, 14, 48, (t, a) => { const seam = 0.0022 * Math.abs(Math.sin(a * 3)) ** 8 * sm(0, 0.2, t); return [t < 0.02 ? 0.005 : 0.013 + 0.017 * sm(0, 0.35, t) + seam, cloth(0.85 + 0.15 * t)]; });
  for (const [mid, far] of [[0, 0.056], [Math.PI, 0.050]]) brim(out, reach, edge, (a) => far * Math.max(0, Math.cos((a - mid) * 1.35)) ** 0.6, [[0, 0.004], [0.5, 0.002, 0.10], [0.95, -0.002, 0.30], [1, -0.004, 0.33], [0.95, -0.006, 0.30], [0.5, -0.003, 0.10], [0, -0.001]], (a, k) => cloth(1), [mid - 1.16, mid + 1.16], 26);
  for (const s of [-1, 1]) { // the flaps, tied up on top, where they have been for thirty years
    net(out, 7, 12, (t, c) => { const a = s * (1.5707 + lerp(-0.62, 0.62, c) * (1 - 0.45 * t)), el = lerp(upTo(reach, a, edge(a) + 0.004), 1.25, t); return { p: onHead(reach, a, el, 0.034 + 0.006 * Math.sin(t * 3.1) - 0.010 * (c === 0 || c === 1) - 0.006 * (t === 0)).toArray(), part: cloth(0.95) }; });
    leaf(out, V(-0.070, 0.163, s * 0.004), V(0.25, 0.10, s), V(0, 1, 0), 0.046, 0.011, dark, 0.5, ON, 0.5), leaf(out, V(-0.070, 0.163, s * 0.004), V(0.95, 0.10, s * 0.7), V(0, 1, 0), 0.056, 0.006, dark, 0.5, ON, 0.6);
  }
  ball(out, move(at0, -0.070, 0.163, 0), 0.008, dark, 0.5, ON);
}
function tiara(out, reach) {
  const gem = [C(0xff3f93), C(0xffb3d4)], on = (a, up) => { const p = onHead(reach, a, upTo(reach, a, 0.084), 0.024); return p.add(V(-0.25 * up, up, 0)); }, high = (a) => 0.012 + 0.040 * Math.max(0, Math.cos(a * 1.35)) ** 1.5 * (0.72 + 0.28 * Math.abs(Math.cos(a * 5.5)));
  pipe(out, at0, Array.from({ length: 41 }, (_, i) => on(lerp(-1.25, 1.25, i / 40), 0).toArray()), 0.0030, SILVER, 7, 0.12, PROP, ON);
  for (let i = 0; i < 11; i++) {
    const a = lerp(-1.02, 1.02, i / 10), w = 0.100, tip = on(a, high(a)), o = { ...ON };
    for (const s of [-1, 1]) pipe(out, at0, Array.from({ length: 7 }, (_, k) => { const t = k / 6; return on(a + s * w * (1 - t) ** 0.6, high(a) * t).toArray(); }), 0.0017, SILVER, 5, 0.12, PROP, o);
    ball(out, move(at0, ...tip.toArray()), i % 5 === 0 ? 0.0062 : 0.0046, i % 2 ? gem[1] : WHITE, 0.04, o, [1, 1, 1], 8), ball(out, move(at0, ...on(a, high(a) * 0.42).add(V(0.002, 0, 0)).toArray()), 0.0052, gem[i % 2], 0.03, o, [0.7, 1.2, 1], 8);
  }
}
/** It used to stand. Now it lies along the lining. */
function mohican(out, reach, r, roof = 0.148) {
  for (let i = 0, N = few(760); i < N; i++) {
    const f = lerp(0.56, 3.0, ((i + r()) / N) ** 1.15), b = (r() - 0.5) * 0.40, d = V(Math.cos(f) * Math.cos(b), Math.sin(f) * Math.cos(b), Math.sin(b)), root = onHeadAt(reach, d, -0.001), long = lerp(0.105, 0.145, r()) * lerp(1, 0.75, sm(2.0, 3.0, f)), tuft = Math.round(f * 7) % 2 ? 1 : 0.86, fan = 0.55 * sm(1.35, 0.55, f), pts = [], n = 7;
    for (let k = 0; k <= n; k++) {
      const q = (k / n) * tuft, up = long * q, p = root.clone().addScaledVector(d, up * (1 - 0.15 * q)).add(V(fan * long * q * q * 0.6, 0, long * 0.12 * q)), over = p.y - roof;
      if (over > -0.02) { const soft = 0.02 * (1 - Math.exp(-(over + 0.02) / 0.02)); p.z += (over + 0.02 - soft) * 1.15, (p.x += (over + 0.02 - soft) * 0.35 * (d.x > 0 ? 1 : -0.3)), (p.y = roof - 0.02 + soft - 0.30 * Math.max(0, p.z - 0.055)); }
      pts.push(p);
    }
    lock(out, pts, [V(d.x * 0.6 + 0.3, 0.7, 0.4).normalize()], (k) => lerp(0.0045, 0.0075, k) * (1 - 0.55 * sm(0.6, 1, k)), { kind: FUR, tone: r(), shade: (k) => 0.35 + 0.65 * sm(0, 0.5, k), seed: r() });
  }
}
const onHeadAt = (reach, d, h) => d.clone().multiplyScalar(reach(d) + h).add(MIDDLE);

// ---------------------------------------------------------------- whole suits
/** From the neck to the seat, arms and all. v: how far down, a: how far round from the front. */
const trunk = (v, a, k = 1) => { const big = Math.sin(Math.min(1, v / 0.46) * 1.5707) ** 0.72, y = lerp(-0.118, -0.82, v), c = Math.cos(a); return V(-0.085 + c * (c > 0 ? lerp(0.060, 0.255, big) : lerp(0.075, 0.130, big)) * k, y, Math.sin(a) * lerp(0.095, 0.310, big) * k); };
/** A hood with a hole for the face. v: from the edge of that to the back of the head, a: how far round from above. */
const cowl = (v, a) => {
  const up = Math.cos(a), low = sm(0.1, 1, -up), out1 = v < 0.16 ? lerp(1, 1.30, Math.sin((v / 0.16) * 1.5707)) : lerp(1.30, 1.40, sm(0.16, 0.5, v)) * (1 - sm(0.45, 1, v) ** 2.2 * 0.98);
  return V(v < 0.16 ? lerp(0.016, 0.022, v / 0.16) + 0.016 * up : lerp(0.022 + 0.016 * up, -0.232, (v - 0.16) / 0.84), -0.022 + up * (up > 0 ? 0.088 : 0.112) * lerp(1, up > 0 ? 1 + (out1 - 1) * 2.3 : out1, up > 0 ? 1 : 0.7), Math.sin(a) * 0.085 * out1 * (1 - 0.06 * low));
};
const loose = (y) => 1 - 0.85 * sm(-0.07, -0.15, y); // the neck of it does not turn with his head
function dinosaur(out, sits = true) {
  const green = 0, cream = 1, pink = 2, bone = C(0xf4efdc), orange = C(0xe07b1e), claw = C(0xe9dfc0), hide = C(0x2c6b22);
  net(out, 26, 64, (v, c) => { const a = (c - 0.5) * TAU, p = trunk(v, a), belly = Math.abs(a) < 0.95 * sm(0.0, 0.14, v), fold = belly ? 0.006 * Math.sin(v * 62) : 0.006 * Math.sin(a * 7 + v * 9); return { p: p.addScaledVector(V(Math.cos(a), 0, Math.sin(a)), fold).toArray(), part: cloth(belly ? 0.8 + 0.2 * Math.sin(v * 62) : 1, belly ? cream : green) }; }, 0);
  net(out, 20, 52, (v, c) => { const p = cowl(v, (c - 0.5) * TAU); return { p: p.toArray(), part: cloth(v < 0.06 ? 0.45 : 1, v < 0.10 ? pink : green), along: loose(p.y) }; });
  // the snout over his forehead: pink below, with all its teeth
  const jaw = (t, a, up) => { const e = (x) => Math.sign(x) * Math.abs(x) ** 0.62, tip = Math.sqrt(Math.max(0.0004, 1 - sm(0.72, 1, t) ** 2 * 0.98)), w = lerp(0.094, 0.062, t) * tip, [hi, lo] = up ? [lerp(0.150, 0.126, t), 0.066] : [-0.116, lerp(-0.150, -0.142, t)], h = ((hi - lo) / 2) * tip; return V(lerp(up ? -0.05 : -0.03, up ? 0.150 : 0.112, t) + 0.010 * (1 - tip), (hi + lo) / 2 + e(Math.sin(a)) * h + (up ? 0.010 * Math.sin(t * 5.2) * (Math.sin(a) > 0) : 0), e(Math.cos(a)) * w); };
  for (const up of [true, false]) {
    net(out, 18, 36, (t, c) => { const a = c * TAU, inside = up ? Math.sin(a) < -0.35 : Math.sin(a) > 0.35, p = jaw(t, a, up); return { p: p.toArray(), part: cloth(inside ? 0.7 : 1, inside ? pink : green), along: up ? 1 : loose(p.y) + 0.35 }; });
    for (let i = 0; i < 17; i++) { const s = (i - 8) / 8, side = Math.abs(s) > 0.34, t = side ? lerp(0.90, 0.30, (Math.abs(s) - 0.34) / 0.66) : 0.955, p = jaw(t, up ? -0.95 : 0.95, up); p.z = side ? Math.sign(s) * Math.abs(p.z) * 0.98 : (s / 0.34) * 0.034; if (!side) p.x = lerp(up ? 0.142 : 0.104, p.x, Math.abs(s / 0.34) ** 2 * 0.6); spike(out, p.setY(up ? 0.070 : -0.120), V(0.1, up ? -1 : 1, 0), 0.0072, i % 2 ? 0.020 : 0.026, bone, 0.25, { lift: 0, along: up ? 1 : 0.5 }); }
  }
  for (const s of [-1, 1]) {
    ball(out, move(at0, 0.028, 0.138, s * 0.060), 0.027, C(0xf6d33c), 0.06, ON, [1, 1, 1], 18), ball(out, move(at0, 0.0490, 0.1335, s * 0.0605), 0.0125, BLACK, 0.04, ON, [0.75, 1.1, 0.55], 12), ball(out, move(at0, 0.0570, 0.1450, s * 0.0630), 0.0026, WHITE, 0.05, ON);
    pipe(out, at0, [[0.040, 0.170, s * 0.032], [0.052, 0.166, s * 0.052], [0.046, 0.153, s * 0.078], [0.020, 0.146, s * 0.090]], (i) => [0.007, 0.0095, 0.0095, 0.006][i], hide, 9, 0.9, PROP, ON); // as worried as he is
    ball(out, move(at0, 0.143, 0.118, s * 0.022), 0.0068, C(0x12210d), 0.6, ON, [0.6, 0.8, 1]);
    // his arms. That is all there is of them
    const arm = through([V(0.010, -0.205, s * 0.120), V(0.062, -0.222, s * 0.128), V(0.105, -0.218, s * 0.112), V(0.132, -0.186, s * 0.092)]);
    net(out, 12, 12, (t, c) => { const p = arm.getPoint(t), d = arm.getTangent(t), e = V(0, 0, 1).cross(d).normalize(), f = d.clone().cross(e), r = lerp(0.036, 0.018, sm(0, 0.8, t)) * (t > 0.99 ? 0.3 : 1); return { p: p.addScaledVector(e, Math.cos(c * TAU) * r).addScaledVector(f, Math.sin(c * TAU) * r).toArray(), part: cloth(1, green) }; }, 0);
    for (const e of [-1, 1]) spike(out, V(0.134, -0.184, s * 0.092 + e * 0.008), V(0.55, 0.75, e * 0.35 - s * 0.2), 0.0075, 0.030, claw, 0.25, OFF);
  }
  // and the tail, which has the seat next to him
  const tail = through(!sits ? [V(-0.17, -0.74, 0), V(-0.34, -0.90, 0), V(-0.52, -1.06, 0.02), V(-0.70, -1.16, 0.05), V(-0.86, -1.17, 0.07), V(-0.98, -1.10, 0.08)] : [V(-0.13, -0.66, -0.20), V(-0.06, -0.58, -0.36), V(-0.01, -0.44, -0.50), V(-0.01, -0.27, -0.575), V(-0.04, -0.13, -0.580), V(-0.055, -0.045, -0.545)]);
  net(out, 26, 18, (t, c) => { const p = tail.getPoint(t), d = tail.getTangent(t), e = (sits ? V(1, 0, 0).addScaledVector(d, -d.x) : V(0, 0, -1).addScaledVector(d, d.z)).normalize(), f = d.clone().cross(e), r = lerp(0.125, 0.014, t ** 0.85) * (t > 0.999 ? 0.1 : 1), a = c * TAU, pale = Math.sin(a) > 0.55; return { p: p.addScaledVector(e, Math.cos(a) * r).addScaledVector(f, Math.sin(a) * r).toArray(), part: cloth(1, pale ? cream : green) }; }, 0);
  for (let i = 0; i < 8; i++) { const t = 0.26 + i * 0.095, p = tail.getPoint(t), d = tail.getTangent(t), f = d.clone().cross((sits ? V(1, 0, 0).addScaledVector(d, -d.x) : V(0, 0, -1).addScaledVector(d, d.z)).normalize()).negate(), r = lerp(0.125, 0.014, t ** 0.85); spike(out, p.addScaledVector(f, r * 0.9), f, lerp(0.026, 0.010, t), lerp(0.050, 0.024, t), orange, 0.8, OFF, 7); }
  for (let i = 0; i < 6; i++) spike(out, cowl(0.34 + i * 0.11, 0).add(V(0, -0.008, 0)), V(-0.3 - i * 0.2, 1, 0), 0.016, 0.030, orange, 0.8, ON, 7);
}
function tree(out, r) {
  const bark = C(0x6b4a2b), deep = C(0x23160c), moss = C(0x55702a), greens = [0x3f7f22, 0x5a9a2c, 0x2f651c, 0x7bb03a, 0x8fbf45].map(C), rough = (a, y) => Math.abs(Math.sin(a * 8.5 + 1.6 * Math.sin(y * 17) + 0.8 * Math.sin(y * 43 + a * 3))) ** 0.6, skin = (a, y, k = 1) => { const h = rough(a, y), m = Math.sin(a * 2.3 + y * 21) > 0.72 ? 0.6 : 0; return solid(deep.clone().lerp(bark, h).lerp(moss, m * h), 0.95, k); };
  net(out, 34, 96, (v, c) => { const a = (c - 0.5) * TAU, p = trunk(v, a, 0.93); return { p: p.addScaledVector(V(Math.cos(a), 0, Math.sin(a)), 0.016 * rough(a, p.y)).toArray(), part: skin(a, p.y) }; }, 0);
  net(out, 18, 84, (v, c) => { const a = (c - 0.5) * TAU, p = cowl(v, a), h = rough(a, v * 0.25); return { p: p.addScaledVector(V(0.3, Math.cos(a), Math.sin(a)), v < 0.05 ? 0 : 0.012 * h).toArray(), part: skin(a, v * 0.25, v < 0.06 ? 0.5 : 1), along: loose(p.y) }; });
  const green = () => greens[Math.floor(r() * greens.length)], twig = (pts, r0, o, n) => { // a branch, and what grows on it
    const c = through(pts), at = (t) => c.getPoint(t);
    pipe(out, at0, Array.from({ length: 12 }, (_, i) => at(i / 11).toArray()), (i) => lerp(r0, 0.0025, i / 11), (i) => bark.clone().multiplyScalar(0.75 + 0.3 * (i % 2)), 8, 0.95, PROP, o);
    for (let i = 0; i < n; i++) { const t = lerp(0.25, 1, (i + r()) / n), a = i * 2.39996, d = c.getTangent(t), e = V(Math.cos(a), Math.sin(a) * 0.8 + 0.2, Math.sin(a + 1)).normalize(); leaf(out, at(t), d.multiplyScalar(0.7).addScaledVector(e, 0.9), V(0.5, 1, 0.2), lerp(0.034, 0.058, r()), lerp(0.010, 0.016, r()), green(), 0.55, o, 0.35); }
  };
  for (const s of [-1, 1]) {
    twig([V(-0.04, -0.27, s * 0.20), V(0.00, -0.20, s * 0.275), V(-0.01, -0.10, s * 0.315), V(-0.02, 0.02, s * 0.300)], 0.021, OFF, few(46));
    twig([V(-0.00, -0.19, s * 0.280), V(0.04, -0.15, s * 0.330), V(0.05, -0.08, s * 0.375)], 0.010, OFF, few(26));
    twig([V(0.10, -0.33, s * 0.13), V(0.17, -0.29, s * 0.17), V(0.20, -0.22, s * 0.19)], 0.012, OFF, few(20));
  }
  for (let i = 0, N = few(560); i < N; i++) { // the crown, as far as the roof lets it
    const up = lerp(-0.12, 1, ((i + r()) / N) ** 0.75), a = i * 2.39996, flat = Math.sqrt(1 - up * up), d = V(Math.cos(a) * flat, up, Math.sin(a) * flat), big = lerp(0.80, 1.08, r()), p = V(-0.080 + d.x * 0.150 * big, Math.min(0.030 + d.y * 0.150 * big, 0.162 - 0.02 * r()), d.z * 0.180 * big);
    if (p.x > -0.02 && Math.abs(p.z) < 0.088 && p.y < 0.072) continue; // where he looks out
    leaf(out, p, V(d.x + (r() - 0.5), 0.1 * d.y - 0.30 + (r() - 0.5) * 0.7, d.z * 1.1 + (r() - 0.5)), V(d.x + 0.4, 0.8, d.z), lerp(0.036, 0.060, r()), lerp(0.011, 0.018, r()), green(), 0.5, ON, 0.35);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) leaf(out, V(0.030, lerp(0.074, 0.060, r()), s * i * 0.0095 + 0.003), V(0.8, -0.35 - 0.3 * r(), s * 0.5 * r()), V(0.4, 1, 0), 0.036, 0.011, green(), 0.5, ON, 0.4);
  // which one he is, from the left
  const card = place(V(0.172, -0.270, 0.012), V(0, 0, -1), V(0.25, 1, 0)), at = (u, v) => [V(u, v, 0.0022).applyMatrix4(card), V(0, 0, 1).transformDirection(card)], far = Math.sign(V(0, 0, 1).transformDirection(card).x), face = (u, v) => { const [p, n] = at(u * turn(), v); return far > 0 ? [p, n] : [V(u * turn(), v, -0.0022).applyMatrix4(card), n.negate()]; };
  slab(out, card, [0.030, 0.036, 0.003], 0.004, WHITE, WHITE, [0.7, 0.7], [PROP, PROP], OFF), write(out, '2', [-0.014, -0.022], [0.028, 0.044, 0], 0.0034, face, C(0xb3121b), 0.6, OFF);
  for (const s of [-1, 1]) pipe(out, at0, [V(s * 0.022, 0.033, 0).applyMatrix4(card).toArray(), [0.120, -0.195, -s * 0.045], [0.046, -0.140, -s * 0.078]], 0.0012, C(0xb99b62), 5, 0.9, PROP, OFF);
}

/** Empty. So far. */
function suitcase(out) {
  const m = place(V(0.02, -0.70, -0.520), V(1, 0, 0.12), V(0, 1, 0)), brown = C(0x8a4f26), dark = C(0x4a2812), a = 0.100, b = 0.175, top = 0.56;
  box(out, m, [[0, 0.001, 0.001, dark], [0, a, b, dark], [0.02, a + 0.003, b + 0.003, brown], [top - 0.02, a + 0.003, b + 0.003, brown], [top, a, b, brown], [top, 0.001, 0.001, brown]], 9, 44, OFF);
  const face = (u, v, h = 0.0045) => [V(a + h, v, -u).applyMatrix4(m), V(1, 0, 0).transformDirection(m)];
  for (const u of [-0.095, 0.095]) { ink(out, [[u, 0.02], [u, top - 0.008]], 0.013, face, dark, 0.35); slab(out, move(m, 0, top + 0.001, -u), [a + 0.004, 0.004, 0.026], 0.003, dark, dark, [0.35, 0.35], [PROP, PROP], OFF); const [p] = face(u, top - 0.085, 0.006); slab(out, place(p, V(0, 0, 1), V(0, 1, 0)), [0.018, 0.014, 0.006], 0.003, GOLD, GOLD, [0.25, 0.25], [PROP, PROP], OFF); }
  for (const [u, v, c, d] of [[-0.004, top - 0.10, 0x1f6fb8, 0xf4f1e8], [0.030, top - 0.20, 0xe0b13a, 0x1d3f7a]]) ink(out, [[u - 0.036, v], [u + 0.036, v]], 0.026, (x, y) => face(x, y, 0.0052), C(c), 0.5), ink(out, [[u - 0.028, v], [u + 0.028, v]], 0.007, (x, y) => face(x, y, 0.0058), C(d), 0.5); // where it has been
  pipe(out, m, [[0, top - 0.002, -0.050], [0, top + 0.030, -0.044], [0, top + 0.038, 0], [0, top + 0.030, 0.044], [0, top - 0.002, 0.050]], 0.0095, dark, 9, 0.35, PROP, OFF);
  for (const e of [-1, 1]) for (const f of [-1, 1]) ball(out, move(m, e * (a - 0.006), top - 0.006, f * (b - 0.006)), 0.014, GOLD, 0.3, OFF, [1, 1, 1], 10);
}

// ---------------------------------------------------------------- on the body
/** What those of London wear besides, by the words in `wears`. */
export function dress(out, who, { chest: near, skin, reach, collar, above, r }) {
  const chest = (z, y, w) => near(z, y, Math.max(w, 0.026)), on = (off) => even(chest, off), bead = (p, k, c, dull = 0.12, o = OFF) => ball(out, move(at0, ...p.toArray()), k, c, dull, o, [1, 1, 1], 8);
  return {
    bowler: () => bowler(out, reach), bearskin: () => bearskin(out, reach, skin, r), pillbox: () => pillbox(out, reach), deerstalker: () => deerstalker(out, reach, who), tiara: () => tiara(out, reach), mohican: () => mohican(out, reach, r), dinosaur: () => dinosaur(out), tree: () => tree(out, r),
    bow() { // tied by hand
      const c = who.silver ? SILVER : C(who.bow), d = who.silver ? 0.45 : 0.7, [p] = on(0.016)(0, -0.152), m = place(p, V(0, 0, -1), V(0, 1, 0));
      for (const s of [-1, 1]) net(out, 8, 8, (t, k) => { const w = lerp(0.006, 0.019, sm(0, 0.8, t)) * (t > 0.99 ? 0.9 : 1); return { p: V(s * 0.050 * t, lerp(-1, 1, k) * w, (0.006 + 0.004 * Math.sin(k * 9.4)) * Math.sin(Math.min(1, t * 1.3) * 2.6)).applyMatrix4(m).toArray(), part: solid(c, d, 0.8 + 0.2 * Math.sin(k * 9.4)) }; }, 0);
      slab(out, m, [0.0075, 0.0095, 0.014], 0.003, c, c, [d, d], [PROP, PROP], OFF);
    },
    collar() { // it keeps the chin where it belongs
      const navy = C(0x10142a);
      round(out, collar, above, [[-0.022, 0.006], [-0.006, 0.010], [0.000, 0.014], [0.030, 0.015], [0.034, 0.014], [0.036, 0.010], [0.030, 0.006]], (i) => solid(i < 2 || i === 4 ? GOLD : navy, i < 2 || i === 4 ? 0.25 : 0.85));
      for (const s of [-1, 1]) bead(on(0.022)(s * 0.030, -0.137)[0], 0.0058, GOLD, 0.2);
    },
    tunic() {
      const f = on(0.005);
      ink(out, Array.from({ length: 16 }, (_, i) => [0.014, lerp(-0.165, -0.56, i / 15)]), 0.0022, f, WHITE, 0.8);
      for (let i = 0; i < 9; i++) { const [p, n] = f(0, -0.180 - Math.floor(i / 2) * 0.072 - (i % 2) * 0.022); lathe(out, place(p, V(0, 1, 0).cross(n), n), [[0, 0.0098, GOLD, 0.2], [0.003, 0.0092, GOLD, 0.2], [0.0055, 0.0055, GOLD, 0.2], [0.006, 0.0002, GOLD, 0.2]], 14, PROP, OFF); }
      const belt = Array.from({ length: 21 }, (_, i) => [lerp(-0.145, 0.145, i / 20), -0.455]);
      ink(out, belt, 0.022, on(0.010), WHITE, 0.4);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ink(out, [[s * 0.060, -0.195 - i * 0.05], [s * 0.030, -0.195 - i * 0.05]], 0.0028, f, WHITE, 0.8);
    },
    plug() { const f = on(0.0185); net(out, 6, 8, (t, k) => ({ p: f(lerp(-1, 1, k) * lerp(0.036, 0.012, t), lerp(-0.128, -0.190, t))[0].toArray(), part: cloth(1, 1) }), 0.1); }, // the blouse, where the coat would show between its collars
    yoke() { const back = (far) => (c) => lerp(-0.030, far, sm(0.16, 0.24, Math.min(c, 1 - c))); round(out, collar, above, [[-0.050, back(0.030)], [-0.034, back(0.030)], [-0.018, back(0.024)], [-0.002, back(0.014)]], () => cloth(1)); }, // and the coat, where it would not reach up to its collar
    pearls() {
      const f = on(0.012);
      for (const [deep, wide, n, k] of [[0.060, 0.066, 34, 0.0052], [0.092, 0.072, 42, 0.0056]]) for (let i = 0; i <= n; i++) { const w = lerp(-1, 1, i / n); bead(f(w * wide, -0.136 - deep * (1 - w * w) ** 0.8)[0], k, C(0xefe6da), 0.10); }
    },
    studs() { for (const s of [-1, 1]) ball(out, move(at0, -0.066, -0.044, s * 0.083), 0.0068, who.gloves ? C(0xefe6da) : GOLD, 0.12, ON); },
    brooch() {
      const [p, n] = on(0.020)(-0.105, -0.205), m = place(p, V(0, 1, 0).cross(n), n);
      lathe(out, m, [[0, 0.0175, GOLD, 0.2], [0.004, 0.0165, GOLD, 0.2], [0.005, 0.0125, GOLD, 0.2]], 20, PROP, OFF), lathe(out, m, [[0.004, 0.0128, C(who.gloves ? 0x7a3fb0 : 0x0f7a55), 0.03], [0.008, 0.0085, C(who.gloves ? 0x9a5fd0 : 0x19a673), 0.03], [0.009, 0.0002, C(0xffffff), 0.03]], 10, PROP, OFF);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; bead(V(Math.cos(a) * 0.0190, 0.002, Math.sin(a) * 0.0190).applyMatrix4(m), 0.0026, WHITE, 0.1); }
    },
    piping() { const f = on(0.004); for (const s of [-1, 1]) ink(out, Array.from({ length: 20 }, (_, i) => { const v = lerp(-0.19, -0.40, i / 19); return [s * (0.016 + 0.34 * Math.max(0, v + 0.185 + 0.14)), v]; }), 0.0022, f, C(0xc01820), 0.7); for (let i = 0; i < 4; i++) bead(on(0.006)(0.050, -0.27 - i * 0.075)[0], 0.0085, GOLD, 0.2); },
    badge() { // a bird, as small as Kevin thinks the others are
      const [p, n] = on(0.014)(-0.105, -0.225), m = place(p, V(0, 1, 0).cross(n), n);
      lathe(out, m, [[0, 0.0185, GOLD, 0.2], [0.003, 0.0180, GOLD, 0.2], [0.0035, 0.0155, WHITE, 0.15], [0.0038, 0.0002, WHITE, 0.15]], 22, PROP, OFF);
      const f = (u, v) => { const [q, k] = on(0.0185)(-0.105 + u, -0.225 + v); return [q, k]; };
      ink(out, [[-0.011, -0.006], [-0.002, 0.000], [0.004, 0.005]], 0.0042, f, BLACK, 0.3), ink(out, [[0.003, 0.0065], [0.009, 0.0060]], 0.0022, f, BLACK, 0.3), ink(out, [[-0.001, -0.002], [0.000, -0.010]], 0.0009, f, BLACK, 0.3);
    },
    cape() {
      const ring = collar[0].length, neck = (a) => { const c = ((a / TAU + 1) % 1) * ring, k = Math.floor(c), q = (i) => { const col = collar.map((row) => row[i % ring]).find((v) => above(v.p) < 0) || collar.at(-1)[i % ring]; return V(...col.p); }; return q(k).lerp(q(k + 1), c - k); };
      net(out, 16, 72, (v, c) => { // from the neck over both shoulders, open in front
        const a = lerp(0.16, TAU - 0.16, c), s = Math.sin(a), k = Math.cos(a), low = neck(a), big = sm(0, 0.55, v), y = lerp(low.y + 0.004, -0.150 - 0.290 * v, sm(0, 0.35, v)) - 0.10 * Math.max(0, v - 0.5) * (1 - Math.abs(s)), fold = 0.010 * Math.sin(a * 11) * sm(0.35, 1, v);
        const far = V(-0.075 + k * ((k > 0 ? lerp(0.115, 0.185, v) : 0.125) + fold), y, s * (lerp(0.190, 0.278, sm(0.15, 0.75, v)) + fold)), p = low.add(V(k * 0.018, 0, s * 0.018)).lerp(far, big).setY(y);
        if (k > 0.3 && Math.abs(p.z) < 0.17) p.x = Math.max(p.x, chest(p.z, p.y, 0.016).x + 0.018);
        return { p: p.toArray(), part: cloth(c < 0.01 || c > 0.99 ? 0.7 : 1) };
      }, 0);
      round(out, collar, above, [[-0.010, 0.022], [0.016, 0.018], [0.030, 0.017], [0.032, 0.021], [0.014, 0.034], [-0.014, 0.044], [-0.016, 0.040], [-0.006, 0.026]], () => cloth(1));
      bead(on(0.034)(0.0, -0.205)[0], 0.0095, LEATHER, 0.2);
    },
    sash() {
      const pink = C(0xff3d8f), edge = C(0xffc2dc), f = on(0.016), a = [-0.135, -0.150], b = [0.145, -0.470], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], T = turn(), at = (s, t) => { const [p, n] = f((a[0] + d[0] * s - d[1] * t) * T, a[1] + d[1] * s + d[0] * t); return [p, n]; }, up = (k) => (s, t) => { const [p, n] = at(s, t); return [p.addScaledVector(n, k + 0.022 * sm(0.20, 0.42, s)), n]; };
      const long = (w, h, c, k, dull = 0.25) => net(out, 30, 4, (t, e) => { const [p, n] = up(h)(lerp(-0.035, l, t), k + lerp(-w, w, e)); return { p: p.toArray(), n: n.toArray(), part: solid(c, dull) }; }, 0);
      long(0.0330, 0, pink, 0), long(0.0017, 0.0012, edge, 0.0285), long(0.0017, 0.0012, edge, -0.0285);
      write(out, 'ΒRΙDΕ ΤΟ ΒΕ', [0.022, -0.0155], [0.0195, 0.0310, 0.0075], 0.0027, up(0.0022), WHITE, 0.4, { step: 0.012 });
    },
    hearts() { const at = (s) => (u, v) => [V(-0.060, -0.060 + v, s * 0.086 - u * 0.9).add(V(u * 0.3, 0, 0)), V(1, 0, 0.2 * s)]; for (const s of [-1, 1]) heart(out, at(s), [0, 0], 0.0125, C(0xff3d8f), ON), pipe(out, at0, [[-0.066, -0.040, s * 0.083], [-0.062, -0.050, s * 0.086]], 0.001, GOLD, 5, 0.2, PROP, ON); },
    rivets() {
      const f = on(0.004);
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) { const v = -0.185 - i * 0.030, u = s * (0.098 + k * 0.020 + 0.006 * (i % 2)), [p, n] = f(u, v); if (chest(-u, v, 0.016).x > -0.04) spike(out, p, n, 0.0062, i % 2 ? 0.008 : 0.013, STEEL, 0.2, OFF, 7); }
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const [p, n] = on(0.022)(s * (0.050 + 0.007 * i), -0.175 - i * 0.022); spike(out, p, n, 0.0048, 0.006, STEEL, 0.2, OFF, 7); }
    },
    padlock() {
      const f = on(0.012), n = 30, way = (i) => { const w = lerp(-1, 1, i / n); return f(w * 0.062, -0.130 - 0.058 * (1 - w * w) ** 0.7)[0]; };
      for (let i = 0; i < n; i++) { const p = way(i + 0.5), d = way(i + 1).sub(way(i)).normalize(), e = i % 2 ? V(1, 0, 0) : V(0, 0.6, 0.8).cross(d).normalize(), m = place(p, d, e); pipe(out, m, Array.from({ length: 11 }, (_, k) => [Math.cos((k / 10) * TAU) * 0.0068, Math.sin((k / 10) * TAU) * 0.0044, 0]), 0.0014, STEEL, 5, 0.2, PROP, OFF); }
      const [p, o] = f(0, -0.212), m = place(p.addScaledVector(o, 0.004), V(0, 0, -1), V(0, 1, 0));
      slab(out, m, [0.0145, 0.0125, 0.010], 0.003, GOLD, GOLD, [0.25, 0.25], [PROP, PROP], OFF), pipe(out, m, Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI; return [Math.cos(a) * 0.0090, 0.010 + Math.sin(a) * 0.013, 0]; }), 0.0024, STEEL, 7, 0.15, PROP, OFF);
    },
    pins() {
      for (const [u, v, k, c] of [[0.128, -0.172, 0.0145, 0xf2c21b], [0.150, -0.205, 0.0110, 0x2fae5a], [0.118, -0.212, 0.0105, 0xe2231a]]) { const [p, n] = on(0.016)(-u, v), m = place(p, V(0, 1, 0).cross(n), n); lathe(out, m, [[0, k, STEEL, 0.2], [0.003, k * 0.96, C(c), 0.15], [0.005, k * 0.6, C(c), 0.15], [0.0055, 0.0002, C(c), 0.15]], 18, PROP, OFF); if (c === 0x2fae5a) for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; pipe(out, m, [[Math.cos(a) * 0.006, 0.0058, Math.sin(a) * 0.006], [Math.cos(a + 1.6) * 0.006, 0.0058, Math.sin(a + 1.6) * 0.006]], 0.0011, WHITE, 4, 0.5, PROP, OFF); } } // one of them is about recycling
      pipe(out, at0, [[-0.070, -0.040, -0.083], [-0.066, -0.050, -0.088], [-0.064, -0.074, -0.089], [-0.060, -0.078, -0.088], [-0.058, -0.072, -0.088], [-0.062, -0.046, -0.087]], 0.0013, STEEL, 6, 0.15, PROP, ON); // a safety pin
      for (let i = 0; i < 3; i++) pipe(out, place(V(-0.074 + i * 0.006, -0.036 + i * 0.020, 0.084), V(1, 0, 0.3), V(0, 1, 0)), Array.from({ length: 13 }, (_, k) => [Math.sin((k / 12) * TAU) * 0.0062, Math.cos((k / 12) * TAU) * 0.0062, 0]), 0.0011, STEEL, 5, 0.15, PROP, ON);
      const q = skin(0, -0.046, 0.008); pipe(out, at0, Array.from({ length: 9 }, (_, i) => { const a = lerp(-0.4, 3.54, i / 8); return [q.x + 0.004, -0.0475 - Math.sin(a) * 0.0060, Math.cos(a) * 0.0055]; }), 0.0011, STEEL, 5, 0.12, PROP, { ...ON, from: q.near });
    },
    tape() {
      const yellow = C(0xf3c81c), f = on(0.022), ends = [-0.47, -0.40], path = [-1, 1].map((s, i) => Array.from({ length: 22 }, (_, k) => f(s * lerp(0.090, 0.070, k / 21), lerp(-0.205, ends[i], k / 21)))), neck = [[0.006, -0.150, 0.116], [-0.065, -0.104, 0.128], [-0.135, -0.086, 0.100], [-0.168, -0.080, 0.050], [-0.178, -0.078, 0]];
      const ring = [...path[0].map(([p, n]) => [p, n, V(0, 0, 1)]).reverse(), ...neck.map(([x, y, z]) => [V(x, y, z), V(x + 0.07, 0.03, z).normalize(), V(0, 1, 0)]), ...neck.slice(0, -1).reverse().map(([x, y, z]) => [V(x, y, -z), V(x + 0.07, 0.03, -z).normalize(), V(0, 1, 0)]), ...path[1].map(([p, n]) => [p, n, V(0, 0, -1)])];
      const c = through(ring.map(([p]) => p)), N = 150, at = (i) => { const t = i / N, k = t * (ring.length - 1), a = ring[Math.floor(k)], b = ring[Math.min(ring.length - 1, Math.floor(k) + 1)], p = c.getPoint(t), n = a[1].clone().lerp(b[1], k % 1).normalize(), d = c.getTangent(t); return [p, n, d.cross(n).normalize()]; };
      const strip = (from, to, w0, w1, colour, up) => out.grid([w0, w1].map((w) => Array.from({ length: to - from + 1 }, (_, i) => { const [p, n, s] = at(from + i); return { p: p.addScaledVector(s, w).addScaledVector(n, up).toArray(), n: n.toArray(), part: solid(colour, 0.85) }; })), false, 0);
      strip(0, N, -0.0095, 0.0095, yellow, 0);
      const long = c.getLength();
      for (let i = 1; i < long / 0.01; i++) { const t = (i * 0.01) / long, k = c.getUtoTmapping(t), j = k * N, [p, n, s] = at(j), d = s.clone().cross(n), big = i % 5 === 0; out.grid([-0.0006, 0.0006].map((e) => [0.0095, big ? -0.001 : 0.0045].map((w) => ({ p: p.clone().addScaledVector(s, w).addScaledVector(d, e * (big ? 1.6 : 1)).addScaledVector(n, 0.0008).toArray(), n: n.toArray(), part: solid(big ? C(0xb3121b) : BLACK, 0.5) }))), false, 0); }
      for (const i of [0, N]) { const [p, n, s] = at(i); slab(out, place(p, s, V(0, 1, 0)), [0.0102, 0.007, 0.003], 0.001, STEEL, STEEL, [0.2, 0.2], [PROP, PROP], OFF); }
    },
    suitcase: () => suitcase(out),
  };
}

// ---------------------------------------------------------------- at the kerb
/** What tells them from everybody else before they get in: put on the plain figure of the pavement (src/actors/dressed.js). There is no roof there, so hats stand as high as they are. */
export const OUTSIDE = {
  sterling: (out, reach) => bowler(out, reach),
  tibbs(out, reach, r) {
    bearskin(out, reach, null, r);
    for (let i = 1; i < out.p.length; i += 3) { const up = Math.max(0, out.p[i] - 0.036); (out.p[i] += up * 0.9), (out.p[i - 1] = -0.082 + (out.p[i - 1] + 0.082) * (1 - 0.12 * sm(0, 0.05, up))), (out.p[i + 1] *= 1 - 0.14 * sm(0, 0.05, up)); }
  },
  thistlewood: (out, reach) => pillbox(out, reach),
  nigel: (out) => dinosaur(out, false),
  winnie: (out) => kevin(out, at0, V(-0.070, -0.165, -0.165)),
  hector: (out, reach) => deerstalker(out, reach, LONDON.hector.who),
  jess: (out, reach) => tiara(out, reach),
  spike: (out, reach, r) => mohican(out, reach, r, 1),
  kalliopi(out) { // it has wheels
    const from = out.p.length;
    suitcase(out);
    for (let i = from; i < out.p.length; i += 3) (out.p[i + 1] -= 0.80), (out.p[i + 2] += 0.02);
  },
  faidon: (out, reach, r) => tree(out, r),
};
