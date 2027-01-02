// The nail salons: one stops before them as before a garage, and is asked in. What is done there: ui/salon.js, what it looks like: nails.js and cab/nails.js, the places: tools/salons.mjs, what stands there: world/salon.js.
import { Garages } from './garages.js';

/** What those of each city are called, in the order of salons-map.js. All made up. */
export const NAMES = {
  athens: ['ΚΑΛΗΝΥΧΙΑ', 'ΔΕΚΑ ΣΤΑ ΔΕΚΑ', 'ΝΥΧΙ ΚΑΙ ΚΡΕΑΣ', 'ΛΙΜΑ ΤΟ ΠΡΩΙ', 'ΑΣΕ ΤΟΝ', 'ΜΑΝΙ ΧΩΡΙΣ ΜΑΝΙΑ', 'ΚΑΤΩ ΤΑ ΧΕΡΙΑ', 'ΠΑΡΑΝΥΧΙΔΑ ΚΑΜΙΑ', 'ΜΗΝ ΑΚΟΥΜΠΑΣ', 'ΤΟ ΜΙΚΡΟ ΔΑΧΤΥΛΑΚΙ'],
  thessaloniki: ['ΝΥΧΙΑ ΧΑΛΑΡΑ', 'ΔΕΥΤΕΡΟ ΧΕΡΙ', 'ΝΥΧΙΑ ΜΕΡΑ', 'ΣΤΕΓΝΩΝΕΙ', 'Η ΚΥΡΙΑ ΛΙΜΑ', 'ΧΕΡΙΑ ΨΗΛΑ', 'ΑΣΕ ΤΟΝ ΚΑΛΕ'],
  patra: ['ΝΥΧΙΑ ΚΑΡΝΑΒΑΛΙ', 'ΔΕΚΑ ΔΑΧΤΥΛΑ', 'ΜΕ ΝΥΧΙΑ ΚΑΙ ΔΟΝΤΙΑ', 'ΠΕΡΑΣΕ ΕΝΑ ΧΕΡΙ', 'ΦΥΣΑ ΝΑ ΣΤΕΓΝΩΣΕΙ'],
  larissa: ['ΝΥΧΙΑ ΤΟΥ ΚΑΜΠΟΥ', 'ΤΑ ΔΕΚΑ ΤΑ ΚΑΛΑ', 'ΧΕΡΙ ΧΕΡΙ', 'ΠΡΩΤΟ ΧΕΡΙ'],
  london: ['MIND THE CUTICLE', 'TEN FINGERS UP', 'HANDS OFF THE WHEEL', 'TIPS NOT INCLUDED', 'DRYING UNTIL FIVE', 'A GOOD CLEAN FILE', 'THE LITTLE FINGER'],
  volos: ['ΤΣΙΠΟΥΡΟ ΚΑΙ ΜΑΝΙ', 'ΝΥΧΙ ΝΥΧΙ', 'ΑΡΓΩ ΝΑ ΣΤΕΓΝΩΣΩ', 'ΔΩΣΕ ΧΕΡΙ'],
};
export const WORDS = { kind: 'salon', stop: 'Για το νυχάδικο σταματήστε εδώ μπροστά', unclear: 'Να μπείτε στο νυχάδικο; Πείτε «ναι» ή «όχι»', later: 'Στο νυχάδικο μπαίνετε χωρίς πελάτη', yes: 'Μπαίνω στο νυχάδικο', gate: false };

export class Salons extends Garages {
  constructor(g, list, enter) { super(g, list, enter, WORDS); }
}
