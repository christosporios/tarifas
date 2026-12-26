// What one needs to drive in Heraklion. See ../thessaloniki/roads.js and ../athens/roads.js.
import { CAUSES, MARCHES, MARKETS, WEEK } from './closed.js';
import { DARK } from './dark.js';
import { DOORS, EXTRA, GUARDED, PLACES, SIGHTS, SOUTHERN, TOWARDS } from './doors.js';
/** Where a shift may start: round the centre, each beside a main street and a place people know (x, z in metres). */
export const SPAWNS = [
  ['Πλατεία Κορνάρου', 61, 295], ['Πλατεία Δασκαλογιάννη', 172, 159], ['Πλατεία Κύπρου', 177, 649], ['Πλατεία Αναλήψεως', 606, 300],
  ['Πλατεία Σινάνη', -19, 2166], ['ΚΤΕΛ', -878, 239], ['Ενετικά Νεώρια', 365, -361], ['Αγία Αικατερίνη', -181, 91],
  ['Πλατεία Φεραίου Ρήγα', -201, 239], ['Πλατεία Αγίου Δημητρίου', 82, -292], ['Άγιος Τίτος', 134, -150], ['Στάδιο Ελευθερίας', -757, 371],
  ['Θεμιστοκλέους', 1823, 46], ['Παρασκευοπούλου', 619, 1606], ['Κονδυλάκη', -1110, 1069], ['Παπανδρέου', 87, 822],
  ['Σοφοκλή Βενιζέλου', -2342, 721], ['Μίνωος', -1153, -159], ['Κνωσός', 2447, 4241],
];

/** Where the police test drivers at night: [name in the map, x, z, which way they drive in degrees], in metres: the front of the first car that waits.
    On the coast road, the harbour front, the ways to the airport, Knossos and the south, and the exit by Ε.Ο.Κ. */
export const SPOTS = [
  ['Σοφοκλή Βενιζέλου', -2264, 411, -69],
  ['Σοφοκλή Βενιζέλου', -807, -289, -176],
  ['Νεάρχου', 704, -220, 16],
  ['Ικάρου', 3488, 126, 14],
  ['Ηρακλείου - Αγίας Βαρβάρας', -5122, 4048, -47],
  ['Εθνικής Αντιστάσεως', 572, 1491, -120],
  ['Νικολάου Πλαστήρα', -576, 348, 42],
  ['Ε.Ο.Κ.', -778, 938, -133],
  ['Παπανδρέου Ανδρ.', -658, 1364, 154],
  ['Αλεξάνδρου Παπαναστασίου', 824, 2813, -119],
  ['Κνωσσού', 2228, 4065, 36],
];

export default {
  /** On Νεάρχου by the Venetian harbour, the sea on the left and the old arsenals to the right. The name is that of the street in the map. */
  start: { x: 255, z: -363, street: 'Νεάρχου' },
  spawns: SPAWNS,
  lifts: [], streets: 0, narrow: [], dark: DARK,
  level: null,
  /** Turns that a sign forbids: none mapped yet (tools/fetch-bans.py). */
  bans: async () => ({ BANS: [] }),
  markets: MARKETS, week: WEEK, marches: MARCHES, causes: CAUSES,
  checks: SPOTS,
  doors: DOORS, places: PLACES, southern: SOUTHERN, guarded: GUARDED, towns: {}, sights: SIGHTS, extra: EXTRA, towards: TOWARDS,
  /** A long ride ends no nearer to the middle than so many metres. */
  middle: 1400,
  south: null,
  lines: [],
};
