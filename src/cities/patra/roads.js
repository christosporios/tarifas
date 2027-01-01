// What one needs to drive in Patra. See ../athens/roads.js.
import { CAUSES, MARCHES, MARKETS, WEEK } from './closed.js';
import { DARK } from './dark.js';
import { GREENS, LANES, PLANS, WALKS } from './lanes-map.js';
import { NARROW } from './narrow.js';
import { DOORS, EXTRA, GUARDED, INSIDER, HAUNTS, PLACES, SIGHTS, SOUTHERN, TOWARDS } from './doors.js';
import { STANDS } from './stands-map.js';
import { FUEL } from './fuel-map.js';
import { GARAGES } from './garages-map.js';
import { SALONS } from './salons-map.js';

/** Where a shift may start. Each has a main road right there and well-known places close by. */
export const SPAWNS = [
  ['Πλατεία Γεωργίου', 5, 54], ['Πλατεία Όλγας', 187, -354], ['Ψηλαλώνια', -47, 528], ['Άγιος Ανδρέας', -565, 506], ['Κάστρο', 531, 208], ['Σταθμός', 19, -382], ['Μαρίνα', 264, -1129], ['Προσφυγικά', 650, 1405], ['Σκαγιοπούλειο', -351, 1271], ['Αγυιά', 1146, -2622], ['Δασύλλιο', 1298, 222], ['Παναχαϊκή', 819, -1433], ['Παντοκράτορας', 459, 371], ['Κουκούλι', 1220, 3153], ['Ζαρουχλέικα', -234, 2766], ['Εστίες', 2810, -4412], ['Ρίο', 3712, -5768], ['Πλαζ', 520, -2441], ['Εγλυκάδα', 2583, 2073],
];
/** Where the police test drivers at night: between the bars of the centre, along the sea, and on the ways to the suburbs and to Ρίο. See ../athens/roads.js. */
export const SPOTS = [
  ['Όθωνος-Αμαλίας', -223, -140, 135],
  ['Ηρώων Πολυτεχνείου', 378, -1959, 90],
  ['Ακτή Δυμαίων', -832, 988, 99],
  ['Γούναρη', -164, 280, 47],
  ['Κορίνθου', 139, -82, -45],
  ['Αθηνών', 1165, -2832, 146],
  ['Ελευθερίου Βενιζέλου', 470, 1791, -137],
  ['Πανεπιστημίου', 2941, -3784, 138],
  ['Παναγιώτη Κανελλοπούλου', 2006, -2976, -136],
  ['Ηρώων Πολυτεχνείου', 375, -2391, -90],
  ['Γεωργίου Παπανδρέου', 891, 1422, 129],
  ['Ακρωτηρίου', 493, 3346, -94],
  ['Αχιλλέως', 3271, -5170, -57],
  ['Ακτή Δυμαίων', -1341, 3117, -76],
  ['Όθωνος-Αμαλίας', 149, -715, 103],
  ['Μαιζώνος', 361, -406, 136],
  ['Αλεξάνδρου Παπαναστασίου', 58, 1954, -177],
  ['Πανεπιστημίου', 3770, -4791, -43],
  ['Κορίνθου', -645, 1363, -85],
  ['Παπαφλέσσα', 4550, 3324, 132],
  ['Γλαύκου', 1205, 4254, 16],
  ['Αθηνών', 4799, -5416, 146],
  ['Κανακάρη Ρούφου', 893, -747, 159],
];

export default {
  /** In the old town, under the wall of the castle, on the way down to the gulf. */
  start: { x: 515, z: 199, street: 'Παπαδιαμαντοπούλου' },
  spawns: SPAWNS,
  lifts: [], streets: 0, narrow: NARROW, dark: DARK,
  abreast: 2,
  /** Junctions with greens of their own: PLACE.turns in tools/cities/patra.mjs. Of the lanes only theirs, as nobody has looked yet at what the others would change. */
  lanes: LANES.filter(([, , , , lights]) => lights), plans: PLANS, greens: GREENS, walks: WALKS,
  beyond: {},
  level: null,
  /** Turns that a sign forbids (tools/bans.mjs). */
  bans: () => import('./bans.js'),
  markets: MARKETS, week: WEEK, marches: MARCHES, causes: CAUSES,
  checks: SPOTS,
  stands: STANDS,
  fuel: FUEL,
  garages: GARAGES,
  /** Nail salons: src/game/salons.js. */
  salons: SALONS,
  doors: DOORS, places: PLACES, haunts: HAUNTS, southern: SOUTHERN, insider: INSIDER, guarded: GUARDED, towns: {}, sights: SIGHTS, extra: EXTRA, towards: TOWARDS,
  middle: 1300,
  south: null,
  lines: [],
};
