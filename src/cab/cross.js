// The driver crosses themself whenever the cab passes a church, as many in Athens do, and once when a funeral comes by: forehead, belly, right shoulder, left shoulder. It is only for the eye.
import { joints, PIVOT } from './fingers.js';
import { V } from './kit.js';
import { CROSS_LINES } from './lines.js';
import { frame, Loose } from './loose.js';

const NEAR = 22; // metres from its walls: the churches of this street, not of the one behind
const FORGET = 170; // and from there on it counts as another time
const TIMES = 3;

export class Cross extends Loose {
  /** twin: the fingers of the left hand. */
  constructor(game, twin) {
    super(game, 1, twin);
    const tips = joints('cross', 0).at[3].clone().add(joints('cross', 1).at[3]).multiplyScalar(0.5);
    this.has = frame(tips, tips.clone().sub(PIVOT), V(1, 0, 0)); // the tips, the way there from the wrist, and the palm
    this.done = new Set(); // churches that have had theirs
    this.wait = 4;
  }
  /** The church the cab is passing, if any. */
  church() {
    const { car, nav } = this.g, c = Math.cos(car.h), s = Math.sin(car.h);
    let best = null;
    for (const q of nav.churches) {
      const dx = q[0] - car.x, dz = q[1] - car.z, d = Math.hypot(dx, dz);
      if (d > FORGET) this.done.delete(q);
      else if (!this.done.has(q) && d - q[2] < NEAR + Math.min(14, Math.abs(car.v)) && dx * c + dz * s > -q[2]) best ??= q; // not one that lies behind already
    }
    return best;
  }
  plan() {
    const S = (this.steps = []), add = (secs, to, bend, more) => S.push({ secs, to, bend, ...more });
    add(0, 'rim', 'grip');
    add(0.85, 'brow', 'cross', { leave: true });
    for (let i = 0; i < this.times; i++) {
      if (i) add(0.42, 'brow', 'cross');
      add(0.1, 'brow', 'cross');
      add(0.36, 'belly', 'cross');
      add(0.07, 'belly', 'cross');
      add(0.32, 'right', 'cross');
      add(0.07, 'right', 'cross');
      add(0.32, 'left', 'cross');
      add(0.09, 'left', 'cross');
    }
    add(0.85, 'rim', 'grip', { back: true });
  }
  /** The body stays where it is when the head turns. A little further forward than in life, or nobody would see it from in here. */
  places() {
    const { at, way } = this.face(), E = this.g.cabin.camera.position, on = (x, y, z) => V(E.x + x, E.y + y, E.z + z), P = {};
    P.brow = this.aim(this.has, at(0.002, 0.052, -0.085), way(-0.42, 0.62, 0.42), way(-0.15, -0.5, 0.85));
    P.belly = this.aim(this.has, on(0.27, -0.215, 0.0), V(-0.72, -0.12, -0.6), V(-0.5, -0.7, 0.35));
    P.right = this.aim(this.has, on(0.25, -0.125, 0.125), V(-0.5, 0.72, 0.1), V(-0.85, -0.45, 0.1));
    P.left = this.aim(this.has, on(0.25, -0.13, -0.125), V(-0.5, 0.38, -0.72), V(-0.8, -0.35, 0.45));
    P.rim = this.rim();
    return P;
  }
  /** After the cabin has set itself up for this picture. */
  update(dt, playing) {
    if (!playing) return;
    if (this.on) {
      this.go(dt);
      if (this.t < this.end) return;
      this.back();
      this.wait = 5;
      this.word = !this.quiet && Math.random() < 0.4 ? 1.2 : 0;
      return;
    }
    if (this.word > 0 && (this.word -= dt) <= 0 && this.g.fares.ride !== this.heard && this.remark(CROSS_LINES)) this.heard = this.g.fares.ride; // once a ride is enough
    if ((this.wait -= dt) > 0 || !this.fingers.twin.ready) return;
    this.wait = 0.2;
    const late = this.g.street?.hearses?.by(NEAR), q = late && !this.done.has(late) ? late : this.church(), { car, cabin, record } = this.g;
    if (!q || Math.abs(car.steer) > 0.2 || Math.abs(car.lateral) > 2.6 || !this.steady(3.6) || cabin.rightBusy) return;
    this.done.add(q);
    this.times = cabin.smoker.on || q === late ? 1 : TIMES;
    this.quiet = q === late;
    record.use('cross');
    this.begin();
  }
}
