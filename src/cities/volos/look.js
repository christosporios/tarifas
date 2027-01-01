// How Volos looks, apart from its map. See ../athens/look.js.
import life from './life.js';
import march from './march.js';
import { posters } from './posters.js';
import talk from './talk.js';

const month = new Date().getMonth(), WINTER = month > 10 || month < 4; // from December to April there is snow on Πήλιο

export default {
  lean: [-0.0812, 0.0038],
  seen: ['terrain-near', 'terrain', 'skyline'], // Πήλιο stands over the city from the start. See BEHIND in src/warm.js
  life, march, posters,
  metro: null,
  heavy: {
    buses: ['1 Ν. ΙΩΝΙΑ - ΑΝΑΥΡΟΣ', '2 ΠΑΝΕΠΙΣΤΗΜΙΟ', '3 ΜΕΤΚΑ - ΑΝΑΥΡΟΣ', '4 ΟΑΕΔ - ΑΗΔΟΝΟΦΩΛΙΕΣ', '5 ΑΓΡΙΑ - ΛΕΧΩΝΙΑ', '6 ΑΛΥΚΕΣ - ΑΓ. ΣΤΕΦΑΝΟΣ', '7 ΑΛΛΗ ΜΕΡΙΑ', '15 ΠΑΛΑΙΑ'],
    trolleys: [],
    coaches: ['ΑΘΗΝΑ', 'ΘΕΣΣΑΛΟΝΙΚΗ', 'ΛΑΡΙΣΑ', 'ΠΟΡΤΑΡΙΑ - ΜΑΚΡΙΝΙΤΣΑ', 'ΖΑΓΟΡΑ', 'ΤΣΑΓΚΑΡΑΔΑ'],
    boards: ['ΜΕΤΑΚΟΜΙΣΕΙΣ Ο ΚΕΝΤΑΥΡΟΣ', 'ΠΑΓΟΣ - ΑΝΑΨΥΚΤΙΚΑ', 'ΜΗΛΑ ΠΗΛΙΟΥ', 'ΦΡΕΣΚΑ ΨΑΡΙΑ ΠΑΓΑΣΗΤΙΚΟΥ', 'ΤΣΙΜΕΝΤΑ - ΟΙΚΟΔΟΜΙΚΑ', 'ΕΙΔΗ ΣΚΑΦΩΝ Η ΑΡΓΩ', 'ΓΛΥΚΑ ΤΟΥ ΚΟΥΤΑΛΙΟΥ', 'ΚΑΘΑΡΙΟΤΗΤΑ'],
  },
  marble: false, // that of Syntagma, which lies so many metres from the middle of the map and would do so here too
  climber: 'vine',
  /** How thick the air is, a day for each of these: haze lies over the closed gulf on some days, and Πήλιο is seldom hidden. */
  airs: [0.9, 1, 1.5, 1.1, 3],
  /** What the dashboard says it is outside, by month. */
  degrees: [7.5, 8.5, 11, 15, 20, 25, 27.5, 27, 23, 18, 13, 9],
  says: { 'ΠΑΡΙΖΙΑΝΙΚΑ/ΑΠΟ ΠΕΡΙΣΤΕΡΙ': 'ΠΑΡΙΖΙΑΝΙΚΑ/ΑΠΟ ΑΛΥΚΕΣ' },
  town: 'ΔΗΜΟΣ ΒΟΛΟΥ',
  /** Πήλιο over the city, and the land round the gulf: tools/fetch-hills.py and tools/hills.mjs. */
  hills: {
    shape: new URL('./hills/shape.bin', import.meta.url),
    colour: WINTER ? new URL('./hills/winter.avif', import.meta.url) : new URL('./hills/colour.avif', import.meta.url), relief: new URL('./hills/relief.avif', import.meta.url),
    colour512: WINTER ? new URL('./hills/winter-512.avif', import.meta.url) : new URL('./hills/colour-512.avif', import.meta.url), relief512: new URL('./hills/relief-512.avif', import.meta.url),
  },
  slogans: talk.walls,
  /** Άγιος Νικόλαος, Άγιος Κωνσταντίνος, Ανάληψη, Μεταμόρφωση and Ευαγγελίστρια. */
  bells: [[4, -2], [581, 645], [396, -416], [-484, -369], [-1355, -1437]],
};
