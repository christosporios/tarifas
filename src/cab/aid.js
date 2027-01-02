// Whoever is new at the wheel and about to run into something, and does nothing about it: the cab brakes by itself, at the last moment, as new cars do. Whoever brakes or turns away is left alone.
// Half of new phone players crash within a minute of driving, more than half of those with a thumb on neither pedal, and the more they crash the more of them leave. Whether they stay longer with this is being tried on half of them since 27 Dec 2026, with the
// owner's yes: in their first three rides, and the log tells it apart (`brakes` and `braked` in lib/log.ts).
import { Car } from './drive.js';

export const RIDES = 3; // that somebody has it for
const FROM = 3; // metres a second. Slower than that nobody is held back: a cab that has stopped before something can still go up to it, or push
const HARD = 2.5; // m/s straight at it. Less than that is a scrape along it, or somebody ahead who drives almost as fast
const STOOD = 0.5; // and once it brakes it does so until it nearly stands
const SOON = 0.13; // seconds before it would be too late, and one picture more: some phones take a tenth of a second for it
const EVERY = 0.05; // seconds from one look to the next: each costs a phone a millisecond or two
const LONGER = [1.5, 5]; // and once it brakes, so many seconds and at least so many metres: until it nearly stands it does not lose sight of that thing, or it would let go again as soon as there is room, and roll into it
const SAME = 3; // metres: what is so near to where that one was is still the same
const STEP = 0.9; // metres from one look to the next. A cab is 1.8 wide, so nothing is thin enough to be missed
const PARTS = 4; // and where it touches something it looks as often again: a large step may end half way past a tree, which then seems to be only scraped
const TOUCH = 0.3; // m/s
const LONGEST = 0.3; // seconds: slowly it looks more often
const REACH = 12; // metres past the end of its way: a bus is that long

const OWN = { x: { writable: true }, z: { writable: true }, struck: { writable: true } }; // what is changed on the copy of somebody else
const pose = ({ x, z, h, v, side, yaw, steer, wheeling, held, turning, drift }) => ({ x, z, h, v, side, yaw, steer, wheeling, held, turning, drift });

/** Goes where the cab would go, and tells what it would run into there. */
export class Ahead extends Car {
  /** The first thing that is hit at `hard` m/s or more within so many seconds if nobody does anything but what they do now: { kind, speed: how fast we come at it, depth: how far we are in it by then, faster: how much we have to slow down not to touch it, in: seconds until we touch it, them: whom, if it moves, x, z: where we are then }, or null. */
  look(car, input, wet, movers, secs, hard) {
    const { deck, y, gear, manual, changing, rpm, tune, brakes, tyres, tuned, finer, dry } = car, near = [];
    Object.assign(this, pose(car), { deck, y, gear, manual, changing, rpm, tune, brakes, tyres, tuned, finer, dry, hard, met: null });
    const far = this.v * secs + REACH;
    for (const m of movers) if (Math.hypot(m.x - this.x, m.z - this.z) < far + Math.abs(m.v || 0) * secs) near.push(Object.create(m, OWN)); // the real ones do not hear of it
    const go = (from, to) => {
      for (const m of near) {
        const { x, z, h, v = 0 } = Object.getPrototypeOf(m);
        (m.x = x + Math.cos(h) * v * to), (m.z = z + Math.sin(h) * v * to);
      }
      this.touches = false;
      this.step(to - from, input, wet, near);
      if (this.met) this.met.in = to - this.met.depth / this.met.speed;
    };
    for (let t = 0; t < secs && !this.met; ) {
      const was = pose(this), from = t, to = Math.min(secs + 1e-3, t + Math.min(LONGEST, STEP / Math.max(this.v, 1)));
      go(from, to), (t = to);
      if (!this.touches) continue;
      Object.assign(this, was, { met: null });
      for (let k = 0; k < PARTS && !this.met; k++) go(from + ((to - from) * k) / PARTS, from + ((to - from) * (k + 1)) / PARTS);
    }
    return this.met;
  }
  hit(nx, nz, depth, kind, bounce, by, them = by) {
    const c = Math.cos(this.h), s = Math.sin(this.h), own = -((c * this.v - s * this.side) * nx + (s * this.v + c * this.side) * nz), v = them?.v || 0;
    const speed = Math.min(own, own + (v ? (Math.cos(them.h) * nx + Math.sin(them.h) * nz) * v : 0)); // of two who come at each other each can only stop for its own part
    if (own > TOUCH) this.touches = true;
    if (speed > this.hard && !(this.met?.speed > speed)) this.met = { kind, speed, depth, faster: Math.min(this.v, this.v - v * Math.cos((them?.h ?? 0) - this.h)), them: them && Object.getPrototypeOf(them), x: this.x, z: this.z };
  }
}

export class Aid {
  /** record: told of every time (`braked`). */
  constructor(car, record) {
    Object.assign(this, { car, record });
    this.ahead = new Ahead(car.city, car.nav);
    this.on = null; // what it is braking for
    this.since = 0; // seconds since it looked
  }
  /** What the cab does in this picture: what the driver wants (input), or it brakes. */
  drives(dt, input, wet, movers) {
    const { car, on } = this;
    if (!on && (this.since += dt) < EVERY) return input;
    this.since = 0;
    const late = (v, soon = SOON) => v / (2 * car.stops(wet)) + soon + Math.max(dt, on ? 0 : EVERY);
    const met = input.brake > 0.2 || input.hand || car.v < (on ? STOOD : FROM) ? null : this.ahead.look(car, input, wet, movers, late(car.v, on ? Math.max(LONGER[0], LONGER[1] / car.v) : SOON), on ? STOOD : HARD);
    const same = met && on && (met.them ? met.them === on.them : Math.hypot(met.x - on.x, met.z - on.z) < SAME);
    if (!met || (!same && met.in > late(met.faster))) return this.done(), input;
    this.on = { kind: met.kind, was: car.v, gas: input.gas > 0.2, secs: 0, ...on, them: met.them, x: met.x, z: met.z };
    this.on.secs += dt;
    return { ...input, gas: 0, brake: 1, alone: true };
  }
  done() {
    if (!this.on) return;
    const { kind, was, gas, secs } = this.on, kmh = (v) => Math.round(Math.abs(v) * 3.6);
    this.on = null;
    this.record.note('braked', { for: kind, was: kmh(was), kmh: kmh(this.car.v), secs: Math.round(secs * 10) / 10, ...(gas && { gas }) });
  }
}
