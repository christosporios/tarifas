// The open palm, a finger for each letter: every driver in Athens has given it and has been given it. The player asks for it, and the hand that is free goes up. It is only for the eye:
// it costs nothing and changes nothing, and nobody in the street answers, except where they think it is a greeting (street/greets.js). What other players see of it is in street/palms.js.
import * as THREE from 'three';
import { V } from './kit.js';
import { MOUTZA_ABROAD, MOUTZA_LINES } from './lines.js';
import { HINGE, PIVOT } from './fingers.js';
import { frame, Loose } from './loose.js';
import { Greets } from '../street/greets.js';

const RUSH = 9; // milliseconds of every picture, while somebody waits for a hand that is not made yet
const UP = 0.27, OUT = 0.1, STAY = 0.62, HOME = 0.46; // seconds
const LATE = 4; // seconds after which nobody would know any more whom it is for
const LEFT = 0.45; // radians: who looks further to the left than that has the left hand nearer
const WINDOW = -0.69; // how far to the left a palm fits before the glass, in the car's space
const OFTEN = 0.45, WORD = [1.1, 3]; // how many passengers say something, once in a ride, and from when to when they may, in seconds
const NEAR = 34, WIDE = 0.75, BEHIND = 14; // metres, radians to either side of where the driver looks, and metres for who sees it from behind
const ON = V(0, 0.65, -0.76), FLAT = V(1, 0, 0); // of a left hand, as everything in loose.js: where the fingers point, and what the palm looks at

export class Palm extends Loose {
  /** k: 0 the left hand, 1 the right one. fingers: which it shares with whatever else that hand does. */
  constructor(game, k, fingers) {
    super(game, k, null, fingers);
    this.has = frame(PIVOT.clone().addScaledVector(ON, 0.075), ON, FLAT);
  }
  /** Up with a loose hand, and then it opens all at once while it is thrust at them. And once more, as if the first had not been enough. */
  plan() {
    const thrust = (to) => [{ secs: OUT, to, bend: 'burst', does: () => (this.hit = this.t + OUT) }, { secs: 0.13, to: 'out', bend: 'palm' }];
    this.hit = Infinity;
    this.steps = [{ secs: 0, to: 'rim', bend: 'grip' }, { secs: UP, to: 'up', bend: 'loose', leave: true }, ...thrust('far'), { secs: 0.2, to: 'out', bend: 'palm', does: () => this.given?.() },
      { secs: 0.15, to: 'near', bend: 'slack' }, ...thrust('far'), { secs: STAY, to: 'out', bend: 'palm' }, { secs: HOME, to: 'rim', bend: 'grip', back: true }];
  }
  places() {
    const { at, way } = this.face(), s = this.k ? 1 : -1, wide = Math.min(1, this.g.cabin.camera.aspect / 1.3);
    // tilt: how far the fingers lean back from upright, towards the driver
    const put = (x, y, z, tilt, lean = 0.2) => {
      const p = at(x * wide * s, y, z);
      p.z = Math.max(p.z, WINDOW);
      return this.aim(this.has, p, way(-lean * s, 1, tilt), way(-0.1 * s, tilt, -1));
    };
    return { rim: this.rim(), up: put(0.15, -0.15, -0.31, -0.35, 0.3), near: put(0.135, -0.075, -0.34, 0.3), far: put(0.115, -0.036, -0.445, 0.02), out: put(0.12, -0.042, -0.42, 0.1) };
  }
  /** It trembles for a moment where it stops. */
  jolt(n) {
    const t = this.t - this.hit;
    if (t < 0 || t > 0.6) return;
    const a = Math.exp(-t * 8.5) * Math.sin(t * 46);
    n.p.x -= a * 0.007;
    n.q.multiply(new THREE.Quaternion().setFromAxisAngle(HINGE, a * 0.055));
  }
  /** While it is there for others to see. */
  get out() {
    return this.on && this.step > 1 && !this.steps[this.step].back;
  }
  update(dt) {
    if (!this.on) return;
    this.go(dt);
    if (this.t >= this.end) this.back();
  }
}

export class Moutza {
  /** left, right: the fingers of the two hands. */
  constructor(game, left, right) {
    this.g = game;
    this.hands = game.cabin.palms = [new Palm(game, 0, left), new Palm(game, 1, right)];
    this.hands[1].given = this.hands[0].given = () => this.given();
    this.wish = this.word = 0;
    this.greets = new Greets(game); // where they take it for something else
  }
  /** Some palm is out there. */
  get out() {
    return this.hands.some((h) => h.out);
  }
  /** How far the driver looks to the left. */
  get yaw() {
    return this.g.car.h - (this.g.car.gaze ?? this.g.car.h);
  }
  /** Whether there is anybody it could be meant for: only the one in the back wants to know. */
  anybody() {
    const { car, traffic } = this.g, way = car.h - this.yaw;
    return traffic.cars.some((c) => {
      const dx = c.x - car.x, dz = c.z - car.z, d = Math.hypot(dx, dz), cs = Math.cos(way), sn = Math.sin(way);
      return d < BEHIND || (d < NEAR && Math.abs(Math.atan2(dz * cs - dx * sn, dx * cs + dz * sn)) < WIDE);
    });
  }
  /** Whoever asks again while one is up gets the other one too. */
  ask() {
    this.wish = LATE;
  }
  /** The hand for it: 0 the left one, 1 the right one, -1 if both have something else to do. */
  pick() {
    const { cabin } = this.g, busy = [cabin.leftBusy, cabin.rightBusy], first = this.yaw > LEFT ? 0 : 1;
    return !busy[first] ? first : !busy[1 - first] ? 1 - first : -1;
  }
  given() {
    const { fares, record } = this.g, R = fares.ride, both = this.hands.every((h) => h.on);
    this.both = both;
    this.met = this.anybody();
    record.use('palm');
    this.greets?.given();
    if (R && this.heard !== R && Math.random() < OFTEN) this.word = WORD[1];
  }
  /** What the one in the back has to say to it. */
  remark() {
    const { ride } = this.g.fares;
    if (ride && this.hands[1].remark(ride.tourist ? MOUTZA_ABROAD : MOUTZA_LINES)) (this.heard = ride), (this.word = 0);
  }
  /** After the cabin has set itself up for this picture. */
  update(dt, playing) {
    if (!playing) return;
    this.greets?.update(dt);
    if ((this.wish -= dt) > 0) this.raise();
    for (const h of this.hands) h.update(dt);
    if (this.word > 0 && (this.word -= dt) < WORD[1] - WORD[0]) this.remark();
  }
  raise() {
    const { fingers } = this.hands[0], { drinker } = this.g.cabin;
    if (!fingers.ready) return fingers.hurry(RUSH), void (this.wish = LATE); // those of before (clay/fingers.js) are not there from the start
    const k = this.pick();
    if (k < 0) return drinker?.on ? drinker.hurry() : undefined;
    this.wish = 0;
    this.hands[k].begin();
  }
}
