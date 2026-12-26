// The bodies of everybody on the pavements: read from figure.js, which tools/people.py makes, together with what they carry.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { NEAR, FAR, RIDER } from './figure.js';
import { LEFT } from './throng.js';

// slot: 0 skin, 1 jacket, 2 trousers, 3 hair, 4 shoes, 5 umbrella, 6 its stick, 7 long hair, 8 skirt or the lower part of a coat, 9 rucksack, 11 shoulder bag, 12 eyes
// limb: 0 still, 1 left leg, 2 right leg, 3 left arm, 4 right arm, 5 umbrella
// woman, fat: how each point moves for a woman and for somebody heavier. In their fourth numbers: how far the point goes along with its limb, and how much sky it sees
function person(text) {
  const b = Uint8Array.from(atob(text), (c) => c.charCodeAt(0)), [n, m] = new Uint16Array(b.buffer, 0, 2), g = new THREE.BufferGeometry();
  let o = 4;
  const read = (Kind, count) => { const a = new Kind(b.buffer, o, count); o += a.byteLength; return a; }, scaled = (a, k) => Float32Array.from(a, (v) => v * k), set = (name, a, size) => g.setAttribute(name, new THREE.BufferAttribute(a, size));
  set('position', scaled(read(Int16Array, n * 3), 1 / 16000), 3);
  g.setIndex(Array.from(read(Uint16Array, m)));
  set('normal', scaled(read(Int8Array, n * 3), 1 / 127), 3);
  const shapes = [read(Int8Array, n * 3), read(Int8Array, n * 3)];
  set('slot', Float32Array.from(read(Uint8Array, n)), 1), set('limb', Float32Array.from(read(Uint8Array, n)), 1);
  for (const [i, name] of ['woman', 'fat'].entries()) { const w = read(Uint8Array, n), d = shapes[i]; set(name, Float32Array.from({ length: n * 4 }, (_, k) => (k % 4 < 3 ? d[(k >> 2) * 3 + (k % 4)] / 1000 : w[k >> 2] / 255)), 4); }
  return g;
}

/** Something that is not body: a part of it for the figure. */
function tag(g, slot, limb = 0) {
  const n = g.attributes.position.count, whole = () => new THREE.BufferAttribute(Float32Array.from({ length: n * 4 }, (_, k) => (k % 4 < 3 ? 0 : 1)), 4);
  g.setAttribute('slot', new THREE.BufferAttribute(new Float32Array(n).fill(slot), 1)), g.setAttribute('limb', new THREE.BufferAttribute(new Float32Array(n).fill(limb), 1));
  g.setAttribute('woman', whole()), g.setAttribute('fat', whole());
  g.deleteAttribute('uv');
  return g;
}
/** What some of them carry: a rucksack, a bag with its strap, and an umbrella in the right hand when it rains. fine: for those who are near. */
function things(fine) {
  const pack = new THREE.BoxGeometry(0.15, 0.42, 0.28, ...(fine ? [3, 4, 3] : [1, 1, 1])), P = pack.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { // a box with round corners, fuller at the bottom
    v.fromBufferAttribute(P, i);
    const k = Math.hypot(v.x / 0.075, v.y / 0.21, v.z / 0.14), r = fine ? 1.22 / Math.max(k, 1.22) : 0.92;
    P.setXYZ(i, v.x * r * (1 - v.y * 0.7) - 0.205, v.y * r + 1.2, v.z * r);
  }
  pack.computeVertexNormals();
  const out = [tag(pack, 9), tag(new THREE.BoxGeometry(0.2, 0.17, 0.07).translate(0.02, 0.9, -0.29), 11), tag(new THREE.SphereGeometry(0.62, fine ? 14 : 10, fine ? 4 : 3, 0, Math.PI * 2, 0, Math.PI * 0.34).translate(0.16, 1.45, 0.16), 5, 5)];
  if (fine) out.push(tag(new THREE.CylinderGeometry(0.006, 0.006, 0.62, 5).rotateX(0.32).translate(0, 1.19, -0.19), 11), tag(new THREE.CylinderGeometry(0.008, 0.008, 0.86, 6).translate(0.215, 1.63, 0.2), 6, 5));
  return out;
}
export const near = () => mergeGeometries([person(NEAR), ...things(true)]);
export const far = () => mergeGeometries([person(FAR), ...things(false)]);
/** One in a crowd, further away still: of the far figure, posed or not, only the corners that matter. */
export const plain = (g) => new THREE.BufferGeometry().copy(g).setIndex(Array.from(new Uint16Array(Uint8Array.from(atob(LEFT), (c) => c.charCodeAt(0)).buffer)));
/** Without head and hair: src/world/scooters.js gives them a helmet. */
export const rider = (lite) => person(lite ? FAR : RIDER);

const step = (a, b, v) => { const t = Math.min(Math.max((v - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
/** How far ahead of the middle of the feet the middle of somebody's head is, where a hat sits: further back for women and for whoever is heavier. build: the first number of their `kind`, see look() in people.js. */
export const skull = (build) => (build < 0.94 ? -0.004 - 0.015 * ((build - 0.86) / 0.05) ** 2 : 0.025 - 0.019 * ((build - 0.98) / 0.12) ** 2);
export const SEAT = 0.42; // how far a seated figure sinks below its standing height
/** Bends arms (and legs) of the standing figure. arms: per side [raise, elbow, towards the middle]; angles forward and up. sit: true, or how far up the thighs are. */
export function posed(src, arms, sit) {
  const up = sit === true ? Math.PI / 2 : sit;
  const g = src.clone(), { position: P, normal: N, limb, slot, woman, fat } = g.attributes;
  const turn = (i, a, px, py) => {
    const c = Math.cos(a), s = Math.sin(a);
    for (const [A, ox, oy] of [[P, px, py], [N, 0, 0], [woman, 0, 0], [fat, 0, 0]]) { const x = A.getX(i) - ox, y = A.getY(i) - oy; A.setXY(i, ox + c * x - s * y, oy + s * x + c * y); }
  };
  for (let i = 0; i < P.count; i++) {
    const l = limb.getX(i), y = P.getY(i), bond = woman.getW(i);
    if (l === 3 || l === 4) {
      const [raise, elbow, inward] = arms[l - 3], w = step(1.16, 1.06, y), far = step(1.3, 0.8, y);
      turn(i, elbow * w * bond, 0, 1.11), turn(i, raise * bond, -0.006, 1.38);
      P.setZ(i, P.getZ(i) * (1 - inward * far * bond));
    } else if (sit && (l === 1 || l === 2)) {
      turn(i, -up * step(0.54, 0.42, y), 0, 0.48), turn(i, up * bond, 0, 0.9);
      P.setZ(i, P.getZ(i) * (1 + 0.25 * bond));
      limb.setX(i, 0);
    } else if (slot.getX(i) === 8 && sit) P.setXYZ(i, 0, 1, 0);
  }
  return g;
}

/** Somebody riding. lean: of the back, from the hips. grip: from the shoulder to where the hand holds, [forward, down]. thigh, knee: how far up the one is and how far the other bends, wide: how far out the knees are. The feet stay level. */
export function riding(src, { lean, grip: [gx, gy], thigh, knee, wide, hands }) {
  const g = src.clone(), { position: P, normal: N, limb } = g.attributes, A = 0.27, B = 0.31; // shoulder to elbow, and from there to the palm
  const turn = (i, a, px, py) => { const c = Math.cos(a), s = Math.sin(a); for (const [A, ox, oy] of [[P, px, py], [N, 0, 0]]) { const x = A.getX(i) - ox, y = A.getY(i) - oy; A.setXY(i, ox + c * x - s * y, oy + s * x + c * y); } };
  const d = Math.min(Math.hypot(gx, gy), A + B - 0.004), raise = Math.atan2(gx, gy) - Math.acos((A * A + d * d - B * B) / (2 * A * d)) + lean, elbow = Math.PI - Math.acos((A * A + B * B - d * d) / (2 * A * B));
  for (let i = 0; i < P.count; i++) {
    const l = limb.getX(i), y = P.getY(i), z = P.getZ(i), bond = g.attributes.woman.getW(i), side = Math.sign(z);
    if (l === 1 || l === 2) {
      turn(i, (knee - thigh) * step(0.13, 0.07, y), 0, 0.08), turn(i, -knee * step(0.54, 0.42, y), 0, 0.48), turn(i, thigh * bond, 0, 0.9);
      P.setZ(i, z + side * wide * step(0.92, 0.5, y));
      continue;
    }
    if (l === 3 || l === 4) {
      const down = step(1.3, 0.85, y);
      turn(i, elbow * step(1.16, 1.06, y) * bond, 0, 1.11), turn(i, raise * bond, -0.006, 1.38);
      P.setZ(i, P.getZ(i) + side * (hands - 0.19) * down * bond);
    }
    turn(i, -lean * (l === 3 || l === 4 ? 1 : step(0.86, 1.02, y)), 0, 0.9);
  }
  return g;
}
