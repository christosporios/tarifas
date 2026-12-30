// What one needs to drive in Larissa. See ../athens/roads.js.
import { CAUSES, MARCHES, MARKETS, WEEK } from './closed.js';
import { DARK } from './dark.js';
import { GREENS, LANES, PLANS, WALKS } from './lanes-map.js';
import { NARROW } from './narrow.js';
import { DOORS, EXTRA, GUARDED, HAUNTS, PLACES, SIGHTS, SOUTHERN, TOWARDS } from './doors.js';
import { STANDS } from './stands-map.js';
import { FUEL } from './fuel-map.js';
import { GARAGES } from './garages-map.js';

/** Where a shift may start. As in Athens each has a main road right there and well-known places close by. */
export const SPAWNS = [
  ['Κεντρική Πλατεία', 40, -38], ['Ταχυδρομείου', 221, 180], ['Φρούριο', -220, -118], ['Αλκαζάρ', -455, -372], ['ΚΤΕΛ', 220, -473], ['Γενικό Νοσοκομείο', 354, -494], ['Νομαρχία', -112, 330], ['Δικαστήρια', -111, 170],
  ['Έξι Δρόμοι', -526, 100], ['Άγιος Κωνσταντίνος', 716, 188], ['Μπουκουβάλα', 440, 782], ['ΚΤΕΛ Τρικάλων', -348, 728], ['404', -870, 578], ['Φιλιππούπολη', -1700, 661], ['Νεάπολη', -1562, 1452],
  ['Πανεπιστήμιο', -2600, 580], ['Στάδιο Αλκαζάρ', -440, -1370], ['Νέα Σμύρνη', 1060, -1078], ['Χαραυγή', 1218, 1691], ['Αβέρωφ', 1294, 3080], ['Γιάννουλη', -1838, -3067],
];

/** Where the police test drivers at night, near where people drink: round the big square and under the Φρούριο, on the ring of avenues, on the ways home. See ../athens/roads.js. */
export const SPOTS = [
  ['Κύπρου', 136, -49, -6],
  ['Γεωργιάδου', -213, -405, -13],
  ['Ηρώων Πολυτεχνείου', -545, 676, 15],
  ['Αλεξάνδρου Παναγούλη', 222, 396, -92],
  ['Ηρώων Πολυτεχνείου', 349, 804, 167],
  ['Γρηγορίου Λαμπράκη', -516, -621, -87],
  ['Ιωαννίνων', -1395, 651, -2],
  ['23ης Οκτωβρίου', 495, 57, -146],
  ['Ηρώων Πολυτεχνείου', 1103, -463, -105],
  ['Αθανασίου Λαγού', -930, 540, -157],
  ['Βόλου', 3630, 1023, 12],
  ['Κωνσταντίνου Καραμανλή', 1205, 1720, -74],
  ['Ανδρέα Παπανδρέου', -350, -1420, -29],
  ['Ιλάρχου Σαρίμβεη', -680, 1360, 107],
  ['Καρδίτσης', -198, 935, 123],
  ['Φαρσάλων', 306, 982, 57],
  ['Σάκη Καράγιωργα', 1047, -1050, -66],
  ['Φαρσάλων', 1479, 3562, -119],
  ['Ανδρέα Παπανδρέου', -2613, 2134, -31],
  ['Αεροδρομίου', 652, -580, 152],
];

export default {
  /** By the big square, with the Φρούριο and Άγιος Αχίλλιος ahead. */
  start: { x: -150, z: -44, street: 'Μανωλάκη' },
  spawns: SPAWNS,
  lifts: [], streets: 0, narrow: NARROW, dark: DARK,
  abreast: 2,
  /** Junctions with greens of their own: PLACE.turns in tools/cities/larissa.mjs. Of the lanes only theirs, as nobody has looked yet at what the others would change. */
  lanes: LANES.filter(([, , , , lights]) => lights), plans: PLANS, greens: GREENS, walks: WALKS,
  beyond: {},
  level: null,
  bans: () => import('./bans.js'),
  markets: MARKETS, week: WEEK, marches: MARCHES, causes: CAUSES,
  checks: SPOTS,
  stands: STANDS,
  fuel: FUEL,
  /** Garages: src/game/garages.js. */
  garages: GARAGES,
  doors: DOORS, places: PLACES, haunts: HAUNTS, southern: SOUTHERN, guarded: GUARDED, towns: {}, sights: SIGHTS, extra: EXTRA, towards: TOWARDS,
  middle: 1300,
  south: null,
  lines: [],
};
