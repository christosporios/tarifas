// How Athens looks, apart from its map: for the page alone. Shared code knows it as LOOK from '#look'. What has to be built by hand is in dress.js.
import life from './life.js';
import march from './march.js';
import metro from './metro.js';

export default {
  /** How the slope turns the driver's view where a shift begins (`start` in roads.js), up and to the left, in radians: with it the post of the road signs is drawn into the picture of the street that is there first, see app/(game)/still.tsx. */
  lean: [-0.0521, 0.0231],
  /** What stands and who is about in its streets (src/street). */
  life,
  /** The signs and entrances of its metro (src/world/metro.js). */
  metro,
  /** Its railway is no short cut: the ballast slows a cab down and shakes it (src/cab/drive.js). */
  ballast: true,
  /** What is written on heavy vehicles (src/actors/heavy.js): lines of the city, and firms that do not exist; the last board is that of the refuse lorries. At most 32 in all. */
  heavy: {
    buses: ['040 ΠΕΙΡΑΙΑΣ - ΣΥΝΤΑΓΜΑ', '550 ΚΗΦΙΣΙΑ - Π. ΦΑΛΗΡΟ', '608 ΓΑΛΑΤΣΙ - ΑΚΑΔΗΜΙΑ', '230 ΑΚΡΟΠΟΛΗ - ΖΩΓΡΑΦΟΥ', '224 ΚΑΙΣΑΡΙΑΝΗ - ΕΛ. ΒΕΝΙΖΕΛΟΥ', '054 ΠΕΡΙΣΤΕΡΙ - ΑΚΑΔΗΜΙΑ', 'Α7 ΣΤΟΥΡΝΑΡΗ - ΚΗΦΙΣΙΑ', '022 Ν. ΚΥΨΕΛΗ - ΜΑΡΑΣΛΕΙΟΣ', '732 ΑΓ. ΦΑΝΟΥΡΙΟΣ - ΑΚΑΔΗΜΙΑ', 'Χ14 ΣΥΝΤΑΓΜΑ - ΚΗΦΙΣΙΑ', '035 ΑΝΩ ΚΥΨΕΛΗ - ΠΕΤΡΑΛΩΝΑ', '140 ΠΟΛΥΓΩΝΟ - ΓΛΥΦΑΔΑ'],
    trolleys: ['2 ΚΥΨΕΛΗ - ΠΑΓΚΡΑΤΙ', '3 ΠΑΤΗΣΙΑ - Ν. ΨΥΧΙΚΟ', '5 ΛΑΜΠΡΙΝΗ - ΤΖΙΤΖΙΦΙΕΣ', '8 ΠΛ. ΚΑΝΙΓΓΟΣ - ΑΚΑΔΗΜΙΑ', '11 Ν. ΠΑΓΚΡΑΤΙ - ΠΑΤΗΣΙΑ', '14 ΠΑΤΗΣΙΑ - ΚΗΦΙΣΙΑΣ', '15 ΠΕΤΡΑΛΩΝΑ - ΔΙΚΑΣΤΗΡΙΑ', '21 ΟΜΟΝΟΙΑ - ΝΙΚΑΙΑ'],
    coaches: ['ΤΟΥΡΙΣΤΙΚΟ', 'ΕΚΔΡΟΜΗ', 'ΔΕΛΦΟΙ - ΜΕΤΕΩΡΑ', 'ΣΟΥΝΙΟ'],
    boards: ['ΜΕΤΑΚΟΜΙΣΕΙΣ Ο ΗΡΑΚΛΗΣ', 'ΠΑΓΟΣ - ΑΝΑΨΥΚΤΙΚΑ', 'ΟΠΩΡΟΚΗΠΕΥΤΙΚΑ ΓΕΩΡΓΟΥΛΗΣ', 'ΓΑΛΑΚΤΟΚΟΜΙΚΑ ΠΑΡΝΗΘΑ', 'ΧΑΡΤΙΚΑ ΧΟΝΔΡΙΚΗ', 'ΕΠΙΠΛΑ ΣΤΗΝ ΠΟΡΤΑ ΣΑΣ', 'ΑΡΤΟΠΟΙΙΑ Η ΣΤΑΧΤΗ', 'ΚΑΘΑΡΙΟΤΗΤΑ'],
  },
  /** What climbs up old houses (src/world/quarter-pictures.js): bougainvillea, or where winters are colder ivy and vine. */
  climber: 'bougainvillea',
  /** What a march carries (src/street/march.js). */
  march,
  /** What moves on the water: the ferries between Πέραμα and Σαλαμίνα. */
  afloat: () => import('./ferries.js'),
  /** What the banners at the back of a march and the prices on a market stall (src/street/paper.js) say another way here. */
  says: {},
  /** Who gave the driver the card on the dashboard. */
  town: 'ΔΗΜΟΣ ΑΘΗΝΑΙΩΝ',
  /** The hills round it (src/world/hills.js), made by tools/hills.mjs and tools/fetch-hills.py: their form, what grows there, and how the slopes lean. */
  hills: {
    shape: new URL('./hills/shape.bin', import.meta.url),
    colour: new URL('./hills/colour.avif', import.meta.url), relief: new URL('./hills/relief.avif', import.meta.url),
    colour512: new URL('./hills/colour-512.avif', import.meta.url), relief512: new URL('./hills/relief-512.avif', import.meta.url),
    /** Where that is sea after all: the strait of Σαλαμίνα between Πέραμα and the island, whose shores are finer than the net of the hills. Its east side is the coast of OpenStreetMap. Corners in metres. */
    wet: [[-16400, -480], [-16064, -477], [-15959, -121], [-15880, 18], [-15884, 169], [-15879, 284], [-15810, 356], [-15768, 423], [-15816, 541], [-15835, 620], [-15898, 796], [-15803, 984], [-15704, 1088], [-15706, 1154], [-15752, 1181], [-15400, 1230], [-15400, 2250], [-16060, 2300], [-16400, 2050], [-17600, 1880], [-17750, 1600], [-17000, 1640], [-16400, 1560]],
  },
  /** What is written on walls: six with a can, and two with a roller, for high up. Capital letters without accents. */
  slogans: ['ΜΕΤΡΟ ΟΧΙ ΤΑΞΙ ΝΑΙ', 'ΤΟ ΝΟΙΚΙ ΜΑΣ ΤΡΩΕΙ', 'ΚΑΤΩ Η ΔΕΥΤΕΡΑ', 'ΕΔΩ ΗΤΑΝ ΕΝΑ ΣΙΝΕΜΑ', 'ΦΕΡΤΕ ΠΙΣΩ ΤΑ ΔΕΝΤΡΑ', 'ΖΗΤΩ Ο ΥΠΝΟΣ', 'ΔΕΝ ΠΩΛΕΙΤΑΙ', 'ΕΙΜΑΣΤΕ ΟΛΟΙ ΕΔΩ'],
  /** Churches whose bells count the hours: near enough to hear one from anywhere in the centre. x, z in metres. */
  bells: [[-330, -110], [-190, 40], [560, -420], [-900, -330], [-60, -1050], [820, 1180], [1000, -500], [-450, -1900]],
};
