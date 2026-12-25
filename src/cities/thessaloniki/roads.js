// What one needs to drive in Thessaloniki. See ../athens/roads.js.
/** Where a shift may start. As in Athens each has a main road right there and well-known places close by. */
export const SPAWNS = [
  ['Λευκός Πύργος', 672, 661], ['ΔΕΘ', 1040, 628], ['Καμάρα', 937, 64], ['Αριστοτέλειο', 1457, 472], ['Βαρδάρης', -398, -803], ['Σταθμός', -1016, -1264],
  ['Διοικητήριο', 368, -915], ['Κάστρα', 1304, -868], ['Μουσεία', 1271, 905], ['Ιπποκράτειο', 1896, 2146], ['Κασκανδρειών', 1397, 1858], ['Καυτανζόγλειο', 2094, 834],
  ['Κάζα Μπιάνκα', 1304, 3998], ['Μέγαρο', 837, 3804], ['Χαριλάου', 2463, 3195], ['Τούμπα', 2753, 2125], ['Ξηροκρήνη', -899, -1964], ['Αμπελόκηποι', -1675, -2630],
  ['Νεάπολη', 282, -2287], ['Συκιές', 890, -2063], ['Φάληρο', 1128, 2074], ['Μύλος', -1874, -1079], ['Βούλγαρη', 2292, 4175], ['Παπάφη', 2047, 1724],
];

export default {
  /** The seafront, with the White Tower ahead. */
  start: { x: 520, z: 480, street: 'Νίκης' },
  spawns: SPAWNS,
  lifts: [], streets: 0, narrow: [],
  level: null,
  bans: async () => ({ BANS: [] }),
  markets: [], week: [], marches: [], causes: [],
  checks: [],
  doors: [], places: [], southern: [], guarded: [], towns: {}, sights: [], extra: [], towards: [],
  middle: 1800,
  south: null,
  lines: [],
};
