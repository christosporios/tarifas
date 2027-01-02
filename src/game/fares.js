// People hail you, tell you where they are going, and you have to know the way.
import { CITY, ROADS } from '#here';
import { fast, motorway, ranked, waits } from './motorways.js';
import { PARTS } from '../cities/parts.js';
import { TALK } from '#talk';
import { field, flat, inner, rule } from './air.js';
import { Answers } from './answers.js';
import { bought, RIGGED } from './bought.js';
import { garage } from './garage.js';
import { Lead } from './gps.js';
import { deeds } from './deeds.js';
import { called } from './driver.js';
import { walk } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { atOnce } from '../breathe.js';
import { keyFor } from '../ui/keys.js';
import { spell } from './lasts.js';
import { ENOUGH, KEPT, LAST, SAME, SLOW, STOP, cost, feel } from './bumps.js';
import { LATELY as CRIED, cry, other } from './cries.js';
import { nextTalk } from './chat.js';
import { castFor, voiceFor } from './audio.js';
import { Detour } from './detour.js';
import { SIGHTS, asks, asksDoor, asksEn, asksPlace, beside, goes, hurried, named, town, unrecorded } from './doors.js';
import { kept } from './kept.js';
import { STAR, kick } from './kick.js';
import { told } from './local.js';
import { HALT, PUTOUT } from './out.js';
import { adds, drove } from './proper.js';
import { leaves } from './tip.js';
import { remark, words } from './remarks.js';
import { Pair, SOLEMN } from './pair.js';
import { Rare } from './rare.js';
import { Refusal } from './refuse.js';
import { hot } from './season.js';
import { BYES, HELLOS, newYear, wish } from './wishes.js';
import { Talk } from './talk.js';
import { Tape } from './tape.js';
import { above } from './haggle.js';
import { CHEERS, FITS, PARTING, PAYING, TOP, earns, worth } from './tales.js';
import { raised } from './decks.js';
import { edge as border, outward as away } from './south.js';
import { HOURS, walkout, word } from './walkout.js';
import { FINE, PASSED, WRONG, Way, bare, bareEn, called as street, metres } from './way.js';
import { FAR as HOSTS, Host } from './host.js';
import { Workshop } from './workshop.js';
import { Admire } from './admire.js';
import { Pita } from './pita.js';
import { BYE, FEE, Pos } from './pos.js';
import { Treat } from './chestnuts.js';
import { Sugar } from './bougatsa.js';
import { Smell } from './souvlaki.js';
import { inFront } from './guests.js';
import { gapBy, half } from '../world/halfup.js';
import { dressed, quarter, theirs } from '../world/quarters.js';
import { right, turn } from '../side.js';

/** How far ahead of the middle of the cab the door is at which somebody gets in and out, in metres. */
const door = (p) => (inFront(p) ? 0.15 : -0.75);

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const waves = (p) => (p?.tourist || TALK.english ? 'Taxi!' : 'Ταξί!'); // where most speak English a Greek calls like everybody: who is at the wheel they see only once they are in
const cap = (s) => s[0].toUpperCase() + s.slice(1), side = (s) => s[0].toLowerCase() + s.slice(1);
const plain = (s) => s.toLocaleUpperCase('el').normalize('NFD').replace(/\u0301/g, '').normalize('NFC');

// A rank is earned with good fares, those of three stars or more, and each one asks more of the driver.
//   free, cost  questions about the way: how many are free on a ride, and what part of the tip each further one takes
//   lead        for how many turns a passenger sees you through once you have asked
//   pace        the speed that counts as on time, in m/s, without red lights and queues
//   stray       metres of detour before anybody complains
//   dent        stars lost for a crash
//   ear         how easily a story impresses: below one is easy
//   call        seconds without a passenger before the dispatcher helps out
//   quiet       seconds without anybody in sight, since the last passenger, before somebody stands a little further down the road
//   reach       metres from which people come over to a cab that has stopped
//   out         the part of them who go far out in any case, see FAR and LONG. The others may as well, once they go all over town
export const RANKS = [
  { from: 0, el: 'Πρωτάρης', her: 'Πρωτάρα', what: 'Μέρη που τα ξέρουν όλοι', free: 2, cost: 0.1, lead: 3, pace: 5.5, stray: 700, dent: 0.4, ear: 0.75, call: 36, quiet: 32, reach: 22, out: 0.3 },
  { from: 4, el: 'Του κέντρου', what: 'Μουσεία, νοσοκομεία, θέατρα', free: 1, cost: 0.15, lead: 2, pace: 6.3, stray: 600, dent: 0.5, ear: 0.9, call: 60, quiet: 180, reach: 17, out: 0.2 },
  { from: 9, el: 'Παλιός', her: 'Παλιά', what: 'Νούμερα στις μεγάλες λεωφόρους', free: 0, cost: 0.15, lead: 2, pace: 7, stray: 500, dent: 0.6, ear: 1, call: 90, quiet: 190, reach: 13, out: 0.1 },
  { from: 15, el: 'Ταρίφας', her: 'Ταρίφισσα', what: TALK.ranks.any, free: 0, cost: 0.2, lead: 1, pace: 7.6, stray: 450, dent: 0.7, ear: 1.15, call: 120, quiet: 200, reach: 11, out: 0 },
];
/** What a rank is called. */
export const title = (r) => called(r.el, r.her ?? r.el);
const HEARD = 60; // how much small talk they remember
const MOST = 0.6; // of the tip, however much was asked
const ARROW = 0.5; // of the fare, for the sign that shows the next turn
// The first ride of all is a lesson: the arrow is free and comes by itself, the passenger gives the first turn unasked, and a wrong way is put right early and costs no stars.
const EARLY = { reach: 36, stray: 200, sure: 2.5, moan: 20, lead: 3, most: 2 }; // metres from which the first passenger comes over, metres of detour, seconds off the way before a word, seconds between two, turns seen through after one, how many in all
// One has to look for a passenger. Only somebody new finds the first of all at once.
//   free, ride  how many wait somewhere around an empty cab, and around one with a passenger
//   quiet       as in RANKS
//   again       seconds until yet another one stands there, if that one was not seen either
//   start       metres ahead of the cab where the first ones of a shift are
// After three rides hardly anybody waits in the street any more, and it pays to know where the taxi ranks are (src/street/piatsa.js). more: times as long as in RANKS.
const SPARSE = { free: 3, ride: 2, again: 8, start: [110, 220] }, FIRST = { free: 7, ride: 3, quiet: 3, again: 0, start: [45, 95] }, SCARCE = { ...SPARSE, free: 2, ride: 1, least: 115, more: 1.25 }, EASY = 3; // least: seconds that `quiet` has at least. EASY: rides before that
const GONE = 250; // metres: those further off have left when there are too many
const DRIVE = 1200; // metres as the crow flies to a taxi rank that the dispatcher sends somebody to
// Whoever likes to drive around does so in peace: a passenger says a few things, less and less often, and then looks out of the window.
const SMALL = [17, 40, 80], MOANS = 2, MISSED = 3, TWICE = 25; // seconds before each bit of small talk, complaints about the way, turns not taken before they stop telling, seconds within which asking the way again means that the answer was no help

// Getting out. Whoever stops a little short of the place has arrived as well, unless it is only a red light.
const SEATED = 15; // seconds with a passenger after which whoever stands at a taxi rank is told that they wait in vain
const SHORT = 60, HINT = 260; // metres past the circle round the destination where they still get out; metres from it at which they say how far it is
const PART = 200; // the same for a whole part of the city (PARTS), where nobody knows which corner is meant: on 30 Dec 2026 every second ride to the old walls of Thessaloniki was given up, by drivers who went round and round up there
const REST = 9, WALLET = 5; // seconds: the longest that a passenger goes on talking in a cab that has arrived, and that they wait for the verdict on a story
const UNPAID = 'Ο πελάτης κατέβηκε χωρίς να πληρώσει', STARRED = ' και σας έβαλε ένα αστέρι';
const CLOSE = 150, ORDER = 60, AGAIN = 12; // metres from the destination within which whoever is told to get out pays; seconds until such a word is forgotten, and until a passenger who wants to get out says so again
const PAPER = 8; // seconds that a receipt stays for whoever goes on standing there, once the next passenger may come
const SOON = 60, LATER = 200; // seconds: nobody waits in a street that closes that soon, or wants to go to one
const CRIES = 'tarifas-cries', SHOVE = 2; // what passengers said last when the cab ran into something; m/s of another one running into us that they say something to
const LATELY = kept('tarifas-lately'), REMEMBER = 24, APART = 12; // destinations, and how many others lie between two rides to one of ROADS.haunts
const AROUND = 400; // metres that a cab may have moved on, and the next passenger still goes where it was settled
const CLOSER = 70; // ... and by how much closer it may get to that by then
const SOUTHWARD = 1 / 12; // one passenger in so many goes to the southern suburbs, a long ride
// Whoever looks for passengers far from the centre is not stuck there: out from OUTSKIRTS on, in metres, so many of them want to go back to it, to within CORE. The first one out there, the second if the first went on around there, and at the latest the third.
// For a beginner that would be too long a ride. They get there in steps, each at least STEP metres nearer.
const OUTSKIRTS = 3000, CORE = 2500, HOMEWARD = [0.4, 0.6, 1], STEP = 600, WORTH = 1500; // WORTH: metres that a ride back has at least
const NEXT = 1200; // metres: from so near the border they go across it like anywhere else
const SEASONED = 10, ERRANDS = 1 / 8; // rides before anybody asks for a shop by nothing but its corner, «Στο φαρμακείο, Κυψέλης και Σκύρου», and so many who do from then on: one has to know both streets
const LANDED = 0.8, PORTS = 0.2; // of those who get in at the airport so many go to the centre or to the port, and so many of these to the port
const FLYING = { street: 1 / 20, rank: 1 / 15 }; // one in so many of all others goes to the airport (the owner, 2 Jan 2027). Nobody does with a beginner, who would sit in the cab with them for half an hour
const VOYAGES = 0.4, VOYAGE = [[3000, 5000], [4500, 9000]]; // so many of those at a taxi rank go on a very long ride, and how far: metres as the crow flies, for beginners and for all others
const TRIES = 6; // destinations looked at for a beginner
const BEHIND = Math.cos((120 * Math.PI) / 180); // of where the cab points
const FAR = [2300, 3300]; // metres as the crow flies: such a ride is mostly three to five kilometres by road (of longer ones beginners finished one in three). Never the first ride of all
const LONG = [2600, 4200]; // the same for whoever is no beginner: three to six kilometres
export const { extra: EXTRA, towards: TOWARDS, middle: MIDDLE } = ROADS;
/** Between the airport and the centre: they know what it costs by law, and say so once. */
const FIXED = {
  day: [['Πενήντα ευρώ είναι για εδώ, έτσι; Η ενιαία τιμή του αεροδρομίου.', "It's fifty euros, right? The flat fare for the airport."], ['Το κοίταξα, με το αεροδρόμιο είναι πενήντα ευρώ, ό,τι κίνηση κι αν έχει.', "I looked it up: with the airport it's fifty euros, whatever the traffic."]],
  night: [['Τέτοια ώρα είναι εξήντα πέντε, έτσι; Η νυχτερινή τιμή του αεροδρομίου.', "At this hour it's sixty-five, right? The night fare for the airport."], ['Εξήντα πέντε ευρώ μετά τα μεσάνυχτα, το ξέρω. Ας είναι.', "Sixty-five euros after midnight, I know. Fine."]],
};
const RATES = { 1: 0.9, 2: 1.25 }, WAITING = 20; // euros for a kilometre and for an hour of waiting, as in app/(text)/tarifes/fares.ts: the double tariff, from midnight to five, is not quite double

const middle = (p) => Math.hypot(p.x, p.z); // metres from the middle of the city

/** What somebody has done who has run into another player, as they read it themselves and as the other one does: `why` in blame.js. */
const BLAMED = {
  behind: ['πέσατε πάνω του από πίσω', 'έπεσε πάνω σας από πίσω'], cut: ['του κλείσατε τον δρόμο', 'σας έκλεισε τον δρόμο'], side: ['πέσατε στη λωρίδα του', 'έπεσε στη λωρίδα σας'], stood: ['ήταν σταματημένος', 'ήσασταν σταματημένοι'],
  red: ['περάσατε με κόκκινο', 'πέρασε με κόκκινο'], wrong: ['πηγαίνατε ανάποδα', 'πήγαινε ανάποδα'], back: ['κάνατε όπισθεν', 'έκανε όπισθεν'], kerb: ['ήσασταν έξω από τον δρόμο', 'ήταν έξω από τον δρόμο'],
  turn: ['στρίψατε μπροστά του', 'έστριψε μπροστά σας'], yield: ['είχε προτεραιότητα', 'είχατε προτεραιότητα'],
};
const LOSES = 0.5; // stars of the average, for a crash that costs all of a tip: from 0.03 for a scratch to 0.2 for the hardest

export class Fares {
  constructor(game) {
    this.g = game;
    this.hail = [];
    this.ride = null;
    this.state = 'free';
    const s = JSON.parse(localStorage.getItem('tarifas') || '{}');
    this.money = s.money || 0;
    this.done = s.done || 0;
    this.good = s.good ?? this.done; // fares of three stars or more
    this.stars = s.stars || [];
    this.t = 0;
    this.stopFor = 0;
    this.queue = [];
    this.hush = 0;
    this.heard = JSON.parse(localStorage.getItem('tarifas-heard') || '[]'); // the small talk of late, on earlier shifts too
    this.empty = this.unseen = 0; // seconds without anybody in sight: lately, and since the last passenger got out
    this.detour = new Detour(this);
    this.sure = null; // the question whether the passenger is to get out, while it is there: see kick.js
    this.slip = null; // the receipt that is there to be read: { ride, line, clip }, and clip is what its film would be made of
    this.freeAt = this.shift = 0; // since when there is no passenger, and how many rides on this shift
    this.bound = null; // where the next one goes, see `expect`: { tourist, guest, pair, queue (from a taxi rank), host (says how things are done, host.js), voice, x, z, until, to }
    this.outside = 0; // passengers in a row who got in far from the centre and did not go back to it, see HOMEWARD
    this.lately = JSON.parse(localStorage.getItem(LATELY) || '[]'); // where the last passengers went, newest last
    this.known = [...game.nav.places.famous.filter((f) => !unrecorded(f[1])).map((f) => [f[0].split(',')[0], f[1], f[2] / 10, f[3] / 10]), ...EXTRA];
    this.ways = new Way(game.nav, this.known, game.city);
    this.signs();
    this.tape = new Tape();
    this.answers = new Answers(this);
    this.refusal = new Refusal(this);
    this.host = new Host(this);
    this.workshop = new Workshop(this);
    this.treat = new Treat(this);
    this.admire = new Admire(this);
    this.smell = new Smell(this);
    this.sugar = new Sugar(this);
    this.pita = new Pita(this);
    this.pos = new Pos(this);
    this.rare = new Rare(this);
    this.pair = new Pair(this);
    this.talk = new Talk(this);
  }
  save() {
    localStorage.setItem('tarifas', JSON.stringify({ money: this.money, done: this.done, good: this.good, stars: this.stars.slice(-30) }));
  }
  get rank() {
    return RANKS.filter((r) => this.good >= r.from).length - 1;
  }
  /** Back to the first day. */
  reset() {
    this.money = this.done = this.good = 0;
    this.stars = [];
    this.bound = null; // it was meant for a driver who knows more
    this.talk.forget();
    this.rare.forget();
    bought.clear();
    garage.clear();
    deeds.forget();
    this.save();
  }
  /** Pays for something out of what has been earned. The city's books hold rides only, so nothing there has to be put right. False if there is not enough. */
  buy(id, name) {
    const { hud } = this.g, euros = bought.price(id);
    if (this.money < euros) return false;
    this.money -= euros;
    this.save();
    bought.add(id);
    hud.stats(this);
    hud.toast(`${name}: −${euros} €`, 4);
    return true;
  }
  /** Pays for something that is no thing: petrol. Never more than there is. */
  spend(euros, text) {
    this.money = Math.max(0, Math.round((this.money - euros) * 100) / 100);
    this.save();
    this.g.hud.stats(this);
    this.g.hud.toast(text, 5);
  }
  /** A toll station. The driver pays, and the passenger gives it back with the fare, except where one price by law has everything in it. */
  toll(euros) {
    const R = this.state === 'ride' ? this.ride : null, back = R && R.air !== 'flat' && !R.p.guest;
    if (R) R.tolls = Math.round(((R.tolls || 0) + euros) * 100) / 100;
    this.g.record.note('toll', { euros, ...(R && { back: !!back }) });
    this.spend(euros, `Διόδια: −${euros.toFixed(2).replace('.', ',')} €${back ? '. Θα τα βάλετε στην απόδειξη' : R?.air === 'flat' ? '. Είναι μέσα στην ενιαία τιμή' : ''}`);
  }
  /** Whether any of the rides that are kept has less than five stars. */
  get lacks() {
    return Math.min(...this.stars.slice(-30)) < 5;
  }
  /** Half a star more on the worst of the rides that are kept, or so many halves, each on the one that is the worst then. False if there is none below five. */
  lift(halves = 1) {
    if (!this.lacks) return false;
    while (halves-- > 0 && this.lacks) {
      const kept = this.stars.slice(-30), low = Math.min(...kept);
      this.stars[this.stars.length - kept.length + kept.lastIndexOf(low)] = Math.min(5, low + 0.5);
    }
    this.save();
    this.g.hud.stats(this);
    return true;
  }
  /** Another player and we have run into each other, and the city says whose fault it was (blame.js). share: how much of it ours. Both read it. Whoever is to blame loses stars, on each of the rides that are kept, and with a passenger also tip and patience, as in any crash. last: it was nearly one too many (server/rams.ts), and the next time they are out for so many seconds. apart: from now on the two drive through each other. */
  blamed({ licence, force, share, why, last, apart }) {
    const { hud, record } = this.g, met = (this.met ??= new Map()), was = met.get(licence), again = was?.until > this.t, [ours, theirs] = BLAMED[why] || [];
    if (!(force > SLOW)) return;
    const warning = [last && `Αν ξαναπέσετε πάνω σε ταξί, η Τροχαία σάς παίρνει τις πινακίδες για ${spell(last)}.`, apart && 'Για 10 λεπτά θα περνάτε ο ένας μέσα από τον άλλον.'].filter(Boolean).join(' ');
    const all = share === 1 ? cost(force) * LOSES : 0, more = all - (again ? was.all : 0), before = this.rating;
    if (again && more <= 0) return void (warning && hud.toast(warning, 7)); // still the same crash
    met.set(licence, { until: again ? was.until : this.t + SAME, all });
    if (all) {
      this.stars = this.stars.slice(-30).map((n) => Math.round(Math.max(Math.min(n, STAR), n - more) * 1000) / 1000);
      this.save(), hud.stats(this);
      if (this.ride) this.fault = { own: force, force, kind: 'car', fault: true, of: this.ride };
      if (!again) this.g.street?.police?.caught(null, force); // a patrol car may have been near
    }
    const lost = before - this.rating;
    record.note('blame', { share, why, force, ...(lost > 0 && { lost: +lost.toFixed(3) }), ...(last && { last }), ...(apart && { apart }) });
    this.told = share === 1 ? `Φταίτε εσείς${ours ? `: ${ours}` : ''}.${lost >= 0.005 ? ` Χάνετε ${lost.toFixed(2).replace('.', ',')} αστέρια.` : ''}` : share ? 'Δεν φαίνεται ποιος φταίει. Δεν χάνει κανείς τίποτα.' : `Φταίει το ταξί ${licence}${theirs ? `: ${theirs}` : ''}. Δεν χάνετε τίποτα.`;
    this.toldAt = this.t;
    if (warning) this.told += ` ${warning}`;
    hud.toast(this.told, warning ? 9 : 5);
  }
  /** The first two passengers speak Greek: there is enough to learn already. */
  get fresh() {
    return this.done < 2;
  }
  /** Nobody has got in yet in this city: neither on a first shift nor, for somebody who knows another city well, on the first one here. The first passenger comes soon then. */
  get stranger() {
    return !this.done || (!this.shift && !this.lately.length);
  }
  /** Somebody new has been paid for the first time, and the next passenger has not paid yet. That one is as easy to find as the first, stands in sight at once, and does not go far. One new player in four on a phone never had
      a second passenger, and half of those were gone within half a minute, with nothing before them but a receipt (26 and 27 Dec 2026). Half of them had it from then on: on phones 37 in a hundred of those came back the next day, and 29 of the others. So since 1 Jan 2027 everybody has it. */
  get second() {
    return this.done === 1;
  }
  /** What is left until the next rank. */
  get next() {
    const r = RANKS[this.rank + 1];
    return r && { el: title(r), fares: r.from - this.good };
  }
  get level() {
    return RANKS[this.rank];
  }
  /** What the driver is called by now. */
  get titled() {
    return title(this.level);
  }
  /** Does p come over if the cab stops here? Nobody knows at first how near that has to be: one newcomer in ten stopped 22 to 36 metres off and waited in vain. So the first passenger runs a little further,
      along the same street and not through the houses at its corner, and only once the cab has been driven at all. */
  comes(p, metres) {
    if (p.rank) return this.g.street.piatsa.reaches(p);
    if (metres < this.level.reach) return true;
    const { car, nav } = this.g;
    return (!this.done || this.second) && car.travel > EARLY.reach && metres < EARLY.reach && nav.nearest(car.x, car.z, 20, (e) => e.name === p.street) !== null;
  }
  /** Is the first passenger, or the second, still ahead of the cab? They come from so far away that one newcomer in nine drove on towards them. */
  nears(p) {
    const { car } = this.g;
    return (!this.done || this.second) && ((p.x - car.x) * Math.cos(car.h) + (p.z - car.z) * Math.sin(car.h)) * Math.sign(car.v) > 3;
  }
  /** The average of the last thirty rides: more are not kept, and it must not change when the page is loaded again. The leaderboard counts as many (server/top.ts). */
  get rating() {
    const kept = this.stars.slice(-30);
    return kept.length ? kept.reduce((a, b) => a + b, 0) / kept.length : 5;
  }

  /** How a ride is going, for the record. */
  progress(R) {
    const n = (v) => Math.round(v || 0);
    return {
      ride: R.key, t: n(R.t), stuck: n(R.held), expected: n(R.expect), km: +R.km.toFixed(2), metres: n(R.dist), left: n(R.left), astray: R.lost || 0, kerb: n(R.kerb), against: n(R.against), hits: R.hits, asked: R.asks, arrow: !!R.arrow, stories: R.turns || 0,
    };
  }
  /** What the driver is in the middle of. */
  get now() {
    return { state: this.state, rides: this.shift, alone: Math.round(this.t - this.freeAt), ...(this.ride && this.progress(this.ride)) };
  }

  /** Says something at once. who: 'me' is the driver, 'base' the dispatcher, otherwise the passenger. aside: not part of the conversation. */
  /** keep: a list that gets its sound. Returns how many seconds it takes. */
  say(el, en, who, aside, prompt, keep) {
    const R = who ? null : this.ride;
    if (R) [el, en] = told([el, en], R);
    if (who === 'me') this.g.sound.hushNow();
    const secs = R ? this.g.sound.say(R.tourist ? en : el, R.p.voice, undefined, (!aside && this.tape.says(el, prompt)) || keep) : 0;
    this.show(el, who, R?.tourist && en);
    this.hush = Math.max(this.hush, secs + 0.4);
    if (who !== 'base' && !aside) this.talk.note(who === 'me' ? 'd' : 'p', this.ride?.tourist ? en : el, prompt);
    return secs;
  }
  /** The same for a film (tape.js): the line as it is written, with its sound. how: says it, into the list that it is given, and returns the seconds. */
  kept(line, how) {
    const [el, en] = told(line, this.ride), sound = [];
    return { who: 'p', text: this.ride.tourist ? en : el, sound, gap: 0.1, secs: how(sound) || 0 };
  }
  /** The words alone. */
  /** en: what is really said, by a tourist. The Greek goes under it. */
  show(el, who, en) {
    this.g.hud.subtitle(en || el, who, 0, en && el);
    this.hush = 1.1 + (en || el).length * 0.066;
  }
  /** Lines that wait their turn. */
  tell(lines, who, keep) {
    for (const [el, en, , , prompt] of lines) this.queue.push([el, en, who, keep, prompt]);
  }
  /** Something that matters more than small talk. keep: as in say. */
  cut(el, en, cry, keep) {
    if (this.talk.on && (this.talk.busy || this.hush > 0.2)) {
      // never talk over a good story: a cry slips in between, directions go on the street sign
      if (cry) return this.g.sound.say(told([el, en], this.ride)[this.ride.tourist ? 1 : 0], this.ride.p.voice, 'soft', keep);
      return void this.sign(el);
    }
    this.hold();
    return this.say(el, en, undefined, true, undefined, keep);
  }
  /** The blue sign over the road. */
  sign(el, secs = 6) {
    this.g.hud.prompt(el);
    this.signFor = secs;
  }
  /** Drops the small talk that was still to come. What they want a yes or a no to (yesNo in workshop.js) is more than that, and waits.
      talks: the driver is about to say something, which may be the answer to it. all: they get out, and nothing waits any more. */
  hold(talks, all) {
    const { ride: R } = this;
    this.queue = this.queue.filter((q) => q[3]);
    if (R && (all || !R.ask?.hears)) R.ask = null;
    if (talks && R?.ask) this.asks();
    if (this.asking && (all || !this.asking.hears)) this.answers.lapse(this.asking);
    if (all) this.answers.lapse(this.sure), (this.answers.gone = this.answers.sorry = null); // nor does a word that comes too late buy anything
  }

  // ---------------------------------------------------------------- conversation
  scene() {
    const { car, weather, clock } = this.g;
    return {
      hour: clock.hour, rain: weather.rain, hot: hot(clock.now), speed: Math.abs(car.v), stopped: this.stopFor, tourist: this.ride?.tourist, old: this.ride?.p.old, gps: bought.has.has('gps'), hurry: this.hurry,
      near: (re) => Math.min(...this.known.filter((k) => re.test(k[1])).map((k) => Math.hypot(k[2] - car.x, k[3] - car.z)), 1e9),
    };
  }
  /** Has whoever is in the back said that they are in a hurry? */
  get hurry() {
    const R = this.ride;
    return !!R && (!!R.hurry || (!R.tourist && hurried(R.dest.ask?.[0])));
  }
  startTalk() {
    const R = this.ride, c = this.scene(), can = (t) => [...t.say, ...(t.ask || []).flatMap((a) => a[1])].every((l) => this.g.sound.recorded(told(l, R)[R.tourist ? 1 : 0], R.p.voice));
    let lately = this.heard, talk;
    // they have heard all that fits: then what they heard longest ago
    while (!(talk = nextTalk(c, lately, can)) && lately.length) lately = lately.slice(Math.ceil(lately.length / 2));
    if (!talk) return;
    this.heard = [...this.heard.filter((id) => id !== talk.id), talk.id].slice(-HEARD);
    localStorage.setItem('tarifas-heard', JSON.stringify(this.heard));
    this.tell(talk.say);
    R.ask = (!this.talk.plain && talk.ask) || null;
  }
  /** The passenger has asked, and now the driver can answer: R.ask has [what the driver says, what the passenger says to that, what it does to their mood, what comes of it] for each of the two answers. */
  asks() {
    const R = this.ride, { ask } = R;
    R.ask = null;
    const q = (this.asking = this.answers.ask({
      to: ask.to || 'small talk', says: ask.map(([mine]) => mine[0]), hears: ask.hears, late: ask.late, minds: ask.minds, silent: ask.silent, secs: ask.secs,
      give: (i, by) => {
        if (this.asking === q) this.asking = null; // they may have come back to something from before that
        if (i === null || this.ride !== R) return;
        const [mine, reply, mood, then] = ask[i];
        if (by !== 'voice' && by !== 'silence') this.say(...mine, 'me');
        this.tell(reply);
        R.mood += mood;
        then?.();
      },
    }));
  }
  converse(dt) {
    this.hush -= dt;
    const left = this.g.sound.left; // on a slow connection a line is heard later than it is read
    if (left) this.hush = Math.max(this.hush, left + 0.3);
    this.answers.update(dt);
    if (this.hush > 0 || this.talk.busy) return;
    if (this.queue.length) {
      const q = this.queue.shift();
      return q.turn ? q.turn() : q.way ? this.direct(q.way()) : this.say(...q);
    }
    if (this.ride?.ask) this.asks();
  }

  // ---------------------------------------------------------------- people looking for a cab
  /** road: a place for them, { e, s, x, z }, instead of one somewhere around. fits(e, s, x, z): only where this says so. own: what is known about them, or else it is one of ours. */
  addHailer(min, max, ahead, fits, road, own) {
    const { nav, car } = this.g;
    if (ranked(car.x, car.z, -max)) return; // all that is in reach belongs to an airport
    for (let k = 0; k < 10; k++) {
      const a = ahead ? car.h + (Math.random() - 0.5) * 0.7 : Math.random() * 6.283, d = min + Math.random() * (max - min);
      const hit = road ? road(d) : nav.nearest(car.x + Math.cos(a) * d, car.z + Math.sin(a) * d, 60, (e) => e.main && e.cls <= 4 && e.name && e.len > 24 && !motorway(nav, e) && !nav.shut.off(e, SOON));
      if (!hit || motorway(nav, hit.e) || raised(hit.e, hit.x, hit.z)) continue; // nobody waits in a tunnel or on a bridge
      const e = hit.e;
      let s = Math.min(Math.max(hit.s, 9), e.len - 9), sgn = Math.random() < 0.5 ? 1 : -1;
      if (e.one) sgn = half(e.kerbside) && !e.kerbleft && e.sides[1] ? -1 : 1; // where cars stand half on the pavement, on the other one, to be seen
      else if (this.rank < 2) {
        // newcomers find them on their own side of the street
        const [, , ex, ez] = nav.at(e, s, 1);
        sgn = ex * Math.cos(car.h) + ez * Math.sin(car.h) > 0 ? 1 : -1;
      }
      if (half(e.kerbside) || half(e.kerbleft)) {
        const on = e.sides[sgn > 0 ? 0 : 1] ? sgn : -sgn; // see `side` of people.js
        if (half(on > 0 ? e.kerbside : e.kerbleft)) s = gapBy(e, on, s); // where nobody has parked, or one drives past without seeing them
      }
      const [x, z, dx, dz] = this.g.people.side(e, s, sgn, 0.38);
      if (ranked(x, z) || !waits(nav, e, x, z)) continue;
      if (this.hail.some((h) => Math.hypot(h.x - x, h.z - z) < 60) || Math.hypot(x - car.x, z - car.z) < min * 0.6 || this.g.city?.barred(car.x, car.z, x, z) || this.g.street?.night?.near(x, z) || this.g.street?.piatsa?.near(x, z) || (fits && !fits(e, s, x, z))) continue;
      const h = Math.atan2(-dx * sgn, dz * sgn), [u, v] = [Math.cos(h), Math.sin(h)];
      if (this.g.street?.places?.stage.walls(x - u, z - v, u, v, 2.2, (t, top) => top < this.g.city.H(x, z) + 1.5)) continue; // nor behind a railing (src/world/edges.js)
      const p = { x, z, h, look: dressed((!own && this.awaited()) || look(), quarter(x, z), theirs(x, z).wear), wave: 0, phase: 0, stride: 0, umbrella: false, hail: true, street: e.name, ...(own ?? this.rare?.next({ x, z }) ?? this.pair?.next()) };
      this.hail.push(p);
      this.g.people.actors.push(p);
      return p;
    }
  }
  /** Somebody has something to tell on this ride: the look that goes with their voice, unless whoever has it waits already. */
  awaited() {
    const { next } = this.g.record, who = next && TALK.people.find((p) => p.name === next);
    if (!who || this.hail.some((p) => castFor({ look: p.look }) === who.is)) return null;
    for (let i = 0; i < 60; i++) { const as = look(); if (castFor({ look: as }) === who.is) return as; }
    return null;
  }
  /** Somebody new has just been paid, and the next one waves already: further down the road and in plain sight if there is such a place, or else round the bend. Returns whoever it is, and whether they are in sight. */
  beckon() {
    const { car, nav, street } = this.g, c = Math.cos(car.h), s = Math.sin(car.h), stage = street?.places?.stage, way = stage?.road(180) || [];
    const seen = (x, z) => { const dx = x - car.x, dz = z - car.z, d = Math.hypot(dx, dz); return dx * c + dz * s > d * 0.87 && !stage?.walls(car.x, car.z, dx / d, dz / d, d, () => true); };
    const fits = (e, at, x, z) => { const [, , ex, ez] = nav.at(e, at, 1); return seen(x, z) && (!e.one || ex * c + ez * s > -0.3); }; // and not where all the traffic comes towards us
    const road = (d) => {
      const on = way.findLast((w) => w.run <= d), e = on?.e, u = d - on?.run;
      if (!e?.name || e.len < 24 || u > e.len || nav.shut.off(e, SOON)) return null;
      const at = on.dir > 0 ? u : e.len - u, [x, z] = nav.at(e, at, 1);
      return { e, s: at, x, z };
    };
    let p = this.hail.find((q) => Math.hypot(q.x - car.x, q.z - car.z) < 120 && seen(q.x, q.z));
    if (way.length) for (const [min, max] of [[35, 80], [35, 120]]) p ??= this.addHailer(min, max, true, fits, road);
    for (const [min, max] of [[35, 80], [60, 125]]) p ??= this.addHailer(min, max, true, fits);
    if (p) return [p, true];
    (way.length && this.addHailer(40, 175, true, null, road)) || this.addHailer(40, 170, true);
    return [this.closer(), false];
  }
  /** Who is nearest of all who look for a cab. */
  closer() {
    const { car } = this.g, d = (p) => Math.hypot(p.x - car.x, p.z - car.z);
    return this.hail.reduce((a, b) => (a && d(a) <= d(b) ? a : b), null);
  }
  /** How far it is to them and which way, in words: «80 μέτρα μπροστά, δεξιά». */
  whereTo(p, seen) {
    const { car } = this.g, d = Math.hypot(p.x - car.x, p.z - car.z), m = d < 100 ? Math.max(10, Math.round(d / 10) * 10) : Math.round(d / 50) * 50;
    return seen ? `${m} μέτρα μπροστά, ${this.hand(p)}` : `${m} μέτρα από εδώ, ${side(this.bearing(p.x, p.z)[0])}`;
  }
  /** On which side of the cab. */
  hand(p) {
    const { car } = this.g;
    return -(p.x - car.x) * Math.sin(car.h) + (p.z - car.z) * Math.cos(car.h) > 0 === right(1) ? 'δεξιά' : 'αριστερά';
  }
  drop(p) {
    this.pair?.drop(p);
    this.hail = this.hail.filter((q) => q !== p);
    this.g.people.actors = this.g.people.actors.filter((q) => q !== p);
  }

  /** Of the places within reach those where nobody has gone lately, so that a driver does not hear the same few all evening. Are there hardly any, then a little further off too,
      and if all of them were asked for, the ones longest ago. */
  seldom(near, wide, name) {
    const when = (f) => this.lately.lastIndexOf(name(f)), never = (l) => l.filter((f) => when(f) < 0), n = never(near);
    if (n.length > 2) return n;
    const w = never(wide);
    return w.length ? w : [...near].sort((a, b) => when(a) - when(b)).slice(0, Math.ceil(near.length / 3));
  }
  /** For a beginner: one of them that is near by road as well, and ahead. Between one-way streets the place round the corner may be two kilometres away, and whoever has to turn the cab round first gives up more often:
      of new players on phones 59 in 100 got there, and 71 where it was not behind them (28 Dec 2026). most: metres. */
  short(all, most, from = 0) {
    let best, least = Infinity;
    for (const f of all) {
      const d = this.strays(f, 2, most, from);
      if (d < most) return f;
      if (d < least || !best) (best = f), (least = d);
    }
    return best;
  }
  /** How far one of them is by road: less than `most` is right, and beyond that the more the worse. at: where in its row x, z and the street stand. */
  strays(f, at, most, from = 0) {
    const { nav, car } = this.g, [x, z, i, px, pz] = f.slice(at), e = nav.edges[i], hit = nav.nearest(x / 10, z / 10, 25, (q) => q === e);
    const w = this.ways.plan(car, { x: x / 10, z: z / 10, px: (at === 2 ? px : x) / 10, pz: (at === 2 ? pz : z) / 10, e, s: hit ? hit.s : e.len / 2, en: at === 2 ? f[1] : '' }), dx = x / 10 - car.x, dz = z / 10 - car.z;
    const round = !w || w.back || w.turns[0]?.kind === 'back' || dx * Math.cos(car.h) + dz * Math.sin(car.h) < BEHIND * Math.hypot(dx, dz), long = (w?.dist ?? Infinity) + (round ? most : 0);
    return long < from ? most + from - long : long; // one that is too near is no better than one as much too far
  }
  /** Somebody goes from here to there. */
  leaves(to) {
    this.outside = middle(this.g.car) > OUTSKIRTS && middle(to) > OUTSKIRTS ? this.outside + 1 : 0;
  }
  went(name) {
    this.lately = [...this.lately.filter((n) => n !== name), name].slice(-REMEMBER);
    localStorage.setItem(LATELY, JSON.stringify(this.lately));
  }
  /** Where somebody goes who gets in now: at once, among the streets that are here. On a page those are the ones nearby (pieces.js), so there `expect` has settled it before. */
  destination() {
    return this.asked(atOnce(this.choosing(false, this.tourist, this.p?.voice, this.p)));
  }
  /** The recording of a place that few know comes with the place itself. */
  learn({ ask, clip: [who, id, secs] = [] }) {
    if (who) this.g.sound.learn(who, named(ask[0]), { url: `spoken/${id}.mp3`, secs });
  }
  /** They have got in, and say it. Where the name of a well-known place is not recorded yet, the greeting at least is heard. */
  asked(to) {
    if (!to) return null;
    const { forms, seen, ...dest } = to, heard = forms?.filter((f) => this.g.sound.recorded(f, this.p?.voice));
    if (forms) dest.ask = [heard.length ? pick(heard) : forms[0], asksEn(dest.en)];
    if (seen) this.went(seen);
    return dest;
  }
  /** How many of those who get in here go far out in any case, and how far as the crow flies, in metres. p: the passenger. */
  outward(p) {
    return { share: this.done > 0 && !this.second ? this.level.out : 0, reach: this.rank ? LONG : FAR };
  }
  /** The same in steps. far: also to where no streets are yet. Then it hands out what has to come before it can go on: the places, as { x, z }, or { doors }, for which it wants addresses.
      voice: whose. Of the places that not everybody knows each voice has some recorded, and asks for no others: whoever drives has to hear where to. */
  *choosing(far, tourist, voice, p) {
    const { nav, car } = this.g, P = nav.places, r = this.rank, outward = this.outward(p);
    const host = this.host?.greets(p), tour = !host && !this.shift && !p?.guest && CITY.tour, span = host ? HOSTS.span : tour ? [this.least + (far ? CLOSER : 0), tour] : [this.least + (far ? CLOSER : 0), Math.min(6500, 900 + this.good * 380)]; // close by at first, all over town in the end. tour: a city people come to see shows something at once, however well they drive already
    const open = (i) => (nav.edges[i] ? !nav.shut.off(nav.edges[i], LATER) : far), here = !away(car), near = border(car) < NEXT; // here: in the south
    const ok = (x, z, i, more = 1, [from, to] = span) => {
      const d = Math.hypot(x / 10 - car.x, z / 10 - car.z);
      return d > from && d < to * more && open(i) && !motorway(nav, nav.edges[i]) && !raised(nav.edges[i], x / 10, z / 10) && (near || !away({ x: x / 10, z: z / 10 }) === here);
    };
    const mk = (x, z, i, el, en, radius, ask, px, pz) => {
      const e = nav.edges[i], hit = nav.nearest(x / 10, z / 10, 25, (q) => q === e);
      return { x: x / 10, z: z / 10, px: (px ?? x) / 10, pz: (pz ?? z) / 10, e, s: hit ? hit.s : e.len / 2, el, en, radius, ask };
    };
    const known = ([to, en, x, z, i, px, pz, off = 80, walk]) => ({ ...mk(x, z, i, to, en, off, null, px, pz), walk, forms: asks(to), seen: en, ...(PARTS[CITY.id]?.includes(en) && { more: PART }) });
    // each of these says which it may be, what becomes of the one that it is, and where in a row x, z and the street stand
    const famous = () => {
      const all = P.famous.filter((f) => !SIGHTS.includes(f[1])), l = this.seldom(all.filter((f) => ok(f[2], f[3], f[4])), all.filter((f) => ok(f[2], f[3], f[4], 1.6)), (f) => f[1]);
      if (!l.length) {
        // nothing that well known within reach: the nearest one that is a ride at all
        const from = (f) => Math.hypot(f[2] / 10 - car.x, f[3] / 10 - car.z), next = all.filter((f) => from(f) > span[0] && open(f[4]) && f[1] !== this.lately.at(-1) && !raised(nav.edges[f[4]], f[2] / 10, f[3] / 10)).sort((a, b) => from(a) - from(b))[0];
        if ((r && !tourist) || !next) return null;
        l.push(next);
      }
      return [l, known, 2];
    };
    // a long ride, over the border: rather to somewhere near it than to its far end
    const over = () => {
      const all = P.famous.filter((f) => !away({ x: f[2] / 10, z: f[3] / 10 }) && !SIGHTS.includes(f[1]) && open(f[4])), l = this.seldom(all, all, (f) => f[1]);
      const odds = l.map((f) => 1 / Math.max(1000, Math.hypot(f[2] / 10 - car.x, f[3] / 10 - car.z)));
      let n = Math.random() * odds.reduce((a, b) => a + b, 0), i = 0;
      while (i < l.length - 1 && (n -= odds[i]) > 0) i++;
      return [l.slice(i, i + 1), known, 2];
    };
    // back to the centre, or a beginner some way towards it
    const back = () => {
      const from = middle(car), nearer = (f) => middle({ x: f[2] / 10, z: f[3] / 10 }) < (r ? CORE : from - STEP);
      const all = P.famous.filter((f) => nearer(f) && !SIGHTS.includes(f[1]) && (r ? open(f[4]) && Math.hypot(f[2] / 10 - car.x, f[3] / 10 - car.z) > WORTH : ok(f[2], f[3], f[4], 1.6)));
      return [this.seldom(all, all, (f) => f[1]), known, 2];
    };
    // to somewhere well known on the outskirts
    const outer = () => {
      const all = P.famous.filter((f) => Math.hypot(f[2], f[3]) / 10 > MIDDLE && !SIGHTS.includes(f[1]) && ok(f[2], f[3], f[4], 1, outward.reach));
      return [this.seldom(all, all, (f) => f[1]), known, 2];
    };
    // whoever goes to a taxi rank often has a long way before them, over the border as well. From an airport nothing is within reach, and then it is the nearest of what lies beyond
    const voyage = () => {
      const [from, to] = VOYAGE[Math.min(r, 1)], off = (f) => Math.hypot(f[2] / 10 - car.x, f[3] / 10 - car.z);
      const all = P.famous.filter((f) => off(f) > from && !SIGHTS.includes(f[1]) && open(f[4]) && !raised(nav.edges[f[4]], f[2] / 10, f[3] / 10)), some = all.filter((f) => off(f) < to);
      const l = some.length ? some : all.sort((a, b) => off(a) - off(b)).slice(0, REMEMBER);
      return [this.seldom(l, l, (f) => f[1]), known, 2];
    };
    // to where a city goes at this hour, from a good way off too: ROADS.haunts, [english name, from, to, one ride in how many]
    const haunt = () => {
      const on = (ROADS.haunts || []).filter(([en, from, to, one]) => (this.g.clock.hour > from || this.g.clock.hour < to) && !this.lately.slice(-APART).includes(en) && Math.random() * one < 1).map(([en]) => en);
      return [on.length ? P.famous.filter((f) => on.includes(f[1]) && ok(f[2], f[3], f[4], 1, [span[0], Math.max(span[1] * 1.6, this.done && !this.second && FAR[1])])) : [], known, 2];
    };
    // most of those who land go to the centre and many to the port, and some of those at a taxi rank in the centre are on their way to a plane
    const flight = () => {
      const all = P.famous.filter((f) => !SIGHTS.includes(f[1]) && open(f[4])), spot = (f) => ({ x: f[2] / 10, z: f[3] / 10 }), port = Math.random() < PORTS;
      const l = all.filter(field(car) ? (f) => (port ? /Piraeus|by the port/.test(f[1]) && !field(spot(f)) : inner(spot(f))) : (f) => field(spot(f)) && /departures/.test(f[1]));
      return [this.seldom(l, l, (f) => f[1]), known, 2];
    };
    const landmark = () => {
      const all = P.landmarks.filter((f) => goes(f) && (!f[7] || f[7][voice]) && ok(f[4], f[5], f[6])), l = this.seldom(all, all, (f) => f[0]);
      return [l, ([name, en, kind, si, x, z, i, clips]) => {
        const what = { museum: 'museum', hotel: 'hotel', theatre: 'theatre', cinema: 'cinema', hospital: 'hospital', university: 'university', stadium: 'stadium' }[kind];
        const st = nav.names[si];
        return { ...mk(x, z, i, name, en || name, 60, [asksPlace(name, street(st)[0]), `${en || name} (${what}), please. It's on ${st[1] || st[0]}.`]), seen: name, ...(clips && { clip: [voice, ...clips[voice]] }) };
      }, 4];
    };
    // to a shop, by its corner
    const errand = () => {
      const all = (P.errands || []).filter((f) => f[7] === voice && ok(f[2], f[3], f[4]));
      return [this.seldom(all, all, (f) => f[0]), ([el, en, x, z, i, px, pz, who, ask, ...clip]) => ({ ...mk(x, z, i, el, en, 40, [ask, asksEn(en)], px, pz), seen: el, clip: [who, ...clip] }), 2];
    };
    const address = (all, max) => {
      for (let k = 0; k < 400 && all?.length; k++) {
        const a = pick(all);
        if (!ok(a[2], a[3], a[4]) || (nav.edges[a[4]]?.cls ?? a[7]) > max) continue; // see `doors` in pieces.js
        const st = nav.names[a[0]], el = `${st[0]} ${a[1]}`, en = `${st[1] || st[0]} ${a[1]}`;
        const [name, at, latin] = town(nav.towns?.[a[8]], a[2] / 10, a[3] / 10) || []; // in the south, where there are streets of the same name in every town
        const there = (...of) => ({ ...mk(a[2], a[3], a[4], ...of, 34, [asksDoor(st[0], a[1], at), `${en}${latin ? ', in ' + latin : ''}, please.`], a[5], a[6]), ...(a[9] && { clip: [voice, ...a[9]] }) });
        return [[a], () => (name ? there(`${el}, ${name}`, `${en}, ${latin}`) : there(el, en)), 2];
      }
      return null;
    };
    for (const f of p?.guest ? this.rare.places(p.guest, car, true) : []) {
      yield [{ x: f[2] / 10, z: f[3] / 10 }];
      const i = this.rare.street(p.guest, f);
      if (i !== undefined && open(i)) return { ...known(f.with(4, i)), ...this.rare.asks(p.guest, f[0]) };
    }
    const q = Math.random(), BIG = 3, ANY = 5; // an address in a through street, or in any
    const order = [[famous], q < 0.45 ? [famous, landmark] : [landmark, famous], q < 0.7 ? [BIG, landmark] : [landmark, famous], q < 0.8 ? [ANY] : [landmark]][r];
    const home = this.done > 0 && middle(car) > OUTSKIRTS && Math.random() < HOMEWARD[Math.min(this.outside, HOMEWARD.length - 1)];
    const long = ROADS.south && nav.towns && !here && r && Math.random() < SOUTHWARD;
    const out = Math.random() < outward.share;
    let best = null; // for that first passenger: the one that is least too far, if none is right
    const flies = ROADS.air && !host && !tour && !this.second && r && (field(car) ? Math.random() < LANDED : (this.outside < HOMEWARD.length - 1 || middle(car) < OUTSKIRTS) && Math.random() < (p?.rank ? FLYING.rank : FLYING.street));
    for (const f of [...(flies ? [flight] : []), ...(tour ? [famous, famous] : []), ...(host ? [] : [haunt]), ...(home ? [back] : []), ...(p?.rank && !this.second && Math.random() < VOYAGES ? [voyage] : []), ...(this.done >= SEASONED && !tourist && !p?.guest && Math.random() < ERRANDS ? [errand] : []), ...(long ? [over] : []), ...(out ? [outer] : []), ...(tourist ? [] : order), ...(host ? [landmark, landmark, BIG, BIG, ANY, ANY] : []), famous, ANY, back]) { // tourists go where everybody goes: their voice has nothing else recorded. The last one for whoever is where nothing is near. Most shifts start where nothing well known is within reach, and the first passenger who shows how things are done goes to a place that fewer know, or to a number, rather than far (the evening of 29 Dec 2026: half of their rides were longer than 1400 metres)
      const [all, make, at] = (f > 0 ? address(far ? yield { doors: voice } : P.addresses, f) : f()) || [], l = p?.pair ? all?.filter((o) => !SOLEMN.test(o[0])) : all;
      if (!l?.length) continue;
      const some = (!r || tour) && (f === famous || f === back) ? [...l].sort(() => Math.random() - 0.5).slice(0, TRIES) : [pick(l)];
      yield some.map((o) => ({ x: o[at] / 10, z: o[at + 1] / 10 }));
      const one = some.length > 1 ? this.short(some, ...(host ? HOSTS.road.toReversed() : [span[1] * (tour ? 1.35 : 1.1)])) : some[0];
      if (!open(one[at + 2])) continue;
      if (!host) return make(one);
      const off = this.strays(one, at, ...HOSTS.road.toReversed());
      if (off < HOSTS.road[1]) return make(one);
      if (!(off >= best?.off)) best = { off, make: () => make(one), x: one[at] / 10, z: one[at + 1] / 10 };
    }
    if (best) yield [best]; // its street may have gone while others were considered
    return best?.make();
  }
  /** The shortest ride, in metres as the crow flies: close by at first. */
  get least() {
    return this.host?.greets() ? HOSTS.least : Math.min(900, 350 + this.good * 60);
  }
  /** Whether somebody who gets in now can still go there. The cab may have come closer since that was settled, and the street may have closed. */
  still({ x, z, e }) {
    const { car, nav } = this.g;
    return Math.hypot(x - car.x, z - car.z) > this.least && nav.edges[e.i] === e && !nav.shut.off(e, LATER); // the streets there may have been put away since
  }
  /** Somebody waves, and the cab slows down. Where they want to go is settled now, for the streets there have to come first. It holds for whoever gets in around here, unless only this voice can say it. */
  async expect(p) {
    if (p.follower) return; // where they go is settled already
    const { car, pieces } = this.g, { bound } = this, host = !!this.host?.greets(p); // whether they are that passenger is known only once the server has answered. Somebody waves right where a shift starts, and until 30 Dec 2026 what was settled before the answer held, and the ride was as long as any other
    if (!pieces) return;
    voiceFor(p, this.fresh);
    if (bound && bound.tourist === !!p.tourist && bound.queue === !!p.rank && bound.guest === p.guest && bound.pair === p.pair && bound.host === host && (bound.voice === p.voice || !bound.to?.clip) && this.t < bound.until && Math.hypot(bound.x - car.x, bound.z - car.z) < AROUND && (!bound.to || this.still(bound.to))) return;
    const mine = (this.bound = { tourist: !!p.tourist, queue: !!p.rank, guest: p.guest, pair: p.pair, host, voice: p.voice, x: car.x, z: car.z, until: Infinity, to: null }), work = this.choosing(true, mine.tourist, p.voice, p);
    try {
      for (let given; this.bound === mine; ) {
        const { done, value } = work.next(given);
        if (done) {
          if (value) await pieces.hold('ride', pieces.along(value, this.ways.plan(car, value)?.legs));
          if (value?.clip) this.learn(value), this.g.sound.preload([value.ask[0]], p.voice); // so that it is here when they get in
          if (p.guest && value?.forms) this.g.sound.preload(value.forms, p.voice);
          return void (mine.to = value);
        }
        given = await (value.doors ? pieces.doors(value.doors) : pieces.hold('ride', value.flatMap((o) => pieces.along(o))));
      }
    } catch {
      mine.until = this.t + 3; // the line is bad: once more, a little later
    }
  }

  // ---------------------------------------------------------------- one tick
  update(dt) {
    const { car, nav, people, hud, sound, weather, cabin, clock } = this.g;
    this.t += dt;
    this.converse(dt);
    if (!this.ride && this.answers.now?.window) this.talk.update(dt, 0); // somebody at the window of an empty cab
    this.detour.update(dt);
    const speed = Math.abs(car.v);
    this.stopFor = speed < 0.6 ? this.stopFor + dt : 0;
    const wetNow = weather.rain > 0.12;
    if (this.bound && Math.hypot(this.bound.x - car.x, this.bound.z - car.z) > 2 * AROUND) this.bound = null;

    const easy = this.stranger || this.second, W = easy ? FIRST : this.done >= EASY ? SCARCE : SPARSE, quiet = easy ? FIRST.quiet : Math.max(this.level.quiet * (W.more || 1), W.least || 0), { followers } = this.g, theirs = !!followers?.busy, rank = theirs ? null : this.g.street?.piatsa, free = this.state === 'free', few = free ? W.free : W.ride;
    if (!(this.t < this.askRoad)) (this.askRoad = this.t + 0.5), (this.speeds = fast(nav, car.x, car.z)); // on a motorway nobody waves, not even from the street beside it
    for (const p of [...this.hail]) {
      const d = Math.hypot(p.x - car.x, p.z - car.z);
      p.umbrella = wetNow;
      p.wave += ((this.looks && d < 120 && !rank?.mine && !this.speeds ? 1 : 0) - p.wave) * Math.min(1, dt * 4);
      if (p.wave > 0.5) p.h += Math.atan2(Math.sin(Math.atan2(car.z - p.z, car.x - p.x) - p.h), Math.cos(Math.atan2(car.z - p.z, car.x - p.x) - p.h)) * Math.min(1, dt * 2);
      if (d > (!free && this.hail.length > few ? GONE : 560) || (p.away && (d > 90 || (p.x - car.x) * Math.cos(car.h) + (p.z - car.z) * Math.sin(car.h) < 0))) this.drop(p);
    }
    this.pair?.update(dt);
    followers?.update();
    // whoever has seen nobody for long enough finds somebody a little further down the road
    if (!this.speeds && free && !theirs && this.unseen > quiet && this.hail.length < 10 && Math.random() < 0.1) {
      if (this.addHailer(80, 170, true)) this.unseen = quiet - W.again;
    } else if (!this.speeds && !theirs && this.hail.length < few) this.t < 2 ? this.addHailer(...W.start, true) : this.addHailer(150, 430, Math.random() < 0.4);

    let near = null, bd = 130;
    if (this.looks) {
      if (!rank?.mine && !this.speeds) for (const p of rank ? [...this.hail, ...rank.waiting] : this.hail) {
        const d = Math.hypot(p.x - car.x, p.z - car.z);
        if (d < bd && (!theirs || p.follower) && !this.g.city?.barred(car.x, car.z, p.x, p.z)) (bd = d), (near = p); // nobody climbs over the rail of an avenue
      }
      const ahead = near && (near.x - car.x) * Math.cos(car.h) + (near.z - car.z) * Math.sin(car.h) > -5;
      if (theirs) (this.sees = near), (this.empty = 0), this.g.hud.prompt(...this.followed(near, bd));
      else this.waving(near, ahead, bd, dt);
    }
    if (this.state === 'free') {
      if (rank?.next || (near && speed < 10 && bd < 70)) void this.expect(rank?.next || near);
      if (this.stopFor > 2.5 && this.stopFor - dt <= 2.5 && bd < 80) this.g.record.note('nobody', { metres: Math.round(bd) });
      const comes = rank?.fare || (near && !near.rank && this.comes(near, bd) && near); // at a rank it is the queue that says whose turn it is
      if (comes && speed < 0.6 && !this.g.newer?.last) {
        this.state = 'boarding';
        this.p = comes;
        this.hail = this.hail.filter((q) => q !== comes);
        comes.wave = 0;
        this.wait = 0;
        hud.prompt(comes.rank ? 'Είναι η σειρά σας. Περιμένετε, έρχεται ο πελάτης' : 'Περιμένετε, έρχεται');
      }
      if (!this.shout && near && !near.follower && bd < 34) {
        this.shout = near;
        const voice = voiceFor(near, this.fresh);
        sound.say(waves(near), voice, true);
      } else if (this.shout && this.shout !== near) this.shout = null;
    } else if (this.state === 'boarding') {
      const c = Math.cos(car.h), s = Math.sin(car.h);
      const p = this.p, [tx, tz] = (speed > 2.5 ? null : this.pair?.door(p, dt)) ?? [car.x + c * door(p) - s * 1.35, car.z + s * door(p) + c * 1.35];
      const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
      void this.expect(p);
      if (p.rank && rank?.fare !== p) return void (this.state = 'free'); // took too long, and now it is the next cab's turn
      if (speed > 2.5) {
        p.stride = 0;
        if (this.nears(p)) return; // only wants to stop closer to them: they stand still until it has
        // drove off: they stay on the pavement
        if (!p.rank) this.hail.push(p); // or by the sign of the rank
        this.state = 'free';
        this.g.record.note('drove off', { metres: Math.round(d) });
        return;
      }
      this.wait += dt;
      if (d > 0.35 && this.wait < 12) {
        const v = Math.min(4.4, Math.max(1.9, d / 3)) * dt; // from further away they run
        p.x += (dx / d) * Math.min(v, d);
        p.z += (dz / d) * Math.min(v, d);
        p.h = Math.atan2(dz, dx);
        walk(p, dt);
      } else if (!this.pair?.waits(p) && (!this.g.pieces || p.follower || this.bound?.to || this.wait > 14)) this.board(p); // the way there is not here yet: they stand at the door for a moment
    } else if (this.state === 'ride') this.riding(dt, speed);
    else if (this.state === 'follower') this.g.followers.riding(dt, speed);
    else if (this.state === 'paying') this.paying(dt, speed);
    else if (this.state === 'leaving') {
      this.wait -= dt;
      if (this.wait <= 0) (this.state = 'free'), (this.paper = PAPER), this.strikes();
      if (this.wait <= 0 && this.second && this.sees) sound.say(waves(this.sees), voiceFor(this.sees, this.fresh), 0.5); // from further down the road
    }
    if (this.paper > 0 && ((this.paper -= hud.awaits ? 0 : dt) <= 0 || speed > 3 || !this.looks)) (this.paper = 0), (this.slip = null), hud.receipt(null);

    // someone walking away after paying
    if (this.gone) {
      const p = this.gone;
      p.t -= dt;
      p.x += Math.cos(p.h) * 1.3 * dt;
      p.z += Math.sin(p.h) * 1.3 * dt;
      walk(p, dt);
      p.umbrella = wetNow;
      if (p.t < 0) this.drop(p), (this.gone = null);
    }
    cabin.riderSway = car.lateral;
    void clock, nav, people;
  }

  /** What the sign says while one of those who watch a streamer is on their way to the kerb, or stands there. */
  followed(p, d) {
    const own = this.hail.find((q) => q.follower);
    return p && this.comes(p, d) ? ['Σταματήστε εδώ. Θα έρθει'] : [this.g.followers.line(own && this.whereTo(own, (own.x - this.g.car.x) * Math.cos(this.g.car.h) + (own.z - this.g.car.z) * Math.sin(this.g.car.h) > 0)).filter(Boolean).join('\n')];
  }
  /** Is the driver looking for somebody? In between two passengers only later, except before the second of all. */
  get looks() {
    return this.state === 'free' || (this.state === 'leaving' && this.second);
  }
  /** Where the raised hand is; and, after a while without one, a call from the dispatcher. */
  waving(p, ahead, d, dt) {
    const { hud, car, first, nav, street } = this.g, here = p && this.comes(p, d), rank = street?.piatsa;
    this.sees = p && (ahead || here) ? p : null;
    if (rank?.mine) return (this.empty = 0), hud.prompt(...rank.line);
    if (this.sees) {
      const at = this.hand(p);
      this.empty = 0;
      if (this.second && !here) return hud.prompt(first.next(at));
      return hud.prompt(first.on ? first.line(here ? 'here' : at) : here ? 'Σταματήστε εδώ. Θα έρθει ο πελάτης' : `${p.rank ? 'Πελάτης στην πιάτσα' : 'Κάποιος κάνει νόημα'} ${at}`);
    }
    const far = this.second && this.closer();
    hud.prompt(first.on ? first.line('') : this.second ? first.next('', far && this.whereTo(far)) : rank?.tip((x, z) => side(this.bearing(x, z)[0])) || '');
    this.empty += dt;
    this.unseen += dt;
    if (this.empty < this.level.call || this.second) return; // the sign says it all the time
    const crowd = street?.walkout?.nearest; // while the metro is on strike there is no better place
    if (crowd && crowd.metres < DRIVE) {
      const rel = this.bearing(crowd.x, crowd.z);
      this.empty = -this.level.call / 2;
      return void this.say(`Κέντρο: απεργεί το μετρό, κόσμος έξω από τον σταθμό «${crowd.name}». ${rel[0]}.`, `Dispatch: metro strike, people outside ${crowd.latin} station. ${rel[1]}.`, 'base');
    }
    const next = this.done >= EASY && rank?.nearest; // now a rank, now somebody in the street
    if (next && next.metres < DRIVE && (this.called = !this.called)) {
      const { x, z } = next.stand, [k] = this.closest(x, z), rel = this.bearing(x, z);
      this.empty = -this.level.call / 2;
      return void this.say(`Κέντρο: πιάτσα κοντά ${k[0]}. ${rel[0]}.`, `Dispatch: taxi rank near ${k[1]}. ${rel[1]}.`, 'base');
    }
    if (!this.hail.length) return;
    this.empty = -this.level.call / 2;
    const h = [...this.hail].sort((a, b) => Math.hypot(a.x - car.x, a.z - car.z) - Math.hypot(b.x - car.x, b.z - car.z))[0];
    const e = nav.nearest(h.x, h.z, 30, (q) => q.main && q.name)?.e, st = e && nav.names[e.name];
    if (!st) return;
    const [k] = this.closest(h.x, h.z), rel = this.bearing(h.x, h.z);
    this.say(`Κέντρο: πελάτης ${bare(st[0])}, κοντά ${k[0]}. ${rel[0]}.`, `Dispatch: passenger on ${bareEn(st[1] || st[0])}, near ${k[1]}. ${rel[1]}.`, 'base');
  }
  /** Once for each strike of the metro, from the day before, the dispatcher says when it is: between two passengers, and not to somebody who still learns how to get one. */
  strikes() {
    const { clock } = this.g, { from, to } = walkout(clock.now);
    if (this.done < 3 || this.warned === from || !this.g.street?.walkout?.stations.length) return;
    try { if (+localStorage.getItem('tarifas-walkout') === from) return void (this.warned = from); } catch {}
    const line = clock.now >= from ? [`Κέντρο: 48ωρη απεργία στο μετρό, ως τις ${HOURS[1]}:00. Όλοι ψάχνουν ταξί.`, `Dispatch: the metro is on strike until ${HOURS[1]}:00. Everybody wants a cab.`] : word(clock.now);
    if (!line || to < clock.now) return;
    this.warned = from;
    try { localStorage.setItem('tarifas-walkout', from); } catch {}
    this.say(...line, 'base');
  }
  /** A shift begins: the map says where the cab stands. Not to somebody new, who has nowhere to go yet: for them it is only marked on it. */
  whereabouts() {
    const { car, first, map, nav } = this.g;
    if (first.on) return map.start(car);
    const [k, d] = this.closest(car.x, car.z), at = nav.under(car, 40, (e) => e.main && e.name), st = at && nav.names[at.e.name][0];
    const known = d < 900 || !st;
    map.begin({ x: car.x, z: car.z, h: car.h }, ['Είστε', known ? `${d < 150 ? '' : 'κοντά '}${k[0]}` : `στην οδό ${bare(st)}`, known && st ? `στην οδό ${bare(st)}` : '']);
  }
  closest(x, z, not) {
    return this.known.filter((k) => k[1] !== not).map((k) => [k, Math.hypot(k[2] - x, k[3] - z)]).sort((a, b) => a[1] - b[1])[0];
  }
  /** Ahead, behind, left or right of the driver, in words. */
  bearing(x, z) {
    const { car } = this.g, a = Math.atan2(z - car.z, x - car.x) - car.h, u = Math.cos(a), v = turn() * Math.sin(a);
    return Math.abs(u) > Math.abs(v) ? (u > 0 ? ['Ευθεία μπροστά σας', 'Straight ahead of you'] : ['Πίσω σας', 'Behind you']) : v > 0 ? ['Στα δεξιά σας', 'To your right'] : ['Στα αριστερά σας', 'To your left'];
  }

  /** In the first days of the year: one of these wishes, or nothing. */
  wishes(lines) {
    const R = this.ride;
    return newYear(this.g.clock?.now) ? wish(lines, (l) => this.g.sound.recorded?.(told(l, R)[R.tourist ? 1 : 0], R.p.voice), R.wished) : null;
  }
  /** was: the same ride, before the page was closed. */
  board(p, was) {
    if (p.follower) return this.g.followers.board(p);
    const { car, sound, hud, people, weather } = this.g;
    voiceFor(p, this.fresh);
    this.tourist = p.tourist;
    const dest = was?.dest || this.asked(this.bound?.to) || this.destination();
    if (!dest) return void (this.wait = 10); // nothing around here either: in a few seconds once more
    this.learn(dest);
    if (!was) this.leaves(dest);
    this.bound = null;
    this.drop(p);
    people.setRider(p);
    if (!was) sound.door();
    if (sound.mute) hud.toast(`Οι φωνές είναι κλειστές. Με το ${keyFor('K')} ανοίγουν.`);
    this.state = 'ride';
    if (was) this.detour.turn = -1; // meanwhile a street may have closed
    const plan = this.ways.plan(car, dest), dist = plan ? plan.dist : Math.hypot(dest.x - car.x, dest.z - car.z) * 1.4;
    this.g.pieces?.hold('ride', this.g.pieces.along(dest, plan?.legs)); // also when it is not where they first wanted to go
    this.ride = {
      p, dest, plan, dist, left: dist, best: dist, expect: dist / this.level.pace + 35, t: 0, held: 0, km: 0, wait: 0, hits: 0, hurt: 0, worn: this.g.dents?.keeps || 0, asks: 0, help: 0, lead: 0, mood: 0, tourist: this.tourist,
      moan: 0, chat: SMALL[0] + Math.random() * 8, chats: 0, missed: 0, guide: 3, said: new Set(), travel: car.travel, wet: weather.rain > 0.1,
    };
    this.queue.length = 0;
    this.tape.clear();
    this.hush = 0.7;
    const finds = TALK.finds && !was && !p.tourist && !p.guest && !p.pair && (this.found = pick(TALK.finds.filter((l) => l !== this.found))); // abroad: one of their own at the wheel
    if (finds) this.tell([[called(...finds) ?? finds[0], '']]);
    this.tell([dest.ask]);
    this.ride.first = !this.done;
    this.host.board(this.ride, was);
    const { host } = this.ride, hello = !was && !host && !p.guest && !p.pair && this.wishes(HELLOS);
    if (hello) this.queue.splice(1, 0, [...hello]), (this.ride.wished = hello[0]);
    const soon = (lines) => this.g.sound.preload(lines.map((l) => l[p.tourist ? 1 : 0]), p.voice), first = plan ? this.ways.now(plan).slice(0, 2) : [];
    soon([dest.ask, ...(hello ? [hello] : []), ...first]);
    this.talk.streets(p.voice).then(() => soon(first)); // the same with the names of the streets
    if (this.ride.first && plan && !was && !host) this.queue.push(Object.assign([], { 3: true, way: () => this.unasked() }));
    hud.job(dest, !was?.arrow && !bought.guided, this.ride.first, was?.extra);
    if (host && !was) this.arrow(true); // from the first metre on, and nobody has to listen for the turns
    hud.prompt('');
    const from = (this.ride.start = was?.start || { x: car.x, z: car.z });
    this.ride.air = rule(from, { x: dest.px ?? dest.x, z: dest.pz ?? dest.z }); // a price by law between the airport and the centre, or a few euros on top
    if (this.ride.air === 'flat' && !was && !p.guest) this.queue.splice(1, 0, flat(this.g.clock.hour) === ROADS.air.day ? pick(FIXED.day) : pick(FIXED.night));
    this.g.map.ride(from, { x: dest.px, z: dest.pz });
    if (p.guest) this.rare.board(this.ride, was);
    else if (p.pair) this.pair.board(this.ride, was);
    else if (!was && !host) this.workshop.board(this.ride), this.smell.board(this.ride), this.sugar.board(this.ride), this.pita.board(this.ride), this.pos.board(this.ride);
    this.talk.board(this.ride, was);
    if (was?.quits) (this.queue.length = 0), (this.ride.out = this.t || 0.01); // they were about to get out, and still are
    if (!this.ride.first && !was && !p.guest) this.refusal.begin(); // the first of all is a lesson, and nobody sends away the one whom they will never meet again
    if (this.tape.short && (this.tape.on || this.tape.flat)) hud.onSoon?.(true); // it has the whole ride to come
    this.g.record.board(this.ride);
    this.g.record.note('board', { ride: this.ride.key, metres: Math.round(dist), rank: this.rank, tourist: !!p.tourist, alone: Math.round(this.t - this.freeAt), ...(was && { again: true }), ...(p.walkout && { walkout: p.walkout }), ...(p.rank && { queue: Math.round((this.g.clock.frame - this.g.street.piatsa.since) / 1000), at: p.stand.key }) });
  }

  /** What the ride has come to so far, on the meter and in euros. */
  meter(R, dt, speed) {
    const { car, sound, cabin, clock } = this.g;
    const step = Math.abs(car.travel - R.travel) / 1000;
    R.travel = car.travel;
    R.km += step;
    drove(R, step * 1000, car, this.g.nav);
    if (speed < 3) R.wait += dt;
    const tariff = clock.hour < 5 ? 2 : 1;
    R.way = (R.way ?? (R.km - step) * RATES[tariff]) + step * RATES[tariff]; // each kilometre at the tariff of its own hour: what has been driven gets no dearer at midnight, and no cheaper at five
    R.rig ??= bought.seen.has('meter') ? RIGGED : 1; // for the whole ride: nothing is put in or taken out with somebody in the back
    if (R.air === 'flat') R.rig = 1; // there is nothing for the meter to get wrong
    const plus = R.air === 'extra' ? ROADS.air.extra : 0, one = R.air === 'flat' ? flat(clock.hour) : 0;
    const still = 1.8 + (R.wait / 3600) * WAITING, fare = one || (still + R.way) * R.rig + plus;
    R.meter = still + R.way * Math.min(1, (R.dist * 1.4 + 200) / 1000 / (R.km || 1)); // what the same way costs elsewhere
    R.most = one || plus + (still + R.way * Math.min(1, (R.dist * 1.4 + 200) / 1000 / (R.km || 1))) * R.rig; // nobody pays for a tour of the city
    const shown = Math.floor(fare * 20) / 20;
    if (shown !== R.shown || tariff !== R.tariff) {
      if (R.shown !== undefined) sound.meter();
      Object.assign(R, { shown, tariff });
      cabin.drawMeter(shown, tariff, true, one > 0);
    }
    return fare;
  }
  riding(dt, speed) {
    const R = this.ride, { car, hud } = this.g;
    R.t += dt;
    const fare = this.meter(R, dt, speed);
    const d = Math.min(Math.hypot(R.dest.x - car.x, R.dest.z - car.z), Math.hypot(R.dest.px - car.x, R.dest.pz - car.z)), there = R.dest.radius + (R.dest.more || 0); // there: from where on they say that this is the place
    if (d < there && !R.told && !R.quits) {
      R.told = true;
      const side = this.bearing(R.dest.px, R.dest.pz);
      if (R.p.guest) this.sign(side[0]), this.cut(...this.rare.here(R));
      else this.cut(`Εδώ είμαστε! ${side[0]}. Σταματήστε όπου μπορείτε.`, `Here we are! ${side[1]}. Stop anywhere you can.`);
    } else if (d > there + R.dest.radius * 1.2) R.told = false;
    if (d < 200) this.talk.weigh(); // so that the verdict is there when the cab stops
    this.refusal.update(dt);
    if (this.sure && this.answers.now !== this.sure) this.answers.lapse(this.sure); // somebody is at the window
    if (R.out && !R.quits && this.t - R.out > ORDER) R.out = 0;
    if (R.out && this.stopFor > 0.2 && (R.quits || d > this.close(R))) return this.putOut();
    const short = d > R.dest.radius && d < R.dest.radius + (R.dest.more || SHORT);
    if (R.out ? this.stopFor > 0.2 : d < R.dest.radius ? this.stopFor > 0.9 : short && this.stopFor > 2 && !this.stuck()) {
      hud.prompt('');
      this.signFor = 0;
      if (!R.turns && !R.host && !/listening|air/.test(this.talk.state) && !(R.p.guest && this.rare.settles(R))) return this.talk.stop(), this.arrive(fare);
      this.state = 'paying';
      R.fare = fare;
      R.marks = null;
      R.rest = 0;
      return;
    }
    // stopped nearly there, and wondering why nobody gets out
    if (d < HINT && d > there && this.stopFor > 2.5 && this.stopFor - dt <= 2.5 && !this.stuck()) this.sign(`Λίγο ακόμα: ${Math.round(d / 10) * 10} μέτρα, ${side(this.bearing(R.dest.px, R.dest.pz)[0])}`, 7);
    if (d > HINT && R.t > SEATED && this.stopFor > 2.5 && this.g.street?.piatsa?.here) this.sign('Έχετε ήδη πελάτη. Στην ουρά μπαίνουν μόνο άδεια ταξί', 1); // for as long as they stand there
    if (this.signFor > 0 && (this.signFor -= dt) <= 0) hud.prompt('');
    this.talk.update(dt, d);
    if (R.quits) {
      // the way and the small talk are over
      if (!this.talk.busy && (R.quits.again -= dt) < 0) (R.quits.again = AGAIN), this.say(...(R.quits.halt || this.halt(R)), undefined, true);
      return;
    }

    R.moan -= dt;
    if (R.first) this.early(R, dt);
    else if (!R.p.guest && (R.lost || 0) < MOANS && R.left > R.best + this.level.stray && R.moan < 0) {
      R.moan = 45;
      R.best = R.left;
      R.lost = (R.lost || 0) + 1;
      this.g.record.note('astray', { left: Math.round(R.left) });
      if (!R.p.pair || !this.pair.lost(R)) this.cut(...pick([['Μα πού πάμε; Απομακρυνόμαστε.', "Where are we going? We're getting further away."], ['Μήπως πήρατε λάθος δρόμο;', 'Did you take a wrong turn?'], ['Από εδώ πάτε εσείς;', 'This is the way you go?']]));
    }
    if (speed < 1 && this.stuck()) R.held += dt;
    this.bump(R, dt);
    if (R.quits) return;
    if (R.p.guest) this.rare.update(R, d, dt); // they have their own things to say
    else if (R.host) this.host.update(R, d); // and nothing of what the others see or sell
    else if (R.p.pair) this.pair.ride(R, d); // and to each other
    else this.workshop.update(R, d), this.pita.update(R, d), this.pos.update(R, d), this.treat.update(R, d), this.smell.update(R, d), this.sugar.update(R, d), this.admire.update(R, d);
    // the driver has nothing to say: first the passenger brings something up, after that it is only small talk
    if (!R.p.guest && !R.p.pair && !R.host && R.chats < SMALL.length && this.hush < -1.5 && !this.asking && !this.queue.length && !this.talk.on && (R.chat -= dt) < 0 && !this.turning && !this.refusal.step && !R.quits && !this.g.onair?.soon && !this.workshop.waits(R, d) && !(R.card && !R.card.at)) { // whether they can pay by card comes first as well
      if (d > 260) {
        if (R.chats || !this.talk.bring(R)) this.startTalk();
        R.chats++;
      }
      R.chat = (SMALL[R.chats] || 0) + Math.random() * 15;
    }
    this.leads(R, dt);
    if ((R.guide -= dt) < 0) {
      R.guide = R.lead ? 0.4 : 1.2;
      this.guide(R, d, speed);
    }
  }
  /** The cab has run into something: it costs a part of the tip, and after too many they get out. Not on the first ride of all, and not when they are nearly there. */
  bump(R, dt) {
    const { car, hud, record } = this.g, b = feel(R, this.fault?.of === R ? [...car.hits, this.fault] : car.hits, dt, R.first || R.p.guest || this.here);
    this.fault = null;
    if (!b) return this.rammed(R, car.hits);
    if (b.says === 'enough') return this.quit(this.cries(ENOUGH, R), 'had enough', `Μετά από ${R.hits} τρακαρίσματα ο${UNPAID.slice(1)}${STARRED}`, STOP, true); // the reason comes first, or it looks like a fault of the game. Never fewer than four, see bumps.js
    const { busy } = this.talk, both = R.p.pair && b.says && b.says !== 'last' && !busy && this.pair.crash(R);
    let line = null;
    if (R.p.guest) {
      const says = b.says && !busy && this.rare.crash(R); // they never get out for it
      if (says) line = this.kept(says, (to) => this.cut(...says, true, to));
    } else if (both) line = { ...this.kept([both[0][1], ''], (to) => this.pair.now(R, both, to)), two: both[0][0] > 0 };
    else if (b.says === 'last') {
      record.note('last warning', { hits: R.hits, hurt: Math.round(R.hurt * 100) / 100 });
      this.hold();
      const says = this.cries(LAST, R);
      if (busy) this.sign('Άλλο ένα τέτοιο και ο πελάτης κατεβαίνει'); // this has to be read, whatever is being said
      else line = this.kept(says, (to) => this.say(...says, undefined, true, undefined, to));
    } else if (b.says === 'heavy' || (b.says && !busy && !R.host)) { // whoever shows somebody new around cries out at a hard one, like anybody, and has no remarks
      const says = this.cries(b.says, R, b.kind);
      if (says) line = this.kept(says, (to) => this.cut(...says, true, to));
    }
    this.tape.moment(b.ago, { worth: (line ? 2 : 1) + b.v / 100, force: b.v, line, meter: [R.shown, R.tariff] });
    const told = this.t - this.toldAt < 1 ? this.told + ' ' : ''; // whose fault it was stays there
    if (!R.first && R.hurt - b.cost < 0.99) hud.toast(told + (R.hurt > 0.99 ? 'Το τιπ πάει, το χάσατε' : `Το τρακάρισμα κόβει ${Math.round(b.cost * 100)}% από το τιπ`), told ? 5 : undefined);
  }
  /** What they say to a crash, or null if they only hold on. how: light, heavy or rammed, or the lines to take one from. */
  cries(how, R, kind) {
    const { sound } = this.g, lately = (this.cried ??= JSON.parse(localStorage.getItem(CRIES) || '[]')), i = R.tourist ? 1 : 0;
    const from = { can: (l) => sound.recorded?.(told(l, R)[i], R.p.voice), ride: (R.cried ??= []), lately };
    const says = Array.isArray(how) ? other(how, from) : cry(how, { what: kind === 'wall' || kind === 'tree' ? 'fixed' : kind, again: R.hits > 1, old: R.p.old, tourist: R.tourist, host: R.host, child: R.p.mate?.child, hurry: this.hurry }, from);
    if (!says) return null;
    R.cried.push(says[0]);
    this.cried = [...lately, says[0]].slice(-CRIED);
    localStorage.setItem(CRIES, JSON.stringify(this.cried));
    return says;
  }
  /** Another driver has run into us. It costs nothing, and now and then it is worth a word. */
  rammed(R, hits) {
    if (R.p.guest || R.host || this.talk.busy || R.ramming > R.t || !hits.some((h) => h.shoved && h.force > SHOVE)) return;
    R.ramming = R.t + 15;
    const says = this.cries('rammed', R);
    if (says) this.cut(...says, true);
  }
  /** The same on the first ride: sooner, with the way back, and no harm done. */
  early(R, dt) {
    R.off = R.left > R.best + EARLY.stray ? (R.off || 0) + dt : 0;
    const w = R.off > EARLY.sure && R.moan < 0 && (R.warned || 0) < EARLY.most && this.way(R);
    if (!w) return;
    R.warned = (R.warned || 0) + 1;
    R.moan = EARLY.moan;
    R.best = R.left;
    R.off = 0;
    R.lead = EARLY.lead;
    this.g.record.note('astray', { left: Math.round(R.left), early: true });
    this.arrow(true);
    this.follow(R, w);
    this.guideTo(R, w, pick([['Μήπως πήρατε λάθος δρόμο;', 'Did you take a wrong turn?'], ['Μα πού πάμε; Απομακρυνόμαστε.', "Where are we going? We're getting further away."]]));
  }
  /** How near to the destination it counts as having brought them there. */
  close(R) {
    return Math.max(CLOSE, R.dest.radius + (R.dest.more || SHORT));
  }
  /** Whether the destination is close enough for that. */
  get here() {
    const R = this.ride, { car } = this.g;
    return !!R && Math.min(Math.hypot(R.dest.x - car.x, R.dest.z - car.z), Math.hypot(R.dest.px - car.x, R.dest.pz - car.z)) < this.close(R);
  }
  /** The driver may want them to get out, and is asked whether that is so. False if there is nothing to ask. */
  kick(by) {
    if (this.g.followers?.ride) return this.g.followers.throw(by);
    return kick(this, by);
  }
  /** The driver has told them to get out. They do as soon as the cab stands, and pay only if they are where they wanted to go. Told so far from it they leave one star as well, except on the first ride of all. While the driver can still refuse them it counts as that (refuse.js). by: key, button or voice. */
  out(by = 'voice') {
    const R = this.ride;
    if (!R || (this.state !== 'ride' && this.state !== 'paying')) return;
    this.g.record.note('out', { by, near: this.here, left: Math.round(R.left) });
    if (!R.out) R.thrown = this.refusal.step ? this.refusal.gone() : !(this.here || R.first || R.quits); // what it costs is settled by the first word: the cab may still be rolling when they say it again
    this.leaving(R, !this.here);
  }
  /** The passenger wants to get out, whatever the driver says: as soon as the cab stands, wherever that is, and without paying. It is never forgotten.
      line: what they say as they go, what: its name in the log, toast: what the driver reads then, if anything, halt: what they say while it still moves, star: they leave one, as whoever is thrown out does. */
  quit(line, what, toast, halt, star) {
    const R = this.ride;
    if (!R || this.state !== 'ride' || R.quits) return;
    R.quits = { line, what, toast, halt, again: AGAIN };
    if (star) R.thrown = true;
    this.leaving(R, !!toast, halt);
  }
  halt(R) {
    return R.p.guest ? this.rare.mum(R) : HALT;
  }
  /** Nothing else is said or done any more, except that they ask for the cab to stop. unpaid: and the driver reads what that means. */
  leaving(R, unpaid, halt = this.halt(R)) {
    this.refusal.end(); // whatever they were haggling about
    this.talk.stop();
    this.hold(false, true);
    this.g.sound.hushNow();
    this.queue.length = 0;
    this.hush = 0;
    R.out = this.t || 0.01;
    if (this.stopFor > 0.2) return;
    this.say(...halt, undefined, true);
    if (unpaid) this.g.hud.toast(`Μόλις σταματήσετε, ο πελάτης κατεβαίνει χωρίς να πληρώσει${R.thrown ? ' και σας βάζει ένα αστέρι' : ''}`, 5);
  }
  /** Far from where they wanted to go: they leave, and keep their money. */
  putOut() {
    const R = this.ride, { hud, record } = this.g, star = R.thrown, { line, what, toast } = R.quits || { line: R.p.guest ? this.rare.mum(R) : pick(PUTOUT), what: 'put out', toast: `${UNPAID}${star ? STARRED : ''}` };
    if (star) this.stars.push(STAR), this.save();
    record.note(what, { ...this.progress(R), ...(star && { stars: STAR, rating: +this.rating.toFixed(2) }) });
    this.freeAt = this.t;
    this.rare?.left(R);
    record.end(R, 'left');
    this.say(...line);
    hud.prompt('');
    this.signFor = 0;
    if (toast) hud.toast(toast, 5);
    this.goodbye(R);
    this.wait = 4;
  }
  /** At the kerb: let a story finish, find the wallet, hear what the ride was worth. But they have arrived, and nobody sits there for long. */
  paying(dt, speed) {
    const R = this.ride;
    const off = speed > 3, paid = off && !!R.host && !this.talk.busy && this.host.enough(R, speed); // that one is not taken along because they were still explaining something. Unless the driver is talking to them
    if (paid && !R.purse) this.g.sound.hushNow(), (this.hush = 0), (R.purse = true);
    if (paid && !R.turns) return this.talk.stop(), this.arrive(R.fare);
    if (off && !paid) return (this.state = 'ride'), (R.purse = false);
    this.talk.update(dt, 0);
    if (this.talk.busy) {
      // the driver may talk for as long as they like. The passenger only finishes what they were saying
      R.rest = /listening|air/.test(this.talk.state) ? 0 : R.rest + dt;
      R.purse = false;
      R.marks = null;
      if (R.rest < REST) return;
      this.talk.stop();
      this.g.sound.hushNow();
      this.hush = 0;
    }
    if (!R.marks) {
      const m = (R.marks = { t: 0 }); // what the whole conversation was worth: asked for while the last words are still in the air
      Promise.resolve(this.talk.weigh()).then((v) => (m.is = v || null));
    }
    R.marks.t += dt;
    if (this.hush > 0 || (R.p.guest && this.rare.settles(R)) || (R.host && this.host.settles(R, dt))) return;
    if (R.marks.is !== undefined || R.marks.t > (R.out ? 1.5 : WALLET)) return this.arrive(R.fare, R.marks.is);
    if (R.purse || R.out || R.p.guest || (R.host && !R.turns)) return;
    R.purse = true;
    this.queue.length = 0;
    this.say(...pick(PAYING), undefined, true);
  }

  repeat() {
    if (this.state !== 'ride') return;
    this.talk.stop();
    this.say(...(this.ride.dest.again || this.ride.dest.ask), undefined, true);
  }

  /** Waiting at a red light, behind others or for the police is nobody's fault. */
  stuck() {
    const { car, traffic, street } = this.g, c = Math.cos(car.h), s = Math.sin(car.h);
    if (street?.police?.holds) return true;
    if ([...traffic.cars, ...traffic.cabs].some((o) => { const x = o.x - car.x, z = o.z - car.z, u = x * c + z * s; return u > 2 && u < 10 + (o.len || 4.4) / 2 && Math.abs(z * c - x * s) < 2.4; })) return true;
    return this.red();
  }
  /** The light ahead is red, and will still be so many seconds from now. */
  red(secs = 0) {
    const { car, nav, traffic } = this.g, h = this.ways.here(car);
    if (!h) return false;
    const [, , dx, dz] = nav.at(h.e, h.s, 1), dir = dx * Math.cos(car.h) + dz * Math.sin(car.h) >= 0 ? 1 : -1, left = dir > 0 ? h.e.len - h.s : h.s;
    return left < 45 && nav.signal(h.e, dir, traffic.time) > 0 && nav.signal(h.e, dir, traffic.time + secs) > 0;
  }

  /** A guided turn is close: no time to start a conversation. */
  get turning() {
    const R = this.ride;
    return !!(R?.lead && R.next && R.plan?.turns[0]?.at < 130);
  }

  // ---------------------------------------------------------------- asking the way
  /** What the next question costs, as a part of the tip. Nothing while the passenger is still leading you. */
  price(R) {
    return R.lead || R.asks < this.level.free ? 0 : Math.max(0, Math.min(this.level.cost, MOST - R.help));
  }
  /** The button for the lost: a sign over the road with the next turn, until the cab gets there, for half the fare. On the first ride it is free, and comes by itself after a wrong turn. given: it did. As often as they like: five times was the most until 1 January 2027 (the owner's word), but half a ride is price enough. */
  arrow(given = false) {
    const R = this.ride;
    if (this.state !== 'ride' || R.arrow || (bought.guided && !given)) return; // nobody pays half a ride for what the GPS says anyway
    R.arrow = true;
    R.given = given;
    this.g.record.note('arrow', { ...(given && { given }), t: Math.round(R.t), left: Math.round(R.left) });
    if (R.rare && !given) this.rare.arrow(R);
    this.g.hud.job(R.dest, false, false, R.extra || this.refusal.offer); // the arrow needs no words, and the note has said what it costs
  }
  /** Finds the way for whoever has asked for it, also when the page is opened again in the middle of a ride. */
  leads(R, dt) {
    if (!R.arrow) return;
    if (!this.lead) {
      this.lead = new Lead(this.g);
      this.signs(); // once more, if they did not come when the page was opened
    }
    this.lead.update(dt);
  }
  /** The turns that a sign forbids, so that no passenger asks for one. They are a file of their own and come after the city does: who is asked before that gives a way without them. */
  async signs() {
    const { ways } = this;
    if (ways.bans) return;
    const { BANS } = await ROADS.bans().catch(() => ({}));
    if (!BANS || ways.bans) return; // a GPS may have brought them meanwhile
    if (this.lead) this.lead.heed(BANS);
    else ways.heed(BANS);
    const R = this.ride;
    if (!R) return;
    R.plan = ways.plan(this.g.car, R.dest) || R.plan;
    if (R.lead && R.next) this.follow(R, R.plan);
  }
  /** The GPS has gone off, or on: only without it is there an arrow to pay for. */
  guided() {
    const R = this.ride;
    if (this.state === 'ride' && !R.arrow) this.g.hud.job(R.dest, !bought.guided, R.first, R.extra || this.refusal.offer);
  }
  /** What is written over the road, once the camera has turned. */
  point(camera) {
    const R = this.ride;
    const greets = this.g.moutza?.greets?.says, who = this.looks && !this.g.map.open ? this.sees : null;
    greets && !this.g.map.open ? this.flag(camera, greets.p, greets.says) : this.flag(camera, who, who?.follower ? this.g.followers.ride?.name : waves(who));
    this.g.hud.lead((/^(ride|follower)$/.test(this.state) && R.arrow && !R.quits && this.lead?.sign) || null);
  }
  /** A «Ταξί!» over the head of whoever is waving, at every rank: a raised arm is easy to miss among the people walking by. Not through a house: whether one is in between we ask ten times a second, and not for every picture. */
  flag(camera, p, says) {
    const { hud, city } = this.g;
    if (!p) return hud.flag(null);
    const m = camera.matrixWorld.elements, lens = camera.projectionMatrix.elements;
    const x = p.x - camera.position.x, y = city.H(p.x, p.z) + 2.35 - camera.position.y, z = p.z - camera.position.z;
    const ahead = -(x * m[8] + y * m[9] + z * m[10]);
    if (ahead < 1) return hud.flag(null);
    if (p !== this.flagged || !(this.t < this.peeks)) (this.flagged = p), (this.peeks = this.t + 0.1), (this.hidden = city.hides(camera.position.x, camera.position.y, camera.position.z, p.x, y + camera.position.y, p.z));
    if (this.hidden) return hud.flag(null);
    hud.flag((turn() * (x * m[0] + y * m[1] + z * m[2]) / ahead) * lens[0], ((x * m[4] + y * m[5] + z * m[6]) / ahead) * lens[5], says);
  }
  /** A question about the way. kind: place, turn, right (am I going right?) or far. */
  ask(kind) {
    const R = this.ride;
    if (this.state !== 'ride') return;
    R.ask = null;
    const which = kind !== 'far', plain = which && kind !== 'place' && R.t - R.askedAt < TWICE; // they did not follow, or did not know the streets
    if (which) R.askedAt = R.t;
    this.g.record.note('way', { kind, cost: which ? this.price(R) : 0, ...(plain && { plain }) });
    if (which) this.charge(R);
    const lines = Object.assign([], { 3: true, way: () => this.lines(R, kind, plain) });
    this.queue.unshift(lines);
  }
  charge(R) {
    const cost = this.price(R);
    R.missed = 0;
    if (cost) this.g.hud.toast(`Η ερώτηση κόβει ${Math.round(cost * 100)}% από το τιπ`);
    R.help += cost;
    if (!R.lead || R.unasked) R.asks++, (R.lead = this.level.lead), (R.unasked = false); // asking again while being led does not start it over
    const w = this.way(R);
    if (w) this.follow(R, w);
  }
  /** The first turn, before anybody has asked for it. */
  unasked() {
    const R = this.ride, w = this.way(R);
    R.lead = 1;
    R.unasked = true;
    this.follow(R, w);
    return this.ways.now(w).slice(0, w.back ? 2 : 1);
  }
  lines(R, kind, plain) {
    const w = this.way(R);
    if (!w) return [["Ούτε κι εγώ ξέρω από εδώ...", "I don't know from here either..."]];
    if (kind === 'far') return [[`Έχουμε ακόμα ${metres(w.dist)[0]}.`, `We still have ${metres(w.dist)[1]}.`]];
    const now = plain ? this.ways.plain(w) : this.ways.now(w);
    this.follow(R, w);
    if (kind === 'place') return [...this.where(R, w), ...(this.rank < 2 ? now.slice(0, w.back ? 2 : 1) : [])];
    if (kind === 'right') return [w.back || w.dist > R.best + 250 ? WRONG : FINE, ...now];
    return now;
  }
  /** The way, in the passenger's own voice, with the next move on the sign as well. */
  direct(lines) {
    this.sign(lines.find((l) => /δεξιά|αριστερά|αναστροφή|απέναντι/.test(l[0]))?.[0] || lines[0][0], 9);
    if (!this.talk.speak(this.ride?.p.guest ? this.rare.way(this.ride, lines) : lines)) this.queue.unshift(...lines.map(([el, en]) => [el, en, undefined, true]));
  }
  way(R) {
    return (R.plan = this.ways.plan(this.g.car, R.dest, R.plan) || R.plan);
  }
  facts(R) {
    const w = this.way(R);
    return w ? this.ways.facts(w, R.dest) : '';
  }

  /** The way a passenger explains a place: what it is near, which side of town, which avenues lead there. */
  where(R, w) {
    const { nav, car } = this.g, D = R.dest, out = [];
    const [k, d] = this.closest(D.px, D.pz, D.en);
    const st = nav.names[D.e.name] || [''];
    let corner = null;
    for (const n of D.s < D.e.len / 2 ? [D.e.a, D.e.b] : [D.e.b, D.e.a])
      corner ??= nav.nodes[n].out.map((o) => o.e).filter((e) => e.name && e.name !== D.e.name && e.cls < 5).sort((a, b) => a.cls - b.cls)[0];
    const c = corner && nav.names[corner.name];
    const spot = beside(k[0], k[1])[d < 170 ? 0 : d < 650 ? 1 : 2];
    if (this.known.some((q) => q[1] === D.en)) out.push([`${spot[0]}.`, `${spot[1]}.`]);
    else out.push([`${spot[0]}${st[0] ? `, στην οδό ${bare(st[0])}` : ''}${c ? `, γωνία με ${bare(c[0])}` : ''}.`, `${spot[1]}${st[0] ? `, on ${bareEn(st[1] || st[0])}` : ''}${c ? `, corner of ${bareEn(c[1] || c[0])}` : ''}.`]);
    const t = TOWARDS[(Math.round(Math.atan2(D.pz - car.z, D.px - car.x) / (Math.PI / 4)) + 8) % 8];
    out.push(w.dist < 600 ? [`Πολύ κοντά είμαστε, ${t[0]}.`, `We're very close, ${t[1]}.`] : [`${cap(metres(w.dist)[0])} από εδώ, ${t[0]}.`, `${cap(metres(w.dist)[1])} from here, ${t[1]}.`]);
    const roads = this.ways.roads(w);
    if (roads) out.push(roads);
    return out;
  }

  /** Once asked, a passenger sees you through: a word before the turn, then the next one, and no fuss if you miss it. */
  follow(R, w) {
    const t = w.turns[0];
    R.next = t ? { exit: t.exit, left: w.dist, told: t.at < 45 } : null;
    if (t) this.g.sound.preload([this.ways.remind(w), ...w.turns.slice(1, 2).map((u) => this.ways.act(u))].map((l) => l[R.tourist ? 1 : 0]), R.p.voice);
    else R.lead = 0;
  }
  /** One of CHEERS that can be heard, and not the one of the last ride. */
  cheer(k, R) {
    const all = CHEERS[k], can = all.filter((l) => l !== this.cheered?.[k] && this.g.sound?.recorded?.(told(l, R)[R.tourist ? 1 : 0], R.p.voice)), l = pick(can.length ? can : all.slice(0, 1));
    (this.cheered ??= {})[k] = l;
    return l;
  }
  guide(R, d, speed) {
    const { car } = this.g, w = this.way(R);
    if (!w) return;
    R.left = w.dist;
    if (!w.back) R.best = Math.min(R.best, w.dist);
    if (d < R.dest.radius + (R.dest.more || 0)) return;
    if (this.rank < 2 && R.t > 8 && !R.p.guest && !R.host && !w.back) {
      // a beginner hears it when things go well
      const once = (k) => !R.said.has(k) && !this.queue.length && (R.said.add(k), this.tell([this.cheer(k, R)]));
      if (w.dist < 420 && w.dist < R.dist * 0.6) once('near');
      else if (w.dist < R.dist * 0.45 && w.dist < R.best + 30) once('half');
    }
    if (!R.lead || !R.next || this.queue.some((q) => q[3])) return;
    const t = w.turns[0], N = R.next, other = !t || t.exit[0] !== N.exit[0];
    if (N.exit.includes(w.from.e.i) || (w.kept && other)) {
      // that one is done
      if (--R.lead > 0 && t) (R.next = null), this.follow(R, w), t.at < 25 + speed * 3.4 ? this.nudge(R, w) : this.guideTo(R, w);
      else (R.lead = 0), (R.next = null);
    } else if (other) {
      // another street than the one that was meant: just as good, or a small detour
      const longer = w.back || w.dist > N.left + 30;
      if (longer) this.g.record.note('missed');
      if (longer && R.first) this.arrow(true);
      if (++R.missed > MISSED) return void ((R.lead = 0), (R.next = null)); // they go where they like, and can ask
      if (R.first) R.best = w.dist; // this is the word about it
      this.follow(R, w);
      this.guideTo(R, w, longer && PASSED);
    } else if (!N.told && Math.abs(car.v) > 0.5 && t.at < 22 + speed * 3.4) t.at > 8 ? this.nudge(R, w) : (N.told = true);
    N.left = Math.min(N.left, w.dist);
  }
  /** Right before the turn. */
  nudge(R, w) {
    R.next.told = true;
    this.way1([this.ways.remind(w)]);
  }
  guideTo(R, w, first) {
    this.way1([...(first ? [first] : []), ...this.ways.now(w).slice(0, w.back ? 2 : 1)]);
  }
  /** Directions that nobody asked for just now: never over a story, those only go on the sign. */
  way1(lines) {
    if (this.talk.busy) return this.ride?.arrow && this.g.touch ? undefined : this.sign(lines.at(-1)[0], 7); // on a phone there is room for one sign, and the arrow says it too, for longer
    this.hold();
    this.direct(lines);
  }

  /** How much a story impresses, 0 to 3: newcomers have an easy audience, old hands are expected to deliver. */
  thrill(w) {
    return 3 * (Math.min(3, w) / 3) ** this.level.ear;
  }

  /** How many times the fare that pays, as it is written: ×1,4. */
  shown(w) {
    return Math.round(((this.thrill(w) * TOP) / 3) * 10) / 10;
  }

  arrive(fare, verdict) {
    const R = this.ride, { hud, sound } = this.g;
    this.refusal.settle(true); // a short way: they were still waiting for an answer, and here they are
    const tour = fare > R.most + 0.4;
    fare = Math.max(4, Math.min(fare, R.most));
    const late = Math.max(0, (R.t - R.held) / R.expect - 1), { dent } = this.level;
    const round = (n) => Math.max(1, Math.min(5, Math.round(n * 2) / 2)), way = 5 - Math.min(2, late * 1.6) - (R.lost || 0) * 0.4 + Math.max(-0.5, Math.min(0.5, R.mood * 0.25));
    const own = R.p.guest ? this.rare.ends(R) : null, stars = own?.stars ?? round(way - R.hits * dent), kept = round(way); // crashes cost stars too, but what they cost of the tip stands on the receipt by itself
    const honest = Math.max(4, R.air === 'flat' ? Math.min(fare, R.meter ?? fare) : fare / (R.rig || 1)), rig = own?.free || R.air === 'flat' ? 0 : Math.round((fare - honest) * 100) / 100; // only the meter lies: tip and story go by what the way was worth
    let tip = leaves(honest, kept, R);
    if (own) tip = own.free ? 0 : Math.max(tip, own.tip);
    const card = this.pos.pays(R), short = card === 'none' || card === 'caught' ? tip : 0, given = tip - short; // somebody who wanted to pay by card and could not has no coins for a tip, or no wish to give any
    const worn = own ? 0 : Math.round(given * (R.worn || 0) * 10) / 10; // for a cab that was dented when they got in (dents.js). What this ride has added is already among the crashes
    // the story is paid for on its own, however late they are
    let times = R.worth || 0;
    if (verdict) times = verdict.mean ? 0 : Math.max(earns(verdict), times); // never less than what stood on the screen (sofar in tales.js)
    const told = verdict ? Math.min(times, worth(verdict)) : times, liked = Math.round(this.thrill(times) * 10) / 10; // what they say and remember goes by this, and not by what it pays
    times = this.shown(times);
    const fits = verdict?.fits && this.thrill(worth(verdict)) >= 0.8 && !own && !R.host ? Math.round(Math.min(FITS, TOP - times) * 10) / 10 : 0; // goes by the story alone, and not by good company
    times = Math.round((times + fits) * 10) / 10;
    const story = own?.free ? 0 : Math.round(honest * times * 10) / 10;
    const cut = Math.round((given - worn + story) * R.help * 10) / 10; // what the questions about the way cost
    const bumps = Math.round((given - worn + story - cut) * Math.min(1, R.hurt || 0) * 10) / 10;
    const half = R.arrow && !R.first && !own?.free ? Math.round(honest * ARROW * 10) / 10 : 0, swap = own?.free ? fare : 0; // what was paid with something else than money
    if (R.turns) this.talk.keep(verdict, Math.round(this.thrill(told) * 10) / 10); // word gets around of a story, not of good company
    const before = this.rank, extra = own?.free ? R.extra || 0 : above(R, fare), proper = own?.free ? 0 : adds(R, honest); // extra: promised when the driver would not go there, or agreed on later (haggle.js)
    const net = fare + given + proper + story + extra - worn - cut - bumps - half - swap, fee = card === 'card' ? Math.round(net * FEE * 100) / 100 : 0; // what the POS keeps of all that goes through it
    const tolls = own?.free || R.air === 'flat' || R.p.guest ? 0 : R.tolls || 0; // what the driver has paid for them already: no part of what the ride has earned
    this.money += net - fee + tolls;
    this.done++;
    if (stars >= 3) this.good++;
    this.g.record.note('paid', { ...this.progress(R), fare, ...(R.air && { air: R.air }), ...(rig && { rig }), tip, ...(proper && { proper }), story, cut, ...(R.hurt && { bumps, hurt: Math.round(R.hurt * 100) / 100 }), half, ...(worn && { dents: worn }), ...(extra && { extra }), ...(swap && { swap }), ...(card && { card }), ...(fee && { fee }), ...(short && { short }), tour, stars, times, ...(fits && { fits }), ...(R.turns && !verdict && { unmarked: true }), ...(R.turns && { seen: this.shown(R.worth || 0), ...(verdict && { company: verdict.company }) }) });
    this.shift++;
    if (bought.charm) bought.luck(bought.charm - 1); // another ride with the luck of the coin (pita.js)
    this.freeAt = this.t;
    this.g.record.end(R, 'paid', { fare, tip: tip + proper + extra, story, cut: Math.round((cut + bumps + worn + half + swap + fee + short) * 100) / 100, stars, times }, false, own?.then);
    this.stars.push(stars);
    this.save();
    this.g.streets?.settle();
    const done = this.workshop.arrive(R);
    const both = !own && R.p.pair && stars >= 3 && liked < 0.8 && this.pair.bye(R);
    const merry = !own && !both && !(card === 'none' && !R.card.at) && !R.host && !done && !R.p.guest && !(liked >= 0.8 && R.hurt > 0.6) && this.wishes(BYES[liked >= 2 ? 'great' : liked >= 0.8 ? 'good' : stars >= 4.5 ? 'fine' : stars >= 3 ? 'plain' : 'poor']);
    const bye = merry ? merry : own ? own.bye : both ? [both[0][1], ''] : R.host ? this.host.bye(R) : done ? done : card === 'none' && !R.card.at ? BYE : liked >= 0.8 && R.hurt > 0.6 ? KEPT : liked >= 2 ? pick(PARTING.great) : liked >= 0.8 ? pick(PARTING.good) : stars >= 4.5 ? pick([['Ευχαριστώ πολύ, κρατήστε τα ρέστα!', 'Thank you, keep the change!'], ...(R.arrow || bought.guided ? [] : [['Τέλεια, ούτε GPS δεν χρειαστήκατε!', "Perfect, you didn't even need GPS!"]])]) : stars >= 3 ? [['Ευχαριστώ, καλή συνέχεια.', 'Thanks, have a good one.']][0] : [['Επιτέλους. Αντίο.', 'Finally. Goodbye.']][0], last = this.kept(bye, (to) => (both ? this.pair.now(R, both, to) : this.say(...bye, undefined, undefined, undefined, to)));
    // what the passenger writes on it when no story was told, and the ride by its name on the server, for whoever wants to send it to a friend
    const line = own ? own.line : remark({ hits: R.hits, tour, late, lost: R.lost, arrow: R.arrow, asks: R.asks, wet: R.wet, tourist: R.tourist, stars, talked: !!R.turns }, this.wrote);
    this.wrote = [...(this.wrote || []), line].slice(-6);
    this.paper = 0;
    const deal = this.talk.tells(), pass = !deal && !this.second && (this.shift === 1 || this.done === 2) && this.talk.price; // on the first one of a shift. The first of all says where the next passenger is, and nothing else
    if (pass) this.g.record.note('pass', { at: 'receipt' });
    if (verdict?.mean) this.tape.mark(0, true);
    const film = this.tape.cut() ?? this.tape.quick(last), paper = { remark: words(line, TALK), to: plain(R.dest.el.replace(/^(στ[ηο]ν?|στους|στις|στα) /, '')), fare, rig, ...(R.air && { air: R.air }), ...(tolls && { tolls }), tour, tip, proper, extra, cut, bumps, worn, half, ...(swap && { swap }), ...(fee && { fee }), ...(short && { short, lied: card === 'caught' }), stars, story: R.turns ? { sum: story, times, ...(fits && { fits }), el: verdict?.title, remark: own ? words(own.line) : verdict?.remark, ...(verdict?.mean && this.shown(R.worth || 0) && { mean: true }) } : null };
    this.slip = this.g.record.session ? { ride: R.key, line, clip: film && { ...film, paper, mark: { x: R.dest.px, z: R.dest.pz }, meter: film.peak?.meter ?? [R.shown, R.tariff], who: R.p, mood: film.peak?.force ? Math.min(-1, R.mood) : R.mood } } : null;
    if (this.slip?.clip) this.g.record.note('film', { of: film.lines ? 'talk' : film.flat ? 'map' : film.peak.force ? 'crash' : 'speed' });
    const [who, seen] = this.second ? this.beckon() : [];
    if (this.done === 1) this.g.record.note('onward', { ...(who && { metres: Math.round(Math.hypot(who.x - this.g.car.x, who.z - this.g.car.z)), seen }) });
    hud.receipt({ ...paper, pass, tasted: this.talk.sipped, deal, onward: who && this.whereTo(who, seen), sends: this.slip && (film ? (film.flat ? 'way' : 'clip') : 'slip'), next: this.next, rank: this.rank > before ? { ...this.level, el: title(this.level) } : null });
    if (card === 'card') sound.card();
    else if (!swap) sound.cash();
    this.goodbye(R, R.dest.walk);
    this.wait = R.turns ? 10 : 5.5;
    if (this.second) this.paper = this.wait + PAPER; // it goes as soon as they drive on: it would hang before the street, and the next one waits there
  }
  /** They get out and walk away, and the cab is free. to: the way to the door, if it is known. */
  goodbye(R, to) {
    const { car, people, cabin, hud, sound } = this.g;
    sound.door();
    people.setRider(null);
    const c = Math.cos(car.h), s = Math.sin(car.h);
    const p = Object.assign(R.p, { x: car.x + c * door(R.p) - s * 1.45, z: car.z + s * door(R.p) + c * 1.45, h: car.h + Math.PI / 2, wave: 0, stride: 0, phase: 0, t: 3 });
    if (to && this.g.city?.barred(car.x, car.z, ...to[0])) to = null; // not through the rail of an avenue
    // to the door of the house if the way there is known; if that is on the other side of the road, round behind the cab
    const over = to && (to[0][1] - car.z) * c - (to[0][0] - car.x) * s < 1.5;
    // or on to the pavement by the door, and away like anybody else
    const near = !to && this.g.nav.nearest(p.x, p.z, 30, (e) => e.cls < 5 && (people.path(e, 1) || people.path(e, -1)));
    const [ex, ez, dx, dz] = near ? this.g.nav.at(near.e, near.s, 1) : [0, 0, 1, 0], sgn = (p.z - ez) * dx - (p.x - ex) * dz > 0 ? 1 : -1, P = near && people.path(near.e, sgn);
    if (to) people.send(p, [...(over ? [1.6, -1.7].map((v) => [car.x - c * 3.6 - s * v, car.z - s * 3.6 + c * v]) : []), ...to], over ? 3 : 0);
    else if (P) {
      Object.assign(p, { lane: Math.random(), shy: 0, v: 1.25, dodge: 0, brolly: true, held: 0 });
      people.enter(p, near.e, sgn, Math.min(Math.max(near.s, P[0]), P[1]), dx * c + dz * s > 0 ? 1 : -1);
      people.walkers.push(p);
    } else people.actors.push((this.gone = p));
    this.queue.length = 0;
    this.tape.clear();
    this.hold(false, true);
    this.refusal.end();
    this.rare?.left(R);
    this.workshop.end(R);
    this.pita.end(R);
    this.g.map.ride(null, null);
    hud.job(null);
    this.empty = this.unseen = 0;
    cabin.drawMeter(0, 1, false);
    hud.stats(this);
    this.talk.leave();
    if (p.mate) this.pair.leave(p);
    this.ride = null;
    this.state = 'leaving';
  }
}
