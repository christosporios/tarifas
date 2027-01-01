// The driver's hands with bones in them (flesh.js): still around the wheel, and moving as soon as one lets go of it.
// Everything here is in the grip space of the left hand (see hands.js), so x points towards the wheel's centre.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Skin } from './flesh.js';
import { dress, FINGERS, FOREARM, jewels, mirrored, nail, polish, rings, shape, SLIM, THUMB, wears, WRIST } from './hands.js';
import { V } from './kit.js';

const left = ([x, y, z]) => V(-x, y, z), quat = () => new THREE.Quaternion();
export const ALONG = V(0, 0.65, -0.76).normalize();
const PALM = V(1, 0, 0), ACROSS = V().crossVectors(PALM, ALONG);
export const HINGE = ACROSS.clone().negate(); // what all fingers bend about
export const PIVOT = left(WRIST.toArray()), ELBOW = left(FOREARM.toArray());
const turn = (axis, deg) => quat().setFromAxisAngle(axis, (deg * Math.PI) / 180);

const BASE = FINGERS.map((f) => left(f[0]));
const LONG = FINGERS.map((f) => [0, 1, 2].map((k) => left(f[k]).distanceTo(left(f[k + 1]))));
const THUMBS = THUMB.map(left);

// ---------------------------------------------------------------- poses
// fingers from first to little: sideways, then how far each joint is bent, in degrees
// thumb: its root turned about x, y and z, then the two joints bent and swung, or each of them turned about x, y and z
/** The bends of the hand that holds the wheel, read off its joints. */
const GRIP = FINGERS.map((f) => {
  const [a, b, c, d] = f.slice(0, 4).map(left), deg = 180 / Math.PI, u = b.clone().sub(a).normalize(), out = [Math.atan2(u.dot(ACROSS), u.dot(ALONG)) * deg, Math.asin(u.dot(PALM)) * deg];
  const q = turn(PALM, out[0]).multiply(turn(HINGE, out[1]));
  for (const v of [c.clone().sub(b), d.clone().sub(c)]) {
    v.applyQuaternion(q.clone().invert());
    out.push(Math.atan2(v.dot(PALM), v.dot(ALONG)) * deg);
    q.multiply(turn(HINGE, out.at(-1)));
  }
  return out;
});
export const POSES = {
  grip: [...GRIP, [0, 0, 0, 0, 0, 0, 0]],
  open: [[-7, 12, 14, 8], [-14, 14, 15, 8], [-21, 16, 16, 8], [-29, 16, 16, 8], [0, 0, 0, 0, 0, 0, 0]],
  smoke: [[1, 20, 22, 10], [-3, 24, 24, 12], [-8, 44, 50, 24], [-14, 52, 54, 26], [6, 0, 4, 14, 0, 16, 0]],
  cigar: [[7, 20, 24, 12], [-6, 22, 24, 12], [-13, 42, 50, 24], [-19, 50, 54, 26], [6, 0, 4, 14, 0, 16, 0]], // the same for something twice as thick
  cocked: [[1, 34, 46, 22], [-3, 30, 34, 16], [-8, 44, 50, 24], [-14, 52, 54, 26], [10, 0, 0, 20, 0, 26, 0]],
  flicked: [[1, 2, 4, 2], [-3, 14, 14, 8], [-8, 40, 46, 24], [-14, 48, 52, 26], [2, 0, 0, 4, 0, 6, 0]],
  cross: [[-6, 46, 42, 20], [2, 46, 41, 13], [-10, 72, 74, 40], [-16, 74, 74, 40], [-9, 0, -11, 7, -10, 3, -4]], // the tips of the thumb and the first two meet
  cup: [[2, 15, 45, 28], [0, 22, 25, 34], [-3, 25, 8, 36], [-6, 20, 8, 22], [-14, -24, -32, 57, -6, -12, 4]], // around something as thick as a glass
  dial: [[-9, 58, 44, 23], [8, 51, 48, 9], [-10, 60, 62, 34], [-16, 64, 64, 36], [-8, 3, -1, -5, -11, 7, -3]], // around a knob of the radio
  palm: [[14, -8, 5, 3], [2, -9, 4, 2], [-12, -8, 4, 2], [-28, -6, 5, 3], [62.4, 1.7, -17.5, -4.6, 8.8, 3.5, -14.3, -1.8, -25]], // all five as far from each other as they go
  burst: [[18, -15, 1, 1], [3, -17, 1, 1], [-14, -16, 1, 1], [-33, -13, 1, 1], [66, 1.7, -22, -8, 8.8, 3.5, -20, -1.8, -25]], // and at the end of a thrust a little further
  table: [[5, 12, 10, 4], [0, 14, 12, 4], [-6, 15, 12, 5], [-14, 14, 12, 5], [20, 1, -5, 0, 4, 4, -2, 6, -6]], // lying on one, as in the nail salon
  idle: [[7, 14, 9, 3], [1, 16, 12, 5], [-5, 17, 14, 5], [-16, 17, 13, 6], [25, 1, -6, 0, 4, 4, -2, 4, -8]], // and the other hand, which never lies the same way
  slack: [[9, 6, 14, 9], [1, 7, 15, 9], [-9, 9, 15, 9], [-21, 10, 16, 9], [48, 1, -10, 0, 6, 2, -4, -1, -14]],
  loose: [[2, 32, 44, 26], [-3, 38, 46, 28], [-9, 43, 48, 28], [-16, 44, 48, 26], [14, 0, 2, 6, 0, 14, 0]], // on its way up
  lighter: [[-34, 12, 66, 48], [-36, 12, 68, 48], [-35, 14, 68, 46], [-38, 16, 66, 44], [8, 0, 0, 10, 0, 22, 0]],
};
/** Where each bone of a pose is turned to, from its parent: four fingers of three, then the thumb. */
const bends = (pose) => {
  const t = pose[4], X = V(-1, 0, 0), Z = V(0, 0, 1), euler = (at) => quat().setFromEuler(new THREE.Euler(...t.slice(at, at + 3).map((v) => (v * Math.PI) / 180)));
  return [
    ...pose.slice(0, 4).flatMap(([s, a, b, c]) => [turn(PALM, s).multiply(turn(HINGE, a)), turn(HINGE, b), turn(HINGE, c)]),
    euler(0), ...(t.length > 7 ? [euler(3), euler(6)] : [turn(X, t[3]).multiply(turn(Z, t[4])), turn(X, t[5]).multiply(turn(Z, t[6]))]),
  ];
};
const BENDS = Object.fromEntries(Object.entries(POSES).map(([k, p]) => [k, bends(p)]));
/** Joints of finger i in a pose: four places and the turns between them. */
export const joints = (pose, i) => {
  const q = quat(), at = [BASE[i].clone()], turns = [];
  for (let k = 0; k < 3; k++) {
    turns.push(q.multiply(BENDS[pose][i * 3 + k]).clone());
    at.push(at[k].clone().addScaledVector(ALONG.clone().applyQuaternion(q), LONG[i][k]));
  }
  return { at, turns };
};

// ---------------------------------------------------------------- the hands
/** The skeleton: forearm, palm, fingers, thumb. */
function skeleton() {
  const bones = Array.from({ length: 17 }, () => new THREE.Bone()), set = (i, parent, at) => (parent.add(bones[i]), bones[i].position.copy(at));
  set(1, bones[0], PIVOT);
  for (let i = 0; i < 4; i++) set(2 + i * 3, bones[1], BASE[i].clone().sub(PIVOT)), set(3 + i * 3, bones[2 + i * 3], ALONG.clone().multiplyScalar(LONG[i][0])), set(4 + i * 3, bones[3 + i * 3], ALONG.clone().multiplyScalar(LONG[i][1]));
  set(14, bones[1], THUMBS[0].clone().sub(PIVOT)), set(15, bones[14], THUMBS[1].clone().sub(THUMBS[0])), set(16, bones[15], THUMBS[2].clone().sub(THUMBS[1]));
  return bones;
}
const pose = (bones, turns) => (turns.forEach((q, i) => bones[i + 2].quaternion.copy(q)), bones[0].updateMatrixWorld(true));
const resting = (model) => model.rest.map((q) => new THREE.Quaternion(...q));
/** Fixes all of a thing to one bone. */
const fix = (g, bone) => {
  const n = g.attributes.position.count, each = (Kind, ...four) => new Kind(Array.from({ length: n }, () => four).flat(), 4);
  return g.setAttribute('skinIndex', each(THREE.Uint16BufferAttribute, bone, 0, 0, 0)).setAttribute('skinWeight', each(THREE.Float32BufferAttribute, 1, 0, 0, 0));
};
/** How a painted nail lies on its finger: over(x, y) is the height of it there, and grip(y) the bones that the skin under it follows. Both are read off the flesh, so that no skin comes through the lacquer. */
function bed({ flesh }, { at, along, up, w, l }, woman) {
  const { position: p, normal: n, skinIndex: I, skinWeight: W } = flesh.attributes, full = flesh.userData.full ?? p.array, y = V(...along), z = V(...up), x = V().crossVectors(y, z), o = V(...at), slim = woman ? SLIM : 0, v = V();
  const near = new Map(), own = (i) => { // in the nail's own directions, or nothing for what is elsewhere
    if (!near.has(i)) v.fromArray(full, i * 3).addScaledVector(V().fromBufferAttribute(n, i), -slim).sub(o), near.set(i, v.length() < 0.022 ? [v.dot(x), v.dot(y), v.dot(z), i] : null);
    return near.get(i);
  }, faces = [];
  for (let f = 0; f < flesh.index.count; f += 3) { const t = [0, 1, 2].map((k) => own(flesh.index.getX(f + k))); if (t.every(Boolean)) faces.push(t); }
  const skin = (a, b) => { // how high the skin is, and the place of it that is nearest
    let top = -Infinity, of = -1;
    for (const [A, B, C] of faces) {
      const d = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]), s = ((a - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (b - A[1])) / d, t = ((B[0] - A[0]) * (b - A[1]) - (a - A[0]) * (B[1] - A[1])) / d, h = A[2] + s * (B[2] - A[2]) + t * (C[2] - A[2]);
      if (s >= 0 && t >= 0 && s + t <= 1 && h > top) (top = h), (of = s > 0.5 ? B[3] : t > 0.5 ? C[3] : A[3]);
    }
    return [top, of];
  };
  // a smooth shell through all that is under it, and higher wherever the skin comes up through that
  const rows = [], seen = [], far = l * 0.8, terms = (a, b) => [1, a / w, (a / w) ** 2, b / l, (b / l) ** 2, (a / w) ** 2 * (b / l), (a / w) * (b / l)], N = 7, M = Array.from({ length: N }, () => new Float64Array(N + 1));
  for (let r = 0; r <= 6; r++) {
    const b = -l + ((l + far) * r) / 6, root = Math.min(1, (b + l) / (w * 0.75)), half = w * Math.sqrt(1 - (1 - root) ** 2) * 0.94;
    rows.push([b, skin(0, b)[1]]);
    for (let k = -3; k <= 3; k++) { const a = (half * k) / 3, [h] = skin(a, b); if (h > -0.006) seen.push([a, b, h]); }
  }
  for (const [a, b, h] of seen) { const t = terms(a, b); for (let r = 0; r < N; r++) { for (let c = 0; c < N; c++) M[r][c] += t[r] * t[c]; M[r][N] += t[r] * h; } }
  for (let r = 0; r < N; r++) M[r][r] += 1e-6;
  for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) if (q !== r) { const k = M[q][r] / M[r][r]; for (let c = r; c <= N; c++) M[q][c] -= k * M[r][c]; }
  const c = M.map((row, r) => row[N] / row[r]), flat = (a, b) => terms(a, b).reduce((s, t, k) => s + t * c[k], 0);
  // how much higher, on a grid from side to side and from the root to the end of the finger: as much as the skin needs anywhere near, and then evened out, for lacquer has no dents
  const G = 9, pace = (k) => k / (G - 1), lifts = Array.from({ length: G * G }, (_, n) => { const a = (pace(n % G) * 2 - 1) * w, b = -l + pace(Math.floor(n / G)) * (l + far); return Math.max(0, skin(a, b)[0] - flat(a, b)); });
  const around = (f, all) => all.map((_, n) => { const near = []; for (let d = -1; d <= 1; d++) for (let e = -1; e <= 1; e++) { const a = (n % G) + d, b = Math.floor(n / G) + e; if (a >= 0 && a < G && b >= 0 && b < G) near.push(all[b * G + a]); } return f(near); });
  const even = around((v) => v.reduce((s, h) => s + h, 0) / v.length, around((v) => Math.max(...v), lifts)), lift = (a, b) => {
    const x = Math.min(0.999, Math.max(0, (a / w + 1) / 2)) * (G - 1), y = Math.min(0.999, Math.max(0, (b + l) / (l + far))) * (G - 1), p = Math.floor(x), q = Math.floor(y), at = (d, e) => even[(q + e) * G + p + d];
    return (at(0, 0) * (1 - x + p) + at(1, 0) * (x - p)) * (1 - y + q) + (at(0, 1) * (1 - x + p) + at(1, 1) * (x - p)) * (y - q);
  };
  const ends = Math.max(-0.35, Math.min(0.05, (flat(0, far) - flat(0, far - l * 0.1)) / (l * 0.1)));
  return {
    over: (a, b) => lift(a, b) * 1.1 + 0.00018 + (b < far ? flat(a, b) : flat(a, far) + ends * (b - far)), // past the finger it goes on as it was going
    grip(b) { // from one row to the next it does not jump either
      const much = new Map();
      for (const [at, i] of rows) { const near = i < 0 ? 0 : Math.exp(-(((Math.min(b, far) - at) / (l * 0.35)) ** 2)); for (let q = 0; q < 4; q++) { const bone = I.getComponent(Math.max(0, i), q); much.set(bone, (much.get(bone) ?? 0) + near * W.getComponent(Math.max(0, i), q)); } }
      const four = [...much].sort((p, q) => q[1] - p[1]).slice(0, 4), sum = four.reduce((s, [, v]) => s + v, 0);
      return [0, 1, 2, 3].map((q) => (four[q] ? [four[q][0], four[q][1] / sum] : [0, 0]));
    },
  };
}
// Where the skin has its own nails, which is what gets painted, from the places that the shape names: millimetres to the side and towards the tip, degrees turned, and half as wide and long. His are wider. First finger to little finger, then the thumb.
const GROWN = [[-0.8, -1.5, 0, 4.9, 6.5], [0, -0.4, 0, 5, 5.9], [-0.3, -0.5, 0, 4.9, 5.5], [-0.5, -1.5, 0, 3.6, 4.9], [-0.2, -0.1, 11, 6.7, 5.2]];
const grown = (model, woman) => model.nails.map(({ at, along, up }, i) => {
  const [a, b, deg, w, l] = GROWN[i], z = V(...up), y = V(...along), x = V().crossVectors(y, z), p = V(...at).addScaledVector(x, a / 1000).addScaledVector(y, b / 1000);
  return { at: p.toArray(), along: y.applyAxisAngle(z, (deg * Math.PI) / 180).toArray(), up, w: (w / 1000) * (woman ? 1 : i < 4 ? 1.13 : 1.02), l: l / 1000 };
});
const beds = new WeakMap();
/** All five painted nails, each where it grows: a woman's, or those that a man can have (nails.js). k: for the left hand or the right. */
export const claws = (model, k, woman = true) => mergeGeometries(grown(model, woman).map((one, i) => {
  if (!beds.has(model)) beds.set(model, {});
  const { at, along, up, w, l } = one, y = V(...along), z = V(...up), { over, grip } = (beds.get(model)[`${woman}${i}`] ??= bed(model, one, woman)), g = nail(w, l, woman, i, !!k, over), p = g.attributes.position, bones = new Uint16Array(p.count * 4), much = new Float32Array(p.count * 4);
  for (let n = 0; n < p.count; n++) grip(p.getY(n)).forEach(([bone, w], q) => ((bones[n * 4 + q] = bone), (much[n * 4 + q] = w)));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(bones, 4)).setAttribute('skinWeight', new THREE.BufferAttribute(much, 4));
  return g.applyMatrix4(new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z).setPosition(V(...at)));
}));
export const worn = (model, k) => rings(k, model.rings, (g, i) => fix(g, i < 4 ? 2 + i * 3 : 15));
const RIM = 0.0168;
/** One of these in a pose for good, without bones to move. flat: what would be inside the wheel's rim lies on it. */
export function held(model, g, flat, as = 'grip') {
  const bones = skeleton(), out = new THREE.BufferGeometry(), v = V(), m = V(), sum = V(), I = g.attributes.skinIndex, W = g.attributes.skinWeight;
  pose(bones, resting(model));
  const from = bones.map((b) => b.matrixWorld.clone().invert());
  pose(bones, BENDS[as]);
  const turns = bones.map((b, i) => b.matrixWorld.clone().multiply(from[i]));
  for (const k of ['position', 'normal']) {
    const a = g.attributes[k].clone();
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i), sum.set(0, 0, 0);
      for (let q = 0; q < 4; q++) {
        const w = W.getComponent(i, q);
        if (w) m.copy(v)[k === 'normal' ? 'transformDirection' : 'applyMatrix4'](turns[I.getComponent(i, q)]), sum.addScaledVector(m, w);
      }
      const r = Math.hypot(sum.x, sum.z);
      if (k === 'normal') sum.normalize();
      else if (flat && r < RIM) (sum.x *= RIM / r), (sum.z *= RIM / r);
      a.setXYZ(i, sum.x, sum.y, sum.z);
    }
    out.setAttribute(k, a);
  }
  if (g.attributes.uv) out.setAttribute('uv', g.attributes.uv);
  return out.setIndex(g.index.clone());
}
/** Both hands on the wheel, the left one first. model: from flesh.js. */
export function* buildHands(model) {
  const skin = new Skin(), mat = skin.material(), red = polish(), short = polish(false), gold = jewels(), flesh = held(model, model.flesh, true);
  yield;
  const nails = [0, 1].map((k) => [true, false].map((woman) => Object.assign(held(model, claws(model, k, woman)), { userData: { whole: true } }))); // too thin to do with fewer triangles
  yield;
  return [0, 1].map((k) => {
    const g = new THREE.Group(), ring = held(model, worn(model, k)), m = new THREE.Mesh(k ? mirrored(flesh) : flesh, mat), [long, trim] = nails[k].map((g) => (k ? mirrored(g) : g));
    ring.userData.whole = true;
    m.castShadow = m.receiveShadow = true;
    g.add(m, new THREE.Mesh(long, red), new THREE.Mesh(trim, short), new THREE.Mesh(k ? mirrored(ring) : ring, gold));
    Object.assign(g.userData, { skin: [mat, red, gold, short], wears: skin, model });
    return g;
  });
}
/** Whose hands they are. */
export function clothe(hands, woman) {
  for (const h of hands) dress(h, woman);
  return hands[0].userData.wears.wear(woman);
}

export class Fingers {
  /** group: the hand in the cab, whose origin is the forearm's from now on. few: without a shadow, for phones.
      twin: the fingers of the left hand. This is the right one then, the same flesh in a mirror. */
  constructor(group, few, twin) {
    const { model, wears: skin } = group.userData;
    this.twin = twin;
    group.userData.free = this;
    this.ready = true;
    this.still = group.children.filter((o) => group.userData.skin.includes(o.material)); // the hand around the wheel, without its watch
    this.group = this.driver = group;
    if (twin) (this.group = new THREE.Group()), this.group.scale.setX(-1), group.add(this.group);
    const bones = (this.bones = skeleton());
    this.palm = bones[1];
    pose(bones, resting(model));
    this.skeleton = new THREE.Skeleton(bones).computeBoneTexture();
    this.free = [[model.flesh, twin?.free[0].material ?? skin.material()], [claws(model, twin ? 1 : 0), twin?.free[1].material ?? polish()], [worn(model, twin ? 1 : 0), twin?.free[2].material ?? jewels()], [claws(model, twin ? 1 : 0, false), twin?.free[3].material ?? polish(false)]].map(([g, m]) => {
      const mesh = new THREE.SkinnedMesh(g, m);
      mesh.bind(this.skeleton, new THREE.Matrix4());
      mesh.receiveShadow = true;
      mesh.castShadow = !few && g === model.flesh; // nails are too small for a shadow anyone sees
      mesh.frustumCulled = mesh.visible = false;
      this.group.add(mesh);
      return mesh;
    });
    this.group.add(bones[0]); // only here while the hand is about: see let()
    // three.js sends the bones off in the middle of drawing, in every view, which costs a graphics chip over a millisecond; send() does it once, before
    this.count = this.skeleton.update.bind(this.skeleton);
    this.skeleton.update = () => {};
    this.count();
    bones[0].removeFromParent();
  }
  // the ones of before are not there from the start (clay/fingers.js)
  make() {}
  hurry() {}
  finish() {}
  send(renderer) {
    this.count();
    renderer.initTexture(this.skeleton.boneTexture);
  }
  /** Shows the hand with bones, or the one that belongs to the wheel. */
  let(free) {
    const { woman } = this.driver.userData;
    if (free) shape(this.free[0].geometry, woman);
    for (const m of this.free) m.visible = free && wears(m, woman);
    for (const m of this.still) m.visible = !free && wears(m, woman);
    free ? this.group.add(this.bones[0]) : this.bones[0].removeFromParent();
  }
  /** Fingers between two poses. */
  bend(a, b = a, e = 0) {
    for (let i = 0; i < 15; i++) this.bones[i + 2].quaternion.copy(BENDS[a][i]).slerp(BENDS[b][i], e);
  }
  /** The thumb pushes down, in degrees; after bend. */
  press(deg) {
    for (const i of [15, 16]) this.bones[i].quaternion.multiply(turn(V(-1, 0, 0), deg * (i - 14) * 0.5));
  }
}
