// A funeral on its way: a long dark car with a wreath on its roof, slowly, and two to four behind it with their lamps lit. Nobody hoots near it. How it comes about: convoy.js.
// It really goes to a cemetery: past the driver, and on towards the one that is nearest.
import { CITY } from '#here';
import { Convoy } from './convoy.js';
import { HEARSE, LENS, MOURNERS, VAN } from './flow.js';

const HOPS = 24; // streets that they have agreed on
const MEETS = 45, SOON = 110, PACE = 4.5; // how near its way has to lead to where the driver will be by then, in metres, within so many seconds, at so many m/s
const ON = 900, NEAR = 250; // metres from the driver on towards the cemetery that they know the way for: to look for one across the whole city would take too long in a step of the server. And how near it nobody comes from the other side any more
const AWRY = 1.1; // radians to each side of the way there from which they may come
const PLAN = {
  name: 'hearse', seed: 89, look: HEARSE, many: [2, MOURNERS], apart: 9.5, lead: { kind: VAN, eager: 0.5, len: LENS[VAN] },
  hours: [9, 17],
  met: 0.37, // in a model with a driver at 25 km/h who turns off anywhere 115 of 142 found a place in time, and 52 came within 80 metres
};

/** The cemetery that is nearest to a place: [x, z], and how far it is. */
export function rest(x, z, all = CITY.cemeteries || []) {
  let best = null, least = Infinity;
  for (const q of all) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < least) (least = d), (best = q); }
  return best && { x: best[0], z: best[1], d: least };
}

export class Funeral extends Convoy {
  constructor(flow) { super(flow, PLAN); }
  /** They come from the side of the driver on which the cemetery is not. */
  side(p) {
    const to = rest(p.x, p.z);
    return !to || to.d < NEAR ? super.side() : Math.atan2(p.z - to.z, p.x - to.x) + (Math.random() * 2 - 1) * AWRY;
  }
  /** Past where the driver will be by then, and on towards the cemetery. */
  way(p, L, first) {
    const { nav } = this.flow, to = rest(p.x, p.z), streets = (e) => e.main && e.cls <= 4, at = [0, 0, 0, 0], vx = Math.cos(p.h) * (p.v || 0), vz = Math.sin(p.h) * (p.v || 0);
    if (!to) return null;
    const [x, z] = L.at(first, at), soon = Math.min(30, Math.hypot(p.x - x, p.z - z) / (PACE + (p.v || 0)));
    const met = nav.nearest(p.x + vx * soon, p.z + vz * soon, 120, streets), k = Math.min(1, ON / to.d), end = met && nav.nearest(met.x + (to.x - met.x) * k, met.z + (to.z - met.z) * k, 400, streets);
    if (!end) return null;
    const leg = (e, s, dir, goal) => { const [, , dx, dz] = nav.at(e, s, 1), w = nav.route({ e, s }, Math.atan2(dz * dir, dx * dir), goal); return w?.legs[0].dir === dir ? w.legs : null; };
    const a = leg(L.e, L.dir > 0 ? first : L.e.len - first, L.dir, met);
    if (!a || a.length < 2) return null;
    let meets = false, t = 0;
    for (const [i, { e, dir }] of a.entries()) for (let s = i ? 0 : first; s < e.len && !meets && t < SOON; s += 10, t += 10 / PACE) { const [x, z] = nav.at(e, s, dir); meets = Math.hypot(x - p.x - vx * t, z - p.z - vz * t) < MEETS; }
    const b = meets && leg(met.e, met.s, a.at(-1).dir, end);
    return b ? [...a, ...b.slice(1)].slice(0, HOPS).flatMap(({ e, dir }) => [e.i, dir]) : null;
  }
}
