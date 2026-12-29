// Petrol: how long a tank lasts, what it costs, and what happens to whoever has none left. The owner, 27 Dec 2026: a tank for about three hours of play, for about a third of what the average driver earns in three hours;
// a price that swings more than the real one, from 1.40 to 2.30, round what it is today; a finer sort, a fifth dearer, with which the cab pulls away a little better; and whoever runs dry pays double, or all they have. That evening they wanted it about 30 % cheaper, by burning less: since then a tank is good for more than four hours.
import { noise } from '../../tools/grid.mjs';
import { agrees } from './answers.js';
import { bought } from './bought.js';
import { plain } from './out.js';
import { beside, nearest, plan } from './stations.js';

export const TANK = 15; // litres. Full it costs 28.20 at the average price: a driver keeps 28.25 euros an hour (get_economy, 27 Dec 2026), so three hours are 85, and a third of that is 28
export const LASTS = 109; // kilometres on one tank: 76 at first, and 30 % less is burnt on each now. 433 shifts of that day drove 25.7 in an hour of play, with all their red lights, so a tank is 4 hours and a quarter, and petrol costs 6.60 euros an hour. For the first of the cabs: others need less or more (`thirst` in cars.js). By the road and not by the clock, so that whoever waits at a rank burns nothing
export const AVERAGE = 1.881, LOWEST = 1.4, HIGHEST = 2.3; // euros a litre. The first: unleaded 95 in all of Greece, Ministry of Development, 16 Dec 2026
export const FINER = 1.2; // the finer sort costs so many times as much
export const LOW = 1 / 6, LAST = 1 / 25; // of a tank: the lamp comes on, with about 40 minutes to go; and one last word, with four kilometres
const FULL = 0.95; // whoever has so much is told that it is full
export const LEAST = 1; // euros. For less nobody lifts the nozzle
const FILLS = 6.5; // seconds that the needle takes for a whole tank
export const CAN = 1 / 3; // of a tank: whoever runs dry and cannot pay for more gets this much for all they have, so an hour, and nobody is ever left standing
const CHEAP = 1.6, DEAR = 2.15; // euros a litre
const STEP = 600e3, SWING = 5400e3, SHAKE = 1500e3; // milliseconds: so often the price changes, and how long its slow and its quick swings take. Ten minutes are four hours of the city

/** What a litre costs in a city at a moment, plain or finer. All stations of a city have the same price, and every page works out the same one from the city's clock. Like the real ones it ends in a nine. */
export function price(ms, city, finer = false) {
  const t = (Math.floor(ms / STEP) * STEP) / 1000, own = [...city].reduce((n, c) => n + c.charCodeAt(0), 0) * 7919, n = 0.72 * noise(t, own, SWING / 1000, 41) + 0.28 * noise(t, own, SHAKE / 1000, 43), k = 0.5 + 0.5 * Math.tanh((n - 0.5) * 4.4);
  const p = k < 0.5 ? LOWEST + (AVERAGE - LOWEST) * k * 2 : AVERAGE + (HIGHEST - AVERAGE) * (k * 2 - 1);
  return Math.round(p * (finer ? FINER : 1) * 100) / 100 - 0.001;
}
const LASTING = 1800e3, CUT = 0.1, GOOD = 0.2; // milliseconds that a station sells one delivery, and how many of them are watered down (νοθευμένες παρτίδες) or better than usual
const WORSE = [0.7, 0.75, 0.8, 0.85], BETTER = 1.1; // how far one gets with those, next to the usual petrol
const NOTICED = 600, SOONER = 150; // metres after which the driver notices a bad one, and a good one
const STILL = 0.97; // a tank below this is still spoilt for whoever comes back to it
/** The same number between 0 and 1 for the same three, on every computer. */
function chance(a, b, c) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 1, 0xc2b2ae35) ^ Math.imul(c + 1, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
/** What the n-th station of a city sells at a moment: how far one gets with it, 1 as a rule. It follows from the city's clock like the price, so all drivers find the same there and can warn each other. Not all stations change at the same time. */
export function batch(ms, city, n) {
  const own = [...city].reduce((k, c) => (Math.imul(k, 31) + c.charCodeAt(0)) | 0, 7), turn = Math.floor(ms / LASTING + chance(own, n, 1)), luck = chance(own ^ turn, n, 2);
  return luck < CUT ? WORSE[Math.floor((luck / CUT) * WORSE.length)] : luck > 1 - GOOD ? BETTER : 1;
}
/** How far one gets with what is in the tank after more has gone in. fuel, part: of a tank; mix, is: how good each of the two is. */
export const blend = (fuel, mix, part, is) => (fuel + part > 0 ? (fuel * mix + part * is) / (fuel + part) : 1);
const cents = (v) => Math.round(v * 100) / 100;
/** What somebody gets who says «fill it up»: as much as fits, or as much as they have money for. fuel: what is in the tank, from 0 to 1. { part: of a tank, euros, short: it was all they had }. */
export function fill(fuel, money, litre) {
  const room = Math.max(0, 1 - fuel), all = cents(room * TANK * litre);
  return money >= all ? { part: room, euros: all, short: false } : { part: money / (TANK * litre), euros: cents(money), short: true };
}
/** And on the road, out of a can: every litre costs double. Whoever cannot pay for a tank like that pays all they have. */
export function rescue(money, litre) {
  const all = cents(2 * TANK * litre);
  return money >= all ? { part: 1, euros: all, short: false } : { part: Math.max(CAN, money / (2 * TANK * litre)), euros: cents(money), short: true };
}
export const full = (fuel) => fuel > FULL;

export const REFUSED = 2; // an answer that is neither of the two
const PLAIN = /(^| )(απλη\S*|ενενηντα πεντε|(γεμισ|γεμιζ|φουλαρ)\S*|φουλ|τερμα)( |$)/, FINE = /(^| )(premium|πρεμιουμ|εκατο\S*|καλη|καλυτερη|ακριβη)( |$)/;
/** What the driver has said to «Γεμίζω;»: true for the plain one, false for the finer one, REFUSED, or undefined. For `hears` in answers.js. */
export function worded(text) {
  const t = plain(text), a = PLAIN.test(t) || /95/.test(text), b = FINE.test(t) || /100/.test(text), yes = agrees(text);
  if (a && b) return yes === false ? true : undefined; // «όχι premium, απλή»
  return a ? (yes === false ? REFUSED : true) : b ? (yes === false && !/(^| )ακριβη/.test(t) ? REFUSED : false) : yes === false ? REFUSED : yes;
}

/** What is said at the window. */
export const SAY = {
  ask: ['Γεμίζω;'],
  cheap: ['Έτοιμος. Σήμερα τη χαρίζουν, αύριο θα τη ζητάνε πίσω.'],
  plain: ['Γεμάτο. Καλή δύναμη στα φανάρια.', 'Έτοιμος. Αν βρείτε πιο φτηνά, πείτε το και σ’ εμένα.'],
  dear: ['Γεμάτο. Μη με κοιτάτε, κι εγώ με τα πόδια έρχομαι.'],
  cut: ['Γεμάτο. Αν ακούσετε γλου γλου, είναι η ιδέα σας.', 'Έτοιμος. Αν ρωτήσουν, δεν με ξέρετε.'], // a batch that is watered down: whoever listens is warned
  good: ['Γεμάτο. Μόλις ήρθε το βυτίο, καθαρή σαν δάκρυ.'],
  finer: ['Αυτή είναι χωρίς νερό. Στο πρώτο φανάρι θα το καταλάβετε.'],
  short: ['Τόσα έβαλα. Μην κορνάρετε, καίει κι αυτό.'],
  full: ['Γεμάτο είναι. Να σας βάλω αέρα;'],
  broke: ['Χωρίς λεφτά έχω μόνο αέρα.'],
  can: ['Στον δρόμο πάει διπλά. Εγώ δηλαδή δεν ήρθα με τα πόδια;'],
  empty: ['Δώστε ό,τι έχετε. Τα υπόλοιπα θα τα βάλει η τύχη σας.'],
};
export const RIDER = { // the passenger, if there is one: in Greek and in English
  dry: [['Μείναμε από βενζίνη; Με το ταξίμετρο ανοιχτό;', 'We ran out of petrol? With the meter running?']],
  stop: [['Βάλτε, βάλτε. Εγώ δεν βιάζομαι, το ταξίμετρο βιάζεται.', 'Go ahead. I am in no hurry, only the meter is.']],
};
export const metres = (m) => (m < 950 ? `${Math.max(100, Math.round(m / 100) * 100)} μ.` : `${(m / 1000).toFixed(1).replace('.', ',')} χλμ.`);

/** On which side of the cab a place is, in a word. */
export function side({ x, z, h }, to) {
  const a = Math.atan2(to.z - z, to.x - x) - h, ahead = Math.cos(a), right = Math.sin(a);
  return Math.abs(ahead) > Math.abs(right) ? (ahead > 0 ? 'μπροστά' : 'πίσω') : right > 0 ? 'δεξιά' : 'αριστερά';
}

const HERE = 90; // metres to a station from where the driver is told what to do there
const LONG = 7200, HALF = 0.5, SPARE = 0.25; // seconds of driving, and of a tank
/** The first tank of somebody who has driven for so many seconds in all: half a one for whoever has done more than two hours (the owner, 27 Dec 2026), so that they meet a station soon, and a full one for everybody else.
    Petrol was there for half an evening before this was. Who got a full tank then gives back the half that nobody paid for, and keeps enough to reach a station. */
export function first(b, secs = 0) {
  if (!b.begun && secs > LONG) b.fuel = Math.max(b.fuel - HALF, b.finer, Math.min(b.fuel, SPARE));
  b.begun = true; // written down with the next drop that is burnt
}

const SAVE = 1 / 40; // of a tank: so much is burnt before it is written down again. Whatever is written goes to our server as well (save.js)

export class Petrol {
  /** g: the game. list: the rows of fuel-map.js. city: its id. secs: for how long they have driven so far, on other pages. */
  constructor(g, list, city, secs) {
    first(bought, secs);
    Object.assign(this, { g, city, all: list.map(plan) });
    this.wait = 0;
    this.news = bought.mix < STILL ? { old: true, after: NOTICED } : null; // what the driver has yet to notice about what is in the tank, and after how many metres
    this.shown = this.kept = bought.fuel; // on the dial, and as it was written down last
    this.told = bought.fuel <= LAST ? 2 : bought.fuel <= LOW ? 1 : 0; // how much of it the driver has heard: that it runs low, and that this is the last of it
  }
  price(finer) { return price(this.g.clock.now, this.city, finer); }
  get low() { return bought.fuel <= LOW; }
  get dry() { return bought.fuel <= 0; }
  get finer() { return bought.finer > 0; }
  /** The nearest station. */
  get next() { const { car } = this.g; return nearest(this.all, car.x, car.z); }
  /** dt: seconds, metres: so far has the cab gone. */
  update(dt, metres, playing) {
    const { car } = this.g;
    if (playing) this.burn(((metres / 1000 / LASTS) * (car.thirst ?? 1)) / bought.mix);
    if (playing && this.news) this.news.after -= metres;
    (car.dry = this.dry), (car.finer = this.finer);
    this.shown = Math.min(bought.fuel, this.shown + dt / FILLS);
    if (playing && (this.wait -= dt) < 0) (this.wait = 0.5), this.tell();
  }
  /** The finer of the two burns first: whoever has paid for it feels it at once, and for as many litres as it was. */
  burn(part) {
    if (!part || this.dry) return;
    bought.fuel = Math.max(0, bought.fuel - part), bought.finer = Math.min(bought.fuel, Math.max(0, bought.finer - part));
    if (this.kept - bought.fuel > SAVE || this.dry) this.keep();
  }
  keep() { (this.kept = bought.fuel), bought.save(); }
  /** Twice in a tank, when nothing else is going on: a needle that nobody looks at is no warning. Each time where the nearest station is and how one fills up there, which drivers kept asking each other on 28 Dec 2026; the second time also
   *  what it costs to run dry, which many only learnt when it had happened. And once more how, when they come to a station with the lamp on: by then the first time is long ago. */
  tell() {
    if (this.news?.after < 0 && this.taste()) return;
    const { hud, fares, record, car } = this.g, step = bought.fuel <= LAST ? 2 : this.low ? 1 : 0;
    if (step < this.told) this.told = step;
    if (!step) this.shownHow = false;
    if (!step || this.dry || hud.busy || fares.hush > 0.6 || fares.talk.busy || /boarding|paying/.test(fares.state)) return;
    const { s, metres: far } = this.next;
    if (step === this.told) {
      if (this.shownHow || far > HERE || beside(s, car.x, car.z)) return;
      this.shownHow = true;
      return void hud.toast('Εδώ έχει βενζίνη. Σταματήστε δίπλα στις αντλίες και έρχεται ο βενζινάς.', 7);
    }
    this.told = step;
    if (far <= HERE) this.shownHow = true; // it is said now
    hud.toast(`${step > 1 ? 'Τελειώνει η βενζίνη' : 'Άναψε το λαμπάκι της βενζίνης'}. Βενζινάδικο: ${this.where}${bought.guided ? ', το δείχνει και το GPS' : ''}. Σταματήστε δίπλα στις αντλίες και έρχεται ο βενζινάς.${step > 1 ? ' Αν μείνετε στον δρόμο, πληρώνετε τα διπλά.' : ''}`, step > 1 ? 11 : 10);
    record.note('petrol', { low: step, away: Math.round(far) });
  }
  /** The nearest station in words. */
  get where() {
    const { nav, car } = this.g, { s, metres: far } = this.next, street = nav.called(s.x, s.z);
    return `${street ? `${street}, ` : ''}${metres(far * 1.2)} ${side(car, s)}`;
  }
  /** The driver notices what the last batch was like, when nothing else is going on. The per cent are those of the whole tank, for there was something in it before. Returns whether it has been said. */
  taste() {
    const { hud, fares } = this.g, { good, old } = this.news, less = Math.max(1, Math.round((1 - bought.mix) * 100));
    if (this.dry || hud.busy || fares.hush > 0.6 || fares.talk.busy || /boarding|paying/.test(fares.state)) return false;
    this.news = null;
    if (good) hud.toast('Η μηχανή γουργουρίζει: σας έβαλαν καλή παρτίδα βενζίνης. Κάθε λίτρο της πάει 10% πιο μακριά.', 7);
    else if (old) hud.toast(`Έχετε ακόμα νοθευμένη βενζίνη: με αυτό το ρεζερβουάρ κάνετε ${less}% λιγότερα χιλιόμετρα.`, 7);
    else hud.toast(`Η μηχανή ρετάρει: σας έβαλαν νοθευμένη παρτίδα. Με αυτό το ρεζερβουάρ κάνετε ${less}% λιγότερα χιλιόμετρα.`, 9);
    return true;
  }
  /** How good the petrol is that a station, one of `all`, sells now. */
  sells(s) { return batch(this.g.clock.now, this.city, this.all.indexOf(s)); }
  /** What is said when it is done. is: how good the batch was. */
  word({ short }, finer, is = 1) { const p = this.price(); return short ? 'short' : finer ? 'finer' : is < 1 ? 'cut' : is > 1 ? 'good' : p < CHEAP ? 'cheap' : p > DEAR ? 'dear' : 'plain'; }
  /** It goes into the tank, and the money out of the pocket. is: how good it is. */
  take({ part, euros }, finer, why, is = 1) {
    const { fares, record } = this.g, was = bought.fuel;
    bought.mix = blend(was, bought.mix, part, is);
    this.news = is === 1 ? null : { good: is > 1, after: is > 1 ? SOONER : NOTICED };
    bought.fuel = Math.min(1, was + part);
    if (finer) bought.finer = Math.min(bought.fuel, bought.finer + part);
    this.keep();
    fares.spend(euros, `${why === 'dry' ? 'Βενζίνη στον δρόμο, διπλή' : finer ? 'Premium' : 'Βενζίνη'}: −${euros.toFixed(2).replace('.', ',')} €`);
    record.note('petrol', { [why]: true, euros, litres: Math.round(part * TANK * 10) / 10, had: Math.round(was * 100), ...(finer && { finer: true }), ...(is !== 1 && { batch: Math.round(is * 100) }) });
  }
}
