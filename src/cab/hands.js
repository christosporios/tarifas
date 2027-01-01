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

export const SLIM = 0.0015; // metres off every side of a finger
/** Makes the flesh a woman's or a man's, as often as one likes. */
export function shape(g, woman) {
  const p = g.attributes.position, n = g.attributes.normal, open = !!g.attributes.skinIndex;
  if (!!g.userData.woman === woman) return;
  g.userData.woman = woman;
  const full = (g.userData.full ??= p.array.slice());
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = full.subarray(i * 3, i * 3 + 3), arm = sm(-0.02, 0.03, (y - WRIST.y) * FOREARM.y + (z - WRIST.z) * FOREARM.z);
    const d = woman ? lerp(SLIM, 0.003, arm) * (open ? 1 : sm(0.0172, 0.0195, Math.hypot(x, z))) : 0; // what lies on the rim stays there
    p.setXYZ(i, x - n.getX(i) * d, y - n.getY(i) * d, z - n.getZ(i) * d);
  }
  p.needsUpdate = true;
}
/** A long almond nail in the place of a short one: x across, y towards the tip, z off the finger. w, l: half of what grows on the finger. over(x, y): how high it lies there, where a finger is known (fingers.js). */
export function talon(w, l, free = 0.0105, over = null) {
  const R = w * 1.35, from = l * (over ? 0.75 : 0.3), ends = l + free;
  return skin(Array.from({ length: 25 }, (_, i) => {
    const y = lerp(-l, ends, 0.5 - 0.5 * Math.cos((Math.PI * i) / 24)), root = Math.min(1, (y + l) / (w * (over ? 0.75 : 0.9))), q = Math.max(0, (y - from) / (ends - from)), sunk = over ? 1 - sm(l * 0.4, l * 1.1, y) : 0;
    const half = Math.max(w * Math.sqrt(1 - (1 - root) ** 2) * (over ? Math.sqrt(1 - q ** 2.4) : (1 - q ** 2.3) ** 0.75), 1e-5);
    const at = (x, z) => over ? [x, y, over(x, y) + z * (1 + sunk) + 0.00022 * (1 - (x / half) ** 4) * root] : [x, y, Math.sqrt(R * R - x * x) - R + 0.0012 - q * q * 0.0013 + z];
    const top = Array.from({ length: 11 }, (_, k) => half * (k / 5 - 1)); // from left to right, and back underneath
    return [...top.map((x) => at(x, 0)), ...top.toReversed().map((x) => at(x, -0.0007)), at(-half, 0)];
  }));
}
const NAIL = [0.005, 0.0059], FREE = [0.0085, 0.0012]; // the usual one, half as wide and long, and how far a long and a short one come over the finger
/** How high a picture for one is, if it is as wide as 1 (nails.js). */
export const [LONG_NAIL, SHORT_NAIL] = FREE.map((f) => (NAIL[1] * 2 + f) / (NAIL[0] * 2));
/** One with its place in the picture of all five: the i-th from the left. flip: for the other hand, where everything is the other way round. */
export function nail(w, l, woman, i, flip, over) {
  const free = FREE[woman ? 0 : 1], g = talon(w, l, free, over), { position: p, uv } = g.attributes;
  for (let k = 0; k < p.count; k++) { const x = Math.min(0.985, Math.max(0.015, (p.getX(k) / w + 1) / 2)); uv.setXY(k, (i + (flip ? 1 - x : x)) / 5, (p.getY(k) + l) / (2 * l + free)); }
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
