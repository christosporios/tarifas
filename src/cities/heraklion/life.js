// What stands and who is about in the streets of Heraklion, for src/street, which knows it as LOOK.life. World metres.
// Places follow the streets and squares of the map: Eleftheriou Venizelou (the Lions), Eleftherias, Kornarou, Kallergon,
// Daskalogianni, Agios Titos, Kalokairinou, Kountourioti, 1866, Dedalou, Kalokairinou, 25 Avgoustou and the harbour front.
/** Visitors at the Venetian harbour quay by Nearchou, looking north to Koules: [who, x, z, heading, what they hold, pose]. */
const HARBOUR = [333, -400];
const visitors = [
  ['guest', 326, -400, -1.3, 'phone', 'hold'],
  ['guest', 330, -396, -1.1],
  ['guest', 334, -402, -1.35, 'zoom', 'hold'],
  ['guest', 338, -397, -1.2, 'phone', 'hold'],
  ['guest', 342, -404, -1.4],
  ['guest', 346, -399, -1.05, 'zoom', 'hold'],
  ['guest', 349, -407, -1.45, 'phone', 'hold'],
  ['guest', 340, -409, -1.5, 'zoom', 'hold'],
];

export default {
  /** Circles, x, z and metres, in which nothing is put up: the Morosini Fountain and the heart of the Lions square. */
  kept: [[0, 0, 14], [19, -18, 10]],
  /** Tables of cafés on the open ways: x, z, how many. Where there is room is seen there and then. */
  cafes: [
    [-12, -38, 6], // Eleftheriou Venizelou, west side by Enetiko
    [30, -34, 5], // Eleftheriou Venizelou, 25 Avgoustou corner by the edition
    [52, -62, 6], // Kallergon Square
    [132, -88, 5], // Agios Titos and Caffe Gioia
    [84, -112, 5], // 25 Avgoustou, north end
    [140, -386, 5], // 25 Avgoustou, south end by the 18 Angels
    [-226, -292, 5], // Kalokairinou street, 4all
    [-162, -322, 5], // Kalokairinou Square
    [62, 256, 5], // 1866 street by Dandali and Kornarou
    [24, 140, 5], // Central Market and 1866
    [195, 160, 5], // Daskalogianni Square
    [112, 492, 4], // Averof and Smart Coffee
    [146, -8, 5], // Korai and Milatou, My baccara
    [207, 14, 5], // Korai, Stone and La Brasserie
    [246, -86, 5], // Meramvelou, Fix
    [108, -292, 5], // Agios Dimitrios Square and 25 Avgoustou
    [68, -430, 5], // Sofokli Venizelou, harbour front
    [350, -414, 4], // Marina Cafe on the Venetian harbour quay
    [252, 160, 4], // Eleftherias Square, ML Espresso Bar
    [-143, -118, 4], // Chandakos and Evgenikou, old town west
    [-300, 95, 4], // Agiou Mina, Coffee Island and Mavros Katis
    [-175, 215, 4], // Feraiou square side, Black Drop and Giko
  ],
  /** Who sells something at the kerb: koulouria all year, roast chestnuts in the cold months, lottery tickets. */
  hawkers: [
    // koulouri
    [16, 302, 'koulouri'], // Kornarou Square
    [110, 284, 'koulouri'], // Averof and 25 Avgoustou junction
    [240, 240, 'koulouri'], // Averof by Eleftherias Square
    [320, 80, 'koulouri'], // Daskalogianni and Dikaiosynis
    [300, -360, 'koulouri'], // Nearchou by Kountourioti Square
    [-180, -343, 'koulouri'], // Kalokairinou Square and Sofokli Venizelou
    [137, -430, 'koulouri'], // 25 Avgoustou south and 18 Angels
    [749, -21, 'koulouri'], // KTEL port bus station
    // brazier: chestnuts from October to February
    [80, 140, 'brazier'], // Central Market and 1866
    [60, 291, 'brazier'], // Kornarou Square
    [260, 220, 'brazier'], // Averof, south of Eleftherias Square
    [340, -385, 'brazier'], // Nearchou on the Venetian harbour front
    [720, 20, 'brazier'], // KTEL port bus station
    // lottery
    [-6, 322, 'lottery'], // Kornarou Square, west ring
    [270, 250, 'lottery'], // Anopoleos, south of Eleftherias
    [300, 45, 'lottery'], // Idomeneos
    [330, -350, 'lottery'], // Nearchou by Kountourioti Square
    [620, -40, 'lottery'], // Ikarou
  ],
  /** Pigeons, and how many. */
  flocks: [
    [-12, -30, 30], // Eleftheriou Venizelou (Lions)
    [300, 175, 28], // Eleftherias Square
    [60, -64, 24], // Kallergon Square
    [212, 148, 30], // Daskalogianni Square
    [30, 290, 20], // Kornarou Square
    [138, -106, 22], // Agios Titos
    [-163, -320, 22], // Kalokairinou Square
    [255, -338, 22], // Kountourioti Square
    [333, -403, 22], // Venetian harbour quay by Nearchou
    [138, -425, 20], // 18 Angels Square
    [2305, -238, 18], // Agios Nikolaos Square, Nea Alikarnassos
    [831, 1794, 18], // Panagouli Square, Pateles
    [116, 1511, 18], // Atsalenio Square
  ],
  /** Dogs on quiet pavements away from the big junctions: x, z; their exact spot is found about there. */
  dogs: [
    [-112, -40], // Vourvachon, old town west
    [-70, -150], // Kydonias and Chortatson
    [0, -200], // Theotokopoulou, south of the centre
    [190, 205], // Zografou, south-east of Daskalogianni
    [280, 300], // Anopoleos and Pediados
    [530, 1624], // Paraskevopoulou, Analipsi
  ],
  /** Where the few stand every day who march for sleep: at the Morosini Fountain. */
  sleep: [0, 0],
  /** Those on duty or waiting somewhere (guards.js): hours, how many on a strong and on a weak machine. */
  posts: [
    { list: visitors, x: HARBOUR[0], from: [-409, -396], hours: [8.5, 21.5], many: [8, 4], steps: [] },
  ],
  evzones: false,
  /** Fireworks at the turn of the year: two places, x, z, and how high the top is. */
  rockets: [[300, -450, 1], [2700, 4500, 98]],
  december: null,
  /** Christmas (xmas.js), from 24 December to 6 January. */
  xmas: {
    /** The large trees: x, z, how large (1 is eighteen metres). The first is the one on Eleftheriou Venizelou Square. */
    trees: [
      [-10, -25, 1], // Eleftheriou Venizelou (Lions), kept as it was
      [305, 188, 1], // Eleftherias Square, south open part clear of the plane trees
      [63, -59, 0.75], // Kallergon Square
      [215, 144, 0.8], // Daskalogianni Square
      [-154, -320, 0.7], // Kalokairinou Square
      [255, -339, 0.7], // Kountourioti Square
      [831, 1794, 0.75], // Panagouli Square, Pateles
      [2320, -150, 0.75], // Agios Nikolaos Square, Nea Alikarnassos
    ],
    known: 1, // so many of them stand on the map that everybody has
    /** Wooden soldiers four metres tall, about the first tree, with their backs to it. */
    nutcrackers: [[-20, -30, 1], [-5, -33, 1], [2, -25, 1], [-6, -13, 1]],
    boat: null, // no verified floating Christmas display in Heraklion
    /** [name, x, z, reach, figure, metres from one lamp to the next, { side, wire }]: wires of bulbs across the streets that have them. */
    streets: [
      ['Επιμενίδου', 429.5, -219.5, 360, 'star', 34],
      ['Ιδομενέως', 293.1, -82.9, 260, 'bell', 34],
      ['Δικαιοσύνης', 335, 67.9, 80, 'star', 30],
      ['Έβανς', 107.6, 314, 400, 'flake', 38],
      ['Αβέρωφ', 339.5, 204.8, 320, 'star', 40],
      ['Δημοκρατίας', 339.5, 204.8, 700, 'ship', 44],
      ['Ικάρου', 378.6, 79.4, 400, 'flake', 42],
      ['Εθνικής Αντιστάσεως', 829.4, -163.6, 700, 'star', 46],
      ['Μεραμβέλου', 449.6, -89.1, 320, 'bell', 34],
    ],
    southern: [],
    own: [], // figures made only for this city (fir.js)
    /** Walker streets, which are not carriageways: [[ax, az], [bx, bz], figure, { side, wire }?]. */
    strolls: [
      [[120.2, -277.2], [142.8, -400.1], 'star'], // 25 Avgoustou, south
      [[45.3, -0.1], [131.9, 33.7], 'star'], // Dedalou, west
      [[145.4, 38.6], [225.4, 60.6], 'bell'], // Dedalou, east
      [[15.1, 78.2], [28.7, 192.6], 'star'], // 1866
      [[-71.8, 10.2], [-136.6, 22.9], 'flake'], // Kalokairinou, east
      [[-136.6, 22.9], [-206.8, 38.7], 'star'], // Kalokairinou, middle
      [[-206.8, 38.7], [-276.3, 63.8], 'bell'], // Kalokairinou, west
      [[222.4, -143.7], [144.7, -91.1], 'star'], // Agiou Titou
      [[254, 116.3], [50.8, 55.4], 'bell'], // Dikaiosynis
      [[107, 271], [64.1, 131.5], 'flake'], // Evans, north
      [[60.8, 121.6], [48.6, 88.7], 'flake'], // Evans, south
      [[101.9, -161.4], [120.2, -277.2], 'star'], // 25 Avgoustou, middle
      [[75.7, -81.4], [100.3, -153.3], 'bell'], // 25 Avgoustou, north
      [[134.3, -18.2], [203.8, 16.1], 'bell'], // Korai
    ],
    /** Streets too wide for a wire, and the coast: figures stand on the lamps. */
    lamps: {
      'Δημοκρατίας': 'ship', 'Ικάρου': 'flake', 'Εθνικής Αντιστάσεως': 'star', 'Αβέρωφ': 'star', 'Έβανς': 'bell',
      'Επιμενίδου': 'star', 'Ιδομενέως': 'bell', 'Δικαιοσύνης': 'star', 'Μεραμβέλου': 'flake', 'Πλατεία Κορνάρου': 'bell',
    },
    coast: { 'Σοφοκλή Βενιζέλου': 'ship', 'Νεάρχου': 'ship' },
    /** Streets whose trees have bulbs round their trunks. */
    wound: ['Δημοκρατίας', 'Εθνικής Αντιστάσεως', 'Ικάρου', 'Επιμενίδου', 'Ιδομενέως', 'Δικαιοσύνης', '25ης Αυγούστου', 'Καλοκαιρινού'],
    /** Open paved squares, where a small tree as tall as somebody is put up. */
    squares: [
      [-10, -23], // Eleftheriou Venizelou (Lions)
      [63, -59], // Kallergon Square
      [215, 144], // Daskalogianni Square
      [299, 171], // Eleftherias Square
      [13, 287], // Kornarou Square
      [-163, -321], // Kalokairinou Square
      [255, -339], // Kountourioti Square
      [90, -296], // Agios Dimitrios Square
      [136, -108], // Agios Titos
      [-222, 228], // Riga Feraiou Square
    ],
    /** Neighbourhood squares, parks and plazas. */
    plazas: [
      [-343, -210], // Nearchou Square
      [-764, -129], // Aivalioti Square
      [-118, 284], // Arkadiou Square
      [24, 469], // Romanos Square
      [179, 660], // Cyprus Square
      [580, 305], // Analipseos Square
      [831, 1794], // Panagouli Square, Pateles
      [116, 1511], // Atsalenio Square
      [2320, -150], // Agios Nikolaos Square, Nea Alikarnassos
      [-20, 2177], // Sinan Square
      [26, -124], // El Greco Park
    ],
  },
};
