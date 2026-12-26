// The driver's hands with bones in them (flesh.js): still around the wheel, and moving as soon as one lets go of it.
// Everything here is in the grip space of the left hand (see hands.js), so x points towards the wheel's centre.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Skin } from './flesh.js';
import { dress, FINGERS, FOREARM, jewels, mirrored, polish, rings, shape, SLIM, talon, THUMB, wears, WRIST } from './hands.js';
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
  cocked: [[1, 34, 46, 22], [-3, 30, 34, 16], [-8, 44, 50, 24], [-14, 52, 54, 26], [10, 0, 0, 20, 0, 26, 0]],
  flicked: [[1, 2, 4, 2], [-3, 14, 14, 8], [-8, 40, 46, 24], [-14, 48, 52, 26], [2, 0, 0, 4, 0, 6, 0]],
  cross: [[-6, 46, 42, 20], [2, 46, 41, 13], [-10, 72, 74, 40], [-16, 74, 74, 40], [-9, 0, -11, 7, -10, 3, -4]], // the tips of the thumb and the first two meet
  cup: [[2, 15, 45, 28], [0, 22, 25, 34], [-3, 25, 8, 36], [-6, 20, 8, 22], [-14, -24, -32, 57, -6, -12, 4]], // around something as thick as a glass
  dial: [[-9, 58, 44, 23], [8, 51, 48, 9], [-10, 60, 62, 34], [-16, 64, 64, 36], [-8, 3, -1, -5, -11, 7, -3]], // around a knob of the radio
  palm: [[14, -8, 5, 3], [2, -9, 4, 2], [-12, -8, 4, 2], [-28, -6, 5, 3], [62.4, 1.7, -17.5, -4.6, 8.8, 3.5, -14.3, -1.8, -25]], // all five as far from each other as they go
  burst: [[18, -15, 1, 1], [3, -17, 1, 1], [-14, -16, 1, 1], [-33, -13, 1, 1], [66, 1.7, -22, -8, 8.8, 3.5, -20, -1.8, -25]], // and at the end of a thrust a little further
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
/** All five painted nails, each on the last bone of its finger. */
const claws = (model) => mergeGeometries(model.nails.map(({ at, along, up, w, l }, i) => {
  const y = V(...along), z = V(...up);
  return fix(talon(w, l).applyMatrix4(new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z).setPosition(V(...at).addScaledVector(z, -SLIM - 0.0004))), 4 + i * 3);
}));
const worn = (model, k) => rings(k, model.rings, (g, i) => fix(g, i < 4 ? 2 + i * 3 : 15));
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
  const skin = new Skin(), mat = skin.material(), red = polish(), gold = jewels(), flesh = held(model, model.flesh, true);
  yield;
  const long = held(model, claws(model));
  long.userData.whole = true; // too thin to do with fewer triangles
  yield;
  return [0, 1].map((k) => {
    const g = new THREE.Group(), ring = held(model, worn(model, k)), m = new THREE.Mesh(k ? mirrored(flesh) : flesh, mat);
    ring.userData.whole = true;
    m.castShadow = m.receiveShadow = true;
    g.add(m, new THREE.Mesh(k ? mirrored(long) : long, red), new THREE.Mesh(k ? mirrored(ring) : ring, gold));
    Object.assign(g.userData, { skin: [mat, red, gold], wears: skin, model });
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
    this.ready = true;
    this.still = group.children.filter((o) => group.userData.skin.includes(o.material)); // the hand around the wheel, without its watch
    this.group = this.driver = group;
    if (twin) (this.group = new THREE.Group()), this.group.scale.setX(-1), group.add(this.group);
    const bones = (this.bones = skeleton());
    this.palm = bones[1];
    pose(bones, resting(model));
    this.skeleton = new THREE.Skeleton(bones).computeBoneTexture();
    this.free = [[model.flesh, twin?.free[0].material ?? skin.material()], [twin?.free[1].geometry ?? claws(model), twin?.free[1].material ?? polish()], [worn(model, twin ? 1 : 0), twin?.free[2].material ?? jewels()]].map(([g, m]) => {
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
