// Vehicles with a purpose, among the others in the street: a black saloon that happens to go your way, and the scrap collector on his round.
// They drive wherever the traffic does: in the city server for everybody, or in the page.
import { rnd } from '../../tools/grid.mjs';
import { CITY } from '#here';
import { BLACK, REFUSE, TRUCK } from './flow.js';

/** The streets one cab has taken, and whoever is behind it. */
export class Trail {
  constructor(flow) {
    Object.assign(this, { flow, nav: flow.nav });
    this.taken = []; // { e, dir }
    this.tails = new Set();
  }
  /** A few times a second. */
  update(car) {
    this.follow(car);
    for (const c of this.tails) if (!this.flow.cars.includes(c)) this.tails.delete(c), (c.gone = true);
      else this.steer(c);
  }
  follow(car) {
    const { nav, taken } = this, hit = nav.under(car, 9, (e) => e.main && e.cls < 6);
    if (!hit) return;
    const { e, s } = hit, [, , dx, dz] = nav.at(e, s, 1), dot = dx * Math.cos(car.h) + dz * Math.sin(car.h), last = taken.at(-1);
    if (Math.abs(dot) < 0.85 || (s < 5 || s > e.len - 5) && e.len > 14) return; // inside a junction any street may be the nearest
    const dir = dot > 0 ? 1 : -1;
    if (last?.e === e && last.dir === dir) return;
    const from = dir > 0 ? e.a : e.b;
    if (last && (last.dir > 0 ? last.e.b : last.e.a) !== from) taken.length = 0; // a jump, or a turn on the spot
    taken.push({ e, dir });
    if (taken.length > 14) taken.shift();
  }
  /** Sets one on the cab's trail, far enough behind to have been there all along. */
  tail(car, back = 62) {
    const { nav, flow, taken: t } = this, last = t.at(-1);
    if (!last) return null;
    const hit = nav.under(car, 12, (e) => e === last.e);
    if (!hit) return null;
    let need = back - (last.dir > 0 ? hit.s : last.e.len - hit.s);
    for (let k = t.length - 1; k >= 0; k--) {
      const { e, dir } = t[k], { n, hi } = flow.lanes(e, dir);
      if (need < 0 && n && e.cls < 5 && !nav.shut.has(e)) {
        if (!flow.mine(e, dir)) return null; // whoever looks after that street has been asked as well
        const L = flow.lane(e, dir, hi), c = place(flow, L, Math.min(Math.max(-need, 2), L.len - 1), { look: BLACK, eager: 1.3, tail: true });
        if (c) this.tails.add(c);
        return c;
      }
      if (k) need -= t[k - 1].e.len;
    }
    return null;
  }
  drop(c) {
    this.tails.delete(c);
    this.flow.remove(c);
  }
  /** Keeps its route on the trail, or, once dismissed, off it. */
  steer(c) {
    const { nav, taken } = this;
    let i = c.i;
    if (!c.route[i].lane) i++;
    const L = c.route[i], at = L && taken.findLastIndex((t) => t.e === L.e && t.dir === L.dir), then = c.route[i + 2];
    if (!L || at < 0) return;
    const want = taken[at + 1];
    if (c.on !== L.e) (c.on = L.e), (c.hops = (c.hops ?? -1) + 1);
    if (!c.tail) {
      if (c.away || !then) return;
      // the next turning that is not yours
      const mine = want?.e ?? nav.nodes[L.node].out.find((o) => o.e.name === L.e.name && o.e !== L.e)?.e;
      if (then.e !== mine) return void (c.away = true);
      const o = nav.nodes[L.node].out.find((o) => o.e !== L.e && o.e !== mine && o.e.main && o.e.cls <= 4 && !nav.shut.has(o.e) && this.flow.lanes(o.e, o.dir).n && nav.nodes[o.to].out.some((q) => q.e !== o.e && q.e.main && q.e.cls <= 4));
      if (o) this.reroute(c, i, o), (c.away = true);
      return;
    }
    if (want && then?.e !== want.e && want.e.cls < 5 && !nav.shut.has(want.e)) this.reroute(c, i, want); // not into a closed street, it waits for you at the other end
  }
  reroute(c, i, { e, dir }) {
    const T = this.flow, L = c.route[i], { n, lo, hi } = T.lanes(e, dir);
    if (!n) return;
    T.leave(c, true);
    c.route.length = i + 1;
    const M = T.lane(e, dir, Math.min(Math.max(L.k, lo), hi));
    c.route.push(T.turn(L, M), M);
    T.plan(c);
  }
}

/** «Παλιατζής»: now and then, by day, one passes near a cab. Not in a city abroad (`scrap: false` in its city.js). */
export class Round {
  constructor(flow, wait = 60) {
    Object.assign(this, { flow, wait });
  }
  update(dt, car, hour, drivers) {
    if (CITY.scrap === false) return;
    const { flow } = this, { nav } = flow;
    if (this.truck) {
      if (!flow.cars.includes(this.truck)) (this.truck = null), (this.wait = 120 + Math.random() * 150);
      return;
    }
    if ((this.wait -= dt) > 0 || hour < 8 || hour > 20) return;
    this.wait = 1.5;
    if (flow.around(car.x, car.z).some((c) => c.kind === TRUCK)) return; // somebody else's
    // a quiet street round the corner
    const a = Math.random() * 6.283, d = 80 + Math.random() * 90, hit = nav.nearest(car.x + Math.cos(a) * d, car.z + Math.sin(a) * d, 40, (e) => e.main && (e.cls === 3 || e.cls === 4) && e.len > 30 && !nav.shut.has(e, 100));
    if (!hit) return;
    const e = hit.e, dir = e.one || Math.random() < 0.5 ? 1 : -1;
    const { n, lo } = flow.lanes(e, dir);
    if (!n || !flow.mine(e, dir) || !flow.leads(e, dir)) return; // at the end of a dead end it would stand across the street for good
    const L = flow.lane(e, dir, lo), [x, z] = L.at(L.len / 2, [0, 0, 0, 0]);
    if (!drivers.some((p) => flow.seen(x, z, p))) this.truck = place(flow, L, L.len / 2, { kind: TRUCK, look: Math.floor(Math.random() * 3), eager: 0.42 });
  }
}

const SLOT = 150, EVERY = 900, DAY = 0.35, SETS_OUT = 60; // seconds: so often one may set out somewhere in the city, so long a driver on their own waits for the next, how much rarer they are by day, and for so long it looks for a place to begin
const SHIFT = 200; // seconds that it goes from bin to bin; after that it is a slow lorry on its way home, and gone once nobody looks
/** The refuse lorry: one or two in the whole city, however many are driving, most of them at night. When one sets out, and near whom, follows from the city's clock: each thread of the city (server/quarter.ts) comes to the same answer, and the one whose driver it is sends it. */
export class Rubbish {
  constructor(flow) {
    Object.assign(this, { flow, slot: null, who: null, next: 0 });
  }
  update(hour, drivers) {
    const { flow } = this, { nav, time } = flow, slot = Math.floor(time / SLOT);
    if (!nav.bins) return; // a page on its own does not know them
    if (slot !== this.slot) {
      const all = drivers.filter((p) => p.here !== false).map((p) => p.id).sort();
      (this.slot = slot), (this.next = 0);
      this.who = rnd(slot, 1, 77) < Math.min(1, (all.length * SLOT) / EVERY) * (hour > 22 || hour < 7 ? 1 : DAY) ? all[Math.floor(rnd(slot, 2, 77) * all.length)] : null;
    }
    if (this.who === null || time < this.next || time - slot * SLOT > SETS_OUT) return;
    this.next = time + 0.5;
    const p = drivers.find((d) => d.id === this.who);
    if (!p || !flow.home(p)) return;
    let there = false;
    flow.eachNear(p.x, p.z, 400, (c) => (there ||= c.kind === REFUSE));
    if (there || this.send(p, drivers)) this.who = null;
  }
  /** Rather ahead of them than behind, before a set of bins, in a street that leads on. */
  send(p, drivers) {
    const { flow } = this, { nav } = flow;
    for (let k = 0; k < 4; k++) {
      const a = p.h + (Math.random() - 0.5) * 2.6, d = 90 + Math.random() * 170;
      const e = nav.nearest(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, 40, (e) => e.main && e.cls > 1 && e.cls <= 4 && e.len > 30 && !nav.shut.has(e, 100))?.e;
      if (!e) continue;
      for (const dir of e.one ? [1] : Math.random() < 0.5 ? [1, -1] : [-1, 1]) {
        const { n } = flow.lanes(e, dir);
        if (!n || !flow.mine(e, dir) || !flow.leads(e, dir)) continue;
        const L = flow.lane(e, dir, n - 1), [q] = flow.skips(L);
        if (!q) continue;
        const s = Math.max(5, q.s - 25), [x, z] = L.at(s, [0, 0, 0, 0]);
        if (!flow.watched(x, z) && place(flow, L, s, { kind: REFUSE, v: 3, shift: flow.time + SHIFT, think: Math.random() })) return true;
      }
    }
    return false;
  }
}

/** Null if somebody is already standing there. */
function place(flow, L, s, o) {
  const c = flow.make(L, s, { v: L.v * 0.6, ...o });
  if (flow.around(c.x, c.z).some((q) => Math.hypot(q.x - c.x, q.z - c.z) < (c.len + q.len) / 2 + 4.4)) return null;
  flow.plan(c);
  flow.add(c);
  return c;
}
