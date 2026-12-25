// The parts of town that one knows without reading a street sign, and what makes them look it. Used by the workers, the walls and the people on the pavement.
// Everything follows from the place and the house's own number, so that everybody sees the same. Nothing here is downloaded, and nothing needs a draw call of its own:
// it goes into the props and the signs of the piece it stands in. Pictures: quarter-pictures.js.
import { rnd } from '../../tools/grid.mjs';
import { layer } from './grounds.js';

// Corners in world metres, along the streets where Athenians would say that one ends and the next begins.
const RINGS = [
  [], // 0: anywhere else
  // Εξάρχεια: Στουρνάρη, Σόλωνος, Ιπποκράτους, round Λόφος του Στρέφη and back over Μετσόβου
  [[-320, -1321], [-255, -1247], [-233, -1176], [24, -777], [448, -1040], [545, -1200], [499, -1401], [330, -1500], [188, -1500], [70, -1640], [-70, -1670], [-190, -1600]],
  // Κολωνάκι: Ακαδημίας, Ομήρου, Σίνα, the foot of Λυκαβηττός, Γενναδίου, Βασιλίσσης Σοφίας
  [[248, -62], [212, -282], [128, -425], [196, -510], [215, -650], [420, -775], [510, -630], [590, -450], [800, -585], [1040, -680], [1215, -620], [1350, -432], [1281, -158], [1078, -86], [966, -58], [715, -36], [505, -22], [376, -42]],
  // Πλάκα: Μητροπόλεως, Βουλής, Κυδαθηναίων and Φιλελλήνων, Αμαλίας, Διονυσίου Αρεοπαγίτου, the rock
  [[-640, -30], [-235, 70], [-215, 228], [-150, 262], [-80, 385], [-262, 655], [-480, 672], [-575, 500], [-575, 330], [-730, 235], [-860, 200], [-860, 20], [-797, -20]],
  // the port of Πειραιάς: from Ακτή Κονδύλη round to Ακτή Μιαούλη, the quays and the first two rows of houses
  [[-8760, 2790], [-8010, 2790], [-7960, 3300], [-7850, 3420], [-7860, 3600], [-7970, 3770], [-8190, 4080], [-8560, 4330], [-8780, 4330], [-8960, 3500], [-8900, 3340], [-8750, 3000]],
  // Πασαλιμάνι: all round the basin
  [[-7640, 3985], [-7400, 4030], [-7320, 4200], [-7345, 4420], [-7300, 4560], [-7380, 4680], [-7560, 4700], [-7700, 4560], [-7880, 4425], [-7900, 4240], [-7790, 4060]],
  // Μικρολίμανο: the row of houses on the water
  [[-6745, 4330], [-6745, 4190], [-6700, 4110], [-6640, 4060], [-6570, 4015], [-6480, 4030], [-6430, 4075], [-6340, 4130], [-6380, 4310], [-6500, 4405], [-6700, 4405]],
  // Καστέλλα: the hill, from Βασιλέως Γεωργίου to the houses over Μικρολίμανο
  [[-7125, 4005], [-7010, 3990], [-7030, 3870], [-6980, 3790], [-6880, 3740], [-6690, 3780], [-6560, 3920], [-6530, 4030], [-6700, 4420], [-6800, 4440], [-7040, 4350], [-7075, 4180]],
  // Νέα Σμύρνη: round the park and the squares, down to Αγίας Σοφίας and Αιγαίου
  [[-2050, 2700], [-1480, 2650], [-1000, 2850], [-950, 3300], [-1200, 3900], [-1800, 4050], [-2100, 3500]],
  // the Riviera: Ποσειδώνος from Παλαιό Φάληρο on, both sides, and the middle of Γλυφάδα
  [[-3560, 4440], [-4080, 4800], [-4280, 5190], [-3930, 5620], [-3540, 6020], [-3060, 6370], [-2600, 6730], [-2310, 7090], [-1890, 7440], [-1680, 7760], [-1440, 8080], [-1440, 8400], [-1350, 8790], [-1260, 9160], [-1060, 9540], [-840, 9920], [-650, 10310], [-480, 10680], [-380, 11050], [-30, 11440], [330, 11840], [630, 12190], [980, 12540], [1340, 12880], [1390, 13200], [1390, 13520],
    [1900, 13520], [1980, 12900], [2050, 12600], [1850, 12250], [1250, 12120], [900, 11960], [620, 11600], [260, 11200], [-60, 10850], [-180, 10500], [-330, 10130], [-520, 9750], [-740, 9380], [-920, 9030], [-1010, 8700], [-1080, 8380], [-1080, 7980], [-1340, 7560], [-1580, 7180], [-2020, 6800], [-2330, 6440], [-2800, 6080], [-3270, 5720], [-3620, 5350], [-3860, 5110], [-3780, 4960], [-3350, 4640]],
  // Κουκάκι: Ροβέρτου Γκάλλι, Μακρυγιάννη, behind the offices of Συγγρού, Καλλιρρόης, and back along the foot of Φιλοπάππου
  [[-920, 690], [-770, 745], [-645, 800], [-500, 845], [-470, 920], [-690, 1150], [-925, 1368], [-1075, 1515], [-1215, 1650], [-1450, 1560], [-1480, 1150], [-1200, 1090], [-1145, 1045], [-1031, 935], [-970, 875], [-925, 800]],
];
export const HOMELY = 100; // a wall whose ground floor is flats (`homely` in houses.js) has that much added to the number of its door
export const EXARCHIA = 1, KOLONAKI = 2, PLAKA = 3, PORT = 4, PASALIMANI = 5, MIKROLIMANO = 6, KASTELLA = 7, SMYRNI = 8, RIVIERA = 9, KOUKAKI = 10;
const BOXES = RINGS.map((r) => [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))]);

/** Which of them a place is in; 0 for the rest of Athens. */
export function quarter(x, z) {
  for (let k = 1; k < RINGS.length; k++) {
    const b = BOXES[k], r = RINGS[k];
    if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue;
    let inside = false;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) inside = !inside;
    if (inside) return k;
  }
  return 0;
}

const pick = (a, q) => a[Math.min(a.length - 1, Math.floor(q * a.length))];
const PAINT = [
  null,
  [0xc9c2b2, 0xb8b2a5, 0xd3c6ab, 0xbfb6a6, 0xaaa69c, 0xc9b08a, 0xb79178, 0x9fa7a4, 0xd8d0c0], // the exhaust of forty years
  [0xf3efe7, 0xece7dc, 0xe6dfd1, 0xf5f2ec, 0xdedad1, 0xeadfc9, 0xd9d5cc, 0xf0e9db], // painted last spring
  [0xf4efe3, 0xf0e4c9, 0xf6f2ea, 0xe9c98f, 0xe6b876, 0xefd6a4, 0xd98f68, 0xe2a48f, 0xc4644a, 0xf1e6d2, 0xb9c6c9, 0xe8c4a8], // lime, ochre, terracotta, and the red of the houses from 1880
  [0xcfc9bb, 0xbcb6a8, 0xd8cfb8, 0xb3aea3, 0xc7b797, 0xa9a59b, 0xd9d4c6, 0xa3b0b6], // shipping offices, and the smoke of the ships
  [0xf1ece0, 0xe9e1cf, 0xdcd6c8, 0xf4f0e8, 0xe6d3b0, 0xd3dade, 0xefe4d0],
  [0xf6f2e8, 0xf0e3c4, 0xe7b98a, 0xc9d9df, 0xe9c58c, 0xf4efe4, 0xd98f73, 0xb7cfd6, 0xf2e6cf], // salt air, so painted every few years
  [0xf1e3c0, 0xe4b878, 0xd88e6a, 0xf4eee0, 0xc96f54, 0xe9cf9c, 0xbccdd2, 0xe3a796, 0xf0e8d8, 0xd9b26a], // captains' houses, each in another colour
  [0xe6dcc6, 0xdccdb0, 0xefe6d4, 0xd9c7a6, 0xe8d6b8, 0xcfc7b6, 0xe2c7a2],
  [0xf7f5f0, 0xf1eee6, 0xfaf8f4, 0xe9e5dc, 0xf3ede1, 0xe4e6e6, 0xf5f2ea], // white, whiter, broken white
  [0xeadfc6, 0xf0e8d6, 0xe0cba0, 0xd8cdb8, 0xe6bf8c, 0xf2ead9, 0xdb9f80, 0xc9cfc4, 0xe9d3b4, 0xd9b48e], // cream and ochre of the sixties, a pink or a pale green in between
];
/** What colour a house has there, or nothing if it is as anywhere. */
export const paint = (b) => (b.q && b.style < 3 ? pick(PAINT[b.q], rnd(b.seed, 46)) : undefined);
/** Where the low houses are old ones, and the map took them for small blocks of flats: how many of ten. */
const AGED = { [MIKROLIMANO]: 6, [KASTELLA]: 7 };
export const aged = (b) => b.style === 0 && b.levels < 4 && !b.kept && rnd(b.seed, 47) * 10 < (AGED[b.q] || 0);

/** How far up the dice go for a shop window, a timber front, a painted shutter and a shutter in the ground floor of a block of flats; what is left are big panes. For the wall shader and for bayOf in signs.js alike. */
export const FRONTS = [[0.34, 0.54, 0.63, 0.88], [0.22, 0.38, 0.62, 0.95], [0.5, 0.62, 0.62, 0.66], [0.4, 0.8, 0.8, 0.86], [0.46, 0.56, 0.6, 0.76], [0.42, 0.74, 0.74, 0.78], [0.42, 0.74, 0.74, 0.78], [0.34, 0.54, 0.63, 0.88], [0.46, 0.64, 0.66, 0.84], [0.5, 0.62, 0.62, 0.66], [0.36, 0.7, 0.75, 0.9]];
/** The old houses of Πλάκα and Μικρολίμανο have shops too: of ten this many, and then so many of their bays. */
export const OLD = { in: [PLAKA, MIKROLIMANO], houses: 7, timber: 0.45, window: 0.7 };

/** Awnings over the shops: how many bays have one, their colours, whether some are striped. */
export const AWNINGS = [null, null, [0.55, [0xf0eadc, 0x22262a, 0x274436, 0x5a1f2b, 0xe6dcc6, 0x24324a], false], [0.5, [0xf1ebdd, 0xe0c9a0, 0x2f5c86, 0xf1ebdd, 0xb9573c], true],
  [0.34, [0x2f5c86, 0x1f4a78, 0xc9782f, 0xd8cbb0], true], [0.62, [0xf3efe4, 0x24324a, 0x2f6f8f, 0xe6dcc6, 0x8a2f33], true], [0.8, [0xf6f3ea, 0x2b6a9b, 0xf6f3ea, 0x2f7f86], true], null, [0.5, [0xefe6d2, 0x5a1f2b, 0x2f6b4a, 0xd9b25c], true], [0.62, [0xf6f3ec, 0x1f2a3a, 0xf0e9da, 0x3a3f42, 0xe8dcc4], false], [0.5, [0x39563f, 0xf0e6d0, 0xb9573c, 0xd9a441, 0x2f5c86, 0xf0e6d0], true]];
/** And over the balconies. */
export const CLOTH = [null, null, [0xefe9da, 0xe6dcc6, 0xd9cdb4, 0x365446, 0xf3efe6], null, null, [0xf3efe6, 0x2f5c86, 0xe6dcc6, 0x2f6f8f], [0xf3efe6, 0x2f5c86, 0xe6dcc6], null, null, [0xf3efe6, 0xe9e2d2, 0xcfd8dc, 0x2f4a66, 0xf3efe6], [0x2f6b4a, 0xc9782f, 0xe6dcc6, 0xd9b25c, 0x4a7a56, 0xb9573c]];

const PLAIN = 0, ORNATE = 2, PLANT = 7, GLOBE = 14;
/** Ours, after those of grounds.js: `layer` there says which they are in the end. */
export const PIC = { words: -4, bits: -5 };
export const WORDS = ['ΜΕΤΡΟ ΟΧΙ ΤΑΞΙ ΝΑΙ', 'ΤΟ ΝΟΙΚΙ ΜΑΣ ΤΡΩΕΙ', 'ΚΑΤΩ Η ΔΕΥΤΕΡΑ', 'ΕΔΩ ΗΤΑΝ ΕΝΑ ΣΙΝΕΜΑ', 'ΦΕΡΤΕ ΠΙΣΩ ΤΑ ΔΕΝΤΡΑ', 'ΖΗΤΩ Ο ΥΠΝΟΣ', 'ΔΕΝ ΠΩΛΕΙΤΑΙ', 'ΕΙΜΑΣΤΕ ΟΛΟΙ ΕΔΩ'];
const SPRAYED = 6; // the last two are painted with a roller, large, for high up
const SPRAY = [0x17181b, 0x17181b, 0xa81a1e, 0x1b3a86, 0x17181b, 0xe9e9e4, 0x5a2f7c], ROLLER = [0xefeee8, 0x17181b, 0xb3202a, 0xefeee8];
/** One line of writing: which, and so the part of the picture it is on. */
const write = (P, fine, k, a, b, c, d, n, col) => P.quad(a, b, c, d, n, layer(PIC.words, fine), col).part(0, k / 8, 1, 1 / 8);
/** The same on whatever else there is to write on; q, from 0 to 1, says in which colour. */
export const spray = (P, fine, k, corners, n, q) => write(P, fine, k, ...corners, n, pick(SPRAY, q));
/** One of the four small things: 0 and 1 bougainvillea, 2 what souvenir shops put on the pavement, 3 a box tree. */
const bit = (P, fine, k, a, b, c, d, n, col = 0xffffff) => P.quad(a, b, c, d, n, layer(PIC.bits, fine), col).part((k % 2) / 2, (k >> 1) / 2, 0.5, 0.5);

/** Painted with a roller under the edge of the roof, on a blind wall in Εξάρχεια. put(w, h): the four corners of that much, up there in the middle of the wall. */
export function roller(P, b, i, len, room, n, put, fine) {
  const w = Math.min(len - 0.8, 13), h = w * 0.17, k = SPRAYED + (rnd(b.seed, i, 233) < 0.5 ? 0 : 1);
  if (h < room) write(P, fine, k, ...put(w, h), n, pick(ROLLER, rnd(b.seed, i, 234)));
}

/** What stands before, hangs on or is written on one wall on the street. S: the wall, as facadeProps in chunk.worker.js knows it; bays: what is in each, see bayOf in signs.js; ground(u, o): the pavement there. */
export function local(P, b, S) {
  const { i, len, w, bay, at, R, F, N3, R3, bays, ground, fine } = S, r = (k) => rnd(b.seed, i, 700 + k);
  const flat = (u, wide, y, high, o) => [at(u - wide / 2, o, y), at(u + wide / 2, o, y), at(u + wide / 2, o, y + high), at(u - wide / 2, o, y + high)];
  if (b.q === EXARCHIA) {
    // a line across every row of shutters
    for (let k = 0; k < bays.length; k++) {
      let z = k;
      while (z < bays.length && bays[z] === 's' && z - k < 3) z++;
      if (z === k) continue;
      const wide = Math.min((z - k) * bay - 0.3, 5.4), u = ((k + z) / 2) * bay, q = r(k + 1), high = wide / 8 * 1.25;
      if (q < 0.7 && wide > 2) write(P, fine, Math.floor(r(k + 20) * SPRAYED), ...flat(u, wide, Math.max(ground(u, 0.1), b.y) + 1.25 + 0.75 * r(k + 40), high, 0.03), N3, pick(SPRAY, r(k + 60)));
      k = z;
    }
    return;
  }
  if (b.q === PORT || b.q === SMYRNI) return;
  if (b.q === KOLONAKI || (b.q === RIVIERA && b.levels > 2)) {
    // box trees in white pots, a pair to every door and some windows
    const tree = (u) => {
      const o = 0.36, y = ground(u, o), c = at(u, o, 0);
      if (u < 0.3 || u > len - 0.3) return;
      P.box([c[0], y, c[2]], R, F, 0.21, 0.21, 0.44, PLAIN, r(5) < 0.6 ? 0xeeece6 : 0x2b2d2f);
      for (const [a, z] of [[0.35, 0], [0, 0.35]]) bit(P, fine, 3, at(u - a, o - z, y + 0.42), at(u + a, o + z, y + 0.42), at(u + a, o + z, y + 1.42), at(u - a, o - z, y + 1.42), [N3[0] * 0.6, 0.7, N3[2] * 0.6]);
    };
    bays.forEach((on, k) => {
      if (on === 'd' ? r(k + 1) < 0.6 : (on === 'w' || on === 'b') && r(k + 1) < 0.1) for (const s of [-1, 1]) tree((k + 0.5) * bay + s * Math.min(1.05, bay * 0.4));
    });
    return;
  }
  // bougainvillea: up the wall beside a door or a corner and out over the first floor
  const door = bays.indexOf('d');
  if ((b.style === 1 || b.levels < 4) && b.style < 2 && r(1) < 0.34 && len > 4 && b.height > 3) {
    const u = door >= 0 && r(2) < 0.6 ? Math.min(len - 0.3, (door + 1) * bay) : r(2) < 0.8 ? 0.35 : len - 0.35, y = ground(u, 0.15), top = Math.min(b.height - 0.2, 3.1 + 2.6 * r(3)), way = u > len / 2 ? -1 : 1, far = Math.min(len * 0.7, 2.4 + 3.4 * r(4));
    P.thin(at(u, 0.12, y - 0.05), at(u + way * 0.1, 0.12, b.y + top), 0.035, N3, R3, 0x5b4636);
    const many = Math.round((fine ? 7 : 4) + far);
    for (let k = 0; k < many; k++) {
      const t = k / (many - 1), s = 1.25 + 0.75 * r(10 + k), v = u + way * (far * t - 0.3), h = b.y + top - 0.75 * s - 0.5 * r(30 + k) * (1 - t) - (k % 3 === 2 ? 0.8 : 0), o = 0.12 + 0.3 * r(50 + k), lean = 0.35 * r(70 + k), x = Math.min(len - s / 2 + 0.3, Math.max(s / 2 - 0.3, v));
      bit(P, fine, k % 2, at(x - s / 2, o + lean, h), at(x + s / 2, o + lean * 0.3, h), at(x + s / 2, o, h + s), at(x - s / 2, o + lean * 0.4, h + s), [N3[0] * 0.8, 0.6, N3[2] * 0.8], k % 4 === 3 ? 0xffd9ec : 0xffffff);
    }
  }
  if (b.q === RIVIERA || b.q === PASALIMANI) return;
  // geraniums in tins on the steps and the sills
  for (let k = 0; k < bays.length; k++) {
    if (r(100 + k) > 0.3) continue;
    const u = (k + 0.5) * bay + (bays[k] === 'd' ? 0.95 : 0), o = 0.2, y = ground(u, o), s = 0.24, col = pick([0xb4653f, 0xf0ede4, 0x2f5c86, 0xb4653f], r(120 + k));
    if (u > len - 0.25) continue;
    P.box(at(u, o, y), R, F, 0.13, 0.13, 0.27, PLAIN, col, PLAIN, col, false);
    P.quad(at(u - s, o, y + 0.2), at(u + s, o, y + 0.2), at(u + s, o, y + 0.78), at(u - s, o, y + 0.78), N3, PLANT, 0xffffff);
  }
  // a lantern on an iron arm beside the door
  if (b.levels > 1 && (b.q !== KOUKAKI || b.style === 1) && r(6) < 0.6) {
    const u = door >= 0 ? Math.max(0.2, door * bay + 0.1) : len / 2, y = b.y + 2.75;
    P.quad(at(u, 0, y + 0.34), at(u, 0.42, y + 0.34), at(u, 0.42, y + 0.4), at(u, 0, y + 0.4), R3, PLAIN, 0x1c1f21);
    P.quad(at(u, 0, y + 0.02), at(u, 0.3, y + 0.34), at(u, 0.34, y + 0.34), at(u, 0, y - 0.03), R3, PLAIN, 0x1c1f21);
    P.box(at(u, 0.38, y), R, F, 0.085, 0.085, 0.26, GLOBE, 0xffe7b8), P.box(at(u, 0.38, y + 0.26), R, F, 0.12, 0.12, 0.06, PLAIN, 0x1c1f21), P.box(at(u, 0.38, y - 0.03), R, F, 0.06, 0.06, 0.03, PLAIN, 0x1c1f21);
  }
}

/** The stand of hats and postcards before a shop for visitors. */
export function rack(P, at, u, y, R, F, N3, fine) {
  for (const [a, z] of [[0.55, 0], [0, 0.3]]) bit(P, fine, 2, at(u - a, 0.42 - z, y), at(u + a, 0.42 + z, y), at(u + a, 0.42 + z, y + 1.75), at(u - a, 0.42 - z, y + 1.75), N3);
}

const ORANGE = 0, MULBERRY = 1, PALM = 4, PLANE = 5, FAN = 8;
/** By the sea the trees of most streets are palms: of ten rows this many. The tall fan palms are lighter to draw than any other tree. */
const PALMS = { [PASALIMANI]: 7, [MIKROLIMANO]: 10, [RIVIERA]: 8 };
/** Changes the trees of a piece of the map as it comes in; kinds as in grounds.js. ox, oz: its corner. */
export function plant(c, ox, oz, Q) {
  const T = c.s.trees;
  if (!T || !Object.keys(PALMS).some((k) => BOXES[k][0] < ox + 250 && BOXES[k][2] > ox && BOXES[k][1] < oz + 250 && BOXES[k][3] > oz)) return;
  for (let k = 0; k < T.length; k += 4) {
    const kind = T[k + 2];
    if (kind !== ORANGE && kind !== MULBERRY && kind !== PLANE) continue;
    const x = ox + T[k] * Q, z = oz + T[k + 1] * Q;
    if (rnd(Math.floor(x / 90), Math.floor(z / 90), 48) * 10 >= (PALMS[quarter(x, z)] || 0)) continue;
    const old = rnd(T[k], T[k + 1], 49);
    (T[k + 2] = old < 0.16 ? PALM : FAN), (T[k + 3] = old < 0.16 ? 85 : 42 + 22 * rnd(T[k], T[k + 1], 50)); // from eight metres to fourteen
  }
}

/** What hangs from the balconies of Εξάρχεια, two lines each: bed sheets, mostly. */
export const SHEETS = [['ΤΟ ΣΠΙΤΙ ΔΕΝ ΕΙΝΑΙ', 'ΞΕΝΟΔΟΧΕΙΟ'], ['ΣΥΝΕΛΕΥΣΗ ΚΑΘΕ ΤΡΙΤΗ', 'φέρτε καρέκλες'], ['ΗΣΥΧΙΑ ΜΕΤΑ ΤΙΣ ΤΡΕΙΣ', 'το πρωί'], ['ΟΧΙ ΑΛΛΟ', 'BRUNCH'], ['Η ΠΛΑΤΕΙΑ ΑΝΗΚΕΙ', 'ΣΤΙΣ ΓΑΤΕΣ'], ['ΕΝΟΙΚΙΑ ΓΙΑ ΑΝΘΡΩΠΟΥΣ', 'όχι για βαλίτσες']];
export function paintSheet(g, W, H, [one, two], q, type) {
  const [back, ink] = pick([['#e9e5da', '#1c1d20'], ['#e9e5da', '#a3181e'], ['#15161a', '#efece2'], ['#a3181e', '#f3efe4']], q);
  (g.fillStyle = back), g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(90,84,72,.14)';
  for (let k = 0; k < 7; k++) g.fillRect(W * ((k * 0.153 + q) % 1), 0, 5 + (k % 3) * 5, H); // it was folded in a drawer
  (g.fillStyle = ink), (g.textAlign = 'center');
  g.font = type('comic', H * 0.4), g.fillText(one, W / 2, H * 0.47, W * 0.92);
  g.font = type('comic', H * 0.36), g.fillText(two, W / 2, H * 0.86, W * 0.86);
}
/** The board on the pavement before a taverna. */
const DISHES = [['ΣΗΜΕΡΑ', 'μουσακάς', 'παστίτσιο', 'ό,τι έμεινε'], ['MENU', 'moussaka', 'greek salad', 'more moussaka'], ['WELCOME', 'no view', 'good food', 'my mother cooks'], ['ΤΑΒΕΡΝΑ', 'παϊδάκια', 'χόρτα', 'κρασί χύμα']];
const FISH = [['ΣΗΜΕΡΑ', 'μπαρμπούνι', 'γαύρος', 'καλαμαράκι'], ['ΨΑΡΙΑ', 'με το κιλό', 'ή με το μάτι', 'ρωτήστε'], ['FISH', 'fresh', 'grilled', 'expensive'], ['ΟΥΖΟ', 'χταπόδι', 'αθερίνα', 'κι άλλο ούζο']];
/** The boards of one part of town. */
export const dishes = (q) => (q === PASALIMANI || q === MIKROLIMANO || q === RIVIERA ? FISH : DISHES);
export function paintDishes(g, W, H, lines, type) {
  (g.fillStyle = '#6e4c30'), g.fillRect(0, 0, W, H), (g.fillStyle = '#1f2b27'), g.fillRect(5, 5, W - 10, H - 10);
  g.textAlign = 'center';
  lines.forEach((t, k) => ((g.fillStyle = k ? '#ece8da' : '#f0c25a'), (g.font = type('comic', k ? H * 0.13 : H * 0.17)), g.fillText(t, W / 2, H * (0.24 + k * 0.21), W - 18)));
}

const WEAR = [
  null,
  { top: [0x141518, 0x1c1d21, 0x17181c, 0x26282c, 0x3a3f33, 0x4a1f22, 0x2a2d3a, 0x55575a], legs: [0x17181b, 0x1d2027, 0x23262b, 0x2b3a57, 0x3d3f35], bag: 0.72, coat: 0.1 },
  { top: [0xb98f5e, 0xe9e2d2, 0x15161a, 0x15161a, 0x6d2430, 0x8d8a84, 0xc9b594, 0x24304a, 0xf0ece2], legs: [0x15161a, 0x1d2027, 0xd8cfbd, 0x2a2c33, 0x7d7463], bag: 0.6, coat: 0.65 },
  { top: [0xf2efe8, 0x5fa3c7, 0xe6c14e, 0xd9604a, 0xf2efe8, 0x86b38f, 0xe79bb0, 0x3f73a8], legs: [0xcdbd98, 0xbfae8a, 0x5d7ba3, 0xe3dccb, 0x8a8f7a], bag: 0.8, coat: 0 },
  { top: [0x24324a, 0x3f73a8, 0xd9604a, 0x2a2c33, 0x4c5a3c, 0xe6c14e, 0x8d8a84, 0xf2efe8], legs: [0x2b3a57, 0x23262b, 0xbfae8a, 0x5d7ba3], bag: 0.92, coat: 0.12 },
];
WEAR[RIVIERA] = WEAR[MIKROLIMANO] = WEAR[PASALIMANI] = { top: [0xf5f3ee, 0x24324a, 0xe9e2d2, 0x8fb3c9, 0xf5f3ee, 0xc9b594, 0x15161a, 0xe3b7a6], legs: [0xefeae0, 0xd8cfbd, 0x2b3a57, 0x15161a, 0x9db0c4], bag: 0.4, coat: 0.12 };
WEAR[KOUKAKI] = { top: [0xd9b25c, 0x4c5a3c, 0x5d7ba3, 0xe9e2d2, 0xb9573c, 0x2a2d3a, 0x86b38f, 0x8d8a84, 0xf2efe8], legs: [0x2b3a57, 0x5d7ba3, 0xbfae8a, 0x23262b, 0x3d3f35], bag: 0.7, coat: 0.2 };
/** Dresses somebody (`look` in people.js) as they do there: black in Εξάρχεια, a good coat in Κολωνάκι, everything from the suitcase in Πλάκα, all of it on their backs in the port, white by the sea, denim and a rucksack in Κουκάκι. */
export function dressed(who, q, r = Math.random) {
  const W = WEAR[q];
  if (!W || r() < 0.2) return who; // they live there and have other things to think about
  who.top.set(pick(W.top, r())), who.legs.set(pick(W.legs, r()));
  const skirt = who.kind[2] === 1;
  if (!skirt) who.kind[2] = r() < W.coat ? 2 : 0;
  who.kind[3] = who.kind[2] === 2 ? (r() < W.bag ? 2 : 0) : r() < W.bag ? (q === KOLONAKI ? 2 : 1) : 0;
  return who;
}
