// Now and then a passenger owns a workshop, hears what is wrong with the cab and offers to put it right: brakes that hold better. Not since there are garages (PARTS). Whoever says yes
// pays when they get there, and drives with it from then on (cab/drive.js). They only offer what the driver can pay.
// Another one sells a GPS, in the same way: who that is and what they say is in dealer.js.
import { means } from './answers.js';
import { bought, NAMES, PRICES } from './bought.js';
import * as dealer from './dealer.js';

/** What they offer. Nothing: since there are garages (ui/bench.js) brakes and tyres for the rain are to be had there alone. With 'brakes' in here passengers sell those again. */
export const PARTS = [];
const RIDES = 4, OFTEN = 0.5; // rides of this browser before the first of them, and how many passengers they are from then on, while there is something to offer
const APART = 12 * 60, PATIENT = 3; // seconds from one to the next, and longer for each no, but no longer than after so many
const SOONEST = 14, LATEST = 40, NEAR = 260; // seconds into the ride when they speak up at the earliest, and without any braking; metres before the end where it is too late for it
const ONCE_MORE = 75; // seconds after the first time
const HARD = -4.5; // m/s² of braking that one feels in the back

/** What they say: [Greek, English] as everywhere, though no tourist owns a workshop here. */
export const OFFER = {
  brakes: ['Τρίζουν τα φρένα σας. Έχω συνεργείο. Σαράντα ευρώ και στρώνουν.', 'Your brakes squeal. I own a workshop. Forty euros and they are fine.'],
};
export const ANSWERS = {
  yes: ['Εντάξει, κάντε τα.', 'All right, do it.'],
  no: ['Άλλη φορά.', 'Another time.'],
};
export const REPLY = {
  yes: ['Τα εργαλεία τα έχω μαζί. Φτάνουμε και σας τα φτιάχνω.', 'I have my tools with me. We get there and I do it.'],
  no: ['Όπως θέλετε. Κρατάτε αποστάσεις.', 'As you like. Keep your distance.'],
};
/** As they get out: it is done. */
export const DONE = {
  brakes: ['Έτοιμα τα φρένα. Πατάτε ελαφρά, τώρα πιάνουν.', 'The brakes are done. Go easy on them, now they bite.'],
};
/** «Τι τα κάνουμε τα λεφτά;» is what drivers asked each other on the wireless. Somebody says it once, to whoever has some and has bought nothing nor met anybody who sells. The seller is at the red lights: street/seller.js. */
export const HINT = ['Γεμάτο πορτοφόλι. Σταματήστε σε κανένα κόκκινο, όλο και κάτι θα σας πουλήσουν.', 'A full wallet. Stop at a red light now and then, somebody is bound to sell you something.'];
const FULL = 10; // euros
/** All of it that is said aloud, for whoever records it. */
export const LINES = [...Object.values(OFFER), ...Object.values(REPLY), ...Object.values(DONE), HINT];

/** Who they are, for those who talk to them: one for each voice. As PEOPLE in tales.js. */
export const OWNERS = [
  { is: 'stavros', name: 'Μάριος', about: 'a young mechanic with a small workshop of his own, on foot because his own car is being repaired, calm, listens to engines more than to people',
    facts: ['took over the workshop from his uncle, with the uncle still in it', 'sings along with drills, and only then', 'his own car has been waiting for a part for two months', 'can tell a car by its horn', 'a customer pays him in tomatoes'] },
  { is: 'miltiadis', name: 'κύριος Θόδωρος', about: 'an elderly mechanic who has had the same workshop for forty years, blunt, thinks that nobody looks after a car any more',
    facts: ['closes at four and tells nobody why', 'has a calendar on the wall from 1994 because he likes the picture', 'three taxi drivers owe him money and all three wave at him', 'never drives, he says he knows too much', 'keeps every spare part, just in case'] },
  { is: 'anna', name: 'Ρένα', about: 'a young mechanic with a workshop of her own, quick and practical, used to people asking her where the mechanic is',
    facts: ['learnt it on the moped of her brother, without telling him', 'eats her lunch in whichever car has the best seats', 'has a customer who only trusts her with the horn', 'hears a loose bolt from the other side of the street', 'her hands never get quite clean before a wedding'] },
  { is: 'chrysa', name: 'κυρία Φωτεινή', about: 'an elderly woman who has run a workshop since her husband retired from it, and runs it better, dry, sure of herself',
    facts: ['her husband brings the coffee now', 'can guess the mileage from how a door closes', 'has never lost a screw, she says', 'writes every bill by hand, in capitals', 'sends the inspector away with a slice of cake'] },
];

/** What a passenger who has just got in could offer, or undefined. luck: from 0 to 1. */
export function could({ money, done, now, tourist, luck }, has = bought, parts = PARTS) {
  if (tourist || done < RIDES || luck > OFTEN || has.since('mechanic', now) < APART * (1 + Math.min(has.refused(parts), PATIENT))) return undefined;
  return has.next(parts, money);
}

export const wonders = ({ money, tourist }, has = bought) => !tourist && money >= FULL && !has.has.size && !['hint', 'seller', 'mechanic', 'dealer', 'gps'].some((who) => has.called[who]);

/** Whether a passenger may bring something up now: nobody speaks or is about to, and nothing else is going on. */
export const open = (f, R) => f.hush <= -1 && !(f.asking || f.queue.length || f.turning || f.refusal.step || R.quits || R.out || R.waiting || f.talk.busy || f.g.onair?.soon);

/** A question from the back seat that wants a yes or a no, for R.ask: a spoken one counts for longer than the buttons are there. to: who asks, for the log, yes: other words that are one.
    minds: see Answers.ask. */
export const yesNo = (to, ask, yes, minds) => Object.assign(ask, { to, hears: (text, says) => minds?.(text) || means(yes)(text, says), late: 30, minds });

/** What the passenger who talks knows of their own offer. Without it they let the driver have the GPS for eighty euros, and then for half, and it never came. */
export function deal(repair) {
  const { part, at, yes, soon } = repair || {}; // null once they have only said what the money is for
  if (!at || !PRICES[part]) return '';
  if (part === 'gps') return yes ? " The driver has just bought the passenger's GPS, and it is on the windscreen." : ` The passenger has offered the driver a GPS for ${PRICES.gps} euros, never for less. ${soon ? 'The driver does not have that much yet, so it is not for sale in this ride.' : 'It stays in its box until the driver says that they take it. Never promise it for later, and never hand it over or count the money yourself: if the driver seems to want it, ask whether they take it, and nothing else.'}`;
  return ` The passenger has offered to put right the ${part} for ${PRICES[part]} euros, never for less${yes ? ', and does it when they get there: that is agreed' : '. The driver has not said yes'}.`;
}

/** Part of Fares: asks once in a ride, and a second time for what is dearest if nobody answered. R.repair: { part, at: when they asked, yes, soon: they only mention it, twice }. part: also 'gps', and 'hint' for what the money is for. */
export class Workshop {
  constructor(fares) {
    this.f = fares;
  }
  /** Somebody has got in: is it one of them? */
  board(R) {
    const { f } = this, { clock } = f.g, is = () => ({ money: f.money, done: f.done, now: clock.now, tourist: R.tourist, luck: Math.random() }), gps = dealer.sells(is()), part = !gps && could(is());
    if (gps || part) R.repair = gps || { part };
    else if (f.pedlars !== false && wonders(is())) R.repair = { part: 'hint' };
  }
  /** Whether this passenger still has that to say: small talk comes after it. However long it takes: whoever talks with them leaves them few quiet moments. d: metres to the destination. */
  waits(R, d) {
    return !!R.repair && !R.repair.at && d > NEAR;
  }
  update(R, d) {
    if (this.unheard(R, d)) return this.gps(R);
    if (!this.waits(R, d)) return;
    const { f } = this, { car } = f.g;
    if (car.accel < HARD && R.t > SOONEST - 6) R.repair.felt = true; // now they have a reason
    if (R.t < (R.repair.felt ? SOONEST : LATEST) || !open(f, R)) return;
    this.offer(R);
  }
  /** The GPS is for sale, and the driver has said nothing to that: the buttons are there for eleven seconds, in the middle of the traffic. So they say it once more. */
  unheard(R, d) {
    const { part, at, yes, soon, twice } = R.repair || {};
    return part === 'gps' && !!at && !soon && !twice && yes === undefined && this.f.money >= PRICES.gps && R.t > at + ONCE_MORE && d > NEAR && open(this.f, R);
  }
  offer(R) {
    const { f } = this, { part } = R.repair;
    R.repair.at = R.t;
    if (part === 'gps') return this.gps(R);
    bought.call(part === 'hint' ? part : 'mechanic', f.g.clock.now);
    if (part === 'hint') {
      R.repair = null; // the seller stays away from who has something to say, and now he may come
      R.openAt = Math.max(R.openAt || 0, R.t + 12);
      return f.say(...HINT), f.g.record.note('hint');
    }
    f.say(...OFFER[part]);
    R.ask = yesNo('mechanic', [true, false].map((yes) => [ANSWERS[yes ? 'yes' : 'no'], [REPLY[yes ? 'yes' : 'no']], 0, () => this.agreed(R, yes)]));
    R.openAt = Math.max(R.openAt || 0, R.t + 25); // no other subject right after it
  }
  /** Whether a GPS is to be had in this ride, for whoever has the money: then the server listens for a yes in whatever the driver says. The passenger must not play a sale that never happens. */
  sells(R) {
    return R.repair?.part === 'gps' && this.f.money >= PRICES.gps && !!this.f.answers.waits('dealer');
  }
  /** The one with the GPS. */
  gps(R) {
    const { f } = this, { soon, at } = R.repair, { OFFER, ANSWERS, REPLY, TAKE, wants } = dealer, twice = (R.repair.twice = R.t > at);
    bought.call(soon ? 'gps' : 'dealer', f.g.clock.now);
    f.say(...OFFER[soon ? 'soon' : twice || bought.nos.gps ? 'again' : 'gps']);
    R.openAt = Math.max(R.openAt || 0, R.t + (soon ? 12 : 25));
    if (soon) return f.g.record.note('dealer', { soon });
    R.ask = yesNo('dealer', [true, false].map((yes) => [ANSWERS[yes ? 'yes' : 'no'], [REPLY[yes ? 'yes' : 'no']], 0, () => {
      R.repair.yes = yes && f.buy('gps', NAMES.gps); // at once, and it is there for the rest of this ride
      if (!yes) bought.no('gps');
      else if (!R.arrow) f.g.hud.job(R.dest, false, false, R.extra || f.refusal.offer); // no need to pay for the arrow any more
      f.g.record.note('dealer', { yes: R.repair.yes });
    }]), TAKE, (text) => f.money >= PRICES.gps && wants(text));
  }
  agreed(R, yes) {
    const { part } = R.repair;
    R.repair.yes = yes;
    if (!yes) bought.no(part);
    this.f.g.record.note('mechanic', { part, yes });
  }
  /** They are there, and have paid: now it is done. What they say then, or null. */
  arrive(R) {
    const { f } = this, { part, yes } = R.repair || {};
    if (yes && part === 'gps') return dealer.DONE;
    if (!yes || !f.buy(part, NAMES[part])) return null;
    f.g.record.note('repaired', { part });
    return DONE[part];
  }
  /** They have got out. */
  end(R) {
    const { at, yes, soon, part } = R.repair || {};
    if (part && !at) return this.f.g.record.note('no moment', { part, ...(soon && { soon }) });
    if (!at || soon || yes !== undefined) return;
    this.f.g.record.note(...(part === 'gps' ? ['dealer', { yes: false, late: true }] : ['mechanic', { part, yes: false, late: true }]));
  }
}
