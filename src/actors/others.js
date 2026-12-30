// The other players' cabs. The city says ten times a second where they are; here they are drawn a moment late, on their way between two places we know.

import { heard as worn } from '../game/cars.js';
import { BOTH } from '../game/flow.js';
import { delay, easing, heard, settle, where } from './track.js';

export const FLAG = { ride: 1, brake: 2, left: 4, right: 8, horn: 16, palm: 32, fine: 64, idle: 128 }; // as in server/city.ts, which passes on the first six as they come
const FADE = 0.6; // seconds
const FAR = 30; // metres at once: put back on the road, not driven
const SOFT = 5, LOCKED = 3, APART = 6; // seconds after starting, seconds of pushing each other, metres until they are solid again
const NEAR = 650; // metres: beyond that nobody sees them

export class Others {
  /** looks: { len, paint } of the car they all drive. */
  constructor(clock, looks) {
    this.clock = clock;
    this.looks = looks;
    this.all = new Map(); // by licence
    this.fits = new Map(); // what their cabs look like, by licence as well: the city says that apart from where they are, and sooner or later
    this.near = []; // the ones to draw
    this.solid = []; // the ones to bump into
    this.apart = new Map(); // cabs that we drive through because we have crashed with them too often, by licence, and until when
    this.soft = SOFT;
  }
  /** The city says who those are, all of them each time: [licence, seconds]. */
  part(list) {
    this.apart = new Map(list.map(([licence, secs]) => [licence, this.clock.now + secs * 1000]));
  }
  /** We have just set off, or come back: nobody is in anybody's way for a moment. */
  start(licence) {
    this.mine = licence;
    this.soft = SOFT;
    this.all.delete(licence);
  }
  /** Nobody is out there any more, as far as we know. */
  clear() {
    for (const c of this.all.values()) c.gone ||= 1e-6;
  }
  fresh(licence, lag) {
    return {
      licence, track: [], lag, late: lag, ex: 0, ez: 0, eh: 0, x: 0, z: 0, h: 0, v: 0, vx: 0, vz: 0, hw: 0.9, kind: 0, taxi: true, ...this.looks,
      lights: 0, brake: 0, blink: 0, age: 0, locked: 0, through: false, ghost: false, idle: false, busy: false, gone: 0, fit: this.fits.get(licence),
    };
  }
  /** What the city says their cabs look like. all: it knows of no others. Without a `fit` a cab is drawn as it was before there was a garage. */
  dress({ of, all }) {
    if (all) this.fits.clear();
    for (const [licence, ...told] of of) { const fit = worn(told); fit ? this.fits.set(licence, fit) : this.fits.delete(licence); }
    for (const c of this.all.values()) c.fit = this.fits.get(c.licence);
  }
  /** Our driver does not want to hear them any more, nor to see what they think of others. */
  mute(licence, on = true) {
    const c = this.all.get(licence);
    if (c) c.muted = on;
  }
  /** What the city has just said about everybody, or only about those nearby: then whoever is not in it may just be far away. */
  hear({ now, cabs, near }) {
    const here = new Set();
    for (const [licence, x, z, h, v, flags, age] of cabs) {
      if (licence === this.mine) continue;
      here.add(licence);
      const t = now - age, late = delay(this.clock, t);
      let c = this.all.get(licence);
      if (!c || c.gone) this.all.set(licence, (c = this.fresh(licence, late)));
      c.idle = !!(flags & FLAG.idle);
      const last = c.track.at(-1);
      if (last && t <= last.t) continue; // we have heard this already
      c.late = Math.max(late, c.late - 1.5);
      if (flags & FLAG.horn && !c.horn) this.onHorn?.(c);
      c.horn = flags & FLAG.horn;
      if (flags & FLAG.palm && !c.palm && !c.muted) this.onPalm?.(c);
      c.palm = flags & FLAG.palm;
      c.busy = !!(flags & FLAG.ride);
      c.fine = !!(flags & FLAG.fine);
      c.brake = flags & FLAG.brake ? 1 : 0;
      c.blink = flags & FLAG.left && flags & FLAG.right ? BOTH : flags & FLAG.left ? -1 : flags & FLAG.right ? 1 : 0;
      const place = { t, x, z, h, v };
      if (!last || Math.hypot(x - last.x, z - last.z) > FAR) {
        c.track = [place];
        c.ex = c.ez = c.eh = 0;
        c.deck = undefined; // on a bridge or under it: see decks.js
        continue;
      }
      heard(c, place, this.clock.frame - c.lag);
    }
    if (!near) for (const c of this.all.values()) if (!here.has(c.licence)) c.gone ||= 1e-6;
  }
  /** away: nobody is at our own wheel, so nobody should be stuck behind us. */
  update(dt, car, away = false) {
    this.soft -= dt;
    this.near.length = this.solid.length = 0;
    for (const [licence, c] of this.all) {
      if (c.gone && (c.gone += dt) > FADE) {
        this.all.delete(licence);
        continue;
      }
      c.lag = easing(c.lag, c.late, dt);
      const p = where(c.track, this.clock.frame - c.lag), v = p.v;
      settle(c, p, dt);
      Object.assign(c, { vx: Math.cos(p.h) * v, vz: Math.sin(p.h) * v });
      c.age += dt;
      // two who cannot get past each other drive through each other in the end
      const d = Math.hypot(c.x - car.x, c.z - car.z);
      c.locked = c.struck ? c.locked + dt : Math.max(0, c.locked - dt * 0.5);
      c.struck = 0;
      if (c.locked > LOCKED) c.through = true;
      if (c.through && d > APART) (c.through = false), (c.locked = 0);
      if (this.apart.get(licence) > this.clock.now) c.through = true; // and once that is over, not before they are out of each other
      c.ghost = c.idle || c.through || c.gone > 0 || (d < APART && (this.soft > 0 || c.age < SOFT)) || (away && d < APART);
      if (d < NEAR) this.near.push(c);
      if (!c.ghost && d < 30) this.solid.push(c);
    }
  }
}
