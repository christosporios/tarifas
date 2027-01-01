// The driver's hands: where their joints are when they are closed around the steering wheel rim, and what a man and a woman have on them. The flesh is in flesh.js, and fingers.js moves it.
// Grip space: origin in the rim, x away from the wheel's centre, y along the rim, z towards the driver.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { lerp, puff, skin, sm, stuff, V } from './kit.js';

export const FOREARM = V(0.02, -0.65, 0.76).normalize();
export const WRIST = V(0.043, -0.046, 0.085);

export const FINGERS = [
  [[0.036, 0.03, 0.03], [0.036, 0.033, -0.011], [0.015, 0.032, -0.0265], [-0.009, 0.031, -0.0245], 0.0097],
  [[0.0415, 0.011, 0.022], [0.0365, 0.013, -0.019], [0.013, 0.0125, -0.0295], [-0.012, 0.0115, -0.0245], 0.0101],
  [[0.0415, -0.008, 0.012], [0.0345, -0.007, -0.0215], [0.011, -0.0065, -0.0295], [-0.012, -0.0075, -0.0235], 0.0095],
  [[0.038, -0.0255, 0.002], [0.0305, -0.025, -0.0225], [0.011, -0.0245, -0.0275], [-0.007, -0.025, -0.024], 0.0082],
];
export const THUMB = [[0.026, -0.018, 0.066], [0.008, 0.012, 0.0475], [-0.003, 0.036, 0.0345], [-0.0065, 0.058, 0.0275]];

const of = (woman, m) => ((m.userData.woman = woman), m);

// ---------------------------------------------------------------- a woman's hand: the same flesh, a little slimmer, with long painted nails and rings
/** Every lacquer there is, for who paints them anew (nails.js): { m, woman, plain: of the hands of before, was: as it came }. */
export const coats = [];
export const coat = (m, woman, plain = false) => (coats.push({ m, woman, plain, was: { as: { map: m.map, roughness: m.roughness, metalness: m.metalness }, color: m.color.clone() } }), m);
/** A man has none until he has been to a nail salon. apart: for hands that nobody else paints (ui/salon-stage.js). */
export const polish = (woman = true, apart = false) => { const m = of(woman, stuff({ color: 0xb40d2a, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 })); if (!apart) coat(m, woman), (m.userData.none = !woman); return m; };
const GOLD = 0, SILVER = 1, RUBY = 2, EMERALD = 3;
const TINTS = new THREE.DataTexture(new Uint8Array([[242, 153, 56], [209, 212, 219], [191, 3, 15], [3, 128, 51]].flatMap((c) => [...c, 255])), 4, 1);
TINTS.needsUpdate = true;
/** One for all of them, coloured by a picture and not by their corners: that would take another shader. */
export const jewels = () => of(true, stuff({ map: TINTS, metalness: 0.9, roughness: 0.2 }));
/** Whether a part of a hand belongs to this driver. Flesh is on both. By material, because pack.js makes new meshes. */
export const wears = (m, woman) => !m.material.userData.none && (m.material.userData.woman ?? woman) === woman;

const ROUND = 44; // places round the edge of a nail
export const SLIM = 0.0015; // metres off every side of a finger
const LEAN = { shaft: 0.0015, tip: 0.0013, knuckle: 0.0007 }; // the same for a man, whose fingers keep their knuckles: as they came all of a finger was as thick as its knuckles
/** How much comes off a man at a place that follows these bones so much (fingers.js): nothing of his palm, and less where two bones of a finger meet. */
export function lean(bones, much) {
  const of = new Float32Array(17);
  for (let k = 0; k < bones.length; k++) of[bones[k]] += much[k];
  let d = 0;
  for (let k = 2; k < 17; k++) {
    if (k === 14) continue; // the ball of the thumb is palm
    const last = k === 16 || (k < 14 && k % 3 === 1);
    d += of[k] * (last ? LEAN.tip : LEAN.shaft);
    if (!last) d -= 4 * of[k] * of[k + 1] * (LEAN.shaft - LEAN.knuckle);
  }
  return d;
}
/** Makes the flesh a woman's or a man's, as often as one likes. */
export function shape(g, woman) {
  const p = g.attributes.position, n = g.attributes.normal, open = !!g.attributes.skinIndex;
  if (g.userData.woman === woman) return;
  g.userData.woman = woman;
  const full = (g.userData.full ??= p.array.slice()), { thin } = g.userData;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = full.subarray(i * 3, i * 3 + 3), arm = sm(-0.02, 0.03, (y - WRIST.y) * FOREARM.y + (z - WRIST.z) * FOREARM.z);
    const d = (woman ? lerp(SLIM, 0.003, arm) : thin[i]) * (open ? 1 : sm(0.0172, 0.0195, Math.hypot(x, z))); // what lies on the rim stays there
    p.setXYZ(i, x - n.getX(i) * d, y - n.getY(i) * d, z - n.getZ(i) * d);
  }
  p.needsUpdate = true;
}
// The outlines of the nails, as they were traced off the pictures of the skin, hers and his apart, for no two nails are alike: millimetres to the right and towards the tip from the place that the model names (fingers.js), from the left side round the root to the right. First finger to little finger, then the thumb. ends: how far the finger goes, where hers grow on into an almond.
const PLATES = [
  [
    { ends: 6.1, edge: [[-4.9, 4], [-5.1, 0.5], [-5.3, -2.8], [-4.9, -5.6], [-3.1, -7.8], [-0.2, -8.7], [2.5, -8], [4.2, -6], [4.8, -3], [4.8, 0.5], [4.8, 4], [4.6, 7], [4.2, 9.1], [3.3, 11.1], [2.1, 12.7], [-0.1, 13.9], [-2.2, 12.7], [-3.4, 11.1], [-4.3, 9.1], [-4.7, 7]] },
    { ends: 6.3, edge: [[-5.1, 4], [-5.2, 0], [-5.2, -3], [-4.6, -5.2], [-2.7, -6.5], [0, -6.9], [2.7, -6.5], [4.6, -5.2], [5.3, -3], [5.3, 0], [5.2, 4], [5, 7], [4.5, 9.2], [3.6, 11.2], [2.4, 12.8], [0.1, 14], [-2.3, 12.8], [-3.5, 11.2], [-4.4, 9.2], [-4.9, 7]] },
    { ends: 5.5, edge: [[-5.1, 3.5], [-5.3, 0], [-5.3, -2], [-4.6, -4.5], [-2.7, -6], [-0.3, -6.4], [2.2, -6], [4.1, -4.5], [4.8, -2], [4.8, 0], [4.6, 3.5], [4.4, 6.5], [4, 8.6], [3.1, 10.6], [1.9, 12.2], [-0.2, 13.4], [-2.4, 12.2], [-3.6, 10.6], [-4.5, 8.6], [-4.9, 6.5]] },
    { ends: 3.8, edge: [[-3.6, 2], [-3.7, -1], [-3.6, -3], [-3, -5.2], [-1.8, -6.6], [-0.1, -7.1], [1.6, -6.6], [2.8, -5.2], [3.5, -3], [3.6, -1], [3.5, 2], [3.4, 4.8], [3, 6.8], [2.4, 8.7], [1.5, 10.2], [-0.1, 11.3], [-1.6, 10.2], [-2.5, 8.7], [-3.1, 6.8], [-3.5, 4.8]] },
    { ends: 5.2, edge: [[-7.1, 2.4], [-7.4, -0.4], [-7, -3], [-5.2, -4.9], [-2, -5.6], [1.7, -4.9], [4.4, -3.1], [5.8, -0.6], [6.1, 2.4], [5.9, 5.6], [5.2, 8], [4.1, 10.2], [2.5, 11.9], [-0.5, 13.2], [-3.5, 11.9], [-5.1, 10.2], [-6.2, 8], [-6.9, 5.6]] },
  ],
  [
    { edge: [[-5.3, 3.1], [-5.6, 0.1], [-5.7, -3.5], [-4.8, -6.4], [-2.7, -8.3], [-0.1, -8.8], [2.5, -8.2], [4.5, -6.5], [5.3, -3.5], [5.3, 0], [4.8, 2.9], [3.8, 5], [2, 5.8], [-0.2, 6.1], [-2.4, 5.8], [-4.4, 5.2]] },
    { edge: [[-5, 2.8], [-5.3, 0], [-5.3, -3.3], [-4.8, -5.7], [-3, -7], [0, -7.4], [2.8, -7], [5.1, -5.8], [5.9, -3.3], [5.9, 0.2], [5.4, 3], [4.4, 4.7], [2.4, 5.8], [0, 6.1], [-2.3, 5.7], [-4.1, 4.6]] },
    { edge: [[-4.7, 2.8], [-5.1, 0.1], [-5.1, -2.7], [-4.4, -5.1], [-2.2, -6.4], [0.3, -6.9], [2.9, -6.6], [4.6, -5], [5.3, -2.7], [5.4, 0], [4.9, 2.6], [4, 4.4], [2.1, 5.5], [-0.1, 5.7], [-2.3, 5.5], [-3.8, 4.5]] },
    { edge: [[-3.4, 2.1], [-3.8, -0.2], [-3.6, -2.8], [-2.6, -4.7], [-1.2, -5.7], [0.3, -5.9], [1.7, -5.5], [3.1, -4.4], [4, -2.5], [4.2, -0.1], [3.6, 1.7], [2.7, 2.8], [1.4, 3.5], [0.1, 3.7], [-1.3, 3.5], [-2.4, 3.1]] },
    { edge: [[-8.2, 0.5], [-8.2, -1.4], [-7.8, -3.5], [-6.4, -5.1], [-3.8, -6], [-0.3, -5.9], [2.7, -5.2], [5.1, -3.5], [6.4, -0.5], [6.6, 2.7], [5.7, 4.9], [3.7, 5.7], [0.8, 5.8], [-2.2, 5], [-4.9, 3.5], [-7.1, 2.1]] },
  ],
];
export const LEANS = -20; // degrees that the nail of the thumb looks more to the left than the model says: all of it was traced from there
/** What grows on finger i: its outline, closed and smooth, round its middle; at: where that middle is, w, l: half as wide and as long as what lies on the finger, and high: how long all of it is for its width. */
export const plate = (() => {
  const made = new Map();
  return (woman, i) => {
    const key = i + (woman ? 0 : 5);
    if (!made.has(key)) {
      const { edge, ends } = PLATES[woman ? 0 : 1][i], line = new THREE.CatmullRomCurve3(edge.map(([x, y]) => V(x / 1000, y / 1000, 0)), true).getSpacedPoints(ROUND), [xs, ys] = ['x', 'y'].map((k) => line.map((p) => p[k]));
      const [left, right, root, top] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], end = ends / 1000 || top, at = [(left + right) / 2, (root + end) / 2];
      made.set(key, { at, w: (right - left) / 2, l: (end - root) / 2, top: top - at[1], high: (top - root) / (right - left), line: line.map((p) => [p.x - at[0], p.y - at[1]]).reverse() });
    }
    return made.get(key);
  };
})();
const RINGS_UP = [0.001, 0.3, 0.55, 0.75, 0.88, 0.96, 1]; // from the middle of a nail to its edge
/** One painted nail, closed: x across, y towards the tip, z off the finger. over(x, y): how high it lies there. flip: for the other hand, where everything is the other way round. Its place in the picture of all five is the i-th from the left. */
export function nail(woman, i, flip, over) {
  const { line, w, l, top } = plate(woman, i), thick = woman ? 0.0007 : 0.0004, mid = [0, (top - l) / 2];
  const ring = (s, z) => line.map(([x, y]) => { const a = x * s, b = mid[1] + (y - mid[1]) * s; return [a, b, over(a, b) + z]; });
  const g = skin([...RINGS_UP.map((s) => ring(s, 0.00036 * (1 - s ** 6) - 0.0001)), ring(0.985, -thick), ring(0.5, -thick), ring(0.001, -thick)]), { position: p, uv, normal } = g.attributes, each = ROUND + 1, edge = RINGS_UP.length - 1;
  for (let r = edge; r < edge + 2; r++) for (let k = 0; k < each; k++) { const from = (edge - 1) * each + k; normal.setXYZ(r * each + k, normal.getX(from), normal.getY(from), normal.getZ(from)); } // its edge shines like the rest of it: as a side of its own it was a black hair around every nail
  for (let k = 0; k < p.count; k++) { const x = Math.min(0.985, Math.max(0.015, (p.getX(k) / w + 1) / 2)); uv.setXY(k, (i + (flip ? 1 - x : x)) / 5, (p.getY(k) + l) / (top + l)); }
  return g;
}
/** Which finger, metal, thickness and stone; for the left hand and the right. On the wheel one sees those of the first finger and of the thumb, 4; the others when a hand lets go. */
const RINGS = [[[0, GOLD, 0.0014, RUBY], [2, GOLD, 0.0012], [4, SILVER, 0.0013]], [[0, GOLD, 0.0014, EMERALD], [2, GOLD, 0.0012], [4, SILVER, 0.0013]]];
/** The rings of a hand. places: for each finger the middle of the bone that wears one, along it, the back of it, and how wide and how high it is there. tie(g, i): what else is to be done with one. */
export function rings(k, places, tie = (g) => g) {
  const paint = (g, tint) => (g.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => [(tint + 0.5) / 4, 0.5]).flat(), 2)), g);
  return mergeGeometries(RINGS[k].flatMap(([i, metal, thick, stone]) => {
    const { at, along, up, wide, high } = places[i], [w, r] = [wide, high].map((v) => v - SLIM + thick * 0.1), y = V(...along), z = V(...up);
    const parts = [paint(new THREE.TorusGeometry(r, thick, 10, 40).rotateX(Math.PI / 2).scale(w / r, 1, 1), metal)];
    if (stone) parts.push(paint(puff(0.0036, 0.0044, 0.0013, 0.8, 0.8, 20, 10).translate(0, 0, r + thick * 0.8), metal), paint(puff(0.0029, 0.0037, 0.0021, 0.45, 0.6, 16, 8).translate(0, 0, r + thick * 0.8 + 0.0012), stone));
    const m = new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z).setPosition(...at);
    return parts.map((g) => tie(g.applyMatrix4(m), i));
  }));
}
/** The same thing on the other hand. */
export function mirrored(g) {
  const flip = g.clone(), ix = flip.index.array;
  flip.userData = { ...g.userData }; // clone() hands over the same object, and shape() keeps the size of each hand there
  for (const k of ['position', 'normal']) {
    const a = flip.attributes[k];
    for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i));
  }
  for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  return flip;
}
/** Dresses a hand that holds the wheel. */
export function dress(group, woman) {
  group.userData.woman = woman;
  for (const m of group.children) {
    if (!group.userData.skin.includes(m.material)) continue;
    m.visible = wears(m, woman);
    if (m.material === group.userData.skin[0]) shape(m.geometry, woman);
  }
}
