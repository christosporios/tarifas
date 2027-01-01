// The left hand when it lets go of the wheel: the same flesh as in hands.js, made once with open fingers and moved by bones.
// Everything here is in the grip space of the left hand (see hands.js), so x points towards the wheel's centre.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FINGERS, FOREARM, flesh, hand, jewels, nails, polish, rings, shape, talon, THUMB, tone, wears, WRIST } from './hands.js';
import { carve, puff, sm, V } from '../kit.js';

const left = ([x, y, z]) => V(-x, y, z), quat = () => new THREE.Quaternion();
const ALONG = V(0, 0.65, -0.76).normalize(), PALM = V(1, 0, 0), ACROSS = V().crossVectors(PALM, ALONG), HINGE = ACROSS.clone().negate();
export const PIVOT = left(WRIST.toArray()), ELBOW = left(FOREARM.toArray());
const turn = (axis, deg) => quat().setFromAxisAngle(axis, (deg * Math.PI) / 180);

const BASE = FINGERS.map((f) => left(f[0])), THICK = FINGERS.map((f) => f[4]);
const LONG = FINGERS.map((f) => [0, 1, 2].map((k) => left(f[k]).distanceTo(left(f[k + 1]))));
const THUMBS = THUMB.map(left);

// ---------------------------------------------------------------- poses
// fingers from first to little: sideways, then how far each joint is bent, in degrees
// thumb: its root turned about x, y and z, then the two joints bent and swung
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
  palm: [[15, -6, 3, 2], [2, -9, 3, 2], [-13, -7, 3, 2], [-31, -4, 4, 3], [16, 0, 28, -10, 0, -14, 0]], // all five as far from each other as they go
  burst: [[18, -11, 1, 1], [3, -14, 1, 1], [-15, -12, 1, 1], [-35, -9, 2, 1], [18, 0, 32, -14, 0, -18, 0]], // and at the end of a thrust a little further
  table: [[4, 12, 10, 4], [0, 14, 12, 4], [-6, 15, 12, 5], [-14, 14, 12, 5], [9, 0, 16, 0, 0, -2, 0]], // only asked of the new ones, in the nail salon
  idle: [[7, 14, 9, 3], [1, 16, 12, 5], [-5, 17, 14, 5], [-16, 17, 13, 6], [9, 0, 16, 0, 0, -2, 0]],
  slack: [[10, 7, 14, 9], [1, 8, 15, 9], [-9, 10, 15, 9], [-23, 11, 16, 9], [9, 0, 16, 0, 0, -2, 0]],
  loose: [[2, 32, 44, 26], [-3, 38, 46, 28], [-9, 43, 48, 28], [-16, 44, 48, 26], [8, 0, 2, 10, 0, 16, 0]], // on its way up
  lighter: [[-34, 12, 66, 48], [-36, 12, 68, 48], [-35, 14, 68, 46], [-38, 16, 66, 44], [8, 0, 0, 10, 0, 22, 0]],
};
/** Where each bone of a pose is turned to, from its parent: four fingers of three, then the thumb. */
const bends = (pose) => {
  const t = pose[4], X = V(-1, 0, 0), Z = V(0, 0, 1);
  return [
    ...pose.slice(0, 4).flatMap(([s, a, b, c]) => [turn(PALM, s).multiply(turn(HINGE, a)), turn(HINGE, b), turn(HINGE, c)]),
    quat().setFromEuler(new THREE.Euler(...t.slice(0, 3).map((v) => (v * Math.PI) / 180))), turn(X, t[3]).multiply(turn(Z, t[4])), turn(X, t[5]).multiply(turn(Z, t[6])),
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

// ---------------------------------------------------------------- the mesh
const OPEN = [0, 1, 2, 3].map((i) => joints('open', i));
const SOLID = OPEN.map(({ at }, i) => [...at.map((p) => [-p.x, p.y, p.z]), THICK[i]]);
const gap = (p, a, b) => {
  const ab = b.clone().sub(a), t = Math.min(Math.max(p.clone().sub(a).dot(ab) / ab.lengthSq(), 0), 1);
  return p.distanceTo(ab.multiplyScalar(t).add(a));
};
/** Which bones a place on the skin follows, and how much. Bones: forearm, palm, fingers, thumb. */
function follow(p) {
  const w = new Array(17).fill(0), near = OPEN.map(({ at }, i) => Math.min(gap(p, at[0], at[1]), gap(p, at[1], at[2]), gap(p, at[2], at[3])) - THICK[i]);
  const T = THUMBS, thumb = Math.min(gap(p, T[0], T[1]) - 0.015, gap(p, T[1], T[2]) - 0.0115, gap(p, T[2], T[3]) - 0.01), best = Math.min(...near, thumb);
  const share = (chain, first, on, soft) => {
    // how far past a joint, measured along the line that halves its bend
    const past = (k) => p.clone().sub(chain[k]).dot(chain[k + 1].clone().sub(chain[k]).normalize().add(chain[k].clone().sub(chain[k - 1]).normalize()).normalize());
    const b = sm(-soft, soft, past(1)), c = sm(-soft * 0.85, soft * 0.85, past(2));
    (w[first] = on * (1 - b)), (w[first + 1] = on * b * (1 - c)), (w[first + 2] = on * b * c);
    return on;
  };
  let sum = 0;
  OPEN.forEach(({ at }, i) => {
    const t = p.clone().sub(at[0]).dot(at[1].clone().sub(at[0]).normalize());
    sum += share(at, 2 + i * 3, sm(-0.008, 0.013, t) * Math.exp((best - near[i]) / 0.0016), 0.0075);
  });
  const along = T[1].clone().sub(T[0]), u = p.clone().sub(T[0]).dot(along) / along.lengthSq();
  sum += share(T, 14, sm(0.05, 0.95, u) * Math.exp((best - thumb) / 0.004), 0.008);
  if (sum > 1) for (let i = 2; i < 17; i++) w[i] /= sum;
  const rest = Math.max(0, 1 - sum), hand = sm(-0.022, 0.012, p.clone().sub(PIVOT).dot(ALONG));
  (w[0] = rest * (1 - hand)), (w[1] = rest * hand);
  const top = w.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 4), all = top.reduce((s, q) => s + q[0], 0);
  return [top.map((q) => q[1]), top.map((q) => q[0] / all)];
}
const tie = (g, I, W) => {
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(I, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4));
  return g;
};
function* sculpt(grid) {
  const g = yield* carve((x, y, z) => hand(-x, y, z, SOLID), [-0.08, -0.128, -0.09], [0.036, 0.112, 0.178], grid, (x, y, z) => tone(-x, y, z, SOLID));
  const p = g.attributes.position, I = [], W = [], v = V();
  for (let i = 0; i < p.count; i++) {
    const [a, b] = follow(v.fromBufferAttribute(p, i));
    I.push(...a), W.push(...b);
    if (i % 24 === 0) yield;
  }
  return tie(g, I, W);
}
/** Fixes all of a thing to one bone. */
const fix = (g, bone) => tie(g, Array.from({ length: g.attributes.position.count }, () => [bone, 0, 0, 0]).flat(), Array.from({ length: g.attributes.position.count }, () => [1, 0, 0, 0]).flat());
/** All five nails, each fixed to the last bone of its finger. */
function claws(long) {
  const all = OPEN.map(({ at, turns }, i) => {
    const y = ALONG.clone().applyQuaternion(turns[2]), z = PALM.clone().applyQuaternion(turns[2]).negate(), r = THICK[i], k = r / 0.0101;
    const g = long ? talon(0.0052 * k, 0.0064 * k) : puff(0.0054 * k, 0.0066 * k, 0.0015, 0.75, 0.75, 16, 8);
    return g.applyMatrix4(new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z).setPosition(at[2].clone().lerp(at[3], 0.93).addScaledVector(z, r * 0.7)));
  });
  all.push((long ? talon(0.0054, 0.0073) : puff(0.0056, 0.0075, 0.0014, 0.75, 0.75, 20, 10)).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.32, 0.12, -0.12)).setPosition(0.0045, 0.0575, 0.0352)));
  all.forEach((g, i) => fix(g, 4 + i * 3));
  return mergeGeometries(all);
}

const worn = (k) => rings(k, (i) => (i < 4 ? { a: OPEN[i].at[0], b: OPEN[i].at[1], up: PALM.clone().applyQuaternion(OPEN[i].turns[0]).negate() } : { a: THUMBS[1], b: THUMBS[2], up: V(0, 0, 1) }), (g, i) => fix(g, i < 4 ? 2 + i * 3 : 15));

export class Fingers {
  /** group: the hand in the cab, whose origin is the forearm's from now on. few: coarser and without a shadow, for phones.
      twin: the fingers of the left hand. This is the right one then, the same flesh in a mirror. */
  constructor(group, textured, few, twin) {
    this.twin = twin;
    this.grid = few ? 0.0034 : 0.0027;
    this.still = group.children.filter((o) => group.userData.skin.includes(o.material)); // the hand around the wheel, without its watch
    this.group = this.driver = group;
    if (twin) (this.group = new THREE.Group()), this.group.scale.setX(-1), group.add(this.group);
    const bones = (this.bones = Array.from({ length: 17 }, () => new THREE.Bone())), set = (i, parent, at) => (parent.add(bones[i]), bones[i].position.copy(at));
    set(1, bones[0], PIVOT);
    for (let i = 0; i < 4; i++) set(2 + i * 3, bones[1], BASE[i].clone().sub(PIVOT)), set(3 + i * 3, bones[2 + i * 3], ALONG.clone().multiplyScalar(LONG[i][0])), set(4 + i * 3, bones[3 + i * 3], ALONG.clone().multiplyScalar(LONG[i][1]));
    set(14, bones[1], THUMBS[0].clone().sub(PIVOT)), set(15, bones[14], THUMBS[1].clone().sub(THUMBS[0])), set(16, bones[15], THUMBS[2].clone().sub(THUMBS[1]));
    this.palm = bones[1];
    this.bend('open');
    bones[0].updateMatrixWorld(true);
    const skeleton = (this.skeleton = new THREE.Skeleton(bones).computeBoneTexture()), dot = tie(new THREE.BufferGeometry(), new Array(12).fill(0), new Array(12).fill(0.25));
    for (const k of ['position', 'normal', 'color']) dot.setAttribute(k, new THREE.Float32BufferAttribute(new Array(9).fill(0), 3)); // stands in until the real one is ready
    dot.setIndex([0, 1, 2]);
    this.free = (twin ? [[dot, twin.free[0].material], ...[1, 2].map((i) => [twin.free[i].geometry, twin.free[i].material]), [worn(1), twin.free[3].material]] : [[dot, flesh(textured)], [claws(), nails()], [claws(true), polish()], [worn(0), jewels()]]).map(([g, m]) => {
      const mesh = new THREE.SkinnedMesh(g, m);
      mesh.bind(skeleton, new THREE.Matrix4());
      mesh.receiveShadow = true;
      mesh.castShadow = !few && g === dot; // nails are too small for a shadow anyone sees
      mesh.frustumCulled = mesh.visible = false;
      this.group.add(mesh);
      return mesh;
    });
    this.group.add(bones[0]); // only here while the hand is about: see let()
    // three.js sends the bones off in the middle of drawing, in every view, which costs a graphics chip over a millisecond; send() does it once, before
    this.count = skeleton.update.bind(skeleton);
    skeleton.update = () => {};
    this.count();
    bones[0].removeFromParent();
  }
  send(renderer) {
    this.count();
    renderer.initTexture(this.skeleton.boneTexture);
  }
  /** Makes the open hand bit by bit, whenever the browser has time to spare. */
  make() {
    if (this.twin) return this.twin.make();
    if (this.work || this.ready) return;
    this.work = sculpt(this.grid);
    const idle = window.requestIdleCallback || ((f) => setTimeout(() => f({ timeRemaining: () => 2 }), 40));
    const go = (d) => {
      const till = performance.now() + Math.max(1.5, Math.min(5, d.timeRemaining() - 1));
      do if (this.step()) return;
      while (performance.now() < till);
      idle(go, { timeout: 300 });
    };
    idle(go, { timeout: 300 });
  }
  step() {
    if (this.ready) return true;
    if (this.twin) {
      this.twin.finish();
      this.free[0].geometry = this.twin.free[0].geometry;
      return (this.ready = true);
    }
    const { done, value } = this.work.next();
    if (done) (this.free[0].geometry = value), (this.ready = true), (this.work = null);
    return this.ready;
  }
  /** So many milliseconds of it now, for who waits for the hand: a busy page has next to no idle time, and make() can take a minute there. */
  hurry(ms) {
    if (this.twin) return this.twin.hurry(ms);
    this.work ??= this.ready ? null : sculpt(this.grid);
    const till = performance.now() + ms;
    while (!this.step() && performance.now() < till);
  }
  /** Right now, if there is no time left. */
  finish() {
    this.work ??= this.ready || this.twin ? null : sculpt(this.grid);
    while (!this.step());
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
