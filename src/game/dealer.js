// Once in a while a passenger has a GPS to sell, new and in its box, and nobody asks from where. It is the dearest thing in the game: 90 €, an evening's work. Whoever cannot pay it yet
// hears of it once, so that there is something to save for. Paid on the spot, and it is on the windscreen before they have finished talking (gps.js). How they bring it up: workshop.js.
import { bought, PRICES } from './bought.js';

const RIDES = 5, OFTEN = 0.5; // rides of this browser before the first of them, and how many passengers they are from then on, while it can be paid
const APART = 10 * 60, PATIENT = 4; // seconds from one to the next, and longer for each no, but no longer than after so many
const HEARD = 0.3, FROM = 40, DAY = 20 * 3600; // how many only mention it to whoever has at least so many euros, and seconds until somebody does so again

/** [Greek, English] as everywhere, though no tourist sells one. again: to whoever has refused it before, soon: who has not enough. */
export const OFFER = {
  gps: ['Έχω ένα GPS στο κουτί του. Από πού, μη με ρωτήσετε. Ενενήντα ευρώ.', "I have a GPS, still in its box. Don't ask me where from. Ninety euros."],
  again: ['Το GPS το έχω ακόμα. Ενενήντα ευρώ, όσα και πριν.', 'I still have the GPS. Ninety euros, the same as before.'],
  soon: ['Πουλάω ένα GPS, ενενήντα ευρώ. Μαζέψτε τα και θα σας βρω εγώ.', 'I sell a GPS, ninety euros. Save up, and I will find you.'],
};
export const ANSWERS = {
  yes: [`Το παίρνω, ${PRICES.gps} €`, `I'll take it, ${PRICES.gps} €`],
  no: ['Ξέρω τον δρόμο.', 'I know the way.'],
};
export const REPLY = {
  yes: ['Το κόλλησα στο τζάμι. Απόδειξη δεν έχω, φορτιστή έχω.', 'It is on the windscreen. I have no receipt, but I have the charger.'],
  no: ['Όλοι έτσι λένε, μέχρι να πάνε στο Περιστέρι.', 'They all say so, until they go to Peristeri.'],
};
/** As they get out: what else it can do. */
export const DONE = ['Χωρίς πελάτη, του δείχνετε εσείς στον χάρτη πού να σας πάει.', 'Without a passenger, you show it on the map where to take you.'];
export const TAKE = /(^| )(παιρνω|παρω|κολλ\S*|δωσ\S*|φερ\S*|αγορα\S*)( |$)/; // that is a yes as well
/** All of it that is said aloud, for whoever records it. */
export const LINES = [...Object.values(OFFER), ...Object.values(REPLY), DONE];

/** What a passenger who has just got in has for the driver, or undefined: { part, soon: they only mention it }. luck: from 0 to 1. */
export function sells({ money, done, now, tourist, luck }, has = bought) {
  if (tourist || done < RIDES || has.has.has('gps')) return undefined;
  if (money < PRICES.gps) return money >= FROM && luck < HEARD && has.since('gps', now) > DAY ? { part: 'gps', soon: true } : undefined;
  return luck < OFTEN && has.since('dealer', now) > APART * (1 + Math.min(has.refused(['gps']), PATIENT)) ? { part: 'gps' } : undefined;
}
