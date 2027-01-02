// The POS. One passenger in five would rather pay by card, and asks on the way whether that is possible. Whoever has the machine from a garage (ui/bench.js) loses FEE of such a ride to it.
// Whoever has none gets the fare and no tip, and the police may fine them for it at a check (street/check.js). With or without one a driver can say that it is broken: some believe it, the others give no tip and a worse mark.
import { PRICES, bought } from './bought.js';
import { plain } from './out.js';
import { agrees } from './answers.js';
import { open } from './workshop.js';

export const FEE = 0.05; // of all that is paid by card
const OFTEN = 0.2, FROM = 5; // how many passengers want to, and after how many rides of a new driver: until then they could not afford the machine
const BELIEVED = 1 / 3; // how many take it that the machine is broken
const SOONEST = 14, END = 180; // seconds into the ride, and metres before its end where it is too late to ask
const ANGRY = 2; // of their mood, which is half a star

/** What a passenger says, and the driver: [Greek, English]. */
export const ASK = [
  ['Με κάρτα μπορώ να πληρώσω;', 'Can I pay by card?'],
  ['Κάρτα παίρνετε; Μετρητά έχω μόνο για κερί στην εκκλησία.', 'Do you take cards? My only cash is for lighting a candle in church.'],
];
export const ANSWERS = { card: ['Φυσικά.', 'Of course.'], none: ['Μόνο μετρητά.', 'Cash only.'], broken: ['Χάλασε το μηχάνημα.', 'The machine is broken.'] };
export const REPLY = {
  card: ['Ωραία. Ανέπαφα, να μη γνωριστούμε κιόλας.', "Good. Contactless, so we needn't get too close."],
  none: ['Καλά, έχω κάτι κέρματα. Ίσα ίσα για την κούρσα.', 'Fine, I have some coins. Just enough for the fare.'],
  fooled: ['Κι εσάς; Και στο προηγούμενο ταξί το ίδιο. Θα είναι το δίκτυο.', 'Yours too? It was the same in the last taxi. It must be the network.'],
  caught: ['Σε όλα τα ταξί χαλάει, και πάντα την ώρα που πληρώνω. Τιπ ξεχάστε.', 'It breaks in every taxi, and always when I pay. Forget the tip.'],
};
/** As they get out, from somebody who never came to ask, where there is no POS. */
export const BYE = ['Κάρτα δεν παίρνετε; Τότε ακριβώς, τόσα έχω σε κέρματα.', "No cards? Then it's exactly the fare, that's all I have in coins."];
export const LINES = [...ASK, ...Object.values(REPLY), BYE];

const BROKEN = /(^| )(χαλ(ασ|αει)\S*|(δεν|δε) (δουλευ\S*|πιαν\S*|λειτουργ\S*)|(δεν|δε) εχ\S* (σημα|δικτυο|ιντερνετ)|broken|\S*t work\S*|no (network|signal))( |$)/, CASH = /(^| )(μετρητα|cash)( |$)/, TAKE = /(^| )(εχω|εχουμε|παιρν\S*|δεχ\S*|καρτα|card\S*)( |$)/;

/** Whether the police could fine them for having none: not before a passenger has asked for it, or they would pay for what they have never heard of. */
export const lacks = (is = bought) => !is.has.has('pos') && is.called.card !== undefined;
/** What the driver's words are: 0 for the first button, 1 for the one about the machine, undefined for neither. */
export function hears(text, has) {
  if (BROKEN.test(plain(text))) return 1;
  const yes = CASH.test(plain(text)) ? false : agrees(text, TAKE);
  return yes === undefined ? undefined : yes || !has ? 0 : 1;
}
/** What whoever talks with the driver knows of it, or '' until they have asked. */
export function knows({ card } = {}) {
  if (!card?.at) return '';
  const then = { card: 'The driver takes cards, and that is how they will pay.', none: 'The driver takes only cash, so they will pay the exact fare in coins, without a tip.', fooled: 'The driver said that the machine is broken, and the passenger believes it and will pay in cash.', caught: 'The driver said that the machine is broken. The passenger does not believe a word of it and will give no tip.' }[card.is];
  return ` The passenger has asked whether they can pay by card.${then ? ` ${then}` : ' The driver has not answered yet.'} Never change how they pay.`;
}

/** Part of Fares. R.card: this passenger wants to pay by card. at: when they asked, is: what came of it, as in REPLY. */
export class Pos {
  constructor(fares) {
    this.f = fares;
  }
  /** Somebody has got in. */
  board(R) {
    if (this.f.done >= FROM && Math.random() < OFTEN) R.card = {};
  }
  /** d: metres to the destination. */
  update(R, d) {
    const { f } = this, { card } = R;
    if (!card || card.at || R.t < SOONEST || d < END || f.workshop.waits(R, d) || !open(f, R)) return;
    const has = bought.has.has('pos'), lie = Math.random() < BELIEVED ? 'fooled' : 'caught', first = has ? 'card' : 'none';
    card.at = R.t;
    R.openAt = Math.max(R.openAt || 0, R.t + 18); // no other subject right after it
    this.asked(has);
    f.say(...ASK[Math.floor(Math.random() * ASK.length)]);
    // whoever says nothing has said the first of the two
    R.ask = Object.assign([[ANSWERS[first], [REPLY[first]], 0, () => (card.is = first)], [ANSWERS.broken, [REPLY[lie]], lie === 'caught' ? -ANGRY : 0, () => (card.is = lie)]], { to: 'card', silent: 0, late: 30, hears: (text) => hears(text, has) });
  }
  /** The first time, whoever has none reads where there is one. */
  asked(has) {
    const { clock, hud } = this.f.g;
    if (!has && bought.called.card === undefined) hud.toast(`POS έχουν τα γκαράζ, ${PRICES.pos} €`, 7);
    bought.call('card', clock.now);
  }
  /** They have arrived: how this one pays, as in REPLY, or undefined for somebody who never wanted to use a card. */
  pays(R) {
    const { card } = R;
    if (!card) return undefined;
    if (!card.at) this.asked(bought.has.has('pos'));
    return (card.is ??= bought.has.has('pos') ? 'card' : 'none');
  }
}
