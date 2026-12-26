// The parts of Heraklion that one knows without reading a street sign: which look each has (src/world/quarters.js), where it is, and what it does in its own way. A place belongs to the first ring it is in.
// Corners in world metres, along the streets and the Venetian walls where Heraklion people would say one part ends and the next begins. Rebuilt data only: no model of its own.
import { KASTELLA, MIKROLIMANO, RIVIERA, SMYRNI } from '../../world/looks.js';

const CREAM = 0xf1e9d6, OCHRE = 0xd9b98a, WINE = 0x8f2f2a, FIR = 0x2f5c46, NAVY = 0x24324a, SEA = 0x2f5c86;
/** The few palms of the old town squares and the quay; in parks up the hill there are cypresses and planes instead. */
/** Dark coats and bags for the people of Νέα Αλικαρνασσός. */
const STONE = { top: [0x15161a, 0x24304a, 0x8d8a84, 0xb98f5e, 0x6d2430, 0xe9e2d2, 0x2a2c33, 0x4c5a3c], legs: [0x15161a, 0x1d2027, 0x2b3a57, 0x7d7463], bag: 0.55, coat: 0.4 };

export default [
  // The Venetian harbour and the quay by Κούλες: the old arsenals and Νεάρχου, 25ης Αυγούστου down to the harbour gate and the first houses on the water.
  // The fish tavernas and the timber fronts of old houses, painted every few years over the salt.
  [MIKROLIMANO, [[100, -630], [480, -630], [520, -450], [575, -400], [575, -220], [525, -120], [420, -95], [300, -110], [180, -130], [110, -200]], {
    palms: 2, paint: [0xf0e6d0, 0xd9a56a, 0xc96a4a, 0xe8c690, 0xf4ecdc, 0x8fb3b8, 0xe2b07a, 0xd98c6a, 0xe9d9b8, 0xa8bfc0, 0xf2e3c4, 0xc98a52],
    awnings: [0.78, [0xf3efe4, 0x2f6f8f, 0xf3efe4, 0xb4482f, SEA], true],
    cloth: [0xf3efe6, SEA, 0xe6dcc6, 0x2f7f86, 0xf3efe6],
    dishes: [
      ['ΨΑΡΙΑ', 'ψαρονέφρι', 'μπαρμπούνι', 'χταπόδι'], ['ΟΥΖΕΡΙ', 'σαγανάκι', 'γαύρος', 'ρακή'],
      ['ΣΗΜΕΡΑ', 'χταπόδι', 'αχιβάδες', 'κρασί'], ['FISH', 'grilled', 'by the kilo', 'raki'],
    ],
  }],
  // The old town inside the Venetian walls: Λιοντάρια, Κορνάρου, Αγίου Μηνά, the market and the squares down to Πύλη του Ιησού. Low houses turned old, vines and geraniums, tavernas and bakeries.
  [KASTELLA, [[-900, -140], [-870, 100], [-800, 230], [-700, 255], [-545, 435], [-450, 555], [-380, 600], [-270, 720], [-155, 730], [10, 630], [150, 580], [335, 450], [470, 450], [520, 330], [500, 180], [420, 100], [380, 40], [400, -60], [470, -180], [250, -250], [100, -330], [-150, -360], [-450, -360], [-750, -300]], {
    palms: 1, paint: [0xe9dcc0, 0xf1e9d6, 0xd9b98a, 0xc98f62, 0xe6c9a0, 0xb9c4bd, 0xf2ead8, 0xd8a678, 0xc9b79a, 0xe4d2ae, 0x9fb3b8, 0xdfc2a2],
    awnings: [0.62, [CREAM, WINE, FIR, 0xd9a441, NAVY, CREAM], true],
    cloth: [0xefe6d2, 0xe6dcc6, 0xd9c49a, 0x9c4a34, SEA, 0xefe6d2],
    dishes: [
      ['ΣΗΜΕΡΑ', 'ντάκος', 'καλιτσούνια', 'ρακόμελο'], ['ΚΡΗΤΙΚΗ ΚΟΥΖΙΝΑ', 'σταμναγκάθι', 'γαμοπίλαφος', 'κρασί χύμα'],
      ['ΤΑΒΕΡΝΑ', 'αντικριστό', 'χόρτα βραστά', 'τσικουδιά'], ['WELCOME', 'dakos', 'kalitsounia', 'raki'],
    ],
  }],
  // Νέα Αλικαρνασσός, the refugee town of 1922 east of the centre: small blocks and bakeries, Asia Minor shops and a pastry or a soutzoukaki after the match.
  [SMYRNI, [[1300, -420], [1900, -450], [2250, -430], [2400, -300], [2360, -60], [2200, 100], [2150, 520], [2000, 800], [1600, 860], [1380, 720], [1280, 300], [1280, -150]], {
    palms: 0, paint: [0xf1e8d6, 0xe8d9ba, 0xdfcda8, 0xf4efe3, 0xd9c6a4, 0xe2cfae, 0xcfc4ae, 0xe9dfc8, 0xd8b98f, 0xbcc7c4],
    awnings: [0.7, [0xf1ebdd, SEA, 0xb4482f, 0xe0c9a0, 0x2f6b4a], true],
    cloth: [0xefe9da, 0xd9cdb4, 0x365446, 0xf3efe6, SEA],
    dishes: [
      ['ΣΗΜΕΡΑ', 'σουτζουκάκια', 'μακαρονάδα', 'κρασί χύμα'], ['ΜΙΚΡΑΣΙΑΤΙΚΑ', 'παστουρμάς', 'σαρμαδάκια', 'τσικουδιά'],
      ['ΦΟΥΡΝΟΣ', 'τυρόπιτα', 'σπανακόπιτα', 'μυζηθρόπιτα'], ['WELCOME', 'soutzoukakia', 'moussaka', 'raki'],
    ],
    wear: STONE,
  }],
  // Αμμουδάρα and Γάζι on the west coast: hotels and beach tavernas along Ανδρέα Παπανδρέου, the village of Γάζι behind them, palms over the sand.
  [RIVIERA, [[-5980, 160], [-5600, 150], [-4600, 220], [-3800, 260], [-3250, 360], [-3200, 620], [-3450, 720], [-3900, 700], [-4400, 740], [-4800, 760], [-4750, 1120], [-5050, 1280], [-5400, 1150], [-5450, 760], [-5800, 700], [-5950, 640], [-5980, 420]], {
    palms: 6, paint: [0xf6f2e8, 0xf0e3c4, 0xe7b98a, 0xc9d9df, 0xf4efe4, 0xd98f73, 0xb7cfd6, 0xf2e6cf, 0xefe0c2, 0xe8c8a4],
    awnings: [0.7, [0xf6f3ea, 0x2b6a9b, 0xf6f3ea, 0x2f7f86, 0xd9a441], true],
    cloth: [0xf3efe6, SEA, 0xe6dcc6, 0x2f6f8f],
    dishes: [
      ['ΨΑΡΙΑ', 'ψαρονέφρι', 'μπαρμπούνι', 'γαύρος'], ['ΤΑΒΕΡΝΑ', 'ντάκος', 'χόρτα', 'τσικουδιά'],
      ['ΣΗΜΕΡΑ', 'καλαμάρι', 'χταπόδι', 'κρασί'], ['FISH', 'sea front', 'grilled', 'raki'],
    ],
  }],
  // Κνωσός village and the road up to it, with Φορτέτσα: stone village houses, tavernas with vines, a few years older than the town.
  [KASTELLA, [[2230, 4220], [2520, 4200], [2780, 4260], [2860, 4480], [2820, 4760], [2620, 4860], [2380, 4800], [2230, 4600]], {
    palms: 0, paint: [0xe6d3ae, 0xd9b98a, 0xc98f62, 0xf1e9d6, 0xb9c4bd, 0xe9c987, 0xd99a62, 0xf2e6cf, 0xc9b79a, 0xa8bfc0, 0xe4c29a, 0xdfb392],
    awnings: [0.66, [CREAM, FIR, 0xd9a441, WINE, CREAM], true],
    cloth: [0xefe6d2, 0xe6dcc6, 0x9c4a34, 0xd9c49a],
    dishes: [
      ['ΤΑΒΕΡΝΑ', 'ντάκος', 'αντικριστό', 'κρασί'], ['ΣΗΜΕΡΑ', 'καλιτσούνια', 'μυζηθράκια', 'ρακόμελο'],
      ['ΚΡΗΤΙΚΑ', 'χοχλιοί', 'γαμοπίλαφος', 'τσικουδιά'], ['WELCOME', 'dakos', 'stifado', 'raki'],
    ],
  }],
];
