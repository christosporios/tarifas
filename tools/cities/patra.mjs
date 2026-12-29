// Patra, for the tools that make its map: what no map data says, and what this city has that others do not. What each of these is: athens.mjs and thessaloniki.mjs.
import * as G from '../geo.mjs';
import { LANDMARKS } from './patra-landmarks.mjs';
import { SPELT, latin } from './patra-names.mjs';

const inside = (ring) => (x, z) => G.pointInRing(x, z, ring);
/** Άνω Πόλη: the old town round the castle, low houses with tiles. */
const upper = inside([[215, 300], [330, 130], [470, 60], [560, -120], [780, -60], [900, 120], [1010, 330], [900, 520], [640, 560], [470, 470], [330, 420]]);
/** The lower town, which was laid out with a ruler after 1829: from the sea to Κορίνθου, between Αγίου Διονυσίου and Τριών Ναυάρχων. */
const centre = inside([[-820, 560], [-640, 60], [-260, -260], [240, -900], [560, -700], [560, -120], [330, 130], [215, 300], [-20, 640], [-400, 900]]);

/** How many floors a block of flats has, in quarters of a floor (0 to z), a letter for each square of 250 m: tools/planet/heights.py. */
const FLOORS = `
aaaaaaaaaa84444444466474445bbbcccccccc
aaaaaaaaaa84444444466474445bbbcccccccc
aaaaaaaaaaa44444444489ba777bcccccbdccc
aaaaaaaaaaaa977444469cdcaaaccccccddccc
aaaaaaaaaaaaaaaa44479dfecbadddddcdddcc
aaaaaaaaaaaaaaaab4479efecbbeddddeeddcc
aaaaaaaaaaaaaaabbbb7ceeedcbeeeddeedddc
aaaaaaaaaaaaabbbbbcdeeeeedeedccdeeeddc
aaaaaaaaaaabbbbbbccdffeeeeedcacdeeeddb
aaaaaaaaaabbbabbbcdeffeeeecbaabceeecdc
aaaaaaaabbbaabbbcddeffeedbba988ccdeddd
aaaaaaabbbaaabbccdefffeccbaa999bcdefdd
99aaabbbaaaabbccddefeeedcb4899aaceefed
998899aaaabbbccddefffffee6448ab9cedfdc
aaaa998889abdefeeeeeffffedca9ababecb8b
bbbbbaa99abcdeeffeeeefffeeddbcbaccb99a
cbccccba9aabcdeefgfeeeeeeffddec9aedaab
cccccccba99bccdeefgffedcdefdefedbedb98
ccccccccba99bccdeefggfb9cccbcceedcb998
dccccccccba99bccddefhgdbaabccbdfebb898
ddccccccccba99bccddefghgec8cccdggeebbb
ddddcccccccb999ccdddceghigdcabceffedee
dddddcccccccb98acddcbcdhigfdaabffcdhif
dddddddccccccb98ac8bdcdeegeca98dd8egfj
ddddddddcccccca97467dfggedb799abd75ddf
eeedddddddccccb44466afhfedegfcdcb889dg
ffeeeedddddcdc9744467bceeggigbabcab89b
fffffeeeedddda8874988deeegghhc9deda997
gggffffffeeedba988bcbdefdehhfa8bdea9bf
fggggggfffff8cdddcddeeeda9cbfecaacaacc
ffffgggggggc79dhkhefdefdca9aheedaaaaa7
ffggggggggg879dijjiiffebbcagrjhebcdb85
eefggggggghbceijhghihhfffeegrokh99ba96
edefgghhhhhabeijjjigghiheddd8ffgcccbb9
eeeefhiiijj7ehiggighhnjdccc88dfleceica
eeeeeegiijh59immlifiiksfgmg9fegjgbdifd
eeeeffffghf58fklnljgfghhhmi9dggiighhhh
eeeeeffggib9cgkmojlmjfcbcdeaegfhjlnjeh
eeeeeeffga45ikmmmngjkgdadbabilghmmoldc
eeeeeeef8856lmomlpmefffhgaabdihdklmmde
ddeeeeea88agqwuqkojcehfhe89ec9aacklihl
dddddee77bfikxwopkfihjgmmiglf8778jjikk
dddeeed78cgkjmfqjksrkgehijde44446ihjkk
bcccdee8bdhjkneehtrnkgkmefdc68lomqhhei
bbbbbc95afklmqlhfkqnojnohieddmihorraaa
aabbbb647cjmnmighjjknjijhgbdfiajqsnaaa
aaaabb9abcfklkljmkkgffggdbcded8digkiaa
aaabbb67bdhklkpmmjijieefcbceeebdefnyka
aabbbb779cgijkooihgfgfdec9ddcfeheeoyym
aaaab999dfijijljighebbecbbdbdgkmokiiuy
99999899bcfjjihjjfgdbbedcbcaejlmpmd67b
ba9984479cehjihikfeeededca889giedehfdd
cbbb84489fjjjiihiedeebbbbb8766acbaaacc
ddccb689afgidfljgeeffb9a68567699998abb
ddddcccddeeddernfefed97776578599a97ggd
cdddcdddedegeejjeeffd867888a9acegg9hig
cccbdddedcedefefgeedba999cccafghijadhf
ccaacfeddbaceeggeecc9aaaacbccgfgehhe9c
cccbbdgeccdabdcdbbcc99aaaccbbaghegjn54
bccccbadbefabfd7998a89aaaeedddglhfej55
bcdcdb8acbdadfebdd9544747ccdgigjiebc77
bcdccdaaba7adfehffa65544448abkfeegfd77`.trim().split('\n');
const story = (i, j) => parseInt(FLOORS[Math.min(Math.max(j, 0), FLOORS.length - 1)][Math.min(Math.max(i, 0), FLOORS[0].length - 1)], 36) / 4;
/** The four squares round a place, mixed. */
function levels(x, z) {
  const u = (x - G.X0) / G.CHUNK - 0.5, v = (z - G.Z0) / G.CHUNK - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const n = (story(i, j) * (1 - a) + story(i + 1, j) * a) * (1 - b) + (story(i, j + 1) * (1 - a) + story(i + 1, j + 1) * a) * b;
  return upper(x, z) ? Math.min(n, 2.4) : z < -8500 ? Math.min(n, 2.2) : n; // Αντίρριο is a village
}
/** Metres in the world as the latitude and longitude that `famous` takes. */
const at = (x, z) => [G.toLat(z), G.toLon(x)];

export default {
  spelt: SPELT, latin, // names that the map data has wrong, in Greek and in Latin letters
  unbuilt: /(?!)/,
  old: upper,
  grand: (name, area, cx, cz, style, r) => (style === 0 || style === 2) && area > 240 && centre(cx, cz) && r > 0.86,
  low: () => false,
  levels,
  land() {},
  mounds: [],
  peaks: [['Κάστρο', ...at(667, 150)], ['Ψηλαλώνια', ...at(-60, 560)], ['Γηροκομειό', ...at(2587, 1100)], ['Αρόη', ...at(1477, 419)], ['Πανεπιστήμιο', ...at(4528, -4403)]],
  // the same places, said the same way, as `places` in src/cities/patra/talk.js
  famous: [
    ['Πλατεία Γεωργίου Α΄', '', 'στην πλατεία Γεωργίου', 'Georgiou Square', at(-10, 5)],
    ['Ψηλαλώνια', '', 'στα Ψηλαλώνια', 'Psila Alonia', at(-60, 560)],
    ['Πλατεία Εθνικής Αντιστάσεως (Όλγας)', '', 'στην πλατεία Όλγας', 'Olgas Square', at(279, -331)],
    ['Κάστρο της Πάτρας', '', 'στο Κάστρο', 'the Castle', at(667, 180)],
    ['Ρωμαϊκό Ωδείο', '', 'στο Ρωμαϊκό Ωδείο', 'the Roman Odeon'],
    ['Άγιος Ανδρέας', '', 'στον Άγιο Ανδρέα, στην εκκλησία', 'Agios Andreas church', at(-640, 440)],
    ['Φάρος της Πάτρας', '', 'στον Φάρο', 'the Lighthouse'],
    ['Πλατεία Τριών Ναυάρχων', '', 'στις σκάλες των Τριών Ναυάρχων', 'the Trion Navarchon steps', at(-163, 587)],
    ['Θέα Αγίου Νικολάου', '', 'στις σκάλες του Αγίου Νικολάου', 'the Agiou Nikolaou steps', at(330, 60)],
    ['Σιδηροδρομικός Σταθμός Πάτρας', '', 'στον σταθμό του τρένου', 'the railway station', [38.2498476, 21.7351217]],
    ['Μώλος Αγίου Νικολάου', '', 'στον μώλο της Αγίου Νικολάου', 'Agiou Nikolaou pier', at(-180, -290)],
    ['Νότιος Λιμένας Πατρών', '', 'στο νέο λιμάνι', 'the new port', at(-1219, 2168)],
    ['Μαρίνα Πατρών', '', 'στη Μαρίνα', 'the Marina', at(150, -1150)],
    ['ΚΤΕΛ Αιτωλοακαρνανίας-Κεφαλονιάς', '', 'στα ΚΤΕΛ', 'the bus station', at(236, -1066)],
    ['Δικαστήρια', '', 'στα Δικαστήρια', 'the Courthouse'],
    ['Δημαρχείο Δήμου Πατρέων', '', 'στο Δημαρχείο', 'the City Hall'],
    ['Παντάνασσα', '', 'στην Παντάνασσα', 'Pantanassa church'],
    ['Ιερός Μητροπολιτικός Ναός Ευαγγελίστριας', '', 'στην Ευαγγελίστρια, στη Μητρόπολη', 'the Cathedral'],
    ['Παντοκράτορας', '', 'στον Παντοκράτορα', 'Pantokrator church'],
    ['Παλαιό Δημοτικό Νοσοκομείο Πατρών', '', 'στο Παλιό Νοσοκομείο', 'the Old Hospital'],
    ['Άγιος Διονύσιος', '', 'στον Άγιο Διονύσιο', 'Agios Dionysios church'],
    ['Αγγλικανική Εκκλησία - Άγιος Ανδρέας', '', 'στην Αγγλικανική εκκλησία', 'the Anglican church'],
    ['Νέο Μουσείο Πατρών', 'museum', 'στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum'],
    ['Σκαγιοπούλειο', '', 'στο Σκαγιοπούλειο', 'Skagiopouleio'],
    ['Νότιο Πάρκο', '', 'στο Νότιο Πάρκο', 'the South Park', [38.2396598, 21.7253153], at(-520, 660)],
    ['Παμπελοποννησιακό Στάδιο', '', 'στο Παμπελοποννησιακό', 'the Pampeloponnisiako Stadium'],
    ['Γήπεδο Παναχαϊκής', '', 'στο γήπεδο της Παναχαϊκής', 'the Panachaiki ground', at(840, -1420)],
    ['Γήπεδο Προσφυγικών', '', 'στα Προσφυγικά', 'Prosfygika'],
    ['Πανεπιστήμιο Πελοποννήσου', '', 'στο Κουκούλι, στο ΤΕΙ', 'the Koukouli campus'],
    ['Καραμανδάνειο Νοσοκομείο παίδων', '', 'στο Καραμανδάνειο', 'Karamandaneio Hospital'],
    ['409 Γ.Σ. Νοσοκομείο', '', 'στο 409, στο στρατιωτικό', 'the 409 Military Hospital'],
    ['Γενικό Νοσοκομείο Πατρών «Άγιος Ανδρέας»', '', 'στον Άγιο Ανδρέα, στο νοσοκομείο', 'Agios Andreas Hospital', at(1310, 1500)],
    ['Παναγία η Γηροκομίτισσα', '', 'στο Γηροκομειό', 'Girokomeio Monastery'],
    ['Δασύλλιο', '', 'στο Δασύλλιο', 'Dasyllio', at(1290, 230)],
    ['Πλατεία Ελευθερίας', '', 'στην πλατεία Ελευθερίας', 'Eleftherias Square'],
    ['Πανεπιστημιακό Γενικό Νοσοκομείο Πατρών "Παναγία η Βοήθεια"', '', 'στο Πανεπιστημιακό Νοσοκομείο, στο Ρίο', 'the University Hospital'],
    ['Πρυτανεία, Κτίριο Α', '', 'στο Πανεπιστήμιο, στην Πρυτανεία', 'the University'],
    ['Εστίες', '', 'στις Εστίες, στην Προαστίου', 'the student halls'],
    ['Ρίο', 'station', 'στο Ρίο, στον σταθμό', 'Rio station'],
    ['Ρίο (Δυτική Προβλήτα)', '', 'στα φέρι του Ρίου', 'the Rio ferries'],
    ['Ενετικό κάστρο Ρίου', '', 'στο κάστρο του Ρίου', 'Rio Castle'],
    ['Καζίνο Ρίου', '', 'στο Καζίνο', 'the Casino', [38.2995221, 21.7724025]],
    ['Κάστρο Αντιρρίου', '', 'στο Αντίρριο, απέναντι', 'Antirrio, across the bridge', [38.3280798, 21.7653252], at(2706, -9485)],
    ['Πλατεία Τερψιθέας', '', 'στην Τερψιθέα, στην πλαζ', 'Terpsithea', at(520, -2440)],
    ['Αγυιά', '', 'στην Αγυιά', 'Agyia', at(1125, -2636)],
    ['Σινεμά Ακτής Δυμαίων', '', 'στα σινεμά, στην Ακτή Δυμαίων', 'the cinemas on Akti Dymaion', [38.2377394, 21.7264424]],
    ['Αθλητικό Κέντρο Τόφαλος', '', 'στο Τόφαλος', 'Tofalos Arena', at(3217, -4060)],
    ['Ζαρουχλέικα', '', 'στα Ζαρουχλέικα', 'Zarouchleika', at(-227, 2749)],
    ['Λεύκα', '', 'στη Λεύκα', 'Lefka', at(-820, 4703)],
    ['Παραλία', '', 'στην Παραλία Πατρών', 'Paralia', [38.1997969, 21.7103508], at(-2165, 4850)],
    ['Εγλυκάδα', '', 'στην Εγλυκάδα', 'Eglykada', at(2615, 2073)],
  ],
  tall: /^(Τριών Ναυάρχων|Υψηλών Αλωνίων|Όθωνος-Αμαλίας|Ακτή Δυμαίων)$/,
  /** Bitter oranges everywhere: they stand along the streets of the grid. */
  trees: { avenue: [0.35, 0.98], main: [0.1, 0.98], small: [0.05, 0.97], single: [0.4, 0.98], grove: [0.36, 0.44, 0.5, 0.66, 0.8] },
  rows: true,
  leafy: /^(Όθωνος-Αμαλίας|Τριών Ναυάρχων|Κορίνθου|Υψηλών Αλωνίων)$/,
  central: (name) => /^(Κορίνθου|Μαιζώνος|Κανακάρη|Γούναρη|Αγίου Ανδρέα|Ρήγα Φεραίου|Αγίου Νικολάου|Καραϊσκάκη|Καλαβρύτων|Αγίας Σοφίας|Αθηνών|Ελευθερίου Βενιζέλου|Παπαφλέσσα|Αχιλλέως|Γλαύκου|Ανθείας)$/.test(name),
  kiosks: { many: 70, apart: (x, z) => 150 + 0.08 * Math.hypot(x, z) },
  divided: [
    { name: /^(Περιμετρική Οδός Πατρών|Αθήνα - Πάτρα|Ιόνια Οδός|Γέφυρα Χαρίλαος Τρικούπης|Γέφυρα .*|Σήραγγα .*)$/, kind: 0 },
    { name: /^(Κορίνθου - Πατρών|Πανεπιστημίου|Ακτή Δυμαίων|Πατρών - Πύργου|Παναγιώτη Κανελλοπούλου)$/, kind: 0 },
  ],
  openAir: [],
  poles: (x, z) => (upper(x, z) ? 0.6 : centre(x, z) ? 0 : Math.hypot(x, z) < 1600 ? 0.3 : 0.7),
  buses: 'ΟΑΣΑ', // nowhere to be read: Patra has no bus lanes, but the tools want four of these letters
  steady: true,
  laned: true,
  /** The bridge to Αντίρριο: from where to where it rises, so many metres above its ends in the middle, and how early it does: 1.7 is a slope of 5.7 % at the beginning. The real one leaves ships 52 m. */
  spans: [{ name: 'Γέφυρα Χαρίλαος Τρικούπης', from: [3956, -6843], to: [2806, -9493], high: 48, bend: 1.7 }],
  metro: { lines: {}, line: [1], latin: {}, short: {}, old: new Set(), house: new Set(), posts: [], open: {}, doors: {} },
  signs: {
    places: {
      centre: ['Κέντρο', 'Centre', 21.7351, 38.2462, /^(Π[άα]τρα.*|Κ[έε]ντρο)$/i], port: ['Λιμάνι', 'Port', 21.7205, 38.2265, /Λιμ[άα]ν|Λιμ[έε]ν/i], rio: ['Ρίο', 'Rio', 21.7780, 38.2985, /^Ρ[ίι]ο$/i], bridge: ['Γέφυρα', 'Bridge', 21.7830, 38.3090, /Γ[έε]φυρα|Αντ[ίι]ρριο/i],
      university: ['Πανεπιστήμιο', 'University', 21.7870, 38.2870, /Πανεπιστ[ήη]μι/i], hospital: ['Νοσοκομείο', 'Hospital', 21.7940, 38.2935, /Νοσοκομ/i], athens: ['Αθήνα', 'Athina', 21.8200, 38.3050, /^(Αθ[ήη]να|Κ[όο]ρινθος|Α[ίι]γιο)/i],
      pyrgos: ['Πύργος', 'Pyrgos', 21.6900, 38.1950, /^(Π[ύυ]ργος|Ολυμπ[ίι]α|Αμαλι[άα]δα)/i], ioannina: ['Ιωάννινα', 'Ioannina', 21.7600, 38.3500, /^(Ιω[άα]ννινα|Μεσολ[όο]γγι|Αγρ[ίι]νιο)/i], kalavryta: ['Καλάβρυτα', 'Kalavryta', 21.7900, 38.1900, /^Καλ[άα]βρυτα/i],
      agyia: ['Αγυιά', 'Agyia', 21.7480, 38.2700, /^Αγυι[άα]/i], paralia: ['Παραλία', 'Paralia', 21.7100, 38.2000, /^Παραλ[ίι]α/i],
    },
    avenues: [
      [/^Αθηνών$/, 'rio agyia centre'], [/^Παναγιώτη Κανελλοπούλου$/, 'rio centre'], [/^Κορίνθου - Πατρών$/, 'rio bridge athens centre'], [/^Πανεπιστημίου$/, 'university hospital centre'], [/^Ηρώων Πολυτεχνείου$/, 'rio port centre'],
      [/^Όθωνος-Αμαλίας$/, 'port rio athens'], [/^Ακτή Δυμαίων$/, 'port pyrgos centre'], [/^Πατρών - Πύργου$/, 'pyrgos paralia centre'], [/^Ελευθερίου Βενιζέλου$/, 'athens pyrgos centre'], [/^Περιμετρική Οδός Πατρών$/, 'athens pyrgos bridge'],
      [/^Αθήνα - Πάτρα$/, 'athens bridge centre'], [/^Γέφυρα Χαρίλαος Τρικούπης$/, 'ioannina athens'], [/^Ιόνια Οδός$/, 'ioannina bridge'], [/^Καλαβρύτων$/, 'kalavryta centre'], [/^Γλαύκου$/, 'port kalavryta'], [/^Ανδρέα Παπανδρέου$/, 'pyrgos centre'], [/^Μικρής Περιμετρικής$/, 'athens centre'],
    ],
  },
  /** Πλατεία Γεωργίου is paved from side to side: for the map it is a square without a surface, and would get grass. */
  courts: [[[-53.7, -18.7], [-47.6, -12.2], [21.2, 55.4], [26.6, 58.8], [30.1, 59.4], [33.5, 59], [59.1, 34.9], [60, 31], [59.6, 26.7], [57.2, 21.1], [53.9, 16.3], [-15.8, -53], [-20.5, -56.4], [-24, -57.1], [-27.4, -56.7], [-54.2, -31.4], [-56.1, -29.1], [-57.2, -27.4], [-57.4, -25.7], [-56.7, -23.6], [-55.5, -21.8]]],
  fast: (t) => /^(motorway|trunk)/.test(t.highway || '') && (/^motorway/.test(t.highway) || parseInt(t.maxspeed) >= 80),
  wild: { suburbs: -99999, port: [[-1300, 2200, 700], [-250, -330, 180]] },
  boats: { rich: [[120, -1350, 330, 0.8]], port: [-1350, 2200, 900] },
  round: true,
  passable: true,
  sunk: (t) => t.location === 'underground',
  landmarks: LANDMARKS,
};
