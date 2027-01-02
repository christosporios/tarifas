// A hand that lets go of the wheel, does something by itself and comes back. What it does is a list of steps: see smoke.js and cross.js.
// Everything is worked out for the left hand. The right one does it in a mirror that stands along the car, through the middle of the driver.
import * as THREE from 'three';
import { EYE } from './cabin.js';
import { ELBOW, PIVOT } from './fingers.js';
import { sm, V } from './kit.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const ease = (t) => ((t = Math.min(Math.max(t, 0), 1)), t * t * t * (t * (t * 6 - 15) + 10));
const MIRROR = new THREE.Matrix4().makeScale(1, 1, -1).setPosition(0, 0, 2 * EYE.z), FLIP = new THREE.Matrix4().makeScale(-1, 1, 1); // the car, and a hand

export class Loose {
  /** k: 0 the left hand, 1 the right one. twin: the fingers of the other hand, if there are any. fingers: those of this one, if it has some already. */
  constructor(game, k, twin, fingers) {
    this.g = game;
    this.k = k;
    const { cabin } = game;
    this.few = !!cabin.view.q.slow; // phones
    this.hand = cabin.hands[k];
    this.home = { p: this.hand.position.clone(), q: this.hand.quaternion.clone() };
    this.fingers = fingers ?? new cabin.hold.Fingers(this.hand, this.few, twin);
    this.head = new THREE.Matrix4();
    this.now = { p: V(), q: new THREE.Quaternion(), free: 0 }; // where the hand is
    this.t = 0;
    this.told = [];
  }
  get on() {
    return !!this.steps;
  }
  /** plan() makes the steps. Each: seconds, where to (see places), fingers there, and what happens at its start. */
  begin() {
    this.fingers.finish();
    this.plan();
    let at = 0;
    for (const s of this.steps) (s.at = at), (at += s.secs);
    this.end = at;
    this.t = this.step = 0;
    this.last = null;
    this.fingers.let(true);
  }
  go(dt) {
    const S = this.steps;
    this.t += dt;
    while (S[this.step + 1] && this.t >= S[this.step + 1].at) S[++this.step].does?.();
    this.pose(dt);
  }
  /** Leaves out everything before the next step that goes there. A move is made to its end, a pause is over at once. */
  skip(to) {
    this.cut(this.steps.findIndex((s, i) => i > this.step && s.to === to));
  }
  /** The same, by the number of the step. */
  cut(k) {
    const S = this.steps, s = S[this.step];
    if (k <= this.step) return;
    if (S[this.step - 1]?.to === s.to) s.secs = Math.min(s.secs, this.t - s.at);
    S.splice(this.step + 1, k - this.step - 1);
    let at = s.at + s.secs;
    for (const q of S.slice(this.step + 1)) (q.at = at), (at += q.secs);
    this.end = at;
  }
  /** On the wheel again. */
  back() {
    this.steps = null;
    this.hand.position.copy(this.home.p);
    this.hand.quaternion.copy(this.home.q);
    this.hand.updateMatrixWorld(true);
    this.g.cabin.sleeves[this.k].elbow.copy(this.g.cabin.sleeves[this.k].home);
    this.fingers.let(false);
    this.g.cabin.poseArms(this.k, this.k + 1);
  }
  /** Hands free enough for the next move. */
  free() {
    const { car, fares, sound } = this.g;
    return !sound.listening && Math.abs(car.steer) < 0.2 && Math.abs(car.lateral) < 2.6 && fares.talk.state !== 'listening' && (fares.state === 'free' || fares.state === 'ride');
  }
  /** For the right hand: the other one has the wheel, or lies on it with a cigarette, and stays there for so many seconds. */
  steady(secs) {
    const { smoker, palms, crosser } = this.g.cabin, s = smoker.steps?.[smoker.step];
    return !palms?.[0].on && !(crosser?.on && !crosser.k) && (!s || (s.to === 'rest' && s.at + s.secs - smoker.t > secs));
  }
  left(R) {
    const { car } = this.g;
    return Math.min(Math.hypot(R.dest.x - car.x, R.dest.z - car.z), Math.hypot(R.dest.px - car.x, R.dest.pz - car.z));
  }

  // ---------------------------------------------------------------- places, in the car's space
  /** For the right hand: the same place or direction in the mirror. */
  other(v, way) {
    return this.k ? V(v.x, v.y, (way ? 0 : 2 * EYE.z) - v.z) : v;
  }
  /** And the same for a hand, there and back. */
  seen(m) {
    return this.k ? m.premultiply(MIRROR).multiply(FLIP) : m;
  }
  /** Places and directions as the face sees them: right, up and backwards. */
  face() {
    const cam = this.g.cabin.camera, H = this.head;
    // the mouth goes where the head goes; eyes alone can look further up and down
    const yaw = THREE.MathUtils.clamp(cam.rotation.y + Math.PI / 2, -1.25, 1.25), pitch = (cam.rotation.x + 0.06) * 0.6;
    H.makeRotationFromEuler(new THREE.Euler(pitch, yaw - Math.PI / 2, 0, 'YXZ')).setPosition(cam.position);
    return { at: (x, y, z) => V(x, y, z).applyMatrix4(H), way: (x, y, z) => V(x, y, z).transformDirection(H) };
  }
  /** Where the hand belongs. The wheel has just been turned. */
  rim() {
    const { grip } = this.g.cabin;
    grip.updateWorldMatrix(true, false);
    const m = this.seen(grip.matrixWorld.clone().multiply(new THREE.Matrix4().compose(this.home.p, this.home.q, V(1, 1, 1)))), p = V(), q = new THREE.Quaternion();
    m.decompose(p, q, V());
    return { p: PIVOT.clone().applyMatrix4(m), q };
  }
  /** Turns a thing in the hand into the place of the hand: has: how it lies there, at and axis: where it should be, side: where the fingers point. */
  aim(has, at, axis, side) {
    const m = has.clone().invert().premultiply(frame(this.other(at), this.other(axis, true), this.other(side, true))), s = { p: V(), q: new THREE.Quaternion() };
    m.decompose(s.p, s.q, V());
    s.p.copy(PIVOT).applyMatrix4(m); // it turns about the wrist
    return s;
  }

  /** Between the last step's place and this one's. */
  pose(dt) {
    const S = this.steps, s = S[this.step], b = S[Math.max(0, this.step - 1)], u = s.secs ? Math.min((this.t - s.at) / s.secs, 1) : 1, P = this.places(), A = P[b.to], B = P[s.to], n = this.now;
    // off the rim sideways first, or the fingers would go through it; and the same on the way back
    const e = ease(s.leave ? (u - 0.1) / 0.9 : s.back ? u / 0.86 : u), out = s.leave ? sm(0, 0.22, u) * sm(0.7, 0.25, u) : s.back ? sm(0.3, 0.75, u) * sm(1, 0.8, u) : 0;
    n.p.copy(A.p).lerp(B.p, e);
    n.q.copy(A.q).slerp(B.q, e);
    if (out) n.p.add(V(-0.055 * out, 0.012 * out, 0).applyQuaternion(P.rim.q));
    n.free = s.leave ? sm(0, 0.4, u) : s.back ? sm(1, 0.6, u) : this.step ? 1 : 0;
    // a hand in the air is never quite still, and leans with the car
    const k = n.free * (s.to === 'lips' || b.to === 'lips' ? 0.35 : 1), { car } = this.g, t = this.t;
    this.sway ??= V();
    this.sway.lerp(V(-car.accel * 0.0016, car.lean.vy * 0.05 - car.springs.seat, car.lateral * (this.k ? 0.0018 : -0.0018)), Math.min(1, dt * 7));
    n.p.addScaledVector(this.sway, k);
    n.q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((Math.sin(t * 1.3) * 0.016 + Math.sin(t * 2.9) * 0.007) * k, Math.sin(t * 0.9 + 1) * 0.013 * k, Math.sin(t * 1.1 + 2) * 0.016 * k)));
    // fingers close when they are there and open before they leave
    const f = s.leave ? sm(0.04, 0.4, u) : s.back ? sm(0.72, 0.98, u) : sm(0, 0.85, u), via = s.leave && u < 0.5 ? 'open' : null;
    if (s.leave) this.fingers.bend(via ? 'grip' : 'open', via ? 'open' : s.bend, via ? f : sm(0.5, 0.9, u));
    else this.fingers.bend(b.bend, s.bend, f);
    if (s.flick) this.fingers.press(sm(0.35, 0.75, u) * sm(1, 0.9, u) * 34);
    if (s.knock) this.fingers.press(Math.max(0, Math.sin(u * Math.PI * 4)) * 26), n.q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.max(0, Math.sin(u * Math.PI * 4 - 0.5)) * 0.06));
    this.jolt?.(n);
    this.put();
  }
  /** Hangs the hand on its forearm: that one points at the elbow, the wrist bends. */
  put() {
    const n = this.now, { cabin } = this.g, sleeve = cabin.sleeves[this.k], elbow = this.other(sleeve.reach(this.other(n.p))), arm = ELBOW.clone().applyQuaternion(n.q), to = elbow.clone().sub(n.p).normalize();
    const g = new THREE.Quaternion().setFromUnitVectors(arm, to), whole = g.clone().multiply(n.q), fore = n.q.clone().slerp(whole, n.free);
    this.fingers.palm.quaternion.copy(fore).invert().multiply(n.q);
    const world = this.seen(new THREE.Matrix4().compose(n.p.clone().sub(PIVOT.clone().applyQuaternion(fore)), fore, V(1, 1, 1))), local = cabin.grip.matrixWorld.clone().invert().multiply(world);
    local.decompose(this.hand.position, this.hand.quaternion, V());
    this.hand.updateMatrixWorld(true);
    this.fingers.send(cabin.view.renderer);
    this.palm = new THREE.Matrix4().makeRotationFromQuaternion(n.q).setPosition(n.p.clone().sub(PIVOT.clone().applyQuaternion(n.q)));
    // the sleeve costs more than all the rest: only when it moves
    if (!this.last || this.last.distanceToSquared(n.p) > 2.5e-7) cabin.poseArms(this.k, this.k + 1), (this.last ??= V()).copy(n.p);
  }

  /** One word from the back seat, if it is quiet there. Says whether there was one. */
  remark(lines) {
    const { fares, sound } = this.g, R = fares.ride, T = fares.talk;
    if (!R || R.p.guest || R.host || fares.state !== 'ride' || T.busy || sound.listening || fares.hush > -0.7 || fares.queue.length || fares.asking || fares.turning || R.waiting || R.t < 12 || this.left(R) < 170 || !this.free()) return false;
    const fits = lines.filter((l) => !this.told.includes(l) && (!l.when || l.when(this.g))), now = fits.filter((l) => l.when && !l.often), l = pick(now.length && Math.random() < 0.5 ? now : fits.length ? fits : lines.filter((q) => !q.when));
    this.told = [...this.told, l].slice(-9);
    R.still = 0;
    if (R.openAt) R.openAt = Math.max(R.openAt, R.t + 20);
    const line = [(R.p.woman && l.her) || l.el, l.en];
    if (!T.speak([line])) fares.tell([line]);
    return true;
  }
}

/** A place with its y along axis and its z towards side. */
export function frame(at, axis, side) {
  const y = axis.clone().normalize(), z = side.clone().addScaledVector(y, -side.dot(y)).normalize();
  return new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z).setPosition(at);
}
