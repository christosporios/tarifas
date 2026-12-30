// What stands and who is about in the streets of Athens, for src/street, which knows it as LOOK.life. World metres.
import { NEWS, PALMS, STAFF, STEPS, TOMB, VISIT, WATCH } from '../../street/drill.js';
import { LANES, QUEUE, SAILS } from './port.js';
import SELDOM from './seldom-map.js';

export default {
  /** Circles, x, z and metres, in which nothing is put up: the fountain of Syntagma. */
  kept: [[8, -7, 16.5]],
  /** Squares with the tables of a café: x, z, how many. Where exactly they have room is seen there and then, and so for all that follows. */
  cafes: [[-27, -1201, 6], [568, -335, 5], [-1191, -208, 5], [-795, -139, 6], [720, 1109, 5], [1885, -799, 5], [-338, -466, 4], [-20, -20, 4], [-398, -1950, 5], [-136, -2950, 5], [-2106, -337, 6], [280, -2806, 4], [-1190, -1151, 4], [-676, -548, 3]],
  /** Who sells something at the kerb: koulouria, roast chestnuts in the cold months, lottery tickets. Most of the chestnuts are where cabs wait for a light, some metres before it, because only there does one stop beside them. */
  hawkers: [[79, 1, 'koulouri'], [-610, -984, 'koulouri'], [-795, -139, 'koulouri'], [1078, -79, 'koulouri'], [-162, -535, 'koulouri'], [-398, -1950, 'koulouri'], [2010, -1298, 'koulouri'], [-61, 40, 'brazier'], [-770, -170, 'brazier'], [-300, -430, 'brazier'], [560, -120, 'brazier'], [-580, -960, 'lottery'], [-330, -490, 'lottery'], [-700, -500, 'lottery'], [30, 60, 'lottery'], [-2090, -330, 'brazier'],
    [-40, -103, 'brazier'], [600, 505, 'brazier'], [-660, -602, 'brazier'], [1935, -768, 'brazier'], [-1176, -210, 'brazier'], [-500, -840, 'brazier'], [732, 1109, 'brazier'], [-139, 907, 'brazier'], [-385, -1952, 'brazier'],
    [-3466, 2596, 'brazier'], [-7728, 3606, 'brazier'], [1636, 12690, 'brazier']], // Kallithea, Piraeus, Glyfada
  /** Pigeons, and how many. */
  flocks: [[8, 26, 34], [-12, 14, 22], [-795, -100, 30], [-620, -700, 34], [-610, -984, 24], [-338, -466, 22], [-27, -1190, 24], [-398, -1950, 26], [-676, -548, 16], [-162, -535, 20], [720, 1109, 18], [-1191, -208, 18]],
  /** Where an odd scene may be, a few times a day in all of the city: src/street/seldom.js. */
  seldom: SELDOM,
  dogs: [[30, 22], [-20, -30], [-40, -1190], [-330, -470], [-10, 300], [-780, -110], [-1180, -215]],
  /** Where the few stand every day who march for sleep: at Propylaia. */
  sleep: [-162, -535],
  /** Those who are on duty or wait somewhere (guards.js). from: from which z to which it reaches along its x; hours: when those are there who are not on duty; many: how many of them, on a strong and on a weak machine. */
  posts: [
    { list: STAFF, x: 474, from: [200, 335], hours: NEWS, many: [9, 3], steps: STEPS },
    { list: WATCH, x: TOMB.x, from: [TOMB.z, TOMB.z], hours: VISIT, many: [9, 2], steps: [] },
    { list: PALMS, x: 68, from: [170, 170], hours: [7.5, 19.7], many: [6, 2], steps: [] },
    { list: QUEUE, x: LANES.x[0], from: [2950, 3080], hours: SAILS, many: [19, 6], steps: [] },
  ],
  /** The Presidential Guard (evzones.js, drill.js). */
  evzones: true,
  /** From where the turn of the year is shot into the sky, both at once: the Acropolis and Lycabettus. x, z, and how high the top is. */
  rockets: [[-690, 440, 134], [740, -740, 272]],
  /** All of December in Syntagma: the boat, as near as there is room to the first place within the box [x from, to, z from, to], and bulbs from lamp to lamp. */
  december: {
    boat: [34, 10], box: [-30, 52, -34, 46],
    posts: [[-42, -15], [-26, -15], [-42, 1], [-26, 1], [38, -15], [54, -15], [38, 1], [54, 1], [-30, -46], [-8, -46], [18, -46], [40, -46], [-30, 32], [-8, 32], [18, 32], [40, 32]],
    pairs: [[0, 1], [2, 3], [0, 2], [1, 3], [4, 5], [6, 7], [4, 6], [5, 7], [8, 9], [9, 10], [10, 11], [12, 13], [13, 14], [14, 15], [3, 12], [7, 15], [4, 11], [1, 8]],
  },
  /** Christmas (xmas.js), from 24 December to 6 January. */
  xmas: {
    // The large trees: x, z, how large (1 is eighteen metres). The first is that of Syntagma, on the axis of the fountain, in the ring of garlands.
    // The next is on the first round square of the Πεδίον του Άρεως, where the Christmas village of the region is. In the south: the one before the theatre of Piraeus, which is fifteen metres high there too, and those on the main square of Nea Smyrni and on Esperidon in Glyfada
    trees: [[46, -6, 1], [83, -1929, 0.9], [-7713, 3576, 0.85], [-1777, 3017, 0.7], [1751, 12649, 0.72]],
    known: 2, // so many of them stand on the map that everybody has
    nutcrackers: [], // x, z, how large: they stand about the first tree, with their backs to it
    boat: [-7497, 4030, -0.8, 2.1], // Piraeus lights up a sailing boat by the water of Pasalimani: x, z, heading, how large
    // [name, x, z, how far around there it is this street, figure, metres from one to the next, { side: which hang to either side of it, wire: 'blue' for blue bulbs }]
    streets: [
      ['Σταδίου', -300, -480, 700, 'star', 38], ['Πανεπιστημίου', -230, -560, 800, 'ship', 42], ['Μητροπόλεως', -330, 20, 420, 'bell', 34], ['Βουκουρεστίου', 230, -300, 420, 'star', 30],
      ['Καραγιώργη Σερβίας', -150, -80, 300, 'flake', 34], ['Σκουφά', 420, -560, 500, 'flake', 34], ['Τσακάλωφ', 560, -430, 400, 'star', 32], ['Πατριάρχου Ιωακείμ', 900, -330, 600, 'bell', 34], ['Κανάρη', 370, -330, 300, 'star', 34], ['Σόλωνος', 300, -560, 400, 'star', 40],
      ['Ακαδημίας', 0, -650, 900, 'flake', 46], ['Αιόλου', -600, -300, 900, 'star', 30], ['Αθηνάς', -760, -450, 700, 'star', 40], ['Πατησίων', -420, -1700, 2200, 'ship', 60],
      ['Φωκίωνος Νέγρη', 98, -2814, 500, 'star', 36], ['Κυψέλης', 250, -2500, 900, 'bell', 50], ['Αγίου Μελετίου', -900, -2500, 1300, 'flake', 60], ['Υμηττού', 1500, 900, 1300, 'star', 50], ['Ευφρονίου', 1500, 0, 700, 'bell', 50], ['Πανόρμου', 2400, -1700, 900, 'star', 50], ['Βεΐκου', -300, 1500, 900, 'bell', 50],
    ],
    // the same in the southern suburbs, on the map that has them: Piraeus, Nea Smyrni, Kallithea, Palaio Faliro, Alimos, Glyfada
    // The village in the Πεδίον του Άρεως: its big wheel where Μαυροματαίων meets Αλεξάνδρας, before the king on his horse (x, z, and which way its axle does not point), wooden stalls along the paths behind it,
    // and arches of light over the one to the tree. Where in the park each thing is: what the papers wrote of it in December 2026. The rest is put where the trees of the map leave room
    village: {
      wheel: [-163.5, -1809.5, 0.995],
      arches: [[-97.8, -1844.6, -0.41], [-89.5, -1848.2, -0.41], [-80.3, -1852.2, -0.41], [-71.2, -1856.2, -0.41], [-62.9, -1859.8, -0.41], [-53.8, -1863.8, -0.41], [-45.5, -1867.5, -0.41], [-36.4, -1871.5, -0.41], [-28.1, -1875.1, -0.41], [-19, -1879.1, -0.41], [-8.9, -1883.5, -0.41], [-0.6, -1887.1, -0.41], [8.5, -1891.1, -0.41], [16.8, -1894.7, -0.41], [25.9, -1898.7, -0.41]],
      huts: [[-146.5, -1804, -1.97], [-149.1, -1812.8, 1.17], [-141.9, -1805.9, -1.97], [-144.8, -1815.5, 1.17], [-137.3, -1807.8, -1.97], [-139.9, -1816.7, 1.17], [-132.6, -1809.8, -1.97], [-133.8, -1820.2, 1.17], [-127.7, -1811, -1.97], [-120.4, -1814.1, -1.97], [-111.4, -1818.7, -1.97], [-96.8, -1840, -1.98], [-99.9, -1849.6, 1.16], [-91.9, -1841.3, -1.98], [-95, -1850.8, 1.16], [-87.7, -1844, -1.98], [-90.8, -1853.6, 1.16], [-83.1, -1846, -1.98], [-85.9, -1854.8, 1.16], [-78.5, -1848, -1.98], [-81.3, -1856.8, 1.16], [-73.6, -1849.3, -1.98], [-76.7, -1858.8, 1.16], [-72.1, -1860.8, 1.16], [-65.7, -1853.6, -1.98], [-64.8, -1864.1, 1.16], [-61.1, -1855.6, -1.98], [-60.5, -1866.8, 1.16], [-56.5, -1857.6, -1.98], [-55.6, -1868.1, 1.16], [-48.3, -1861.2, -1.98], [-51.4, -1870.8, 1.16], [-43.7, -1863.2, -1.98], [-46.5, -1872.1, 1.16], [-41.9, -1874.1, 1.16]], // x, z, where they look
    },
    own: ['wheelframe', 'wheelrim', 'gondola', 'hut0', 'hut1', 'arch'], // figures and wires that are made for this city alone: `own` in src/street/fir.js
    southern: [
      ['Ηρώων Πολυτεχνείου', -7860, 3820, 700, 'ship', 50], ["Βασιλέως Γεωργίου Α'", -7650, 3640, 500, 'star', 44], ['Δευτέρας Μεραρχίας', -7930, 3910, 400, 'bell', 44], ['Χαριλάου Τρικούπη', -7850, 4080, 600, 'flake', 48], ['Γρηγορίου Λαμπράκη', -7200, 3470, 900, 'star', 50], ['Σωτήρος Διός', -7500, 3910, 500, 'bell', 30],
      ['Αγίας Φωτεινής', -1600, 3180, 300, 'star', 32], ['Δαβάκη', -2460, 3820, 300, 'bell', 40], ['Αγίου Αλεξάνδρου', -3600, 5200, 800, 'star', 48], ['Καλαμακίου', -1570, 6600, 900, 'flake', 60],
      ['Λαζαράκη', 1270, 12730, 900, 'bell', 48], ['Κύπρου', 1500, 12550, 800, 'ship', 55], ['Ζησιμοπούλου', 1680, 12700, 400, 'flake', 40], ['Γρηγορίου Λαμπράκη', 1700, 12600, 700, 'star', 55],
    ],
    strolls: [[[-84, -20], [-625, -112]]], // Ermou: for walkers, so it is not among the roads
    lamps: { 'Βασιλίσσης Αμαλίας': 'star', 'Βασιλίσσης Σοφίας': 'flake', 'Πανεπιστημίου': 'star', 'Σταδίου': 'bell', "Βασιλέως Γεωργίου Α'": 'star', 'Όθωνος': 'star', 'Ανδρέα Συγγρού': 'star' }, // streets too wide for a wire
    coast: { 'Ποσειδώνος': 'star', 'Ακτή Μιαούλη': 'ship', 'Ακτή Ποσειδώνος': 'ship', 'Ακτή Τζελέπη': 'ship', 'Ακτή Κονδύλη': 'star', 'Ακτή Μουτσοπούλου': 'ship', 'Ακτή Αλέξανδρου Κουμουνδούρου': 'ship', 'Ελευθερίου Βενιζέλου': 'flake', 'Δημάρχου Άγγελου Μεταξά': 'star', 'Ηρώων Πολυτεχνείου': 'ship', 'Γρηγορίου Λαμπράκη': 'bell' },
    wound: ['Δημάρχου Άγγελου Μεταξά', 'Λαζαράκη', 'Κύπρου', 'Ζησιμοπούλου', 'Πλατεία Εσπερίδων', 'Πλατεία Νυμφών', 'Ακτή Αλέξανδρου Κουμουνδούρου', 'Ακτή Μουτσοπούλου', 'Αγίας Φωτεινής'], // bulbs round the trunks
    squares: [[568, -335], [-1191, -208], [-795, -139], [720, 1109], [1885, -799], [-338, -466], [-398, -1950], [-136, -2950], [280, -2806], [-610, -984], [-676, -548]],
    plazas: [[-7500, 3925], [-7455, 4035], [-1483, 3136], [-1805, 3034], [-2198, 2941], [1876, 4832], [399, 5962], [2247, 9188], [1724, 12651], [1861, 12821], [1775, 12356]], // in the south
  },
};
