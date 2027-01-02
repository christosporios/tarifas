// The driver's hands, blended from bones and flesh, closed around the steering wheel rim.
// Grip space: origin in the rim, x away from the wheel's centre, y along the rim, z towards the driver.
import { coat } from '../hands.js';
import * as THREE from 'three';
import { SMALL } from '../../level.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { carve, lerp, puff, skin, sm, stuff, V } from '../kit.js';

export const FOREARM = V(0.02, -0.65, 0.76).normalize();
export const WRIST = V(0.043, -0.046, 0.085);

export const FINGERS = [
  [[0.036, 0.03, 0.03], [0.036, 0.033, -0.011], [0.015, 0.032, -0.0265], [-0.009, 0.031, -0.0245], 0.0097],
  [[0.0415, 0.011, 0.022], [0.0365, 0.013, -0.019], [0.013, 0.0125, -0.0295], [-0.012, 0.0115, -0.0245], 0.0101],
  [[0.0415, -0.008, 0.012], [0.0345, -0.007, -0.0215], [0.011, -0.0065, -0.0295], [-0.012, -0.0075, -0.0235], 0.0095],
  [[0.038, -0.0255, 0.002], [0.0305, -0.025, -0.0225], [0.011, -0.0245, -0.0275], [-0.007, -0.025, -0.024], 0.0082],
];
export const THUMB = [[0.026, -0.018, 0.066], [0.008, 0.012, 0.0475], [-0.003, 0.036, 0.0345], [-0.0065, 0.058, 0.0275]];
export const ACROSS = V(0, 0.76, 0.65);

const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
function bone(x, y, z, a, b, ra, rb) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = Math.min(Math.max((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0), 1);
  const dx = px - bx * t, dy = py - by * t, dz = pz - bz * t;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * t); // hypot is several times slower, and this runs a million times
}
// fixed ends of the palm bones and of the two forearm bones
const PALM = FINGERS.map((_, i) => {
  const o = 0.017 - i * 0.0113;
  return [WRIST.x + (i === 1 || i === 2 ? 0.003 : 0), WRIST.y + ACROSS.y * o, WRIST.z + ACROSS.z * o];
});
const HEEL = [[0.031, -0.028, 0.06], [0.029, -0.004, 0.026]];
const ARM = [-1, 1].map((s) => [0, 0.082].map((l) => [WRIST.x + FOREARM.x * l, WRIST.y + FOREARM.y * l + ACROSS.y * s * 0.011, WRIST.z + FOREARM.z * l + ACROSS.z * s * 0.011]));

/** How far a place is from the hand's surface. fingers: where their joints are; closed around the rim if left out. */
export function hand(x, y, z, fingers = FINGERS) {
  let f = 1;
  for (const [a, b, c, d, r] of fingers) {
    let q = bone(x, y, z, a, b, r * 1.12, r * 1.0);
    q = smin(q, bone(x, y, z, b, c, r * 1.03, r * 0.9), 0.004);
    q = smin(q, bone(x, y, z, c, d, r * 0.93, r * 0.76), 0.003);
    f = smin(f, q, 0.0022);
  }
  let p = 1;
  for (let i = 0; i < 4; i++) p = smin(p, bone(x, y, z, PALM[i], FINGERS[i][0], 0.0155, 0.0112), 0.014);
  // flesh of the palm and the ball of the thumb
  p = smin(p, bone(x, y, z, HEEL[0], HEEL[1], 0.0135, 0.0115), 0.016);
  p = smin(p, bone(x, y, z, THUMB[0], THUMB[1], 0.0165, 0.0135), 0.018);
  let t = bone(x, y, z, THUMB[1], THUMB[2], 0.0122, 0.0108);
  t = smin(t, bone(x, y, z, THUMB[2], THUMB[3], 0.0112, 0.0086), 0.004);
  p = smin(p, t, 0.012);
  // wrist and the start of the forearm, wider than deep
  for (const [a, b] of ARM) p = smin(p, bone(x, y, z, a, b, 0.0178, 0.0225), 0.014);
  let d = smin(p, f, 0.0085);
  // knuckles
  for (let i = 0; i < 4; i++) {
    const m = FINGERS[i][0], kx = x - m[0] - 0.0035, ky = y - m[1], kz = z - m[2] + 0.001;
    d = smin(d, Math.sqrt(kx * kx + ky * ky + kz * kz) - 0.0098, 0.008);
  }
  if (fingers !== FINGERS) return d;
  // press flat against the rim
  const rim = 0.0168 - Math.sqrt(x * x + z * z);
  return Math.max(d, rim);
}

export function tone(x, y, z, fingers = FINGERS) {
  let red = 0;
  const near = (p, r) => Math.max(0, 1 - Math.sqrt((x - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2) / r);
  for (const [a, b, c, d] of fingers) red = Math.max(red, near(a, 0.017) * 0.9, near(b, 0.013), near(c, 0.011), near(d, 0.013));
  red = Math.max(red, near(THUMB[2], 0.014), near(THUMB[3], 0.014) * 0.9, near(THUMB[1], 0.018) * 0.7);
  const vein = 0.5 + 0.5 * Math.sin(x * 420 + Math.sin(y * 160 + z * 90) * 1.7);
  const back = Math.max(0, Math.min(1, (x - 0.03) * 40)) * vein * 0.05;
  const k = 1 - back;
  return [0.56 * k * (1 + red * 0.1), 0.315 * k * (1 - red * 0.17), 0.215 * k * (1 - red * 0.17)];
}

export const flesh = (textured) => textured(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.52, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0.75, 0.25, 0.16) }), { size: 0.016, amount: 0.13, smudge: 0.12 });
const of = (woman, m) => ((m.userData.woman = woman), m);
export const nails = () => coat(of(false, stuff({ color: 0xb87f68, roughness: 0.3, clearcoat: 0.5 })), false, true);

// ---------------------------------------------------------------- a woman's hand: the same flesh, a little slimmer, with long painted nails and rings
export const polish = () => coat(of(true, stuff({ color: 0xb40d2a, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 })), true, true);
const GOLD = 0, SILVER = 1, RUBY = 2, EMERALD = 3;
const TINTS = new THREE.DataTexture(new Uint8Array([[242, 153, 56], [209, 212, 219], [191, 3, 15], [3, 128, 51]].flatMap((c) => [...c, 255])), 4, 1);
TINTS.needsUpdate = true;
/** One for all of them, coloured by a picture and not by their corners: that would take another shader. */
export const jewels = () => of(true, stuff({ map: TINTS, metalness: 0.9, roughness: 0.2 }));
/** Whether a part of a hand belongs to this driver. Flesh is on both. By material, because pack.js makes new meshes. */
export const wears = (m, woman) => (m.material.userData.woman ?? woman) === woman;

const SLIM = 0.001; // metres off every side of a finger
/** Makes the flesh a woman's or a man's, as often as one likes. */
export function shape(g, woman) {
  const p = g.attributes.position, n = g.attributes.normal, open = !!g.attributes.skinIndex;
  if (!!g.userData.woman === woman) return;
  g.userData.woman = woman;
  const full = (g.userData.full ??= p.array.slice());
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = full.subarray(i * 3, i * 3 + 3), arm = sm(-0.02, 0.03, (y - WRIST.y) * FOREARM.y + (z - WRIST.z) * FOREARM.z);
    const d = woman ? lerp(SLIM, 0.0018, arm) * (open ? 1 : sm(0.0172, 0.0195, Math.hypot(x, z))) : 0; // what lies on the rim stays there
    p.setXYZ(i, x - n.getX(i) * d, y - n.getY(i) * d, z - n.getZ(i) * d);
  }
  p.needsUpdate = true;
}
/** A long almond nail in the place of a short one: x across, y towards the tip, z off the finger. w, l: half of what grows on the finger. */
export function talon(w, l, free = 0.0105) {
  const R = w * 1.35, from = l * 0.3, ends = l + free;
  return skin(Array.from({ length: 25 }, (_, i) => {
    const y = lerp(-l, ends, 0.5 - 0.5 * Math.cos((Math.PI * i) / 24)), root = Math.min(1, (y + l) / (w * 0.9)), q = Math.max(0, (y - from) / (ends - from));
    const half = Math.max(w * Math.sqrt(1 - (1 - root) ** 2) * (1 - q ** 2.3) ** 0.75, 1e-5), at = (x, z) => [x, y, Math.sqrt(R * R - x * x) - R + 0.0012 - q * q * 0.0013 + z];
    const top = Array.from({ length: 11 }, (_, k) => half * (k / 5 - 1)); // from left to right, and back underneath
    return [...top.map((x) => at(x, 0)), ...top.toReversed().map((x) => at(x, -0.0007)), at(-half, 0)];
  }));
}
/** Which finger, metal, thickness and stone; for the left hand and the right. On the wheel one sees those of the first finger and of the thumb, 4; the others when a hand lets go. */
const RINGS = [[[0, GOLD, 0.0014, RUBY], [2, GOLD, 0.0012], [4, SILVER, 0.0013]], [[0, GOLD, 0.0014, EMERALD], [2, GOLD, 0.0012], [4, SILVER, 0.0013]]];
/** The rings of a hand. place(i): the bone of a finger that wears one, as { a, b, up }. tie(g, i): what else is to be done with one. */
export function rings(k, place, tie = (g) => g) {
  const paint = (g, tint) => (g.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => [(tint + 0.5) / 4, 0.5]).flat(), 2)), g);
  return mergeGeometries(RINGS[k].flatMap(([i, metal, thick, stone]) => {
    const { a, b, up } = place(i), r = (FINGERS[i]?.[4] * 1.07 || 0.0121) - SLIM + thick * 0.4, y = b.clone().sub(a).normalize(), z = up.clone().addScaledVector(y, -up.dot(y)).normalize();
    const parts = [paint(new THREE.TorusGeometry(r, thick, 10, 40).rotateX(Math.PI / 2), metal)];
    if (stone) parts.push(paint(puff(0.0036, 0.0044, 0.0013, 0.8, 0.8, 20, 10).translate(0, 0, r + thick * 0.8), metal), paint(puff(0.0029, 0.0037, 0.0021, 0.45, 0.6, 16, 8).translate(0, 0, r + thick * 0.8 + 0.0012), stone));
    const m = new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z).setPosition(a.clone().lerp(b, 0.5));
    return parts.map((g) => tie(g.applyMatrix4(m), i));
  }));
}
/** The same thing on the other hand. */
function mirrored(g) {
  const flip = g.clone(), ix = flip.index.array;
  flip.userData = { ...g.userData }; // clone() hands over the same object, and shape() keeps the size of each hand there
  for (const k of ['position', 'normal']) {
    const a = flip.attributes[k];
    for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i));
  }
  for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  return flip;
}
/** Off the rim, for a bone of a finger that is closed around it. */
const offRim = (a, b) => V((a.x + b.x) / 2, 0, (a.z + b.z) / 2);
/** Dresses a hand that holds the wheel. */
export function dress(group, woman) {
  group.userData.woman = woman;
  for (const m of group.children) {
    if (!group.userData.skin.includes(m.material)) continue;
    m.visible = wears(m, woman);
    if (m.material === group.userData.skin[0]) shape(m.geometry, woman);
  }
}

export function* buildHands(textured) {
  const geo = yield* carve(hand, [-0.03, -0.128, -0.045], [0.08, 0.075, 0.178], SMALL ? 0.0036 : 0.0023, tone); // a third of the triangles on a phone, and a quarter of the time to make them
  const flip = mirrored(geo), mat = flesh(textured), nail = nails(), red = polish(), gold = jewels();
  const long = mergeGeometries([...FINGERS.map((f) => {
    const [c, d] = [V(...f[2]), V(...f[3])], y = d.clone().sub(c).normalize(), out = offRim(c, d), z = out.addScaledVector(y, -out.dot(y)).normalize(), k = f[4] / 0.0101;
    return talon(0.0052 * k, 0.0064 * k).applyMatrix4(new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z).setPosition(c.lerp(d, 0.93).addScaledVector(z, f[4] * 0.7 - SLIM / 2)));
  }), talon(0.0054, 0.0073).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.32, -0.12, 0.12)).setPosition(-0.0045, 0.0575, 0.0352 - SLIM / 2))]);
  long.userData.whole = true; // too thin to do with fewer triangles
  return [-1, 1].map((s) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(s > 0 ? geo : flip, mat);
    m.castShadow = m.receiveShadow = true;
    // thumbnail, lying on the side that faces the driver
    const n = new THREE.Mesh(puff(0.0056, 0.0075, 0.0014, 0.75, 0.75, 20, 10), nail);
    n.position.set(s * -0.0045, 0.0575, 0.0352);
    n.rotation.set(-0.32, s * -0.12, s * 0.12);
    const ring = rings(s > 0 ? 1 : 0, (i) => { const [a, b] = (FINGERS[i] ?? THUMB.slice(1)).slice(0, 2).map((p) => V(...p)); return { a, b, up: offRim(a, b) }; });
    ring.userData.whole = true;
    g.add(m, n, new THREE.Mesh(s > 0 ? long : mirrored(long), red), new THREE.Mesh(s > 0 ? ring : mirrored(ring), gold));
    Object.assign(g.userData, { skin: [mat, nail, red, gold] });
    return g;
  });
}
