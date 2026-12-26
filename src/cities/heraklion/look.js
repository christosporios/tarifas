// How Heraklion looks, apart from its map. See ../athens/look.js.
import life from './life.js';
import march from './march.js';
import metro from './metro.js';

export default {
  /** Psiloritis to the south and the hills round the city: tools/fetch-hills.py and tools/hills.mjs. */
  hills: {
    shape: new URL('./hills/shape.bin', import.meta.url),
    colour: new URL('./hills/colour.avif', import.meta.url), relief: new URL('./hills/relief.avif', import.meta.url),
    colour512: new URL('./hills/colour-512.avif', import.meta.url), relief512: new URL('./hills/relief-512.avif', import.meta.url),
  },
  slogans: ['Η ΘΑΛΑΣΣΑ ΕΙΝΑΙ ΔΩΡΕΑΝ', 'ΕΔΩ ΗΤΑΝ ΧΩΡΑΦΙ', 'ΖΗΤΩ Ο ΥΠΝΟΣ', 'ΔΕΝ ΒΙΑΖΟΜΑΣΤΕ', 'ΤΟ ΝΟΙΚΙ ΜΑΣ ΤΡΩΕΙ', 'ΚΑΤΩ Η ΔΕΥΤΕΡΑ'],
  /** Churches whose bells count the hours: Άγιος Μηνάς, Άγιος Τίτος, Άγιος Μάρκος, Άγιος Πέτρος, Αγία Σοφία, Μιχαήλ Αρχαγγέλου, Άγιος Ελευθέριος, Αγία Βαρβάρα and Παναγίτσα, from public/heraklion/map/places.json churches. x, z in metres. */
  bells: [[-190, 158], [147, -127], [64, -21], [-104, -385], [9, 1307], [-997, 438], [-1055, 822], [-1509, 160], [-239, 1553]],
  /** How thick the air is, a day for each of these: on one day of five one sees Psiloritis clearly, on another the haze hides it. */
  airs: [0.7, 1, 1.6, 3, 5],
  climber: 'bougainvillea',
  /** The sign on the dashboard, and what the heavy vehicles say. */
  town: 'ΔΗΜΟΣ ΗΡΑΚΛΕΙΟΥ',
  heavy: {
    /** Urban lines of Αστικό ΚΤΕΛ Ηρακλείου as on its timetable (astiko-irakleiou.gr/dromologia/, checked 26 Dec 2026): number and destination as on the front. Regular services only; with coaches and boards at most 32 in all (src/actors/heavy.js). */
    buses: ['2 ΚΝΩΣΣΟΣ - ΣΚΑΛΑΝΙ', '3 ΦΟΡΤΕΤΣΑ', '4 ΜΑΣΤΑΜΠΑΣ - ΜΕΣΑΜΠΕΛΙΕΣ', '5 ΔΗΜ. ΘΕΡΙΣΣΟΣ', '6 ΑΜΜΟΥΔΑΡΑ', '7 ΑΜΝΙΣΣΟΣ', '8 Ι.Τ.Ε. - FORTH', '9 ΑΓΙΟΣ ΣΥΛΛΑΣ', '10 ΓΑΖΙ - ΓΑΖΙ ΚΑΒΡΟΧΩΡΙ', '11 ΠΑΓΝΗ - ΠΑΝΕΠ-ΜΙΟ', '12 ΕΛ.ΜΕ.ΠΑ', '14 ΒΙΠΕΗ ΚΑΛΛΙΘΕΑ', '15 ΦΟΙΝΙΚΙΑ ΜΑΛΑΔΕΣ', '16 ΑΓΙΑ ΑΙΚΑΤΕΡΙΝΗ', '19 ΓΟΥΡΝΕΣ', '21 ΚΝΩΣΣΟΣ ΠΑΓΝΗ', '23 ΝΕΟ ΚΟΙΜΗΤΗΡΙΟ', '31 Ι.Κ.Α.'],
    trolleys: [],
    coaches: ['ΤΟΥΡΙΣΤΙΚΟ', 'ΕΚΔΡΟΜΗ', 'ΜΑΛΙΑ - ΗΡΑΚΛΕΙΟ', 'ΑΓΙΟΣ ΝΙΚΟΛΑΟΣ'],
    boards: ['ΜΕΤΑΚΟΜΙΣΕΙΣ Ο ΗΡΑΚΛΗΣ', 'ΠΑΓΟΣ - ΑΝΑΨΥΚΤΙΚΑ', 'ΟΠΩΡΟΚΗΠΕΥΤΙΚΑ ΓΕΩΡΓΟΥΛΗΣ', 'ΓΑΛΑΚΤΟΚΟΜΙΚΑ ΤΗΣ ΚΡΗΤΗΣ', 'ΧΑΡΤΙΚΑ ΧΟΝΔΡΙΚΗ', 'ΕΠΙΠΛΑ ΣΤΗΝ ΠΟΡΤΑ ΣΑΣ', 'ΑΡΤΟΠΟΙΙΑ Η ΣΤΑΧΤΗ', 'ΚΑΘΑΡΙΟΤΗΤΑ'],
  },
  life, metro, march,
  windows: false,
  /** What the banners at the back of a march and the prices on a market stall say another way here (src/street/paper.js). */
  says: { 'ΠΑΡΙΖΙΑΝΙΚΑ/ΑΠΟ ΠΕΡΙΣΤΕΡΙ': 'ΠΑΡΙΖΙΑΝΙΚΑ/ΑΠΟ ΜΟΙΡΕΣ' },
  degrees: [12, 12.5, 14, 17, 21, 25, 27, 27, 25, 21, 17, 14],
};
