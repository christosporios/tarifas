// Διαγώνιος: Τσιμισκή, Κούσκουρα and Παλαιών Πατρών Γερμανού, measured on panoramas of 2026 (mapillary 1361919122723484, 1791130142323959, 2462054617616069, 988945880187511, 986164884265010, 4518055408477272, 975800321697864, 942883725382077).
// August is of a Sunday; the shops are as on the Saturday and the Tuesday in May.
import { BIG, CAFE, CLOTHES, DOOR, MARKET, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [427, 168], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const rows = (f, us, w, y, h, k, n = 2, o = 0.05) => us.map((u) => [f, u - w / 2, u + w / 2, y, y + h, o, BIG, OFFICE, n, k]);
const leaves = (f, us, w, y, h, col) => us.flatMap((u) => [-1, 1].map((s) => [f, u + s * (w / 2 + 0.24) - 0.22, u + s * (w / 2 + 0.24) + 0.22, y, y + h, 0, 0.09, col]));

// ---- the white house of the thirties on the little square
const ICE = 0xe8e8e4, GREEN = 0x34493f, y1 = (k) => 6.4 + 3.6 * k, F = [1.9, 6, 10, 14.1], EAVES = 0x7b8385;
const square = {
  name: 'tsimiski-kouskoura square', at: AT, seed: 17920, levels: 4, gf: 6.4, fh: 3.6, back: 0, first: 9, paint: ICE,
  ring: [[13, -31.4, 2], [8.9, -26.5, 2], [10.6, -25.4, 2], [14.1, -28, 2], [14.9, -26.7, 2], [18.6, -28.1, 0], [20.6, -19.3, 1], [8.6, -15.5, 1], [-2.7, -26.8, 2], [-0.4, -30, 2], [-0.7, -30.6, 2], [1.5, -33.6, 2], [2.1, -33.5, 2], [4.6, -37.1, 0]],
  frames: { F: { wall: 7 }, E: { wall: 6 } }, storeys: { 7: [[15.98, 'blind']], 6: [[12.59, 'blind']] },
  plain: [['F', 0, null, -0.8, 6.4, 0, 0xdfdeda], ['E', 0, null, -0.8, 6.4, 0, 0xdfdeda]],
  panes: [
    ['F', 0.5, 3.4, 0.1, 3.3, 0.05, BIG, SMALL, 2], ['F', 3.9, 4.6, 0.8, 2.9, 0.05, BIG, SMALL, 1], ['F', 7.6, 11, 0.1, 3.5, 0.05, BIG, SMALL, 3], ['F', 11.9, 15.5, 0.6, 3.4, 0.05, BIG, MARKET, 3], ['E', 0.5, 3.8, 0.6, 3.4, 0.05, BIG, MARKET, 3], ['E', 4.3, 7.7, 0.1, 3.4, 0.05, BIG, MARKET, 3], ['E', 8.8, 11.8, 0.1, 3.1, 0.05, BIG, SMALL, 2],
    ...up(3, (k) => [...rows('F', F, 1.25, y1(k) + 0.15, 2.45, k + 1), ...rows('E', [2.1, 10.4], 1.15, y1(k) + 0.15, 2.45, k + 1), ...rows('E', [6.3], 1.2, y1(k) + 0.7, 1.9, k + 1, 2, 0.75)]),
  ],
  boxes: [
    // the joints of the stone courses
    ...up(3, (k) => [0.5, 1, 1.5, 2, 2.5, 3].flatMap((d) => [['F', 0, 15.98, y1(k) + d, y1(k) + d + 0.04, 0, 0.015, 0xb9bab6], ['E', 0, 12.59, y1(k) + d, y1(k) + d + 0.04, 0, 0.015, 0xb9bab6]])),
    ['E', 4.7, 7.9, 5.9, 17.2, 0, 0.7, ICE], ...up(3, (k) => [['E', 5.4, 7.2, y1(k) + 0.45, y1(k) + 0.65, 0.7, 0.82, 0x9ea8aa], ['E', 5.4, 7.2, y1(k) + 2.65, y1(k) + 2.95, 0.7, 0.82, 0x9ea8aa]]),
    ...up(3, (k) => [...leaves('F', F, 1.25, y1(k) + 0.15, 2.45, GREEN), ...leaves('E', [2.1, 10.4], 1.15, y1(k) + 0.15, 2.45, GREEN), ...leaves('E', [6.3], 1.2, y1(k) + 0.7, 1.9, 0x6f7d80).map((b) => [...b.slice(0, 5), 0.7, 0.78, b[7]]),
      ...F.map((u) => ['F', u - 1.2, u + 1.2, y1(k) - 0.18, y1(k), 0, 1, 0xdcdcd8]), ...[2.1, 10.4].map((u) => ['E', u - 1.2, u + 1.2, y1(k) - 0.18, y1(k), 0, 1, 0xdcdcd8]), ...F.flatMap((u) => [u - 1, u + 0.8].map((v) => ['F', v, v + 0.2, y1(k) - 0.6, y1(k) - 0.18, 0, 0.6, 0x9ea8aa]))]),
    // a grey frieze, brackets and wide eaves
    ['F', 0, 15.98, 16, 16.35, 0, 0.12, 0x9ea8aa], ['E', 0, 12.59, 16, 16.35, 0, 0.12, 0x9ea8aa], ...up(9, (k) => [['F', 0.4 + 1.87 * k, 0.62 + 1.87 * k, 16.35, 17.15, 0, 0.8, EAVES]]), ...up(7, (k) => [['E', 0.5 + 1.87 * k, 0.72 + 1.87 * k, 16.35, 17.15, 0, 0.85, EAVES]]), ['F', -0.9, 16.9, 17.15, 17.45, -0.5, 1.05, EAVES], ['E', -0.9, 12.59, 17.15, 17.45, -0.5, 1.05, EAVES], ['E', 4.4, 8.2, 17.15, 17.7, 0, 1.5, EAVES],
    // the canopy of black iron and dark glass all round, an arch of it over the door
    ['F', -1.9, 17.8, 4.3, 4.42, 0.05, 2, 0x25282a], ['E', -1.5, 12.59, 4.3, 4.42, 0.05, 2, 0x25282a], ['F', -1.9, 17.8, 4.42, 4.75, 1.92, 2, 0x25282a], ['E', -1.5, 12.59, 4.42, 4.75, 1.92, 2, 0x25282a], ['F', 4.8, 7.4, 4.42, 5.3, 1.7, 2.05, 0x33383a],
    ['F', 4.9, 7.3, -0.4, 4, 0, 0.12, 0xe6e5e1], ...[[0, 0.4], [3.5, 3.8], [15.6, 15.98]].map(([a, z]) => ['F', a, z, -0.4, 4.2, 0, 0.15, 0xeceae6]), ['F', 7.45, 11.15, 3.5, 4.2, 0, 0.12, 0x23312c], ['F', 11.7, 15.6, 3.4, 4.2, 0, 0.12, 0x27443a], ['F', 11.7, 15.6, -0.4, 0.6, 0, 0.12, 0x27443a],
    ['E', 0, 0.35, -0.4, 4.2, 0, 0.15, 0xeceae6], ['E', 3.9, 4.2, -0.4, 4.2, 0, 0.15, 0xeceae6], ['E', 0.35, 3.9, 3.4, 4.2, 0, 0.12, 0x27443a], ['E', 4.2, 7.9, 3.4, 4.2, 0, 0.12, 0x27443a], ['E', 0.35, 3.9, -0.4, 0.6, 0, 0.12, 0x27443a],
    ['E', 8.1, 8.75, -0.4, 4.2, 0, 0.25, 0xf0c813], ['E', 11.85, 12.5, -0.4, 4.2, 0, 0.25, 0xf0c813], ['E', 8.1, 12.5, 3.1, 4.2, 0, 0.25, 0xf0c813],
  ],
  cloths: [['E', 0.2, 8, 4.25, 1.9, 0.5, 0xe9e9e4], ...up(16, (k) => [['E', 0.3 + 0.48 * k, 0.54 + 0.48 * k, 4.27, 1.9, 0.5, 0x3c5a4e]])],
  rails: up(3, (k) => [...F.map((u) => ['F', u - 1.17, u + 1.17, y1(k), 0.95, 0.97, 'ornate', 0x33383a]), ...[2.1, 10.4].map((u) => ['E', u - 1.17, u + 1.17, y1(k), 0.95, 0.97, 'ornate', 0x33383a])]),
  boards: [['F', 0.7, 3.2, 3.4, 4.05, 0.08, 'tamaris', 0.4], ['F', 5.2, 7, 0, 3.7, 0.14, 'door'], ['F', 9, 10.3, 2.5, 3.6, 0.14, 'oxette', 0.4], ['F', 13, 14.6, 2.9, 3.9, 0.15, 'deli', 0.3], ['E', 5.3, 6.9, 2.9, 3.7, 0.15, 'deli', 0.3], ['E', 8.3, 12.3, 3.2, 4.1, 0.28, 'phone', 0.7]],
  pictures: {
    tamaris: plate(260, 66, '#dfdeda', [['Tamaris', 0.52, 'soft', 48, '#3a3a3c']]), oxette: [130, 110, (g, w, h) => { ground(g, w, h, '#d9d3c2'), (g.fillStyle = '#3d2c26'), g.beginPath(), g.arc(w / 2, h * 0.32, 17, 0, 7), g.fill(), says(g, 'Oxette', w / 2, h * 0.76, w * 0.86, 'slab', 32, '#3d2c26'); }],
    door: [120, 240, (g, w, h) => { ground(g, w, h, '#3a2a22'); for (const x of [0.06, 0.53]) (g.fillStyle = '#4b372c'), g.fillRect(w * x, h * 0.16, w * 0.41, h * 0.82), (g.fillStyle = '#15171a'), g.fillRect(w * (x + 0.08), h * 0.2, w * 0.25, h * 0.45); (g.fillStyle = '#20262a'), g.fillRect(w * 0.06, h * 0.03, w * 0.88, h * 0.1); }],
    // the golden badge of the delicatessen: its letters cannot be read for certain
    deli: [150, 95, (g, w, h) => { ground(g, w, h, '#27382f'), (g.strokeStyle = '#c9a24a'), (g.lineWidth = 5), g.beginPath(), g.arc(w / 2, h * 0.62, w * 0.3, Math.PI, 0), g.stroke(), (g.fillStyle = '#5a3a20'), g.fillRect(w * 0.1, h * 0.5, w * 0.8, h * 0.34), g.strokeRect(w * 0.1, h * 0.5, w * 0.8, h * 0.34), (g.lineWidth = 3), g.beginPath(); for (let k = 0; k < 7; k++) g.moveTo(w * (0.2 + 0.09 * k), h * 0.74), g.lineTo(w * (0.23 + 0.09 * k), h * (k % 2 ? 0.58 : 0.63)); g.stroke(); }],
    phone: [400, 90, (g, w, h) => { ground(g, w, h, '#f0c813'), (g.fillStyle = '#1d6fb8'), g.fillRect(24, 14, 34, 62), (g.fillStyle = '#f0c813'), g.fillRect(30, 22, 22, 40), says(g, 'MrPhone.gr', w * 0.57, h * 0.52, w * 0.76, 'round', 54, '#1d6fb8'); }],
  },
  hedges: [['F', 0.5, 4.5, 6.6, 0.9], ['F', 9, 15.5, 6.6, 0.9]],
  glows: [['F', 2, 1.3, 3, 2, 2, 1.6], ['F', 9.3, 1.3, 3, 2, 2, 1.6], ['F', 13.7, 1.3, 3, 2, 2, 1.7], ['E', 4, 1.3, 3, 3.4, 2, 1.8], ['E', 10.3, 1.3, 3, 2, 2, 1.9]],
};
const cafe = {
  name: 'tsimiski-kouskoura cafe', at: AT, seed: 24274, levels: 7, gf: 4.6, fh: 3.1, back: 0, first: 1, paint: 0xdedcd5, flats: { rail: 'bars', iron: 0xe4e3de, cloth: 0xd9d6cc },
  ring: [[18, -30.4, 2], [20.7, -31.8, 2], [20.1, -32.5, 2], [25.3, -35.5, 2], [25.7, -34.3, 2], [29, -35.2, 0], [33.4, -23.3, 1], [20.6, -19.3, 0]], frames: { E: { wall: 6 } }, storeys: { 6: [[1.6, 'blind'], [13.41, 'flats']] },
  plain: [['E', 0, null, -0.8, 4.6, 0, 0xcfc6b4]],
  panes: [['E', 0.6, 5.8, 0.1, 2.9, 0.05, BIG, CAFE, 4], ['E', 6.8, 10, 0.1, 2.9, 0.05, BIG, CLOTHES, 2], ['E', 10.9, 12.8, 0, 2.7, 0.05, DOOR]],
  boxes: [['E', 6.5, 10.3, 2.95, 3.7, 0, 0.12, 0x1e2333], ['E', 10.35, 10.8, -0.4, 4, 0, 0.12, 0xa67c4a]], cloths: [['E', 6.5, 10.3, 4.55, 1.3, 0.55, 0xeceae4]],
  boards: [['E', 1.6, 5, 3, 4.1, 0.06, 'berry', 0.4], ['E', 6.6, 10.2, 3, 3.65, 0.14, 'chic', 0.8]],
  pictures: {
    berry: [330, 108, (g, w, h) => { ground(g, w, h, '#cfc6b4'), (g.strokeStyle = '#5a3524'), (g.lineWidth = 6), g.beginPath(), g.moveTo(w / 2, h), g.lineTo(w / 2, h * 0.4), g.moveTo(w / 2, h * 0.55), g.lineTo(w * 0.56, h * 0.3), g.moveTo(w / 2, h * 0.6), g.lineTo(w * 0.44, h * 0.3), g.stroke(), (g.fillStyle = '#5a3524'); for (const [x, y] of [[0.42, 0.26], [0.47, 0.16], [0.53, 0.16], [0.58, 0.26], [0.5, 0.3]]) g.beginPath(), g.arc(w * x, h * y, 8, 0, 7), g.fill(); says(g, 'coffee', w * 0.25, h * 0.7, w * 0.42, 'round', 42, '#a4442e', 400), says(g, 'berry', w * 0.75, h * 0.7, w * 0.38, 'round', 42, '#a4442e', 400); }],
    chic: plate(350, 62, '#1e2333', [['CHIC 2 CHIC', 0.54, 'didot', 42, '#f2f0ec']]),
  },
  glows: [['E', 3.2, 1.3, 3, 3, 2, 1.8], ['E', 8.4, 1.3, 3, 2, 2, 1.7]],
};

// ---- Tzimas, under the round canopy
const SNOW = 0xeeede8, SHADE = 0x8d8f8f, y2 = (k) => 5.9 + 3.3 * k, SIX = 6;
const tzimas = {
  name: 'tsimiski-kouskoura tzimas', at: AT, seed: 24264, levels: 7, gf: 5.9, fh: 3.3, back: 1, first: 9, paint: SNOW,
  ring: [[46.8, 5.1, 2], [45.4, 7.3, 0], [37.3, 16.5, 1], [26.9, 7.5, 1], [28.4, -1.3, 1], [43.4, -5.9, 0]], frames: { T: { wall: 2 }, C: { wall: 3 }, E: { wall: 4 } }, storeys: { 2: [[13.75, 'blind']], 3: [[8.93, 'blind']], 4: [[15.69, 'blind']] },
  plain: [['T', 0, null, -0.8, 5.9, 0, 0xe2ddd0], ['C', 0, null, -0.8, 5.9, 0, 0xe2ddd0], ['E', 0, null, -0.8, 5.9, 0, 0xcfccc4]],
  panes: [
    ['T', 0.9, 3.6, 0.1, 3, 0.05, BIG, SMALL, 2], ['T', 4.6, 7.4, 0.1, 3, 0.05, BIG, SMALL, 2], ['T', 8.2, 10.5, 0.3, 2.9, 0.09, BIG, CLOTHES, 2], ['T', 11.4, 13.4, 0.3, 2.9, 0.09, BIG, CLOTHES, 2],
    ['C', 1.4, 2, 0, 2.7, 0.05, DOOR], ['C', 3.4, 5.3, 0.35, 2.8, 0.12, BIG, CLOTHES, 1], ['C', 6.7, 8.5, 0.1, 3, 0.05, BIG, SMALL, 1], ['E', 0.4, 2.9, 0.4, 2.8, 0.05, BIG, SMALL, 1], ['E', 3.8, 5.6, 0, 2.8, 0.05, DOOR], ['E', 9, 12.9, 0.4, 2.7, 0.05, BIG, CAFE, 3], ['E', 13.8, 15.3, 0.35, 2.7, 0.05, BIG, CLOTHES, 1],
    ...up(SIX, (k) => [...rows('T', [1.5, 4.3, 7.9], 1.15, y2(k) + 0.6, 1.8, k + 1), ...rows('T', [12], 1.4, y2(k) + 0.6, 1.8, k + 1), ...rows('C', [2.4, 6.3], 1.2, y2(k) + 0.3, 2.1, k + 1), ...rows('E', [2.4, 7, 11.2], 1.2, y2(k) + 0.3, 2.1, k + 1)]),
  ],
  rounds: [['T', 0, 0, 1.8, 4.81, 5.49, 0xf4f3ef, -70, 0], ['C', 0, 0, 1.8, 4.81, 5.49, 0xf4f3ef, -80, 0]],
  boxes: [
    ['T', 0, 13.75, 4.8, 5.5, 0, 1.8, 0xf4f3ef], ['C', 0, 8.93, 4.8, 5.5, 0, 1.8, 0xf4f3ef], ['E', 0, 15.69, 4.8, 5.5, 0, 1.8, 0xf4f3ef],
    ...up(SIX, (k) => [['T', 0.7, 2.3, y2(k) - 0.1, y2(k) + 0.6, 0, 0.7, 0xf4f3ef], ['T', 3.4, 5.2, y2(k) - 0.1, y2(k) + 0.6, 0, 0.9, 0xf4f3ef], k ? ['T', 5.9, 10, y2(k) - 0.2, y2(k) + 0.45, 0, 1.3, 0xf4f3ef] : ['T', 3.2, 10.2, y2(k) - 0.1, y2(k) + 0.5, 0, 1, 0xf4f3ef], ...[2.4, 6.3].map((u) => ['C', u - 0.8, u + 0.8, y2(k) - 0.15, y2(k) + 0.35, 0, 0.65, 0xf4f3ef]), ['E', 0.1, 4.8, y2(k) - 0.2, y2(k) + 0.45, 0, 1.3, 0xf4f3ef], ...[7, 11.2].map((u) => ['E', u - 1, u + 1, y2(k) - 0.15, y2(k) + 0.45, 0, 0.85, 0xf4f3ef]),
      ...leaves('T', [4.3, 7.9], 1.15, y2(k) + 0.6, 1.8, SHADE), ...leaves('T', [12], 1.4, y2(k) + 0.6, 1.8, SHADE), ...leaves('C', [2.4, 6.3], 1.2, y2(k) + 0.3, 2.1, SHADE), ...leaves('E', [2.4, 7, 11.2], 1.2, y2(k) + 0.3, 2.1, SHADE)]),
    // the ribbed white pillars of the shop, then the black, the pink and, round the corner, the grey front
    ...[[0, 0.8], [3.7, 4.5], [7.5, 7.75]].flatMap(([a, z]) => up(6, (k) => [['T', a, z, 0.05 + 0.55 * k, 0.52 + 0.55 * k, 0, 0.08, 0xf0ece1]])), ['T', 7.8, 10.85, 0, 3.7, 0, 0.07, 0x1f2022], ['T', 11, 13.75, 0, 3.7, 0, 0.07, 0xd8b0a8],
    ['C', 2.3, 6.3, 0, 4.1, 0, 0.06, 0x4a4c50], ['E', 0, 3.2, 3, 3.9, 0, 0.08, 0xd9d3c4], ['E', 6.1, 8.4, 0.2, 3.9, 0, 0.08, 0xf0eeea], ['E', 8.7, 13.2, 2.75, 3.9, 0, 0.1, 0xe9e2d2], ['E', 13.5, 15.69, 0, 4, 0, 0.04, 0x4a4c50],
  ],
  rails: up(SIX, (k) => [k ? ['T', 5.93, 9.97, y2(k) + 0.45, 0.45, 1.27, 'bars', 0x8a8a88] : ['T', 3.25, 10.15, 6.4, 0.4, 0.97, 'bars', 0x8a8a88], ['E', 0.13, 4.77, y2(k) + 0.45, 0.45, 1.27, 'bars', 0x8a8a88], ['T', 3.43, 5.17, y2(k) + 0.6, 0.35, 0.87, 'bars', 0x8a8a88]]),
  boards: [
    ['T', 0.8, 3.5, 3.3, 4.2, 0.05, 'tzimas', 0.3], ['C', 6.8, 8.4, 3.3, 3.9, 0.05, 'small', 0.3], ['T', 8, 10.7, 2.95, 3.4, 0.1, 'under', 0.7], ['T', 11.3, 13.5, 3, 3.6, 0.1, 'lei', 0.5],
    ['C', 3, 5.7, 3.15, 4, 0.09, 'one', 0.4], ['C', 3.2, 5.5, 0.1, 3.05, 0.08, 'stripes', 0.2], ['E', 0.6, 2.7, 3.1, 3.7, 0.1, 'terra', 0.2], ['E', 9, 12.2, 2.95, 3.75, 0.12, 'bread', 0.5], ['E', 6.7, 7.8, 0.5, 3, 0.1, 'loaf', 0.2],
  ],
  pictures: {
    tzimas: [260, 88, (g, w, h) => { ground(g, w, h, '#e6e1d5'), (g.fillStyle = '#2b2c30'), g.fillRect(12, 16, 24, 34), (g.fillStyle = '#8d9096'), g.fillRect(36, 16, 12, 34), says(g, 'tzimas', w * 0.6, h * 0.38, w * 0.72, 'round', 48, '#2b2c30'), says(g, 'COSMETICS', w * 0.6, h * 0.8, w * 0.62, 'plain', 17, '#2b2c30'); }],
    small: plate(170, 64, '#e6e1d5', [['tzimas', 0.42, 'round', 40, '#2b2c30'], ['COSMETICS', 0.84, 'plain', 13, '#2b2c30']]), under: plate(280, 46, '#c93a33', [['UNDERWEAR', 0.54, 'plain', 28, '#ffffff']]), lei: plate(230, 62, '#e4d6cf', [['Di Lei', 0.53, 'slab', 48, '#2d2426']]),
    one: [270, 85, (g, w, h) => { ground(g, w, h, '#4a4c50'), says(g, '|C|', w * 0.24, h * 0.5, w * 0.36, 'thin', 56, '#efeeea', 400), says(g, '·one', w * 0.67, h * 0.5, w * 0.5, 'didot', 52, '#efeeea', 400); }],
    // the pink and white stripes round the window
    stripes: [184, 236, (g, w, h) => { ground(g, w, h, '#f6e9ea'), (g.fillStyle = '#d9466a'); for (let k = 0; k < 9; k++) g.fillRect((w / 9) * k, 0, w / 18, h); (g.fillStyle = '#d9466a'), g.fillRect(0, 0, 9, h), g.fillRect(w - 9, 0, 9, h); }],
    terra: plate(200, 58, '#d9d3c4', [['TERRA', 0.54, 'didot', 40, '#5b554b']]), bread: plate(320, 80, '#efe8d8', [['72H', 0.42, 'plain', 50, '#2a2724'], ['ARTISANAL BAKE SHOP', 0.86, 'plain', 14, '#2a2724']]),
    loaf: [80, 180, (g, w, h) => { ground(g, w, h, '#f0eeea'), g.save(), g.translate(w / 2, h / 2), g.rotate(0.35), (g.fillStyle = '#3a342f'), g.beginPath(), g.ellipse(0, 0, 17, 76, 0, 0, 7), g.fill(), (g.strokeStyle = '#d9d2c6'), (g.lineWidth = 5), g.beginPath(); for (let k = -2; k < 3; k++) g.moveTo(-11, k * 26 + 8), g.lineTo(11, k * 26 - 8); g.stroke(), g.restore(); }],
  },
  glows: [['T', 2.3, 1.3, 3, 2, 2.1, 1.9], ['T', 6, 1.3, 3, 2, 2.1, 1.9], ['T', 10.8, 1.3, 3, 2.8, 2.1, 1.7], ['C', 4.4, 1.3, 3, 1.6, 2.1, 1.7], ['C', 7.6, 1.3, 3, 1.4, 2.1, 1.8], ['E', 11, 1.3, 3, 2.4, 2.1, 1.8], ['E', 1.7, 1.3, 3, 1.6, 2.1, 1.6]],
};

// ---- across the street: Piraeus, Flying Tiger, and the long balconies round the corner
const y3 = (k) => 7.2 + 3.05 * k, SANDY = 0xd8d1c0, WINE = 0x54302e;
const bank = {
  name: 'tsimiski-kouskoura bank', at: AT, seed: 20490, levels: 5, gf: 7.2, fh: 3.05, back: 0, first: 9, paint: SANDY,
  ring: [[20.1, 32.1, 0], [9.2, 45.8, 2], [4.8, 50.8, 2], [-4.6, 43.1, 0], [10.9, 24.3, 1]], frames: { T: { wall: 4 } }, storeys: { 4: [[12.06, 'blind']] },
  plain: [['T', 0, null, -0.8, 7.2, 0, 0xcbc6ba]],
  panes: [['T', 0.5, 2.5, 0.1, 3, 0.05, BIG, OFFICE, 1], ['T', 2.9, 8, 0.1, 3, 0.05, BIG, OFFICE, 4], ['T', 8.6, 9.8, 0, 2.7, 0.05, DOOR], ['T', 10.6, 11.9, 0.1, 2.9, 0.09, BIG, SMALL, 1], ['T', 0.5, 9.8, 5, 6.2, 0.05, BIG, OFFICE, 6], ...up(4, (k) => up(5, (n) => [['T', 0.45 + 2.27 * n, 0.45 + 2.27 * n + (n === 3 ? 1.35 : 2.05), y3(k) + 0.95, y3(k) + 2.7, 0.06, BIG, OFFICE, n === 3 ? 1 : 2, k + 1]]))],
  boxes: [
    ...up(4, (k) => [['T', 0.3, 11.75, y3(k) + 0.8, y3(k) + 2.85, 0, 0.04, WINE], ['T', 8.65, 9.3, y3(k) + 0.95, y3(k) + 2.7, 0.04, 0.09, 0x8a3431], ['T', 0, 12.06, y3(k) - 0.15, y3(k) + 0.1, 0, 0.12, 0xe4dfd1]]),
    ...up(6, (k) => [['T', 0.32 + 2.27 * k, 0.4 + 2.27 * k, 6.9, 19.6, 0.4, 0.5, 0xd9dad8]]), ['T', 0, 12.06, 6.6, 7, 0, 0.7, 0xdedacf], ['T', 0, 12.06, 19.4, 19.8, -0.3, 0.2, 0xe4dfd1],
    ['T', 0.2, 8.3, 3.1, 4.6, 0, 0.25, 0xddd8cc], ['T', 10.3, 12.06, 0, 4.6, 0, 0.07, 0x1b1a1c],
  ],
  boards: [['T', 3, 6, 3.4, 4.35, 0.28, 'piraeus', 0.9], ['T', 0.7, 2.3, 0.7, 2.7, 0.08, 'poster', 0.3]],
  pictures: {
    piraeus: [300, 95, (g, w, h) => { ground(g, w, h, '#ddd8cc'), (g.fillStyle = '#f4d90f'), g.beginPath(), g.moveTo(0, 4), g.lineTo(w, 0), g.lineTo(w - 14, h - 4), g.lineTo(5, h), g.fill(), (g.strokeStyle = '#16324f'), (g.lineWidth = 6), g.beginPath(), g.moveTo(24, 72), g.lineTo(38, 26), g.moveTo(40, 72), g.lineTo(52, 26), g.moveTo(20, 40), g.lineTo(62, 58), g.stroke(), says(g, 'Piraeus', w * 0.6, h * 0.5, w * 0.68, 'soft', 56, '#16324f'); }],
    poster: [120, 150, (g, w, h) => { ground(g, w, h, '#e3d51d'), (g.strokeStyle = '#3f5a3a'), (g.lineWidth = 5), g.beginPath(), g.moveTo(28, 122), g.lineTo(92, 30), g.moveTo(44, 48), g.lineTo(78, 98), g.stroke(); }],
  },
  glows: [['T', 4.8, 1.3, 3, 3, 2, 1.4], ['T', 11.2, 1.3, 3, 1.2, 2, 1.8]],
};
const y4 = (k) => 3.95 + 3.03 * k, LEFT = 4.1;
const tiger = {
  name: 'tsimiski-kouskoura tiger', at: AT, seed: 20484, levels: 8, gf: 3.95, fh: 3.03, back: 0, first: 9, paint: 0xa79d92,
  ring: [[1.5, 16.5, 1], [10.9, 24.3, 0], [-4.6, 43.1, 2], [-6.1, 44.2, 2], [-10.2, 41, 2], [-9.5, 35.9, 2], [-10.6, 34.6, 2], [-10.3, 32.1, 2], [-7.7, 28.9, 2], [-8.6, 28.3, 0]], frames: { T: { wall: 0 } }, storeys: { 0: [[12.21, 'blind']] },
  plain: [['T', 0, null, -0.8, 3.95, 0, 0xc9c6be]],
  panes: [['T', 0.2, 1.7, 0.05, 2.7, 0.09, BIG, SMALL, 1], ['T', 2.2, 4, 0.05, 2.7, 0.09, BIG, SMALL, 2], ['T', 4.6, 5.7, 0, 2.6, 0.05, DOOR], ['T', 6.1, 8.9, 0.1, 2.8, 0.05, BIG, SMALL, 2], ['T', 9.5, 11.9, 0.1, 2.7, 0.09, BIG, OFFICE, 2], ...up(7, (k) => [...rows('T', [1.4, 3], 1.2, y4(k) + 0.05, 2.3, k + 1), ...rows('T', [5.6, 8, 10.4], 1.4, y4(k) + 0.05, 2.3, k + 1)])],
  boxes: [
    // a white frame round deep loggias, with one post between them
    ...[0, LEFT, 11.96].map((u) => ['T', u, u + 0.25, 3.7, 25.4, 0, 1.4, 0xf1f0ec]), ...up(8, (k) => [['T', 0, 12.21, y4(k) - 0.25, y4(k), 0, 1.4, 0xf1f0ec]]),
    ['T', 0, 4.2, 0, 3.6, 0, 0.07, 0x1b1a1c], ['T', 9.2, 12.21, 2.75, 3.6, 0, 0.12, 0xb9292c], ['T', 9.2, 9.45, 0, 2.75, 0, 0.12, 0xb9292c], ['T', 5.9, 9.1, 2.85, 3.6, 0, 0.08, 0x8d8a85],
  ],
  rails: up(7, (k) => [['T', 0.25, LEFT, y4(k), 0.95, 1.36, 'bars', 0xd9d8d3], ['T', LEFT + 0.25, 11.96, y4(k), 0.95, 1.36, 'bars', 0xd9d8d3]]),
  boards: [['T', 0.4, 3.9, 2.75, 3.6, 0.1, 'tiger', 0.8], ['T', 5.6, 9.6, 4.1, 4.85, 1.42, 'club', 0.1]],
  pictures: { tiger: plate(350, 85, '#1b1a1c', [['flying tiger', 0.38, 'comic', 48, '#ffffff'], ['copenhagen', 0.8, 'comic', 21, '#ffffff']]), club: plate(380, 72, '#eeede8', [['ΣΥΝΔΕΣΜΟΣ', 0.2, 'plain', 19, '#26406e'], ['ΕΦΕΔΡΩΝ ΑΞΙΩΜΑΤΙΚΩΝ', 0.53, 'plain', 25, '#26406e'], ['ΝΟΜΟΥ ΘΕΣΣΑΛΟΝΙΚΗΣ', 0.84, 'plain', 14, '#26406e']]) },
  glows: [['T', 2.1, 1.3, 2.9, 2.2, 1.9, 1.9], ['T', 7.5, 1.3, 2.9, 1.8, 1.9, 1.5], ['T', 10.7, 1.3, 2.9, 1.6, 1.9, 1.6]],
};
const y5 = (k) => 4.8 + 3.03 * k, STEEL = 0x858e96;
const long = {
  name: 'tsimiski-kouskoura long', at: AT, seed: 20483, levels: 8, gf: 4.8, fh: 3.03, back: 0, first: 9, paint: 0xe2dfd8,
  ring: [[-20.4, 14, 1], [-6.7, 9.7, 1], [1.5, 16.5, 0], [-8.6, 28.3, 2], [-10.4, 28, 2], [-12.4, 28.7, 2], [-14.3, 31.9, 0]], frames: { W: { wall: 0 }, T: { wall: 1 } }, storeys: { 0: [[14.36, 'blind']], 1: [[10.65, 'blind']] },
  plain: [['W', 0, null, -0.8, 4.8, 0, 0xb9afa3], ['T', 0, null, -0.8, 4.8, 0, 0xc4bcb0]],
  panes: [
    ['T', 0.3, 2.4, 0.1, 3, 0.05, BIG, SMALL, 1], ['T', 3.5, 8, 0.1, 3.6, 0.09, BIG, CLOTHES, 3], ['W', 0.9, 3.4, 0.1, 3.4, 0.05, BIG, CLOTHES, 2], ['W', 4.3, 5.9, 0, 2.8, 0.05, DOOR], ['W', 10.6, 13.6, 0.1, 3.2, 0.05, BIG, CLOTHES, 2],
    ...up(7, (k) => [...rows('T', [1.4, 4.4, 7.4], 1.7, y5(k) + 0.05, 2.3, k + 1), ...rows('W', [2.4, 5.6, 8.8, 12.2], 1.7, y5(k) + 0.05, 2.3, k + 1)]),
  ],
  boxes: [
    ...up(8, (k) => [['T', 0, 10.65, y5(k) - 0.35, y5(k), 0, 1.4, STEEL], ['W', -1, 14.36, y5(k) - 0.35, y5(k), 0, 1.4, STEEL]]),
    ['T', 3.3, 8.2, 0, 3.8, 0, 0.05, 0x3a3734], ['W', 4.1, 6.1, 2.8, 4.2, 0, 0.08, 0x3b3a39], ['W', 6.6, 10.2, 0, 3.6, 0, 0.05, 0x6d6b67], ['W', 6.4, 6.6, 0, 4.2, 0, 0.15, 0xcfc8bc], ['W', 10.2, 10.45, 0, 4.2, 0, 0.15, 0xcfc8bc],
  ],
  rails: up(7, (k) => [['T', 0, 10.65, y5(k), 0.95, 1.36, 'glass', 0xefe9e6], ['W', -0.9, 14.36, y5(k), 0.95, 1.36, 'glass', 0xefe9e6]]),
  // a line of yellow light round the shop window
  boards: [['T', 3.4, 8.1, 3.62, 3.72, 0.1, 'neon', 1.5], ['T', 8.02, 8.12, 0.1, 3.62, 0.1, 'neon', 1.5]], pictures: { neon: [20, 20, (g, w, h) => ground(g, w, h, '#ffd23c')] },
  glows: [['T', 5.8, 1.3, 3, 2.6, 2, 1.8], ['W', 2.2, 1.3, 3, 2, 2, 1.6], ['W', 12, 1.3, 3, 2, 2, 1.5]],
};

// ---- the cream house with the dark bands
const BUTTER = 0xe9dfc6, BAND = 0x4d433b, y6 = (k) => 6 + 3.2 * k;
const bands = {
  name: 'tsimiski-kouskoura bands', at: AT, seed: 16050, levels: 5, gf: 6, fh: 3.2, back: 0, first: 9, paint: BUTTER, worn: 0.2,
  ring: [[-48.6, -7.7, 0], [-36.8, -18.5, 1], [-26.8, -9.8, 1], [-28.4, -3.4, 1], [-45.8, 2.1, 0]], frames: { T: { wall: 1 }, C: { wall: 2 }, W: { wall: 3 } }, storeys: { 1: [[13.25, 'blind']], 2: [[6.6, 'blind']], 3: [[18.25, 'blind']] },
  plain: [['T', 0, null, -0.8, 6, 0, 0x4a463f], ['C', 0, null, -0.8, 6, 0, 0x4a463f], ['W', 0, null, -0.8, 6, 0, 0x4a463f]],
  panes: [
    ['T', 0.5, 5.2, 0.1, 3.2, 0.05, BIG, MARKET, 4], ['T', 6, 9.2, 0.1, 3.2, 0.05, BIG, SMALL, 3], ['T', 10.3, 12.9, 0.1, 3.2, 0.05, BIG, CLOTHES, 2], ['C', 0.7, 5.9, 0.1, 3.2, 0.05, BIG, SMALL, 4], ['W', 2, 7, 0.1, 3.2, 0.05, BIG, SMALL, 4], ['W', 8.2, 11.4, 0.1, 3.2, 0.05, BIG, CAFE, 2], ['W', 12.6, 14, 0, 2.7, 0.05, DOOR], ['W', 14.9, 17.8, 0.1, 3.2, 0.05, BIG, CAFE, 2],
    ...up(4, (k) => [...rows('T', [1.9, 5.2, 8], 1.9, y6(k) + 0.95, 1.55, k + 1, 3), ...rows('T', [11.4], 1.5, y6(k) + 0.95, 1.55, k + 1), ...rows('C', [3.3], 2.6, y6(k) + 0.95, 1.55, k + 1, 4), ...rows('W', [2.8, 6.6, 10.4, 14.4], 1.9, y6(k) + 0.95, 1.55, k + 1, 3)]),
  ],
  boxes: [
    ...up(3, (k) => [['T', 0, 9.7], ['C', -0.4, 7], ['W', 0, 18.25]].flatMap(([f, a, z]) => [[f, a, z, y6(k) - 0.15, y6(k) + 0.8, 0, 0.75, 0xeee5ce], [f, a, z, y6(k) + 0.8, y6(k) + 0.95, 0, 0.85, BAND], [f, a, z, y6(k) - 0.35, y6(k) - 0.15, 0, 0.85, BAND]])),
    ...[['T', 0, 13.25], ['C', -0.4, 7], ['W', 0, 18.25]].flatMap(([f, a, z]) => [[f, a, z, 15.35, 15.6, 0, 0.9, BAND], [f, a, z, 18.7, 19, 0, 0.7, BAND], [f, a, z, 19, 19.7, -0.25, 0, BUTTER], [f, a, z, 3.4, 4.5, 0, 0.3, 0x3a3631]]), ['T', 0, 3.4, 15.6, 16.3, 0, 1, 0xeee5ce], ['C', -0.4, 7, 15.6, 16.3, 0, 1, 0xeee5ce],
    ['T', 9.4, 10.1, -0.4, 5.6, 0, 0.25, 0x5b554d], ['T', 5.4, 5.8, -0.4, 3.4, 0, 0.2, 0x5b554d],
  ],
  boards: [['T', 1.1, 2.7, 8, 8.45, 0.1, 'esportes', 0.3]],
  pictures: { esportes: plate(170, 48, '#2b2c2f', [['esportes', 0.52, 'round', 34, '#f0f0ee']]) },
  street: [['clear', 'T', 3.2, 3.8, 1.8, 'stuff'], ['kiosk', 'T', 3.2, 3.8, 2.8]],
  glows: [['T', 7.6, 1.3, 3, 2, 2, 1.8], ['T', 11.6, 1.3, 3, 1.8, 2, 1.7], ['C', 3.3, 1.3, 3, 2.4, 2, 1.6], ['W', 4.5, 1.3, 3, 2.6, 2, 1.5], ['W', 10, 1.3, 3, 2, 2, 1.5]],
};

// ---- the pale yellow house with the round corner
const LEMON = 0xeee2b4, MILK = 0xf1eee4, y7 = (k) => 5.7 + 3.1 * k;
const lemon = {
  name: 'tsimiski-kouskoura lemon', at: AT, seed: 16056, levels: 7, gf: 5.7, fh: 3.1, back: 0, first: 9, paint: MILK,
  ring: [[-10.1, -68.4, 0], [4.1, -58.9, 2], [-9.4, -40.1, 1], [-13.1, -36.7, 1], [-16.6, -34.7, 1], [-20.5, -34.9, 1], [-32.4, -45.1, 0]], frames: { T: { wall: 5 }, A: { wall: 4 }, C: { wall: 3 }, K: { wall: 2 } }, storeys: { 5: [[15.67, 'blind']], 4: [[3.9, 'blind', { tint: LEMON }]], 3: [[4.03, 'blind']], 2: [[5.02, 'blind', { tint: LEMON }]] },
  plain: [['T', 0, null, -0.8, 5.7, 0, 0xd8d2c0], ['A', 0, null, -0.8, 5.7, 0, 0xd8d2c0], ['C', 0, null, -0.8, 5.7, 0, 0xd8d2c0], ['K', 0, null, -0.8, 5.7, 0, 0xd8d2c0]],
  panes: [
    ['T', 0.6, 4, 0.2, 2.9, 0.05, BIG, SMALL, 2], ['T', 5, 8.6, 0.1, 3, 0.09, BIG, CLOTHES, 3], ['T', 9.5, 12.5, 0.1, 3, 0.09, BIG, CLOTHES, 2], ['T', 13.2, 15.3, 0.1, 3, 0.05, BIG, SMALL, 1], ['A', 0.5, 3.4, 0.1, 3, 0.05, BIG, SMALL, 2], ['C', 0.4, 3.6, 0.1, 3, 0.09, BIG, CLOTHES, 2], ['K', 0.6, 4.4, 0.1, 3, 0.05, BIG, SMALL, 2],
    ...up(6, (k) => [...rows('T', [2.2], 1.1, y7(k) + 0.4, 2, k + 1, 1, k < 2 ? 0.75 : 0.05), ...rows('T', [6.4, 9], 1.2, y7(k) + 0.1, 2.3, k + 1), ...rows('T', [13.6], 0.8, y7(k) + 0.4, 2, k + 1, 1), ...rows('A', [2], 1, y7(k) + 0.4, 1.9, k + 1, 1), ...rows('C', [2], 1.2, y7(k) + 0.1, 2.3, k + 1), ...rows('K', [2.5], 1.1, y7(k) + 0.4, 1.9, k + 1)]),
  ],
  boxes: [
    ['T', 0.5, 3.9, 5.7, 12.2, 0, 0.7, LEMON], ['T', 0.3, 4.1, 12.1, 12.4, 0, 0.85, 0xdfd09a], ['T', 11.9, 15.67, 5.7, 24.3, 0, 0.06, LEMON],
    ...up(6, (k) => [['T', 4.9, 10.6, y7(k) - 0.2, y7(k), 0, 1.15, MILK], ...(k > 2 ? [['T', 0.9, 3.7, y7(k) - 0.2, y7(k), 0, 1, MILK]] : []), ['C', 0.7, 3.3, y7(k) - 0.2, y7(k), 0, 0.9, MILK], ...leaves('T', [6.4, 9], 1.2, y7(k) + 0.1, 2.3, 0x7d8a80)]),
    ...[['T', 15.67], ['A', 3.9], ['C', 4.03], ['K', 5.02]].flatMap(([f, z]) => [[f, 0, z, 24.1, 24.5, 0, 0.5, 0xe9e3d2], [f, -0.6, z + 0.6, 4.1, 4.6, 0, 1.7, 0x2b2b2c]]),
    ['T', 4.6, 12.8, 0, 3.6, 0, 0.06, 0x2a2927], ['C', 0, 4.03, 0, 3.6, 0, 0.06, 0x242325],
  ],
  rails: up(6, (k) => [['T', 4.93, 10.57, y7(k), 0.95, 1.12, 'bars', 0x4f504c], ['C', 0.73, 3.27, y7(k), 0.95, 0.87, 'bars', 0x4f504c], ...(k > 2 ? [['T', 0.93, 3.67, y7(k), 0.95, 0.97, 'bars', 0x4f504c]] : [])]),
  boards: [['T', 9.7, 12.2, 3.05, 3.55, 0.08, 'bettina', 0.5]], pictures: { bettina: plate(250, 50, '#2a2927', [['BETTINA', 0.54, 'plain', 32, '#e9e7e2']]) },
  glows: [['T', 2.3, 1.3, 3, 2, 2, 1.7], ['T', 6.8, 1.3, 3, 2, 2, 1.7], ['T', 11, 1.3, 3, 2, 2, 1.7], ['C', 2, 1.3, 3, 1.8, 2, 1.6]],
};

export const PORTRAITS = { '22_27': { 17920: square, 24274: cafe, 24264: tzimas, 20490: bank, 20484: tiger, 20483: long, 16050: bands, 16056: lemon } };
