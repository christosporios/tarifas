// A souvlaki in the cab: whoever stops before a shop whose sign says so (street/souvlaki.js) can have one. The driver eats it at the wheel (cab/souvlaki.js), and for a few
// rides nobody needs to be told: some ask for a bite, some want the window open, and one is from the other city.
import { TALK } from '#talk';
import { bought, PRICES } from './bought.js';
import { quiet } from './carols.js';
import { open, yesNo } from './workshop.js';

export const NEAR = 16; // metres from the middle of the cab to the spit, or to the door of the shop: across the pavement and whoever has parked there, and a little further along
const CALLED = 36, AGAIN = 3 * 60; // metres from which somebody who hails walks up to a cab that stands, and seconds that whoever has just refused one is left alone, by all of them
const FROM = 11, TILL = 4; // hours
const OFTEN = [0, 0.6, 0.8, 1], SOONEST = 13, END = 180; // how many say something, by how many rides it still smells; seconds into the ride, and metres before its end where nobody begins
const SLOW = 14, APART = 15 * 60; // m/s, for otherwise it is past before they have said it, and seconds from one tip to the next

/** Whether the spit turns out on the pavement at this hour. In the shops there is always one that does. */
export const turning = (hour) => hour >= FROM || hour < TILL;

/** What the one at the grill says. again: to a driver who has had one before, though it was somewhere else. */
export const SAY = {
  souvlaki: ["Πίτα γύρο, απ' όλα; Τέσσερα ευρώ."],
  again: ['Το γνωστό; Τέσσερα ευρώ.'],
  souvlaki_sold: ['Διπλό κρεμμύδι. Σήμερα θα έχετε ησυχία.'],
  no: ['Κι εγώ κάνω. Από Δευτέρα.'],
  late: ['Σκεφτείτε το. Γυρίζει όλη μέρα.'],
  left: ['Θα κρυώσει.'],
};
export const TAKE = "Απ' όλα", REFUSE = 'Κάνω δίαιτα'; // on the buttons
export const YES = /(^| )(παιρνω|παρω|βαλ\S*|δωσ\S*|φερ\S*|τυλι\S*|πεινα\S*|απ'? ?ολα)( |$)/; // said to him that is a yes

/** What passengers say, [Greek, English], and the two answers with what they say to those, what it does to their mood and how many bites it takes: Infinity is all that is left.
 *  if: who says so. left: how much there is still of it, old: an elderly voice, tree: a scented tree hangs at the mirror. No tourist says any but the last.
 *  A city may have some of its own, also in place of one of these: `snack` in src/cities/<id>/talk.js. away there: from somebody who is not from there. */
export const REMARKS = [
  { id: 'bite', if: (is) => is.left > 1, say: ['Πεινάω από το πρωί. Να δαγκώσω μία;', "I haven't eaten since this morning. May I have a bite?"], answers: [
    [['Μία.', 'One.'], ['Ευχαριστώ. Το κρεμμύδι σας το άφησα.', 'Thank you. I left you the onion.'], 1, 1],
    [['Έχει κρεμμύδι.', 'It has onions.'], ['Έχω και ραντεβού. Καλά που το είπατε.', "And I have a date. Good that you said so."], 0]] },
  { id: 'whole', if: (is) => is.left > 1, say: ['Να δοκιμάσω λίγο; Ίσα για τη γεύση.', 'May I try a little? Just for the taste.'], answers: [
    [['Λίγο.', 'A little.'], ['Λίγο έφαγα. Λίγο είχε μείνει.', 'I had a little. There was only a little left.'], 1, Infinity],
    [['Δεν φτάνει για δύο.', "It won't do for two."], ['Έτσι έλεγε κι ο άντρας μου. Χωρίσαμε.', 'My husband used to say so. We are divorced.'], 0]], her: true },
  { id: 'cheek', say: ['Μυρίζει σουβλάκι. Τρώγατε εδώ μέσα;', 'It smells of souvlaki. Were you eating in here?'], answers: [
    [["Ναι, απ' όλα.", 'Yes, with everything.'], ['Τουλάχιστον το παραδέχεστε.', 'At least you admit it.'], 0],
    [['Όχι, ο προηγούμενος.', 'No, the last passenger.'], ['Έχετε τζατζίκι στο μάγουλο.', 'You have tzatziki on your cheek.'], -1]] },
  { id: 'vegan', say: ['Είμαι βίγκαν. Μυρίζει υπέροχα εδώ μέσα.', "I'm vegan. It smells wonderful in here."] },
  { id: 'window', say: ['Μυρίζει κρεμμύδι. Ανοίγω λίγο το παράθυρο;', 'It smells of onions. May I open the window a little?'], answers: [
    [['Ανοίξτε το.', 'Open it.'], ['Τώρα μυρίζει κρεμμύδι και εξάτμιση.', 'Now it smells of onions and exhaust.'], 0],
    [['Καλύτερα κλειστό.', 'Better not.'], ['Καλά. Θα πω ότι είχαμε τραπέζι.', "Fine. I'll say we had guests for dinner."], -1]] },
  { id: 'home', if: (is) => is.old, old: true, say: ['Φαγητό δεν σας έχουν στο σπίτι;', "Don't they feed you at home?"], answers: [
    [['Έχουν. Φακές.', 'They do. Lentils.'], ['Α, τότε καλά κάνατε.', 'Ah, then you did well.'], 1],
    [['Όχι.', 'No.'], ['Αύριο, στην ίδια γωνία. Θα σας έχω τάπερ.', "Tomorrow, at the same corner. I'll bring you a box."], 1]] },
  { id: 'pine', if: (is) => is.tree, say: ['Πεύκο και σουβλάκι. Σαν εκδρομή στην Πάρνηθα.', 'Pine and souvlaki. Like an outing to Parnitha.'], mood: 1 },
  { id: 'gyros', tourist: true, say: ['Γύρος ήταν ή σουβλάκι;', 'Was that a gyros or a souvlaki?'], answers: [
    [['Σουβλάκι.', 'Souvlaki.'], ['Ενδιαφέρον. Ο προηγούμενος οδηγός θύμωσε όταν το είπα.', 'Interesting. The last driver got angry when I said that.'], 0],
    [['Γύρος.', 'Gyros.'], ['Ενδιαφέρον. Ο προηγούμενος οδηγός θύμωσε όταν το είπα.', 'Interesting. The last driver got angry when I said that.'], 0]] },
];
/** A passenger who sees a grill ahead, to a driver who has never had to do with one. In this order, and each only once. */
export const TIPS = [
  ['Στον γυρισμό, εδώ για γύρο. Το κρεμμύδι κρατάει ως αύριο.', 'On the way back, stop here for a gyros. The onion lasts a day.'],
  ['Από εδώ παίρνω πάντα σουβλάκι. Και πάντα το μετανιώνω.', 'I always get my souvlaki here. And I always regret it.'],
];

/** All that is said aloud from the back seat, for whoever records it, each line of a remark once.
 *  @param {{ say: string[], answers?: any[][], tourist?: boolean, old?: boolean, her?: boolean }[]} list
 *  @returns {{ line: string[], tourist: boolean, old: boolean, her: boolean }[]} */
export const lines = (list) => list.flatMap(({ say, answers = [], tourist = false, old = false, her = false }) => [...new Map([say, ...answers.map(([, reply]) => reply)].map((line) => [line[0], { line, tourist, old, her }])).values()]);
export const LINES = lines([...REMARKS, ...TIPS.map((say) => ({ say }))]);

const AGREE = /(^| )(παρτε|παρε|δαγκωστε|δοκιμαστε|φατε|ανοιξτε|αμε|yes|sure|take|go ahead)( |$)/; // that is a yes as well

/** Whether he comes over to a cab that has stopped beside him, or why not. A red light is no reason to stay away: whoever stands there does not know that it would be. since: seconds since the driver last refused one. The rest as in carols.js. */
export function may({ money, since, ...now }, has = bought) {
  if (has.bites) return 'has one';
  if (money < PRICES.souvlaki) return 'no money';
  if (since < AGAIN) return 'too soon';
  return quiet({ ...now, alone: Infinity, hailer: now.hailer < CALLED ? now.hailer : 1e9 });
}

/** With those of this city: in place of the shared one with the same id, and with whatever else that one has. */
const here = () => { const { remarks: own } = TALK.snack, was = (id) => REMARKS.find((r) => r.id === id); return [...REMARKS.filter((r) => !own.some((o) => o.id === r.id)), ...own.map((o) => ({ ...was(o.id), ...o }))]; };
/** What this passenger would say, or undefined: of those that fit them what has not been said for longest, and what has to do with a souvlaki that is still there comes first. */
export function remark(is, said = []) {
  const last = (r) => said.lastIndexOf(r.id), fits = here().filter((r) => !!r.tourist === !!is.tourist && (r.away === undefined || r.away === !!is.away) && (!r.her || is.woman) && (!r.if || r.if(is)));
  const least = Math.min(...fits.map(last)), first = fits.filter((r) => last(r) === least), now = first.filter((r) => r.if);
  return (now.length ? now : first)[Math.floor(is.luck * (now.length || first.length))];
}

/** Part of Fares. R.smells: how many rides it still smelled when they got in, R.smelled: when they said something about it, or -1 if they will not. */
export class Smell {
  constructor(fares) {
    this.f = fares;
  }
  /** Somebody has got in, and has a nose. */
  board(R) {
    R.smells = bought.smells;
    bought.air();
  }
  /** d: metres to the destination. */
  update(R, d) {
    const { f } = this;
    if (!R.smells) return this.tip(R, d);
    if (R.smelled || !R.smells || R.t < SOONEST || d < END || (bought.nuts && !R.nut) || f.workshop.waits(R, d) || !open(f, R)) return;
    if (R.nut > 0 || R.admired || Math.random() > OFTEN[Math.min(R.smells, OFTEN.length - 1)]) return void (R.smelled = -1); // one thing in the cab is enough for a ride
    const r = remark({ tourist: R.tourist, away: R.person?.away, old: R.p.old, woman: R.p.woman, left: bought.bites, tree: bought.has.has('tree'), luck: Math.random() }, bought.said);
    if (!r) return void (R.smelled = -1);
    R.smelled = R.t;
    bought.heard(r.id);
    f.say(...r.say);
    if (!r.answers) return (R.mood += r.mood || 0), this.note(r);
    R.ask = yesNo('souvlaki', r.answers.map(([mine, reply, mood, bites], i) => [mine, [reply], mood, () => (bites && bought.bite(bites), this.note(r, !i))]), AGREE);
  }
  /** Nobody stops at a grill who does not know that one can. */
  tip(R, d) {
    const { f } = this, { car, clock, street } = f.g, k = TIPS.findIndex((_, i) => !bought.said.includes('tip' + i));
    if (R.smelled || k < 0 || R.tourist || R.t < SOONEST || d < END || f.money < PRICES.souvlaki || car.v > SLOW || bought.called.souvlaki !== undefined || bought.called.grill !== undefined || bought.since('tip', clock.now) < APART) return;
    if ((bought.nuts && !R.nut) || f.workshop.waits(R, d) || !open(f, R) || !street?.grills.ahead) return;
    R.smelled = R.t;
    bought.call('tip', clock.now), bought.heard('tip' + k);
    f.say(...TIPS[k]);
    this.note({ id: 'tip' + k });
  }
  note(r, yes) {
    this.f.g.record.note('smell', { of: r.id, ...(yes !== undefined && { yes }), left: bought.bites });
  }
}
