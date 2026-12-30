// The parts of Katerini that one knows without reading a street sign: which look each has (src/world/quarters.js), where it is, and what it does in its own way. A place belongs to the first ring it is in.
// The rings follow the streets of the map. The colours are a draft, to be put right by photographs.
import { EXARCHIA, KOLONAKI, KOUKAKI, PASALIMANI, RIVIERA } from '../../world/looks.js';

const CREAM = 0xf1e8d6, INK = 0x22262a, SEA = 0x2f5c7a, WINE = 0x5c1620;
/** Winters are cold here, and people sit outside all the same. */
const COATS = { top: [0x15161a, 0x24304a, 0x7d7a74, 0xb98f5e, 0x6d2430, 0xe9e2d2, 0x2a2c33], legs: [0x15161a, 0x1d2027, 0x2b3a57, 0x7d7463], bag: 0.4, coat: 0.5 };

export default [
  // Μεγάλου Αλεξάνδρου and the streets without cars round it, from Πλατεία Ελευθερίας to the park: cafés and shops
  [PASALIMANI, [[-560, -110], [-20, -80], [60, -70], [110, 40], [60, 130], [-60, 110], [-560, 70]], {
    palms: 0, paint: [0xefe8da, 0xe6dcc8, 0xe0cfb0, 0xd9d2c2, 0xe9ddc6, 0xcfd2cf], awnings: [0.75, [CREAM, INK, 0xe6dcc6, WINE, CREAM], false],
    dishes: [['ΚΑΦΕΣ', 'φρέντο', 'ένα νερό', 'θέα βουνό'], ['ΣΗΜΕΡΑ', 'μπουγάτσα', 'κρέμα', 'ή τυρί'], ['ΤΣΙΠΟΥΡΟ', 'με μεζέ', 'χωρίς βιασύνη', 'ποτέ']], wear: COATS,
  }],
  // the shops round the cathedral, Πλατεία Μακεδονίας and Πλατεία Ηρώων
  [KOLONAKI, [[-200, -330], [60, -330], [420, -250], [600, 180], [560, 330], [60, 330], [-200, 250]], { palms: 0, paint: [0xefe6d4, 0xe8dac0, 0xf2ece0, 0xdcd4c4, 0xd6cfc2, 0xecdcc0], wear: COATS }],
  // the students of the Διεθνές Πανεπιστήμιο
  [EXARCHIA, [[-20, 740], [330, 740], [330, 1010], [-20, 1010]], { palms: 0, sheets: [['ΣΗΜΕΙΩΣΕΙΣ', 'από όποιον πέρασε'], ['ΕΝΟΙΚΙΑΖΕΤΑΙ', 'με θέα Όλυμπο, αν σκύψετε']] }],
  // Παραλία: hotels, tavernas and shops for visitors
  [RIVIERA, [[7050, 60], [7720, 60], [7720, 700], [7560, 1200], [7150, 1500], [7000, 900]], {
    dishes: [['ΨΑΡΙΑ', 'μύδια', 'σαρδέλα', 'και πατάτες'], ['ΣΗΜΕΡΑ', 'θάλασσα', 'αύριο', 'πάλι'], ['FISH', 'mussels', 'chips', 'sea view']], awnings: [0.8, [CREAM, SEA, 0xe0a83c, CREAM], true],
  }],
  // Ολυμπιακή Ακτή
  [RIVIERA, [[6000, 3150], [6950, 3150], [6950, 3950], [6000, 3950]], { dishes: [['ΚΑΦΕΣ', 'στην άμμο', 'ένα νερό', 'και ήλιος'], ['ΣΗΜΕΡΑ', 'γαύρος', 'χταπόδι', 'κύμα']] }],
  // blocks of flats of the seventies and eighties round the centre
  [KOUKAKI, [[-1500, -700], [400, -1300], [1000, -600], [1100, 700], [400, 1200], [-1500, 900]], { palms: 0, wear: COATS }],
];
