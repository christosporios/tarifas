// Where a cab stops in Larissa and what the places are called, as in ../athens/doors.js. How all this is used: src/game/doors.js. The places themselves come with the map: `famous` in tools/cities/larissa.mjs.

export const GUARDED = [];
export const DOORS = [], SOUTHERN = [];
export const PLACES = [];
export const HAUNTS = [];
/** On the map and good for directions, but nobody asks to be driven to a fountain. */
export const SIGHTS = ['the river fountain', 'the horse'];
/** Which way things lie, the way people here say it: from the east on, clockwise, in eighths. */
export const TOWARDS = [['προς Βόλο', 'towards Volos'], ['προς τον Σταθμό', 'towards the railway station'], ['προς Αβέρωφ', 'towards Averof'], ['προς Νεάπολη', 'towards Neapoli'], ['προς Φιλιππούπολη', 'towards Filippoupoli'], ['προς Ιπποκράτη', 'towards Ippokratis'], ['προς Γιάννουλη', 'towards Giannouli'], ['προς Νέα Σμύρνη', 'towards Nea Smyrni']];
/** Known to everyone, missing from the map's list of famous places. */
export const EXTRA = [['στο σιντριβάνι, στην πλατεία', 'the river fountain', -4, 24], ['στο άλογο', 'the horse', -316, -302]];
const SHOP = [9, 21], CAFE = [8, 23], NOON = [8, 18], FOOD = [12, 1], SHOW = [17, 22]; // hours in which somebody would go there
/** Asked for by name alone, as in ../athens/doors.js. */
export const INSIDER = [
  ['στο Public, στην Παπαναστασίου', 'Public on Papanastasiou', 'Αλεξάνδρου Παπαναστασίου', -110, 88, -50, 88, SHOP],
  ['στο Victoria, για σινεμά', 'Victoria Cinemas', '23ης Οκτωβρίου', 481, 57, 452, 93, SHOW],
  ['στον Έξαρχο, το ζαχαροπλαστείο στην Ολύμπου', 'Exarchos pastry shop', 'Ολύμπου', 190, -233, 185, -233, CAFE],
  ['στον Κοντογιάννη, για παγωτό στη Φιλελλήνων', 'Kontogiannis ice cream', 'Φιλελλήνων', -14, -123, -19, -125, CAFE],
  ['στο Λαδοφάναρο, την ταβέρνα στο κέντρο', 'Ladofanaro taverna', 'Βύρωνος', 97, -238, 43, -268, FOOD],
  ["στα McDonald's, στην Καραμανλή", "McDonald's", 'Κωνσταντίνου Καραμανλή', 1324, 1378, 1357, 1390, FOOD],
  ['στο Παλαιοβιβλιοπωλείο, στην Παύλου Μελά', 'the old bookshop', 'Παύλου Μελά', -189, 63, -196, 61, SHOP],
  ['στην πλατεία Άννας Φρανκ', 'Anne Frank Square', 'Ερυθρού Σταυρού', 433, -400, 429, -383],
  ['στην πλατεία Εβραίων Μαρτύρων', "the Jewish Martyrs' Square", 'Κύπρου', -273, -6, -283, -21],
  ['στο Πάρκο των Χρωμάτων', 'the Park of Colours', 'Γιάγκου', -1008, 1764, -964, 1733, NOON],
];
