// What one needs to drive in Volos. See ../athens/roads.js.
import { CAUSES, MARCHES, MARKETS, WEEK } from './closed.js';
import { DARK } from './dark.js';
import { NARROW } from './narrow.js';
import { DOORS, EXTRA, GUARDED, HAUNTS, PLACES, SIGHTS, SOUTHERN, TOWARDS } from './doors.js';
import { STANDS } from './stands-map.js';
import { FUEL } from './fuel-map.js';
import { GARAGES } from './garages-map.js';
import { SALONS } from './salons-map.js';

/** Where a shift may start. As in Athens each has a main road right there and well-known places close by. */
export const SPAWNS = [
  ['Άγιος Νικόλαος', -5, 77], ['Δημητριάδος', 153, 243], ['Αργώ', -387, 63], ['Παπαστράτος', 60, 263], ['Άγιος Κωνσταντίνος', 619, 561], ['Νοσοκομείο', 912, 862], ['Άναυρος', 1146, 1046],
  ['Σταθμός', -995, -331], ['ΚΤΕΛ', -1379, -19], ['Τσαλαπάτα', -1494, -605], ['Παλαιά', -1263, -245], ['Μεταμόρφωση', -455, -338], ['Ανάληψη', 413, -361], ['Δικαστήρια', -193, -366],
  ['Νέα Ιωνία', -1422, -1516], ['Οξυγόνο', -801, -761], ['Χιλιαδού', -59, -1419], ['Καραγάτς', 978, -619], ['Νέα Δημητριάδα', 1570, 143], ['Αγία Παρασκευή', 896, -2013], ['Πανθεσσαλικό', -1502, -2724],
  ['Νέες Παγασές', -1997, 3719], ['Αϊβαλιώτικα', -2038, 1499], ['Νεάπολη', -1836, -252], ['Αγριά', 5651, 2479], ['Ανακασιά', 2205, -2244], ['Άλλη Μεριά', 2796, -1099], ['Πορταριά', 4237, -3327],
];

/** Where the police test drivers at night, near where people drink: round the τσιπουράδικα, on the big streets, on the ways home. See ../athens/roads.js. */
export const SPOTS = [
  ['Δημητριάδος', 296, 331, 14],
  ['Ιωλκού', 86, -628, 126],
  ['Πολυμέρη', 545, 417, -147],
  ['Κωνσταντίνου Καρτάλη', -90, -188, -54],
  ['28ης Οκτωβρίου', 813, 472, -147],
  ['Αναλήψεως', -152, -848, 36],
  ['Γρηγορίου Λαμπράκη', -920, -189, 180],
  ['Πολυμέρη', 967, 698, -143],
  ['2ας Νοεμβρίου', -1029, -847, 61],
  ['Αναλήψεως', 938, -84, -147],
  ['Αθηνών', -1685, -38, -62],
  ['Λαρίσης', -2218, -658, -145],
  ['Ορμινίου', 1441, -10, -125],
  ['Κύπρου', 549, -690, -22],
  ['Γιάννη Δήμου', 114, -1317, 38],
  ['Εθνικών Αγώνων', -1467, -1600, -29],
  ['Αναλήψεως', -596, -1310, 64],
  ['Αθηνών', -2028, 1689, -87],
  ['Σταδίου', -1439, -2601, 51],
  ['Πηλίου', 2518, -1041, -60],
  ['Δημοκρατίας', 4956, 2296, -1],
  ['Βόλου - Τσαγκαράδας', 2035, -2062, -145],
];

export default {
  start: { x: 201.5, z: 282.2, street: 'Φιλελλήνων' },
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
  /** Garages: src/game/garages.js. */
  garages: GARAGES,
  /** Nail salons: src/game/salons.js. */
  salons: SALONS,
  doors: DOORS, places: PLACES, haunts: HAUNTS, southern: SOUTHERN, insider: [], guarded: GUARDED, towns: {}, sights: SIGHTS, extra: EXTRA, towards: TOWARDS,
  middle: 1300,
  south: null,
  lines: [],
};
