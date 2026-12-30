// A wedding on its way: a dark car with white ribbons, and three to five behind it, and all of them hoot. How it comes about: convoy.js.
import { Convoy } from './convoy.js';
import { BRIDE, GUESTS } from './flow.js';

const MEETS = 40, SOON = 55, PACE = 5.5; // how near its way has to lead to where the driver will be by then, in metres, within so many seconds, at so many m/s
const HOPS = 16; // streets that they have agreed on
const PLAN = {
  name: 'wedding', seed: 83, look: BRIDE, many: [3, GUESTS], apart: 9.5, lead: { kind: 0, eager: 0.72 },
  hours: [11, 23], // in which people get married
  met: 0.5, // in a model with a driver at 25 km/h 14 of 24 found a place in time, and 12 of those came within 80 metres
};

export class Wedding extends Convoy {
  constructor(flow) { super(flow, PLAN); }
  /** Any way that comes by the driver. */
  way(p, L, first) {
    const { flow } = this, vx = Math.cos(p.h) * (p.v || 0), vz = Math.sin(p.h) * (p.v || 0), at = [0, 0, 0, 0], tour = [], lead = flow.make(L, first, { look: BRIDE });
    let meets = false, t = 0;
    for (let on = L; on && tour.length < HOPS * 2; on = flow.after(on, lead)) {
      tour.push(on.e.i, on.dir);
      for (let s = on === L ? first : 0; s < on.len && !meets && t < SOON; s += 15, t += 15 / PACE) { const [x, z] = on.at(s, at); meets = Math.hypot(x - p.x - vx * t, z - p.z - vz * t) < MEETS; }
    }
    return meets ? tour : null;
  }
}
