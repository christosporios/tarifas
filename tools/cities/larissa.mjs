// Larissa, for the tools that make its map: what no map data says, and what this city has that others do not. What each of these is: athens.mjs.
import * as G from '../geo.mjs';
import { SURVEY, YARD } from './larissa-hill.mjs';
import { LANDMARKS } from './larissa-landmarks.mjs';
import { SPELT, latin } from './larissa-names.mjs';
import { THEATRE } from '../../src/cities/larissa/digs-plan.js';
import { SQUARES, STREETS } from '../../src/cities/larissa/squares-plan.js';

const inside = (ring) => (x, z) => G.pointInRing(x, z, ring);
/** Blocks of flats from wall to wall: between the river, the railway and Ηρώων Πολυτεχνείου. */
const centre = inside([[-740, 20], [-400, -260], [-250, -340], [200, -520], [620, -560], [900, -200], [1000, 250], [950, 480], [300, 750], [-250, 700], [-760, 560]]);
/** Low streets that are older than the flats: the refugees' and railwaymen's quarters. Houses of one or two floors, many with a yard. */
const low = inside([[600, 1050], [1400, 700], [1700, 900], [1500, 1500], [900, 1700]]);
/** What lies on and round the hill of the Φρούριο. */
const hill = inside([[-330, -330], [-230, -430], [20, -430], [60, -270], [-60, -170], [-240, -180]]);
/** Sheds along the railway and on the roads out of town. */
const SHEDS = [[[1650, -2600], [2050, -2600], [3300, -4400], [2500, -4400], [1700, -2900]], [[1500, 2950], [2100, 2950], [2400, 4100], [2000, 4900], [1500, 4300]], [[-900, 2750], [-500, 2600], [-1900, 4900], [-2600, 4900]]].map(inside);

/** How many floors a block of flats has, in quarters of a floor (0 to z), a letter for each square of 250 m, by tools/planet/heights.py. See thessaloniki.mjs. */
const FLOORS = `
fffedeeeedddaaaeeeeeeeeeeeiiii
ffbbbbdfeeaaaaaafeeeeeeeeegjjj
febbbbeffeaaaaaafeeeeeeeeeehkk
fcbbbbffeeeaaaaaffeffeeeeeeeee
febbbbffeeffaabbffffeecbbceeee
ffbbaadeefffbbbbffdcbcaaaaceee
fffaaabdffffbbbbdfcbbbaaaabeee
fffcaaghhgffgebbbdbbbbaaaabeee
ffffefhiigffgebbbbbbbabdccceee
fffffghiigghgdbbbccbbacdccccee
fffffdaadghhggfeeebbeecbcdddde
fffggaaaafghhghihhcbcffdcdddde
ffgggaaaaagfhijjjiicdgfdccddde
effghfaaaaihijjjjijffgecccddee
eefgghfacgijjigiikkngfddedddde
eeefghiihhhjjigffhkprieefddddd
eeeefgddiiijiklijgjqpihfefeddd
eefcccddfkjjlqqmnmpmkhhffffdde
dffdccddekjmqqooqrrmjhffffeefc
cfffceedfhjmnonmnrpoihdceeeffc
cffgffedhhgkoroinpligfccbdefec
defeegffgggeiolfoomifeccbdeeed
eddbaefffffdehhgmnjgeddcbddddd
dddbaaeeeedcbfgfeeddddddddcccc
cddcaahhghgfdefeedeffeeeeccccb
cddcbdfffhgfgffcbcfhjibbdeedee
cdbbbbcddddefefebbghidbbbfeeee
cbbbbceeecdeeccccddeecbbbeeeee
ccbbcefeecdeeccccddddcbbceeeee
ccdeeeffcccebbbceddeeeffceeeee
cdddeeedcccdbbbceeddefgcdffedd
cddddddbbceedbbeeedcdedcdfffdd
dddddccbbffecaaaedccbdccefffdd
ddhiiiibeffeaaaabbcccdddeffedd
ddiiiiiifffeaaaabbccddddddeddd
ddhiiiiieffeaaaabbcdeeedcddddd
ddfiiiigededddddcbcdeeedddddcc
dddehhfeddddddddddddeedccdddcc`.trim().split('\n');
const story = (i, j) => parseInt(FLOORS[Math.min(Math.max(j, 0), FLOORS.length - 1)][Math.min(Math.max(i, 0), FLOORS[0].length - 1)], 36) / 4;
/** The four squares round a place, mixed. */
function levels(x, z) {
  const u = (x - G.X0) / G.CHUNK - 0.5, v = (z - G.Z0) / G.CHUNK - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const n = (story(i, j) * (1 - a) + story(i + 1, j) * a) * (1 - b) + (story(i, j + 1) * (1 - a) + story(i + 1, j + 1) * a) * b;
  return low(x, z) ? Math.min(n, 2.2) : centre(x, z) ? n : Math.min(n, 3.4); // out there the satellite takes trees and sheds for floors
}

/** Metres in the world as the latitude and longitude that `famous` takes. */
const at = (x, z) => [G.toLat(z), G.toLon(x)];

export default {
  spelt: SPELT, latin,
  unbuilt: /(?!)/, // all of them are in larissa-landmarks.mjs, and need their walls
  landmarks: LANDMARKS,
  old: (cx, cz) => hill(cx, cz),
  grand: () => false,
  low: () => false,
  shed: (cx, cz) => SHEDS.some((s) => s(cx, cz)),
  levels,
  land() {},
  mounds: [],
  tended: (x, z) => Math.hypot(x, z) < 75 || (x > 84 && x < 216 && z > 136 && z < 206) || (x > 204 && x < 264 && z > -122 && z < -66) || (x > 113 && x < 175 && z > -529 && z < -488),
  /** Streets without cars whose houses have shops all the same (tools/strolled.mjs), and the sides of the squares. */
  strolled: [...STREETS, ...['CENTRAL', 'POST', 'BLANAS'].map((k) => SQUARES[k].own).map((r) => [...r, r[0], r[1]])],
  peaks: [['Φρούριο', ...at(-140, -310)], ['Πλατεία', ...at(0, 0)], ['Μεζούρλο', ...at(-2000, 2500)], ['Αλκαζάρ', ...at(-395, -1135)], ['Γιάννουλη', ...at(-1780, -3060)]],
  /** Olympus, Όσσα and Πήλιο stand far away, and everybody knows the first one's outline: tools/hills.mjs. */
  ridges: 0.0025,
  /** What passengers ask for: `places` in src/cities/larissa/talk.js, by which tools and city server know them. */
  famous: [
    ['Κεντρική Πλατεία', '', 'στην Κεντρική Πλατεία', 'Central Square', at(8, 25)],
    ['Πλατεία Ταχυδρομείου', '', 'στην Ταχυδρομείου', 'Tachydromeiou Square', at(167, 172)],
    ["Α' Αρχαίο Θέατρο Λάρισας", '', 'στο Αρχαίο Θέατρο', 'the Ancient Theatre', at(-105, -211)],
    ['Μνημείο Νίκης', '', 'στο Φρούριο', 'the Fortress hill', at(-140, -300)],
    ['Μπεζεστένι Λάρισας', '', 'στο Μπεζεστένι', 'the Bezesten', at(-60, -332)],
    ['Ιερός Μητροπολιτικός Ναός Αγίου Αχιλλίου', '', 'στον Άγιο Αχίλλιο', 'Agios Achillios cathedral', at(-254, -317)],
    ['Πιάτσα ταξί Αλκαζάρ', '', 'στο Αλκαζάρ', 'the Alkazar', at(-441, -391)],
    ['Μύλος του Παππά', '', 'στον Μύλο του Παππά', 'Pappas Mill', at(141, -537)],
    ['Λάρισα', 'station', 'στον Σταθμό, στα τρένα', 'the railway station', at(552, 1010)],
    ['Υπεραστικό ΚΤΕΛ Λάρισας', '', 'στα ΚΤΕΛ', 'the bus station', at(212, -550)],
    ['ΚΤΕΛ - Σταθμός Υπεραστικών Λεωφορείω Καρδίτσας-Τρικάλων', '', 'στα ΚΤΕΛ για Τρίκαλα', 'the Trikala bus station', at(-358, 745)],
    ['Μνημείο Ιπποκράτη', '', 'στο μνημείο του Ιπποκράτη', 'the Hippocrates monument', at(-537, -854)],
    ['Πλατεία Μπλάνα', '', 'στην πλατεία Μπλάνα', 'Blana Square', at(232, -89)],
    ['Μνημείο Ρήγα Φεραίου', '', 'στη Νομαρχία, στην πλατεία', 'Riga Feraiou Square', at(-134, 330)],
    ['Τρίγωνη Πλατεία', '', 'στην Τρίγωνη Πλατεία', 'Trigoni Square', at(70, 414)],
    ['Πλατεία Έξι Δρόμων', '', 'στους Έξι Δρόμους', 'Six Roads Square', at(-520, 80)],
    ['Λαϊκή Αγορά Τετάρτης', '', 'στη λαϊκή της Τετάρτης', 'the Wednesday market', at(-697, 20)],
    ['Λαϊκή αγορά Σαββάτου', '', 'στη λαϊκή του Σαββάτου', 'the Saturday market', at(-1618, 1393)],
    ['Λαϊκή αγορά Νεάπολης', '', 'στη σκεπαστή αγορά, στη Νεάπολη', 'the covered market', at(-1281, 2200)],
    ['Πλατεία Εθνικής Αντιστάσεως', '', 'στην πλατεία Εθνικής Αντιστάσεως', 'Ethnikis Antistaseos Square', at(556, 107)],
    ['Πλατεία Μπουκουβάλα', '', 'στην πλατεία Μπουκουβάλα', 'Boukouvala Square', at(445, 842)],
    ["Β' Αρχαίο Θέατρο Λάρισας", '', 'στο Δεύτερο Αρχαίο Θέατρο', 'the Second Ancient Theatre', at(-385, -207)],
    ['Γενί Τζαμί', '', 'στο Γενί Τζαμί', 'the Yeni Mosque', at(295, -117)],
    ['Διαχρονικό Μουσείο Λάρισας', '', 'στο Διαχρονικό Μουσείο', 'the Diachronic Museum', at(-1986, 2222)],
    ['Δημοτική Πινακοθήκη Λάρισας – Μουσείο Γ. Ι. Κατσίγρα', '', 'στην Πινακοθήκη', 'the Art Gallery', at(-1460, 1776)],
    ['Λαογραφικό Ιστορικό Μουσείο Λάρισας', '', 'στο Λαογραφικό Μουσείο', 'the Folklore Museum', at(730, 1221)],
    ['Μουσείο Εθνικής Αντίστασης', '', 'στο Μουσείο Εθνικής Αντίστασης', 'the Museum of the Resistance', at(632, 659)],
    ['Μουσείο Σιτηρών και Αλεύρων', '', 'στο Μουσείο Σιτηρών και Αλεύρων', 'the Museum of Grain and Flour', at(150, -575)],
    ['Κηποθέατρο Αλκαζάρ', '', 'στο Κηποθέατρο', 'the Garden Theatre', at(-405, -502)],
    ['Δημοτικό Ωδείο Λάρισας', '', 'στο Δημοτικό Ωδείο', 'the Municipal Conservatory', at(206, -170)],
    ['Δημόσια Κεντρική Βιβλιοθήκη Κωνσταντίνος Κούμας', '', 'στη Δημόσια Βιβλιοθήκη', 'the Public Library', at(362, 50)],
    ['Δημοτική Βιβλιοθήκη Λάρισας', '', 'στη Δημοτική Βιβλιοθήκη', 'the Municipal Library', at(106, 494)],
    ['Πύργος Χαροκόπου', '', 'στον Πύργο του Χαροκόπου', 'the Harokopos Tower', at(-1310, -2564)],
    ['Γενικό Νοσοκομείο Λάρισας', '', 'στο Γενικό Νοσοκομείο', 'the General Hospital', at(455, -473)],
    ['Πανεπιστημιακό Γενικό Νοσοκομείο Λάρισας', '', 'στο Πανεπιστημιακό Νοσοκομείο', 'the University Hospital', at(-2667, 3000), at(-2680, 3160)],
    ['404 Γενικό Στρατιωτικό Νοσοκομείο Λάρισας', '', 'στο 404', 'the 404 Military Hospital', at(-870, 508)],
    ['Δικαστικό Μέγαρο', '', 'στα Δικαστήρια', 'the Courthouse', at(0, 111)],
    ['Δημαρχείο Λάρισας', '', 'στο Δημαρχείο', 'the City Hall', at(-130, 95)],
    ['Αστυνομικό Τμήμα Λάρισας', '', 'στην Αστυνομία, στη Νεάπολη', 'the police headquarters', at(-1269, 1995)],
    ['Βιόπολις', '', 'στην Ιατρική, στη Βιόπολη', 'the Medical School', at(-2422, 2498), at(-2465, 2360)],
    ['Κεντρική Βιβλιοθήκη Γαιόπολις Πανεπιστήμιο Θεσσαλίας', '', 'στη Γαιόπολη, στο Πανεπιστήμιο', 'the Gaiopolis campus', at(-2844, 1149)],
    ['AEL FC Arena', '', 'στο γήπεδο της ΑΕΛ', 'the AEL stadium', at(-1469, 2565)],
    ['Στάδιο Αλκαζάρ', '', 'στο στάδιο Αλκαζάρ', 'the Alkazar Stadium', at(-395, -1135)],
    ['Κλειστό Εθνικό Αθλητικό Κέντρο Λάρισας', '', 'στο κλειστό, στο Αλκαζάρ', 'the Alkazar sports hall', at(-495, -1215)],
    ['Κλειστό Γυμναστήριο Νεάπολης', '', 'στο κλειστό της Νεάπολης', 'the Neapoli sports hall', at(-1516, 2821)],
    ['Δημοτικό Κολυμβητήριο', '', 'στο κολυμβητήριο', 'the swimming pool', at(-455, -1033)],
    ['Αισθητικό Άλσος Λάρισας', '', 'στο Αισθητικό Άλσος', 'the Aesthetic Grove', at(-530, -1786), at(-330, -1650)],
    ['Άγιος Βησσαρίων', '', 'στον Άγιο Βησσαρίωνα', 'Agios Vissarion church', at(239, -201)],
    ['Άγιος Νικόλαος', '', 'στον Άγιο Νικόλαο', 'Agios Nikolaos church', at(-133, 509)],
    ['Άγιος Κωνσταντίνος', '', 'στον Άγιο Κωνσταντίνο', 'Agios Konstantinos church', at(719, 136)],
    ['Άγιος Αθανάσιος', '', 'στον Άγιο Αθανάσιο', 'Agios Athanasios church', at(-905, 215)],
    ['Πλατεία Νεάπολης', '', 'στη Νεάπολη, στην πλατεία', 'Neapoli Square', at(-1581, 1510)],
    ['Φιλιππούπολη', '', 'στη Φιλιππούπολη', 'Filippoupoli', at(-1715, 637)],
    ['Πλατεία Αμπελοκήπων', '', 'στους Αμπελόκηπους, στην πλατεία', 'Ampelokipoi Square', at(75, -786)],
    ['Παπασταύρου', '', 'στην Παπασταύρου', 'Papastavrou', at(-263, -1310)],
    ['Νέα Σμύρνη', '', 'στη Νέα Σμύρνη', 'Nea Smyrni', at(1431, -1030)],
    ['Πλατεία Χαραυγής', '', 'στην πλατεία Χαραυγής', 'Charavgi Square', at(1144, 1583)],
    ['Ανθούπολη', '', 'στην Ανθούπολη', 'Anthoupoli', at(70, 1654)],
    ['Πυροβολικά', '', 'στα Πυροβολικά', 'Pyrovolika', at(959, 2235)],
    ['Νέα Πολιτεία', '', 'στη Νέα Πολιτεία', 'Nea Politeia', at(-100, 2873)],
    ['Αβέρωφ', '', 'στην Αβέρωφ', 'Averof', at(1267, 3774)],
    ['Πλατεία Αγίου Θωμά', '', 'στον Άγιο Θωμά, στην πλατεία', 'Agiou Thoma Square', at(-2496, 911)],
    ['Γιάννουλη', '', 'στη Γιάννουλη', 'Giannouli', at(-1783, -3064)],
  ],
  tall: /^(Ηρώων Πολυτεχνείου|Κύπρου|Παπαναστασίου|Αλεξάνδρου Παπαναστασίου|Μανωλάκη|Αθανασίου Λαγού|Γρηγορίου Λαμπράκη)$/,
  /** Hot summers and cold, foggy winters: plane trees, limes, mulberries and acacias, which are bare from December to March. slim: a privet. */
  trees: { avenue: [0.6, 1], main: [0.4, 0.99], small: [0.14, 0.97], single: [0.45, 0.98], grove: [0.32, 0.42, 0.425, 0.72, 0.74], slim: 8 },
  rows: true,
  leafy: /^(Ηρώων Πολυτεχνείου|Κύπρου|Γεωργιάδου|Ανδρέα Παπανδρέου)$/,
  kiosks: { many: 46, apart: (x, z) => 150 + 0.08 * Math.hypot(x, z) },
  divided: [
    { name: /^(Περιφερειακή Οδός Λάρισας|Λάρισας - (Ελασσόνας|Τρικάλων|Λεπτοκαρυάς))$/, kind: 0 },
    { name: /^(Ηρώων Πολυτεχνείου|Αθανασίου Λαγού|Κίμωνος Σανδράκη|Γρηγορίου Λαμπράκη|Κωνσταντίνου Καραμανλή)$/, kind: 0 },
  ],
  /** The old national road, the road to Volos and Farsala and the one to Sykourio go over railways and other roads, with ramps as steep as in a side street. */
  evened: /^(Διακλάδωση Λάρισας|Κωνσταντίνου Καραμανλή|Φαρσάλων|Λάρισας - Συκουρίου|Ιλιάδος)$/,
  /** The Φρούριο: 16.9 m above the river in a survey, 13.8 in ours, with streets of 5 to 8 % that rose by 1.4 to 5. The ancient theatre was dug and built for the ground round it. */
  hill: { survey: SURVEY, yard: YARD, spare: [THEATRE] },
  /** Avenues with a guard rail along the carriageway: in the photographs of 2022 to 2026 nobody parks there. */
  unparked: /^(Ανδρέα Παπανδρέου|Σάκη Καράγιωργα|Κίμωνος Σανδράκη)$/,
  /** Photographs of 2022 to 2026: beside the ring to the north a rail and a bare verge, between its directions dry grass, but shrubs on Σάκη Καράγιωργα; and on the roundabouts of the roads to Ioannina, Volos and Agia nothing but a lawn. */
  thinned: { streets: /^(Ανδρέα Παπανδρέου|Σάκη Καράγιωργα|Κίμωνος Σανδράκη)$/, strips: /^(Ανδρέα Παπανδρέου|Κίμωνος Σανδράκη)$/, islands: [[-1355, 222], [1586, 563], [1712, -415]] },
  /** In panoramas of August 2026 the strip between the two directions is some four metres wide, with a rail on either side: measured against the lanes. */
  shoulders: [[/^Ανδρέα Παπανδρέου$/, 4.2]],
  /** Metres, half of the carriageway where the map only knows of two lanes (tools/widen.mjs). Διακλάδωση from the bridge of the Πηνειός to where its directions part, in photographs of July 2025: a lane and more than a metre beside it to the guard rail.
   * Ιωαννίνων, in six panoramas of October 2022: 8.6 to 11 m from kerb to kerb, measured against the wheels of cars. */
  wide: [
    { names: /^Διακλάδωση Λάρισας$/, box: [1700, -2060, 1900, -500], hw: 5 },
    { names: /^Ιωαννίνων$/, box: [-2520, 500, -780, 700], hw: 4.8 },
  ],
  /** The same photographs: no pavement there, no trees in a row and nobody parked, but dry grass and gravel. And a rail, except before the workshops. */
  verges: [{ names: /^Διακλάδωση Λάρισας$/, box: [1700, -2060, 1900, -670] }],
  guarded: [{ names: /^Διακλάδωση Λάρισας$/, east: [[-790, -668], [-1700, -900]], west: [[-735, -668], [-1755, -920]] }],
  /** Seven photographs of April 2026 along it have the barrier all the way. At the level crossing of Ηρώων Πολυτεχνείου there is none, and of the other streets by the railway no picture. */
  railside: /^Λαττάμυας$/,
  /** Διακλάδωση over the Πηνειός: hardly a rise in the photographs of July 2025, where ours went up five metres and down again within a hundred. */
  lower: [[1733, -618, 1.6]],
  /** Διακλάδωση goes over the main line to Thessaloniki, on a bridge in OpenStreetMap and with a crest and yellow rails in the photographs. Two surveys of the ground have the road above the fields for some 140 metres on either side. The bridge over the river is as wide as the road. */
  over: [{ at: [1793, -1232], ramp: 140 }, { at: [1733, -618], hw: 5 }],
  openAir: ['Μύλος'],
  /** Streets that are otherwise than OpenStreetMap has them (tools/renew.mjs). Photographs of 2023 show one lane between two rows of cars on Παπαναστασίου up to Άγιος Νικόλαος, and those of April 2026 one lane on Νικηταρά, between bays and a bicycle path, and on Κύπρου beyond Παναγούλη.
   * A sign for 30 is in none of them: that Νικηταρά is meant to be driven slowly comes from a driver of the city. cabs: the way in to Μεγάλου Αλεξάνδρου is for buses and taxis alone, which the map takes for a street that nobody may enter. */
  renewed: [
    { name: 'Αλεξάνδρου Παπαναστασίου', from: [-113, 775], to: [-112, 476], lanes: 1 },
    { name: 'Νικηταρά', from: [346, -75], to: [805, -132], lanes: 1, speed: 30 },
    { name: 'Κύπρου', from: [224, -59], to: [331, -72], lanes: 1 },
    { name: 'Μεγάλου Αλεξάνδρου', from: [5, -35], to: [19, 350], cabs: true },
  ],
  /** Wooden poles: hardly any in the middle, many in the quarters round it and in Γιάννουλη. */
  poles: (x, z) => (centre(x, z) ? 0 : 0.55),
  buses: 'ΚΤΕΛ',
  psv: false,
  steady: true,
  laned: true,
  metro: { lines: {}, line: [], latin: {}, short: {}, old: new Set(), house: new Set(), posts: [], open: {} },
  signs: {
    places: {
      centre: ['Κέντρο', 'Centre', 22.4165, 39.6385, /^(Λ[άα]ρισα.*|Κ[έε]ντρο)$/i],
      athens: ['Αθήνα', 'Athina', 22.4700, 39.5700, /^Αθ[ήη]να/i], thessaloniki: ['Θεσσαλονίκη', 'Thessaloniki', 22.4700, 39.7000, /^Θεσσαλον[ίι]κη/i], volos: ['Βόλος', 'Volos', 22.4900, 39.6250, /^Β[όο]λος/i],
      trikala: ['Τρίκαλα', 'Trikala', 22.3600, 39.6320, /^Τρ[ίι]καλα/i], karditsa: ['Καρδίτσα', 'Karditsa', 22.3750, 39.5850, /^Καρδ[ίι]τσα/i], farsala: ['Φάρσαλα', 'Farsala', 22.4500, 39.5850, /^Φ[άα]ρσαλα/i],
      tyrnavos: ['Τύρναβος', 'Tyrnavos', 22.3600, 39.6900, /^Τ[ύυ]ρναβος/i], elassona: ['Ελασσόνα', 'Elassona', 22.3600, 39.6920, /^(Ελασσ[όο]να|Κοζ[άα]νη)/i], agia: ['Αγιά', 'Agia', 22.4700, 39.6400, /^Αγι[άα]$/i], sykourio: ['Συκούριο', 'Sykourio', 22.4700, 39.6800, /^Συκο[ύυ]ριο/i],
      giannouli: ['Γιάννουλη', 'Giannouli', 22.3950, 39.6660, /^Γι[άα]ννουλη/i], neapoli: ['Νεάπολη', 'Neapoli', 22.3985, 39.6240, /^Νε[άα]πολη/i], averof: ['Αβέρωφ', 'Averof', 22.4312, 39.6060, /^Αβ[έε]ρωφ/i], hospital: ['Παν/κό Νοσοκομείο', 'University Hospital', 22.3855, 39.6115, /Νοσοκομε[ίι]ο/i],
      station: ['Σταθμός', 'Station', 22.4230, 39.6295, /^Σταθμ[όο]ς/i], ktel: ['ΚΤΕΛ', 'Bus Station', 22.4190, 39.6435, /^ΚΤΕΛ/i], campus: ['Πανεπιστήμιο', 'University', 22.3830, 39.6280, /Πανεπιστ[ήη]μιο|Γαι[όο]πολη|ΤΕΙ/i],
    },
    avenues: [
      [/^Ηρώων Πολυτεχνείου$/, 'volos trikala centre'], [/^Βόλου$/, 'volos athens centre'], [/^Φαρσάλων$/, 'farsala averof centre'], [/^Ιωαννίνων$/, 'trikala centre'], [/^Λάρισας - Τρικάλων$/, 'trikala centre'],
      [/^Γρηγορίου Λαμπράκη$/, 'tyrnavos giannouli centre'], [/^Λάρισας - Ελασσόνας$/, 'tyrnavos elassona centre'], [/^Κωνσταντίνου Καραμανλή$/, 'athens volos centre'], [/^Διακλάδωση Λάρισας$/, 'thessaloniki athens centre'],
      [/^Ανδρέα Παπανδρέου$/, 'elassona thessaloniki centre'], [/^Σάκη Καράγιωργα$/, 'thessaloniki centre'], [/^Λάρισας - Λεπτοκαρυάς$/, 'thessaloniki sykourio centre'], [/^Αγιάς$/, 'agia centre'], [/^(Αθανασίου Λαγού|Κίμωνος Σανδράκη)$/, 'trikala elassona centre'],
      [/^Περιφερειακή Οδός/, 'trikala volos athens hospital'], [/^Καρδίτσης$/, 'karditsa neapoli centre'], [/^Λάρισας - Καρδίτσας$/, 'karditsa hospital centre'], [/^Ιλάρχου Σαρίμβεη$/, 'karditsa neapoli centre'],
    ],
  },
  courts: [],
  /** Roads without pavements: the ring road and the roads out over the plain. */
  fast: (t) => /^(motorway|trunk)/.test(t.highway || '') && (/^motorway/.test(t.highway) || parseInt(t.maxspeed) >= 70),
  // no `turns`, see athens.mjs: on the first afternoon (30 December 2026) the square by the Αλκαζάρ and the junction of Παναγούλη, Ολύμπου and Κύπρου had greens of their own for an hour. Players then took 200 s and not 125 for 100 m of Λαμπράκη,
  // and 80 and not 45 on Κύπρου, while Παναγούλη was no faster: these junctions are full, and what one street gets the other loses
  wild: { suburbs: -4000, lawn: () => false, port: [] },
  boats: { rich: [], port: [0, 0, 0] },
  round: true,
  sunk: (t) => t.location === 'underground' || (!!t.historic && t.level === '-1'), // the memorial of the Resistance in the Αλκαζάρ park lies in the ground
  passable: true,
};
