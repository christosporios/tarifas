// The rare passengers that everybody in Athens knows without ever having met them: what they look like, and what they never put down. src/cab/passenger.js puts them together
// from the same body as everybody else. Who they are and what they say is in src/game/guests.js.
// Numbers count from between the eyes, as there: x forward, y up, z right. Colours are linear.
import * as THREE from 'three';
import { SMALL } from '../level.js';

export const PROP = 10, GLOW = 11, STRAND = 12; // more kinds of surface, after those of passenger.js: a thing in its own colour, one that gives light, and single hairs
const V = (...a) => new THREE.Vector3(...a), C = (h) => new THREE.Color(h), few = (n) => Math.round(n * (SMALL ? 0.45 : 1));
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const line = (P, x) => { let i = 1; while (i < P.length - 1 && x > P[i][0]) i++; return lerp(P[i - 1][1], P[i][1], sm(P[i - 1][0], P[i][0], x)); };

/** look: as in actors/people.js, for the pavement too. who: over what chance would have made of them. */
export const LOOKS = {
  // He has come from the village on a matter that he will not discuss.
  frapes: {
    look: { top: C(0x15151a), legs: C(0x1d1c1f), hair: C(0x918a82), skin: C(0xc48d69), size: 1.03, kind: [1.09, 0, 0, 0] },
    who: {
      shape: { woman: -1.05, oldMan: 0.5, aged: 0.35, heavy: 0.55, fat: 0.5, neckDouble: 0.35, square: 0.6, hump: 0.7, noseWide: 0.4, noseLong: 0.3, noseBig: 0.75, noseDeep: 0.3, cheeks: 0.5, cheekBones: 0.3, jaw: 0.5, chinWide: 0.4, chinLong: -0.4, eyesBig: -0.3, browsOut: 0.7, browsUp: -0.35, browsTilt: -0.3, ears: 0.6, eyeBags: 0.8, eyeFold: 0.7, lips: -0.3, forehead: 0.2 },
      age: 0.7, woman: false, hair: 'under', recede: 0.42, bald: 0, beard: 0.62, wear: 'shirt', scarf: null, under: C(0x15151a), eyes: [0.05, 0.024, 0.012], glasses: null, makeup: 0, lipstick: null, brows: 0.9, seed: 7.3,
      tash: true, comb: { thick: 0.017, front: 0.012, wide: 0.0055, n: 270 }, holds: 'glass', beside: 'crook', smile: -0.22,
    },
  },
  // Two hundred thousand people see everything she does. None of them is in the cab.
  influencer: {
    look: { top: C(0xf0dfe0), legs: C(0xd9cfc6), hair: C(0xb98a55), skin: C(0xe0ae8a), size: 0.95, kind: [0.875, 1, 0, 0] },
    who: {
      shape: { woman: 1.1, thin: 0.35, taper: 0.55, lips: 0.85, mouthWide: 0.1, cheekBones: 0.9, cheeks: -0.2, noseWide: -0.5, noseTip: 0.6, noseBig: -0.35, hump: -0.3, eyesBig: 0.4, eyesTilt: 0.9, browsUp: 0.7, browsTilt: 0.35, chinWide: -0.4, jaw: -0.3, forehead: 0 },
      age: 0, woman: true, hair: 'under', recede: 0, bald: 0, beard: 0, wear: 'coat', scarf: null, under: C(0x16141a), eyes: [0.10, 0.15, 0.16], glasses: null, makeup: 1.5, lipstick: C(0xb0525c), brows: 1.05, seed: 21.4,
      fur: true, waves: { n: 260, long: 0.30 }, holds: 'phone', hand: 0.042, smile: 0.12,
    },
  },
  // Fourteen flats, and he sleeps at his mother's.
  airbnb: {
    look: { top: C(0x1b2740), legs: C(0x8a7f6c), hair: C(0x2b1d13), skin: C(0xd39c76), size: 1.0, kind: [1.04, 0, 0, 0] },
    who: {
      shape: { woman: -0.95, oldMan: 0.12, heavy: 0.2, fat: 0.15, square: 0.35, long: 0.2, hump: 0.2, noseLong: 0.4, noseTip: 0.3, cheekBones: 0.5, jaw: 0.4, chinOut: 0.5, eyesBig: 0.55, browsUp: 0.8, browsTilt: 0.1, mouthWide: 0.9, ears: 0.3, eyeBags: 0.1, eyeFold: -0.5, lips: -0.1 },
      age: 0.28, woman: false, hair: 'under', recede: 0.35, bald: 0, beard: 0.92, trim: 0.4, wear: 'vest', scarf: null, under: C(0xe8e6e0), eyes: [0.085, 0.07, 0.03], glasses: 'sun', perched: 0.86, frames: C(0x9a5a22), lenses: C(0xe08a2a), makeup: 0, lipstick: null, brows: 0.95, seed: 33.8,
      comb: { thick: 0.008, front: 0.004, wide: 0.0045, n: 250 }, holds: 'keys', smile: 0.5, wide: 0.45,
    },
  },
};

// ---------------------------------------------------------------- the arm that holds it: the left one, which the headrest does not hide
const ELBOW = V(-0.045, -0.455, -0.212), WRIST = V(0.171, -0.530, -0.1354), REST = WRIST.clone().sub(ELBOW).normalize();
/** The left hand as it lies in the lap: along the fingers, towards the thumb, and out of the palm. */
const HAND = new THREE.Matrix4().makeBasis(V(0.7460, -0.6321, 0.2096), V(0.2508, 0.5583, 0.7908), V(-0.6169, -0.5374, 0.5750));
const LIPS = V(0.026, -0.0645, -0.002);
/** arm: where the forearm points. fingers: where they do, with the thumb on top. bend: where in the hand they begin to close, and round what radius. */
const GRIPS = {
  glass: { arm: V(0.50, 0.83, 0.20), fingers: V(0.50, 0, 0.86), thumb: V(0.03, 1, 0.02), bend: [0.052, 0.040], up: V(0.02, 0.02, 0) },
  phone: { arm: V(0.60, 0.77, 0.20), fingers: V(0.10, 0.42, 0.90), thumb: V(0.10, 0.90, -0.42), bend: [0.118, 0.016], up: V(0.02, 0.02, 0) },
  keys: { arm: V(0.40, 0.90, 0.16), fingers: V(0.40, 0.22, 0.89), thumb: V(0.02, 1, -0.25), bend: [0.064, 0.024], up: V(0.05, 0.10, -0.075) },
};
const turnOf = (q) => { const a = 2 * Math.acos(Math.min(1, Math.abs(q.w))), s = Math.sin(a / 2) || 1, k = (q.w < 0 ? -1 : 1) * (a / s); return V(q.x * k, q.y * k, q.z * k); };

/** Closes the hand and turns it, as it lies in the lap, so that it is right once the arm is up. first: the first point of the hands. Gives back how to build into it, and how the arm moves. */
export function grip(who, P, first, isLeft) {
  const G = GRIPS[who.holds], up = new THREE.Quaternion().setFromUnitVectors(REST, G.arm.clone().normalize()), down = up.clone().invert();
  const f = G.fingers.clone().normalize(), n = f.clone().cross(G.thumb).normalize(), a = n.clone().cross(f), hand = new THREE.Matrix4().makeRotationFromQuaternion(down).multiply(new THREE.Matrix4().makeBasis(f, a, n)).setPosition(WRIST);
  const from = HAND.clone().setPosition(WRIST).invert(), [b0, R] = G.bend, p = V(), stub = V();
  let some = 0;
  for (let i = first * 3; i < P.length; i += 3) if (isLeft(i / 3)) {
    p.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(from);
    const bends = sm(-0.006, 0.036, p.x); // the wrist
    const thumb = sm(0.045, 0.066, p.y) * sm(0.084, 0.072, p.x), far = Math.max(0, p.x - b0), w = far / R, r = R - p.z;
    const spread = 0.040 + (p.y - 0.040) * (1 - 0.42 * sm(0.07, 0.12, p.x)); // fingers that hold something lie side by side
    const x = far ? b0 + r * Math.sin(w) : p.x, z = far ? R - r * Math.cos(w) : p.z;
    const t = Math.max(0, p.y - 0.045), v = -Math.min(2.6, t / (R + 0.006)), q = R + 0.004 - p.z; // the thumb goes round the other side
    p.set(lerp(x, b0 - 0.004 + q * Math.sin(v), thumb), lerp(spread, 0.050 + 0.42 * t + (p.x - 0.05) * 0.9, thumb), lerp(z, R - q * Math.cos(v), thumb)).applyMatrix4(hand);
    (P[i] = lerp(P[i], p.x, bends)), (P[i + 1] = lerp(P[i + 1], p.y, bends)), (P[i + 2] = lerp(P[i + 2], p.z, bends));
    if (bends < 0.2) stub.add(p.fromArray(P, i)), some++;
  }
  stub.divideScalar(some || 1);
  const held = turnOf(up), G2 = { hand, R, b0, down: V(0, -1, 0).applyQuaternion(down), elbow: ELBOW, up: G.up, wrist: stub, held };
  if (who.holds === 'glass') { // the straw reaches the mouth when the arm turns a little further
    const tip = V(...STRAW.at(-1)).applyMatrix4(glassIn(G2)).sub(ELBOW).applyQuaternion(up), way = new THREE.Quaternion().setFromUnitVectors(tip.clone().normalize(), LIPS.clone().sub(ELBOW).sub(G.up).normalize());
    G2.sip = turnOf(way.multiply(up));
  }
  return G2;
}
/** How far it is from the cuff to each point of a sleeve, by the way along the cloth, which does not lead across to the belly. side: -1 left, 1 right. */
export function sleeve(P, tris, side) {
  const next = new Map(), at = new Map(), heap = [], d = (i, j) => Math.hypot(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]);
  for (const t of tris) for (let k = 0; k < 3; k++) for (const o of [t[(k + 1) % 3], t[(k + 2) % 3]]) if (P[t[k] * 3 + 2] * side > 0.02) (next.get(t[k]) || next.set(t[k], []).get(t[k])).push(o);
  for (const i of next.keys()) if (Math.hypot(P[i * 3] - WRIST.x, P[i * 3 + 1] - WRIST.y, P[i * 3 + 2] * -side - WRIST.z) < 0.055) at.set(i, 0), heap.push(i);
  while (heap.length) {
    const i = heap.shift(), g = at.get(i);
    if (g < 0.58) for (const j of next.get(i) || []) if (g + d(i, j) < (at.get(j) ?? 9) - 1e-6) at.set(j, g + d(i, j)), heap.push(j);
  }
  return at;
}
/** How far a point of the sleeve goes along with the forearm, by how far it is from the cuff. */
export const goes = (g) => (g === undefined ? 0 : sm(0.29, 0.15, g));
/** The end of the left sleeve fits round the wrist, and inside the cuff that cuff() puts there. */
export function tuck(P, left, { wrist }) {
  const p = V(), q = V();
  for (const [i, g] of left) if (g < 0.09) {
    p.fromArray(P, i * 3).sub(wrist);
    const s = p.dot(REST), r = q.copy(REST).multiplyScalar(s).sub(p).length(), k = Math.min(1, lerp(0.031, 0.043, sm(0, 0.09, g)) / r);
    p.lerp(q, 1 - k).add(wrist).toArray(P, i * 3);
  }
}
const CUFF = 9;
const HAND_A = V().setFromMatrixColumn(HAND, 1).projectOnPlane(REST).normalize(), HAND_N = REST.clone().cross(HAND_A);
/** skin: where in the picture of the face the hands have their colour from. */
export function cuff(out, who, { wrist }, skin) {
  const a = V(0, 1, 0).cross(REST).normalize(), b = REST.clone().cross(a), wide = who.fur ? 1.25 : 1;
  out.grid(out.smooth([[-0.100, 0.041], [-0.064, 0.0405], [-0.061, 0.0385], [-0.035, 0.0355], [-0.010, 0.0330], [-0.006, 0.0317], [-0.008, 0.0295], [-0.020, 0.024]].map(([s, r], i) => Array.from({ length: 21 }, (_, k) => {
    const w = (k / 20) * Math.PI * 2;
    return { p: wrist.clone().addScaledVector(REST, s).addScaledVector(a, Math.cos(w) * r * wide).addScaledVector(b, Math.sin(w) * r * wide * 0.92).toArray(), part: [CUFF, i > 5 ? 0.3 : 1, who.wear === 'vest' ? 1 : 0, 0.02 * k] };
  }))), false, 0, 1);
  out.grid(out.smooth([[-0.06, 1], [-0.03, 1], [-0.008, 1.02], [0.008, 1], [0.019, 0.82], [0.026, 0.5], [0.028, 0.02]].map(([s, r]) => Array.from({ length: 15 }, (_, k) => { // the wrist, which bends further than the hand reaches
    const w = (k / 14) * Math.PI * 2;
    return { p: wrist.clone().addScaledVector(REST, s).addScaledVector(HAND_A, Math.cos(w) * r * 0.0255).addScaledVector(HAND_N, Math.sin(w) * r * 0.0185).toArray(), part: [0.5, 0.85, ...skin] };
  }))), false, 0, 1);
}

// ---------------------------------------------------------------- things
const paint = (c, k = 1) => [c.r * k, c.g * k, c.b * k];
/** Round and round an axis. rows: [height, radius, colour, shine]. m: where it stands. */
function lathe(out, m, rows, n = 18, slot = PROP, o = {}) {
  out.grid(out.smooth(rows.map(([h, r, c, dull = 0.5]) => Array.from({ length: n + 1 }, (_, i) => { const w = (i / n) * Math.PI * 2, p = V(Math.cos(w) * r, h, Math.sin(w) * r).applyMatrix4(m); return { p: p.toArray(), part: [slot + dull * 0.9, ...paint(c)] }; }))), false, 0, 1);
}
/** A pipe through these places. lift: 1 if it is in the hand. */
function pipe(out, m, pts, r, colour, n = 7, dull = 0.4, slot = PROP, lift = 1) {
  const Q = pts.map((p) => V(...p).applyMatrix4(m)), rows = Q.map((p, i) => {
    const t = Q[Math.min(Q.length - 1, i + 1)].clone().sub(Q[Math.max(0, i - 1)]).normalize(), s = Math.abs(t.y) < 0.9 ? V(0, 1, 0).cross(t).normalize() : V(1, 0, 0).cross(t).normalize(), w = t.clone().cross(s), c = typeof colour === 'function' ? colour(i) : colour;
    return Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * Math.PI * 2; return { p: p.clone().addScaledVector(s, Math.cos(a) * r).addScaledVector(w, Math.sin(a) * r).toArray(), part: [slot + dull * 0.9, ...paint(c)] }; });
  });
  out.grid(out.smooth(rows), false, 0, lift);
}
/** A flat thing with round corners: half its width and height, how thick, its colour in front and behind. */
function slab(out, m, [a, b, thick], corner, front, back, dull = [0.2, 0.2], slot = [PROP, PROP]) {
  const N = 28, edge = (k) => Array.from({ length: N + 1 }, (_, i) => { const w = (i / N) * Math.PI * 2, c = Math.cos(w), s = Math.sin(w), e = 2 / (2 + (Math.min(a, b) / corner) * 1.6); return [Math.sign(c) * Math.abs(c) ** e * a * k, Math.sign(s) * Math.abs(s) ** e * b * k]; });
  const z = thick / 2, B = 0.0014, ring = (k, h, c, d, s) => edge(k).map(([x, y]) => ({ p: V(x, y, h).applyMatrix4(m).toArray(), part: [s + d * 0.9, ...paint(c)] })), k1 = 1 - B / a;
  out.grid(out.smooth([ring(0.001, z, front, dull[0], slot[0]), ring(k1 * 0.97, z, front, dull[0], slot[0])]), false, 0, 1);
  out.grid(out.smooth([ring(k1 * 0.97, z, back, dull[1], slot[1]), ring(k1, z, back, dull[1], slot[1]), ring(1, z - B, back, dull[1], slot[1]), ring(1, B - z, back, dull[1], slot[1]), ring(k1, -z, back, dull[1], slot[1]), ring(0.001, -z, back, dull[1], slot[1])]), false, 0, 1);
}
/** A place given by where its x and y point. */
const place = (at, x, y) => { const X = x.clone().normalize(), Z = X.clone().cross(y).normalize(); return new THREE.Matrix4().makeBasis(X, Z.clone().cross(X), Z).setPosition(at); };
const inHand = (G, p) => V(...p).applyMatrix4(G.hand);
const dirIn = (G, p) => V(...p).transformDirection(G.hand);

const STRAW = [[-0.012, 0.02, 0.006], [0.010, 0.150, -0.005], [0.015, 0.181, -0.008], [0.013, 0.194, -0.002], [0.004, 0.207, 0.016], [-0.004, 0.217, 0.034]];
/** The glass stands upright in the hand once the arm is up. Its x points to the mouth. */
const glassIn = (G) => { const up = G.down.clone().negate(), c = inHand(G, [G.b0, -0.024, G.R + 0.001]), x = dirIn(G, [0, 0, 1]); return place(c, x.addScaledVector(up, -x.dot(up)), up); };
const THINGS = {
  /** A frappé, whatever he says it is. */
  glass(out, G) {
    const m = glassIn(G), low = C(0x2c1408), mid = C(0x4d2811), high = C(0x7d4b24), foam = C(0xc79a66), top = C(0xe3bd8b), glass = C(0xaebcc0);
    lathe(out, m, [[0, 0.001, glass, 0.05], [0, 0.0255, glass, 0.05], [0.004, 0.0268, glass, 0.05], [0.0075, 0.0268, low, 0.06], [0.05, 0.0295, low, 0.06], [0.090, 0.0318, mid, 0.06], [0.120, 0.0334, high, 0.06], [0.1245, 0.0336, foam, 0.1], [0.150, 0.0349, top, 0.12], [0.1555, 0.0352, top, 0.06], [0.1560, 0.0353, glass, 0.04], [0.1580, 0.0352, glass, 0.04], [0.1590, 0.0345, glass, 0.04], [0.1575, 0.0337, glass, 0.05], [0.1545, 0.0335, top, 0.9]], 26);
    const wob = (r, w) => 0.155 + 0.0105 * (1 - (r / 0.0335) ** 2) + 0.0018 * Math.sin(w * 5 + r * 300) + 0.0012 * Math.sin(w * 9 - r * 500); // foam that stands higher than the glass
    out.grid(out.smooth([0.0335, 0.028, 0.02, 0.011, 0.0005].map((r) => Array.from({ length: 27 }, (_, i) => { const w = (i / 26) * Math.PI * 2; return { p: V(Math.cos(w) * r, wob(r, w), Math.sin(w) * r).applyMatrix4(m).toArray(), part: [PROP + 0.85, ...paint(top, 0.92 + 0.12 * Math.sin(w * 7 + r * 900))] }; }))), false, 0, 1);
    const red = C(0xc4161c), white = C(0xf4f1ea), c = through(STRAW.map((p) => V(...p))), N = 26, pts = [];
    for (let i = 0; i < N; i++) for (const e of [0.02, 0.98]) pts.push(c.getPointAt((i + e) / N).toArray());
    pipe(out, m, pts, 0.0036, (i) => ((i >> 1) % 2 ? red : white), 8, 0.3);
  },
  /** Its screen shines on her face, and on its back there is more glitter than telephone. */
  phone(out, G) {
    const at = inHand(G, [0.082, 0.072, 0.0165]), long = dirIn(G, [0.0, 1, 0]), m = place(at, dirIn(G, [1, 0, 0]), long), pink = C(0xe0488c), black = C(0x060608), rim = C(0xf3c1d6);
    slab(out, m, [0.0385, 0.081, 0.0105], 0.011, C(0xcfe0ff), pink, [0, 0.12], [GLOW, PROP]); // front: towards her
    const back = (x, y, z = -0.0058) => m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)), flat = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
    slab(out, back(0.017, 0.055), [0.018, 0.020, 0.004], 0.007, rim, rim);
    for (const [x, y] of [[0.0095, 0.063], [0.0095, 0.047], [0.0245, 0.055]]) lathe(out, back(x, y, -0.0075).multiply(flat), [[0, 0.0072, rim, 0.1], [0.0025, 0.0070, rim, 0.1], [0.0026, 0.0056, black, 0.02], [0.0022, 0.0001, black, 0.02]], 14);
    lathe(out, back(0, -0.022, -0.0055).multiply(flat), [[0, 0.0165, rim, 0.15], [0.003, 0.0165, rim, 0.15], [0.0042, 0.0150, C(0xffffff), 0.1], [0.0042, 0.0001, C(0xffd9e8), 0.1]], 20); // what she holds it by, when she remembers
    // the ring of light, clipped on top and turned to her
    const ring = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.099, -0.001)), W = 30, r = 0.031;
    for (const [z, c, slot, k] of [[0.0025, C(0xfff4e6), GLOW, 0.0052], [-0.0022, C(0xf6f3f1), PROP, 0.0060]]) pipe(out, ring, Array.from({ length: W + 1 }, (_, i) => [Math.cos((i / W) * Math.PI * 2) * r, Math.sin((i / W) * Math.PI * 2) * r, z]), k, c, 8, 0.3, slot);
    pipe(out, ring, [[0, -r, 0], [0, -r - 0.012, 0]], 0.006, C(0xf6f3f1), 8);
    G.light = ring.elements.slice(12, 15);
  },
  /** One for each flat, and two that nobody remembers. */
  keys(out, G, r) {
    const down = G.down, side = dirIn(G, [1, 0, 0]).addScaledVector(down, -dirIn(G, [1, 0, 0]).dot(down)).normalize(), front = down.clone().cross(side), at = inHand(G, [G.b0 + 0.016, 0.050, -0.017]);
    const steel = C(0xb9bcc0), brass = C(0xc79a3f), tags = [0xd8232a, 0x1f6fd6, 0xf2b705, 0x1d9a50, 0xff7a1a, 0x8a3fc0, 0xf3f0e6].map(C), hoop = place(at.clone().addScaledVector(down, 0.018), side, down);
    pipe(out, hoop, Array.from({ length: 29 }, (_, i) => [Math.cos((i / 28) * 6.2832) * 0.024, Math.sin((i / 28) * 6.2832) * 0.024, 0]), 0.0017, steel, 6, 0.12);
    const N = few(14);
    for (let i = 0; i < N; i++) {
      const w = lerp(-1.05, 1.05, (i + 0.5) / N), hang = V().addScaledVector(down, 1).addScaledVector(side, w * 0.62 + (r() - 0.5) * 0.12).addScaledVector(front, (r() - 0.5) * 0.55).normalize();
      const on = at.clone().addScaledVector(down, 0.018 + Math.cos(w) * 0.024).addScaledVector(side, Math.sin(w) * 0.024), face = front.clone().applyAxisAngle(hang, (r() - 0.5) * 2.2), m = place(on, face.clone().cross(hang), hang.clone()), col = r() < 0.5 ? steel : brass, put = (y) => m.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, 0));
      if (i % 3 === 1) { // a plastic tag with the name of a flat on it
        slab(out, put(0.030), [0.0115, 0.021, 0.004], 0.006, tags[i % tags.length], tags[i % tags.length], [0.35, 0.35]);
        slab(out, put(0.032), [0.0082, 0.0125, 0.0052], 0.003, C(0xf4f1e8), C(0xf4f1e8), [0.7, 0.7]);
      } else {
        slab(out, put(0.0125), [0.0115, 0.0115, 0.0024], 0.012, i % 5 === 0 ? tags[(i + 2) % tags.length] : col, i % 5 === 0 ? tags[(i + 2) % tags.length] : col, [0.15, 0.15]);
        slab(out, put(0.040), [0.0038, 0.0185, 0.0020], 0.002, col, col, [0.12, 0.12]);
        for (const y of [0.044, 0.050, 0.055]) slab(out, put(y).multiply(new THREE.Matrix4().makeTranslation(0.0042, 0, 0)), [0.0024, 0.0016, 0.0018], 0.001, col, col, [0.12, 0.12]);
      }
    }
  },
};
export const hold = (out, who, G, r) => THINGS[who.holds](out, G, r);

// ---------------------------------------------------------------- hair, one lock at a time
export const TASH = 0, FUR = 1, HEAD = 2;
/** A lock: a ribbon through these places, on which the shader draws the single hairs and frays the tip. out1: where outwards is, at each place. wide: half its width, by how far along. kind: whose colour. tone, shade: 0 to 1. */
function lock(out, pts, away, wide, { kind, tone, shade, seed, along = 1, from = -1, lift = 0 }) {
  const n = pts.length - 1, t = V(), s = V();
  out.grid(pts.map((p, i) => {
    const k = i / n, o = away[i] || away[0];
    t.copy(pts[Math.min(n, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize(), s.crossVectors(t, o).normalize();
    return [-1, 1].map((e) => ({ p: p.clone().addScaledVector(s, e * wide(k)).toArray(), n: o.clone().addScaledVector(s, e * 0.5).normalize().toArray(), part: [STRAND + 0.9 * (typeof shade === 'function' ? shade(k) : shade), kind + 0.98 * tone, e, Math.floor(seed * 200) * 2 + Math.min(k, 0.999)], along: typeof along === 'function' ? along(k) : along, from }));
  }), false, 1, lift);
}
/** Where the skin is at (z, y), on the front of this face: how far forward, and the nearest point of it. */
function skinAt(P, ids) {
  const cells = new Map(), key = (z, y) => Math.round(z / 0.006) * 1000 + Math.round(y / 0.006);
  for (const i of ids) { const k = key(P[i * 3 + 2], P[i * 3 + 1]); (cells.get(k) || cells.set(k, []).get(k)).push(i); }
  return (z, y, wide = 0.011) => {
    const near = [];
    for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (const i of cells.get(key(z + a * 0.006, y + b * 0.006)) || []) { const d = Math.hypot(P[i * 3 + 2] - z, P[i * 3 + 1] - y); if (d < wide * 1.5) near.push([d, P[i * 3], i]); }
    if (!near.length) return { x: 0, near: -1 };
    const top = near.reduce((m, [d, x]) => (d < wide ? Math.max(m, x) : m), -1), q = near.filter(([, x]) => x > top - 0.016); // not what lies folded behind it, as at the eyes and in the mouth
    let sum = 1e-9, x = 0;
    for (const [d, v] of q) { const w = Math.max(0, 1 - d / (wide * 1.5)) ** 2; (sum += w), (x += w * v); }
    return { x: x / sum, near: q.reduce((m, v) => (v[0] < m[0] ? v : m))[2] };
  };
}
/** A smooth line through these places. */
const through = (pts) => { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = 80; return c; };

/** The moustache. It came into the cab before him. */
function* tash(out, skin, r) {
  const mid = skin(0, -0.048).near, LINE = [[-0.003, -0.0490], [0.012, -0.0525], [0.026, -0.0588], [0.041, -0.0612], [0.0545, -0.0568], [0.0650, -0.0455], [0.0700, -0.0325], [0.0680, -0.0205], [0.0615, -0.0150]];
  const thick = (t) => 0.0142 * (0.80 + 0.20 * sm(0, 0.22, t)) * (1 - 0.965 * sm(0.36, 1, t) ** 0.85);
  for (const s of [-1, 1]) {
    const C = through(LINE.map(([z, y], i) => V(skin(s * Math.min(z, 0.050), Math.max(y, -0.0600), 0.016).x + 0.0042 + 0.0055 * sm(0.045, 0.066, z) - (i > 7 ? 0.003 : 0), y, s * z)));
    const frame = (t) => { const u = Math.min(1, Math.max(0, t)), c = C.getPointAt(u), d = C.getTangentAt(u), o = V(1, 0, s * 0.4 * sm(0, 0.4, u)); o.addScaledVector(d, -o.dot(d)).normalize(); return [c, o, d.clone().cross(o).multiplyScalar(s)]; };
    out.grid(out.smooth(Array.from({ length: 22 }, (_, i) => { const t = i / 21, [c, o, u] = frame(t), k = thick(t) * 0.88; return Array.from({ length: 13 }, (_, j) => { const a = (j / 12) * Math.PI * 2; return { p: c.clone().addScaledVector(o, Math.cos(a) * k * 0.8).addScaledVector(u, Math.sin(a) * k).toArray(), part: [STRAND + 0.45, TASH + 0.4, 0.6 * Math.cos(a * 3), t * 0.4], along: 1, from: mid }; }); })), false);
    const N = few(125);
    for (let i = 0; i < N; i++) {
      if (i % 30 === 29) yield;
      const loose = i % 11 === 5, t0 = Math.max(0, 0.70 * (i / N) ** 1.15 - 0.04), long = lerp(0.30, 0.46, r()), a = r() * Math.PI * 2, big = loose ? 1.12 + 0.35 * r() : lerp(0.9, 1.06, r()), swirl = (r() - 0.5) * (loose ? 1.4 : 0.5), pts = [], away = [], w = loose ? 0.0007 : lerp(0.0017, 0.0028, r()), n = SMALL ? 5 : 8;
      for (let k = 0; k <= n; k++) {
        const u = k / n, t = t0 + long * u, [c, o, q] = frame(t), b = a + swirl * u, R = thick(t) * big * (0.70 + 0.30 * sm(0, 0.25, u)) * (loose ? 1 : 1 - 0.25 * sm(0.7, 1, u)), n1 = o.multiplyScalar(Math.cos(b)).addScaledVector(q, Math.sin(b)).normalize();
        c.addScaledVector(n1, R), (c.x -= Math.max(0, -Math.cos(b)) * R * 0.3);
        c.y -= 0.0050 * sm(0.34, 0.05, t) * u * Math.max(0.2, -Math.sin(b)); // over the lip, as it should
        pts.push(c), away.push(n1.clone().add(V(0.35, 0.1, 0)).normalize());
      }
      lock(out, pts, away, (k) => w * (1 - 0.75 * k * k) * (0.12 + 0.88 * sm(0, 0.38, k)), { kind: TASH, tone: r(), shade: 0.62 + 0.38 * Math.max(0, Math.cos(a) * 0.5 + Math.sin(a) * 0.5), seed: r(), from: mid });
    }
  }
}
/** Brows that have seen everything and are not saying. */
function brows(out, skin, r) {
  const arch = [[0.006, 0.0125], [0.016, 0.0155], [0.030, 0.0190], [0.040, 0.0185], [0.054, 0.0125]];
  for (const s of [-1, 1]) for (let i = 0, N = few(80); i < N; i++) {
    const z = lerp(0.007, 0.049, i / N), y = line(arch, z) - 0.003 + (r() - 0.5) * 0.0085 * (1 - 0.5 * sm(0.03, 0.05, z)), { x, near } = skin(s * z, y, 0.007), side = sm(0.004, 0.02, z), l = 0.011 + 0.007 * r(), c = V(x - 0.0006, y, s * z);
    const way = V(0.55 - 0.15 * side, 0.85 - 0.70 * side + (r() - 0.5) * 0.4, s * (0.25 + 0.9 * side)).normalize();
    lock(out, [0, 0.35, 0.7, 1].map((k) => c.clone().addScaledVector(way, l * k).add(V(-0.0034 * k * k, -0.0018 * k * k, 0))), [V(0.9, 0.4, 0.2 * s).normalize()], (k) => 0.0012 * (1 - 0.7 * k), { kind: TASH, tone: 0.55 * r(), shade: 0.8, seed: r(), from: near });
  }
}
/** The head without its hair: how far from the middle of it to the skin, in any direction. */
const MIDDLE = V(-0.082, 0.02, 0);
function scalp(net) {
  const D = net.flat().map((q) => { const v = V(...q.p).sub(MIDDLE), l = v.length(); return [v.divideScalar(l), l]; });
  return (d) => { let sum = 1e-9, l = 0; for (const [v, m] of D) { const c = v.dot(d); if (c > 0.93) { const w = (c - 0.93) ** 3; (sum += w), (l += w * m); } } return l / sum; };
}
/** Hair combed straight back from the forehead. thick: how high it lies, front: how much higher at the front. */
function* combed(out, { thick, front, wide, n }, reach, edge, r) {
  for (let i = 0, N = few(n); i < N; i++) {
    if (i % 25 === 24) yield;
    const b = lerp(-1.12, 1.12, (i * 0.618034) % 1), dir = (f) => V(Math.cos(f) * Math.cos(b), Math.sin(f) * Math.cos(b), Math.sin(b));
    let f0 = -0.2;
    while (f0 < 1.5) { const d = dir(f0); if (edge(d.clone().multiplyScalar(reach(d)).add(MIDDLE)) > -0.001) break; f0 += 0.04; }
    const u = (i / N) ** 1.35, first = u < 0.12, f = f0 + (first ? 0 : u * (3.0 - f0)), long = lerp(0.85, 1.25, r()), n1 = SMALL ? 6 : 10, pts = [], away = [], w = wide * lerp(0.75, 1.25, r()), T = thick * lerp(0.75, 1.08, r()) + front * sm(1.0, 0.2, f - f0) * sm(1.0, 0.5, Math.abs(b)), drift = (r() - 0.5) * 0.10;
    for (let k = 0; k <= n1; k++) {
      const q = k / n1, d = dir(f + long * q);
      d.z += drift * q, d.normalize();
      pts.push(d.clone().multiplyScalar(reach(d) + 0.0008 + T * sm(-0.02, 0.42, q) * (1 - 0.45 * sm(0.55, 1, q))).add(MIDDLE)), away.push(d);
    }
    if (pts.some((p) => p.y < 0.030 && Math.abs(p.z) > 0.064 && p.x > -0.128 && p.x < -0.044)) continue; // the ear is there
    lock(out, pts, away, (k) => w * (0.2 + 0.8 * sm(0, 0.35, k)) * (1 - 0.55 * k * k), { kind: HEAD, tone: r(), shade: (k) => 0.55 + 0.45 * sm(0, 0.3, k), seed: r() });
  }
}
/** Hair with a middle parting that has been to the hairdresser this morning, for the video. */
function* waves(out, { n, long }, reach, chest, r) {
  for (let i = 0, N = few(n); i < N; i++) {
    if (i % 20 === 19) yield;
    const s = i % 2 ? 1 : -1, a = ((i * 0.618034) % 1) ** 1.25, al = lerp(0.86, 3.05, a), layer = r(), n1 = SMALL ? 12 : 22, w = lerp(0.0065, 0.0105, r()), pts = [], away = [], end = -long + 0.05 * (r() - 0.5) - 0.05 * a, turn = al * 2.2 + r() * 0.7, out1 = lerp(0.004, 0.020, layer);
    const root = V(lerp(0.074, -0.05, a), lerp(0.060, 0.10, sm(0, 0.4, a)), s * 0.0035).normalize(), leave = V(Math.cos(al) * 0.95, -0.22, s * Math.sin(al)).normalize(), angle = Math.acos(root.dot(leave));
    for (let k = 0; k <= n1; k++) {
      const q = k / n1, up = Math.min(1, q / 0.42), d = root.clone().multiplyScalar(Math.sin((1 - up) * angle)).addScaledVector(leave, Math.sin(up * angle)).divideScalar(Math.sin(angle)), R = reach(d) + 0.0015 + (out1 + 0.008 + 0.013 * sm(0.45, 0, Math.abs(al - 1.45)) * sm(0.5, 0.85, up)) * sm(0, 0.35, up) + 0.004 * layer, p = d.clone().multiplyScalar(R).add(MIDDLE), o = d.clone();
      if (q > 0.42) {
        const t = (q - 0.42) / 0.58, wave = 0.0185 * sm(0, 0.35, t), y = lerp(p.y, end, t), ph = turn + t * 8.5;
        o.set(Math.cos(al), 0.05, s * Math.sin(al)).normalize();
        p.addScaledVector(o, (0.010 + wave * Math.sin(ph)) * sm(0, 0.2, t)), (p.z += s * wave * 0.5 * Math.cos(ph)), (p.y = y);
        if (al < 1.6) p.x = lerp(p.x, Math.max(p.x, chest(p.z, y) + 0.012 + 0.012 * layer), sm(-0.13, -0.18, y));
        o.applyAxisAngle(V(0, 1, 0), 0.7 * Math.cos(ph) * s);
      }
      pts.push(p), away.push(o);
    }
    lock(out, pts, away, (k) => w * (0.5 + 0.5 * sm(0, 0.2, k)) * (1 - 0.5 * sm(0.8, 1, k)), { kind: HEAD, tone: r(), shade: (k) => lerp(0.5, 1, layer) * (0.7 + 0.3 * sm(0, 0.2, k)), seed: r(), along: (k) => 1 - 0.8 * sm(0.5, 1, k) });
  }
}
/** A coat that no animal has died for. It says so on her page. */
function* fur(out, P, N, tris, thick, r, left, collar, open, above, arm) {
  const area = [], p = V(), n = V();
  let all = 0;
  for (const [a, b, c] of tris) {
    const at = [0, 1, 2].map((k) => (P[a * 3 + k] + P[b * 3 + k] + P[c * 3 + k]) / 3), A = V().fromArray(P, a * 3), k = V().fromArray(P, b * 3).sub(A).cross(V().fromArray(P, c * 3).sub(A)).length();
    area.push((all += k * (open(at) ? 0 : 1) * (0.35 + 0.65 * sm(-0.62, -0.35, at[1])) * (at[0] > -0.16 ? 1 : 0.2)));
  }
  const tuft = (long, wide, lift, fall = V(0, -1, 0).lerp(arm.down, lift)) => {
    const way = n.clone().addScaledVector(fall, 0.45 + 0.6 * r()).add(V((r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7)).normalize(), w = wide * lerp(0.8, 1.2, r()), away = n.clone().add(V(0, 0.35, 0)).normalize();
    lock(out, [0, 0.45, 1].map((k) => p.clone().addScaledVector(way, long * k).addScaledVector(n, 0.006 * Math.sin(k * 3)).add(V(0, -0.007 * k * k, 0))), [away], (k) => w * (1 + 0.25 * k), { kind: FUR, tone: r(), shade: (k) => 0.35 + 0.65 * k, seed: r(), along: 0, lift });
  };
  for (let i = 0, M = few(2100); i < M; i++) {
    if (i % 100 === 99) yield;
    const at = ((i + r()) / M) * all;
    let lo = 0, hi = area.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (area[m] < at) lo = m + 1; else hi = m; }
    const T = tris[lo], u = Math.sqrt(r()), v = r();
    p.set(0, 0, 0), n.set(0, 0, 0);
    T.forEach((q, k) => { const w = [1 - u, u * (1 - v), u * v][k]; p.addScaledVector(V().fromArray(P, q * 3), w), n.addScaledVector(V().fromArray(N, q * 3), w); });
    n.normalize(), p.addScaledVector(n, thick * 0.6);
    tuft(lerp(0.020, 0.034, r()), 0.0062, goes(left.get(T[0])));
  }
  yield;
  // the collar: a sausage of it round the neck, that comes forward to the opening
  const C = collar[0].length, ring = Array.from({ length: C }, (_, c) => { const q = collar.map((row) => row[c]).find((q) => above(q.p) < 0) || collar.at(-1)[c]; return [V(...q.p), V(...q.n).setY(0).normalize()]; });
  const place = (a, w) => { const c = a * C, k = Math.floor(c), [p0, o0] = ring[k % C], [p1, o1] = ring[(k + 1) % C], o = o0.clone().lerp(o1, c - k).normalize(), big = 0.021 * (0.6 + 0.4 * sm(0.05, 0.16, Math.min(a, 1 - a))), e = o.clone().multiplyScalar(Math.cos(w)).add(V(0, Math.sin(w), 0)); return [p0.clone().lerp(p1, c - k).addScaledVector(o, 0.018).add(V(0, 0.006, 0)).addScaledVector(e, big), e]; };
  out.grid(out.smooth(Array.from({ length: 41 }, (_, i) => Array.from({ length: 11 }, (_, k) => ({ p: place(lerp(0.055, 0.945, i / 40), (k / 10) * 6.2832)[0].toArray(), part: [CUFF, 0.8, 0, 0] })))), false, 0.1);
  for (let i = 0, M = few(620); i < M; i++) {
    const [at, e] = place(lerp(0.052, 0.948, r()), lerp(-1.4, 3.6, r()));
    p.copy(at).addScaledVector(e, -0.002), n.copy(e);
    tuft(lerp(0.018, 0.030, r()), 0.006, 0);
  }
  for (let i = 0, M = few(150); i < M; i++) { // and the cuff
    const w = r() * 6.2832, a = V(0, 1, 0).cross(REST).normalize(), b = REST.clone().cross(a);
    n.copy(a).multiplyScalar(Math.cos(w)).addScaledVector(b, Math.sin(w)), p.copy(arm.wrist).addScaledVector(REST, lerp(-0.090, -0.008, r())).addScaledVector(n, 0.038);
    tuft(0.026, 0.0062, 1, REST);
  }
}
/** What he leans on when there is no cab. */
function crook(out) {
  const wood = C(0x5a3417), pts = [[0.10, -1.05, -0.335], [0.02, -0.6, -0.345], [-0.055, -0.15, -0.352], [-0.083, 0.02, -0.352], [-0.090, 0.075, -0.350], [-0.084, 0.118, -0.334], [-0.070, 0.142, -0.306], [-0.054, 0.138, -0.274], [-0.044, 0.112, -0.254], [-0.044, 0.080, -0.250], [-0.050, 0.062, -0.256]], c = through(pts.map((p) => V(...p)));
  pipe(out, new THREE.Matrix4(), Array.from({ length: 46 }, (_, i) => c.getPoint(i < 8 ? i / 26 : lerp(8 / 26, 1, (i - 8) / 37)).toArray()), 0.0115, (i) => wood.clone().multiplyScalar(0.8 + 0.4 * Math.abs(Math.sin(i * 2.3))), 9, 0.42, PROP, 0);
}
/** Everything that grows on them, or looks as if. front: the points of the face. skull, collar: nets on them. edge: how far above the hairline. */
export function* grow(out, who, { P, N, front, cloth, thick, left, r, skull, collar, edge, open, above, arm }) {
  if (who.tash) { const skin = skinAt(P, front); yield* tash(out, skin, r); brows(out, skin, r); }
  yield;
  if (who.comb) yield* combed(out, who.comb, scalp(skull), edge, r);
  if (who.waves) { const on = [...new Set(cloth.flat())].filter((i) => P[i * 3] > -0.1), C = skinAt(P, on); yield* waves(out, who.waves, scalp(skull), (z, y) => C(z, y, 0.012).x + thick, r); }
  if (who.fur) yield* fur(out, P, N, cloth, thick, r, left, collar, open, above, arm);
  if (who.beside === 'crook') crook(out);
}
