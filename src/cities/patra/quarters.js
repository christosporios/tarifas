// The parts of Patra that one knows without reading a street sign: which look each has (src/world/quarters.js), where it is, and what it does in its own way. A place belongs to the first ring it is in.
import { EXARCHIA, KOLONAKI, KOUKAKI, MIKROLIMANO, PASALIMANI, PLAKA, RIVIERA, SMYRNI } from '../../world/looks.js';

const CREAM = 0xf1e8d6, WINE = 0x5c1620, SEA = 0x2f5c7a, OLIVE = 0x5d6b3a, INK = 0x22262a, SUN = 0xe0a83c;
/** A town that lives in the rain from October to April, and out of doors all the same. */
const COATS = { top: [0x15161a, 0x24304a, 0x7d7a74, 0xb98f5e, 0x6d2430, 0xe9e2d2, 0x3f5a4a, 0x2a2c33], legs: [0x15161a, 0x1d2027, 0x2b3a57, 0x7d7463], bag: 0.4, coat: 0.5 };
const STUDENTS = { top: [0x141518, 0x2a2d3a, 0x3a3f33, 0x5d7ba3, 0xb9573c, 0xd9b25c, 0x55575a, 0xe9e2d2, 0x4a1f22], legs: [0x17181b, 0x2b3a57, 0x5d7ba3, 0x23262b, 0x3d3f35], bag: 0.85, coat: 0.2 };

export default [
  // Τριών Ναυάρχων: a walk of cafés under trees, from the stairs of Ψηλαλώνια down to the lighthouse
  [PASALIMANI, [[-690, 215], [-600, 235], [-420, 350], [-170, 540], [-130, 600], [-190, 640], [-300, 560], [-560, 370], [-700, 300]], {
    palms: 0, paint: [0xefe8da, 0xe6dcc8, 0xe0cfb0, 0xd9c49a, 0xe9ddc6, 0xcfd2cf], awnings: [0.78, [CREAM, INK, SEA, 0xe6dcc6, WINE, CREAM], false],
    dishes: [['ΚΑΦΕΣ', 'φρέντο', 'ένα νερό', 'τρεις ώρες'], ['ΤΣΙΠΟΥΡΟ', 'με μεζέ', 'και μετά', 'άλλο ένα'], ['ΣΗΜΕΡΑ', 'δεν βρέχει', 'καθίστε', 'έξω']], wear: COATS,
  }],
  // Γεροκωστοπούλου and Ηφαίστου: the stairs to the Odeon, and the bars of the students round them
  [EXARCHIA, [[50, 75], [105, 45], [330, 255], [300, 300], [230, 320], [120, 215]], {
    paint: [0xd9b884, 0xcf9a72, 0xe2cfa6, 0xb9c0b4, 0xd6a58a, 0xe6dcc4], dishes: [['ΡΑΚΟΜΕΛΑ', 'φοιτητικό', 'μην πείτε', 'στη μάνα μου'], ['ΣΗΜΕΡΑ', 'live', 'αν έρθει', 'ο μπασίστας']], wear: STUDENTS,
  }],
  // Ρήγα Φεραίου, Μαιζώνος and Αγίου Νικολάου: the shops, and houses with arcades from the days of the currants
  [KOLONAKI, [[-180, -290], [60, -520], [420, -260], [330, -120], [400, 40], [330, 80], [110, 60], [40, 110], [-90, 10]], {
    paint: [0xefe0bd, 0xe6cf9c, 0xe2d3b4, 0xf2ece0, 0xd9b98c, 0xe9d9b8, 0xd8c3a4, 0xecdcc0], wear: COATS,
  }],
  // Άνω Πόλη: low houses with tiles round the castle, the Odeon and the old hospital
  [PLAKA, [[230, 320], [330, 100], [470, 60], [720, 40], [800, 130], [700, 300], [600, 520], [330, 480], [220, 400]], {
    paint: [0xe8c88e, 0xd99a6a, 0xe6d6b4, 0xc97e5c, 0xefe3cb, 0xd8b27a, 0xb8c4bd, 0xe2b98a], awnings: [0.6, [CREAM, WINE, OLIVE, SUN], true],
    dishes: [['ΤΑΒΕΡΝΑ', 'σαγανάκι', 'πλευρώτους', 'μαυροδάφνη'], ['ΜΕΖΕΔΕΣ', 'νουμπουλό', 'σφέλα', 'κι ένα κρασί'], ['ΘΕΑ', 'δωρεάν', 'το φαγητό', 'όχι']], wear: COATS,
  }],
  // Ψηλαλώνια: the balcony of the city over the gulf, with palms and plane trees
  [KOUKAKI, [[-170, 545], [-60, 440], [70, 560], [-40, 690], [-150, 640]], { palms: 0.5, wear: COATS }],
  // Προσφυγικά: the small houses of those who came from Smyrna in 1922
  [SMYRNI, [[-760, 900], [-560, 760], [-330, 900], [-250, 1120], [-420, 1300], [-700, 1250]], { paint: [0xefe3cb, 0xe8cfa0, 0xbfd0d2, 0xe6b893, 0xd9d2c2], wear: COATS }],
  // the old harbour, from the pier to the marina
  [MIKROLIMANO, [[-330, -330], [-180, -290], [60, -520], [215, -860], [130, -1180], [20, -1180], [60, -860], [-120, -560], [-300, -420]], { palms: 0, awnings: [0.7, [CREAM, SEA, WINE, SUN], true], wear: COATS }],
  // Ρίο and the beaches towards it
  [RIVIERA, [[380, -2300], [640, -2300], [1500, -3700], [3000, -5400], [3900, -6250], [4550, -6900], [4350, -7450], [3850, -7450], [3300, -6400], [2300, -5150], [900, -3800]], {
    dishes: [['ΡΙΟ', 'θέα γέφυρα', 'καφές', 'και αέρας'], ['ΨΑΡΙΑ', 'κουτσομούρα', 'ό,τι έβγαλε', 'το στενό']],
  }],
];
