// What one needs to drive in Katerini. See ../athens/roads.js.
import { CAUSES, MARCHES, MARKETS, WEEK } from './closed.js';
import { DARK } from './dark.js';
import { NARROW } from './narrow.js';
import { DOORS, EXTRA, GUARDED, HAUNTS, PLACES, SIGHTS, SOUTHERN, TOWARDS } from './doors.js';
import { STANDS } from './stands-map.js';
import { FUEL } from './fuel-map.js';
import { GARAGES } from './garages-map.js';

/** Where a shift may start. Each has a main road right there and well-known places close by. */
export const SPAWNS = [
  ['Πλατεία Ελευθερίας', 62, 31], ['Δημοτικό Πάρκο', -943, -20], ['ΚΤΕΛ', 511, -385], ['Πλατεία Ηρώων', 492, 207], ['Σταθμός', 1906, 328], ['Αγία Παρασκευή', -197, 400], ['Δικαστήρια', 417, -645], ['Αγία Άννα', -312, -1168],
  ['Αγία Αικατερίνη', 1213, 187], ['Τίμιος Σταυρός', 820, 592], ['Πανεπιστήμιο', 191, 842], ['Περίσταση', 2828, -406], ['Παραλία', 7404, 978], ['Ολυμπιακή Ακτή', 6770, 3326],
];
/** Where the police test drivers at night: round the squares, on the ring road and on the ways home from the sea. Guesses, see ../athens/roads.js. */
export const SPOTS = [
  ['Εθνικής Αντιστάσεως', -60, -344, 60],
  ['28ης Οκτωβρίου', 965, 338, 17],
  ['Αγίας Παρασκευής', -396, 343, 0],
  ['Κατερίνης - Παραλίας', 5092, 74, 0],
  ['Μακεδονίας', 2570, -194, 0],
];

export default {
  /** On Αγίας Παρασκευής, which leads west, with Olympus over the roofs. */
  start: { x: -200, z: 336, street: 'Αγίας Παρασκευής' },
  spawns: SPAWNS,
  lifts: [], streets: 0, narrow: NARROW, dark: DARK,
  abreast: 2,
  beyond: {},
  level: null,
  bans: () => import('./bans.js'),
  markets: MARKETS, week: WEEK, marches: MARCHES, causes: CAUSES,
  checks: SPOTS,
  stands: STANDS,
  fuel: FUEL,
  garages: GARAGES,
  doors: DOORS, places: PLACES, haunts: HAUNTS, southern: SOUTHERN, guarded: GUARDED, towns: {}, sights: SIGHTS, extra: EXTRA, towards: TOWARDS,
  middle: 1200,
  south: null,
  lines: [],
};
