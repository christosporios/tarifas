// What somebody does in the garage, without the page for it (garage.js): which cab they look at, what they try on, what it costs and whether they can pay. What they only try on is nowhere but in here, so whoever leaves has lost nothing.
import { TUNES } from '../cab/drive.js';
import { bought, called, DECOR, HORNS, NAMES, PRICES, RIGGED } from '../game/bought.js';
import { carOf, CHOICE, FITS, fitOf, GIFT, SHOWN } from '../game/cars.js';
import { DEAR } from '../game/check.js';
import { FEE } from '../game/pos.js';
import { CALLED, cost, SIDES, WHAT } from '../game/dents.js';
import { figures, lettering, PRICE, WHY } from '../game/deed.js';
import { own as ours, wrong } from '../game/own.js';

/** What is for every cab of theirs, and no matter of looks: it stays in bought.js, where the passengers and the sellers in the street put it too. So whoever has something from them has it here. All of it: [id, name, price, what it is good for]. */
export const GOODS = {
  works: { name: 'Συνεργείο', all: [['brakes', 'Φρένα', PRICES.brakes, 'Σταματάτε σε λιγότερα μέτρα.'], ['tyres', 'Λάστιχα βροχής', PRICES.tyres, 'Στη βροχή γλιστράτε λιγότερο.'], ['engine', 'Δυνατός κινητήρας', PRICES.engine, 'Τραβάει πιο γρήγορα και πιάνει μεγαλύτερη ταχύτητα, σε κάθε ταξί σας.'], ['gps', 'GPS', PRICES.gps, 'Σας δείχνει τον δρόμο, με πελάτη και χωρίς.'], ['pos', NAMES.pos, PRICES.pos, `Πληρώνουν και με κάρτα. Κρατάει ${Math.round(FEE * 100)}% σε κάθε τέτοια κούρσα.`], ['fan', NAMES.fan, PRICES.fan, 'Σιδερένιο, ψηλά στο παράθυρο του συνοδηγού. Βγαίνει από τα «Στολίδια».'], ['meter', NAMES.meter, PRICES.meter, `Γράφει ${Math.round((RIGGED - 1) * 100)}% παραπάνω. Αν το δουν σε μπλόκο, πρόστιμο ως ${DEAR} €.`]] },
  horn: { name: 'Κόρνα', all: Object.entries(HORNS).map(([id, name]) => [id, name, PRICES[id] || 0, 'Την ακούνε και οι άλλοι γύρω σας.']) },
};
export const TABS = [...(CHOICE ? [['car', 'Ταξί']] : []), ['works', GOODS.works.name], ['panel', 'Φανοποιός'], ...Object.entries(FITS).filter(([, { later }]) => !later).map(([kind, { name }]) => [kind, name]), ['horn', GOODS.horn.name], ['own', 'Δικό σας'], ['decor', 'Στολίδια']]; // the last one only for whoever has any

const tuneOf = (car) => car.tune ?? TUNES.fine; // as in cab/better.js
const BARS = [['Τράβηγμα', (c) => tuneOf(c).pull], ['Φρένα', (c) => tuneOf(c).brake], ['Κράτημα', (c) => tuneOf(c).grip], ['Οικονομία', (c) => -c.thirst]];
const FIRST = 0.6; // how long the bars of the first car are. The others are longer by as much as they are better: a bar from the worst car to the best one made 6% look like half of everything
/** Four bars for a car next to the one they drive: { name, share, mine: how long each is, 0 to 1, by: how much better it is in percent, words }. A longer bar is always the better one, so the one for petrol is longer where less is burnt. */
export function bars(id, mine) {
  const car = carOf(id), now = carOf(mine);
  return BARS.map(([name, of]) => {
    const first = Math.abs(of(SHOWN[0])), long = (c) => FIRST * (1 + (of(c) - of(SHOWN[0])) / first), by = Math.round((of(car) / Math.abs(of(now)) - Math.sign(of(now))) * 100);
    return { name, share: long(car), mine: long(now), by, words: !by ? 'το ίδιο' : name === 'Οικονομία' ? `καίει ${Math.abs(by)}% ${by > 0 ? 'λιγότερο' : 'περισσότερο'}` : `${Math.abs(by)}% ${by > 0 ? 'καλύτερα' : 'χειρότερα'}` };
  });
}

export class Bench {
  /** garage: game/garage.js. fares: the money. pass(): until when the finer pass runs, or 0. busy(): somebody sits in the back, and then one only looks. note(what): for the log. goods: game/bought.js. sample(id): lets a horn be heard. */
  constructor({ garage, fares, pass, busy, note = () => {}, goods = bought, sample = () => {}, own = ours }) {
    Object.assign(this, { garage, fares, pass, busy, note, goods, sample, own, tab: TABS[0][0], trial: null, says: own.deed?.text ?? '', digits: '', no: '', asks: false }); // says: what stands in the field for the doors. digits: and in the one for the plate. no: why it did not work
    this.shown = this.driven;
  }
  get driven() { return this.garage.now(this.pass()); }
  /** The cab that things are put on: the one that they look at if it is theirs. */
  get theirs() { return this.garage.has(this.shown, this.pass()) ? this.shown : this.driven; }
  get kind() { return FITS[this.tab] ? this.tab : null; }
  /** The things of this side of the page, if they are of GOODS. */
  get wares() { return GOODS[this.tab]?.all; }
  hasWare(id) { return !id || this.goods.has.has(id); }
  /** What the panel beater can do for the cab on the stage: [side or 'all', its name, how bad it is, price], or nothing. */
  get panels() {
    const all = this.garage.dents(this.theirs), hurt = SIDES.filter((_, i) => all[i]).map((side) => [side, CALLED[side], WHAT[all[SIDES.indexOf(side)]], cost(all, side)]);
    return hurt.length > 1 ? [['all', 'Όλα', `${hurt.length} πλευρές`, cost(all)], ...hurt] : hurt;
  }
  /** Whether one has to be inside to see what they are choosing. */
  get inside() { return this.tab === 'decor' || (!!this.kind && !FITS[this.kind].seen); }
  /** What they have from the street that only decorates the cab: [id, name, whether it is in there]. */
  get decor() { return DECOR.filter((id) => this.goods.has.has(id)).map((id) => [id, called(id), !this.goods.away.has(id)]); }
  /** One of these comes out, or goes back in. Returns what there is to say about it. */
  stows(id) {
    if (this.busy()) return 'busy';
    const out = !this.goods.away.has(id);
    if (!this.goods.stow(id, out)) return null;
    return this.note({ [out ? 'out' : 'back']: id }), out ? 'out' : 'back';
  }
  /** What stands on the stage. */
  get look() {
    const look = this.garage.look(this.tab === 'car' ? this.shown : this.theirs);
    const { deed } = this.own, tries = this.tab === 'own' && { plate: deed && !(deed.pick && figures(this.digits)) ? deed.plate : this.own.plate(this.digits), text: lettering(this.says) || '' }; // what is only typed stands on nobody's cab but the one in here
    if (tries || deed) look.deed = tries || deed;
    return this.kind && this.trial ? { ...look, on: { ...look.on, [this.kind]: this.trial } } : look;
  }
  get worn() { return this.garage.look(this.theirs).on[this.kind]; }
  open(tab) { (this.no = ''), (this.tab = tab), (this.trial = tab === 'horn' ? this.goods.horn : tab === 'panel' ? this.panels[0]?.[0] ?? null : null); }
  /** The cars on both sides of the one that is shown. */
  get beside() { return [1, -1].map((by) => SHOWN.at((SHOWN.findIndex((c) => c.id === this.shown) + by) % SHOWN.length).id); }
  /** The next one to the right, or to the left: a car, or a thing of this kind. Returns what there is to say about it. */
  step(by) {
    const turn = (all, now) => all[(all.indexOf(now) + by + all.length) % all.length];
    if (this.tab === 'car') return (this.shown = turn(SHOWN.map((c) => c.id), this.shown));
    if (this.tab === 'panel') { const ids = this.panels.map(([id]) => id); return ids.length ? this.pick(this.trial === null ? ids[0] : turn(ids, this.trial)) : null; }
    if (this.wares) { const ids = this.wares.map(([id]) => id); return this.pick(this.trial === null ? ids.at(by > 0 ? 0 : -1) : turn(ids, this.trial)); }
    if (this.kind) return this.pick(turn(this.garage.all(this.kind).map(([id]) => id), this.trial || this.worn));
  }
  /** Tries it on. What is theirs already stays on at once, unless somebody sits in the back. */
  pick(id) {
    const { kind, garage } = this;
    this.trial = id;
    if (this.tab === 'panel') return null;
    if (this.wares) return this.tries(id);
    if (!garage.owns(kind, id) || this.busy() || id === this.worn) return kind === 'wheels' && id === 'gold' ? 'gold' : null;
    garage.put(this.theirs, kind, id);
    return 'fit';
  }
  /** A horn is heard before anybody pays for it, and one that is theirs is in the cab with that. */
  tries(id) {
    if (this.tab !== 'horn') return null;
    this.sample(id);
    if (!this.hasWare(id) || this.busy() || id === this.goods.horn) return null;
    this.goods.fit(id);
    return 'fit';
  }
  short(price) { return Math.max(0, Math.ceil(price - this.fares.money)); }
  /** The one large button: { does, text, price, short, why }, or null where there is nothing to press. does: 'buy', 'take', 'fit', 'part' (one of GOODS), 'mend' (the panel beater), 'stow' (the rigged meter comes out, or goes back in, for nothing) or 'pass'. car: which one 'take' takes. why: what stands over it. */
  get offer() {
    const { garage, tab, kind, shown, trial } = this, busy = this.busy() && 'Πρώτα η κούρσα: έχετε πελάτη στο ταξί.';
    const sold = (does, price) => { const short = this.short(price); return { does, price, short, text: `Αγορά, ${price} €`, off: !!busy || short > 0, why: busy || (short ? `Σας ${short === 1 ? 'λείπει' : 'λείπουν'} ${short} €.` : 'Πληρώνεται από τις κούρσες σας.') }; };
    if (tab === 'car') {
      // whoever has gone back to another cab while the pass runs sees the way to its own at once, and need not look for it
      if (shown === this.driven) return garage.has(GIFT, this.pass()) && shown !== GIFT ? { does: 'take', car: GIFT, text: 'Πίσω στη Mercedes', off: !!busy, why: busy || 'Αυτό οδηγείτε. Η Mercedes σας περιμένει.' } : { why: 'Αυτό οδηγείτε.' };
      const { pass, price } = carOf(shown);
      if (garage.has(shown, this.pass())) return { does: 'take', car: shown, text: 'Το θέλω', off: !!busy, why: busy || 'Δικό σας. Αλλάζετε όποτε θέλετε, δωρεάν.' };
      if (pass) return { does: 'pass', text: 'Δείτε το πάσο' };
      return sold('buy', price);
    }
    if (tab === 'own') {
      const { deed } = this.own, far = this.own.far(this.fares), said = lettering(this.says), wait = this.asks && { does: 'deed', text: 'Το ελέγχουμε…', off: true, why: '' };
      if (wait) return wait;
      if (!deed) return far ? { does: 'deed', text: `Αγορά, ${PRICE} €`, price: PRICE, off: true, why: `Σας ${far === 1 ? 'λείπει 1 καλή κούρσα' : `λείπουν ${far} καλές κούρσες`} για τον βαθμό «Ταρίφας».` } : this.sells(sold('deed', PRICE), said);
      if (deed.pick && this.digits.trim()) return { does: 'plate', text: 'Βάλτε την πινακίδα', off: !!wrong(this.digits), why: wrong(this.digits) || this.no || 'Διαλέγετε μία φορά, δωρεάν. Μετά μένει για πάντα.' };
      if (said === deed.text) return { why: this.no || (deed.shut ? WHY.shut : 'Αλλάζει όποτε θέλετε, δωρεάν.') };
      return { does: 'letter', text: said === '' ? 'Σβήστε το' : 'Γράψτε το στην πόρτα', off: said === null || (deed.shut && !!said), why: deed.shut && said ? WHY.shut : said === null ? WHY.signs : this.no || 'Το ελέγχουμε πρώτα. Το βλέπουν όλοι.' };
    }
    if (tab === 'panel') {
      const [, , , price] = this.panels.find(([id]) => id === trial) || [];
      if (price === undefined) return { why: 'Δεν έχει τίποτα για φτιάξιμο.' };
      const is = sold('mend', price);
      return { ...is, text: `Φτιάξτε το, ${price} €`, why: is.off ? is.why : 'Με βαθουλώματα οι πελάτες δίνουν λιγότερο τιπ.' };
    }
    if (tab === 'decor') return { why: busy || 'Βγαίνουν και ξαναμπαίνουν δωρεάν.' };
    if (this.wares) {
      const [, , price, why] = this.wares.find(([id]) => id === trial) || [];
      if (price === undefined) return { why: '' };
      if (trial === 'meter' && this.hasWare(trial)) { const out = this.goods.away.has(trial); return { does: 'stow', text: out ? 'Βάλτε το' : 'Βγάλτε το', off: !!busy, why: busy || (out ? `Στο συρτάρι. ${why}` : `Στο ταξί. ${why}`) }; }
      if (this.hasWare(trial)) return { why: tab === 'horn' ? busy || why : `Το έχετε. ${why}` };
      const is = sold('part', price);
      return busy ? is : { ...is, why: is.short ? `${is.why} ${why}` : why };
    }
    if (!kind || !trial || trial === this.worn) return null;
    return garage.owns(kind, trial) ? { why: busy || '' } : sold('fit', fitOf(kind, trial).price);
  }
  /** Presses it. Returns what Ρένα has to say about that: a group of rena.js. */
  press() {
    const { offer, garage, kind, trial, shown } = this;
    if (!offer?.does || offer.does === 'pass') return null;
    if (this.busy()) return 'busy';
    if (offer.does === 'stow') return this.stows(trial);
    if (offer.short) return 'poor';
    if (offer.does === 'take') return garage.take((this.shown = offer.car), this.pass()), this.note({ take: offer.car }), 'take';
    if (offer.does === 'deed' || offer.does === 'plate' || offer.does === 'letter') return null; // see `owns`
    const { price } = offer;
    if (offer.does === 'buy') return this.pay(price, carOf(shown).name), garage.buy(shown, this.pass()), this.note({ buy: shown, euros: price }), 'buy';
    if (offer.does === 'mend') {
      this.pay(price, 'Φανοποιός'), garage.mend(this.theirs, trial), this.note({ panel: trial, euros: price });
      return (this.trial = this.panels[0]?.[0] ?? null), 'mended';
    }
    if (offer.does === 'part') {
      this.pay(price, NAMES[trial]), this.goods.add(trial), this.note({ part: trial, euros: price });
      return GOODS.works.all.some(([id]) => id === trial) ? trial : 'fit';
    }
    this.pay(price, `${FITS[kind].name}, ${fitOf(kind, trial).name.toLowerCase()}`);
    garage.buyFit(kind, trial), garage.put(this.theirs, kind, trial);
    this.note({ fit: `${kind}:${trial}`, euros: price });
    return trial === 'gold' ? 'gold' : 'fit';
  }
  /** A cab of their own is only for sale with figures for the plate and a name for the doors. said: that name, '' or null if it cannot stand there. */
  sells(offer, said) {
    if (offer.off) return offer;
    const why = !this.digits.trim() ? 'Διαλέξτε πρώτα τα τέσσερα ψηφία της πινακίδας.' : wrong(this.digits) || (said === null ? WHY.signs : said === '' ? WHY.name : '');
    return why ? { ...offer, off: true, why } : { ...offer, ...(this.no && { why: this.no }) };
  }
  /** The same button where our server has to be asked: they buy a cab of their own, choose its plate, or have something else written on its doors. Resolves to what Ρένα says. */
  async owns() {
    const { offer, says } = this;
    if (this.busy() && offer?.does === 'deed') return 'busy';
    if (!offer || offer.off || this.asks) return offer?.short ? 'poor' : null;
    this.asks = true, this.no = '';
    const deed = offer.does === 'deed', plate = offer.does === 'plate', digits = figures(this.digits), no = await (deed ? this.own.buy(this.fares, digits, lettering(says)) : plate ? this.own.pick(digits) : this.own.write(says));
    this.asks = false, this.no = no || '';
    if (no) return null;
    if (deed || plate) this.digits = '';
    this.note(deed ? { deed: true, euros: PRICE } : plate ? { plate: true } : { door: !!this.own.deed.text }); // never what stands there
    return deed ? 'mine' : plate ? 'plate' : 'door';
  }
  pay(euros, name) { this.fares.spend(euros, `${name}: −${euros} €`); }
}
