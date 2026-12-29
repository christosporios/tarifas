// How Patra looks, apart from its map. See ../athens/look.js.
import life from './life.js';
import march from './march.js';
import metro from './metro.js';
import talk from './talk.js';

const month = new Date().getMonth(), WINTER = month > 10 || month < 4; // from December to April there is snow on Παναχαϊκό

export default {
  lean: [-0.1394, -0.0083],
  seen: ['terrain-near', 'terrain', 'skyline'], // the mountains across the gulf, from the start. See BEHIND in src/warm.js
  life, march, metro,
  heavy: {
    buses: ['6 ΠΑΝΕΠΙΣΤΗΜΙΟ - ΡΙΟ', '2 ΑΡΟΗ - ΚΕΝΤΡΟ', '4 ΖΑΡΟΥΧΛΕΪΚΑ', '7 ΠΑΡΑΛΙΑ - ΚΕΝΤΡΟ', '9 ΠΑΝΕΠΙΣΤΗΜΙΟ - ΚΟΥΚΟΥΛΙ', '1 ΕΓΛΥΚΑΔΑ - ΚΕΝΤΡΟ', '3 ΓΗΡΟΚΟΜΕΙΟ - ΤΕΡΨΙΘΕΑ'],
    trolleys: [],
    coaches: ['ΤΟΥΡΙΣΤΙΚΟ', 'ΕΚΔΡΟΜΗ', 'ΟΛΥΜΠΙΑ', 'ΠΑΤΡΑ - ΑΘΗΝΑ', 'ΚΑΛΑΒΡΥΤΑ'],
    boards: ['ΜΕΤΑΚΟΜΙΣΕΙΣ Ο ΑΤΛΑΣ', 'ΠΑΓΟΣ - ΑΝΑΨΥΚΤΙΚΑ', 'ΟΠΩΡΟΚΗΠΕΥΤΙΚΑ ΑΧΑΪΑΣ', 'ΣΤΑΦΙΔΕΣ ΚΟΡΙΝΘΙΑΚΕΣ', 'ΑΡΜΑΤΑ - ΚΑΤΑΣΚΕΥΕΣ', 'ΕΣΠΕΡΙΔΟΕΙΔΗ', 'ΔΙΕΘΝΕΙΣ ΜΕΤΑΦΟΡΕΣ', 'ΚΑΘΑΡΙΟΤΗΤΑ'],
  },
  climber: 'vine',
  /** How thick the air is, a day for each of these: across the gulf the mountains are clear on most days, for it has rained. */
  airs: [0.8, 1, 1.6, 0.9, 3],
  /** What the dashboard says it is outside, by month. */
  degrees: [10.5, 11, 13, 16.5, 21, 25.5, 28, 28.5, 25, 20.5, 16, 12],
  says: { 'ΠΑΡΙΖΙΑΝΙΚΑ/ΑΠΟ ΠΕΡΙΣΤΕΡΙ': 'ΠΑΡΙΖΙΑΝΙΚΑ/ΑΠΟ ΖΑΡΟΥΧΛΕΪΚΑ' },
  town: 'ΔΗΜΟΣ ΠΑΤΡΕΩΝ',
  /** Παναχαϊκό behind the city, Βαράσοβα and Κλόκοβα across the water: tools/fetch-hills.py and tools/hills.mjs. */
  hills: {
    shape: new URL('./hills/shape.bin', import.meta.url),
    colour: WINTER ? new URL('./hills/winter.avif', import.meta.url) : new URL('./hills/colour.avif', import.meta.url), relief: new URL('./hills/relief.avif', import.meta.url),
    colour512: WINTER ? new URL('./hills/winter-512.avif', import.meta.url) : new URL('./hills/colour-512.avif', import.meta.url), relief512: new URL('./hills/relief-512.avif', import.meta.url),
  },
  slogans: talk.walls,
  /** Άγιος Ανδρέας, Παντάνασσα, Ευαγγελίστρια and Παντοκράτορας. */
  bells: [[-640, 440]],
};
