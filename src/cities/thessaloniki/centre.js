// Αριστοτέλους from the sea up to Εγνατία, and the streets that cross it: what the map cannot say. See ground.js.
// The buildings themselves are in tools/cities/thessaloniki-landmarks.mjs, `hebrard`.
import { CHUNK } from '../../../tools/grid.mjs';
import CITY from './city.js';
import * as square from './square.js';

/** The fronts with arcades, house by house: the same corners as there. */
const ACROSS = [0.82, 0.57]; // towards the east side of the street, across it
const WEST = [
  [[97.3, -119.1], [108.7, -135.3]], [[108.7, -135.3], [119.4, -150.6]], [[119.4, -150.6], [128.0, -162.7]], [[128.0, -162.7], [141.0, -181.2]], [[149.1, -192.8], [160.3, -208.7]],
  [[160.3, -208.7], [177.3, -232.8]], [[177.3, -232.8], [190.3, -251.4]], [[203.0, -269.4], [209.0, -278.1]], [[209.0, -278.1], [225.6, -301.6]], [[225.6, -301.6], [236.7, -317.4]],
  [[-47.3, 21.6], [-35.7, 6.9]], [[-35.4, 7.2], [-18.9, -14.0]], [[-5.2, -32.1], [-18.9, -14.0]], [[-5.2, -32.1], [8.9, -49.4]], [[83.8, -99.9], [68.1, -77.6]],
];
const EAST = [
  [[120.4, -97.7], [132.7, -115.5]], [[132.7, -115.5], [149.6, -139.9]], [[149.6, -139.9], [157.7, -151.8], [165.1, -162.5]], [[172.9, -173.7], [184.4, -190.4]], [[184.4, -190.4], [189.0, -196.9], [192.6, -202.2]],
  [[192.6, -202.2], [201.9, -215.7]], [[201.9, -215.7], [205.2, -220.4], [215.8, -235.8]], [[227.1, -252.2], [236.5, -265.7]], [[236.5, -265.7], [248.9, -283.6]], [[248.9, -283.6], [260.0, -299.7]],
  [[39.1, 69.6], [28.1, 84.4]], [[39.1, 69.6], [45.0, 61.8]], [[45.0, 61.8], [59.4, 43.6]], [[59.4, 43.6], [74.3, 25.1]], [[74.3, 25.1], [87.5, 7.5]], [[107.6, -79.3], [98.5, -66.1], [92.2, -57.0]],
];
/** The two round ones on the square: the hotel and the cinema. */
const ROUND = [
  [[26.4, -58.1], [27.8, -59.5], [29.3, -60.7], [32.3, -62.8], [37.5, -65.0], [41.3, -65.6], [45.1, -65.6], [50.1, -64.8], [54.5, -63.5], [57.2, -62.0], [68.1, -77.6]],
  [[92.2, -57.0], [84.9, -46.3], [89.4, -38.3], [91.3, -31.5], [91.6, -24.6], [91.3, -19.5], [90.4, -15.0], [88.8, -11.3], [87.0, -9.0]],
];
/** So that it looks the way (x, z) points: see arcades.js. */
const looking = (line, [x, z]) => { const [a, b] = [line[0], line.at(-1)]; return { line: (b[1] - a[1]) * x - (b[0] - a[0]) * z > 0 ? line : [...line].reverse() }; };
const arcades = [...WEST.map((l) => looking(l, ACROSS)), ...EAST.map((l) => looking(l, ACROSS.map((v) => -v))), looking(ROUND[0], [0, 1]), looking(ROUND[1], [-1, 0])];

/** Who keeps shop there: OpenStreetMap knows them, but the map leaves out what lies inside a modelled building. [x, z, name, 0 a shop, 1 pharmacy, 2 somewhere to eat or drink, 4 bank] */
const KEEPERS = [
  [-45.5, 13.1, 'Starbucks', 2], [-36.7, 2.8, 'TGI Fridays', 2], [-32, -4.3, 'Solomonidis', 2], [-24.3, -12.1, 'box', 2], [-10.9, -28.6, 'Ρεφανίδης', 0], [-4.1, -37.1, 'Crats Fried Chicken', 2], [2.7, -46.9, 'Mono', 0],
  [38.2, 74.5, 'Mojo Cafe Bar', 2], [41.3, 70, 'Bufala Gelato', 2], [54.7, 53, 'KFC', 2], [64.4, 42, 'Εθνική Τράπεζα', 4], [74.6, 28.7, 'Σαββίκος', 2], [79.3, 21.8, 'Σουβλακια 22', 2], [86.9, 13.6, 'SAVVIDIS', 0],
  [26, -62, 'Replay', 0], [58.7, -69.1, 'Gofas', 0], [61.9, -73.7, 'One exchange', 4], [78.6, -97.5, 'παραδοσιακό', 2], [98.9, -62.2, 'Μπαρμπουνάκης', 0], [108.5, -72.4, 'Τερκενλής', 0],
  [97.4, -128.2, 'Cos', 0], [102.7, -133.7, 'Eyeart', 0], [112.5, -144, 'Ιανός', 0], [120.1, -157, 'Hondos Center', 0], [126.9, -166.7, 'Ζάννης', 0], [133.4, -178.5, 'Σπιτικό', 2], [148, -199.3, 'Τράπεζα Πειραιώς', 4], [186.1, -250.9, 'Εθνική Τράπεζα', 4],
  [208.6, -284, 'Today’s Delicious', 2], [221.4, -300.7, 'BaristART', 2], [125.1, -99.9, 'Patafritas', 2], [133.7, -111.9, 'Dolce', 2], [139.5, -117.6, 'Cafe Palermo', 2], [143.5, -123.1, 'Το κατώι του Βιβλίου', 0], [166.1, -155.7, 'Toys Shop', 0],
  [175.7, -174.1, 'Woods', 2], [179, -178.9, 'Αθανασιάδης', 0], [182.8, -181.6, 'Αγγελόπουλος', 0], [187.3, -188, 'Ήμαρ', 2], [196.4, -201.5, 'Fantom', 0], [214, -226.9, 'ΤΡΑΙΝΟΣΕ', 0], [233.5, -254.4, 'Olive Oil & Oregano', 2], [250, -278.1, 'EL GATO NEGRO', 2],
  [255.4, -288.5, 'Ο Γύρος της Αριστοτέλους', 2], [259.1, -293.7, 'Ζορμπά', 2],
];
function tend(c) {
  const here = KEEPERS.filter(([x, z, name]) => x >= c.ox && x < c.ox + CHUNK && z >= c.oz && z < c.oz + CHUNK && !c.shops.some((s) => s[4] === name && Math.hypot(c.ox + s[0] / 50 - x, c.oz + s[1] / 50 - z) < 20));
  square.tend(c, PIECES);
  if (here.length) c.shops = [...c.shops, ...here.map(([x, z, name, kind]) => [(x - c.ox) * 50, (z - c.oz) * 50, 0, 180, name, kind])];
}

// ---------------------------------------------------------------- before the arcades
const PLAIN = 0, PLANT = 7, GLOBE = 14; // see L in chunk.worker.js
const OUT = 6.5, EVERY = 15, KERB = 0.14, IRON = 0x1d2624, LIGHT = [11, 5.6, 4.3, 2.6]; // metres from the front, and from one lamp to the next; how far one throws its light, and its colour
/** Cast-iron lamps with two globes, in a row before every front: [x, z, along the front]. */
export const LAMPS = arcades.flatMap(({ line }) => line.slice(1).flatMap(([bx, bz], k) => {
  const [ax, az] = line[k], l = Math.hypot(bx - ax, bz - az), r = [(bx - ax) / l, (bz - az) / l], n = Math.floor((l + 3) / EVERY) || +(l > 9);
  return Array.from({ length: n }, (_, i) => { const u = (l * (i + 0.5)) / n; return [ax + r[0] * u + r[1] * OUT, az + r[1] * u - r[0] * OUT, r]; });
})).filter(([x, z]) => Math.hypot(x - 81.5, z + 39.1) > 2); // there a lane crosses

/** The planted beds of the square, each within a kerb of stone (OpenStreetMap: grass with barrier=wall). */
const PLANTED = [
  [[-11.6, 0.8], [-7.4, -5], [2.7, 2.4], [-1.6, 8.2]], [[-4.6, -9.4], [-0.5, -15.4], [1.5, -14], [-2.6, -8]], [[15.8, -40.2], [11.1, -33.6], [14.5, -31.3], [19.1, -37.8]], [[-32.8, 40], [-31.2, 37.9], [-21.8, 37], [-13, 43.7], [-18.5, 50.9]],
  [[9.5, 72.3], [8.9, 60.3], [0.1, 53.6], [-5.5, 60.8]], [[11.4, 59.8], [11.2, 71.1], [35.1, 39.2], [29.7, 35.2]], [[-29.4, 35.3], [-10.2, 8.9], [-4.4, 13.1], [-19.2, 33.5]], [[1.1, -5.4], [23, -34.5], [37, -24], [32.6, -18.1], [24.2, -24.4], [6.8, -1.2]],
  [[44, 27.1], [65.8, -2], [51.7, -12.5], [47.3, -6.6], [55.8, -0.3], [38.4, 22.9]], [[-19.5, 11.4], [-15.4, 5.3], [-13.3, 6.7], [-17.4, 12.8]], [[-33.5, 28.2], [-38.2, 34.8], [-34.9, 37.1], [-30.2, 30.6]], [[32, 32.4], [36.3, 26.6], [46.3, 34], [42.1, 39.8]],
  [[69.4, -0.3], [64.7, 6.2], [68.1, 8.6], [72.8, 2]], [[49, 30.5], [53.1, 24.4], [55.1, 25.8], [51, 31.8]], [[34.1, 51.2], [38.2, 45.2], [40.3, 46.5], [36.2, 52.6]], [[20.3, 67.2], [15.6, 73.8], [18.9, 76.1], [23.6, 69.6]],
];
/** The same in convex pieces: two of them go round a corner. */
const CORNERS = { 7: [[0, 1, 4, 5], [1, 2, 3, 4]], 8: [[0, 5, 4, 1], [1, 4, 3, 2]] };
const PIECES = PLANTED.flatMap((p, k) => (CORNERS[k] || [p.map((_, i) => i)]).map((of) => of.flatMap((i) => p[i])));
const BEDS = PLANTED.map((p) => (p.reduce((sum, [x, z], k) => { const [a, b] = p[(k + 1) % p.length]; return sum + x * b - a * z; }, 0) > 0 ? p : [...p].reverse())); // all the same way round: the outside is to the left
const SEAT = 0.2, THICK = 0.3, CLIPPED = 0.66, BEFORE_CAFES = [1, 2, 9, 10, 12, 13, 14, 15], IN_FLOWER = [3, 4], STONE = 0xd8d0bd, HEDGE = 0x3f6b34, FLOWERS = 0xd9a13a; // metres
/** Their sides: [ax, az, bx, bz]. */
const SIDES = BEDS.flatMap((p, bed) => p.map(([ax, az], k) => [ax, az, ...p[(k + 1) % p.length], bed]));
const inPiece = (x, z, i, j) => Math.floor((x - CITY.x0) / CHUNK) === i && Math.floor((z - CITY.z0) / CHUNK) === j;
const walls = (i, j) => SIDES.filter(([ax, az, bx, bz]) => inPiece((ax + bx) / 2, (az + bz) / 2, i, j)).map((s) => s.slice(0, 4));

/** One side of a bed: the kerb, behind it a clipped hedge where people sit at tables, and flowers towards the sea. */
function bed(P, [ax, az, bx, bz, which], ox, oz, H, fine) {
  const l = Math.hypot(bx - ax, bz - az), r = [(bx - ax) / l, (bz - az) / l], n = [r[1], -r[0]], N = Math.max(1, Math.round(l / (fine ? 5 : 9))), ground = (x, z) => H(x, z) + KERB;
  for (let k = 0; k < N; k++) {
    const u0 = (l * k) / N, u1 = (l * (k + 1)) / N, at = (u, o) => [ax + r[0] * u + n[0] * o, az + r[1] * u + n[1] * o], ya = ground(...at(u0, 0)), yb = ground(...at(u1, 0));
    const slab = (o0, o1, v0, v1, col, layer = PLAIN, e = 0) => { // from o0, outside, to o1, inside
      const p = (u, o, v) => { const [x, z] = at(u, o); return [x - ox, (u === u0 ? ya : yb) + v, z - oz]; }, a = u0 - (k ? 0 : e), b = u1 + (k === N - 1 ? e : 0), q = (u, o, v) => { const s = p(u === a ? u0 : u1, o, v); return [s[0] + r[0] * (u === a ? a - u0 : b - u1), s[1], s[2] + r[1] * (u === a ? a - u0 : b - u1)]; };
      P.quad(q(b, o0, v0), q(a, o0, v0), q(a, o0, v1), q(b, o0, v1), [n[0], 0, n[1]], layer, col, l / N / 1.4, (v1 - v0) / 1.4);
      P.quad(q(b, o0, v1), q(a, o0, v1), q(a, o1, v1), q(b, o1, v1), [0, 1, 0], layer, col, l / N / 1.4, (o0 - o1) / 1.4);
      if (fine) P.quad(q(a, o1, v0), q(b, o1, v0), q(b, o1, v1), q(a, o1, v1), [-n[0], 0, -n[1]], layer, col, l / N / 1.4, (v1 - v0) / 1.4);
    };
    slab(0, -THICK, -0.3, SEAT - 0.07, STONE), slab(0.04, -THICK - 0.04, SEAT - 0.07, SEAT, 0xe8e2d3, PLAIN, 0.04);
    if (BEFORE_CAFES.includes(which)) slab(-THICK - 0.1, -THICK - 0.62, 0, CLIPPED, HEDGE, PLANT);
    if (fine && IN_FLOWER.includes(which)) slab(-THICK - 0.5, -THICK - 1.1, 0, 0.3, FLOWERS, PLANT);
  }
}

function build(P, i, j, H, fine) {
  const ox = CITY.x0 + i * CHUNK, oz = CITY.z0 + j * CHUNK, glows = [], spots = [];
  for (const [x, z, r] of LAMPS) {
    if (x < ox || x >= ox + CHUNK || z < oz || z >= oz + CHUNK) continue;
    const y = H(x, z) + KERB, n = [r[1], -r[0]], box = (u, v, hr, hn, h, col = IRON, layer = PLAIN) => P.box([x - ox + r[0] * u, y + v, z - oz + r[1] * u], r, n, hr, hn, h, layer, col);
    box(0, -0.2, 0.2, 0.2, 0.75), box(0, 0.55, 0.13, 0.13, 0.35), box(0, 0.9, 0.05, 0.05, 3.3), box(0, 3.7, 0.62, 0.03, 0.05), box(0, 4.2, 0.05, 0.05, 0.14);
    if (fine) box(0, 1.6, 0.085, 0.085, 0.08), box(0, 3.1, 0.085, 0.085, 0.08), box(0, 3.45, 0.3, 0.02, 0.04);
    for (const e of [-0.56, 0.56]) box(e, 3.75, 0.07, 0.07, 0.08), globe(P, x - ox + r[0] * e, y + 4.03, z - oz + r[1] * e, 0.21, fine ? 8 : 5);
    glows.push(x - ox, y + 3.6, z - oz, ...LIGHT), spots.push(x, z, 0.4);
  }
  for (const [x, z] of square.MASTS) {
    if (x < ox || x >= ox + CHUNK || z < oz || z >= oz + CHUNK) continue;
    const y = H(x, z) + KERB, [r0, r1] = square.SQUARE.r, r = [r0, r1], n = [-r1, r0], at = [x - ox, y, z - oz];
    P.box([at[0], y - 0.2, at[2]], r, n, 0.09, 0.09, 10.2, PLAIN, 0x23402f), P.box([at[0], y + 9.9, at[2]], r, n, 0.75, 0.05, 0.08, PLAIN, 0x23402f);
    for (const e of [-0.6, 0.6]) P.box([at[0] + r0 * e, y + 9.95, at[2] + r1 * e], r, n, 0.22, 0.16, 0.3, PLAIN, 0x3a3f40);
    spots.push(x, z, 0.4);
  }
  for (const s of SIDES) if (inPiece((s[0] + s[2]) / 2, (s[1] + s[3]) / 2, i, j)) bed(P, s, ox, oz, H, fine);
  return { glows, spots };
}
function globe(P, x, y, z, R, n) {
  for (const [h0, r0, h1, r1] of [[-0.95, 0.35, -0.2, 0.98], [-0.2, 0.98, 0.55, 0.82], [0.55, 0.82, 1, 0.05]]) for (let k = 0; k < n; k++) {
    const [a, b] = [k, k + 1].map((q) => (q / n) * 6.2832), p = (t, r, h) => [x + Math.cos(t) * r * R, y + h * R, z + Math.sin(t) * r * R];
    P.quad(p(b, r0, h0), p(a, r0, h0), p(a, r1, h1), p(b, r1, h1), [Math.cos(a), h0 + 0.3, Math.sin(a)], GLOBE, 0xffffff);
  }
}

// ---------------------------------------------------------------- who is there
/** Somebody who sits on a bench: on which, how far from its middle. */
const sits = (bench, off, thing) => { const [x, z, h] = square.BENCHES[bench]; return ['guest', x - Math.sin(h) * off, z + Math.cos(h) * off, h, thing, 'sit']; };
const STATUE = [32, 29]; // Αριστοτέλης: who has an exam touches his toe
const stands = (dx, dz, thing) => ['guest', STATUE[0] + dx, STATUE[1] + dz, Math.atan2(-dz, -dx), thing, ...(thing ? ['hold'] : [])];
export const crowd = {
  list: [stands(-2.9, 1.1), stands(-4.6, 2.6, 'phone'), sits(5, -0.35), sits(5, 0.35), stands(-4.1, 3.6), sits(7, -0.4), sits(7, 0.3), sits(9, 0.1), sits(4, -0.2), sits(2, -0.35), sits(2, 0.4), sits(11, -0.4), sits(11, 0.35), sits(14, 0)],
  x: 20, from: [-20, 60], hours: [10, 2.5], many: [14, 5], steps: [],
};

/** Before the windows of Τσιμισκή and Μητροπόλεως somebody always stands: [x, z, which way the window is]. */
const WINDOWS = [
  [-44.8, -195.1, 2.2], [61.7, -142, -0.93], [146.8, -53.9, 2.22], [254.3, 8.3, -0.88], [337, 102.2, 2.28], [446.8, 172.1, -0.87], [525.4, 263.7, 2.27], [732.4, 408.2, -0.91], [815.4, 493.4, 2.24],
  [64.5, -23.8, -0.93], [176.7, 74.6, 2.22], [303.5, 149.1, -0.87], [415.9, 259.1, 2.27], [543.6, 351.5, -0.87],
];
export const shoppers = WINDOWS.map(([x, z, h], k) => {
  const at = (u, turn, thing) => ['guest', x - Math.sin(h) * u, z + Math.cos(h) * u, h + turn, thing, ...(thing ? ['hold'] : [])];
  return { list: [at(0, 0.1), ...(k % 3 ? [at(0.75, -0.7)] : [at(0.9, 2.6, 'phone')]), ...(k % 2 ? [at(-1.6, 1.9, 'phone')] : [])], x, from: [z, z], hours: [9.5, 21.5], many: [3, 2], steps: [] };
});

export default { tend, arcades, build, walls };
