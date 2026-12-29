// Πόντου and Πασαλίδη in Καλαμαριά, measured on photographs of Monday 23 November 2026 (mapillary 1176709621497484, 947700301607992, 4683360645274030, 1883324573111930, 5707643902794334, 1820818995890007, 2051124645560159, 2550119425477529, 1132210086329976).
import { BIG, CAFE, CLOTHES, OFFICE, PHARMACY, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [1061, 5630];
const up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** Pieces of a house put together, each with some of the lists of a portrait. */
const join = (...parts) => { const all = {}; for (const p of parts) for (const [k, v] of Object.entries(p)) (all[k] ??= []).push(...v); return all; };
/** A balcony whose ends are closed too, which `rails` alone cannot do. wall: colour of a solid parapet, otherwise bars. */
const balcony = (f, a, z, y, out, { slab = 0xd9d5cc, wall, iron = 0x33312e, kind = 'bars', high = 1 } = {}) => ({
  boxes: [[f, a, z, y - 0.2, y, 0, out, slab], ...(wall === undefined
    ? [a, z - 0.05].flatMap((u) => [[f, u, u + 0.05, y + high - 0.06, y + high, 0, out, iron], ...[0.05, 0.33, 0.62, 0.95].map((t) => [f, u, u + 0.03, y, y + high, out * t, out * t + 0.03, iron])])
    : [[f, a, z, y, y + high, out - 0.12, out, wall], [f, a, a + 0.12, y, y + high, 0, out - 0.12, wall], [f, z - 0.12, z, y, y + high, 0, out - 0.12, wall]])],
  rails: wall === undefined ? [[f, a, z, y, high, out - 0.02, kind, iron]] : [],
});
/** Balcony doors and windows: [from, to] each, on a storey whose floor is at y. */
const doors = (f, y, storey, list, sill = 0.06, top = 2.3) => ({ panes: list.map(([a, z]) => [f, a, z, y + sill, y + top, 0.05, BIG, OFFICE, Math.max(1, Math.round((z - a) / 1.1)), storey]) });
/** Lines of small print that nobody can read from the road. */
const lines = (g, x, y, w, n, step, col) => { g.fillStyle = col; for (let k = 0; k < n; k++) g.fillRect(x + (k % 2) * w * 0.08, y + k * step, w * (k % 2 ? 0.8 : 1), step * 0.42); };
const GREEN = [60, 60, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, 0); f.addColorStop(0, '#12c063'), f.addColorStop(0.5, '#3dff96'), f.addColorStop(1, '#12c063'), (g.fillStyle = f), g.fillRect(0, 0, w, h); }];
/** A floor that goes round the corner: thick slab, and a parapet if high is given. */
const deck = (path, y, out, thick, col, high = 0) => ({ path, col, profile: high ? [[0, y - thick], [out, y - thick], [out, y + high], [out - 0.12, y + high], [out - 0.12, y], [0, y]] : [[0, y - thick], [out, y - thick], [out, y], [0, y]] });

// ---- the salmon house with the cut corner and white balconies, a warm shop window under a dark awning
const SALMON = 0xd58c70, MILK = 0xe6e1d8, SMOKE = 0x2f2c29, O0 = 4.2, O1 = 3.05, oy = (k) => O0 + O1 * k;
const ROUND = [['W', 10.2], ['W'], ['C'], ['S']];
const nest = join(
  ...up(5, (k) => [doors('C', oy(k), k + 1, [[1.2, 3]]), doors('W', oy(k), k + 1, [[12, 13.2], [16.6, 17.6]], 0.8, 2.1), doors('W', oy(k), k + 1, [[1.2, 3], [5.6, 7.6]]), doors('S', oy(k), k + 1, [[1.6, 3], [4.8, 6.2]])]),
  ...up(5, (k) => [balcony('W', 0.2, 9, oy(k), 1.4, { slab: 0xa89d7c, iron: 0x37352f })]), balcony('W', 10.4, 15.4, oy(1), 1.35, { slab: MILK, wall: MILK, high: 0.75 }), balcony('S', 2, 7, oy(1), 1.3, { slab: MILK, wall: MILK, high: 0.75 }), balcony('C', 0.3, 3.9, oy(1), 1.3, { slab: MILK, wall: MILK, high: 0.8 }),
);
const salmon = {
  name: 'kalamaria-pontou-pasalidi salmon', at: AT, seed: 26275, levels: 6, gf: O0, fh: O1, back: 0, first: 9, paint: SALMON,
  ring: [[22.8, -18.3, 1], [19.3, -20.6, 1], [17.4, -42, 2], [27.6, -41.8, 2], [29.1, -36.9, 2], [24.5, -33.3, 2], [29.7, -20.7, 1]], frames: { C: { wall: 0 }, W: { wall: 1 }, S: { wall: 6 } }, storeys: { 0: [[4.19, 'blind']], 1: [[9.6, 'blind', { tint: 0xb9ae90 }], [21.48, 'blind']], 6: [[7.31, 'blind']] },
  plain: [['C', 0, null, -0.8, O0, 0, 0xc8b490], ['W', 9.6, null, -0.8, O0, 0, 0xc8b490], ['W', 0, 9.6, -0.8, O0, 0, 0xaaa083], ['S', 0, null, -0.8, O0, 0, 0xd8d3c8]],
  panes: [...nest.panes, ['C', 1.3, 2.9, 0.1, 2.7, 0.05, BIG, CLOTHES, 2], ['C', 0.15, 0.95, 0.5, 2.7, 0.05, BIG, CLOTHES, 1], ['C', 3.25, 4.05, 0.5, 2.7, 0.05, BIG, CLOTHES, 1], ['W', 16.6, 21, 0.3, 2.8, 0.05, BIG, CLOTHES, 3], ['W', 11, 15.6, 0.3, 2.8, 0.05, BIG, CLOTHES, 3], ['W', 1, 4, 0.3, 2.7, 0.05, BIG, SMALL, 2], ['W', 5.4, 8.8, 0.3, 2.7, 0.05, BIG, SMALL, 2], ['S', 0.4, 2.6, 0.3, 2.8, 0.05, BIG, CLOTHES, 2], ['S', 3.6, 6.6, 0.3, 2.8, 0.05, BIG, SMALL, 2]],
  boxes: [...nest.boxes, ['W', 9.5, 9.95, -0.4, 19.6, 0, 1.5, MILK], ['C', 0.95, 1.25, -0.4, 3.2, 0, 0.12, 0xd8c39a], ['C', 2.95, 3.25, -0.4, 3.2, 0, 0.12, 0xd8c39a], ...[0, 3, 4].flatMap((k) => [['C', 1.05, 1.18, oy(k), oy(k) + 2.4, 0, 0.08, 0xb4573d], ['C', 3.02, 3.15, oy(k), oy(k) + 2.4, 0, 0.08, 0xb4573d], ['C', 1.05, 3.15, oy(k) + 2.32, oy(k) + 2.45, 0, 0.08, 0xb4573d]])],
  sweeps: [deck(ROUND, oy(0), 1.45, 0.45, MILK), deck(ROUND, oy(2), 1.5, 0.3, MILK, 0.55), deck(ROUND, oy(3), 1.5, 0.3, MILK, 0.55), deck(ROUND, oy(4), 1.4, 0.3, MILK, 0.5), deck(ROUND, oy(5) + 0.25, 1.5, 0.3, MILK)],
  rails: [...nest.rails, ...[[0, 0, 1], [2, 0.55, 0.45], [3, 0.55, 0.45], [4, 0.5, 0.5]].flatMap(([k, a, h]) => [['W', 10.2, 21.9, oy(k) + a, h, 1.42, 'bars', 0x7a4a3c], ['C', -0.5, 4.6, oy(k) + a, h, 1.42, 'bars', 0x7a4a3c], ['S', -0.6, 7.3, oy(k) + a, h, 1.42, 'bars', 0x7a4a3c]])],
  cloths: [['W', 10.4, 21.4, 3.75, 1.7, 0.75, SMOKE], ['C', 0, 4.18, 3.75, 1.7, 0.75, SMOKE], ['S', 0.1, 3, 3.75, 1.7, 0.75, SMOKE], ['W', 0.4, 8.8, 3.7, 1.4, 0.7, 0x55524a], ['S', 3.4, 7, oy(1) - 0.3, 1.2, 0.8, 0xc6c1b6], ['W', 0.6, 8.6, oy(3) - 0.3, 1.2, 0.9, 0xb7ac8e]],
  boards: [['C', 1, 3.2, oy(1) - 0.05, oy(1) + 1, 1.33, 'sv', 0.3], ['C', 0.9, 3.3, oy(2) + 1.5, oy(2) + 2.1, 0.12, 'plate', 0.2], ['W', 14.2, 18, 6.4, 6.85, 0.06, 'dent', 0.2], ...[[ 'W', 20.95], ['W', 16.1], ['S', 0.02]].map(([f, u]) => [f, u, u + 0.35, 1.9, 2.3, 0.14, 'lamp', 1])],
  pictures: {
    sv: [250, 118, (g, w, h) => { ground(g, w, h, '#26282b'), says(g, 'SV', w / 2, h * 0.4, 130, 'fat', 66, '#f1f1ee'), lines(g, 60, h * 0.76, 130, 1, 24, '#c9cac8'); }],
    plate: [240, 60, (g, w, h) => { ground(g, w, h, '#2f3f5c'), lines(g, 20, 14, 200, 2, 20, '#dfe4ea'); }],
    dent: plate(400, 48, '#d58c70', [['ΟΔΟΝΤΙΑΤΡΕΙΟ', 0.54, 'plain', 42, '#4d342c']]),
    lamp: [40, 44, (g, w, h) => { const f = g.createRadialGradient(20, 22, 2, 20, 22, 22); f.addColorStop(0, '#fff7da'), f.addColorStop(1, '#d9b878'), (g.fillStyle = f), g.fillRect(0, 0, w, h); }],
  },
  street: [['clear', 'C', 2, 5, 7, 'tree'], ['clear', 'S', 4, 4, 5, 'tree']], glows: [['C', 2.1, 1.4, 3.6, 2.8, 2.1, 1.1], ['W', 18.8, 1.4, 3.2, 2.7, 2, 1.1], ['S', 1.5, 1.4, 2.6, 2.7, 2, 1.1]],
};

// ---- Battlenet: two storeys in black under flats with yellow edges
const YOLK = 0xdcae55, INK = 0x26282a, FILM = 0x5d6360, B0 = 6.3, B1 = 3.05, by = (k) => B0 + B1 * k, FULL = [['N', 0], ['N'], ['W']], CAFE_ = [['N', 0.6], ['N'], ['W', 11.6]];
const homes = join(...up(4, (k) => [doors('N', by(k), k + 1, [[1.2, 2.8], [4.8, 6.4], [8.4, 10.4]]), doors('W', by(k), k + 1, [[1.4, 3.2], [5.4, 7], [9, 10.8], [13, 14.8]])]));
const battle = {
  name: 'kalamaria-pontou-pasalidi battle', at: AT, seed: 30194, levels: 5, gf: B0, fh: B1, back: 0, first: 9, paint: 0xe0ddd5,
  ring: [[18, 14.7, 1], [17.5, -1.3, 1], [28, -5.3, 0], [29.8, 13.6, 2]], frames: { W: { wall: 0 }, N: { wall: 1 } }, storeys: { 0: [[16.01, 'blind']], 1: [[11.24, 'blind']] },
  plain: [['W', 0, 11.6, -0.8, B0, 0, 0x2f3133], ['W', 11.6, null, -0.8, B0, 0, 0xcfcac0], ['N', 0, null, -0.8, B0, 0, 0x2f3133]],
  panes: [...homes.panes, ['N', 1, 5, 0.2, 2.8, 0.05, BIG, CAFE, 3], ['N', 5.6, 10.6, 0.2, 2.8, 0.05, BIG, CAFE, 3], ['W', 0.6, 3.4, 0.2, 2.8, 0.05, BIG, CAFE, 2], ['W', 4, 6.8, 0.2, 2.8, 0.05, BIG, CAFE, 2], ['W', 7.6, 10.8, 0.2, 2.8, 0.05, BIG, CAFE, 2], ['W', 12.2, 15.2, 0.3, 2.7, 0.05, BIG, SMALL, 2], ['W', 12.2, 15.2, 4, 5.7, 0.05, BIG, OFFICE, 2, 1]],
  boxes: [...[0.7, 4.2, 7.8, 11.2].map((u) => ['N', u - 0.07, u + 0.07, -0.4, 5.5, 2.1, 2.24, INK]), ...[3.6, 7.6, 11.45].map((u) => ['W', u - 0.07, u + 0.07, -0.4, 5.5, 2.1, 2.24, INK]), ['N', 0.6, 0.7, 3.1, 5.6, 0, 2.1, INK], ['W', 11.5, 11.6, 3.1, 5.6, 0, 2.1, INK], ['N', 0.7, 6, -0.3, 0.95, 2.08, 2.16, 0x3a3c3d], ['W', 0, 8.4, -0.3, 0.95, 2.08, 2.16, 0x3a3c3d], ['W', 12, 15.6, 2.85, 3.6, 0, 0.2, 0xe2ded4]],
  sweeps: [
    { path: CAFE_, col: 0x33363a, profile: [[2.9, 5.35], [2.9, 5.45], [0, 6.25]] }, { path: CAFE_, col: INK, profile: [[0, 5.3], [2.9, 5.35]] }, { path: CAFE_, col: INK, profile: [[0, 3.1], [2.3, 3.1], [2.3, 4.15], [2.15, 4.15]] }, { path: CAFE_, col: FILM, profile: [[2.2, 4.15], [2.2, 5.35]] }, { path: CAFE_, col: 0x33363a, profile: [[2.8, 2.95], [2.8, 3.02], [2.3, 3.25]] },
    deck(FULL, by(0) + 0.05, 1.4, 0.3, 0xe0ddd5), ...[1, 2, 3].map((k) => deck(FULL, by(k), 1.5, 0.38, YOLK)), deck(FULL, by(4) + 0.3, 1.6, 0.4, YOLK),
  ],
  rails: up(4, (k) => [['N', 0, 12.2, by(k), 1, 1.44, 'bars', 0x5b4843], ['W', -1, 16, by(k), 1, 1.44, 'bars', 0x5b4843]]),
  cloths: [[1, 'N', 0.6, 11.4], [2, 'N', 0.6, 11.4], [1, 'W', 0, 7], [2, 'W', 5, 15], [3, 'W', 1, 8], [0, 'W', 12, 15.6]].map(([k, f, a, z]) => [f, a, z, by(k + 1) - 0.42, 1.4, 0.55, 0xd8d4c8]),
  boards: [['N', 4.4, 9.6, 3.2, 4.08, 2.33, 'name', 0.6], ['W', 3.2, 8.8, 3.2, 4.08, 2.33, 'name', 0.6], ['W', 12, 15.4, 2.95, 3.5, 0.22, 'sheet', 0.2], ...[1, 4.6, 8.2].map((u) => ['N', u, u + 2.8, 4.2, 5.3, 2.23, 'film', 0.08]), ...[0, 3.8, 7.8].map((u) => ['W', u, u + 3.4, 4.2, 5.3, 2.23, 'film', 0.08])],
  pictures: {
    name: [600, 102, (g, w, h) => { ground(g, w, h, '#232527'), (g.fillStyle = '#e9e9e6'), g.beginPath(), g.ellipse(62, h * 0.48, 44, 30, 0.35, 0, 7), g.fill(), (g.strokeStyle = '#a8292d'), (g.lineWidth = 9), g.beginPath(), g.moveTo(30, 34), g.bezierCurveTo(80, 28, 40, 70, 96, 64), g.stroke(), says(g, 'Battle', 222, h * 0.46, 190, 'round', 66, '#ecebe7'), says(g, 'net', 356, h * 0.46, 90, 'round', 62, '#7b3a3c'), says(g, '3D', 470, h * 0.46, 110, 'fat', 62, '#ecebe7'), says(g, 'STATIONS', 200, h * 0.86, 100, 'plain', 17, '#c9c8c4'); }],
    film: [220, 90, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#767c77'), f.addColorStop(0.5, '#545a57'), f.addColorStop(1, '#6d726c'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = 'rgba(30,32,33,.55)'), g.fillRect(0, h * 0.5, w, 5); }],
    sheet: [240, 44, (g, w, h) => { ground(g, w, h, '#e6e3da'), lines(g, 16, 9, 190, 2, 16, '#8a5a54'); }],
  },
  street: [['clear', 'N', 9, 5, 6, 'tree'], ['clear', 'W', 5, 5, 6, 'tree']], glows: [['N', 3.4, 2, 3.4, 2.6, 1.7, 0.8], ['N', 8, 2, 3.4, 2.6, 1.7, 0.8], ['W', 3.6, 2, 3.4, 2.6, 1.7, 0.8]],
};

// ---- the chemist with the green cross across its front, and the blue shop with the yellow lozenge
const BONE = 0xdcd8ce, P0 = 5.2, P1 = 3, py = (k) => P0 + P1 * k;
const over = join(...up(5, (k) => [balcony('N', 0.1, 6.2, py(k), 1.4, { slab: BONE, iron: 0x33322f }), doors('N', py(k), k + 1, [[0.8, 2.6], [3.8, 5.6]])]));
const chemist = {
  name: 'kalamaria-pontou-pasalidi chemist', at: AT, seed: 30193, levels: 6, gf: P0, fh: P1, back: 0, first: 9, paint: 0xd6d1c5,
  ring: [[28, -5.3, 1], [34, -7.5, 0], [36.7, 3.1, 2], [29, 5, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[6.39, 'blind']] }, plain: [['N', 0, null, -0.8, P0, 0, BONE]],
  panes: [...over.panes, ['N', 0.4, 2.7, 0.15, 2.7, 0.05, BIG, PHARMACY, 2], ['N', 3.2, 6, 0.15, 2.7, 0.05, BIG, PHARMACY, 2], ['N', 0.6, 2.2, 3.8, 4.8, 0.05, BIG, OFFICE, 2, 1], ['N', 3.4, 5.9, 3.8, 4.8, 0.05, BIG, OFFICE, 2, 1]],
  boxes: [...over.boxes, ['N', 0.1, 6.3, 2.75, 3.7, 0, 0.3, 0xdfe0db], ['N', 2.75, 3.15, -0.4, 5, 0, 0.18, 0xe2dfd6]], rails: over.rails, cloths: [['N', 0.4, 6, py(2) - 0.3, 1.3, 0.6, 0xb9b3a5], ['N', 0.4, 6, py(4) - 0.3, 1.3, 0.6, 0xb9b3a5]],
  boards: [['N', 1.75, 2.1, 2.35, 4.75, 0.48, 'green', 1], ['N', 0.7, 5.7, 3.4, 3.52, 0.5, 'green', 1], ['N', 0.7, 5.7, 3.14, 3.26, 0.5, 'green', 1], ['N', 3.9, 5.7, 3.55, 3.9, 0.36, 'neon', 0.7]],
  pictures: { green: GREEN, neon: [160, 32, (g, w, h) => { ground(g, w, h, '#dfe0db'), (g.strokeStyle = '#1fd877'), (g.lineWidth = 4), g.beginPath(), g.moveTo(8, 24); for (let k = 0; k < 9; k++) g.quadraticCurveTo(12 + k * 16, 2, 22 + k * 16, 20); g.stroke(); }] },
  glows: [['N', 1.6, 1.3, 3.2, 1.6, 2.8, 2], ['N', 4.6, 1.3, 3.2, 2.2, 2.4, 1.9]],
};
const SEA = 0x35648a, SUN = 0xe0ae3f;
const above = join(...up(4, (k) => [balcony('N', 0.1, 13.6, py(k), 1.5, { slab: BONE, iron: 0x33322f }), balcony('E', 3, 13.3, py(k), 1.4, { slab: BONE, iron: 0x33322f }), doors('N', py(k), k + 1, [[1, 2.8], [4.6, 6.2], [8, 9.8], [11.4, 13]]), doors('E', py(k), k + 1, [[4.4, 6], [9, 10.8]])]));
const blue = {
  name: 'kalamaria-pontou-pasalidi blue', at: AT, seed: 30192, levels: 5, gf: P0, fh: P1, back: 0, first: 9, paint: 0xd3cdc0,
  ring: [[34, -7.5, 1], [46.9, -12.3, 1], [49.8, 0.8, 2], [36.7, 3.1, 0]], frames: { N: { wall: 0 }, E: { wall: 1 } }, storeys: { 0: [[13.76, 'blind']], 1: [[13.42, 'blind']] },
  plain: [['N', 0, 8.6, -0.8, P0, 0, SEA], ['N', 8.6, null, -0.8, P0, 0, 0xc9c3b6], ['E', 8, null, -0.8, P0, 0, SEA], ['E', 0, 8, -0.8, P0, 0, 0xc9c3b6]],
  panes: [...above.panes, ['N', 1, 3.4, 0.1, 2.6, 0.05, BIG, SMALL, 2], ['N', 4.4, 7.6, 0.4, 2.6, 0.05, BIG, SMALL, 3], ['N', 9.4, 12.6, 0.3, 2.6, 0.05, BIG, SMALL, 2], ['N', 9.4, 12.6, 3.7, 4.7, 0.05, BIG, OFFICE, 3, 1], ['E', 9, 12, 0.4, 2.6, 0.05, BIG, SMALL, 2]],
  boxes: [...above.boxes, ...up(12, (k) => [['N', 1.4, 7.4, 3.15 + k * 0.155, 3.21 + k * 0.155, 0, 0.08, 0x274c6b]]), ['N', 4, 4.3, -0.4, 3, 0, 0.12, 0x274c6b], ['N', 8.1, 8.6, -0.4, 5, 0, 0.12, 0x274c6b]], rails: above.rails,
  cloths: [...up(9, (k) => [['N', 0.05 + k * 0.2, 0.25 + k * 0.2, 3.1, 1.2, 0.6, k % 2 ? SEA : SUN]]), ['N', 1.85, 8, 3.1, 1.2, 0.6, 0x3a3a63], ['N', 0.5, 13, py(2) - 0.3, 1.3, 0.6, 0xb9b3a5], ['N', 0.5, 6, py(3) - 0.3, 1.3, 0.6, 0xb9b3a5]],
  boards: [['N', 3.6, 5.4, 3.3, 5.05, 0.12, 'lozenge', 0.2], ['N', 8.75, 9.25, 2.8, 3.3, 0.3, 'green', 1], ['N', 10.6, 12.2, 0.9, 1.6, 0.07, 'tag', 0]],
  pictures: {
    green: [50, 50, (g, w, h) => { ground(g, w, h, '#1f2d26'), (g.fillStyle = '#35f08c'), g.fillRect(18, 4, 14, 42), g.fillRect(4, 18, 42, 14); }],
    lozenge: [200, 196, (g, w, h) => { ground(g, w, h, '#35648a'), (g.fillStyle = '#274c6b'); for (let y = 0; y < h; y += 17) g.fillRect(0, y, w, 6); (g.fillStyle = '#e0ae3f'), g.beginPath(), g.moveTo(w / 2, 4), g.lineTo(w - 4, h / 2), g.lineTo(w / 2, h - 4), g.lineTo(4, h / 2), g.fill(), lines(g, 64, 78, 74, 3, 16, '#35648a'); }],
    tag: [160, 70, (g, w, h) => { ground(g, w, h, '#4f5558'), (g.strokeStyle = '#191b1c'), (g.lineWidth = 6), g.beginPath(), g.arc(30, 36, 18, 0, 6), g.moveTo(60, 14), g.lineTo(62, 56), g.quadraticCurveTo(96, 48, 64, 34), g.moveTo(104, 20), g.quadraticCurveTo(110, 66, 136, 50), g.stroke(); }],
  },
  street: [['bush', 'N', 0.6, 1.8, 0.9], ['bush', 'N', 6.6, 1.8, 0.8]], glows: [['N', 2.3, 1.2, 2.6, 2.4, 1.9, 1.3], ['N', 6, 1.2, 2.6, 2.4, 1.9, 1.3]],
};

// ---- the grey corner across the street: shop windows on brick under a broad white balcony
const TAUPE = 0x8d8579, CLOUD = 0xdedbd3, T0 = 4.1, T1 = 3, ty = (k) => T0 + T1 * k, TURN = [['E', 0], ['E'], ['N']];
const brown = {
  name: 'kalamaria-pontou-pasalidi brown', at: AT, seed: 28586, levels: 5, gf: T0, fh: T1, back: 0, first: 9, paint: 0xd6d2c8,
  ring: [[-19.8, 12.5, 1], [-8.8, 7.7, 1], [-6.7, 17.4, 0], [-19.8, 17.7, 0]], frames: { N: { wall: 0 }, E: { wall: 1 } }, storeys: { 0: [[12, 'blind']], 1: [[9.92, 'blind']] }, plain: [['N', 0, null, -0.8, T0, 0, TAUPE], ['E', 0, null, -0.8, T0, 0, TAUPE]],
  ...join(...up(4, (k) => [doors('N', ty(k), k + 1, [[1, 2.8], [5, 6.6], [8.8, 10.8]]), doors('E', ty(k), k + 1, [[1, 2.8], [5.6, 7.4]])]), entrance('N', 10.2, 11.7, 2.5, { wood: 0x4a4038, glass: 0.05, jamb: 0x77705f }), { panes: [['N', 1.2, 4, 0.95, 3.2, 0.05, BIG, SMALL, 1], ['N', 4.9, 7.3, 0.4, 3, 0.05, BIG, SMALL, 2], ['N', 7.8, 9.5, 0.4, 3, 0.05, BIG, SMALL, 1], ['E', 6, 8.8, 0.95, 3.2, 0.05, BIG, SMALL, 2], ['E', 1, 4.6, 0.95, 3.2, 0.05, BIG, SMALL, 2]] },
    { boxes: [['N', 0, 0.9, -0.6, 3.8, 0, 0.14, CLOUD], ['E', 9.1, 9.92, -0.6, 3.8, 0, 0.14, CLOUD], ['N', 1, 4.2, -0.6, 0.85, 0, 0.12, 0x7b5647], ['E', 0.8, 9, -0.6, 0.85, 0, 0.12, 0x7b5647], ...[['N', 1, 4.2], ['E', 5.8, 9], ['E', 0.8, 4.8]].flatMap(([f, a, z]) => [[f, a, z, 3.2, 3.45, 0, 0.16, 0x3a332c], [f, a, a + 0.2, 0.85, 3.2, 0, 0.14, 0x3a332c], [f, z - 0.2, z, 0.85, 3.2, 0, 0.14, 0x3a332c]]),
      ...[[4.7, 7.5], [7.6, 9.7]].flatMap(([a, z]) => [['N', a, z, 3, 3.18, 0, 0.14, 0xe8e6e0], ['N', a, a + 0.18, 0.2, 3, 0, 0.14, 0xe8e6e0], ['N', z - 0.18, z, 0.2, 3, 0, 0.14, 0xe8e6e0], ['N', a, z, 2.2, 2.3, 0, 0.12, 0xe8e6e0]])] }),
  sweeps: [deck(TURN, ty(0) + 0.05, 1.5, 0.5, CLOUD), ...[1, 2, 3].map((k) => deck(TURN, ty(k), 1.4, 0.3, CLOUD)), deck(TURN, ty(4) + 0.2, 1.5, 0.3, CLOUD)], rails: up(4, (k) => [['N', -0.9, 12, ty(k), 1, 1.35, 'bars', 0x2f2e2c], ['E', 0, 10.9, ty(k), 1, 1.35, 'bars', 0x2f2e2c]]),
  cloths: [['N', 0.5, 8, ty(1) - 0.35, 1.3, 0.6, 0xcfcabd], ['N', 3, 11, ty(3) - 0.35, 1.3, 0.6, 0xcfcabd], ['E', 1, 8, ty(2) - 0.35, 1.3, 0.6, 0xcfcabd]],
  boards: [['N', 9.75, 10.15, 1.1, 1.9, 0.05, 'chalk', 0], ['N', 0.2, 0.7, 2.2, 2.5, 0.16, 'small', 0], ['N', 0.2, 0.7, 1.2, 1.7, 0.16, 'small', 0]],
  pictures: { chalk: [60, 110, (g, w, h) => { ground(g, w, h, '#1f2422'), lines(g, 10, 14, 38, 6, 14, '#b9c0ba'); }], small: [60, 50, (g, w, h) => { ground(g, w, h, '#4b5a52'), lines(g, 8, 12, 42, 2, 16, '#c6cfc6'); }] },
  glows: [['N', 2.6, 1.2, 2.6, 2.3, 1.9, 1.3], ['N', 6.6, 1.2, 2.6, 2.3, 1.9, 1.3]],
};

// ---- the white corner opposite Battlenet, a brown board on one side and a blue awning on the other
const LIME = 0xe3e0d6, L0 = 4, L1 = 3.05, ly = (k) => L0 + L1 * k, BEND = [['S', 0], ['S'], ['E']];
const white = {
  name: 'kalamaria-pontou-pasalidi white', at: AT, seed: 28615, levels: 5, gf: L0, fh: L1, back: 0, first: 9, paint: LIME,
  ring: [[-15.1, 1.2, 0], [-19.4, -7.8, 2], [-10.3, -12.1, 1], [-6, -3.1, 1]], frames: { E: { wall: 2 }, S: { wall: 3 }, B: { wall: 1 } }, storeys: { 1: [[10.06, 'blind']], 2: [[9.97, 'blind']], 3: [[10.06, 'blind']] }, plain: ['E', 'S', 'B'].map((f) => [f, 0, null, -0.8, L0, 0, 0xd0cbc0]),
  ...join(...up(4, (k) => [doors('S', ly(k), k + 1, [[1, 2.8], [5.4, 7], [8, 9.4]]), doors('E', ly(k), k + 1, [[0.8, 2.4], [4.4, 6.2], [7.8, 9.2]])]), entrance('S', 5.6, 7.2, 2.6, { wood: 0x5a4636, glass: 0.4 }), { panes: [['S', 0.6, 5, 0.2, 2.7, 0.05, BIG, SMALL, 3], ['S', 7.7, 9.7, 0.4, 2.7, 0.05, BIG, SMALL, 1], ['E', 0.5, 4.4, 0.2, 2.7, 0.05, BIG, SMALL, 3], ['E', 5.2, 9.4, 0.2, 2.7, 0.05, BIG, SMALL, 3]], boxes: [['S', 0.3, 5.2, 2.85, 3.6, 0, 0.3, 0x5a3626], ['E', 4.6, 5, -0.4, 3.4, 0, 0.12, LIME]] }),
  sweeps: [...[0, 1, 2, 3].map((k) => deck(BEND, ly(k) + 0.03, 1.4, 0.3, LIME)), deck(BEND, ly(4) + 0.25, 1.5, 0.3, LIME)], rails: up(4, (k) => [['S', 0, 11.3, ly(k), 1, 1.35, 'bars', 0x2c2d2f], ['E', -1.3, 10, ly(k), 1, 1.35, 'bars', 0x2c2d2f]]),
  cloths: [['S', 0.3, 5.2, 2.85, 1.3, 0.55, 0x6b4231], ['E', 0.2, 9.7, 3.4, 1.6, 0.8, 0x2f4f74], ['E', 0.6, 9, ly(2) - 0.32, 1.3, 0.5, 0xd2cec2], ['S', 0.6, 6, ly(3) - 0.32, 1.3, 0.5, 0xd2cec2]],
  boards: [['S', 0.4, 5.1, 2.9, 3.55, 0.32, 'wood', 0.2], ['E', 0, 3, ly(0) + 0.1, ly(0) + 0.9, 1.38, 'mind', 0.2]],
  pictures: { wood: [360, 50, (g, w, h) => { ground(g, w, h, '#5a3626'), lines(g, 60, 12, 230, 2, 17, '#d9b98a'); }], mind: [300, 80, (g, w, h) => { ground(g, w, h, '#e9ecee'), (g.fillStyle = '#3c5fa3'), g.fillRect(0, 0, w, 7), g.fillRect(0, h - 7, w, 7), says(g, 'ΨΥΧΟΛΟΓΟΣ', w / 2, h * 0.36, w * 0.86, 'plain', 34, '#2f4b8a'), lines(g, 50, h * 0.64, 200, 1, 26, '#6f86b5'); }] },
  glows: [['S', 2.8, 1.2, 2.8, 2.4, 1.9, 1.2], ['E', 2.4, 1.2, 2.8, 2.4, 1.9, 1.2], ['E', 7.3, 1.2, 2.8, 2.4, 1.9, 1.2]],
};

export const PORTRAITS = { '25_49': { 26275: salmon, 30194: battle, 30193: chemist, 30192: blue, 28586: brown, 28615: white } };
