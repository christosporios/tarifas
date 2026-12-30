// How Katerini looks, apart from its map. See ../athens/look.js.
import life from './life.js';
import march from './march.js';
import talk from './talk.js';

const month = new Date().getMonth(), WINTER = month > 9 || month < 5; // from November to May there is snow on Olympus

export default {
  lean: [-0.0496, 0.0418],
  seen: ['terrain-near', 'terrain', 'skyline'], // Olympus stands over a flat town from the start. See BEHIND in src/warm.js
  life, march,
  metro: null,
  heavy: {
    buses: ['1 ΚΑΤΕΡΙΝΗ - ΠΑΡΑΛΙΑ', '1 ΚΑΤΕΡΙΝΗ - ΚΑΛΛΙΘΕΑ - ΠΑΡΑΛΙΑ', '2 ΚΑΤΕΡΙΝΗ - ΟΛΥΜΠΙΑΚΗ ΑΚΤΗ'],
    trolleys: [],
    coaches: ['ΘΕΣΣΑΛΟΝΙΚΗ', 'ΑΘΗΝΑ', 'ΛΙΤΟΧΩΡΟ', 'ΤΟΥΡΙΣΤΙΚΟ', 'ΕΚΔΡΟΜΗ'],
    boards: ['ΜΕΤΑΚΟΜΙΣΕΙΣ Ο ΟΛΥΜΠΟΣ', 'ΠΑΓΟΣ - ΑΝΑΨΥΚΤΙΚΑ', 'ΟΠΩΡΟΚΗΠΕΥΤΙΚΑ ΠΙΕΡΙΑΣ', 'ΑΚΤΙΝΙΔΙΑ', 'ΜΥΔΙΑ - ΨΑΡΙΑ', 'ΕΠΙΠΛΑ ΣΤΗΝ ΠΟΡΤΑ ΣΑΣ', 'ΞΑΠΛΩΣΤΡΕΣ - ΟΜΠΡΕΛΕΣ', 'ΚΑΘΑΡΙΟΤΗΤΑ'],
  },
  marble: false,
  privet: true,
  climber: 'vine',
  /** How thick the air is, a day for each of these: Olympus is there on some days only. A guess. */
  airs: [0.9, 1, 2, 3, 4],
  /** What the dashboard says it is outside, by month. A guess between Larissa and the sea. */
  degrees: [7, 8.5, 11.5, 15.5, 21, 26, 29, 28.5, 24, 18.5, 12.5, 8],
  says: { 'ΠΑΡΙΖΙΑΝΙΚΑ/ΑΠΟ ΠΕΡΙΣΤΕΡΙ': 'ΠΑΡΙΖΙΑΝΙΚΑ/ΑΠΟ ΠΕΡΙΣΤΑΣΗ' },
  town: 'ΔΗΜΟΣ ΚΑΤΕΡΙΝΗΣ',
  /** Olympus in the south-west and the Pierian mountains in the west: tools/fetch-hills.py and tools/hills.mjs. */
  hills: {
    shape: new URL('./hills/shape.bin', import.meta.url),
    colour: WINTER ? new URL('./hills/winter.avif', import.meta.url) : new URL('./hills/colour.avif', import.meta.url), relief: new URL('./hills/relief.avif', import.meta.url),
    colour512: WINTER ? new URL('./hills/winter-512.avif', import.meta.url) : new URL('./hills/colour-512.avif', import.meta.url), relief512: new URL('./hills/relief-512.avif', import.meta.url),
  },
  slogans: talk.walls,
  /** Θεία Ανάληψη, Αγία Παρασκευή, Αγία Άννα, Αγία Αικατερίνη, Τίμιος Σταυρός, and Αγία Φωτεινή in Παραλία. */
  bells: [[126, 82], [-197, 400], [-312, -1168], [1213, 187], [820, 592], [7580, 455]],
};
