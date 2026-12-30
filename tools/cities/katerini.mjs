// Katerini, for the tools that make its map: what no map data says, and what this city has that others do not. What each of these is: athens.mjs and thessaloniki.mjs.
import * as G from '../geo.mjs';
import { SPELT, latin } from './katerini-names.mjs';

const inside = (ring) => (x, z) => G.pointInRing(x, z, ring);
/** Blocks of flats from wall to wall: from the park to the ring of 28ης Οκτωβρίου, and from Νικολάου Δίκα to Ξάνθου. */
const centre = inside([[-700, -250], [-150, -500], [420, -480], [620, -250], [680, 250], [420, 560], [-300, 520], [-700, 200]]);
const town = inside([[-1600, -700], [-300, -1450], [900, -1300], [1250, -500], [1700, 0], [1400, 700], [500, 1250], [-900, 1350], [-1600, 700]]);
/** How many floors a block of flats has, in quarters of a floor (0 to z), a letter for each square of 250 m: tools/planet/heights.py. */
const FLOORS = `
dcccddddbbbb9bddc998888aeeffffffffffeeeeeeeecccd
ccbbcddbbbba99ad9999988eefffgffffffffeeeeeeebbcd
cb999ddbbbb9999c999999eeeffgggffffffffeeeeeeddee
dbaabddbbbb9999ba9999988afggggffffffffefeedddeee
edccebefeda999bbba99b9888bggggffffffffffeddddeee
cccedbefeeedabbbbcbbb98888ggggfffffffffeeddddeef
abdeccffeeddddbbbccbb98888gggfffffffffccdddddfgg
bcddbdefeedddddcccddba888dggggfffeeffcccddccfghh
ca9bbdcceeeeedcdccccbb9gggffgfffeeeefdccdcccgghh
c889ccdefgffedcfecaaacggggfffffddeeeffdcdccccegg
b8acfeeefggfgecffcaabbggggffffdcddeffffeeeeecccd
efeceeddefgfgedeeeddbbeggggffcccdefggffeeeeebbbc
aeffgedccefjjfeffeddaaaefffffcccdfgfgggeeeehgebe
aaefhfedbcfjkgfgfedda99ddeeeeccbdeggggfddefhhhgh
aadfgfedbcghkhfhfeddccbcddeeecbbcdfffffddfghhhhh
aadedffddfgfiiegffeedcbbdddeebbbbceefgfddfhjjiii
aadddddgfghgfedeeedeeccbcdffeebbbccdffdcdfhiiiji
fecbbbcfffggdceeffecdccbdeffeedcccccedccdgghhhii
ffbaaafffefhfeeeffedaaadeeeeeecccccddcdddggggghi
fffaaaffffefffffddcaaabcdeedeeecccdddihgefggfggh
fffffffggffeffeedcbabcccdddddeecbcddfihgeccddggg
fffffffggffdbcdedbbbdccccddddedbbbbccihecbcccggg
ffffffffffaaacdddbbdddcccddcddbbbbbccdbbbccbfffg
fffffffffeaabdedcbbddddaacddfgcbbbcccfccccccgfff
ffffffffeeebcddca99dcaaaaadeghibbbccchccccccihhg
fffffffeeeeccccb999caaaaaadghhiiccccijjgcccfiiii
ffffffeeeeedcccb999caaaaaaeghiijjjihijjjjigiiiii
fffffeeeeeeedccb9accc99766fhhiijjjhhijkjjjijiiii
fffeeeeeeeeeeeddddcc877655ehhiijjjghhjjjjiijjjjj
ffeeeeeeeeeeedddddcc887666bhiiijjjhhijjjiiijjjjj
eeeeeeeccbcdddddddcc888aaabhiiijjjjhijjjiiijjjjj
9deeeedbbbbcddddddccbaaaaabhiiijjjjjiijiiijjjjjj
99eeeecbbbbbddddddcccaaaaagiiiijjjjjjjjjjjjjjjjj`.trim().split('\n');
const story = (i, j) => parseInt(FLOORS[Math.min(Math.max(j, 0), FLOORS.length - 1)][Math.min(Math.max(i, 0), FLOORS[0].length - 1)], 36) / 4;
/** The four squares round a place, mixed. */
function levels(x, z) {
  const u = (x - G.X0) / G.CHUNK - 0.5, v = (z - G.Z0) / G.CHUNK - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const n = (story(i, j) * (1 - a) + story(i + 1, j) * a) * (1 - b) + (story(i, j + 1) * (1 - a) + story(i + 1, j + 1) * a) * b;
  return centre(x, z) ? Math.max(n, 3.5) : town(x, z) ? n : Math.min(n, 2.6); // few houses have their floors in the map, so out there the guess is held down
}
/** Metres in the world as the latitude and longitude that `famous` takes. */
const at = (x, z) => [G.toLat(z), G.toLon(x)];

export default {
  spelt: SPELT, latin,
  unbuilt: /(?!)/,
  landmarks: [], // none is drawn yet: they want photographs. Their outlines stand there as plain houses
  old: () => false,
  grand: () => false,
  low: () => false,
  levels,
  land() {},
  mounds: [],
  peaks: [['Πλατεία', ...at(0, 0)], ['Πάρκο', ...at(-758, 20)], ['Σταθμός', ...at(1933, 310)], ['Παραλία', ...at(7461, 400)], ['Ολυμπιακή Ακτή', ...at(6476, 3450)]],
  /** Olympus and the Pierian mountains: tools/hills.mjs. */
  ridges: 0.0025,
  // the same places, said the same way, as `places` in src/cities/katerini/talk.js
  famous: [
    ['Πλατεία Ελευθερίας', '', 'στην πλατεία Ελευθερίας', 'Eleftherias Square', at(-2, -12)],
    ['Δημοτικός Κήπος Κατερίνης', '', 'στο Δημοτικό Πάρκο', 'the Municipal Park', at(-758, 20)],
    ['Θέατρο Πάρκου', '', 'στο θέατρο του Πάρκου', 'the Park Theatre', at(-830, 121)],
    ['Μνημείο Πεσόντων Πολέμων 1912–22', '', 'στο Ηρώο, στο πάρκο', 'the War Memorial', at(-651, -14)],
    ['Πλατεία Μακεδονίας', '', 'στην πλατεία Μακεδονίας', 'Makedonias Square', at(87, 162)],
    ['Πλατεία Ηρώων', '', 'στην πλατεία Ηρώων', 'Iroon Square', at(525, 243)],
    ['Πλατεία Πολιτισμού', '', 'στην πλατεία Πολιτισμού', 'Politismou Square', at(336, 174)],
    ['Πλατεία Βενιζέλου', '', 'στην πλατεία Βενιζέλου', 'Venizelou Square', at(-338, -428)],
    ['Θεία Ανάληψη', '', 'στη Θεία Ανάληψη, στη Μητρόπολη', 'the Cathedral', at(126, 82)],
    ['Αγία Αικατερίνη', '', 'στην Αγία Αικατερίνη', 'Agia Aikaterini church', at(1213, 187)],
    ['Αγία Άννα', '', 'στην Αγία Άννα', 'Agia Anna church', at(-312, -1168)],
    ['Αγία Παρασκευή', '', 'στην Αγία Παρασκευή', 'Agia Paraskevi church', at(-197, 400)],
    ['Τίμιος Σταυρός', '', 'στον Τίμιο Σταυρό', 'Timios Stavros church', at(820, 592)],
    ['Άγιος Χαράλαμπος', '', 'στον Άγιο Χαράλαμπο', 'Agios Charalambos church', at(1638, 59)],
    ['Αγία Τριάδα', '', 'στην Αγία Τριάδα', 'Agia Triada church', at(-595, 101)],
    ['Άγιος Γεώργιος', '', 'στον Άγιο Γεώργιο', 'Agios Georgios church', at(-498, 811)],
    ['Δημαρχείο Κατερίνης', '', 'στο Δημαρχείο', 'the Town Hall', at(-129, -127)],
    ['Δημοτικό Συνεδριακό Κέντρο «Εκάβη»', '', 'στην Εκάβη', 'the Ekavi centre', at(-858, -31)],
    ['Δημοτική Βιβλιοθήκη Κατερίνης', '', 'στη Δημοτική Βιβλιοθήκη', 'the Municipal Library', at(-843, -32)],
    ['Αστική Σχολή Κατερίνης', '', 'στην Αστική Σχολή', 'the Astiki School gallery', at(162, 94)],
    ['Περιφερειακή Ενότητα Πιερίας', '', 'στη Νομαρχία', 'the Prefecture', at(940, 399)],
    ['Δικαστικό Μέγαρο Κατερίνης', '', 'στα Δικαστήρια', 'the Courthouse', at(417, -645)],
    ['Αστυνομικό Τμήμα Κατερίνης', '', 'στην Αστυνομία', 'the police station', at(1005, -1543)],
    ['Κ.Τ.Ε.Λ. Κατερίνης', '', 'στα ΚΤΕΛ', 'the bus station', at(540, -424)],
    ['Κατερίνη', 'station', 'στον Σταθμό', 'the railway station', at(1933, 309)],
    ['Διεθνές Πανεπιστήμιο της Ελλάδος', '', 'στο Πανεπιστήμιο', 'the University', at(122, 844)],
    ['Δημοτικό Στάδιο Κατερίνης', '', 'στο Δημοτικό Στάδιο', 'the Municipal Stadium', at(265, 1090)],
    ['Κολυμβητήριο', '', 'στο κολυμβητήριο', 'the swimming pool', at(-1801, 14)],
    ['Κλειστό Γυμναστήριο Σιδηροδρομικού Σταθμού', '', 'στο κλειστό γυμναστήριο, στον Σταθμό', 'the sports hall', at(2088, -278)],
    ['Καταφυγιώτικα', '', 'στα Καταφυγιώτικα', 'Katafygiotika', at(-1487, 14)],
    ['Μυλαύλακος', '', 'στον Μυλαύλακο', 'Mylavlakos', at(-1065, 534)],
    ['Νέα Ζωή', '', 'στη Νέα Ζωή', 'Nea Zoi', at(-1661, -628)],
    ['Ευαγγελικά', '', 'στα Ευαγγελικά', 'Evangelika', at(-647, -719)],
    ['Βατάν', '', 'στο Βατάν', 'Vatan', at(-453, 774)],
    ['Χηράδικα', '', 'στα Χηράδικα', 'Chiradika', at(737, 687)],
    ['Άγιος Γεώργιος', '', 'στην Περίσταση, στην εκκλησία', 'Peristasi', at(2711, -220)],
    ['Άγιος Νικόλαος', '', 'στην Καλλιθέα, στον Άγιο Νικόλαο', 'Kallithea', at(5940, -637)],
    ['Αγία Φωτεινή', '', 'στην Παραλία, στην Αγία Φωτεινή', 'Agia Fotini church, in Paralia', at(7580, 455)],
    ['ΟΜΙΛΟΣ', '', 'στον Ναυτικό Όμιλο, στην Παραλία', 'the Nautical Club', at(7404, 978)],
    ['Άγιος Προκόπιος', '', 'στην Ολυμπιακή Ακτή', 'Olympiaki Akti', at(6421, 3501)],
    ['Olympic Beach Park', '', 'στην παραλία, στην Ολυμπιακή Ακτή', 'the beach of Olympiaki Akti', at(6735, 3484)],
  ],
  tall: /^(28ης Οκτωβρίου|Εθνικής Αντιστάσεως|Ειρήνης|Σβορώνου)$/,
  /** As in Larissa, until somebody has looked: limes, planes and mulberries, which are bare in winter. slim: a privet. */
  trees: { avenue: [0.5, 1], main: [0.3, 0.99], small: [0.12, 0.97], single: [0.45, 0.98], grove: [0.32, 0.42, 0.425, 0.72, 0.74], slim: 8 },
  rows: true,
  kiosks: { many: 30, apart: (x, z) => 150 + 0.08 * Math.hypot(x, z) },
  divided: [{ name: /^(Αθήνα - Θεσσαλονίκη - Εύζωνοι|Περιφερειακή Οδός Κατερίνης|Κατερίνης - Παραλίας)$/, kind: 0 }],
  openAir: [],
  poles: (x, z) => (centre(x, z) ? 0 : 0.6),
  buses: 'ΚΤΕΛ',
  psv: false,
  steady: true,
  laned: true,
  metro: { lines: {}, line: [], latin: {}, short: {}, old: new Set(), house: new Set(), posts: [], open: {} },
  signs: {
    places: {
      centre: ['Κέντρο', 'Centre', 22.5088, 40.2713, /^(Κατερ[ίι]νη.*|Κ[έε]ντρο)$/i],
      athens: ['Αθήνα', 'Athina', 22.5600, 40.2230, /^Αθ[ήη]να/i], thessaloniki: ['Θεσσαλονίκη', 'Thessaloniki', 22.5200, 40.3080, /^Θεσσαλον[ίι]κη/i], larissa: ['Λάρισα', 'Larisa', 22.5600, 40.2240, /^Λ[άα]ρισα/i],
      paralia: ['Παραλία', 'Paralia', 22.5970, 40.2677, /^Παραλ[ίι]α/i], akti: ['Ολυμπιακή Ακτή', 'Olympiaki Akti', 22.5850, 40.2402, /^Ολυμπιακ[ήη] Ακτ[ήη]/i], kallithea: ['Καλλιθέα', 'Kallithea', 22.5785, 40.2765, /^Καλλιθ[έε]α/i],
      peristasi: ['Περίσταση', 'Peristasi', 22.5420, 40.2750, /^Περ[ίι]σταση/i], svoronos: ['Σβορώνος', 'Svoronos', 22.4680, 40.2690, /^Σβορ[ώω]νος/i], litochoro: ['Λιτόχωρο', 'Litochoro', 22.5350, 40.2230, /^Λιτ[όο]χωρο/i], dion: ['Δίον', 'Dion', 22.4950, 40.2230, /^Δ[ίι]ον?$/i],
      elassona: ['Ελασσόνα', 'Elassona', 22.4650, 40.2670, /^Ελασσ[όο]να/i], station: ['Σταθμός', 'Station', 22.5315, 40.2685, /^Σταθμ[όο]ς/i],
    },
    avenues: [
      [/^Κατερίνης - Παραλίας$/, 'paralia kallithea centre'], [/^Μακεδονίας$/, 'peristasi paralia centre'], [/^28ης Οκτωβρίου$/, 'paralia station centre'], [/^(Κατερίνης - Θεσσαλονίκης|Θεσσαλονίκης)$/, 'thessaloniki centre'],
      [/^Περιφερειακή Οδός Κατερίνης$/, 'thessaloniki athens paralia'], [/^Αθήνα - Θεσσαλονίκη - Εύζωνοι$/, 'athens thessaloniki centre'], [/^Κατερίνης - Λιμένα Λιτοχώρου$/, 'akti litochoro centre'], [/^Κατερίνης - Δίου$/, 'dion litochoro centre'],
      [/^(Αγίου Αντωνίου|Σβορώνου|7ης Μεραρχίας)$/, 'svoronos elassona centre'],
    ],
  },
  courts: [],
  /** Roads without pavements: the motorway and the ring road. */
  fast: (t) => /^motorway/.test(t.highway || '') || /^Περιφερειακή Οδός/.test(t.name || ''),
  wild: { suburbs: -99999, lawn: () => false, port: [] },
  boats: { rich: [], port: [0, 0, 0] },
  round: true,
  sunk: (t) => t.location === 'underground',
  passable: true,
};
