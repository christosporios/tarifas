// A few cars on their way together: a wedding (wedding.js) or a funeral (hearse.js). They are ordinary cars in every other way: they wait at the lights, and the traffic drives round them.
// When one sets out, and near whom, follows from the city's clock, as for the refuse lorry (`Rubbish` in errands.js): each thread of the city comes to the same answer, and the one whose driver it is sends it.
// The cars know from the start which streets they take, so they need not see each other, also when some of them are already in the next thread. The pages know them by their looks: nothing else is said about them.
import { rnd } from '../../tools/grid.mjs';
import { dayAt } from './clock.js';
import { place } from './errands.js';
import { called, SELDOM } from './seldom.js';

const SLOT = 60; // seconds
const TRIES = 40, AGAIN = 1; // seconds for which a place is looked for, and from one look to the next
const FROM = 60, TO = 320; // metres from the driver
const LONG = 4.7;

/** Days of the city on which there are funerals. On the others there are weddings, so that nobody ever sees one of each. By chance, because a day takes an hour: whoever always plays at the same one would only know one of them. */
export const mourning = (ms) => rnd(dayAt(ms), 5, 71) < 0.5;

export class Convoy {
  /** name: in SELDOM. seed: of its own chance. hours: from when to when. met: of all that are to set out, so many do and are met. look: of the first car, and the others count on from there. many: how many follow, at least and at most. lead: what the first car is like. apart: metres from car to car. */
  constructor(flow, plan) {
    Object.assign(this, { flow, plan, slot: null, who: null, next: 0 });
  }
  update(hour, drivers) {
    const { time } = this.flow, { name, seed, hours: [first, last], met, many: [few, most] } = this.plan, slot = Math.floor(time / SLOT);
    if (slot !== this.slot) {
      const all = drivers.filter((p) => p.here !== false).map((p) => p.id).sort(), share = ((all.length * SLOT) / 3600) * (SELDOM[name] / met) * (24 / (last - first)) * 2; // every other day
      (this.slot = slot), (this.next = 0);
      this.who = all.length && (called(name) || (hour >= first && hour < last && mourning(time * 1000) === (name === 'hearse') && rnd(slot, 1, seed) < share)) ? all[Math.floor(rnd(slot, 2, seed) * all.length)] : undefined;
    }
    if (this.who === undefined || time < this.next || time - slot * SLOT > TRIES) return;
    this.next = time + AGAIN;
    const p = drivers.find((d) => d.id === this.who);
    if (p && this.flow.home(p) && this.send(p, drivers, few + Math.floor(rnd(slot, 3, seed) * (most - few + 1)))) this.who = undefined;
  }
  /** Out of sight, in a street that is long enough for all of them, on a way that comes by the driver. */
  send(p, drivers, many) {
    const { flow, plan: { look, lead, apart } } = this, { nav } = flow, long = lead.len ?? LONG, need = many * apart + long + 4, at = [0, 0, 0, 0];
    for (let k = 0; k < 8; k++) {
      const a = this.side(p), d = FROM + Math.random() * (TO - FROM);
      const e = nav.nearest(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, 45, (e) => e.main && e.cls > 1 && e.cls <= 4 && e.len > need && !nav.shut.has(e, 100))?.e;
      if (!e) continue;
      for (const dir of e.one ? [1] : Math.random() < 0.5 ? [1, -1] : [-1, 1]) {
        const { n, lo, hi } = flow.lanes(e, dir);
        if (!n || hi < lo || !flow.mine(e, dir) || !flow.leads(e, dir)) continue;
        const L = flow.lane(e, dir, hi), first = L.len - long / 2 - 1.6, spots = Array.from({ length: many + 1 }, (_, i) => first - i * apart - (i ? (long - LONG) / 2 : 0));
        if (L.len < need || !spots.every((s) => { const [x, z] = L.at(s, at); return !flow.watched(x, z, drivers) && !flow.around(x, z).some((q) => Math.hypot(q.x - x, q.z - z) < (q.len + long) / 2 + 4.4); })) continue;
        const tour = this.way(p, L, first);
        if (!tour) continue;
        spots.forEach((s, i) => place(flow, L, s, { kind: i ? Math.floor(Math.random() * 2) : lead.kind, look: look + i, tour: [...tour], eager: i ? 1.12 : lead.eager, think: Math.random() }));
        return true;
      }
    }
    return false;
  }
  /** In which direction from the driver they may set out. */
  side() { return Math.random() * 6.283; }
}
