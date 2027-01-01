// A wedding on its way: a dark car with white ribbons, and three to five behind it, and all of them hoot. They are ordinary cars in every other way: they wait at the lights, and the traffic drives round them.
// When one sets out, and near whom, follows from the city's clock, as for the refuse lorry (`Rubbish` in errands.js): each thread of the city comes to the same answer, and the one whose driver it is sends it.
// The cars know from the start which streets they take, so they need not see each other, also when some of them are already in the next thread. The pages know them by their looks: nothing else is said about them.
import { rnd } from '../../tools/grid.mjs';
import { place } from './errands.js';
import { called, ours, SELDOM } from './seldom.js';

export const BRIDE = 1003, GUESTS = 5; // looks, after BLACK and POLICE in flow.js. A look has ten bits on its way to a page (wire.js)
export const weds = (look) => look >= BRIDE && look <= BRIDE + GUESTS;

const SLOT = 60, FIRST = 11, LAST = 23; // seconds, and the hours in which people get married
const TRIES = 40, AGAIN = 1; // seconds for which a place is looked for, and from one look to the next
const FROM = 60, TO = 320, MEETS = 40, SOON = 55, PACE = 5.5; // metres from the driver; and how near its way has to lead to where the driver will be by then, within so many seconds, at so many m/s
const APART = 9.5, HOPS = 16; // metres from car to car, and how many streets they have agreed on
const LONG = 4.7;
const MET = 0.5; // of all that are to set out so many do and are met: in a model with a driver at 25 km/h 14 of 24 found a place in time, and 12 of those came within 80 metres

export class Wedding {
  constructor(flow) {
    Object.assign(this, { flow, slot: null, who: null, next: 0 });
  }
  update(hour, drivers) {
    if (!ours()) return;
    const { time } = this.flow, slot = Math.floor(time / SLOT);
    if (slot !== this.slot) {
      const all = drivers.filter((p) => p.here !== false).map((p) => p.id).sort(), share = ((all.length * SLOT) / 3600) * (SELDOM.wedding / MET) * (24 / (LAST - FIRST));
      (this.slot = slot), (this.next = 0);
      this.who = all.length && (called('wedding') || (hour >= FIRST && hour < LAST && rnd(slot, 1, 83) < share)) ? all[Math.floor(rnd(slot, 2, 83) * all.length)] : undefined;
    }
    if (this.who === undefined || time < this.next || time - slot * SLOT > TRIES) return;
    this.next = time + AGAIN;
    const p = drivers.find((d) => d.id === this.who);
    if (p && this.flow.home(p) && this.send(p, drivers, 3 + Math.floor(rnd(slot, 3, 83) * 3))) this.who = undefined;
  }
  /** Out of sight, in a street that is long enough for all of them, on a way that comes by the driver. */
  send(p, drivers, many) {
    const { flow } = this, { nav } = flow, need = many * APART + LONG + 4, at = [0, 0, 0, 0], vx = Math.cos(p.h) * (p.v || 0), vz = Math.sin(p.h) * (p.v || 0);
    for (let k = 0; k < 8; k++) {
      const a = Math.random() * 6.283, d = FROM + Math.random() * (TO - FROM);
      const e = nav.nearest(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, 45, (e) => e.main && e.cls > 1 && e.cls <= 4 && e.len > need && !nav.shut.has(e, 100))?.e;
      if (!e) continue;
      for (const dir of e.one ? [1] : Math.random() < 0.5 ? [1, -1] : [-1, 1]) {
        const { n, lo, hi } = flow.lanes(e, dir);
        if (!n || hi < lo || !flow.mine(e, dir) || !flow.leads(e, dir)) continue;
        const L = flow.lane(e, dir, hi), first = L.len - 4, spots = Array.from({ length: many + 1 }, (_, i) => first - i * APART);
        if (L.len < need || !spots.every((s) => { const [x, z] = L.at(s, at); return !flow.watched(x, z, drivers) && !flow.around(x, z).some((q) => Math.hypot(q.x - x, q.z - z) < (q.len + LONG) / 2 + 4.4); })) continue;
        const tour = [], lead = flow.make(L, first, { look: BRIDE });
        let meets = false, t = 0;
        for (let on = L; on && tour.length < HOPS * 2; on = flow.after(on, lead)) {
          tour.push(on.e.i, on.dir);
          for (let s = on === L ? first : 0; s < on.len && !meets && t < SOON; s += 15, t += 15 / PACE) { const [x, z] = on.at(s, at); meets = Math.hypot(x - p.x - vx * t, z - p.z - vz * t) < MEETS; }
        }
        if (!meets) continue;
        spots.forEach((s, i) => place(flow, L, s, { kind: i ? Math.floor(Math.random() * 2) : 0, look: BRIDE + i, tour: [...tour], eager: i ? 1.12 : 0.72, think: Math.random() }));
        return true;
      }
    }
    return false;
  }
}
