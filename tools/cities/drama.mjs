// The map has no city-specific exceptions yet; keep OSM's roads and buildings as mapped.
import * as G from '../geo.mjs';

const at = (x, z) => [G.toLat(z), G.toLon(x)];

export default {
  unbuilt: /(?!)/,
  old: () => false,
  grand: () => false,
  low: () => false,
  shed: () => false,
  dense: () => 0,
  land() {},
  mounds: [],
  peaks: [],
  famous: [
    ['Πλατεία Ελευθερίας', '', 'στην πλατεία Ελευθερίας', 'Eleftherias Square', [41.1499653, 24.1467720]],
    ['Πάρκο Αγίας Βαρβάρας', 'park', 'στο Πάρκο Αγίας Βαρβάρας', 'Agia Varvara Park', at(-410, -150)],
    ['Δημοτικός Κήπος Δράμας', 'park', 'στον Δημοτικό Κήπο', 'Drama Municipal Garden', at(0, 150)],
    ['Δράμα', 'station', 'στον Σιδηροδρομικό Σταθμό', 'Drama railway station', at(27, 1026)],
    ['Αρχαιολογικό Μουσείο Δράμας', 'museum', 'στο Αρχαιολογικό Μουσείο', 'Drama Archaeological Museum', at(-293, 195)],
    ['Τέμενος Σαντιρβάν', 'museum', 'στο Τέμενος Σαντιρβάν', 'Santiwar Mosque', at(148, -171)],
    ['Εθνικό Στάδιο Δράμας', 'stadium', 'στο Εθνικό Στάδιο', 'Drama National Stadium', at(-708, -904)],
    ['Γενικό Νοσοκομείο Δράμας', '', 'στο Γενικό Νοσοκομείο', 'Drama General Hospital', at(86, -1100)],
    ['Θέατρο Σωκράτη Δημητριάδη', '', 'στο Θέατρο Σωκράτη Δημητριάδη', 'Sokratis Dimitriadis Theatre', at(-442, -75)],
    ['Κινηματογράφος Ολυμπία', '', 'στον κινηματογράφο Ολυμπία', 'Olympia Cinema', at(-270, -168)],
    ['ΔΗΜΟΚΡΙΤΕΙΟ ΠΑΝΕΠΙΣΤΗΜΙΟ ΘΡΑΚΗΣ - Παράρτημα Δράμας', '', 'στο πανεπιστημιακό παράρτημα', 'Democritus University of Thrace Drama branch', at(137, 2781)],
  ],
  landmarks: [],
  courts: [],
  meets: [],
  tall: /(?!)/,
  poles: () => 0,
  buses: '',
  divided: [],
  openAir: [],
  metro: { lines: {}, line: [], latin: {}, short: {}, old: new Set(), house: new Set(), posts: [], open: {} },
  signs: { places: {}, avenues: [] },
};
