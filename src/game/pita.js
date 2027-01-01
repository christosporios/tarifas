// The vasilopita, the cake of the New Year with a coin in one piece: all of January somebody gets in with one on their knees, from an office, a club or their mother, and cuts the driver a piece.
// Whoever finds the coin has luck for the year. Here it lasts for LUCKY rides, and in January: the police fine them half as often at a check (street/check.js), and the rare passengers come twice as often (rare.js). It brings no money. Often enough nobody finds it, and now and then the passenger does.
import { LUCKY, bought } from './bought.js';
import { dayAt } from './season.js';
import { open, yesNo } from './workshop.js';

const WEEK = 7, OFTEN = [0.35, 0.15]; // until that day of January nobody talks of anything else. How many passengers have one until then, and after it
const APART = 40 * 60; // seconds from one to the next: nobody can eat more
const SOONEST = 18, END = 220; // seconds into the ride, and metres before its end where nobody takes out a knife
export const COIN = 0.2; // how often it is in the driver's piece, and as often in that of the passenger

const TAKE = /(^| )(κοψ\S*|κοβ\S*|δωσ\S*|φερ\S*|please|go on)( |$)/; // that is a yes as well

/** What a passenger says, and the driver: [Greek, English]. tourist: they have it from their hotel. */
export const ASK = {
  home: ['Καλή χρονιά. Έχω βασιλόπιτα από τη μάνα μου. Να σας κόψω ένα κομμάτι;', 'Happy New Year. My mother made this cake, and there is a coin in it. May I cut you a piece?'],
  work: ['Κόψαμε πίτα στη δουλειά και περίσσεψε η μισή. Θέλετε ένα κομμάτι;', 'We cut the New Year cake at work and half of it is left. Would you like a piece?'],
  tourist: ['Μου έδωσαν μια πίτα στο ξενοδοχείο και μου είπαν να προσέχω τα δόντια μου. Θέλετε;', 'The hotel gave me this cake and told me to mind my teeth. Would you like a piece?'],
};
export const ANSWERS = { yes: ['Κόψτε.', 'Go on, then.'], no: ['Έφαγα ήδη τρεις.', 'I have had three already.'] };
export const REPLY = {
  coin: ['Το φλουρί. Σε εσάς έπεσε. Εγώ την κουβαλούσα, αλλά δεν πειράζει.', 'The coin. It was in yours. I did all the carrying, but never mind.'],
  mine: ['Κάτι δάγκωσα. Το φλουρί. Η χρονιά ξεκίνησε, το δόντι όχι.', 'I bit on something. The coin. The year is off to a good start, my tooth is not.'],
  piece: ['Τίποτα; Ούτε εγώ. Θα το κράτησε ο φούρναρης.', 'Nothing? Me neither. The baker must have kept it.'],
  no: ['Σωστά. Η τέταρτη πέφτει βαριά.', 'Quite right. The fourth one is heavy.'],
};
export const LINES = [...Object.values(ASK), ...Object.values(REPLY)];

/** Whether somebody who gets in now has one with them. luck: from 0 to 1. Not for a driver who still has some of theirs: the coin is found once. */
export function has({ now, luck }, is = bought) {
  const { m, d } = dayAt(now);
  return m === 1 && !is.charm && luck < OFTEN[+(d > WEEK)] && is.since('pita', now) > APART;
}
/** Whether the driver has the luck of the coin now. It is over with the month, however many rides are left. */
export const lucky = (now, is = bought) => is.charm > 0 && dayAt(now).m === 1;
/** What whoever talks with the driver knows of it, or '' until they have offered some: they would do that twice. */
export function knows({ pita } = {}) {
  if (!pita?.at) return '';
  const then = { coin: 'The driver has had a piece, and the coin was in it.', mine: 'Both have had a piece, and the coin was in that of the passenger.', piece: 'Both have had a piece, and nobody has found the coin.', no: 'The driver did not want any.' }[pita.is];
  return ` The passenger has a vasilopita on their knees, the Greek cake of the New Year with a coin baked into one piece.${then ? ` ${then}` : ''} Never say of yourself who finds the coin, or that there is another piece.`;
}

/** Part of Fares. R.pita: this passenger has one. at: when they offered some of it, is: what came of that, as in REPLY. */
export class Pita {
  constructor(fares) {
    this.f = fares;
  }
  /** Somebody has got in. Whoever has something to sell has their hands full. */
  board(R) {
    if (!R.repair && has({ now: this.f.g.clock.now, luck: Math.random() })) R.pita = {};
  }
  /** d: metres to the destination. */
  update(R, d) {
    const { f } = this;
    if (!R.pita || R.pita.at || R.t < SOONEST || d < END || f.workshop.waits(R, d) || !open(f, R)) return;
    const luck = Math.random(), is = luck < COIN ? 'coin' : luck < COIN * 2 ? 'mine' : 'piece'; // before the answer, because what they say to it depends on that
    R.pita.at = R.t;
    R.nut ||= -1, R.smelled ||= -1, R.looked = true; // one thing to eat is enough for a ride, and one thing to talk about
    R.openAt = Math.max(R.openAt || 0, R.t + 20);
    bought.call('pita', f.g.clock.now);
    f.say(...ASK[R.tourist ? 'tourist' : Math.random() < 0.5 ? 'home' : 'work']);
    R.ask = yesNo('pita', [[ANSWERS.yes, [REPLY[is]], 1, () => this.cut(R, is)], [ANSWERS.no, [REPLY.no], 0, () => this.cut(R, 'no')]], TAKE);
  }
  /** They have got out, and may never have had an answer. */
  end(R) {
    if (R.pita?.at && !R.pita.is) this.f.g.record.note('pita', { yes: false, late: true });
  }
  cut(R, is) {
    const { hud, record } = this.f.g;
    R.pita.is = is;
    if (is === 'coin') bought.luck(LUCKY), hud.toast(`Βρήκατε το φλουρί. Για ${LUCKY} κούρσες, λιγότερα πρόστιμα στα μπλόκα και πιο συχνά ειδικοί επιβάτες`, 8);
    record.note('pita', { yes: is !== 'no', ...(is === 'coin' && { coin: true }), ...(is === 'mine' && { theirs: true }) });
  }
}
