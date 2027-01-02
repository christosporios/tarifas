// What a driver has bought with what the passengers paid. The cabs and what is on them are in garage.js. Of the rest little comes from a shop: somebody comes to the window at a red light (seller.js), or sits in the back and
// owns a workshop (workshop.js), or one stops beside somebody who roasts chestnuts (chestnuts.js), or beside a grill (souvlaki.js), or a shop with bougatsa (bougatsa.js), or a café (coffee.js), or a kiosk (cigars.js). The garages have brakes, tyres, a stronger engine, the GPS, a POS (pos.js), the iron fan that the street seller has as well, a meter that runs too fast and horns (ui/bench.js). Only the map with every shop is bought on the map itself (ui/atlas.js). Like the money it is kept in the browser, goes to our server from there (save.js), and is gone when somebody starts all over.
import { painted } from './nails.js';

const STORE = 'tarifas-bought';
/** In euros of the game. */
export const PRICES = { tree: 3, magnet: 5, dog: 10, brakes: 40, tyres: 60, engine: 500, nuts: 2, gps: 90, souvlaki: 4, fringe: 12, leopard: 15, lights: 20, fan: 25, doily: 30, coffee: 5, cigar: 8, bougatsa: 3, atlas: 15, wheezy: 6, limo: 18, truck: 25, melody: 35, meter: 30, pos: 30 };
/** What a meter that somebody has been at shows for every euro of the fare. The passenger pays it and tips as for the honest one. What the police make of it is in check.js. */
export const RIGGED = 1.25;
const DEAREST = 7; // coffee: each costs a euro more than the one before, until it costs this
export const PIECES = 6; // chestnuts in a paper cone, and one of them is bad
export const CIGARS = 3; // in a box, and until the last of them is lit the driver smokes no cigarettes
export const BITES = 8, RIDES = 3; // in a souvlaki, and for how many rides the cab smells of it
export const LUCKY = 10; // rides for which the coin of a vasilopita brings luck
export const INSIDE = ['cream', 'cheese', 'mince']; // what there is in a bougatsa
export const SLICES = 8; // of a bougatsa, and its icing sugar lies about for as many rides as a souvlaki smells
const HEARD = 12; // remarks about either that are kept, so that none of them comes twice in a row
/** The horns among them (horns.js), and what the garage calls each. The first is the one that the cab came with. */
export const HORNS = { '': 'Του ταξί', wheezy: 'Βραχνή', limo: 'Λιμουζίνας', truck: 'Νταλίκας', melody: 'Κουκαράτσα' };
/** What it is called where the money is taken. */
export const NAMES = { tree: 'Δεντράκι', magnet: 'Μαγνητάκι', dog: 'Σκυλάκι', brakes: 'Φρένα', tyres: 'Λάστιχα', engine: 'Κινητήρας', nuts: 'Κάστανα', gps: 'GPS', souvlaki: 'Σουβλάκι', fringe: 'Κρόσσια', leopard: 'Λεοπάρ', lights: 'Φωτάκια', fan: 'Ανεμιστηράκι', doily: 'Σεμεδάκι', coffee: 'Φρέντο', cigar: 'Πούρα', bougatsa: 'Μπουγάτσα', atlas: 'Αναλυτικός χάρτης', wheezy: 'Βραχνή κόρνα', limo: 'Παλιά κόρνα', truck: 'Κόρνα νταλίκας', melody: 'Κόρνα με σκοπό', meter: 'Πειραγμένο ταξίμετρο', pos: 'POS' };
/** What nobody sells: it comes from us alone (give_things in lib/mcp.ts), and only who has it hears that there is such a thing. */
export const GIFTS = { potato: 'Πατατούλα', patatoulis: 'Αυτοκόλλητο Πατατούλης', wealthyhood: 'Αυτοκόλλητα Wealthyhood', scent: 'Αρωματικό Wealthyhood', tipsool: 'Αυτοκόλλητο TipSoolCS' };
/** Those of them that go on the outside of a cab, as garage.js calls it, and what is put on at once. None of them is for sale (`gift` in cars.js). */
export const FREE = { patatoulis: ['sticker', 'potato'], wealthyhood: ['sticker', 'wealthy'], tipsool: ['sticker', 'tipsool'] };
const GONE = new Set(['nuts', 'souvlaki', 'coffee', 'cigar', 'bougatsa']); // before long
export const called = (id) => NAMES[id] ?? GIFTS[id];
/** What stays in a cab. */
export const STAYS = Object.keys(PRICES).filter((id) => !GONE.has(id));
/** What only decorates it. Each of these comes out in the garage and goes back in, for nothing (ui/bench.js), and is theirs meanwhile: nobody sells it to them again. */
export const DECOR = ['tree', 'magnet', 'dog', 'fringe', 'leopard', 'lights', 'fan', 'doily', 'potato', 'scent'];
/** All that comes out like that. Whoever has taken the meter out drives with the honest one, and the police find nothing. */
const LOOSE = [...DECOR, 'meter'];
/** And all that we can put into one. */
export const GIVES = [...STAYS, ...Object.keys(GIFTS)];

const share = (v, other) => (typeof v === 'number' && v >= 0 && v <= 1 ? v : other), round = (v) => Math.round(v * 1e4) / 1e4; // of a tank

export class Bought {
  constructor() {
    this.has = new Set();
    this.away = new Set(); // those of LOOSE that they have taken out of the cab
    this.seen = { has: (id) => this.has.has(id) && !this.away.has(id) }; // what is in the cab: for whoever shows it or speaks of it. What they have is `has`
    this.nos = {}; // how often each was refused
    this.called = {}; // when the seller was last there, the mechanic and who washes windscreens, by the city's clock
    this.nuts = 0; // how many chestnuts are left
    this.bad = false; // and whether the bad one is among them
    this.cigars = 0; // how many of those
    this.bites = 0; // how much there is of a souvlaki
    this.smell = 0; // and for how many rides more it will be noticed
    this.slices = 0; // how many pieces there are of a bougatsa
    this.sugar = 0; // for how many rides more its sugar lies about, or its crumbs
    this.inside = INSIDE[0]; // and what is in it
    this.said = []; // what passengers have said to that and to the smell, see REMARKS in souvlaki.js and bougatsa.js
    this.cups = 0; // how many coffees that was so far
    this.dirt = 0; // how dirty the windscreen is, from 0 to 1 (cab/dirt.js)
    this.fuel = 1; // how full the tank is (petrol.js)
    this.begun = false; // whether they have had their first tank, which is not full for everybody (`first` in petrol.js)
    this.finer = 0; // and how much of it is of the finer sort
    this.off = false; // whether the driver has switched the GPS off
    this.dim = false; // and the blue lights
    this.horn = ''; // which of HORNS is in the cab
    this.charm = 0; // for how many rides more there is luck, after the coin of a vasilopita (pita.js)
    this.nails = null; // what a nail salon has done to the driver's nails, { colour, art } (nails.js), or nothing
    try {
      const { has = [], away = [], nos = {}, called = {}, nuts = 0, bad = false, dirt = 0, cigars = 0, bites = 0, smell = 0, slices = 0, sugar = 0, inside, said = [], cups = 0, off = false, dim = false, horn = '', charm = 0, fuel = 1, begun = false, finer = 0, nails = null } = JSON.parse(localStorage.getItem(STORE)) || {};
      Object.assign(this, { has: new Set(has.filter((id) => (PRICES[id] || GIFTS[id]) && (id !== 'nuts' || nuts > 0) && (id !== 'cigar' || cigars > 0) && (id !== 'souvlaki' || bites > 0) && (id !== 'bougatsa' || slices > 0))), nos, called, nuts, bad, cigars, bites, smell, slices, sugar, inside: INSIDE.includes(inside) ? inside : INSIDE[0], said, cups, off, dim, fuel: share(fuel, 1), begun: begun === true, charm: Number.isInteger(charm) && charm > 0 ? Math.min(charm, LUCKY) : 0, horn: HORNS[horn] && has.includes(horn) ? horn : '', finer: Math.min(share(finer, 0), share(fuel, 1)), dirt: Math.min(1, Math.max(0, +dirt || 0)) });
      this.nails = painted(nails);
      this.away = new Set(away.filter((id) => LOOSE.includes(id) && this.has.has(id)));
    } catch {}
  }
  /** What somebody who sells these would offer now, or undefined: only what the driver can pay and does not have. First what was refused least, of those the cheapest. */
  next(ids, money) {
    return ids.filter((id) => !this.has.has(id) && PRICES[id] <= money).sort((a, b) => (this.nos[a] || 0) - (this.nos[b] || 0) || PRICES[a] - PRICES[b])[0];
  }
  /** What stays in the cab, the dearest first: nothing that is eaten, drunk or smoked. */
  get lasting() {
    return [...this.has].filter((id) => !GONE.has(id)).sort((a, b) => (PRICES[b] ?? 0) - (PRICES[a] ?? 0));
  }
  /** Whether a GPS shows the way: they have one, and it is on. */
  get guided() {
    return this.has.has('gps') && !this.off;
  }
  /** How often in all these were refused: whoever sells them comes less often then. */
  refused(ids) {
    return ids.reduce((n, id) => n + (this.nos[id] || 0), 0);
  }
  /** What it costs this driver now. */
  price(id) {
    return id === 'coffee' ? Math.min(DEAREST, PRICES.coffee + this.cups) : PRICES[id];
  }
  add(id) {
    if (id === 'coffee') this.cups++; // nothing that one has: it is drunk (cab/freddo.js)
    else this.has.add(id);
    this.away.delete(id);
    if (id === 'gps') this.off = false;
    if (id === 'lights') this.dim = false;
    if (HORNS[id]) this.horn = id;
    if (id === 'nuts') (this.nuts = PIECES), (this.bad = true);
    if (id === 'cigar') this.cigars = CIGARS;
    if (id === 'souvlaki') (this.bites = BITES), (this.smell = RIDES);
    if (id === 'bougatsa') (this.slices = SLICES), (this.sugar = this.inside === 'cream' ? RIDES : 1); // only that one has sugar on it
    delete this.nos[id];
    this.save();
  }
  /** Another horn, out of those that they have. '': the one that the cab came with. */
  fit(id) {
    if (id && !(HORNS[id] && this.has.has(id))) return;
    this.horn = id;
    this.save();
  }
  /** Out of the cab, or back into it. Says whether anything has changed. */
  stow(id, away) {
    if (!LOOSE.includes(id) || !this.has.has(id) || away === this.away.has(id)) return false;
    if (away) this.away.add(id);
    else this.away.delete(id);
    if (id === 'lights') this.dim = false; // whoever puts them back wants to see them
    this.save();
    return true;
  }
  /** Their nails, as they come out of the salon. null: as they were before the first one. */
  paint(look) {
    this.nails = painted(look);
    this.save();
  }
  /** There is luck for so many rides from now on. */
  luck(n) {
    this.charm = n;
    this.save();
  }
  /** These are from us (give() in lib/saves.ts). Says which of them are new here. Written down in any case: by that our server knows that they have arrived. */
  given(ids) {
    const fresh = ids.filter((id) => GIVES.includes(id) && !this.has.has(id));
    for (const id of fresh) this.add(id);
    this.save();
    return fresh;
  }
  /** Somebody takes a chestnut. bad: it is the bad one. The paper goes with the last of them. */
  take(bad) {
    if (bad) this.bad = false;
    if (--this.nuts < 1) this.has.delete('nuts');
    this.save();
  }
  /** The driver lights one of the cigars. False: there is none. The box goes with the last of them. */
  light() {
    if (!this.cigars) return false;
    if (!--this.cigars) this.has.delete('cigar');
    this.save();
    return true;
  }
  /** Somebody bites into the souvlaki. n: how often. The last of it leaves only the paper. */
  bite(n = 1) {
    this.bites = Math.max(0, this.bites - n);
    if (!this.bites) this.has.delete('souvlaki');
    this.save();
  }
  /** For how many rides more whoever gets in will notice: one that is not finished smells for as long as it is there. */
  get smells() {
    return Math.max(this.smell, this.bites ? 1 : 0);
  }
  /** Another ride with it. */
  air() {
    if (!this.smell) return;
    this.smell--;
    this.save();
  }
  /** Somebody eats a piece of the bougatsa. n: how many. */
  slice(n = 1) {
    this.slices = Math.max(0, this.slices - n);
    if (!this.slices) this.has.delete('bougatsa');
    this.save();
  }
  /** For how many rides more there will be sugar on everything: as long as there is a piece it does not get less. */
  get sugary() {
    return Math.max(this.sugar, this.slices ? 1 : 0);
  }
  /** Another ride in which some of it leaves on somebody's clothes. */
  sweep() {
    if (!this.sugar) return;
    this.sugar--;
    this.save();
  }
  /** A passenger has said this about it. */
  heard(id) {
    this.said = [...this.said, id].slice(-HEARD);
    this.save();
  }
  no(id) {
    this.nos[id] = (this.nos[id] || 0) + 1;
    this.save();
  }
  /** Nobody remembers the refusals: this time it was a yes. */
  yes(id) {
    delete this.nos[id];
    this.save();
  }
  call(who, now) {
    this.called[who] = Math.round(now);
    this.save();
  }
  /** Seconds since then. */
  since(who, now) {
    return this.called[who] === undefined ? Infinity : Math.abs(now - this.called[who]) / 1000;
  }
  /** A new game: the cab as it was on the first day. */
  clear() {
    this.has.clear();
    this.away.clear();
    this.nos = {};
    this.called = {};
    this.nuts = 0;
    this.bad = false;
    this.cigars = this.bites = this.smell = this.slices = this.sugar = 0;
    this.inside = INSIDE[0];
    this.said = [];
    this.cups = 0;
    this.dirt = 0;
    (this.fuel = 1), (this.begun = true), (this.finer = 0);
    this.off = this.dim = false;
    this.horn = '';
    this.charm = 0;
    this.nails = null;
    try {
      localStorage.removeItem(STORE);
    } catch {}
  }
  save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({ has: [...this.has], away: [...this.away], nos: this.nos, called: this.called, nuts: this.nuts, bad: this.bad, cigars: this.cigars, bites: this.bites, smell: this.smell, slices: this.slices, sugar: this.sugar, inside: this.inside, said: this.said, cups: this.cups, off: this.off, dim: this.dim, horn: this.horn, charm: this.charm, fuel: round(this.fuel), begun: this.begun, finer: round(this.finer), dirt: Math.round(this.dirt * 100) / 100, ...(this.nails && { nails: this.nails }) }));
    } catch {}
  }
}
export const bought = new Bought();
