// Where a cab stops in Patra and what the places are called, as in ../athens/doors.js. The places themselves come with the map: `famous` in tools/cities/patra.mjs.
export const GUARDED = [];
export const DOORS = [], SOUTHERN = [], PLACES = [], HAUNTS = [], EXTRA = [];
export const SIGHTS = [];
/** Which way things lie, the way people here say it: from the east on, clockwise, in eighths. */
export const TOWARDS = [['πάνω, προς Αρόη', 'up, towards Aroi'], ['προς Εγλυκάδα', 'towards Eglykada'], ['προς Ζαρουχλέικα', 'towards Zarouchleika'], ['προς το νέο λιμάνι', 'towards the new port'], ['κάτω, προς τη θάλασσα', 'down, towards the sea'], ['προς τη Μαρίνα', 'towards the marina'], ['προς Ρίο', 'towards Rio'], ['προς Αγυιά', 'towards Agyia']];
const SHOP = [9, 21], CAFE = [8, 23], NOON = [8, 18], OFFICE = [8, 15]; // hours in which somebody would go there
/** Asked for by name alone, as in ../athens/doors.js. */
export const INSIDER = [
  ['στο Hondos Center, στην Ερμού', 'Hondos Center on Ermou', 'Ερμού', 14, -126, 21, -132, SHOP],
  ['στο Public, στην Ερμού', 'Public on Ermou', 'Ερμού', 69, -69, 76, -76, SHOP],
  ['στο Πλαίσιο, στην Αγίου Ανδρέα', 'Plaisio on Agiou Andrea', 'Αγίου Ανδρέα', -333, 37, -347, 38, SHOP],
  ['στο Πολύεδρο, το βιβλιοπωλείο στην Κανακάρη', 'Polyedro bookshop', 'Κανακάρη', 66, 99, 72, 105, SHOP],
  ['στο Λοτσάρη, το φούρνο στην Κορίνθου', 'Lotsaris bakery', 'Κορίνθου', 60, 39, 73, 53, SHOP],
  ['στο Caravel, το ζαχαροπλαστείο στα Ψηλαλώνια', 'Caravel pastry shop', 'Υψηλών Αλωνίων', 40, 630, 52, 636, CAFE],
  ['στην IKEA, στην Ακτή Δυμαίων', 'IKEA', 'Ακτή Δυμαίων', -1221, 2547, -1154, 2558, SHOP],
  ['στη Δημοτική Βιβλιοθήκη, στη Μαιζώνος', 'the Municipal Library', 'Φιλοποίμενος', -214, 133, -198, 119, OFFICE],
  ['στο Πάρκο της Ειρήνης, στο Ρίο', 'the Peace Park in Rio', 'Λεωφόρος Εράσμου', 4490, -4629, 4435, -4590, NOON],
  ['στην πλατεία Ομονοίας, στη Γούναρη', 'Omonias Square', 'Γούναρη', 343, 588, 330, 615],
  ['στην πλατεία Νίκης, στην Αγίας Σοφίας', 'Nikis Square', 'Αγίας Σοφίας', 716, -1155, 723, -1175],
  ['στην πλατεία Αγίου Γεωργίου, στην Άνω Πόλη', 'Agiou Georgiou Square', 'Παλαιών Πατρών Γερμανού', 189, 327, 199, 307],
  ['στην πλατεία Πίνδου, στο Ρίο', 'Pindou Square in Rio', 'Πίνδου', 4406, -6098, 4393, -6108],
];
