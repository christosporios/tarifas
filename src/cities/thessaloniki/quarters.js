// The parts of Thessaloniki that one knows without reading a street sign: which look each has (src/world/quarters.js), where it is, and what it does in its own way. A place belongs to the first ring it is in.
import { EXARCHIA, KASTELLA, KOLONAKI, KOUKAKI, MIKROLIMANO, PASALIMANI, PLAKA, PORT, RIVIERA, SMYRNI } from '../../world/looks.js';

const FIR = 0x2f5c46, WINE = 0x6b2230, CREAM = 0xf1e8d6, NAVY = 0x24324a, INK = 0x22262a;
/** The winters are colder than in Athens, and nobody has planted a palm along the streets. */
const palms = 0;
const COATS = { top: [0x15161a, 0x24304a, 0x8d8a84, 0xb98f5e, 0x6d2430, 0xe9e2d2, 0x2a2c33, 0x4c5a3c], legs: [0x15161a, 0x1d2027, 0x2b3a57, 0x7d7463], bag: 0.4, coat: 0.62 };
const STUDENTS = { top: [0x141518, 0x2a2d3a, 0x3a3f33, 0x5d7ba3, 0xb9573c, 0xd9b25c, 0x55575a, 0xe9e2d2, 0x4a1f22], legs: [0x17181b, 0x2b3a57, 0x5d7ba3, 0x23262b, 0x3d3f35], bag: 0.85, coat: 0.18 };

export default [
  // Λαδάδικα: the shops of the oil merchants between the port and Τσιμισκή, now all tavernas
  [MIKROLIMANO, [[-470, -505], [-363, -436], [-228, -338], [-205, -300], [-262, -205], [-305, -190], [-500, -345]], {
    palms, paint: [0xe4b46a, 0xd98a5c, 0xc9694c, 0xf0dfb8, 0xd9a24e, 0xb9cdd0, 0xe8c79a, 0xa8b89a, 0xd2745a, 0xefe3cb], awnings: [0.72, [CREAM, 0xb4482f, CREAM, FIR, 0xd9a441], true],
    dishes: [['ΤΑΒΕΡΝΑ', 'σουτζουκάκια', 'πατσάς όχι', 'κρασί χύμα'], ['ΜΕΖΕΔΕΣ', 'μπουγιουρντί', 'μύδια σαγανάκι', 'κι άλλο τσίπουρο'], ['ΣΗΜΕΡΑ', 'σαρδέλα', 'γαύρος', 'μην ανησυχείς'], ['WELCOME', 'mussels', 'red peppers', 'no hurry']],
    wear: COATS,
  }],
  // Λεωφόρος Νίκης: the front row, café after café from the port to the White Tower
  [PASALIMANI, [[-300, -190], [-262, -205], [-90, -60], [72, 72], [236, 205], [380, 335], [486, 432], [640, 555], [700, 660], [600, 640], [440, 505], [240, 325], [70, 175], [-110, 35], [-310, -130]], {
    palms, paint: [0xefe8da, 0xe6dcc8, 0xd9d2c2, 0xf3eee3, 0xe0cfb0, 0xcfd2cf, 0xe9ddc6], awnings: [0.78, [CREAM, INK, 0xe6dcc6, NAVY, 0x7a2430, CREAM], false],
    cloth: [0xefe6d2, 0xd9c49a, 0xe6dcc6, 0x9c4a34, 0xd8b27a, 0xefe6d2],
    dishes: [['ΚΑΦΕΣ', 'φραπέ', 'εσπρέσο', 'και βλέπουμε'], ['ΜΠΟΥΓΑΤΣΑ', 'κρέμα', 'τυρί', 'μισή μισή'], ['ΣΗΜΕΡΑ', 'ήλιος', 'καφές', 'μέχρι τις έξι'], ['COFFEE', 'sea view', 'one coffee', 'four hours']],
    wear: COATS,
  }],
  // Τσιμισκή, Μητροπόλεως, Προξένου Κορομηλά: where one goes to be seen
  [KOLONAKI, [[-90, -60], [-20, -150], [110, -165], [225, -70], [352, 30], [585, 215], [820, 400], [900, 480], [840, 545], [700, 545], [640, 555], [486, 432], [380, 335], [236, 205], [72, 72]], {
    paint: [0xefe6d4, 0xe8dac0, 0xe2d3b4, 0xf2ece0, 0xdcd4c4, 0xe9d9b8, 0xd6cfc2, 0xecdcc0], // the ochre and cream of the rebuilt centre
  }],
  // the markets: Καπάνι, Μοδιάνο, Άθωνος, Βατικιώτου
  [PLAKA, [[-95, -400], [100, -515], [347, -345], [290, -215], [225, -70], [110, -165], [-20, -290]], {
    paint: [0xe6d6b4, 0xd9c090, 0xcfc4ae, 0xe2b98a, 0xd8a878, 0xe9e0cc, 0xc9b79a, 0xbfc4bb], awnings: [0.86, [CREAM, 0xb4482f, 0x2f6b4a, 0xe0c9a0, 0x2f5c86, 0xd9a441], true],
    dishes: [['ΣΗΜΕΡΑ', 'πατσάς', 'από τις έξι', 'για τη φωνή'], ['ΟΥΖΕΡΙ', 'μύδια', 'παστουρμάς', 'τουρσί'], ['ΜΠΑΧΑΡΙΑ', 'μπούκοβο', 'σουμάκι', 'ρωτήστε'], ['ΕΛΙΕΣ', 'Χαλκιδικής', 'και άλλες', 'δοκιμάστε']],
    wear: { ...COATS, bag: 0.9 },
  }],
  // Βαλαωρίτου and Συγγρού: printers and tailors by day, bars by night
  [EXARCHIA, [[-420, -690], [-300, -790], [-60, -640], [100, -515], [-95, -400], [-190, -480], [-290, -575], [-400, -640]], {
    paint: [0xb9b1a2, 0xa8a294, 0xcbbd9f, 0x9c9890, 0xc2b196, 0xb08d72, 0x959d99, 0xd0c6b2],
    sheets: [['ΔΩΜΑΤΙΑ', 'για πρόβες'], ['ΗΣΥΧΙΑ', 'μετά τις πέντε το πρωί'], ['ΕΔΩ ΕΡΑΒΑΝ', 'κουστούμια']], wear: STUDENTS,
  }],
  // the students: Σβώλου, Ναυαρίνου, Καμάρα, round the Ροτόντα and up to Αγίου Δημητρίου
  [EXARCHIA, [[600, 25], [740, -170], [850, -300], [1005, -395], [1240, -255], [1225, -120], [1165, 20], [1075, 165], [1060, 350], [940, 285], [760, 145]], {
    paint: [0xd3c8b2, 0xc6b998, 0xd9cdb6, 0xb9b4a8, 0xd2b48c, 0xc79d7c, 0xb4bdb6, 0xe0d6c2, 0xcbb68e],
    sheets: [['ΤΟ ΠΤΥΧΙΟ', 'δεν βιάζεται'], ['ΣΥΝΕΛΕΥΣΗ ΚΑΘΕ ΤΡΙΤΗ', 'φέρτε καρέκλες'], ['ΕΝΟΙΚΙΑ ΚΑΤΩ', 'εμείς στον τέταρτο'], ['ΒΓΕΙΤΕ ΣΤΗΝ ΚΑΜΑΡΑ', 'στις εννιά, δηλαδή δέκα']], wear: STUDENTS,
  }],
  // Βαρδάρης and the streets to the station
  [PORT, [[-1130, -1330], [-800, -1240], [-560, -1060], [-300, -790], [-420, -690], [-590, -745], [-760, -860], [-960, -1130], [-1150, -1290]]],
  // Άνω Πόλη: what the fire of 1917 left, from Ολυμπιάδος to the walls. Every house in another colour, vines over the doors
  [KASTELLA, [[-60, -1290], [59, -1186], [361, -1097], [648, -988], [878, -842], [1045, -629], [1190, -520], [1330, -600], [1480, -720], [1590, -840], [1660, -905], [1760, -1040], [1870, -1250], [1860, -1350], [1740, -1345], [1500, -1290], [1200, -1300], [900, -1350], [600, -1360], [300, -1350], [60, -1360]], {
    paint: [0xe9c987, 0xd99a62, 0xc8674f, 0xf1e9d8, 0x9fb7bf, 0xe3b0a0, 0xd8b25e, 0xf0e2c2, 0xb7c3a4, 0xc98a76, 0xe6d3ae, 0x8fa9b8, 0xd47f5c],
  }],
  // the front row of the new seafront: Μεγάλου Αλεξάνδρου and Βασιλίσσης Όλγας, blocks of the sixties where the villas were
  [KOUKAKI, [[950, 940], [1060, 930], [1180, 1230], [1260, 1640], [1220, 2060], [1170, 2480], [1130, 2900], [1140, 3330], [1300, 3740], [1400, 4170], [1330, 4400], [1220, 4180], [1120, 3780], [960, 3560], [760, 3400], [790, 3150], [880, 2600], [955, 2040], [1005, 1490]], {
    paint: [0xf0ebe0, 0xe6dfd0, 0xeadcc0, 0xdad6cb, 0xf4f0e7, 0xe2cba6, 0xcfd5d3, 0xe9e2d4],
  }],
  // Αρετσού: the tables over the marina
  [PASALIMANI, [[-90, 5790], [80, 5850], [360, 6060], [650, 6290], [970, 6560], [1200, 6790], [1130, 6880], [900, 6680], [590, 6420], [290, 6190], [30, 5985], [-130, 5900]], {
    palms: 1, dishes: [['ΨΑΡΙΑ', 'με το κιλό', 'ή με το μάτι', 'ρωτήστε'], ['ΟΥΖΟ', 'χταπόδι', 'μύδια', 'κι άλλο ούζο'], ['ΚΡΗΝΗ', 'γαύρος', 'σαρδέλα', 'καΐκι απέναντι']],
  }],
  // the middle of Καλαμαριά
  [SMYRNI, [[330, 5420], [480, 5270], [713, 5040], [1080, 4680], [1330, 4720], [1420, 5200], [1500, 5700], [1300, 6000], [950, 6000], [560, 5750]]],
  // Πανόραμα: villas on the hill
  [RIVIERA, [[6750, 4100], [7300, 3900], [8100, 4100], [8400, 4700], [8300, 5600], [7700, 6000], [7000, 5900], [6700, 5200]], { palms }],
];
