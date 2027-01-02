// The driver crosses themself whenever the cab passes a church, as many in Athens do: forehead, belly, right shoulder, left shoulder. It is only for the eye, and the hand is in front of the road: so only while nothing comes up there, and it goes back to the wheel when something does.
import { Ahead } from './aid.js';
import { joints, PIVOT } from './fingers.js';
import { V } from './kit.js';
import { CROSS_LINES } from './lines.js';
import { frame, Loose } from './loose.js';
import { turn } from '../side.js';

const NEAR = 22; // metres from its walls: the churches of this street, not of the one behind
const FORGET = 170; // and from there on it counts as another time
const TIMES = 3; // at a standstill. Whoever drives does it once: three of them take seven seconds
const STANDS = 0.5; // m/s
const LOOKS = 0.3; // seconds from one look at the road to the next
const LONG = 3.5, SOON = 1.6; // seconds in which there has to be nothing in the way for it to begin, and to go on
const SCRAPE = 1; // m/s: whatever we would touch harder than that is in the way

export class Cross extends Loose {
  /** first: the fingers of the hand that is the left one in the game. One crosses oneself with the right hand, and where the picture is turned round (src/side.js) that is this one, the one beside the door. The other hand gets its fingers here as well: `inner`. */
  constructor(game, first) {
    const k = turn() < 0 ? 0 : 1;
    super(game, k, k ? first : null, k ? undefined : first);
    this.inner = k ? this.fingers : new game.cabin.hold.Fingers(game.cabin.hands[1], this.few, first);
    const tips = joints('cross', 0).at[3].clone().add(joints('cross', 1).at[3]).multiplyScalar(0.5);
    this.has = frame(tips, tips.clone().sub(PIVOT), V(1, 0, 0)); // the tips, the way there from the wrist, and the palm
    this.done = new Set(); // churches that have had theirs
    this.wait = 4;
    this.ahead = new Ahead(game.city, game.nav);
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
  /** Can the driver do without seeing much for so many seconds? The street goes straight on, and nobody and nothing is where we would be by then. does: what they do at the wheel. */
  clear(secs, does, wet, movers) {
    const { car, nav } = this.g, c = Math.cos(car.h), s = Math.sin(car.h);
    if (Math.abs(car.v) < STANDS) return !(does.gas > 0.2);
    if (car.v < 0 || does.brake > 0.2 || does.hand || Math.abs(car.steer) > 0.2 || Math.abs(car.lateral) > 2.6) return false;
    for (let d = 4; d < car.v * secs; d += 4) if (nav.offRoad(car.x + c * d, car.z + s * d)) return false;
    return !this.ahead.look(car, does, wet, movers, secs, SCRAPE);
  }
  /** Back to the wheel, and quickly. */
  leave() {
    const S = this.steps;
    if (S[this.step].back) return;
    S.at(-1).secs = 0.5;
    this.times = 0; // nobody has seen three
    this.cut(S.length - 1);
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
    // worked out for the hand on the side of z, and the other way round for the other one: `right` is the shoulder beside the hand, which comes first
    const f = this.face(), s = this.k ? 1 : -1, at = (x, y, z) => f.at(x * s, y, z), way = (x, y, z) => f.way(x * s, y, z), E = this.g.cabin.camera.position, on = (x, y, z) => V(E.x + x, E.y + y, E.z + z * s), to = (x, y, z) => V(x, y, z * s), P = {};
    P.brow = this.aim(this.has, at(0.002, 0.052, -0.085), way(-0.42, 0.62, 0.42), way(-0.15, -0.5, 0.85));
    P.belly = this.aim(this.has, on(0.27, -0.215, 0.0), to(-0.72, -0.12, -0.6), to(-0.5, -0.7, 0.35));
    P.right = this.aim(this.has, on(0.25, -0.125, 0.125), to(-0.5, 0.72, 0.1), to(-0.85, -0.45, 0.1));
    P.left = this.aim(this.has, on(0.25, -0.13, -0.125), to(-0.5, 0.38, -0.72), to(-0.8, -0.35, 0.45));
    P.rim = this.rim();
    return P;
  }
  /** After the cabin has set itself up for this picture. */
  update(dt, playing, does, wet, movers) {
    if (!playing) return;
    if (this.on) {
      if ((this.since += dt) > LOOKS) {
        this.since = 0;
        if (!this.clear(SOON, does, wet, movers) || (this.times > 1 && this.g.car.v > STANDS)) this.leave();
      }
      this.go(dt);
      if (this.t < this.end) return;
      this.back();
      this.wait = 5;
      this.word = Math.random() < 0.4 ? 1.2 : 0;
      return;
    }
    if (this.word > 0 && (this.word -= dt) <= 0 && this.g.fares.ride !== this.heard && this.remark(CROSS_LINES)) this.heard = this.g.fares.ride; // once a ride is enough
    if ((this.wait -= dt) > 0 || !(this.fingers.twin ?? this.fingers).ready) return;
    this.wait = 0.2;
    const q = this.church(), { car, cabin, record } = this.g;
    if (!q || !this.steady(3.6) || cabin.rightBusy || (!this.k && cabin.leftBusy) || !this.clear(LONG, does, wet, movers)) return;
    this.done.add(q);
    this.times = cabin.smoker.on || car.v > STANDS ? 1 : TIMES;
    this.since = 0;
    record.use('cross');
    this.begin();
  }
}
