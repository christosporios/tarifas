// Athens, for the tools that make its map: what no map data says, and what this city has that others do not. See index.mjs.
import { SITE, inside } from '../../src/cities/athens/airfield-plan.js';
import ground from './athens-ground.json' with { type: 'json' };
import { AVENUES } from './athens-avenues.mjs';
import { ISLANDS } from './athens-islands.mjs';
import * as G from '../geo.mjs';
import { KOLONAKI, PLAKA, quarter } from '../../src/world/quarters.js';

const acropolis = [G.toX(23.7266), G.toZ(37.9715)], plaka = [G.toX(23.7305), G.toZ(37.9727)];
export default {
  /** Has models of its own. */
  unbuilt: /Παρθενών|Ερέχθειο|Προπύλαια/,
  /** Quarters of old houses. */
  old: (cx, cz) => Math.hypot(cx - plaka[0], cz - plaka[1]) < 430,
  /** Stone-fronted hotels, banks and offices of the old centre. r: this house's own chance. */
  grand: (name, area, cx, cz, style, r) => (/Μεγάλη Βρεταννία|King George|Athens Capital|Εθνική Τράπεζα|Τράπεζα της Ελλάδος|Athens Plaza|Εμπορική/.test(name) && area > 150) || ((style === 0 || style === 2) && area > 260 && Math.hypot(cx + 330, cz + 330) < 640 && r > 0.8),
  /** Where nothing has more than a ground floor: on the Acropolis and on top of Lycabettus. */
  low: (cx, cz) => Math.hypot(cx - acropolis[0], cz - acropolis[1]) < 190 || Math.hypot(cx - 757, cz + 700) < 130,
  /** How much of a centre a place is, from 0 to 1: houses are taller there. Or `levels`, where something is known: how many floors a house of flats has. */
  dense: (cx, cz) => Math.max(0, 1 - Math.hypot(cx, cz) / 4200),
  /** The shape of the land where the data gets it wrong. h: heights on the grid of the sheet. */
  land(h, { x0: GX, z0: GZ, nx: HNX, nz: HNZ }) {
    // Lycabettus is a steep cone of 277 m; at this scale the data keeps only 237 of them.
    for (let j = 0; j < HNZ; j++)
      for (let i = 0; i < HNX; i++) {
        const r = Math.hypot(GX + i * G.CELL - 748, GZ + j * G.CELL + 722) / 270;
        if (r < 1) h[j * HNX + i] = Math.round((h[j * HNX + i] + 36 * (1 - r) ** 2 * (1 + 2 * r)) * 10) / 10;
      }
    // The marble stadium lies level in its hollow; blurred data would run a slope through it.
    const C = [591.2, 862.6], d = [-0.5165, -0.8563], level = G.makeHeight(h, { x0: GX, z0: GZ, nx: HNX, nz: HNZ })(C[0] + d[0] * 196, C[1] + d[1] * 196);
    for (let j = 0; j < HNZ; j++)
      for (let i = 0; i < HNX; i++) {
        const x = GX + i * G.CELL - C[0], z = GZ + j * G.CELL - C[1], t = x * d[0] + z * d[1], r = Math.abs(x * d[1] - z * d[0]), out = t < 0 ? Math.hypot(t, r) : r;
        if (t > 205 || out > 60) continue;
        const k = j * HNX + i, m = Math.min(1, (60 - out) / 14);
        h[k] = Math.round((h[k] * (1 - m) + level * m) * 10) / 10;
      }
  },
  /** Land that is higher than its surroundings, which the source has not seen: [line, metres, how far to either side it is flat, and how far until nothing is left of it]. */
  mounds: [
    [[[-4780, 3622], [-4925, 3585], [-5110, 3552]], 5.9, 40, 120], // the esplanade of Faliro, which Poseidonos runs under. Without it the road there would be lower than the sea
  ],
  /** To see at a glance whether the hills are right: name, lat, lon. */
  peaks: [['Syntagma', 37.9755, 23.7348], ['Lycabettus', 37.9819, 23.7437], ['Acropolis', 37.9715, 23.7266]],
  /** Places anybody in town knows: name on the map, what it is there, where to, in English, and where when the name is not enough. Names are matched in the map data, so the spots are real. */
  famous: [
    ['Ομόνοια', 'station', 'στην Ομόνοια', 'Omonia'],
    ['Σύνταγμα', 'station', 'στο Σύνταγμα', 'Syntagma'],
    ['Μουσείο Ακρόπολης', 'museum', 'στο Μουσείο Ακρόπολης', 'the Acropolis Museum'],
    ['Ευαγγελισμός', 'station', 'στον Ευαγγελισμό', 'Evangelismos'],
    ['Μοναστηράκι', 'station', 'στο Μοναστηράκι', 'Monastiraki'],
    ['Εθνικό Αρχαιολογικό Μουσείο', 'museum', 'στο Αρχαιολογικό Μουσείο', 'the National Archaeological Museum'],
    ['Βικτώρια', 'station', 'στην πλατεία Βικτωρίας', 'Victoria Square'],
    ['Πλατεία Αττικής', '', 'στην πλατεία Αττικής', 'Attiki Square'],
    ['Πλατεία Αμερικής', '', 'στην πλατεία Αμερικής', 'Amerikis Square'],
    ['Θησείο', 'station', 'στο Θησείο', 'Thissio'],
    ['Κεραμεικός', 'station', 'στο Γκάζι, στο μετρό του Κεραμεικού', 'Gazi, by Kerameikos metro'],
    ['Μεταξουργείο', 'station', 'στο Μεταξουργείο', 'Metaxourgio'],
    ['Πανεπιστήμιο', 'station', 'στα Προπύλαια, στο Πανεπιστήμιο', 'the University, at Propylaia'],
    ['Μέγαρο Μουσικής Αθηνών', '', 'στο Μέγαρο Μουσικής', 'the Athens Concert Hall'],
    ['Εθνική Πινακοθήκη - Μουσείο Αλέξανδρου Σούτσου', '', 'στην Εθνική Πινακοθήκη', 'the National Gallery'],
    ['Ζάππειον Μέγαρο', '', 'στο Ζάππειο', 'Zappeion'],
    ['Βουλή των Ελλήνων', '', 'στη Βουλή', 'the Parliament'],
    ['Μουσείο Μπενάκη', 'museum', 'στο Μουσείο Μπενάκη', 'the Benaki Museum'],
    ['Παναθηναϊκό Στάδιο', '', 'στο Καλλιμάρμαρο', 'the Panathenaic Stadium', [37.9683, 23.7411], [37.9696, 23.7401]],
    ['Βαρβάκειος Αγορά', '', 'στη Βαρβάκειο Αγορά', 'the Varvakios Market'],
    ['Αμπελόκηποι', 'station', 'στους Αμπελοκήπους, στο μετρό', 'Ambelokipi metro'],
    ['Νέος Κόσμος', 'station', 'στον Νέο Κόσμο, στο μετρό', 'Neos Kosmos metro'],
    ['Πανόρμου', 'station', 'στην Πανόρμου, στο μετρό', 'Panormou metro'],
    ['Άγιος Νικόλαος', 'station', 'στον Άγιο Νικόλαο, στον ηλεκτρικό', 'Agios Nikolaos station'],
    ['Κάτω Πατήσια', 'station', 'στα Κάτω Πατήσια, στον ηλεκτρικό', 'Kato Patisia station'],
    ['Σταθμός Λαρίσης', 'station', 'στον Σταθμό Λαρίσης', 'Larissa Station'],
    ['Πεδίον Άρεως', 'park', 'στο Πεδίον του Άρεως', 'Pedion tou Areos park'],
    ['Δημοτική Αγορά Κυψέλης', '', 'στη Δημοτική Αγορά Κυψέλης', 'the Kypseli Municipal Market'],
    ['Πλατεία Εξαρχείων', '', 'στην πλατεία Εξαρχείων', 'Exarchia Square', [37.9863, 23.7346]],
    ['Πλατεία Μαβίλη', '', 'στην πλατεία Μαβίλη', 'Mavili Square'],
    ['Πλατεία Βαρνάβα', '', 'στην πλατεία Βαρνάβα, στο Παγκράτι', 'Varnava Square in Pangrati'],
    ['Πλατεία Κλαυθμώνος', '', 'στην πλατεία Κλαυθμώνος', 'Klafthmonos Square'],
    ['Πλατεία Δεξαμενής', '', 'στη Δεξαμενή, στο Κολωνάκι', 'Dexameni in Kolonaki', [37.9793, 23.7434]],
  ],
  /** Streets known for their tall trees. */
  tall: /^(Αθηνάς|Σταδίου|Πανεπιστημίου|Ακαδημίας|Πατησίων|Βασιλίσσης (Σοφίας|Αμαλίας|Όλγας)|Βασιλέως Κωνσταντίνου|Αλεξάνδρας)$/,
  /** Signs that tools/turn-signs.mjs would put up where they help nobody: at the first whoever obeyed it could not drive on, the second stands beside a bridge. */
  unsigned: [[8281.1, -4389.1], [-2167.5, -10612]],
  /** Roads whose two ways go up on the same bridge, with room between them on the map (tools/bridges.mjs). */
  joined: ['Περιφερειακή Δραπετσώνας'],
  /** Streets of the south that are bridges from one end to the other, though nothing passes under most of them (tools/viaducts.mjs), by the place halfway along each: Ηετιώνεια Ακτή above the port of Piraeus, with its slip roads. Photographs show it. */
  viaducts: [[-9500.6, 3489.3], [-9501.1, 3482], [-9863.4, 3578.1], [-9913.4, 3585], [-9847.8, 3584.4], [-9917.4, 3610.2], [-9912.8, 3592.6], [-9841.7, 3558.4]],
  /** The road to the departures of the airport is a bridge along the whole terminal: it stays one floor up from its first door to its last, above the one to the arrivals beside it. */
  level: ({ x, z }) => Math.hypot(x - 18600, z - 4340) < 270,
  /** Where the ground rises towards the end of such a bridge: kept so high above it the road went up the hill with the ground, and fell three metres over thirty right behind it, before the big bend and the tunnel of Δραπετσώνα (tools/viaducts.mjs).
      streets: by the place halfway along each, in the order in which one drives. through: places on them and how many metres above the ground the road is there, or null for as high as it was anyway; from one to the next it climbs or falls evenly. */
  grades: [
    { streets: [[-9863.4, 3578.1], [-9929.3, 3568.5], [-9955.5, 3552.5]], through: [[-9851, 3577.4, null], [-9916, 3577, 4.8], [-9968.2, 3544.1, 0.25], [-9979, 3537, 0]] },
    { streets: [[-9961, 3559.5], [-9936, 3573.5], [-9913.4, 3585]], through: [[-9979, 3551, 0], [-9917, 3583, 4.8], [-9897, 3588, null]] },
  ],
  /** One-way streets beside the ramp of an underpass that are wider in the map than what the ramp leaves of them, by the place halfway along each, and how many metres its wall takes from them on the left: the left lane of Χαμοστέρνας lay over the ramp under Πειραιώς,
      without a wall, and whoever went straight on in it fell into the tunnel. tools/dividers.mjs tells the lanes, tools/levels.mjs builds the wall. */
  besides: [[-3033.8, 778.4, 2.5], [-2361.2, 2749.4, 3.7], [-1880.5, 2274.3, 3.2], [-1192.4, 1614.4, 0.82], [-1313.7, 1711.5, 3.4], [-1081.7, 1948.5, 2.45], [-1108.8, 1918.8, 2.2], [-1223.6, 1925.4, 2.2], [-1197.8, 1823.8, 3.2], [-1529.1, -1367.7, 1.95], [-1679.3, -946.4, 1.45], [-1704.6, -942.5, 2.2], [-1423.3, -1177.9, 1.45], [-1951.3, -3385.1, 1.2], [-1483.4, -4681.5, 1.95], [-514.7, -4540.7, 3.2], [3546.1, -3173.1, 4.2], [3556.4, -3191.3, 4.4], [3625.9, -3309.1, 3.7], [1278.0, 9567.9, 1.45], [-8615.1, 4294.0, 1.45], [-1444.9, 7695.5, 1.7]],
  /** Streets of the centre that run under others which came only with the west (tools/unders.mjs), by the place halfway along each: both ways of Αθηνών under Θηβών. levels.json has them from OpenStreetMap.
      How long the ramps are before and behind it, metres, if they may not be as long as those of bridges.mjs: towards the city the side road comes so close that the wall would stand in its left lane. */
  unders: [[-4333.6, -2878.3], [-4340.2, -2865.4, [87, 67]],
    [-465.8, -6256.4], [-164.3, -6768.2, [110, 110]], [-171.6, -6798.2, [110, 110]]], // in the north: a slip road under the road to Λαμία, and both ways of that under Βρυούλων
  /** The bridge of Κύμης over the junction of Γαλάτσι with Καποδιστρίου and Εθνικής Αντιστάσεως, towards the city, comes down in the centre. */
  overs: [[3236.8, -6592.3]],
  /** Out of the city it stays up until it is over Περγάμου, and its slip road climbs to it: [metres along the street, metres up], again and again. */
  raised: [[3228.6, -6557.7, [0, 5.2, 93, 5.2]], [3269.9, -6619.4, [0, 5.2, 33, 5.2, 98.3, 0]], [3296.3, -6660.6, [-21.9, 5.2, 43.4, 0]], [3249, -6571, [-24.4, 0, 51.7, 5.2]], [3298.8, -6518.8, [73, 0, 149.1, 5.2]]],
  /** Junctions that stay on the ground although a ramp begins there (tools/meets.mjs): Φιλινού and Ευρυδάμαντος with Λαγουμιτζή, above its underpass. */
  meets: [[-1158, 1865], [-1152, 1871], [-1172, 1878]],
  /** Tunnels that go through a hill (tools/tunnels.mjs), each way by itself: the places halfway along its streets, in the order in which one drives, and between which two places the road runs straight. Those of Κερατσίνι and Δραπετσώνα,
      550 and 400 m long: Περιφέρεια Αττικής, technical data of its tunnels, 2020. */
  tunnels: [
    { streets: [[-10557.4, 2048.5], [-10729.5, 2432.1]], from: [-10606, 2083], to: [-10841, 2544] },
    { streets: [[-10720.6, 2446.9], [-10636.7, 2135.6]], from: [-10842, 2560], to: [-10618, 2110] },
    { streets: [[-10051.2, 3289], [-10091, 3088.4]], from: [-10048, 3341], to: [-10070, 3119] },
    { streets: [[-10100.8, 3095], [-10063.8, 3292.1]], from: [-10081, 3119], to: [-10060, 3339] },
  ],
  /** Avenues with a guard rail down the middle (tools/dividers.mjs), by what the map calls them, and what stands there: red and white with palms (1), plain steel (0), a hedge (16), where OpenStreetMap or photographs have one nearly all the way, or a wall of concrete (32). With 64 its kerb is yellow.
      fits: only where the island is wide enough, so that the lanes stay where they are, or give way by so many metres at most. bare: where on it nothing stands. */
  divided: [
    { name: /^Ανδρέα Συγγρού$/, kind: 1 },
    { name: /^(Λεωφόρος |Ακτή |Παλαιά |Παλαιά Λεωφόρος )?Ποσειδώνος$/, kind: 0 },
    { name: /^Βουλιαγμένης$/, kind: 0 },
    { name: /^Πειραιώς$/, kind: 0 },
    { name: /^Περιφερειακή Δραπετσώνας$/, kind: 0 },
    { name: /^Ηετιώνεια Ακτή$/, kind: 32, bare: (x) => x > -8800 }, // on the bridge and through the underpass, and steel from there to the church, as photographs show
    { name: /^Ηετιώνεια Ακτή$/, kind: 0, bare: (x) => x < -8800 },
    { name: /^Αλίμου$/, kind: 16 },
    { name: /^Αμφιθέας$/, kind: 16 },
    { name: /^Ελευθερίας$/, kind: 16 },
    { name: /^Αλεξάνδρας$/, kind: 16, fits: true, bare: (x) => x > 850 && x < 1000 }, // tiles and lamps there, as photographs show
    { name: /^Ηρώων Πολυτεχνείου$/, kind: 16 + 64, fits: 0.24, bare: (x, z) => x < 1400 || x > 2200 || z < 5235 || z > 6700 }, // the one of Ηλιούπολη, as photographs show: further north the map has hardly any room for it
    { name: /^$/, kind: 0, ramps: true }, // those where Συγγρού meets Ποσειδώνος (tools/delta.mjs)
  ],
  /** Cinemas under the open sky: they play in summer only. The map does not say which ones these are. */
  openAir: ['Σινέ Παρί', 'Ζέφυρος', 'ΒΟΞ', 'Παναθήναια', 'Cine Αθηναία', 'Σινέ Άνεσις (Θερινός)', 'Ελληνίς Cinemax', 'Όασις', 'Αλέκα', 'Cine Αργυρούπολη'],
  /** Open ground where others have been at work: the National Garden, the library of Gennadius with the schools beside it (grounds.js), and the old airport. tools/greens.mjs plants nothing there. */
  tended: (x, z) => SITE.some((r) => inside(r, x, z)) || [[-160, -60, 570, 680], [1078, -555, 1240, -305]].some(([w, n, e, s]) => x > w && x < e && z > n && z < s),
  /** On how many of the streets round a place there are wooden poles with cables (tools/poles.mjs, which says how that was counted). None in Πλάκα, Κολωνάκι and round Syntagma, where they lie under the street, and on all of them west of the Kifisos. */
  poles: (x, z, cls) => {
    const far = Math.hypot(x, z) / 1000;
    if (far < 1.1 || [KOLONAKI, PLAKA].includes(quarter(x, z))) return 0;
    return x < -4750 ? 1 : (far < 2 ? 0.35 : far < 4 ? 0.5 : 0.8) * (cls === 3 ? 1.6 : 1);
  },
  /** What is painted in the bus lanes. */
  buses: 'ΟΑΣΑ',
  /** How streets are marked and paved, for tools/lines.mjs. ground: what photographs of measured corners show of each arm: [street, x and z of the corner, { paving, guide: the strip for the blind, middle: the middle line, wear from 0 to 2,
      kerb: the side with a yellow line, island: a middle strip with a yellow kerb, edge: what stands along the kerb }], only what could be told for certain. avenues: what holds for a whole one. */
  ground, avenues: AVENUES,
  /** What stands on the islands of the avenues, for tools/islands.mjs. */
  islands: ISLANDS,
  metro: {
    /** Lines of every station, for the coloured stripe on its sign. Those not named are on line 2. */
    lines: {
      'Περισσός': [1], 'Άνω Πατήσια': [1], 'Άγιος Ελευθέριος': [1], 'Κάτω Πατήσια': [1], 'Άγιος Νικόλαος': [1], 'Βικτώρια': [1], 'Θησείο': [1], 'Πετράλωνα': [1],
      'Ταύρος-Ελευθέριος Βενιζέλος': [1], 'Καλλιθέα': [1], 'Αττική': [1, 2], 'Ομόνοια': [1, 2], 'Μοναστηράκι': [1, 3], 'Σύνταγμα': [2, 3], 'Ευαγγελισμός': [3], 'Μέγαρο Μουσικής': [3],
      'Αμπελόκηποι': [3], 'Πανόρμου': [3], 'Κατεχάκη': [3], 'Εθνική Άμυνα': [3], 'Κεραμεικός': [3], 'Ελαιώνας': [3],
      'Μανιάτικα': [3], 'Νίκαια': [3], 'Δημοτικό Θέατρο': [3], 'Πειραιάς': [1, 3], 'Φάληρο': [1], 'Μοσχάτο': [1],
    },
    line: [2],
    latin: { 'Σταθμός Λαρίσης': 'Larissa Station', 'Ταύρος-Ελευθέριος Βενιζέλος': 'Tavros', 'Θησείο': 'Thissio', 'Ομόνοια': 'Omonia', 'Αττική': 'Attiki' },
    short: { 'Ταύρος-Ελευθέριος Βενιζέλος': 'Ταύρος' },
    // Under the streets, but from the days of the old line: green iron railings instead of marble.
    old: new Set(['Βικτώρια', 'Ομόνοια', 'Αττική']),
    // Stations above the ground, or with a house of their own: no stairs in the pavement, only the sign by the door.
    house: new Set(['Θησείο', 'Πετράλωνα', 'Ταύρος-Ελευθέριος Βενιζέλος', 'Καλλιθέα']),
    // What already stands in the modelled squares (src/cities/athens/syntagma.js): lamps at the corners.
    posts: [-42, -26, 38, 54].flatMap((x) => [-15, 1].map((z) => [x, z])).concat([-30, -8, 18, 40].flatMap((x) => [-46, 32].map((z) => [x, z]))),
    // Line 1 comes out of the ground: stations with platforms on both sides of two tracks, in a cutting, or up on a wall.
    // up: metres from the street to the rails. t: the ways of the two tracks, p: of the platforms, gone: outlines on the map that these stand
    // for, hall: houses beside the tracks, ways or corners.
    open: {
      'Θησείο': { t: [[23200036, 23200035], [219293727, 219484466]], p: [194191467, 194191468], gone: ['w219293729'], hall: [[[-1241.5, -144.1], [-1240.4, -151.7], [-1226.2, -149.4], [-1227.4, -142.1]]], look: 'iron' },
      'Πετράλωνα': { t: [[23200029], [88213225]], p: [218656699, 218656700], gone: ['w218656682'], hall: [218656682] },
      'Ταύρος-Ελευθέριος Βενιζέλος': { t: [[23180531], [88213227]], p: [218656698], up: 4.6, island: true, gone: ['w218656683'] },
      'Καλλιθέα': { t: [[23180531], [217199194]], p: [217199198, 217199199], gone: ['w217199202', 'w217199205', 'w217199206', 'w217199207', 'w217199208'], look: 'towers' },
      'Αττική': { t: [[32225904, 1051862652], [82572005, 1051862651]], p: [82572013, 82572015], gone: ['w82572006', 'w292998816'], hall: [82572004, 292998816], look: 'arch' },
      'Άγιος Νικόλαος': { t: [[41804466], [82215212]], p: [82572008, 82572014], gone: ['r7388168', 'r7388169'] },
      'Κάτω Πατήσια': { t: [[82215218], [993478200]], look: 'vault' },
      'Άγιος Ελευθέριος': { t: [[42163734], [82213946]], p: [82215210, 82215217] },
      'Άνω Πατήσια': { t: [[42137749, 1051706431], [82214022, 1108033622]], p: [82215209, 82215215], up: 5.4 },
      'Περισσός': { t: [[41958161], [82213956]], p: [82215211, 82215219] },
    },
  },
  signs: {
    // What the boards point to: Greek, Latin, longitude, latitude, how it may be misspelt in the map
    places: {
      centre: ['Κέντρο', 'Centre', 23.7348, 37.9757, /^(Αθήνα|Κέντρο|Σύνταγμα|Ομόνοια)$/], piraeus: ['Πειραιάς', 'Pireas', 23.6465, 37.9430, /^Πειραι[άα]ς/], lamia: ['Λαμία', 'Lamia', 23.76, 38.16, /^Λαμ[ίι]α/],
      corinth: ['Κόρινθος', 'Korinthos', 23.55, 38.03, /^Κ[όο]ρινθο/], glyfada: ['Γλυφάδα', 'Glyfada', 23.7530, 37.8650, /^(Γλυφάδα|Άλιμος)/], kifisia: ['Κηφισιά', 'Kifisia', 23.8110, 38.0740, /^Κηφισι[άα]/],
      lavrio: ['Λαύριο', 'Lavrio', 23.90, 37.99, /^Λα[ύυ]ριο/], airport: ['Αεροδρόμιο', 'Airport', 23.9440, 37.9360, /Αεροδρ|Βενιζ[έε]λος/], aigaleo: ['Αιγάλεω', 'Egaleo', 23.6810, 37.9920, /^Αιγάλ/],
      peristeri: ['Περιστέρι', 'Peristeri', 23.6910, 38.0150, /^Περιστέρι/], patisia: ['Πατήσια', 'Patissia', 23.7370, 38.0280, /^Πατήσια/], ionia: ['Ν. Ιωνία', 'N. Ionia', 23.7550, 38.0400, /Ιων[ίι]α/],
      kallithea: ['Καλλιθέα', 'Kallithea', 23.7020, 37.9560, /^Καλλιθέα/], galatsi: ['Γαλάτσι', 'Galatsi', 23.7560, 38.0160, /^Γαλάτσι/], kesariani: ['Καισαριανή', 'Kesariani', 23.7680, 37.9680, /^Καισαριανή/],
      chalandri: ['Χαλάνδρι', 'Chalandri', 23.7990, 38.0210, /^Χαλάνδρι/], rafina: ['Ραφήνα', 'Rafina', 24.0060, 38.0220, /^Ραφήνα/],
    },
    // The avenues that have boards, and where one gets on them
    avenues: [
      [/Συγγρού$/, 'piraeus glyfada centre'], [/^(Λεωφόρος )?Κηφισίας$/, 'kifisia lamia centre'], [/Μεσογείων$/, 'lavrio airport centre'], [/^Πειραιώς/, 'piraeus centre'], [/^(28ης Οκτωβρίου|Πατησίων)/, 'patisia centre'],
      [/Βασιλίσσης Σοφίας$/, 'kifisia lavrio centre'], [/^Λεωφόρος Αθηνών$/, 'corinth centre'], [/Κηφισού$/, 'lamia piraeus'], [/Βουλιαγμένης$/, 'glyfada centre'], [/Αλεξάνδρας$/, 'kifisia lavrio patisia centre'], [/^Αχαρνών$/, 'lamia centre'],
      [/^Λιοσίων$/, 'lamia centre'], [/^Ιερά Οδός$/, 'aigaleo corinth centre'], [/^Λένορμαν$/, 'peristeri centre'], [/Βασιλέως Κωνσταντίνου$/, 'kifisia piraeus glyfada'], [/Αμαλίας$/, 'piraeus glyfada centre'], [/Γαλατσίου$/, 'galatsi patisia'],
      [/^Αθήνα - Θεσσαλονίκη/, 'lamia piraeus'], [/Ηρακλείου$/, 'ionia centre'], [/Καλλιρρόης$/, 'piraeus kallithea'], [/Θησέως$/, 'kallithea centre'],
    ],
  },
  /** Where districts of the south have their middle: Greek, Latin, longitude, latitude. The boards of the map (tools/signs.mjs) are older than the south and send everybody to Piraeus and Glyfada, past all of these: tools/avenues.mjs. */
  districts: [
    ['Ν. Σμύρνη', 'N. Smyrni', 23.7147, 37.9447], ['Π. Φάληρο', 'P. Faliro', 23.701, 37.931], ['Καλλιθέα', 'Kallithea', 23.702, 37.956], ['Μοσχάτο', 'Moschato', 23.681, 37.954], ['Ταύρος', 'Tavros', 23.696, 37.965], ['Δάφνη', 'Dafni', 23.737, 37.95],
    ['Αγ. Δημήτριος', 'Ag. Dimitrios', 23.734, 37.934], ['Ηλιούπολη', 'Ilioupoli', 23.76, 37.9315], ['Άλιμος', 'Alimos', 23.7237, 37.9105], ['Αργυρούπολη', 'Argyroupoli', 23.75, 37.904], ['Ελληνικό', 'Elliniko', 23.746, 37.893], ['Γλυφάδα', 'Glyfada', 23.753, 37.865],
    ['Πειραιάς', 'Pireas', 23.6465, 37.943], ['Νίκαια', 'Nikea', 23.646, 37.966], ['Κερατσίνι', 'Keratsini', 23.62, 37.963], ['Δραπετσώνα', 'Drapetsona', 23.625, 37.948], ['Ρέντης', 'Rentis', 23.668, 37.962],
  ],
  /** Places that every driver has to find, and where those come from who look for them beyond the districts above: tools/avenues.mjs puts up boards where one turns off for them and the map has none. */
  guides: [['Πειραιάς', 'Pireas', 23.6465, 37.943, 900, Infinity], ['Λιμάνι', 'Port', 23.6446, 37.9443, 100, 3000]],
  outskirts: [[23.758, 37.988], [23.747, 37.967], [23.739, 38.002], [23.692, 38.013], [23.728, 38.013], [23.767, 37.968], [23.678, 37.987], [23.8, 38.02]],
  /** The board on Syngrou before the last way across to the other side: it goes under the avenue and round, too far for the rule there, but there is no other. */
  across: { '-2800 3248': 'Ν. Σμύρνη' },
  /** Paved places that the map leaves blank: the marble court behind the gate of the First Cemetery. */
  courts: [[[61, 1216], [48, 1224], [50, 1231], [57.5, 1231], [84, 1301], [88, 1302], [127, 1267], [101, 1232], [106, 1220], [100, 1207], [114, 1201], [110, 1192], [78, 1208]]],
  /** Where the big streets have their green together and stand in each other's way: tools/swaps.mjs. Of the 45 junctions with the longest waits in the traffic model these sixteen get much better:
      together 33 % more cars get through, and waits of over a minute fall by 40 %, those of over two minutes by 63 %. */
  swaps: [
    [-5356, 2310, 'Πειραιώς'], [-5454, 889, 'Αγίας Άννης'], [-6714, 1328, 'Στρατηγού Μακρυγιάννη'], [1674, 7710, 'Αργυρουπόλεως'], [2068, 10671, 'Ανδρέα Παπανδρέου'],
    [2067, 10638, 'Ανδρέα Παπανδρέου'], [-5762, 3407, 'Εθνάρχου Μακαρίου'], [826, 4542, 'Βουλιαγμένης'], [-1394, 1577, 'Ν. Π. Δημητρακοπούλου'], [-2113, 4742, 'Λέσβου'],
    [-2284, -4819, 'Αγίου Φανουρίου'], [-2270, -4850, 'Αγίου Φανουρίου'], [-152, 7574, 'Αλίμου'], [-1778, -972, 'Κωνσταντινουπόλεως'], [3410, -2983, 'Κηφισίας'],
    [854, 6712, 'Βουλιαγμένης'], [-117, 944, 'Βουλιαγμένης'], [-7680, 3039, 'Αλιπέδου'],
    [-953, 7591, 'Αλίμου'], [-367, -5889, 'Στρατηγού Μακρυγιάννη'], // found later in the same way: waits of over a minute 406 -> 117 in ten evenings and mornings, 15 % more cars
    [854, 5337, 'Βουλιαγμένης'], [-6455, 3490, 'Τζαβέλλα'], [-1467, 2865, 'Εφέσου'], [-1448, 2880, 'Ελευθερίου Βενιζέλου'], [-1434, 2880, 'Εφέσου'], [-1443, 2856, 'Ελευθερίου Βενιζέλου'],
    [4542, -2768, 'Μεσογείων'], [-8438, 1201, 'Τζαβέλλα'], [-327, -5608, ''], // six more junctions of 40, checked in the same way: 1086 -> 477, and waits of over two minutes 188 -> 3
    [-312, -1743, 'Πατησίων'], [-288, -1767, ''], [-7380, 3012, 'Δημοσθένους Ομηρίδου Σκυλίτση'], [-708, -1533, 'Αχαρνών'], [1088, 1092, 'Αλκέτου'], // where drivers of the game stood for minutes on 27 Dec 2026: 1259 -> 508, over two minutes 243 -> 51, and 13 % more cars
    [867, 6685, 'Ανεξαρτησίας'], // the junction of Βουλιαγμένης that was still the worst of all: 431 -> 303, over two minutes 68 -> 40, 8 % more cars
    [976, -60, 'Βασιλίσσης Σοφίας'], [971, -35, 'Ριζάρη'], [937, -44, 'Βασιλίσσης Σοφίας'], [-25, -2794, 'Φωκίωνος Νέγρη'], [-741, 2109, 'Ρουμπέση'], // where drivers stood on the evening of 27 Dec: 570 -> 299 in ten hours of the day, over two minutes 70 -> 11
    [-4316, -2882, 'Αθηνών'], [-4324, -2873, ''], // the side road of Αθηνών and its turn to the left had green together with Θηβών, which they cross: a player asked why nobody minds the lights there (30 Dec 2026). Waits of over a minute at six hours of the day: 589 -> 286, 16 % more cars
  ],
  /** Junctions where some turn off by an arrow of their own: seconds of a whole round, and all their streets: name, where its first car waits, when it is green, and when those who turn left are.
      OpenStreetMap knows the lanes and not the seconds: these are those of the traffic model with the fewest waits. */
  turns: [
    { round: 74, streets: [['Αρδηττού', -107, 917, [0, 39], [0, 12]], ['Καλλιρόης', -139, 932, [17, 39]], ['Αθανάσιου Διάκου', -132, 901, [44, 69]], ['Βουλιαγμένης', -117, 944, [44, 69]]] },
    // of 80 junctions where a lane that only turns left meets oncoming cars the only ones that gain by an arrow, at eight hours of the day: at the others up to a quarter more waiting
    { round: 60, streets: [['Παλαμηδίου', -1495, -1524, [14, 30]], ['Πέτρας', -1498, -1508, [35, 55]], ['Παλαμηδίου', -1513, -1512, [0, 30], [0, 9]]] },
    { round: 66, streets: [['Υψηλάντου', -951, 6202, [45, 61]], ['Θεομήτορος', -962, 6186, [0, 25], [0, 10]], ['Μενελάου', -943, 6173, [45, 61]], ['Θεομήτορος', -941, 6186, [15, 40], [30, 40]]] },
    { round: 66, streets: [['Αχιλλέως', -3791, 2891, [39, 61]], ['Ελευθερίου Βενιζέλου', -3809, 2890, [0, 34], [0, 10]], ['Ελευθερίου Βενιζέλου', -3807, 2859, [15, 34]]] },
    { round: 60, streets: [['Αυξεντίου Παλληκαρίδη', -10526, 1773, [35, 55]], ['Δημοκρατίας', -10529, 1779, [0, 30], [0, 9]], ['Ακτή Ιωνίας', -10541, 1822, [35, 55]], ['Δημοκρατίας', -10577, 1767, [14, 30]]] },
    { round: 66, streets: [['Παράδρομος Λεωφόρου Βουλιαγμένης', 820, 6149, [0, 34]], ['Θεσσαλίας', 810, 6159, [39, 61]], ['Βουλιαγμένης', 852, 6171, [15, 34]], ['Παράδρομος Λεωφόρου Βουλιαγμένης', 863, 6170, [15, 34]], ['Παπαναστασίου Αλεξ.', 874, 6159, [39, 61]], ['Βουλιαγμένης', 832, 6148, [0, 34], [0, 10]]] },
    { round: 66, streets: [['Σαχίνη', -873, -1491, [15, 34]], ['Λιοσίων', -867, -1498, [39, 61]], ['Σουρμελή', -844, -1488, [0, 34], [0, 10]]] },
  ],
  wild: {
    suburbs: -4800, // west of this are Piraeus and its workshops, where a small empty place is a yard
    port: [[-8600, 3300, 1150], [-9700, 3400, 900], [-10500, 2500, 1300]], // here it is all concrete: x, z, how far around
  },
  boats: {
    // Where the large yachts are, and the port, where nobody moors a small boat: x, z, how far around; and at which share of the quays there are none
    rich: [[-4600, 4830, 420, 0.6], [-7560, 4330, 330, 0.8]],
    port: [-8700, 3200, 900],
  },
  /** The famous houses: its own list in famous.mjs, and that of the south in seaside.mjs. */
  landmarks: null,
};
