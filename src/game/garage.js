// Which cabs a driver has and what is on them. Kept in the browser and sent to our server like the rest of what they bought (bought.js, save.js).
import { bought, FREE } from './bought.js';
import { CARS, carOf, FITS, fitOf, GIFT, told } from './cars.js';
import { packed, SIDES, valid } from './dents.js';

const STORE = 'tarifas-car', FIRST = CARS[0].id;

export class Garage {
  constructor() {
    this.reset();
    try {
      const { cars = [], car, low = 0, own = [], on = {}, dents = {} } = JSON.parse(localStorage.getItem(STORE)) || {};
      for (const id of cars) if (carOf(id)?.price) this.cars.add(id);
      for (const what of own) if (fitOf(...String(what).split(':'))?.price) this.own.add(what);
      for (const { id } of CARS) for (const kind in FITS) if (on[id]?.[kind] && this.owns(kind, on[id][kind])) this.fits(id)[kind] = on[id][kind];
      for (const { id } of CARS) if (valid(dents[id])) this.hurt[id] = dents[id];
      if (this.has(car)) (this.car = car), (this.picked = true);
      if (low > 0) this.low = low;
    } catch {}
  }
  reset() {
    this.cars = new Set([FIRST]); // those they have driven for
    this.car = FIRST; // the one they drive without the pass. With it, that is the one that comes with it
    this.low = 0; // until when the pass runs during which they would rather drive `car`, or 0
    this.picked = false; // whether they have ever chosen one
    this.own = new Set(); // 'wheels:gold' and the like
    this.on = {}; // by car, and then by kind
    this.hurt = {}; // and what crashes have left on it, as `dents` gives it: it stays with that car, whichever they drive meanwhile
  }
  fits(id) { return (this.on[id] ??= {}); }
  /** pass: whether the finer pass runs. */
  has(id, pass = false) { const c = carOf(id); return !!c && !c.looks && (c.pass ? !!pass : this.cars.has(id)); }
  /** The car they are in. */
  now(pass = false) { return pass && !this.low ? GIFT : this.car; }
  /** until: when their pass runs out, or 0. A new one puts them into its own car again, whatever they drove during the last; one that is only made longer changes nothing. now: the city's clock. */
  runs(until, now) {
    if (!this.low || until <= now || until === this.low) return;
    this.low = this.low > now ? until : 0;
    this.save();
  }
  owns(kind, id) {
    const f = fitOf(kind, id);
    if (!f) return false;
    if (f.gift) return bought.has.has(f.gift);
    return !f.price || this.own.has(`${kind}:${id}`) || Object.entries(FREE).some(([gift, is]) => is[0] === kind && is[1] === id && bought.has.has(gift));
  }
  /** What there is of a kind for this driver: all but what others have from us. */
  all(kind) { return FITS[kind].all.filter(([id, , , gift]) => !gift || this.owns(kind, id)); }
  /** Some things have come from us. What goes on a cab goes on their cab at once, unless they have chosen something else for that place. */
  given(ids) {
    for (const id of ids) for (const car of FREE[id] ? [this.car, GIFT] : []) { // the one of the pass as well: it may be that one they are in
      const [kind] = FREE[id];
      if (this.look(car).on[kind] === FITS[kind].all[0][0]) this.put(car, ...FREE[id]);
    }
  }
  /** It has been paid for. */
  buy(id, until) { this.cars.add(id), this.take(id, until); }
  /** until: when their pass runs out, or 0. */
  take(id, until = 0) {
    if (!this.has(id, !!until)) return;
    this.picked = true;
    if (carOf(id).pass) this.low = 0;
    else (this.car = id), (this.low = until);
    this.save();
  }
  buyFit(kind, id) { if (fitOf(kind, id)?.gift) return; this.own.add(`${kind}:${id}`), this.save(); }
  put(car, kind, id) { if (this.owns(kind, id)) (this.fits(car)[kind] = id), this.save(); }
  /** What crashes have left on a car: 0 to 2 for each of SIDES (dents.js). */
  dents(id) { return this.hurt[id] ?? SIDES.map(() => 0); }
  /** One more. False if that side looks no worse for it. */
  dent(id, side, level) {
    const all = [...this.dents(id)], i = SIDES.indexOf(side);
    if (all[i] >= level) return false;
    (all[i] = level), (this.hurt[id] = all), this.save();
    return true;
  }
  /** That side is as new, or 'all' of them. */
  mend(id, side = 'all') {
    const all = this.dents(id).map((l, i) => (side === 'all' || SIDES[i] === side ? 0 : l));
    if (all.some(Boolean)) this.hurt[id] = all;
    else delete this.hurt[id];
    this.save();
  }
  /** What a car looks like, as cars.js has it: { car, on, dents }, the last as one number and only where there are any. */
  look(id) { const dents = packed(this.hurt[id]); return { car: id, ...(dents && { dents }), on: Object.fromEntries(Object.keys(FITS).map((kind) => [kind, this.fits(id)[kind] || FITS[kind].all[0][0]])) }; }
  /** What the others are told of it and of its horn (licence.js), as a text so that one sees at once whether it is new. 'null': a cab that nobody has chosen or put anything on. With a car's name the one that they have seen so far would turn into another. */
  looks(id) { const is = told({ ...this.look(id), horn: bought.horn }); return this.picked || is.slice(1).some(Boolean) ? JSON.stringify(is) : 'null'; }
  clear() { this.reset(); try { localStorage.removeItem(STORE); } catch {} }
  save() {
    try { localStorage.setItem(STORE, JSON.stringify({ cars: [...this.cars].filter((id) => id !== FIRST), ...(this.picked && { car: this.car }), ...(this.low && { low: this.low }), own: [...this.own], on: this.on, ...(Object.keys(this.hurt).length && { dents: this.hurt }) })); } catch {}
  }
}
export const garage = new Garage();
