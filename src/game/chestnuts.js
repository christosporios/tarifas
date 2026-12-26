// Chestnuts: whoever stops beside one of those who roast them (street/chestnuts.js) can have a paper cone for the dashboard. The driver does not eat while driving. The passengers do:
// now and then one asks for a chestnut, and then there is one less. The seller has said that one of them is bad, and somebody will get it.
import { bought, PRICES } from './bought.js';
import { quiet } from './carols.js';
import { open, yesNo } from './workshop.js';

export const NEAR = 16; // metres from the middle of the cab to the fire
const CALLED = 36; // metres from which somebody who hails walks up to a cab that stands: then it has stopped for them
const OFTEN = 0.65, SOONEST = 16, END = 180; // how many passengers would like one, seconds into the ride, and metres before its end where nobody starts to eat

const TAKE = /(^| )(παρ(τε|ε|ετε)|take|go ahead|help yourself|here you)( |$)/; // that is a yes as well

/** What the seller says. His voice is the one that calls «Κάστανα!» in street/lines.js. */
export const SAY = {
  nuts: ['Δύο ευρώ τα έξι. Το ένα βγαίνει πάντα χαλασμένο.'],
  nuts_sold: ['Καλή όρεξη. Τα τσόφλια στην τσέπη, όχι κάτω.'],
  no: ['Καλά. Εγώ πάντως κάθομαι στη ζέστη.'],
};
/** What a passenger says, and the driver: [Greek, English]. */
export const ASK = ['Κάστανα είναι αυτά; Να πάρω ένα;', 'Are those chestnuts? May I have one?'];
export const ANSWERS = { yes: ['Πάρτε.', 'Go ahead.'], no: ['Τα έχω μετρημένα.', 'I have counted them.'] };
export const REPLY = {
  yes: ['Ευχαριστώ. Στα άλλα ταξί έχει μόνο καραμέλες.', 'Thank you. Other taxis only have sweets.'],
  bad: ['Ευχαριστώ. Μου έτυχε το χαλασμένο.', 'Thank you. I got the bad one.'],
  no: ['Σωστά. Κι εγώ το ίδιο θα έλεγα.', 'Fair enough. I would have said the same.'],
};
export const LINES = [ASK, ...Object.values(REPLY)];

/** Whether he comes over to a cab that has stopped beside him, or why not. It has come to him, so it does not matter who was at the window before. The rest as in carols.js. */
export function may({ money, ...now }, has = bought) {
  if (has.nuts) return 'has some';
  if (money < PRICES.nuts) return 'no money';
  return quiet({ ...now, alone: Infinity, hailer: now.hailer < CALLED ? now.hailer : 1e9 });
}

/** Part of Fares. R.nut: when this passenger asked for one, or -1 if they do not care for chestnuts. */
export class Treat {
  constructor(fares) {
    this.f = fares;
  }
  /** d: metres to the destination. */
  update(R, d) {
    const { f } = this;
    if (R.nut || !bought.nuts || R.t < SOONEST || d < END || f.workshop.waits(R, d) || !open(f, R)) return;
    if (Math.random() > OFTEN) return void (R.nut = -1);
    R.nut = R.t;
    f.say(...ASK);
    const bad = bought.bad && Math.random() * bought.nuts < 1; // before the answer, because what they say to it depends on that
    R.ask = yesNo('chestnut', [[ANSWERS.yes, [REPLY[bad ? 'bad' : 'yes']], bad ? 0 : 1, () => this.gave(R, bad)], [ANSWERS.no, [REPLY.no], 0, () => this.gave(R)]], TAKE);
  }
  /** bad: whether they got the bad one, undefined if they got none. */
  gave(R, bad) {
    if (bad !== undefined) bought.take(bad);
    this.f.g.record.note('chestnut', { yes: bad !== undefined, ...(bad && { bad }), left: bought.nuts });
  }
}
