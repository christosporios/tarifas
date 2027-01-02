// «Δύο λεπτά!»: now and then the driver of a car that stands at the kerb with its hazard lights on (`halt` in flow.js) has gone into a shop, and calls out of its door to whoever waits behind it.
// Which car it is follows from its look alone, so the city server and every page agree without a word. No picture in here: that is in src/street/minute.js, and the web reads the lines for the voices.
import { HER, HIS } from './cast.js';
import { called, ours, SELDOM } from './seldom.js';

const PASSED = 8; // of the cars that stand at the kerb (`halting` in flow.js) a driver passes about so many in an hour: 12 in an hour and a half of driving in a model
const ONE_IN = Math.round(PASSED / SELDOM.minute), WHICH = 37;
export const pops = (look) => ours() && (called('minute') || look % ONE_IN === WHICH);
export const BACK = 6; // seconds that the car waits with its indicator on, until its driver has run back to it

export const VOICES = [HIS, HER];
/** By occasion: [Greek, English]. */
export const SAY = {
  wait: [['Δύο λεπτά!', 'Two minutes!'], ['Μισό, μισό! Έχω βάλει αλάρμ!', 'Hang on, hang on! My hazards are on!']],
  coffee: [['Δύο λεπτά! Έναν καφέ παίρνω!', 'Two minutes! I’m just getting a coffee!']], // out of a café
  again: [['Δύο λεπτά είπα!', 'Two minutes, I said!'], ['Τα δύο λεπτά αρχίζουν τώρα!', 'The two minutes start now!']],
  go: [['Έφυγα, έφυγα!', 'I’m off, I’m off!']],
};
