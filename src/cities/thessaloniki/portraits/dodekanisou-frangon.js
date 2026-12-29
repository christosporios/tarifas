// Δωδεκανήσου and Φράγκων, measured on panoramas of Saturday 8 August 2026 (mapillary 926687449778649, 1702884834347300, 28054469494148803, 1094271739691806, 1570345454496140, 1077658618167515, 2584537961960541, 1319337601252101).
import { BAKERY, BIG, CAFE, DOOR, OFFICE, SMALL, ground, says } from './draw.js';

const AT = [-378, -626], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** A house that stands on pillars over the pavement. The wall of the ground floor lies `deep` metres (one number for each wall) behind the outline of the map, and the upper storeys come forward as blocks. Frames: the walls behind as i0, i1 ..., the outline as o0, o1 ... */
const arcaded = (ring, deep) => {
  const n = ring.length, line = (i) => { const [A, B] = [ring[i], ring[(i + 1) % n]], l = Math.hypot(A[0] - B[0], A[1] - B[1]), r = [(A[0] - B[0]) / l, (A[1] - B[1]) / l]; return { p: [B[0] + r[1] * deep[i], B[1] - r[0] * deep[i]], r }; };
  const inner = ring.map(([, , sort], i) => { const [a, b] = [line((i + n - 1) % n), line(i)], x = a.r[0] * b.r[1] - a.r[1] * b.r[0], t = ((b.p[0] - a.p[0]) * b.r[1] - (b.p[1] - a.p[1]) * b.r[0]) / x; return [a.p[0] + a.r[0] * t, a.p[1] + a.r[1] * t, sort]; });
  const frames = {}, len = {}, storeys = {};
  deep.forEach((d, i) => {
    const [A, B] = [inner[i], inner[(i + 1) % n]], l = Math.hypot(A[0] - B[0], A[1] - B[1]), r = [(A[0] - B[0]) / l, (A[1] - B[1]) / l], on = ([x, z]) => [(x - B[0]) * r[0] + (z - B[1]) * r[1], -(x - B[0]) * r[1] + (z - B[1]) * r[0]];
    (frames['i' + i] = { wall: i }), (storeys[i] = [[l, 'blind']]), (len['i' + i] = l);
    if (d) (frames['o' + i] = { wall: i, from: on(ring[(i + 1) % n]), to: on(ring[i]) }), (len['o' + i] = Math.hypot(ring[i][0] - ring[(i + 1) % n][0], ring[i][1] - ring[(i + 1) % n][1]));
  });
  return { ring: inner, frames, storeys, len };
};
/** The storeys over the arcade: a block and the wall before it. */
const block = (f, len, y0, y1, deep, col) => ({ box: [f, 0, len, y0, y1, -deep + 0.02, 0, col], wall: [f, 0, len, y0, y1, 0.02, col] });
/** A slab that runs round the corner, from o0 to o1 out of the walls. */
const slab = (path, y0, y1, o, col) => ({ path, profile: [[0, y0], [o, y0], [o, y1], [0, y1]], col });
/** Panes in rows under white bands: [front, from, to] for each of n storeys. */
const ribbons = (f, a, z, n, gf, fh, y0, y1, bays, o = 0.07) => up(n, (k) => [[f, a, z, gf + fh * k + y0, gf + fh * k + y1, o, BIG, OFFICE, bays, k + 1]]);
const cooler = (f, gf, fh, list, y = 0.1, o = 0.14) => list.map(([u, k]) => [f, u, u + 0.85, gf + fh * k + y, gf + fh * k + y + 0.58, o, o + 0.45, 0xdad8d0]);

// ---- the grill at the point of the house with the pink bands, and the grey offices next to it
const PINK = 0xc08a76, WHITE = 0xe2dfd6, MG = 4.6, MF = 3, MH = MG + 7 * MF, MROUND = [['W', 0], ['W'], ['S']];
const mono = (cols) => (g, w, h) => { ground(g, w, h, '#1b1b1c'); const tall = cols === 1, a = tall ? w * 0.56 : w * 0.2, b = h * (tall ? 0.21 : 0.38), x0 = tall ? w * 0.22 : w * 0.3, y0 = tall ? h * 0.06 : h * 0.11; (g.strokeStyle = '#f1efe8'), (g.lineWidth = 3); (tall ? ['MO', 'NO', 'GY', 'RO'] : ['MO', 'GY', 'NO', 'RO']).forEach((t, k) => { const x = x0 + (tall ? 0 : (k % 2) * a), y = y0 + (tall ? k : k >> 1) * b; g.strokeRect(x, y, a, b), says(g, t, x + a / 2, y + b * 0.54, a * 0.86, 'wide', b * 0.72, '#f1efe8', 800); }); };
const grill = {
  name: 'dodekanisou-frangon grill', at: AT, seed: 18850, levels: 8, gf: MG, fh: MF, back: 0, first: 9, paint: WHITE, worn: 0.3,
  ring: [[13, -1.9, 1], [7.9, -5.1, 1], [7.4, -25.2, 0], [18.2, -28.5, 2], [19.5, -13.1, 0]], frames: { S: { wall: 0 }, W: { wall: 1 } }, storeys: { 0: [[6.02, 'blind']], 1: [[20.1, 'blind']] },
  plain: [['S', 0, null, -0.8, MG, 0, 0x242324], ['W', 0, 10, -0.8, MG, 0, 0x4b443f], ['W', 10, null, -0.8, MG, 0, 0x242324]],
  panes: [...ribbons('W', 0.2, 20, 7, MG, MF, 0.95, 2.62, 17), ...ribbons('S', 0.1, 5.9, 7, MG, MF, 0.95, 2.62, 5), ['W', 0.6, 4.4, 0.1, 2.8, 0.06, BIG, SMALL, 3], ['W', 5.4, 9.4, 0.1, 2.8, 0.06, BIG, SMALL, 3], ['W', 10.6, 13.2, 0.1, 2.9, 0.06, BIG, CAFE, 2], ['W', 14.2, 18.2, 0.9, 2.9, 0.06, BIG, CAFE, 3], ['S', 2.4, 5.8, 0.1, 2.9, 0.06, BIG, CAFE, 3]],
  boxes: [
    ['W', 14.1, 16.6, 0, 0.9, 0, 0.2, 0xc8542a], ['W', 16.6, 18.3, 0, 0.9, 0, 0.2, 0xe5e2da], ['W', 0, 10, 3.2, 3.6, 0, 1.3, 0xe5e2da], ['W', 0.2, 4.6, 2.85, 3.2, 0, 0.2, 0x9e2f2c], ...up(5, (k) => [['W', 0.02 + 4.9 * k, 0.3 + 4.9 * k, MG, MH, 0, 0.12, WHITE]]),
    ...cooler('W', MG, MF, [[2, 6], [3.4, 5], [8, 5], [9.2, 5], [5.4, 4], [6.6, 4], [12, 4], [14.4, 3], [8, 3], [3, 2], [11.8, 2], [10.4, 1], [15.2, 0], [18.4, 0]]), ...cooler('S', MG, MF, [[4.8, 5], [4.6, 3], [4.8, 1], [3.6, 0], [4.8, 0]]),
  ],
  // each storey has a white sill and under it a band of pink plaster
  sweeps: [...up(7, (k) => [slab(MROUND, MG + MF * k + 0.42, MG + MF * k + 0.95, 0.12, WHITE), slab(MROUND, MG + MF * k - 0.12, MG + MF * k + 0.42, 0.16, PINK)]), slab(MROUND, MH - 0.36, MH - 0.02, 0.14, WHITE), slab(MROUND, MH - 0.02, MH + 0.8, 0.18, PINK)],
  cloths: [['W', 9.8, 20.4, 4.35, 1.7, 1.15, 0x1d1d1f], ['S', -0.4, 6.1, 4.35, 1.7, 1.15, 0x1d1d1f]],
  boards: [['W', 13.4, 17, 3.3, 4.25, 0, 'mono', 0, 'cloth'], ['S', 2.2, 5.4, 3.3, 4.25, 0, 'mono', 0, 'cloth'], ['S', 0.7, 1.8, 0.5, 2.9, 0.08, 'tall', 0.5]],
  pictures: { mono: [330, 130, mono(2)], tall: [120, 250, mono(1)] },
  glows: [['W', 15.5, 1.6, 3.6, 2.4, 1.9, 1.2], ['S', 3.6, 1.6, 3.4, 2.4, 1.9, 1.2]],
};
const SLATE = 0x70746d, OG = 5, OF = 3.05, OH = OG + 7 * OF;
const grey = {
  name: 'dodekanisou-frangon grey', at: AT, seed: 18849, levels: 8, gf: OG, fh: OF, back: 0, first: 2, paint: SLATE, worn: 0.45, flats: { rail: 'bars', iron: 0x55585a, cloth: false },
  ring: [[21.6, -11.4, 2], [25.5, -17.8, 2], [32.7, -14.2, 2], [37.5, -22.4, 2], [39.8, -21.1, 2], [41.6, -23.3, 0], [52, -17, 1], [33.2, 10.1, 1], [13, -1.9, 0], [19.5, -13.1, 2]], frames: { S: { wall: 7 }, E: { wall: 6 } }, storeys: { 7: [[23.48, 'blind']], 6: [[32.9, 'flats']] },
  plain: [['S', 0, null, -0.8, OG, 0, 0x6d706a], ['E', 0, null, -0.8, OG, 0, 0x6d706a]],
  panes: [
    ...up(9, (n) => up(7, (k) => [['S', 0.45 + 2.6 * n, 2.4 + 2.6 * n, OG + OF * k + 1, OG + OF * k + 2.55, 0.07, BIG, OFFICE, 2, k + 1]])), ['S', 6.4, 9.6, 0.1, 3.2, 0.06, BIG, SMALL, 3], ['S', 14.2, 17.2, 0.1, 3.2, 0.06, BIG, SMALL, 3], ['S', 18.2, 19.5, 0, 2.8, 0.06, DOOR], ...up(4, (k) => [['E', 1.4 + 8 * k, 7.4 + 8 * k, 0.1, 3, 0.06, BIG, SMALL, 4]]),
  ],
  boxes: [
    ...up(10, (k) => [['S', 0.02 + 2.6 * k, 0.24 + 2.6 * k, OG, OH, 0, 0.16, 0x8d918a]]).map((b) => (b[2] > 23.45 ? [b[0], 23.2, 23.46, ...b.slice(3)] : b)), ...up(8, (k) => [['S', 0, 23.46, OG + OF * k - 0.14, OG + OF * k + 0.14, 0, 0.2, 0x8d918a]]), ['S', 0, 23.46, OG - 0.35, OG - 0.14, 0, 0.9, 0x8d918a],
    ...cooler('S', OG, OF, [[1, 0], [3.8, 0], [6.4, 0], [9, 0], [11.6, 0], [14.4, 0], [19.4, 0], [1.2, 1], [6.6, 1], [9.2, 1], [14.2, 1], [4, 2], [6.4, 2], [11.8, 2], [17, 2], [1, 3], [9, 3], [14.4, 3], [19.6, 3], [3.8, 4], [6.6, 4], [11.6, 4], [1.2, 5], [9.2, 5], [14, 5], [17, 5], [4, 6], [11.8, 6], [19.4, 6]], 0.35, 0.05),
    ['S', 0.3, 23.2, OH + 1.6, OH + 1.8, -3, 0.5, 0x4a4c4a], ...up(6, (k) => [['S', 0.5 + 4.4 * k, 0.65 + 4.4 * k, OH, OH + 1.6, -0.2, -0.05, 0x4a4c4a]]),
  ],
  rails: [['S', 0, 23.46, OH + 0.1, 0.9, 0, 'bars', 0x6b6e6b]],
  boards: [['S', 0.9, 5.4, 3.3, 4.5, 0.08, 'carpets', 0.3], ['S', 0.5, 5.8, 0, 3.2, 0.05, 'red'], ['S', 10, 13.6, 0, 3.6, 0.05, 'pale'], ['S', 20, 23, 0, 3.6, 0.05, 'pale'], ['S', 6.4, 9.6, 3.3, 4.2, 0.06, 'blank']],
  pictures: {
    carpets: [420, 112, (g, w, h) => { ground(g, w, h, '#e4dfd6'), (g.fillStyle = '#b8322c'), g.fillRect(w * 0.06, h * 0.12, w * 0.88, h * 0.28), (g.fillStyle = '#e4dfd6'); for (let k = 0; k < 13; k++) g.fillRect(w * (0.1 + 0.062 * k), h * 0.18, w * 0.022, h * 0.16); says(g, 'ΠΛΑΣΤΙΚΑ ΔΑΠΕΔΑ - ΜΟΚΕΤΕΣ', w / 2, h * 0.58, w * 0.9, 'plain', 24, '#2f2b2a'), says(g, 'LAMINATE - ΠΕΡΣΙΔΕΣ', w / 2, h * 0.84, w * 0.8, 'plain', 24, '#2f2b2a'); }],
    red: [260, 160, (g, w, h) => { ground(g, w, h, '#8a5a50'), (g.fillStyle = '#714740'); for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2); }], pale: [180, 180, (g, w, h) => { ground(g, w, h, '#8b8a82'), (g.fillStyle = '#74736c'); for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2); (g.fillStyle = '#5c5b56'), g.fillRect(w * 0.5 - 2, 0, 4, h); }],
    blank: [150, 42, (g, w, h) => { ground(g, w, h, '#a5a79f'), (g.fillStyle = '#7b7e76'); for (let k = 0; k < 6; k++) g.fillRect(w * (0.14 + 0.12 * k), h * 0.32, w * 0.07, h * 0.36); }],
  },
  glows: [['S', 8, 1.2, 2.6, 1.6, 1.5, 1.3]],
};

// ---- the dark house of Lunchbox, and Γρηγόρης under the white balconies
const DUSK = 0x6c6d70, LG = 4, LF = 3.3, LTOP = LG + 3 * LF, NIGHT = 0x1e1e20, LROUND = [['N', 13.5], ['N'], ['H'], ['K']];
const HOOD = (f, u, y) => [[f, u - 1.05, u + 1.05, y, y + 0.45, 0, 0.75, 0x262629], [f, u - 0.95, u + 0.95, y + 0.45, y + 0.68, 0, 0.5, 0x262629]];
const lunch = {
  name: 'dodekanisou-frangon lunch', at: AT, seed: 17994, levels: 4, gf: LG, fh: LF, back: 0, first: 9, paint: DUSK, worn: 0.15,
  ring: [[23.7, 19.7, 1], [36.7, 27.9, 0], [31.9, 34.7, 2], [26.3, 31.1, 2], [22.5, 36.2, 0], [13.2, 36.3, 1], [12.3, 26.6, 1], [19.9, 24.8, 1]], frames: { N: { wall: 0 }, H: { wall: 7 }, K: { wall: 6 }, W: { wall: 5 } }, storeys: { 0: [[15.37, 'blind']], 7: [[6.36, 'blind']], 6: [[7.81, 'blind']], 5: [[9.74, 'blind']] },
  plain: [...['N', 'H', 'K', 'W'].map((f) => [f, 0, null, -0.8, LG, 0, 0x29292b])],
  panes: [
    ['N', 1, 7, 0.1, 3.1, 0.06, BIG, CAFE, 4], ['N', 8, 15, 0.1, 3.1, 0.06, BIG, CAFE, 5], ['H', 0.3, 6.05, 0.1, 3.1, 0.06, BIG, CAFE, 4], ['K', 0.4, 7.4, 0.1, 3.1, 0.06, BIG, CAFE, 5], ['W', 0.4, 2.2, 0.1, 2.8, 0.06, BIG, CAFE, 2], ['W', 3.4, 6.4, 0.1, 3, 0.06, BIG, SMALL, 2],
    ['H', 0.5, 5.9, LG + 1.1, LG + 2.7, 0.06, BIG, CAFE, 4, 1], ['K', 1.2, 4.4, LG + 1.1, LG + 2.7, 0.06, BIG, CAFE, 3, 1], ['N', 8.5, 14.8, LG + 1.1, LG + 2.7, 0.06, BIG, CAFE, 4, 1],
    ...[1, 2].flatMap((k) => [...[1.7, 4.65].map((u) => ['H', u - 0.8, u + 0.8, LG + LF * k + 0.7, LG + LF * k + 2.2, 0.06, BIG, CAFE, 2, k + 1]), ['K', 5, 6.4, LG + LF * k + 0.7, LG + LF * k + 2.2, 0.06, BIG, CAFE, 2, k + 1], ...[3, 7.4, 11.8].map((u) => ['N', u - 0.8, u + 0.8, LG + LF * k + 0.7, LG + LF * k + 2.2, 0.06, BIG, CAFE, 2, k + 1])]),
  ],
  boxes: [
    ...[1, 2].flatMap((k) => [...[1.7, 4.65].flatMap((u) => HOOD('H', u, LG + LF * k + 1.9)), ...HOOD('K', 5.7, LG + LF * k + 1.9), ...[3, 7.4, 11.8].flatMap((u) => HOOD('N', u, LG + LF * k + 1.9)), ...[1.7, 4.65].map((u) => ['H', u - 0.95, u + 0.95, LG + LF * k + 0.45, LG + LF * k + 0.62, 0, 0.35, 0x8b8c8f])]),
    ['H', 0, 6.36, LTOP, LTOP + 1, -0.3, 0.1, NIGHT], ['K', 0, 7.81, LTOP, LTOP + 1, -0.3, 0.1, NIGHT], ['N', 0, 15.37, LTOP, LTOP + 1, -0.3, 0.1, NIGHT],
    ...[['H', 0.05], ['H', 3.1], ['H', 6.05], ['K', 2.6], ['K', 5], ['K', 7.5], ['N', 7.3]].map(([f, u]) => [f, u, u + 0.26, -0.4, 3.4, 0, 0.3, 0x3a3a3d]),
    ['W', 0, 9.7, 3.55, LG + 0.65, 0, 0.8, 0x222224], ['W', 6.6, 7.5, -0.5, 3.55, 0, 0.7, 0xcfcdc5], ['W', 7.9, 9.2, 0, 2.3, 0, 0.12, 0xb0392b],
  ],
  sweeps: [slab(LROUND, 3.35, 3.9, 1.5, NIGHT), slab(LROUND, LG + LF - 0.3, LG + LF - 0.05, 0.4, 0x3a3a3d)],
  rails: [['H', 0.1, 6.25, LG + 0.1, 0.95, 1.35, 'glass', 0x8fb3a4], ['K', 0.6, 5, LG + 0.1, 0.95, 1.35, 'glass', 0x8fb3a4]],
  boards: [['K', 0.6, 4.6, LG - 0.05, LG + 0.85, 1.53, 'name', 1.1], ['H', 1.4, 5.4, 3.38, 3.86, 1.52, 'name', 0.8], ['H', 1, 5.4, LTOP + 0.05, LTOP + 0.95, 0.13, 'name', 0.9], ['W', 0.6, 4, 3.75, 4.5, 0.83, 'name', 0.5], ['W', 5.6, 9, 3.75, 4.5, 0.83, 'name', 0.5]],
  pictures: { name: [440, 100, (g, w, h) => { ground(g, w, h, '#1e1e20'), says(g, 'LUNCHBOX', w * 0.6, h * 0.54, w * 0.74, 'wide', 64, '#f4f4f2', 900), (g.fillStyle = '#f4f4f2'), g.beginPath(); for (let k = 0; k < 6; k++) g[k ? 'lineTo' : 'moveTo'](w * 0.115 + 34 * Math.sin((k * Math.PI) / 3), h * 0.5 - 34 * Math.cos((k * Math.PI) / 3)); g.fill(), (g.strokeStyle = '#1e1e20'), (g.lineWidth = 5), g.beginPath(), g.moveTo(w * 0.055, h * 0.36), g.lineTo(w * 0.115, h * 0.52), g.lineTo(w * 0.175, h * 0.36), g.moveTo(w * 0.055, h * 0.6), g.lineTo(w * 0.115, h * 0.76), g.lineTo(w * 0.175, h * 0.6), g.stroke(); }] },
  glows: [['H', 3.2, 1.6, 4, 2.4, 1.8, 1], ['K', 4, 1.6, 3.6, 2.4, 1.8, 1]],
};
const TRAV = 0xc9bda6;
const greg = {
  name: 'dodekanisou-frangon gregory', at: AT, seed: 17995, levels: 9, gf: 5.4, fh: 2.95, back: 1, first: 1, paint: 0xe3e2dd,
  ring: [[15.7, 57.6, 1], [13.2, 36.3, 0], [22.5, 36.2, 2], [24.9, 38.2, 2], [26.9, 42, 2], [26.9, 44.7, 2], [27.5, 45.6, 2], [25.4, 47.5, 2], [23.8, 46.5, 2], [22.9, 47.7, 2], [27, 50.9, 0], [23.3, 56.7, 0]], frames: { W: { wall: 0 } }, storeys: { 0: [[5.6, 'flats', { rail: 'bars', iron: 0xc3c6c6, cloth: 0xd9d3c4 }], [21.44, 'flats', { rail: 'glass', cloth: 0xd9d3c4 }]] },
  plain: [['W', 0, null, -0.8, 5.4, 0, 0x4d4a45]], panes: [['W', 2.5, 6.3, 0.1, 3, 0.06, BIG, BAKERY, 3], ['W', 7.6, 10.8, 0.1, 3, 0.06, BIG, BAKERY, 3], ['W', 12, 15.4, 0.1, 3, 0.06, BIG, CAFE, 3], ['W', 16.8, 20.2, 0.1, 3, 0.06, BIG, CAFE, 3], ...up(8, (k) => [['W', -9, -0.5, LG + 0.7 + 2.85 * k, LG + 3.5 + 2.85 * k, 0.32, BIG, OFFICE, 9, k + 1]])],
  boxes: [...[[0, 0.6], [1.4, 2.3], [6.5, 7.4], [10.9, 11.8], [15.6, 16.5], [20.4, 21.4]].map(([a, z]) => ['W', a, z, -0.6, 3.5, 0, 0.4, TRAV]), ['W', 0.6, 21.44, 3.5, 5.3, 0, 0.55, 0xd6d5cf], ['W', 0, 0.75, 3.5, 27, 0, 0.3, TRAV],
    // the tower of pale glass over the arcade next door belongs to this house, the low dark one only leans on it
    ['W', -9.5, 0, LG + 0.65, 27, -8, 0.05, 0xd9dad8], ['W', -9.5, -9, LG + 0.65, 27.5, 0, 0.5, 0xe6e6e3], ['W', -0.5, 0, LG + 0.65, 27.5, 0, 0.5, 0xe6e6e3], ['W', -9.5, 0, 26.9, 28.6, -8, 0.6, 0xe6e6e3], ...up(5, (k) => [['W', -8, -5.7, LG + 4.3 + 4 * k, LG + 5.5 + 4 * k, 0.3, 1.5, 0xdfdfdb]])],
  cloths: [['W', 1.2, 10.9, 3.6, 0.9, 0.45, 0x2f5a48], ['W', 11, 21, 3.6, 0.9, 0.45, 0x2f5a48]],
  boards: [['W', 5.6, 10.2, 3.85, 5.05, 0.57, 'greg', 0.9]],
  pictures: { greg: [420, 110, (g, w, h) => { ground(g, w, h, '#d6d5cf'), g.save(), g.transform(1, -0.06, -0.1, 1, 6, 10), says(g, 'Γρηγόρης', w / 2, h * 0.5, w * 0.92, 'brush', 88, '#2fc23c'), g.restore(); }] },
  glows: [['W', 5, 1.4, 3.4, 1.8, 2.1, 1.2], ['W', 9.4, 1.4, 3.4, 2.4, 2, 1.4]],
};

// ---- the bakery on pillars, under the pale offices
const PALE = 0xd4d1c7, TAUPE = 0xaaa595, BG = 4.9, BF = 2.95, BH = BG + 7 * BF;
const B = arcaded([[-18.2, -22.1, 1], [-26.6, -16.4, 1], [-54.6, -30.3, 1], [-50.4, -40, 2], [-37.7, -34.5, 1], [-32.9, -39, 1], [-34.6, -60.9, 0], [-21.5, -62.3, 1]], [2.4, 0, 0, 0, 0, 0, 0, 2.4]), HB = B.len.o0, SB = B.len.o7, FB = B.len.i1;
const sign = (second) => [560, 90, (g, w, h) => { ground(g, w, h, '#19191a'), says(g, 'Bakery', w * 0.22, h * 0.52, w * 0.3, 'round', 46, '#f4f2ec', 700), says(g, second, w * 0.79, h * 0.52, w * 0.28, 'round', 46, '#f4f2ec', 700), (g.fillStyle = '#f4f2ec'), g.beginPath(), g.arc(w / 2, h * 0.42, 31, 0, 7), g.fill(), (g.fillStyle = '#19191a'); for (const x of [-9, 9]) g.beginPath(), g.ellipse(w / 2 + x, h * 0.42, 5, 20, 0, 0, 7), g.fill(); g.fillRect(w / 2 - 18, h * 0.38, 36, 4); }];
const bakery = {
  name: 'dodekanisou-frangon bakery', at: AT, seed: 31920, levels: 8, gf: BG, fh: BF, back: 0, first: 1, paint: PALE, worn: 0.25, flats: { rail: 'wall', iron: PALE, cloth: false }, ring: B.ring, frames: B.frames, storeys: { ...B.storeys, 1: [[FB, 'flats']] },
  plain: [['i0', 0, null, -0.8, BG, 0.01, 0x201f1f], ['i7', 0, null, -0.8, BG, 0.01, 0x3a3835], ['i1', 0, null, -0.8, BG, 0, 0x57544d], ['o0', 0, HB, BG, BH, 0.02, PALE], ['o7', 0, SB, BG, BH, 0.02, PALE]],
  panes: [
    ...[1.1, 6.1].flatMap((u) => up(7, (k) => [['o0', u + 0.5, u + 2.5, BG + BF * k + 1.1, BG + BF * k + 2.4, 0.09, BIG, OFFICE, 2, k + 1]])), ...up(7, (k) => [['o7', 1.6, 3.4, BG + BF * k + 1.1, BG + BF * k + 2.4, 0.07, BIG, OFFICE, 2, k + 1], ...up(7, (n) => [['o7', 6.2 + 4.9 * n, 10.3 + 4.9 * n, BG + BF * k + 0.9, BG + BF * k + 2.7, 0.05, BIG, OFFICE, 3, k + 1]])]),
    ['i0', 0.3, 7.8, 0.1, 3.1, 0.06, BIG, BAKERY, 5], ['i7', 0.3, 8.8, 0.1, 3.1, 0.06, BIG, BAKERY, 6], ...up(5, (k) => [['i7', 10.5 + 5.6 * k, 14.8 + 5.6 * k, 0.1, 2.9, 0.06, BIG, SMALL, 3]]), ...up(4, (k) => [['i1', 1.5 + 7.4 * k, 7.5 + 7.4 * k, 0.1, 3, 0.06, BIG, SMALL, 4]]),
  ],
  boxes: [
    ['o0', 0, HB, BG, BH, -2.38, 0, PALE], ['o7', 0, SB, BG, BH, -2.38, 0, PALE],
    // window walls in a darker plaster between white piers
    ...[1, 6].flatMap((u) => up(5, (k) => [['o0', u, u + 3.2, BG + BF * k + 0.9, BG + BF * k + 2.7, 0, 0.07, TAUPE]])), ...[0, 4.55, HB - 0.75].map((u) => ['o0', u, u + 0.75, BG, BH, 0, 0.35, 0xe5e1d4]), ...up(8, (k) => [['o0', 0, HB, BG + BF * k - 0.15, BG + BF * k + (k % 7 ? 0.3 : 0.9), 0, k > 4 ? 0.7 : 0.26, 0xe5e1d4]]), ['o0', 1.2, 9, BG + 0.9 + BF, BG + BF + 1, 0, 0.7, 0xe5e1d4],
    ['o7', 1, 4.6, BG, BH, 0, 0.06, TAUPE], ...up(8, (k) => [['o7', 0, SB, BG + BF * k - 0.15, BG + BF * k + 0.2, 0, 0.3, 0xe5e1d4], ...(k < 7 ? [['o7', 5.6, SB, BG + BF * k + 0.2, BG + BF * k + 0.95, 0.45, 0.62, 0xe5e1d4], ['o7', 5.6, SB, BG + BF * k - 0.15, BG + BF * k + 0.2, 0.3, 0.62, 0xe5e1d4]] : [])]), ...up(8, (k) => [['o7', 5.2 + 4.9 * k, 5.75 + 4.9 * k, BG, BH, 0, 0.72, 0xe5e1d4]]), ['o7', 0, 0.9, BG, BH, 0, 0.35, 0xe5e1d4],
    ['o0', 0.2, HB - 0.2, BH + 0.3, BH + 2.6, -6, -1.6, PALE], ['o0', 0, HB, BH + 2.6, BH + 2.75, -6, -1, 0xe5e1d4],
    ...cooler('o0', BG, BF, [[2.4, 5], [7.4, 5], [2.6, 3], [2.2, 2], [7, 2], [7.4, 1]], 0.4, 0.1),
    ...[[0, 0.8], [4.6, 0.6], [HB - 0.8, 0.8]].map(([u, w]) => ['o0', u, u + w, -0.6, BG, -0.8, -0.02, PALE]), ...[0.05, 9.3, 14.9, 20.5, 26.1, 31.7, 37.3].map((u) => ['o7', u, u + 0.9, -0.6, BG, -0.8, -0.02, PALE]), ['o7', 2, 6.6, -0.3, 0.55, -0.4, 0.2, 0x3c3a37],
  ],
  hedges: [['o7', 2.2, 6.4, -0.1, 0.8]],
  boards: [['o0', 0.9, HB - 0.9, 3.45, 4.75, -0.1, 'pastry', 0.7], ['o7', 1, 9.2, 3.45, 4.75, -0.1, 'cafe', 0.7], ...[1.6, 2.4, 5.9, 6.7].map((u) => ['i0', u, u + 0.22, 2.4, 2.64, 0.5, 'bulb', 2]), ...[2, 4.6, 7.2].map((u) => ['i7', u, u + 0.22, 2.4, 2.64, 0.5, 'bulb', 2])],
  pictures: { pastry: sign('Pastry'), cafe: sign('Cafe'), bulb: [20, 22, (g, w, h) => { ground(g, w, h, '#2a1a10'), (g.fillStyle = '#ffb469'), g.beginPath(), g.arc(w / 2, h / 2, 9, 0, 7), g.fill(); }] },
  glows: [['i0', 4, 1.6, 4, 2.6, 1.8, 0.9], ['i7', 5, 1.6, 4, 2.6, 1.8, 0.9]],
};

// ---- the brown offices with the tall blue panes, and the empty factory with the fluted wall
const RUST = 0x9c735d, KG = 6.2, KF = 3.05, KH = KG + 6 * KF;
const steel = (nx, ny) => (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#3c5f86'), f.addColorStop(0.5, '#6f92b4'), f.addColorStop(1, '#2f4f74'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#1f2f42'); for (let k = 0; k <= nx; k++) g.fillRect((w * k) / nx - 1, 0, 2, h); for (let k = 0; k <= ny; k++) g.fillRect(0, (h * k) / ny - 1, w, 2); };
const TALL = [[2, 6.1], [7.6, 11.7], [13.2, 17.3], [18.8, 22.9]], EAST = [[1, 4], [5.2, 8.2]], PAIRS = [...TALL.map((q) => ['S', ...q]), ...EAST.map((q) => ['E', ...q])];
const kavex = {
  name: 'dodekanisou-frangon kavex', at: AT, seed: 32088, levels: 7, gf: KG, fh: KF, back: 0, first: 9, paint: RUST, worn: 0.1,
  ring: [[-14.3, 1.7, 1], [-13.2, 10.8, 0], [-27.5, 12.5, 2], [-27.8, 10, 2], [-44.6, 11.9, 2], [-58.6, 5.2, 2], [-55, -2.1, 2], [-59.2, -4.1, 0], [-58, -5.8, 0], [-52.7, -17.1, 1]], frames: { E: { wall: 0 }, S: { wall: 9 } }, storeys: { 0: [[9.17, 'blind']], 9: [[42.75, 'blind']] },
  plain: [['E', 0, null, -0.8, KG, 0, 0x4d443d], ['S', 0, null, -0.8, KG, 0, 0x5d5148], ['S', 37.4, null, KG, KH, 0.03, 0xcbb27a]],
  panes: [
    ...PAIRS.map(([f, a, z]) => [f, a + 0.6, z - 0.6, KH - 2.1, KH - 0.8, 0.07, BIG, OFFICE, 3, 6]), ...up(6, (k) => [['S', 24.6, 36.4, KG + KF * k + 1, KG + KF * k + 2.3, 0.07, BIG, OFFICE, 9, k + 1]]), ...PAIRS.flatMap(([f, a, z], n) => [[f, a + 0.1 + (n % 3), a + 1.4 + (n % 3), KG + 0.6 + 2 * n, KG + 2 + 2 * n, 0.12, BIG, OFFICE, 1, (n % 5) + 1]]), ...up(3, (k) => [['S', 38.3 + 1.5 * k, 39.3 + 1.5 * k, KG + 3.6, KG + 5.8, 0.09, BIG, OFFICE, 1, 2]]),
    ['S', 1.4, 5.6, 0.1, 3.2, 0.08, BIG, SMALL, 3], ['S', 8, 11.6, 0.1, 3, 0.08, BIG, SMALL, 3], ['S', 13.6, 20.6, 0.1, 3, 0.08, BIG, OFFICE, 5], ['S', 23, 28, 0.1, 3, 0.08, BIG, SMALL, 4], ['S', 30, 35, 0.1, 3, 0.08, BIG, SMALL, 4], ['E', 5.2, 8.3, 0.1, 4, 0.08, BIG, SMALL, 3],
  ],
  boxes: [
    ...PAIRS.flatMap(([f, a, z]) => [[f, a - 0.7, a, KG, KH - 2.7, 0, 0.5, RUST], [f, z, z + 0.7, KG, KH - 2.7, 0, 0.5, RUST], [f, a - 0.7, z + 0.7, KH - 2.9, KH - 2.5, 0, 0.55, RUST]]), ['S', 0, 37.4, KH - 0.1, KH + 0.6, -0.4, 0.35, RUST], ['E', 0, 9.17, KH - 0.1, KH + 0.6, -0.4, 0.35, RUST],
    ['S', 0, 37.4, 5.4, KG, 0, 2.4, 0xa58674], ['E', 0, 9.17, 5.4, KG, 0, 1, 0xa58674], ...[0.1, 6.2, 12.2, 21.4, 28.6, 36].map((u) => ['S', u, u + 0.9, -0.5, 5.4, 0, 0.35, 0x8d6a55]), ['S', 37.4, 42.75, 13.6, 14.2, 0, 0.6, 0xd8c48f],
    ...[1.4, 3.4].map((u) => ['S', u, u + 0.12, 0, 3.2, 0.08, 0.16, 0xd9a02e]), ['S', 1.4, 5.6, 3.2, 3.34, 0.08, 0.16, 0xd9a02e], ['E', 5.2, 8.3, 4, 4.12, 0.08, 0.16, 0xc78a2a], ['E', 0.1, 4.9, 3.3, 3.5, 0, 0.6, 0x6d2f2a], ['E', 4.7, 5.1, -0.4, 5.4, 0, 0.2, 0xa79c8d], ['E', 8.4, 9.1, -0.4, 5.4, 0, 0.2, 0xa79c8d], ['S', 7.9, 11.7, 3.2, 4.6, 0, 0.3, 0xe6e3dc], ['S', 13.4, 20.8, 3.2, 4.3, 0, 0.5, 0x2b5f9c],
    ['S', 21, 21.35, 0, 2.2, 0, 0.6, 0xb9362f], ['S', 22, 22.8, 0, 1.3, 0.4, 0.9, 0xe0ae2c], ...up(6, (k) => [['E', 2.7 + 0.32 * k, 2.92 + 0.32 * k, 0, 1.7, 0.1, 0.15, 0xb39a6a]]),
  ],
  boards: [...PAIRS.map(([f, a, z]) => [f, a, z, KG, KH - 2.9, 0.08, 'blue', 0.03]), ['S', 0.3, 4.2, KH - 1.9, KH - 0.3, 0.06, 'logo'], ['S', 8, 11.6, 3.3, 4.5, 0.32, 'mat', 0.4], ['S', 13.6, 20.6, 3.3, 4.2, 0.52, 'bank', 0.5], ['E', 0.2, 2.6, 0, 3.2, 0.08, 'tags'], ['S', 1.6, 5.4, 3.6, 4.6, 0.06, 'eyes', 0.3]],
  pictures: {
    blue: [110, 330, steel(4, 12)],
    logo: [230, 94, (g, w, h) => { ground(g, w, h, '#9c735d'), (g.strokeStyle = '#e8e1d6'), (g.lineWidth = 6), g.beginPath(), g.arc(24, h * 0.36, 15, 0, 7), g.stroke(), g.beginPath(), g.arc(24, h * 0.72, 18, 0, 7), g.stroke(), says(g, 'kavex s.a.', w * 0.62, h * 0.66, w * 0.68, 'plain', 32, '#e8e1d6', 400); }],
    mat: [260, 86, (g, w, h) => { ground(g, w, h, '#e6e3dc'), says(g, 'mat', w / 2, h * 0.55, w * 0.7, 'plain', 62, '#3a3a3c'); }], bank: [420, 54, (g, w, h) => { ground(g, w, h, '#2b5f9c'), (g.fillStyle = '#e4ebf2'); for (let k = 0; k < 12; k++) g.fillRect(w * (0.26 + 0.045 * k), h * 0.34, w * 0.026, h * 0.32); g.beginPath(), g.arc(w * 0.17, h / 2, 14, 0, 7), g.fill(); }],
    eyes: [250, 66, (g, w, h) => { ground(g, w, h, '#23272d'), (g.fillStyle = '#7fb0cf'); for (let k = 0; k < 7; k++) g.fillRect(w * (0.3 + 0.08 * k), h * 0.36, w * 0.045, h * 0.3); (g.fillStyle = '#e9e6de'), g.fillRect(w * 0.05, h * 0.14, w * 0.17, h * 0.72); }],
    tags: [230, 300, (g, w, h) => { ground(g, w, h, '#a39e92'), (g.fillStyle = '#8f8a7f'); for (let y = 0; y < h; y += 7) g.fillRect(0, y, w, 2); (g.lineWidth = 9), (g.strokeStyle = '#2f5f55'); for (let k = 0; k < 5; k++) g.strokeRect(30 + 34 * k, 110 + 16 * (k % 2), 24, 90); (g.strokeStyle = '#dfe4de'), (g.lineWidth = 4); for (let k = 0; k < 5; k++) g.strokeRect(30 + 34 * k, 110 + 16 * (k % 2), 24, 90); }],
  },
  glows: [['S', 3.5, 1.4, 3, 2.2, 2, 1.4], ['S', 10, 1.4, 3, 2, 2, 2], ['S', 17, 1.4, 3, 1.6, 2, 2.4]],
};
const SALMON = 0xc3a490, FLUTE = 0xcfbaa8, VG = 5.4, VF = 3.4, VH = VG + 6 * VF, OLD = 0x3b322d;
/** Fat letters of no alphabet, each of another shape, that lean on each other. */
const letters = (g, x, y, s, fill, first) => { const shapes = [[[0, 0.1], [0.2, -0.6], [0.45, -0.1], [0.8, -0.65], [0.95, -0.05], [0.6, 0.15], [0.75, 0.55], [0.1, 0.5]], [[0.05, -0.1], [0.05, -0.6], [0.95, -0.45], [0.55, -0.15], [0.95, 0.2], [0.5, 0.25], [0.6, 0.65], [0.1, 0.45]], [[0, 0.55], [0.2, 0.05], [-0.05, -0.4], [0.5, -0.6], [0.55, 0], [0.95, -0.35], [0.85, 0.5], [0.45, 0.3]], [[0.1, 0.2], [-0.05, -0.55], [0.4, -0.35], [0.7, -0.65], [0.6, 0.05], [1, 0.3], [0.65, 0.6], [0.35, 0.3], [0.1, 0.6]]]; g.lineJoin = 'round'; for (let k = 0; k < 4; k++) { const of = shapes[(k * 3 + first) % 4], a = x + k * s * 0.86, m = of.map((q, n) => { const r = of[(n + 1) % of.length]; return [a + ((q[0] + r[0]) / 2) * s, y + ((q[1] + r[1]) / 2) * s + (k % 2) * s * 0.08]; }); g.beginPath(), g.moveTo(...m.at(-1)), of.forEach((q, n) => g.quadraticCurveTo(a + q[0] * s, y + q[1] * s + (k % 2) * s * 0.08, ...m[n])), g.closePath(), (g.strokeStyle = '#26262b'), (g.lineWidth = s * 0.16), g.stroke(), (g.fillStyle = fill), g.fill(); } };
/** Sheets of steel round the ruin, painted over many times. */
const hoarding = (seed, big, low) => [420, 195, (g) => { const [w, h] = [560, 260]; g.scale(0.75, 0.75), ground(g, w, h, '#9aa2a3'), (g.fillStyle = '#858d8f'); for (let x = 0; x < w; x += 11) g.fillRect(x, 0, 4, h); let s = seed; const die = () => (s = (s * 16807) % 2147483647) / 2147483647; (g.strokeStyle = '#33353a'); for (let k = 0; k < 9; k++) { (g.lineWidth = 1.5 + 2.5 * die()), g.beginPath(); let x = w * die() * 0.85, y = h * (0.3 + 0.6 * die()); for (let q = 0, r = 7 + 12 * die(); q < 40; q++) { const t = q * 0.42; g[q ? 'lineTo' : 'moveTo'](x + q * r * 0.16 + r * Math.cos(t), y + r * (0.7 + 0.5 * Math.sin(q * 0.3 + k)) * Math.sin(t)); } g.stroke(); } (g.fillStyle = 'rgba(110,170,205,.55)'), g.fillRect(w * 0.1, h * 0.12, w * 0.5, h * 0.2); if (big) letters(g, w * 0.2, h * 0.55, 108, big, 0); if (low) letters(g, w * 0.22, h * (big ? 0.88 : 0.66), big ? 60 : 100, low, 1 + (seed % 3)); }];
const ruin = {
  name: 'dodekanisou-frangon ruin', at: AT, seed: 32090, levels: 7, gf: VG, fh: VF, back: 0, first: 9, paint: SALMON, worn: 0.75,
  ring: [[-13.6, 17.8, 1], [-39.4, 38.3, 0], [-48.7, 25.7, 2], [-36.4, 15.7, 2], [-30.3, 15.6, 2], [-29.2, 17.6, 2], [-26.9, 15.7, 2], [-27.5, 12.5, 0], [-13.2, 10.8, 1]], frames: { S: { wall: 0 }, E: { wall: 8 } }, storeys: { 0: [[32.95, 'blind']], 8: [[7.01, 'blind']] },
  plain: [['S', 0, null, -0.8, VG, 0, 0xb39a86], ['E', 0, null, -0.8, VG, 0, 0xb39a86]],
  boxes: [
    ...up(6, (k) => [[1, 3], [5.6, 7.6], [10.2, 12.2]].map(([a, z]) => ['S', a - 0.15, z + 0.15, VG + VF * k + 0.65, VG + VF * k + 0.8, 0, 0.2, 0xe0c6ae])), ...[13.8, 15, 18.2, 19.2, 22.2, 23.2, 26, 27].map((u) => ['S', u, u + 0.55, VG - 0.3, VH + 0.5, 0, 0.35, FLUTE]),
    ['S', 0, 13.8, VG + 3 * VF - 0.1, VG + 3 * VF + 0.15, 0, 0.25, 0xe0c6ae], ['S', 0, 13.8, VG + 4 * VF - 0.1, VG + 4 * VF + 0.15, 0, 0.25, 0xe0c6ae], ...up(5, (k) => [['S', 28.6, 32.95, VG + VF * (k + 1) - 0.1, VG + VF * (k + 1) + 0.08, 0, 0.2, 0xb09280], ['E', 0, 7, VG + VF * (k + 1) - 0.1, VG + VF * (k + 1) + 0.08, 0, 0.2, 0xb09280]]), ['S', 0, 32.95, VH, VH + 0.6, -0.4, 0.4, FLUTE], ['E', 0, 7.01, VH, VH + 0.6, -0.4, 0.4, FLUTE],
    // the rusty canopy, of which hardly more than the iron is left
    ['S', 0, 33, 4.85, 4.95, 0, 2.7, OLD], ['E', -0.2, 7, 4.85, 4.95, 0, 2.7, OLD], ...up(9, (k) => [['S', 0.6 + 4 * k, 0.75 + 4 * k, 4.4, 4.85, 0, 2.6, 0x3a2a24]]), ['S', 0, 33, 4.7, 5.1, 2.6, 2.75, 0x40342e], ['E', -0.2, 7, 4.7, 5.1, 2.6, 2.75, 0x40342e], ['E', 1, 1.15, 4.4, 4.85, 0, 2.6, 0x3a2a24], ['E', 5, 5.15, 4.4, 4.85, 0, 2.6, 0x3a2a24],
    ...[0, 6.4, 12.4, 17.4, 21.4].map((u) => ['S', u, u + 0.8, -0.5, 4.3, 0, 0.14, 0xb9a896]),
  ],
  boards: [
    ...up(6, (k) => [...[1, 5.6, 10.2].map((u) => ['S', u, u + 2, VG + VF * k + 0.8, VG + VF * k + (k > 2 ? 2.3 : 2.8), 0.05, 'pane']), ...[16.1, 20.3, 24.4].map((u) => ['S', u, u + 1.5, VG + VF * k + 0.8, VG + VF * k + 2.3, 0.05, 'pane'])]),
    ['S', 22.3, 28.4, 0, 3.4, 0.08, 'big'], ['S', 28.4, 32.9, 0, 3.4, 0.08, 'low'], ['E', 0.02, 7, 0, 3.4, 0.08, 'red'], ['S', 18.2, 21.3, 0, 3.6, 0.06, 'gate'], ['S', 0.9, 6.3, 0, 3.2, 0.06, 'low'], ['S', 7.3, 12.3, 0, 3.2, 0.06, 'old'], ['S', 13.3, 17.3, 0, 3.2, 0.06, 'low'],
  ],
  panes: [],
  pictures: {
    big: hoarding(5, '#e9ecec', '#d77fa4'), low: hoarding(21, null, null), red: hoarding(88, null, '#8d2f4a'), old: hoarding(301, null, '#6fb3a6'),
    pane: [90, 90, (g, w, h) => { ground(g, w, h, '#2b2c2c'), (g.fillStyle = '#5f6666'), g.fillRect(w * 0.52, h * 0.06, w * 0.42, h * 0.4), (g.fillStyle = '#43494a'), g.fillRect(w * 0.06, h * 0.52, w * 0.4, h * 0.42), (g.fillStyle = '#8a7a6c'); for (const x of [0, 0.31, 0.64, 0.96]) g.fillRect(w * x, 0, 4, h); for (const y of [0, 0.48, 0.95]) g.fillRect(0, h * y, w, 4); }],
    gate: [180, 210, (g, w, h) => { ground(g, w, h, '#8c8a83'), (g.fillStyle = '#c0a24c'), g.fillRect(w * 0.12, h * 0.1, w * 0.76, h * 0.9), (g.fillStyle = '#7d7f7e'), g.fillRect(w * 0.24, h * 0.2, w * 0.52, h * 0.8), (g.strokeStyle = '#2e2e33'), (g.lineWidth = 3); for (let k = 0; k < 6; k++) g.beginPath(), g.moveTo(w * 0.28, h * (0.3 + 0.1 * k)), g.quadraticCurveTo(w * (0.4 + 0.05 * k), h * (0.2 + 0.1 * k), w * 0.5, h * (0.34 + 0.1 * k)), g.quadraticCurveTo(w * 0.6, h * (0.44 + 0.08 * k), w * 0.72, h * (0.28 + 0.1 * k)), g.stroke(); }],
  },
};

export const PORTRAITS = { '19_24': { 18850: grill, 18849: grey, 17994: lunch, 17995: greg, 31920: bakery, 32088: kavex, 32090: ruin } };
