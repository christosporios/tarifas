import { HALF, LENS, POLICE } from './flow.js';

// A nearby driver in the same direction makes space using Flow's normal
// clearance checks. Oncoming traffic, intersections and other decks keep moving.
export function room(c, part) {
  if (!part.lane || c.halt || c.pass !== null || c.slip !== null || c.kind > 2 || Math.abs((c.deck || 0) - this.deck) > 1.8) return false;
  const dx = c.x - this.x, dz = c.z - this.z;
  if (Math.abs(dx) > 58 || Math.abs(dz) > 58) return false;
  const cs = Math.cos(this.h), sn = Math.sin(this.h), ahead = dx * cs + dz * sn;
  return ahead > -5 && ahead < 56 && Math.abs(dz * cs - dx * sn) < 5.4 && Math.cos(c.h - this.h) > .78;
}

// Follow the road the cab actually drove, including ramps and corners. Keep a
// short distance-indexed trail even before a stop so the car can approach from behind.
export class Pursuit {
  trail = [];
  distance = 0;
  unit = null;

  update(dt, car, patrol, nav) {
    const { trail } = this;
    const { x, z, deck = 0 } = car;
    const tail = trail.at(-1);
    let step = tail ? Math.hypot(x - tail.x, z - tail.z) : 0;
    if (step > 12) {
      trail.length = 0;
      this.unit = null;
      step = 0;
    }
    const distance = this.distance + step;
    if (!trail.length || step >= 1) {
      this.distance = distance;
      trail.push({ x, z, deck, distance });
      if (trail.length > 80) trail.shift();
    }
    if (!patrol.active) return this.unit = null;
    const ticket = patrol.phase === 'ticket';
    const target = ticket || patrol.holds || patrol.still ? 6.8 : patrol.phase === 'order' ? 16 : 9;
    if (!this.unit) {
      // A stop immediately after spawning may have no trail yet. Stay on
      // the same road, never extrapolate a straight line through a building.
      if (distance - trail[0].distance < 7) {
        const near = nav.under(car, 12, e => e.cls <= 5);
        if (!near) return null;
        const { e, s } = near;
        const [, , dx, dz] = nav.at(e, s);
        const dir = dx * Math.cos(car.h) + dz * Math.sin(car.h) < 0 ? -1 : 1;
        const back = Math.min(20, dir > 0 ? s : e.len - s);
        if (back < 7) return null;
        const [u, v] = nav.at(e, s - dir * back);
        trail.unshift({ x: u + x - near.x, z: v + z - near.z, deck, distance: distance - back });
      }
      this.unit = { room, kind: 0, look: POLICE, len: LENS[0], hw: HALF[0], lights: 1, blink: 0,
        v: Math.abs(car.v), distance: Math.max(distance - 32, trail[0].distance) };
    }
    const c = this.unit, was = c.distance;
    const next = Math.min(distance - target, was + dt * (Math.abs(car.v) + 6));
    c.distance = Math.max(trail[0].distance, was, next);
    let i = trail.length - 1;
    while (i > 1 && trail[i - 1].distance > c.distance) i--;
    const a = trail[i - 1], b = trail[i];
    const t = (c.distance - a.distance) / (b.distance - a.distance);
    c.x = a.x + (b.x - a.x) * t;
    c.z = a.z + (b.z - a.z) * t;
    c.deck = a.deck + (b.deck - a.deck) * t;
    c.h = Math.atan2(b.z - a.z, b.x - a.x);
    c.brake = +(patrol.holds || car.braking || c.distance === was);
    c.v = dt ? (c.distance - was) / dt : 0;
    c.siren = !ticket;
    // A U-turn or backing up can put the taxi back onto its own trail.
    return Math.hypot(c.x - x, c.z - z) < 5 ? null : c;
  }
}
