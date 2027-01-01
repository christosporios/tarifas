// What the tunnels of Athens look like, read off photographs taken in them and at their mouths. The map gives all of them the same tiles and lamps (tools/decks.mjs), and not one really has any tiles.
// [x, z of the middle, metres from there to its ends, colour of the walls, lamps: '' none lit, 'sodium' or 'white', how far to the side these hang (0 the middle, 1 the wall), every how manyth of them there is, what the walls are of]
// Of Αγίων Πάντων, Χαροκόπου and the one under the bridges at the end of Πειραιώς there is no photograph from inside: they have what the next ones have.
export const TUNNELS = [
  [-10762, 2416, 269, 0x9a978c, 'white', 0, 1, 'cast'], // Περιφερειακή Δραπετσώνας
  [-4939, 3583, 141, 0xaaa594, 'sodium', 0.62, 1, 'cast'], // Ποσειδώνος
  [-3132, 660, 140, 0x8b8478, 'sodium', 0.92, 1, 'cast'],
  [-1222, 1819, 136, 0x8f8a7e, 'sodium', 0.62, 2, 'cast'], // Λαγουμιτζή
  [-1455, -4591, 78, 0x8f9a99, 'sodium', 0.62, 2, 'cast'], // Δημοκρατίας
  [-10057, 3311, 75, 0xa19c8c, 'white', 0.62, 1, 'cast'], // Περιφερειακή Δραπετσώνας
  [3581, -3251, 66, 0x77756f, 'sodium', 0.4, 2, 'cast'], // Κηφισίας
  [-1494, 7716, 58, 0xa39d8c, 'sodium', 0.92, 1, 'cast'], // Αλίμου
  [-10071, 3138, 57, 0xa19c8c, 'white', 0.62, 1, 'cast'], // Περιφερειακή Δραπετσώνας
  [3028, -2500, 54, 0x8b8478, 'sodium', 0.8, 2, 'cast'], // Κηφισίας
  [-6244, 3470, 52, 0x8d8670, 'sodium', 0, 3, 'cast'], // Εθνάρχου Μακαρίου
  [-1474, -1287, 51, 0xc0a48e, '', 0, 1, 'cast'], // Λένορμαν
  [3609, -1956, 50, 0x989183, 'sodium', 0.8, 2, 'cast'], // Μεσογείων
  [-5596, 3474, 49, 0xa6a298, 'sodium', 0.62, 3, 'cast'],
  [-4338, -2872, 47, 0xa39d8c, 'sodium', 0.8, 1, 'cast'], // Αθηνών
  [-1905, 2412, 46, 0xa6a298, 'sodium', 0.92, 2, 'cast'], // Αγίων Πάντων
  [-2323, 2799, 42, 0xaaa79c, 'sodium', 0.92, 2, 'cast'], // Αγίας Φωτεινής
  [-8901, 3393, 40, 0x94938c, 'sodium', 0.92, 1, 'cast'], // Ηετιώνεια Ακτή
  [-1833, 2311, 38, 0xa6a298, 'sodium', 0.92, 2, 'cast'], // Αιγαίου
  [-2741, 3207, 34, 0xa8a59a, 'sodium', 0.92, 2, 'cast'], // Σπάρτης
  [-1068, 1562, 33, 0xb4b3ad, 'sodium', 0, 2, 'cast'], // Καλλιρόης
  [-3011, 3479, 28, 0x99937c, 'sodium', 0.4, 3, 'cast'], // Αμφιθέας
  [-11119, 1475, 20, 0x9b978a, '', 0, 1, 'cast'],
  [-10984, 2890, 18, 0xb0a893, '', 0, 1, 'cast'],
  [-455, -4530, 14, 0x9a8d7b, 'sodium', 0, 2, 'stone'], // Βικέλα
  [-1520, -1356, 2, 0xc0a48e, '', 0, 1, 'cast'], // Λένορμαν
  // those round all that, Αττική Οδός and others: no photographs, they have what most of the others have
  [8075, -5979, 480, 0x989183, 'sodium', 0.62, 2, 'cast'], // Αττική Οδός
  [-1630, -10465, 225, 0x989183, 'sodium', 0.62, 2, 'cast'], // Αττική Οδός
  [-1621, -10506, 225, 0x989183, 'sodium', 0.62, 2, 'cast'], // Αττική Οδός
  [8869, -3170, 204, 0x989183, 'sodium', 0.62, 2, 'cast'], // Περιφερειακή Υμηττού
  [3750, -8720, 135, 0x989183, 'sodium', 0.62, 2, 'cast'], // Αττική Οδός
  [1986, -9386, 110, 0x989183, 'sodium', 0.62, 2, 'cast'], // Γεωργίου Παπανδρέου
  [3672, -7223, 70, 0x989183, 'sodium', 0.62, 2, 'cast'], // Ολυμπιονίκη Σπύρου Λούη
  [12114, -2260, 69, 0x989183, 'sodium', 0.62, 2, 'cast'], // Λεονταρίου
  [5669, -6861, 62, 0x989183, 'sodium', 0.62, 2, 'cast'], // Κηφισίας
  [5514, -8237, 59, 0x989183, 'sodium', 0.62, 2, 'cast'], // Αγίου Κωνσταντίνου
  [7665, -6430, 57, 0x989183, 'sodium', 0.62, 2, 'cast'], // Πεντέλης
  [4291, -12712, 45, 0x989183, 'sodium', 0.62, 2, 'cast'], // Κύμης
  [11959, -2879, 45, 0x989183, 'sodium', 0.62, 2, 'cast'], // Αττική Οδός
  [8710, -2961, 41, 0x989183, 'sodium', 0.62, 2, 'cast'], // Περιφερειακή Υμηττού
  [217, -7705, 40, 0x989183, 'sodium', 0.62, 2, 'cast'], // Πίνδου
  [-2038, -10328, 40, 0x989183, 'sodium', 0.62, 2, 'cast'], // Φυλής
  [5951, -13731, 35, 0x989183, 'sodium', 0.62, 2, 'cast'], // Τροιζηνίας
  [13308, 3445, 35, 0x989183, 'sodium', 0.62, 2, 'cast'], // Αττική Οδός
  [13191, 1248, 33, 0x989183, 'sodium', 0.62, 2, 'cast'], // Αττική Οδός
  [12039, -1590, 30, 0x989183, 'sodium', 0.62, 2, 'cast'], // Αττική Οδός
  [12272, -19, 30, 0x989183, 'sodium', 0.62, 2, 'cast'], // Αττική Οδός
  [13313, 2963, 30, 0x989183, 'sodium', 0.62, 2, 'cast'], // Αττική Οδός
  [15366, 7073, 30, 0x989183, 'sodium', 0.62, 2, 'cast'], // Κορωπί - Αεροδρόμιο
  [6968, 16962, 21, 0x989183, 'sodium', 0.62, 2, 'cast'], // Αθήνών - Σουνίου
  [6705, -10361, 16, 0x989183, 'sodium', 0.62, 2, 'cast'], // Κηφισίας
];
