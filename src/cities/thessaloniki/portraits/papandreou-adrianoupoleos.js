// Γεωργίου Παπανδρέου and Αδριανουπόλεως, measured on panoramas of Saturday 8 August 2026 (mapillary 1018133047882497, 1363258128688059, 1599087198674130, 1085988713956452, 1041643988785454, 2227114201418988).
import { BIG, DOOR, OFFICE, SMALL, ground, says } from './draw.js';

const AT = [1171, 4743];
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

// ---- modeco: two storeys of glass round the corner, a red gate, and flats with pointed balconies over a terrace
const CREAM = 0xd9ccb9, PALE = 0xe2d9ca, CLAY = 0xb48f74, BRICK = 0x8d6450, RED = 0xcf2530, M0 = 5.6, M1 = 3;
const round = (path, y, out, high, col) => ({ path, col, profile: [[0, y - 0.25], [out, y - 0.25], [out, y + high], [out - 0.12, y + high], [out - 0.12, y], [0, y]] });
const ALL = [['S', 0], ['S'], ['E'], ['N', 4.48]], HIGH = [['S', 4], ['S'], ['E'], ['N', 4.48]], NOSE = [['S', 8.7], ['S'], ['E'], ['N', 4.48]];
const floor = (k) => M0 + M1 * k;
const flats = join(
  ...up(5, (k) => [doors('S', floor(k), k + 1, [[4.4, 6.9]]), doors('E', floor(k), k + 1, [[0.7, 3.4]]), doors('N', floor(k), k + 1, [[0.7, 3.4]]), doors('W', floor(k), k + 1, [[1.4, 2.9], [4.4, 5.6]])]),
  ...[1, 2].map((k) => balcony('S', 4, 7.4, floor(k), 1.35, { slab: CLAY, wall: CLAY })), ...[1, 2, 3].map((k) => balcony('W', 1, 6.2, floor(k), 1.2, { slab: PALE, wall: PALE })),
);
const modeco = {
  name: 'papandreou-adrianoupoleos modeco', at: AT, seed: 26370, levels: 6, gf: M0, fh: M1, back: 0, first: 9, paint: CREAM,
  ring: [[-27.3, -6.5, 2], [-23, -11.1, 2], [-22.8, -13.9, 2], [-23.1, -16.2, 1], [-12.8, -15.7, 1], [-13.2, -11.2, 1], [-15.4, -7.6, 1], [-22.4, -1.2, 1]],
  frames: { R: { wall: 3 }, N: { wall: 4 }, E: { wall: 5 }, S: { wall: 6 }, W: { wall: 7 } }, storeys: { 3: [[10.4, 'blind']], 4: [[4.6, 'blind']], 5: [[4.3, 'blind']], 6: [[9.48, 'blind']], 7: [[7.22, 'blind']] },
  plain: ['R', 'N', 'E', 'S', 'W'].map((f) => [f, 0, null, -0.8, M0, 0, CREAM]),
  panes: [
    ...flats.panes, ['S', 1.2, 3.5, 0.08, 3.85, 0.05, BIG, SMALL, 2], ['S', 5, 6.4, 0.3, 2.3, 0.05, BIG, SMALL, 1], ['S', 5, 6.4, 2.75, 5, 0.05, BIG, SMALL, 1, 1], ['S', 7.1, 9.4, 0.15, 2.55, 0.05, BIG, SMALL, 2], ['S', 7.1, 9.4, 3.05, 5.15, 0.05, BIG, SMALL, 2, 1],
    ['E', 0.15, 3.75, 0.15, 2.55, 0.05, BIG, SMALL, 2], ['E', 0.15, 3.75, 3.05, 5.15, 0.05, BIG, SMALL, 2, 1], ['N', 0.9, 3.8, 0.2, 2.4, 0.05, BIG, SMALL, 2], ['N', 0.9, 3.8, 3.1, 4.95, 0.05, BIG, SMALL, 2, 1], ['W', 4.6, 6.4, 1.4, 4.4, 0.05, BIG, SMALL, 1],
    ...[0, 1, 2].map((k) => ['S', 1.35, 2.15, floor(k) + 0.8, floor(k) + 2.3, 0.13, BIG, OFFICE, 1, k + 1]),
  ],
  boxes: [
    ...flats.boxes, ['S', 0.5, 1.2, -0.4, 5.3, 0, 0.5, RED], ['S', 3.5, 4.2, -0.4, 5.3, 0, 0.5, RED], ['S', 1.2, 3.5, 3.85, 5.3, 0, 0.5, RED], ['S', 4.2, 4.75, -0.4, 5.3, 0, 0.12, 0x4d2c22],
    ...[['S', 6.55, 7.05], ['E', 3.8, 4.21], ['N', 0, 0.75], ['N', 3.95, 4.48]].map(([f, a, z]) => [f, a, z, -0.4, 5.3, 0, 0.28, PALE]), ['S', 7.1, 9.4, 2.55, 3.05, 0, 0.09, 0xc3d6d1], ['E', 0.15, 3.75, 2.55, 3.05, 0, 0.09, 0xc3d6d1], ['N', 0.9, 3.8, 2.42, 3.08, 0, 0.16, RED],
    ...[['S', 7.1, 9.4], ['E', 0.15, 3.75]].flatMap(([f, a, z]) => [a, (a + z) / 2 - 0.04, z - 0.08].map((u) => [f, u, u + 0.08, 0.1, 5.2, 0.05, 0.14, 0x3a3d3e])),
    // the tall niche in the tower, and brick between the two sorts of balconies
    ['S', 1, 1.3, M0 + 0.4, M0 + 8.8, 0, 0.12, PALE], ['S', 2.2, 2.5, M0 + 0.4, M0 + 8.8, 0, 0.12, PALE], ['S', 1, 2.5, M0 + 8.8, M0 + 9.1, 0, 0.12, PALE], ['S', 7.55, 8.5, M0 + 0.1, M0 + 9, 0, 0.18, BRICK],
  ],
  sweeps: [
    { path: ALL, col: PALE, profile: [[0, 5.3], [1.5, 5.3], [1.5, 5.85], [1.42, 5.85], [1.42, 5.65], [0, 5.65]] }, { path: ALL, col: 0x6e7071, profile: [[1.44, 6.5], [1.5, 6.5], [1.5, 6.58], [1.44, 6.58]] }, { path: ALL, col: 0xb9bcb8, profile: [[1.46, 5.9], [1.48, 5.9], [1.48, 6.42], [1.46, 6.42]] },
    ...[1, 2].map((k) => round(NOSE, floor(k), 1.5, 0.95, PALE)), ...[3, 4].map((k) => round(HIGH, floor(k), 1.6, 0.8, PALE)),
    { path: HIGH, col: 0x6d4a3b, profile: [[0, 20.4], [1.9, 20.2], [1.95, 20.45], [-1.5, 21.3]] },
  ],
  hedges: [['S', 5, 9.3, 3, 0.85], ['E', 0, 4, 3, 0.85]],
  street: [['clear', 'S', 9.8, 5.9, 1.2, 'tree'], ['clear', 'S', 1.3, 6.2, 1.2, 'tree'], ['clear', 'E', -1.3, 5.8, 1.2, 'tree'], ['bush', 'N', 1.5, 2.6, 0.8]],
  boards: [['S', 0.55, 4.15, 3.95, 5.25, 0.52, 'gate', 0.45], ['N', 1.2, 3.5, 2.47, 3.03, 0.18, 'name', 0.45], ...[3, 4].map((k) => ['S', 1.35, 2.35, floor(k) + 1, floor(k) + 2, 0.04, 'eye', 0]), ['E', 0.6, 2.8, floor(1) + 0.2, floor(1) + 0.8, 1.53, 'teal', 0.1], ['N', 1.2, 3.6, floor(1) + 0.2, floor(1) + 0.8, 1.53, 'teal', 0.1], ...[4.5, 5.3, 6.3].map((u) => ['S', u, u + 0.35, floor(1) + 0.45, floor(1) + 0.8, 1.37, 'hole', 0])],
  pictures: {
    gate: [430, 156, (g, w, h) => { ground(g, w, h, '#d2232f'), says(g, 'modeco', w * 0.5, h * 0.4, w * 0.8, 'round', 92, '#f6efe9'), says(g, 'Έπιπλα ιδανικά για όλους', w * 0.5, h * 0.8, w * 0.8, 'soft', 28, '#f6efe9'); }],
    name: [240, 58, (g, w, h) => { ground(g, w, h, '#c62230'), says(g, 'modeco', w * 0.5, h * 0.48, w * 0.8, 'round', 46, '#f6efe9'); }],
    eye: [90, 90, (g, w, h) => { ground(g, w, h, '#d9ccb9'), (g.fillStyle = '#c5b7a3'), g.beginPath(), g.arc(w / 2, h / 2, 42, 0, 7), g.fill(), (g.fillStyle = '#5c6a72'), g.beginPath(), g.arc(w / 2, h / 2, 35, 0, 7), g.fill(), (g.fillStyle = '#ece8df'), g.fillRect(w / 2 - 3, 9, 6, 72), g.fillRect(9, h / 2 - 3, 72, 6); }],
    teal: [220, 60, (g, w, h) => { ground(g, w, h, '#2f9ca0'), lines(g, 60, 14, 140, 3, 14, '#dff0ee'), (g.fillStyle = '#dff0ee'), g.beginPath(), g.arc(32, h / 2, 16, 0, 7), g.fill(); }],
    hole: [40, 40, (g, w, h) => { ground(g, w, h, '#3b2a22'), (g.strokeStyle = '#c79473'), (g.lineWidth = 3), g.beginPath(), g.moveTo(0, 0), g.lineTo(w, h), g.moveTo(w, 0), g.lineTo(0, h), g.stroke(); }],
  },
  glows: [['S', 2.4, 1.2, 3, 2.4, 1.9, 1.4], ['E', 2, 1.2, 3.4, 2.4, 2.2, 1.8], ['N', 2.3, 1.2, 2.8, 2.4, 2.1, 1.7]],
};

// ---- the clinic: strips of blue glass in pale stone over a glazed ground floor
const STONE = 0xe3dbc4, E0 = 8.6, E1 = 2.8, TOP = E0 + 6 * E1, BLUE = 0x8fb0cd;
const pier = (f, a, z) => [f, a, z, E0 + 0.4, TOP + 0.3, 0, 0.22, STONE];
const strip = (f, a, z, seed) => ({ boards: [[f, a, z, E0 + 0.4, TOP - 0.6, 0.05, 'strip', 0]], panes: up(5, (k) => ((k * 2 + seed) % 5 ? [] : [[f, a + 0.15, (a + z) / 2, E0 + 0.6 + k * E1, E0 + 2.6 + k * E1, 0.09, BIG, OFFICE, 1, k + 2]])) });
const glass = join(strip('W', 1.5, 3.7, 1), strip('W', 5.8, 8.2, 2), strip('W', 10.3, 13.2, 0), strip('N', 0.8, 3.4, 2), strip('N', 4.1, 6.8, 1));
const SMOKED = [220, 640, (g, w, h) => {
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#33485c'), f.addColorStop(0.5, '#223343'), f.addColorStop(1, '#18242f'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  (g.fillStyle = 'rgba(150,185,215,.16)'), g.beginPath(), g.moveTo(0, h * 0.4), g.lineTo(w, h * 0.12), g.lineTo(w, h * 0.3), g.lineTo(0, h * 0.6), g.fill();
  (g.fillStyle = '#0f1a29'); for (let k = 0; k <= 10; k++) g.fillRect(0, (h * k) / 10 - 2, w, 4); for (const x of [0, w / 2 - 2, w - 4]) g.fillRect(x, 0, 4, h);
}];
const cross = (g, x, y, r) => { (g.fillStyle = '#3f7fae'), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(), (g.fillStyle = '#eef3f5'), g.fillRect(x - r * 0.18, y - r * 0.62, r * 0.36, r * 1.24), g.fillRect(x - r * 0.62, y - r * 0.18, r * 1.24, r * 0.36); };
const EURO = [620, 92, (g, w, h) => { ground(g, w, h, '#8fb0cd'), cross(g, 48, h / 2, 38), says(g, 'ΕΥΡΩΔΙΑΓΝΩΣΗ', w * 0.56, h * 0.52, w * 0.8, 'tech', 66, '#f7f8f6'); }];
const FROST = [400, 290, (g, w, h) => { ground(g, w, h, '#d9ddda'), cross(g, 60, h * 0.42, 30), says(g, 'ΕΥΡΩΔΙΑΓΝΩΣΗ', w * 0.6, h * 0.42, w * 0.62, 'tech', 30, '#6b7780'), (g.fillStyle = '#7c8587'), g.fillRect(0, 0, 6, h), g.fillRect(w - 6, 0, 6, h), g.fillRect(0, 0, w, 6), g.fillRect(0, h - 6, w, 6); }];
const clinic = {
  name: 'papandreou-adrianoupoleos clinic', at: AT, seed: 25119, levels: 7, gf: E0, fh: E1, back: 0, first: 9, paint: STONE,
  ring: [[28.7, 3.5, 2], [36.9, 12.2, 2], [34.2, 15.1, 2], [45.1, 26.3, 2], [37.3, 30.6, 2], [35.6, 34.1, 0], [19.8, 24.7, 1], [23, 8.5, 1]], frames: { B: { wall: 0 }, W: { wall: 6 }, N: { wall: 7 } }, storeys: { 0: [[12, 'blind']], 6: [[16.6, 'blind']], 7: [[7.58, 'blind']] },
  plain: [['B', 0, null, -0.8, E0, 0, STONE], ['W', 0, null, -0.8, E0, 0, 0xd5d3cb], ['N', 0, null, -0.8, E0, 0, 0xd5d3cb]],
  panes: [
    ...glass.panes, ['W', 2, 5.3, 0.4, 3.7, 0.05, BIG, OFFICE, 3], ['W', 6, 9.9, 0.4, 3.7, 0.05, BIG, OFFICE, 3], ['W', 10.9, 12.6, 0.3, 3.2, 0.03, BIG, OFFICE, 2], ['W', 10.7, 16, 4.7, 7.7, 0.05, BIG, OFFICE, 4, 1], ['W', 13.4, 16, 0.7, 3.8, 0.05, BIG, OFFICE, 2],
    ['N', 0.4, 3.4, 0.4, 3.7, 0.05, BIG, OFFICE, 2], ['N', 3.9, 6.6, 0.4, 3.7, 0.05, BIG, OFFICE, 2], ...up(5, (k) => [['B', 2, 4.2, E0 + 0.8 + k * E1, E0 + 2.2 + k * E1, 0.05, BIG, OFFICE, 2, k + 2], ['B', 7, 9.2, E0 + 0.8 + k * E1, E0 + 2.2 + k * E1, 0.05, BIG, OFFICE, 2, k + 2]]),
  ],
  boxes: [
    pier('W', 0, 1.45), pier('W', 3.75, 5.75), pier('W', 8.25, 10.25), pier('W', 13.25, 16.52), pier('N', 0, 0.75), pier('N', 3.45, 4.05), pier('N', 6.85, 7.64), ...[['W', 16.52], ['N', 7.58]].flatMap(([f, z]) => [[f, 0, z, TOP - 0.55, TOP + 0.3, 0, 0.24, STONE], [f, -0.3, z, 8, 8.35, 0, 1.3, 0xb5b0a4], [f, -0.2, z, 8.35, 8.75, 0, 1, 0xa39e92], [f, 0, z, -0.8, 0.3, 0, 0.5, 0xcfcabd]]),
    // the round corner of brown wood goes through both storeys
    ...up(12, (k) => [['W', 0.02 + k * 0.155, 0.1 + k * 0.155, 0.3, 8, 0, 0.16, 0x7a4630]]), ['W', 0, 1.88, 0.3, 8, 0, 0.09, 0x4e2a1c], ...up(4, (k) => [['N', 6.98 + k * 0.165, 7.07 + k * 0.165, 0.3, 8, 0, 0.16, 0x7a4630]]), ['N', 6.95, 7.58, 0.3, 8, 0, 0.09, 0x4e2a1c],
    ['W', 0, 10, 3.85, 4.75, 0, 0.3, BLUE], ['N', 0.2, 7.58, 3.85, 4.75, 0, 0.3, BLUE], ['W', 5.4, 5.9, 0.3, 8, 0, 0.14, 0xe4e3dd], ['W', 13, 13.3, 0.3, 4.4, 0, 0.1, 0xc2c1ba], ['W', 16.1, 16.52, 0.3, 8, 0, 0.3, 0xe0ddd3], ['N', 3.45, 3.85, 0.3, 8, 0, 0.14, 0xe4e3dd],
    ['W', 10.4, 13.2, 0.3, 0.95, 1.6, 1.66, 0x8d9191], ['W', 10.4, 13.2, 1.15, 1.2, 1.6, 1.66, 0x8d9191], ['W', 13.8, 16.3, 1.15, 1.2, 1.6, 1.66, 0x8d9191],
  ],
  rounds: [['W', 11.7, 0, 1.6, 3.4, 3.95, 0x9b8f80, -90, 90]],
  boards: [
    ...glass.boards, ['W', 1.95, 8.6, 3.85, 4.75, 0.32, 'euro', 0.5], ['N', 0.4, 6.7, 3.85, 4.75, 0.32, 'euro', 0.5], ['W', 1.95, 5.35, 4.95, 7.9, 0.06, 'frost', 0.12], ['W', 5.95, 9.9, 4.95, 7.9, 0.06, 'frost', 0.12], ['N', 0.3, 3.4, 4.95, 7.9, 0.06, 'frost', 0.12], ['N', 3.9, 6.9, 4.95, 7.9, 0.06, 'frost', 0.12],
    ['W', 0.05, 1.4, 9.6, 11.8, 0.26, 'ring', 0.2], ['W', 0.05, 1.4, 12.2, 12.9, 0.26, 'dark', 0.1], ['W', 0.05, 1.4, 12.95, 13.8, 0.26, 'ribbon', 0.1], ['W', 0.05, 1.4, 14.6, 15.7, 0.26, 'neuron', 0.2], ['W', 0.05, 1.4, 17.6, 18.6, 0.26, 'travel', 0.1],
    ['W', 3.85, 5.6, 13.4, 14.6, 0.26, 'acpath', 0.2], ['W', 8.35, 10.1, 17, 17.9, 0.26, 'cad', 0.2], ['W', 8.35, 10.1, 18.1, 18.9, 0.26, 'white', 0.1], ['W', 13.5, 16.2, 17, 17.7, 0.26, 'white', 0.1],
  ],
  pictures: {
    strip: SMOKED, euro: EURO, frost: FROST,
    // the sign of the clinic bears the name of its doctor: here only what it is
    ring: [130, 210, (g, w, h) => { ground(g, w, h, '#17191d'), (g.strokeStyle = '#eef0f2'), (g.lineWidth = 9), g.beginPath(), g.arc(w / 2, 72, 36, 0.3, 5.6), g.stroke(), says(g, 'CLINIC', w / 2, 172, 100, 'plain', 27, '#eef0f2'); }],
    dark: [130, 68, (g, w, h) => { ground(g, w, h, '#1d1f22'), says(g, 'ΝΕΥΡΟΛΟΓΟΣ', w / 2, h * 0.5, w * 0.9, 'plain', 22, '#eef0f2'); }],
    ribbon: [130, 82, (g, w, h) => { ground(g, w, h, '#202124'), (g.strokeStyle = '#d8697c'), (g.lineWidth = 7), g.beginPath(), g.moveTo(18, 62), g.quadraticCurveTo(44, 10, 28, 14), g.quadraticCurveTo(10, 16, 42, 62), g.stroke(), says(g, 'ΙΑΤΡΕΙΟ', w * 0.66, h * 0.36, 70, 'plain', 19, '#eef0f2'), says(g, 'ΜΑΣΤΟΥ', w * 0.66, h * 0.66, 70, 'plain', 19, '#eef0f2'); }],
    neuron: [140, 114, (g, w, h) => { ground(g, w, h, '#2b3478'), (g.strokeStyle = '#eef0f2'), (g.lineWidth = 3), g.beginPath(), g.arc(w / 2, 34, 17, 0, 7), g.moveTo(w / 2 - 17, 34), g.lineTo(w / 2 + 17, 34), g.stroke(), says(g, 'NeuronDx', w / 2, 78, w * 0.9, 'plain', 27, '#eef0f2'); }],
    travel: [130, 96, (g, w, h) => { ground(g, w, h, '#dedbd2'), (g.fillStyle = '#8a8478'); for (const x of [30, 65, 100]) g.beginPath(), g.arc(x, 36, 14, 0, 7), g.fill(); says(g, 'travel', w * 0.4, 74, 70, 'soft', 20, '#7c766b'); }],
    acpath: [180, 122, (g, w, h) => { ground(g, w, h, '#23282a'), (g.fillStyle = '#6fbf4a'), g.beginPath(), g.moveTo(w / 2, 10), g.quadraticCurveTo(w / 2 + 28, 38, w / 2, 48), g.quadraticCurveTo(w / 2 - 28, 38, w / 2, 10), g.fill(), says(g, 'ACPath', w / 2, 80, w * 0.86, 'round', 42, '#eef2ef'); }],
    cad: [180, 92, (g, w, h) => { ground(g, w, h, '#7a5238'), says(g, 'ArchiCAD', w / 2, h * 0.62, w * 0.88, 'plain', 35, '#f1e6d6'), lines(g, 30, 12, 120, 1, 26, '#e2cfb6'); }],
    white: [180, 80, (g, w, h) => { ground(g, w, h, '#e6e3d9'), lines(g, 22, 14, 130, 4, 15, '#8d897d'); }],
  },
  glows: [['W', 3.7, 1.4, 3.4, 2, 2.2, 2.3], ['W', 8, 1.4, 3.4, 2, 2.2, 2.3], ['N', 3.6, 1.4, 3.4, 2, 2.2, 2.3]],
};

// ---- next to it: a curved wall of mirrors over tall pillars, and a stair tower of brown glass
const F0 = 8.4, F1 = 2.9;
const mirror = {
  name: 'papandreou-adrianoupoleos mirror', at: AT, seed: 25118, levels: 6, gf: F0, fh: F1, back: 0, first: 9, paint: 0xe2d2a4,
  ring: [[23.3, 26.8, 0], [35.2, 33.9, 2], [31.3, 41.8, 0], [18.4, 35.4, 1]], frames: { W: { wall: 3 } }, storeys: { 3: [[9.9, 'blind']] },
  plain: [['W', 0, null, -0.8, F0, 0, 0xd8d3c6]],
  panes: [['W', 0.9, 3.2, 0.3, 3.4, 0.05, BIG, OFFICE, 2], ['W', 3.9, 6.4, 0.3, 3.4, 0.05, BIG, OFFICE, 2], ['W', 3.9, 6.4, 4.5, 6.9, 0.05, BIG, OFFICE, 2, 1], ['W', 7.7, 9.4, 0.2, 3, 0.05, DOOR], ['W', 7.6, 9.5, 3.7, 7.6, 0.05, BIG, OFFICE, 3, 1]],
  boxes: [
    ...[[0.1, 0.7], [3.3, 3.8], [6.5, 7]].map(([a, z]) => ['W', a, z, -0.6, 7.3, 0, 0.4, 0xc9c5b8]), ['W', 0, 7.1, 7.3, 7.7, 0, 0.7, 0xdad6ca], ['W', 0, 7.1, 7.7, 8.2, 0, 1.2, 0xcbc6b9], ['W', 0.7, 3.3, 3.5, 4.3, 0, 0.2, 0xbdb9ae], ['W', 3.8, 6.5, 3.5, 4.3, 0, 0.2, 0xbdb9ae],
    ['W', 6.6, 7.3, F0, F0 + 14.3, 0, 0.5, 0xdcdad3], ['W', 7.3, 9.86, 8.2, 8.5, 0, 0.9, 0xd9c99c], ['W', 7.3, 9.86, 3.1, 3.4, 0, 1.4, 0xcbc2a6], ['W', 0, 6.6, F0 + 14, F0 + 14.6, 0, 0.5, 0xd8d3c6], ['W', 0.8, 3.1, 0.2, 3.4, 0.05, 0.12, 0xb4b8b6],
  ],
  rails: [['W', 0, 7, 8.2, 0.9, 1.15, 'bars', 0xb9bab6]], street: [['mulberry', 'W', 1.5, 8, 1.1]],
  boards: [['W', 0.1, 6.5, F0 + 0.1, F0 + 13.9, 0.1, 'sky', 0], ['W', 0.7, 3.4, 4.5, 5.3, 0.2, 'euro', 0.3], ['W', 0.9, 3.5, F0 + 5, F0 + 6, 0.2, 'lion', 0.4], ['W', 3.4, 6.4, F0 + 2, F0 + 2.8, 0.2, 'grey', 0], ['W', 7.9, 9.3, F0 + 0.5, F0 + 13, 0.06, 'gold', 0], ['W', 1, 2.9, 0.3, 2.2, 0.13, 'tag', 0]],
  pictures: {
    sky: [320, 640, (g, w, h) => {
      const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#93a7b6'), f.addColorStop(0.35, '#6b8293'), f.addColorStop(0.7, '#3f5566'), f.addColorStop(1, '#24333d'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
      (g.fillStyle = 'rgba(225,232,236,.35)'), g.beginPath(), g.ellipse(w * 0.4, h * 0.22, 110, 46, 0.2, 0, 7), g.fill(), (g.fillStyle = 'rgba(30,45,35,.5)'), g.beginPath(), g.ellipse(w * 0.55, h, 150, 110, 0, 0, 7), g.fill();
      (g.fillStyle = '#1c262c'); for (let k = 0; k <= 5; k++) g.fillRect((w * k) / 5 - 2, 0, 4, h); for (let k = 0; k <= 14; k++) g.fillRect(0, (h * k) / 14 - 2, w, 4);
    }],
    euro: [300, 88, (g, w, h) => { ground(g, w, h, '#dfe3e2'), cross(g, 38, h / 2, 28), says(g, 'ΕΥΡΩΔΙΑΓΝΩΣΗ', w * 0.6, h * 0.52, w * 0.72, 'tech', 34, '#3f6f96'); }],
    lion: [270, 100, (g, w, h) => { ground(g, w, h, '#eceae4'), (g.fillStyle = '#d9692b'), g.beginPath(), g.arc(52, h / 2, 44, 0, 7), g.fill(), says(g, 'N', 52, h * 0.52, 60, 'round', 58, '#f4efe6'), says(g, 'NN', w * 0.66, h * 0.52, 110, 'plain', 62, '#1d1d1b'); }],
    grey: [300, 80, (g, w, h) => { ground(g, w, h, '#4a4f52'), lines(g, 20, 16, 240, 3, 20, '#cfd2d2'); }],
    gold: [90, 560, (g, w, h) => { ground(g, w, h, '#5a4a30'); for (let k = 0; k < 14; k++) (g.fillStyle = k % 3 ? '#8b7446' : '#b59a5d'), g.fillRect(5, k * 40 + 4, 37, 33), (g.fillStyle = k % 4 ? '#7a6740' : '#a88d54'), g.fillRect(47, k * 40 + 4, 38, 33); }],
    tag: [200, 200, (g, w, h) => { ground(g, w, h, '#b4b8b6'), (g.fillStyle = '#9da19f'); for (let y = 0; y < h; y += 12) g.fillRect(0, y, w, 3); (g.strokeStyle = '#26302c'), (g.lineWidth = 6), g.beginPath(), g.moveTo(20, 130), g.quadraticCurveTo(50, 40, 70, 130), g.quadraticCurveTo(90, 170, 100, 80), g.lineTo(130, 140), g.quadraticCurveTo(160, 60, 180, 120), g.stroke(); }],
  },
  glows: [['W', 5.1, 1.4, 3, 2, 2, 1.8]],
};

// ---- InterSCALA under flats with awnings, behind a hedge
const scala = {
  name: 'papandreou-adrianoupoleos scala', at: AT, seed: 948, levels: 5, gf: 4, fh: 3.05, back: 1, first: 1, paint: 0xcfc8bb, slab: [0.25, 0xc9c1b3], flats: { rail: 'bars', iron: 0x3a3836, cloth: 0xd8d0be }, worn: 0.2,
  ring: [[-32.7, -34.2, 2], [-16.1, -35.9, 1], [-14.9, -24.3, 1], [-23.9, -22.9, 2]], frames: { E: { wall: 1 }, S: { wall: 2 } }, storeys: { 1: [[0.9, 'blind'], [10.8, 'flats', { deep: 1.4 }], [11.7, 'blind']], 2: [[9.2, 'flats', { deep: 1.1 }]] },
  plain: [['E', 0, null, -0.8, 4, 0, 0xd2ccc0], ['S', 0, null, -0.8, 4, 0, 0xcfc8bb]],
  panes: [['E', 1.6, 4.8, 0.1, 2.9, 0.05, BIG, SMALL, 2], ['E', 5.4, 10.4, 0.1, 2.9, 0.05, BIG, SMALL, 3], ['S', 5, 8, 0.8, 2.7, 0.05, BIG, OFFICE, 2]],
  boxes: [['E', 1.2, 1.6, -0.4, 3, 0, 0.2, 0x4a4745], ['E', 4.85, 5.35, -0.4, 3, 0, 0.2, 0x4a4745], ['E', 10.45, 11.1, -0.4, 3, 0, 0.2, 0x6c6864], ['E', 1, 11.2, 3, 3.95, 0, 0.35, 0xdedad0], ['E', 0.1, 0.75, -0.4, 4.4, 1.6, 1.85, 0xb3212c]],
  hedges: [['E', 6, 11, 3.2, 0.8]],
  boards: [['E', 2.6, 9, 3.05, 3.9, 0.38, 'name', 0.4], ['E', 0.13, 0.72, 0.6, 4.3, 1.87, 'tall', 0.3]],
  pictures: {
    name: [560, 76, (g, w, h) => { ground(g, w, h, '#dedad0'), (g.strokeStyle = '#b3212c'), (g.lineWidth = 8), g.beginPath(), g.arc(40, h / 2, 26, 0, 7), g.moveTo(24, h / 2 + 8), g.lineTo(56, h / 2 - 8), g.stroke(), says(g, 'interSCALA', w * 0.55, h * 0.53, w * 0.78, 'round', 66, '#b3212c'); }],
    tall: [70, 440, (g, w, h) => { ground(g, w, h, '#b3212c'), g.translate(w / 2, h / 2), g.rotate(-Math.PI / 2), says(g, 'interSCALA', 0, 2, h * 0.86, 'round', 52, '#f3ece6'); }],
  },
  glows: [['E', 3.2, 1.2, 3, 2.3, 2, 1.6], ['E', 8, 1.2, 3, 2.3, 2, 1.6]],
};

export const PORTRAITS = { '25_45': { 26370: modeco, 948: scala }, '25_46': { 25119: clinic, 25118: mirror } };
