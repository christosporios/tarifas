// Heraklion, for the tools that make its map: what no map data says, and what this city has that others do not. See athens.mjs and thessaloniki.mjs.
// The first cut of Heraklion's map: nothing is modelled by hand yet, the land is as the Copernicus surface has it, and the hills are not drawn.
import * as G from '../geo.mjs';
import { shopPois } from './heraklion-shops.mjs';

const at = (x, z) => [G.toLat(z), G.toLon(x)];

/** How many floors a block of flats has, in quarters of a floor (0 to z), a letter for each square of 250 m. From the houses whose floors OpenStreetMap knows and
    the heights of the Copernicus surface model, by tools/planet/heights.py, which prints these letters. One letter per square, 48 by 48. */
const FLOORS = `
eeddddddccbbdhikjhggghkkjjigeeeeeeddddccccdddddd
eeddddddccbbcgijkihgghjkkjifddddddcddccccddddddd
eeddddddccbbbghjkihggggjiedcddddddcceeeeeedddddd
eedddddddcbbbfhjkheffegjjfdccdddddcceedeeefggddd
eddddddddcbbbddgjiffgfgkkhdcdddeedcceecdeeggggdd
edcdddcedbabbddekkhggfgkkkecfgeffdccddcdeegggfdd
edcdddcedbabbdddkljhgfggjmedfhiffecbacceddgfdddd
eecddddedbaabcddikhigfiijifgigfgedcbbcdedccddddc
gfcdddeeecabccddhhdgieeihfiiihefeeddcccecccdddcc
iedcddeffdbbccdefhefhggfeeiiijhedeedcddcccccddcc
idcdddefedbbccdeffggghhfdeehihiedeeedddccddeeccc
bbddddddedefhedcefgfhhhihfehigjedddeeddccdeeeddd
bbbddddddhhgigdefffggfhgigffhgedddegedfdcdffeddd
bbbdddddhheghhdefeefhgghjfefggecbcefeeffdefeddde
dcccddehgfddffdddddehjhhiffefedebdgffffgeefedddf
ddddddegeeddhiebcdddfikhgeeeeddeeefeefffeeffdddf
dddddddeeefefecabdddeeehgeeeddeeffgefheeeegffccc
dddcbbbeeffddccbbbbeeffggfeddddeefhfgfedeegffccc
dddbbbcbcedddddbbbbffffefeededdeeegggeeedfgffccc
dddcbbcbadeeeecbbccffffeeeddeddedeffgfffdfeffccc
eddccccbdddeeebbbccfffeeddddedeedeefgggefecccccg
fecceecbddddecbcccbcffeecdddddeedeeeehhggecccegg
ffdbhhgcccbbbbccdcaacdedcdeedeedddeeeeghhhgddeee
ffdciihcccbbbbcddbbbbddeeeeeeeddeeeeeeehhhhgeeee
ffdcidccccbbbbbbcccbbdddeeeeeedeeeegfeehhhhfeeee
ddddcccccccbcbbbbbbbbcddddeeeeeefffhhhffffffffef
edddccccccccccbbbbbbbdddddeeeeeefffhhhffffffffff
eddcccccbbcccccccccccdddddeeeeefffhhhhffffffffff
eedccccccccccccccccccddddeeeeeefffhhhfffffffffff
eddccccccccccccccccccddddeeeeefffffffffffffeefff
eddcccccccccaaabcccccddddeeeeffffffffffffffeeeff
ddffecccccccaaaaccccddddeeeefffffffffffffffeeeff
dfffffdddddcaaaaccccddddeeeefffffffffghffffeeegf
dffffffdddeebaaaccccddddeeeeffffffffkkkkfffeeggg
ccdefffdcddeebaacccdddddeeeefffffffhkkkkkfffgggg
bbbcccdcccdddedddddddddeeeefffijiffjkkkkkgfggggg
bbbbccdcccccddccdddddeeeeeeffjjjjjfhkkkkjiiggggg
cbbbbcjldccccccccddddeeeeefffjjjjjhfkkkjiiiigggf
dccccckklldccccccdddeeeeeeeefjjjjjheefhiiiiigffe
cccccckkkklccccccddeeeeeeeeeejjjjjfffegiiiiiffff
ccccfgkkkkkecccccdeeeeeeeeeeefjjihgfffjjjjiiffff
ccdiihgkkkkccccceeeeeeeeeeeeeefjihgfffjjjjjiffff
ccdhihgjjjdcccccdeeeeeeeeeeeghhjihgffffjjjjhffff
cccfhihddddcccccdeeeeeeeeeefhhhhihihfffjjjjfffff
dcceghddddlicccceeeeeeeeeeehhhhhjjjheghijiffffff
fccceddddlmlihhfeeeeeeeeeeeghhhiiiiefhhggfffffff
jccddddddmmmjhhheeeeeeeeeeeehhhiiieeefffefffffff
hhfddddddmmmkihfeeeeeeeeeeeehhhhieedccdeefffffff
`.trim().split('\n');
const story = (i, j) => parseInt(FLOORS[Math.min(Math.max(j, 0), FLOORS.length - 1)][Math.min(Math.max(i, 0), FLOORS[0].length - 1)], 36) / 4;
/** The four squares round a place, mixed. */
function levels(x, z) {
  const u = (x - G.X0) / G.CHUNK - 0.5, v = (z - G.Z0) / G.CHUNK - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  return (story(i, j) * (1 - a) + story(i + 1, j) * a) * (1 - b) + (story(i, j + 1) * (1 - a) + story(i + 1, j + 1) * a) * b;
}

export default {
  /** Heraklion has no modelled landmarks yet: every house is as OpenStreetMap draws it. */
  landmarks: [],
  /** Names that OpenStreetMap has wrong: filled in as they turn up. Only plain mis-spellings of one and the same street; nothing merged across different names. */
  spelt: {
    'Διαλiνομιχάλη': 'Διαλινομιχάλη', // a Latin i in the middle of the word (way 969871002), against three ways of the same street spelled in Greek
    'Πάροδος Μπακογιάννη Πάυλου 79': 'Πάροδος Μπακογιάννη Παύλου 79', // Πάυλου → Παύλου (way 1042597643); number 80 of the same parodos is already accented aright
    'Οδός Αγιου Νεκταριου': 'Οδός Αγίου Νεκταρίου', // no accents (way 100309417); the rest of the street and its addresses are accented
    'Οδός Βελισαριου': 'Οδός Βελισσαρίου', // one sigma and no accent (way 100309440), against Βελισσαρίου on the same street elsewhere
  },
  /** A corrected street name moves the trees and parked cars of its own street only (see tools/streets.mjs). */
  steady: true,
  unbuilt: /(?!)/,
  old: () => false,
  grand: () => false,
  low: () => false,
  /** How many floors the houses of a square have: see FLOORS above. */
  levels,
  land() {},
  mounds: [],
  peaks: [['Λιοντάρια', 35.3387, 25.1332], ['Λιμάνι', 35.3425, 25.1360], ['Κνωσός', 35.2981, 25.1631], ['Γιούχτας', 35.2530, 25.1430]],
  /** Places anybody in town knows: name on the map, what it is there, where to, in English, and where when the name is not enough.
      `about` (lat, lon) settles names that several OSM elements share, or that sit in another spot than the name alone would find: the City Hall (not the town hall of Nea Alikarnassos),
      the Central Market in Odos 1866 (not the weekly market plot in Pateles), the hospitals and the university. `entrance` (lat, lon) is where the cab stops instead of the middle of the grounds.
      The first block is the old town, the walls and the harbour. The second (26 Dec 2026) comes from a curated Heraklion place survey: every row carries `about` so it resolves
      even where only live OSM has the place; places already kept in src/cities/heraklion/doors.js (PLACES) are not repeated here. */
  famous: [
    // the old town, the walls, the harbour and the bus station
    ['Κρήνη Μοροζίνι', '', 'στα Λιοντάρια', 'the Morosini Fountain'],
    ['Αρχαιολογικό Μουσείο', 'museum', 'στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum'],
    ['Πλατεία Ελευθερίου Βενιζέλου', '', 'στην Πλατεία Ελευθερίου Βενιζέλου', 'Eleftheriou Venizelou Square'],
    ['Στάδιο Ελευθερίας', '', 'στο Στάδιο Ελευθερίας', 'Eleftherias Stadium'],
    ['Ανάκτορο της Κνωσού', '', 'στην Κνωσό', 'Knossos'],
    ['Βενιζέλειο Νοσοκομείο', 'hospital', 'στο Βενιζέλειο', 'Venizeleio Hospital', [35.306127, 25.15603]],
    ['Πανεπιστήμιο Κρήτης', 'university', 'στο Πανεπιστήμιο Κρήτης', 'the University of Crete', [35.307154, 25.082918]],
    ['Δημαρχείο', '', 'στο Δημαρχείο', 'the City Hall', [35.33981, 25.13428]],
    ['Λαϊκή Αγορά', '', 'στην Κεντρική Αγορά', 'the Central Market', [35.337621, 25.133267]],
    ['ΚΤΕΛ', '', 'στα ΚΤΕΛ', 'the KTEL bus station'],
    ['Πλατεία Κορνάρου', '', 'στην Πλατεία Κορνάρου', 'Kornarou Square'],
    ['Πλατεία Καλλεργών', '', 'στην Πλατεία Καλλεργών', 'Kallergon Square'],
    ['Πλατεία Αγίου Δημητρίου', '', 'στην Πλατεία Αγίου Δημητρίου', 'Agios Dimitrios Square'],
    ['Πλατεία Δασκαλογιάννη', '', 'στην Πλατεία Δασκαλογιάννη', 'Daskalogianni Square'],
    ['Πλατεία Κύπρου', '', 'στην Πλατεία Κύπρου', 'Cyprus Square'],
    ['Πλατεία Σινάνη', '', 'στην Πλατεία Σινάνη', 'Sinan Square'],
    ['Πλατεία Φεραίου Ρήγα', '', 'στην Πλατεία Ρήγα Φεραίου', 'Riga Feraiou Square'],
    ['Πλατεία Κουντουριώτη', '', 'στην Πλατεία Κουντουριώτη', 'Kountourioti Square'],
    ['Πλατεία Αναλήψεως', '', 'στην Πλατεία Αναλήψεως', 'Analipseos Square'],
    ['Ιερός Ναός του Αγίου Τίτου', '', 'στον Άγιο Τίτο', 'Agios Titos church'],
    ['Ενετικά Τείχη', '', 'στα Ενετικά Τείχη', 'the Venetian Walls'],
    ['Ενετικά νεώρια', '', 'στα Ενετικά Νεώρια', 'the Venetian Shipyards'],
    // harbour, old town and museums (curated 26 Dec 2026)
    ['Επιβατικός Σταθμός', '', 'στον Επιβατικό Σταθμό', 'the port passenger terminal', [35.342345, 25.14507]],
    ['Λότζια', '', 'στη Λότζια', 'the Venetian Loggia', [35.339825, 25.134177]],
    ['Κρήνη Μπέμπο', '', 'στην Κρήνη Μπέμπο', 'the Bembo Fountain', [35.336497, 25.133479]],
    ['Τάφος Νίκου Καζαντζάκη', '', 'στον Τάφο του Καζαντζάκη', 'the grave of Nikos Kazantzakis', [35.332685, 25.130755]],
    ['Βασιλική Αγίου Μάρκου', '', 'στη Βασιλική του Αγίου Μάρκου', 'the Basilica of Saint Mark', [35.339192, 25.133714]],
    ['Κηποθέατρο Νίκου Καζαντζάκη', '', 'στο Κηποθέατρο Νίκου Καζαντζάκη', 'the Nikos Kazantzakis open-air theatre', [35.332753, 25.13384]],
    // squares
    ['Πλατεία Ελευθερίας', '', 'στην Πλατεία Ελευθερίας', 'Eleftherias Square', [35.337462, 25.13629]],
    ['Πλατεία Ανδρέα Καλοκαιρινού', '', 'στην Πλατεία Καλοκαιρινού', 'Kalokairinou Square', [35.341892, 25.131215]],
    ['πλατεία Αγ.Νικολάου (κεντρική)', '', 'στην Πλατεία Αγίου Νικολάου, στη Νέα Αλικαρνασσό', 'Agios Nikolaos Square, Nea Alikarnassos', [35.340736, 25.158257]],
    // churches
    ['Ναός Αγίου Πέτρου των Δομηνικανών', '', 'στον Άγιο Πέτρο', 'Agios Petros church (Dominican monastery)', [35.342442, 25.131788]],
    ['Αγία Σοφία', '', 'στην Αγία Σοφία', 'Agia Sofia church', [35.327217, 25.1331]],
    ['Παναγίτσα', '', 'στην Παναγίτσα', 'Panagitsa church', [35.325001, 25.13037]],
    ['Άγιος Ματθαίος Σιναϊτών', '', 'στον Άγιο Ματθαίο', 'Agios Matthaios church', [35.335542, 25.129746]],
    ['Άγιος Ελευθέριος', '', 'στον Άγιο Ελευθέριο', 'Agios Eleftherios church', [35.331593, 25.12139]],
    ['Αγία Βαρβάρα', '', 'στην Αγία Βαρβάρα', 'Agia Varvara church', [35.337557, 25.116402]],
    ['Άγιος Παντελεήμονας', '', 'στον Άγιο Παντελεήμονα', 'Agios Panteleimonas church', [35.335236, 25.128397]],
    ['Άγιος Δημήτριος', '', 'στον Άγιο Δημήτριο', 'Agios Dimitrios church', [35.341832, 25.133884]],
    ['Αρμένικη Εκκλησία', '', 'στην Αρμένικη Εκκλησία', 'the Armenian church', [35.338257, 25.127933]],
    ['Καθολική εκκλησία Αγίου Ιωάννου του Βαπτιστού', '', 'στην Καθολική Εκκλησία', 'the Catholic church', [35.341718, 25.134599]],
    ['Εκκλησία Αγίου Ιωάννη Χωστού', '', 'στον Άγιο Ιωάννη Χωστό', 'Agios Ioannis Chostos church', [35.320646, 25.114168]],
    ['Άγιος Στυλιανός', '', 'στον Άγιο Στυλιανό', 'Agios Stylianos church', [35.330018, 25.115967]],
    ['Άγιος Νικόλαος', '', 'στον Άγιο Νικόλαο, στη Νέα Αλικαρνασσό', 'Agios Nikolaos church, Nea Alikarnassos', [35.340786, 25.15835]],
    ['Άγιος Ιωάννης Καρτερού', '', 'στον Άγιο Γιάννη, στον Καρτερό', 'Agios Ioannis Karteros church', [35.33318, 25.19019]],
    // health, research and learning
    ['7η ΥΠΕ Κρήτης - Μονάδα Υγείας Ηρακλείου', '', 'στο Κέντρο Υγείας', 'the Heraklion Health Centre', [35.318298, 25.098386]],
    ['Ίδρυμα Τεχνολογίας και Έρευνας', '', 'στο FORTH', 'FORTH', [35.304736, 25.072432], [35.305687, 25.075387]],
    ['Επιστημονικό και Τεχνολογικό Πάρκο της Κρήτης', '', 'στο Επιστημονικό και Τεχνολογικό Πάρκο', 'the Science and Technology Park of Crete', [35.304517, 25.074069]],
    // courts, offices and services
    ['Κεντρικό Λιμεναρχείο Ηρακλείου', '', 'στο Λιμεναρχείο', 'the Port Authority', [35.343155, 25.137756]],
    ['Δημαρχείο', '', 'στο Δημαρχείο της Νέας Αλικαρνασσού', 'Nea Alikarnassos Town Hall', [35.342377, 25.156426]],
    ['Δικαστήρια Ηρακλείου', '', 'στα Δικαστήρια', 'the Courthouse', [35.338066, 25.134657]],
    ['Περιφέρεια Κρήτης', '', 'στην Περιφέρεια Κρήτης', 'the Region of Crete', [35.337871, 25.135492]],
    ['ΔΟΥ Ηρακλείου', '', 'στη ΔΟΥ Ηρακλείου', 'the Heraklion tax office', [35.308906, 25.151713]],
    ['ΚΕΠ ΗΡΑΚΛΕΙΟΥ', '', 'στο ΚΕΠ, στην Ανδρογέω', 'the KEP Citizen Service Centre on Androgeo Street', [35.339419, 25.133944]],
    ['Αστυνομική Διεύθυνση Ηρακλείου', '', 'στην Αστυνομική Διεύθυνση', 'the Heraklion Police Headquarters', [35.331332, 25.167082]],
    ['ΠΕΡΙΦΕΡΕΙΑΚΗ ΠΥΡΟΣΒΕΣΤΙΚΗ ΔΙΟΙΚΗΣΗ ΚΡΗΤΗΣ', '', 'στην Πυροσβεστική', 'the Fire Service', [35.333161, 25.13534]],
    ['Βικελαία Δημοτική Βιβλιοθήκη', '', 'στη Βικελαία Βιβλιοθήκη', 'the Vikelaia Municipal Library', [35.338833, 25.133382]],
    // sport, parks, shopping and the seafront
    ['Παγκρήτιο Στάδιο', '', 'στο Παγκρήτιο Στάδιο', 'Pankritio Stadium', [35.336481, 25.104151]],
    ['Γήπεδο Ηροδότου', '', 'στο Γήπεδο Ηροδότου', 'Irodotou Stadium', [35.342123, 25.162212]],
    ['Κλειστό Γυμναστήριο Λίντο', '', 'στο Κλειστό του Λίντο', 'the Lido Indoor Hall', [35.335578, 25.104359]],
    ['Μεγάλο Κλειστό Ηρακλείου', '', 'στο Μεγάλο Κλειστό', 'the Heraklion Indoor Sports Arena', [35.326579, 25.170937]],
    ['Δημοτικό Κολυμβητήριο', '', 'στο Δημοτικό Κολυμβητήριο', 'the municipal swimming pool', [35.335072, 25.103874]],
    ['Πάρκο Μάνου Χατζηδάκι', '', 'στο Πάρκο Μάνου Χατζηδάκι', 'Manos Hatzidakis Park', [35.333549, 25.134039]],
    ['Parko Katsampa', '', 'στο Πάρκο του Κατσαμπά', 'Katsampas Park', [35.336928, 25.154616]],
    ['Τάλος Πλάζα', '', 'στο Talos Plaza', 'Talos Plaza', [35.340378, 25.119631]],
    ['Bravo Waterpark', '', 'στο Bravo Water Park', 'Bravo Water Park', [35.333866, 25.079322]],
    // streets, the port bus station and the neighbourhoods round the centre
    ['ΚΕΝΤΡΙΚΌΣ ΣΤΑΘΜΌΣ', '', 'στα ΚΤΕΛ, στον Σταθμό Λιμένος', 'the KTEL port bus station', [35.339246, 25.141244]],
    ['Δαιδάλου', '', 'στη Δαιδάλου', 'Daidalou street', [35.338665, 25.134669]],
    ['Χάνδακος', '', 'στη Χάνδακα', 'Chandakos street', [35.340905, 25.130455]],
    ['Έβανς', '', 'στην Έβανς', 'Evans street', [35.337324, 25.133888]],
    ['25ης Αυγούστου', '', 'στην 25ης Αυγούστου', '25is Avgoustou street', [35.340574, 25.134116]],
    ['Κατσαμπάς', '', 'στον Κατσαμπά', 'Katsampas', [35.33507, 25.150926]],
    ['Ατσαλένιο', '', 'στο Ατσαλένιο', 'Atsalenio', [35.323113, 25.136746]],
    ['Δειλινά', '', 'στα Δειλινά', 'Deilina', [35.333094, 25.114632]],
    ['Γιόφυρο', '', 'στο Γιόφυρο', 'Giofyros', [35.32904, 25.10681]],
    ['Ανάληψη', '', 'στην Ανάληψη', 'Analipsi', [35.335961, 25.138794]],
    ['Τρία Πεύκα', '', 'στα Τρία Πεύκα', 'Tria Pefka', [35.330013, 25.136518]],
    ['Εσταυρωμένος', '', 'στον Εσταυρωμένο', 'Estavromenos', [35.3163, 25.1026]],
    ['Λίντο', '', 'στο Λίντο', 'Lido', [35.335578, 25.104359]],
    ['Καλλιθέα', '', 'στην Καλλιθέα', 'Kallithea', [35.312213, 25.174124]],
  ],
  /** Streets known for their tall trees. */
  tall: /^(Λεωφόρος |25ης Αυγούστου|Καλοκαιρινού|Δικαιοσύνης|Εθνικής Αντιστάσεως|Μαχών|Λεωφόρος Δημοκρατίας|Λεωφόρος Κνωσού|Λεωφόρος Ικάρου|Λεωφόρος Ανδρέα Παπανδρέου|Ελευθερίας|Χανιώπορτα|Βασιλειάδων|Κολοκοτρώνη|Μάχης Κρήτης|Ιωνίας|Παπαναστασίου|Σταδίου|Πλαστήρα|Γεωργίου Παπανδρέου|Παρασκευοπούλου|Γιαμπουδάκη|Κονδυλάκη|Επιμενίδου|Μίνωος|Ιδομενέως|Θεμιστοκλέους)$/,
  /** In groves more cypress and plane trees than in the streets (the parks of the town, the slopes), fewer palms (those stand on the quays) and fewer bitter oranges. See chunk-worker.mjs. */
  trees: { avenue: [0.62, 0.99], main: [0.3, 0.85], small: [0.1, 0.7], single: [0.4, 0.9], grove: [0.33, 0.43, 0.48, 0.72, 0.77] },
  /** Rows of trees that OpenStreetMap has drawn as a line are planted too. */
  rows: true,
  /** The surface model is rough on Heraklion's hills (tools/gentle.mjs, calm): the ground near the streets is laid toward a land-only Gaussian of the heights (sigma, in cells of 25 m: 200 m), fading out 100 m from the streets, never at the water and only in part within 80 m of it, and by no more than 8 m at a point. */
  calm: { sigma: 8, reach: 100, fade: 80, cap: 8 },
  /** Houses give way where a street is too narrow for a cab to get through (tools/passable.mjs). */
  passable: true,
  poles: (x, z) => (z > 2500 || Math.hypot(x - 100, z - 400) > 1800 ? 0.5 : 0.15),
  divided: [],
  openAir: [],
  buses: 'ΟΑΣ',
  psv: false,
  metro: { lines: {}, line: [], latin: {}, short: {}, old: new Set(), house: new Set(), posts: [], open: {}, doors: {} },
  /** What the blue boards point to (Greek, Latin, longitude, latitude, how it may be written in OpenStreetMap destination tags), and the avenues that carry boards: tools/signs.mjs, tools/avenues.mjs.
      Real places round Heraklion: the centre and port, the airport, Knossos and Archanes, Nea Alikarnassos, Karteros, Chersonissos, Malia, Agios Nikolaos, Rethymno and Chania, Gazi, Ammoudara, the university and PAGNI, Moires/Tympaki and Agia Varvara.
      Some destination tags have Latin look-alike letters or no accents (Aεροδρομιο, Ρεθυμνο, Μοιρες), so the patterns for those are deliberately loose. */
  signs: {
    places: {
      centre: ['Κέντρο', 'Centre', 25.133, 35.339, /^(Ηρ[άα]κλειο|Κ[έε]ντρο|Ιστορικ[όο] Κ[έε]ντρο)$/i],
      port: ['Λιμάνι', 'Port', 25.14507, 35.342345, /Λιμ[ήη]ν|Λιμ[άα]νι/i],
      airport: ['Αεροδρόμιο', 'Airport', 25.185026, 35.335058, /εροδρ[όο]μιο/i],
      knossos: ['Κνωσός', 'Knossos', 25.1632, 35.2979, /^Κν[ωο]σ+[όο]ς?$/i],
      archanes: ['Αρχάνες', 'Archanes', 25.1667, 35.2333, /^(Αρχ[άα]νες|Πατσ[ίι]δες)$/i],
      nea: ['Νέα Αλικαρνασσός', 'Nea Alikarnassos', 25.157, 35.3386, /Ν[έε]α Αλικαρνασσ[όο]ς/i],
      karteros: ['Καρτερός', 'Karteros', 25.1655, 35.3331, /^Καρτερ[όο]ς$/i],
      chersonissos: ['Χερσόνησος', 'Chersonissos', 25.404, 35.311, /^Χερσ[όο]νησος/i],
      malia: ['Μάλια', 'Malia', 25.4629, 35.2837, /^Μ[άα]λια$/i],
      agios: ['Άγιος Νικόλαος', 'Agios Nikolaos', 25.716, 35.189, /γιος Νικ[όο]λαος/i],
      rethymno: ['Ρέθυμνο', 'Rethymno', 24.474, 35.366, /Ρ[έε]θυμνο/i],
      chania: ['Χανιά', 'Chania', 24.018, 35.514, /^Χανι[άα]/i],
      gazi: ['Γάζι', 'Gazi', 25.0778, 35.328, /^Γκ?[άα]ζι/i],
      ammoudara: ['Αμμουδάρα', 'Ammoudara', 25.077, 35.335, /Αμ[οο]υδ[άα]ρα/i],
      university: ['Πανεπιστήμιο - ΠΑΓΝΗ', 'University - PAGNI', 25.0846, 35.3032, /^(Πανεπιστ[ήη]μιο|ΠΑΓΝΗ)/i],
      moires: ['Μοίρες - Τυμπάκι', 'Moires - Tympaki', 24.873, 35.052, /^(Μο[ίι]ρες|Τυμπ[άα]κι)/i],
      agiaVarvara: ['Αγία Βαρβάρα', 'Agia Varvara', 25.017, 35.1325, /^Αγ[ίι]α Βαρβ[άα]ρα/i],
    },
    // The avenues with boards, and the places shown on them; a place is only shown when it lies ahead of the driver (tools/signs.mjs ahead()), so a list may name places for both directions.
    avenues: [
      [/^Βόρειος Οδικός Άξονας Κρήτης$/, 'rethymno chania malia agios'],
      [/^Νέας Αλικαρνασσού - Χερσονήσου$/, 'malia agios airport centre'],
      [/^Κνωσσού - Πεζών$/, 'archanes knossos centre'],
      [/^Κνωσσού$/, 'knossos centre'],
      [/^Διακλάδωση Αρχανών$/, 'archanes centre'],
      [/^Ηράκλειο - Φαιστός$/, 'moires centre'],
      [/^Ηρακλείου - Αγίας Βαρβάρας$/, 'agiaVarvara moires centre'],
      [/^Ηρακλείου - Μάρθας$/, 'knossos centre'],
      [/^62 Μαρτ[ύυ]ρων$/, 'gazi ammoudara rethymno centre'],
      [/^Ελευθερίου Βενιζέλου$/, 'rethymno chania centre gazi ammoudara'],
      [/^Ανδρέα Παπανδρέου$/, 'ammoudara rethymno centre gazi'],
      [/^Σπύρου Μουστακλή$/, 'ammoudara rethymno gazi centre'],
      [/^Ικάρου$/, 'airport nea karteros centre'],
      [/^Σοφοκλή Βενιζέλου$/, 'centre port university gazi'],
      [/^Εθνικής Αντιστάσεως$/, 'knossos university centre'],
      [/^Στέλιου Καζαντζίδη$/, 'knossos centre'],
      [/^Δημοκρατίας$/, 'knossos university centre'],
      [/^Νικολάου Πλαστήρα$/, 'knossos university centre'],
      [/^Αλεξάνδρου Παπαναστασίου$/, 'knossos university centre'],
      [/^Σμπώκου Βασ\.$/, 'knossos gazi university centre'],
      [/^Παναγιωτάκη$/, 'university centre'],
      [/^Μίνωος$/, 'university centre'],
      [/^Αρχιεπισκόπου Μακαρίου$/, 'university centre'],
      [/^Νεάρχου$/, 'centre port'],
    ],
  },
  shopPois,
  courts: [],
  /** Paved squares the map does not outline: x, z, half-width, half-depth (metres). tools/build-map.mjs draws them as plazas. */
  squares: [
    [10, -12, 23, 21],       // Lions / Morosini fountain
    [46, 286, 22, 18],       // Kornarou
    [305, 140, 46, 58],      // Eleftherias
    [91, -295, 16, 15],      // Agios Dimitrios
    [-224, 229, 15, 13],     // Riga Feraiou
    [182, 653, 20, 16],      // Cyprus
    [-343, -210, 14, 12],    // Nearchou
    [135, -428, 12, 10],     // 18 Anglon (Koules)
    [-194, 141, 14, 12],     // Agia Ekaterini
    [-120, 284, 14, 12],     // Arkadiou
  ],
  fast: (t) => /^(motorway|trunk)/.test(t.highway || '') && /^motorway/.test(t.highway || ''),
  wild: { suburbs: -Infinity, lawn: () => false, port: [] },
  /** Berths of the Venetian harbour: the yachts lie along the north-east mole near the harbour mouth (x, z, radius, share of the quay that takes them); the commercial port has no small boats and is left as it is. */
  boats: { rich: [[335, -575, 110, 0.78]], port: [0, 0, 0] },
  round: true,
};
