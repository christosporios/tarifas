// Alcohol tests. At night the police close a street here and there: everybody queues, one after another blows into the little machine, and drives on.
// Where and when follows from the city's clock alone, as in shut.js, so that the city server and every page agree without a word. What the other cars do there is in flow.js.
// No picture in here: the police are in src/street/check.js.
import { dayAt, momentOf } from './clock.js';

// Where: [name in the map, x, z, which way they drive in degrees], in metres: the front of the first car that waits. Those that most rides go through come first.
// Each has room behind it for a queue and a wide pavement next to it, and no lights, no bus stop, no bus lane and no tracks near it: check.test.js says so.
// Not in Βασιλίσσης Σοφίας before Σύνταγμα: with that light so close behind it a cab stood there for two minutes now and then.
export const SPOTS = [
  ['Αθηνάς', -733, -269, -78],
  ['Πεσμαζόγλου', -308, -626, 147],
  ['Ρηγίλλης', 698, 189, -83],
  ['Βασιλέως Γεωργίου Β΄', 536, 258, 8],
  ['Μισαραλιώτου', -680, 906, 46],
  ['Ρήγα Φεραίου', -110, -617, -33],
  ['Χατζηχρήστου', -556, 850, -161],
  ['Χαλκοκονδύλη', -463, -1166, 11],
  ['Αθηνάς', -700, -428, 102],
  ['Ασκληπιού', 12, -705, -33],
  ['Σπύρου Μερκούρη', 1080, 789, 97],
  ['Αγίου Κωνσταντίνου', -1012, -1045, -168],
  ['Παναγή Τσαλδάρη', -1429, -484, 151],
  ['Αχαρνών', -715, -1370, -88],
  ['Στουρνάρη', -458, -1348, -169],
  ['Αγίων Ασωμάτων', -1262, -355, 60],
  ['Πειραιώς', -1653, -340, 137],
  ['Παναγή Τσαλδάρη', -994, -727, -29],
  ['Βεΐκου', -1155, 1322, 143],
  ['Σουηδίας', 1108, -443, 163],
  ['Ερμού', -1135, -197, 11],
  ['3ης Σεπτεμβρίου', -483, -1529, -79],
  ['Ασκληπιού', 341, -916, -33],
  ['Μιχαλακοπούλου', 1438, 17, -17],
  ['Υμηττού', 625, 1393, 144],
];
// What the police say, by occasion: both of these voices have all of it (lib/prompts.ts), and it is always on the screen as well.
export const VOICES = ['stavros', 'miltiadis'];
export const SAY = {
  blow: ['Καλησπέρα σας. Αλκοτέστ. Φυσήξτε εδώ.', 'Καλησπέρα. Φυσήξτε στο μηχάνημα. Όχι σ’ εμένα. Στο μηχάνημα.'],
  both: ['Καλησπέρα. Μόνο ο οδηγός φυσάει. Εσείς πίσω, όχι.'], // with a passenger
  zero: ['Μηδέν. Μόνο φραπέ βγάζει. Περάστε.', 'Μηδέν. Με τέτοια πνευμόνια, κλαρίνο έπρεπε να παίζετε. Περάστε.', 'Μηδέν. Στα νεύρα όμως είστε πάνω από το όριο. Περάστε.', 'Εντάξει είστε. Πάμε, πάμε, μας κλείσατε τον δρόμο.'],
  dents: ['Μηδέν αλκοόλ. Τότε τα τρακαρίσματα πώς τα εξηγείτε; Περάστε.'],
  feast: ['Μηδέν. Μόνο μελομακάρονο δείχνει. Χρόνια πολλά.'],
  again: ['Πάλι εσείς; Περάστε, περάστε.'],
  go: ['Πάμε, πάμε, προχωράμε!'],
  ran: ['Πού πάτε; Εδώ! Αλκοτέστ!'],
};
/** What a passenger says in the queue: [Greek, English]. */
export const QUEUE = [
  ['Ουρά για αλκοτέστ. Το ταξίμετρο γράφει, έτσι;', "A queue for the breath test. And the meter's running, isn't it?"],
  ['Αλκοτέστ έχει μπροστά. Εγώ ήπια, αλλά εγώ δεν οδηγώ.', "There's a breath test up ahead. I did have a drink. But I'm not the one driving."],
  ['Μπλόκο. Μην ιδρώνετε, εσείς μόνο καφέ πίνετε.', "A checkpoint. Don't sweat, you only ever drink coffee."],
];
const HOUR = momentOf(0, 1) - momentOf(0, 0), NOON = 12 * HOUR;
const FROM = 20, SPELL = 3 * HOUR, SPELLS = 3; // from which hour of the day, how long in one place, and in how many a night
const SET = 0.15 * HOUR, OVER = 2.8 * HOUR; // from when on they stop cars there, and until when
const MANY = 7, APART = 350, OFTEN = 1.5; // so many at once, so many metres from each other, and how much more often in the first places of the list
const LONG = 14, SHORT = 1.6, ALMOST = 1.7; // seconds that one of the others stands there: alone, with a long queue behind, and how much faster it goes for each one in it

/** The same number between 0 and 1 for the same a and b, on every computer. */
function chance(a, b) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 1, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
/** Which places, in one spell of the night. */
export function plan(spell) {
  const out = [];
  for (let k = 0; k < 90 && out.length < MANY; k++) {
    const n = Math.floor(chance(spell, k) ** OFTEN * SPOTS.length), [, x, z] = SPOTS[n];
    if (!out.some((m) => Math.hypot(SPOTS[m][1] - x, SPOTS[m][2] - z) < APART)) out.push(n);
  }
  return out;
}

/** Where they are at the moment. One for a map: `nav.checks`. */
export class Checks {
  constructor(nav) {
    this.nav = nav;
    this.on = []; // { id, name, e, dir, s: how far along the street for whoever drives there, x, z, dx, dz, from, to }
    this.lines = new Map(); // the same by street and direction, as in `id` of flow.js, while cars are stopped there
    this.turn = 0; // goes up whenever they begin or stop
    this.spell = this.now = this.next = NaN;
  }
  /** Says what time it is, in milliseconds of the city's clock. Costs nothing unless something changes. */
  set(ms) {
    const back = ms < this.now;
    this.now = ms;
    if (!back && ms < this.next) return;
    const day = dayAt(ms - NOON), from = momentOf(day, FROM), k = Math.floor((ms - from) / SPELL), start = from + k * SPELL; // a night belongs to the day on which it began
    const spell = k < 0 || k >= SPELLS ? null : day * SPELLS + k;
    if (spell !== this.spell) (this.spell = spell), (this.on = spell === null ? [] : plan(spell).map((n) => this.place(spell * SPOTS.length + n, n, start + SET, start + OVER)).filter(Boolean));
    this.lines = new Map(ms >= start + SET && ms < start + OVER ? this.on.map((c) => [c.dir > 0 ? c.e.i : -1 - c.e.i, c]) : []);
    this.turn++;
    this.next = spell === null ? momentOf(k < 0 ? day : day + 1, FROM) : [start + SET, start + OVER, start + SPELL].find((t) => t > ms);
  }
  place(id, n, from, to) {
    const { nav } = this, [name, x, z, deg] = SPOTS[n], hit = nav.nearest(x, z, 12, (e) => e.main && nav.names[e.name]?.[0] === name);
    if (!hit) return null; // the map has changed
    const [, , ex, ez] = nav.at(hit.e, hit.s, 1), dir = hit.e.one || ex * Math.cos((deg * Math.PI) / 180) + ez * Math.sin((deg * Math.PI) / 180) > 0 ? 1 : -1, s = dir > 0 ? hit.s : hit.e.len - hit.s, [px, pz, dx, dz] = nav.at(hit.e, s, dir);
    return { id, n, name, e: hit.e, dir, s, x: px, z: pz, dx, dz, from, to };
  }
  /** Are cars stopped somewhere in this street? */
  has(e) {
    return this.lines.has(e.i) || this.lines.has(-1 - e.i);
  }
}
/** How long one of the others stands there: whoever is alone has to stay until the next one comes, or nearly. queue: how many wait behind it, n: any number of its own. */
export const takes = (queue, n) => Math.max(SHORT, LONG / ALMOST ** queue) + (n % 8 ? 0 : 3); // now and then somebody has something to explain
