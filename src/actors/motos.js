// The motorbikes and scooters that one sees in Athens, as tools/bikes.mjs has made them. How they are drawn: bikes.js.
import { realOf } from './makes.js';

/** How one sits on them: feet side by side before the seat, or a leg on each side. */
export const STEP = 0, PAPI = 1, ASTRIDE = 2;
const kind = (sits, all, box) => Object.entries(all).map(([id, often]) => ({ id, often, as: 0, sits, box }));
/** often: how many more of them there are in Athens than of a rare one, from the registrations of 2011 to 2026. box: somebody may bring food on it. */
export const MOTOS = [
  ...kind(PAPI, { 'honda-innova': 4, 'daytona-dy125rs': 3, 'yamaha-crypton-x135': 3, 'yamaha-crypton-s': 3, 'honda-astrea-grand': 2 }, true),
  ...kind(STEP, {
    'sym-symphony-st': 3.5, 'sym-symphony-st-2015': 3.5, 'sym-symphony-sr': 3, 'honda-sh150-2013': 3, 'honda-sh150-2020': 2.5, 'honda-pcx125': 2.5, 'piaggio-liberty': 2, 'piaggio-medley': 2,
    'honda-vision110': 1.5, 'honda-sh-mode': 1.5, 'sym-jet14': 1.5, 'yamaha-nmax': 1.5, 'daytona-cargo': 1.5,
  }, true),
  ...kind(STEP, { 'piaggio-beverly-300': 3.5, 'piaggio-beverly-hpe': 2.5, 'honda-sh300': 2, 'sym-citycom-300': 1.5, 'yamaha-xmax300': 1.5, 'honda-adv350': 1, 'yamaha-tmax': 1, 'vespa-gts300': 1.5, 'zontes-368g': 0.4 }),
  ...kind(ASTRIDE, { 'honda-transalp': 1, 'suzuki-vstrom650': 0.8, 'honda-cb500x': 0.8, 'bmw-r1200gs': 0.8, 'yamaha-mt07': 0.6, 'cfmoto-450mt': 0.3 }),
];
const LOADED = MOTOS.filter((m) => m.box);
/** Which one has this number, by its place in the list. As with the cars it is the same one for everybody. */
export const motoOf = (no, box) => (box ? MOTOS.indexOf(LOADED[realOf(LOADED, 0, no)]) : realOf(MOTOS, 0, no));
/** Which of the colour schemes that it was sold in, the first ones being the common ones. */
export function schemeOf(no, count) {
  const h = Math.imul((no | 0) ^ 0x2545f491, 0x9e3779b1) >>> 0;
  let sum = 0;
  for (let k = 0; k < count; k++) sum += 1 / (k + 2);
  let t = (((h ^ (h >>> 15)) >>> 0) / 4294967296) * sum;
  for (let k = 0; k < count; k++) if ((t -= 1 / (k + 2)) < 0) return k;
  return 0;
}
