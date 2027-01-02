// Where a cab stops in Thessaloniki and what the places are called, as in ../athens/doors.js. How all this is used: src/game/doors.js. The places themselves come with the map: `famous` in tools/cities/thessaloniki.mjs.

/** Drives behind gates that are not opened for a cab. */
export const GUARDED = [];
export const DOORS = [], SOUTHERN = [];
/** Added since the map was drawn, as in ../athens/doors.js: on which street it lies and where, then its door. */
export const PLACES = [['στην μπουγάτσα του Γιάννη', 'Bougatsa Giannis', 'Μητροπόλεως', 725.8, 501.9, 723.9, 506.4]];
/** Where the whole city ends up at night: [its english name, from this hour, until that one, one ride in how many, if they were not there lately]. It opens at eight in the evening. */
export const HAUNTS = [['Bougatsa Giannis', 20, 6, 10]];
/** On the map and good for directions, but nobody asks to be driven to a statue. */
export const SIGHTS = ['Alexander the Great'];
/** Which way things lie, the way people here say it: from the east on, clockwise, in eighths. */
export const TOWARDS = [['προς Τούμπα', 'towards Toumba'], ['προς Καλαμαριά', 'towards Kalamaria'], ['κάτω, προς τη θάλασσα', 'down, towards the sea'], ['προς το λιμάνι', 'towards the port'], ['προς Βαρδάρη', 'towards Vardaris'], ['προς Εύοσμο', 'towards Evosmos'], ['πάνω, προς Συκιές', 'up, towards Sykies'], ['πάνω, προς τα Κάστρα', 'up, towards the old walls']];
/** Known to everyone, missing from the map's list of famous places. */
export const EXTRA = [['στο μετρό της Βενιζέλου', 'Venizelou metro', 121, -498], ['στην μπουγάτσα του Γιάννη', 'Bougatsa Giannis', 723.9, 506.4]];
const SHOP = [9, 21], CAFE = [8, 23], FOOD = [12, 1], LATE = [20, 6], GIG = [20, 2], MORNING = [6, 15]; // hours in which somebody would go there
/** Asked for by name alone, as in ../athens/doors.js. */
export const INSIDER = [
  ['στο Hondos Center, στην Αριστοτέλους', 'Hondos Center on Aristotelous', 'Βασιλέως Ηρακλείου', 142, -189, 120, -157, SHOP],
  ['στο Attica, το πολυκατάστημα στην Τσιμισκή', 'the Attica department store', 'Ιωάννη Τσιμισκή', 252, 19, 242, 31, SHOP],
  ['στον Ιανό, το βιβλιοπωλείο στην Αριστοτέλους', 'Ianos bookshop', 'Ιωάννη Τσιμισκή', 88, -111, 113, -144, SHOP],
  ['στο Μαλλιάρη, το βιβλιοπωλείο στη Γούναρη', 'Malliaris bookshop', 'Δημητρίου Γούναρη', 913, 44, 889, 79, SHOP],
  ['στις Ακυβέρνητες Πολιτείες, το βιβλιοπωλείο στη Σβώλου', 'Akyvernites Politeies bookshop', 'Αλεξάνδρου Σβώλου', 777, 142, 770, 152, SHOP],
  ['στο Λωτό, για δίσκους στη Σκρα', 'Lotos record shop', 'Σκρα', 679, -16, 673, -20, SHOP],
  ['στον Ελενίδη, για τρίγωνα Πανοράματος', 'Elenidis pastry shop', 'Ιωάννη Τσιμισκή', 398, 142, 416, 122, CAFE],
  ['στον Τερκενλή, για τσουρέκι στην Τσιμισκή', 'Terkenlis on Tsimiski', 'Ιωάννη Τσιμισκή', 120, -86, 109, -72, CAFE],
  ['στον Μπαντή, για μπουγάτσα', 'Bantis bougatsa', 'Παναγίας Φανερωμένης', -213, -1606, -221, -1602, MORNING],
  ['στο Τσινάρι, το ουζερί στην Άνω Πόλη', 'Tsinari ouzeri', 'Κλειούς', 597, -1160, 591, -1164, FOOD],
  ['στο Φουλ του Μεζέ, το μεζεδοπωλείο στα Λαδάδικα', 'Full tou Meze', 'Ναυάρχου Κουντουριώτου', -343, -186, -311, -222, FOOD],
  ['στο Ζύθος Ντορέ, το εστιατόριο στο Λευκό Πύργο', 'Zythos Dore', 'Τσιρογιάννη', 693, 591, 691, 574, FOOD],
  ['στη Νέα Διαγώνιο, το σουβλατζίδικο στην Καλαμαριά', 'Nea Diagonios grill', 'Καπετάν Γκόνη', 636, 4445, 617, 4463, FOOD],
  ["στ' Άστρα, το πατσατζίδικο στην Μπότσαρη", "T' Astra tripe soup", 'Μάρκου Μπότσαρη', 1017, 2843, 1019, 2824, LATE],
  ['στο Eightball, για συναυλία στα Λαδάδικα', 'Eightball club', 'Ορβήλου', -320, -327, -360, -346, GIG],
  ['στο Block 33, για συναυλία στην 26ης Οκτωβρίου', 'Block 33', '26ης Οκτωβρίου', -2598, -1270, -2661, -1241, GIG],
  ['στο One Salonica, το εμπορικό στην Κωλέττη', 'One Salonica outlet', 'Κωλέττη', -1782, -1579, -1716, -1535, SHOP],
  ['στο Μακεδονία Παλλάς, το ξενοδοχείο στην παραλία', 'the Makedonia Palace', 'Μεγάλου Αλεξάνδρου', 1051, 1572, 989, 1569],
  ['στην Απολλώνειο Πολιτεία, το εμπορικό στην Πυλαία', 'Apollonia Politeia mall', 'Γεωργικής Σχολής', 3596, 9321, 3527, 9348, SHOP],
  ['στην πλατεία Ελευθερίας, στην παραλία', 'Eleftherias Square', 'Ίωνος Δραγούμη', -256, -184, -222, -159],
  ['στην πλατεία Χημείου, στο πανεπιστήμιο', 'Chimiou Square', 'Εθνικής Αμύνης', 1226, -63, 1282, -24],
  ['στην πλατεία Αντιγονιδών', 'Antigonidon Square', 'Αντιγονιδών', -44, -871, -33, -881],
  ['στη Διαγώνιο, στην Παύλου Μελά', 'Diagonios', 'Παύλου Μελά', 631, 467, 609, 471],
];
