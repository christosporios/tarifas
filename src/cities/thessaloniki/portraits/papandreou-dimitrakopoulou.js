// Γεωργίου Παπανδρέου and Δημητρακοπούλου, measured on panoramas of Saturday 8 August 2026 (mapillary 1813703933150068, 1045246721433835, 1595322371970799, 1375090197282898, 1054159446997451, 875977978687617, 1954141761966717, 2228342701291687).
import { BIG, OFFICE, SMALL, entrance, ground, says } from './draw.js';

const AT = [1103, 4195];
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
const SLOT = [260, 60, (g, w, h) => { ground(g, w, h, '#45474a'); for (const x of [30, 105, 180]) (g.fillStyle = '#1b1c1e'), g.fillRect(x, 18, 50, 26), (g.fillStyle = '#8d9091'), g.fillRect(x, 40, 50, 4); }];

// ---- CANDIA: a narrow white house, its shop with one great window under lamps
const WHITE = 0xe9e4db, C0 = 5.7, C1 = 3.1, cy = (k) => C0 + C1 * k;
const loggias = join(...up(5, (k) => [balcony('E', 0.1, 8.1, cy(k), k ? 1.25 : 1.5, { slab: WHITE, wall: WHITE, high: 0.95 }), doors('E', cy(k), k + 1, [[0.7, 3.6], [4.6, 7.5]]), doors('N', cy(k), k + 1, [[2, 3.2], [7, 8.2], [12, 13.2]], 0.9, 2.1), doors('S', cy(k), k + 1, [[4, 5.2], [9, 10.2], [15, 16.2]], 0.9, 2.1)]));
const candia = {
  name: 'papandreou-dimitrakopoulou candia', at: AT, seed: 18692, levels: 6, gf: C0, fh: C1, back: 0, first: 9, paint: WHITE,
  ring: [[-27.2, 14.6, 2], [-27.8, 6.4, 2], [-8.9, 4.9, 1], [-8.2, 13.1, 2]], frames: { N: { wall: 1 }, E: { wall: 2 }, S: { wall: 3 } }, storeys: { 1: [[18.96, 'blind']], 2: [[8.23, 'blind']], 3: [[19.06, 'blind']] },
  plain: ['N', 'E', 'S'].map((f) => [f, 0, null, -0.8, C0, 0, WHITE]),
  panes: [...loggias.panes, ['E', 1.1, 7.3, 0.4, 2.95, 0.05, BIG, SMALL, 3], ['N', 1.8, 4.6, 0.5, 2.7, 0.05, BIG, SMALL, 2], ['N', 5.4, 8.6, 0.5, 2.7, 0.05, BIG, SMALL, 2], ['N', 10.4, 12.2, 0.9, 2.4, 0.05, BIG, OFFICE, 1]],
  boxes: [
    ...loggias.boxes, ['E', 1, 1.1, 0.3, 3.05, 0, 0.12, 0x9aa09e], ['E', 7.3, 7.4, 0.3, 3.05, 0, 0.12, 0x9aa09e], ['E', 1, 7.4, 2.95, 3.05, 0, 0.12, 0x9aa09e], ['E', 1.85, 3.45, 3.4, 5, 0, 0.12, 0xb4202c],
    // the sides that close the loggias, from the second storey up to the roof
    ['E', 0, 0.14, C0 + C1, C0 + 5 * C1 + 0.9, 0, 1.25, WHITE], ['E', 8.06, 8.2, C0 + C1, C0 + 5 * C1 + 0.9, 0, 1.25, WHITE], ['E', 0, 8.2, C0 + 5 * C1 - 0.2, C0 + 5 * C1 + 0.95, 0, 1.3, WHITE], ...[2.2, 4.4, 6.6].map((u) => ['E', u - 0.12, u + 0.12, 5.42, 5.5, 0.8, 1.04, 0xfff4d8]),
  ],
  cloths: [[1, 0x9b9a94], [2, 0xa9a59b]].map(([k, col]) => ['E', 0.2, 8, cy(k + 1) - 0.3, 1.1, 0.5, col]),
  boards: [
    ['E', 1.85, 3.45, 3.4, 5, 0.14, 'candia', 0.5], ['E', 3.65, 7.1, 3.62, 4.55, 0.05, 'wake', 0], ['E', 2.9, 6.9, cy(0) + 0.1, cy(0) + 0.92, 1.53, 'speech', 0.25], ['E', 0.5, 2.7, cy(0) + 0.25, cy(0) + 0.72, 1.53, 'holes', 0], ['E', 7, 8, cy(0) + 0.25, cy(0) + 0.72, 1.53, 'hole', 0],
    ...[2, 4].flatMap((k) => [0.5, 3, 5.5].map((u) => ['E', u, u + 2.2, cy(k) + 0.25, cy(k) + 0.72, 1.28, 'holes', 0])), ...[0.5, 3, 5.5].map((u) => ['E', u, u + 2.2, cy(5) + 0.2, cy(5) + 0.67, 1.33, 'holes', 0]),
  ],
  pictures: {
    candia: [200, 200, (g, w, h) => { ground(g, w, h, '#b4202c'), says(g, 'CANDIA', w / 2, h * 0.82, w * 0.86, 'plain', 42, '#f7f0ea', 500); }],
    wake: [420, 112, (g, w, h) => { ground(g, w, h, '#bfbab1'), says(g, 'WAKE UP', w * 0.19, h * 0.28, w * 0.4, 'plain', 38, '#b4202c'), says(g, 'IN THE MEDITERRANEAN', w * 0.5, h * 0.7, w * 0.96, 'plain', 38, '#b4202c'); }],
    // the practice over the shop: speech and language
    speech: [420, 88, (g, w, h) => { ground(g, w, h, '#eef0f0'), (g.fillStyle = '#c8344c'), g.beginPath(), g.arc(w * 0.5 - 8, 24, 15, 0, 7), g.fill(), (g.fillStyle = '#2f5fa8'), g.beginPath(), g.arc(w * 0.5 + 9, 24, 13, 0, 7), g.fill(), says(g, 'επικοινωνία', w * 0.5, 57, 170, 'soft', 30, '#2f4f8f'), lines(g, 16, 18, 90, 4, 13, '#8fa3bd'), lines(g, 320, 18, 80, 2, 15, '#8fa3bd'); }],
    holes: [220, 48, (g, w, h) => { ground(g, w, h, '#e4dfd5'); for (let k = 0; k < 4; k++) (g.fillStyle = '#4b4640'), g.fillRect(8 + k * 54, 3, 42, 42), (g.strokeStyle = '#c9c2b4'), (g.lineWidth = 3), g.strokeRect(20 + k * 54, 14, 18, 20), g.beginPath(), g.moveTo(8 + k * 54, 3), g.lineTo(50 + k * 54, 45), g.moveTo(50 + k * 54, 3), g.lineTo(8 + k * 54, 45), g.stroke(); }],
    hole: [90, 48, (g, w, h) => { ground(g, w, h, '#4b4640'), (g.strokeStyle = '#c9c2b4'), (g.lineWidth = 3), g.beginPath(), g.moveTo(0, 0), g.lineTo(w, h), g.moveTo(w, 0), g.lineTo(0, h), g.stroke(); }],
  },
  hedges: [['E', 1, 8, 2.1, 0.7]], street: [['clear', 'E', 3, 4.5, 6, 'tree']],
  glows: [['E', 2.6, 1.2, 3.2, 2.4, 2.2, 1.8], ['E', 5.8, 1.2, 3.2, 2.4, 2.2, 1.8]],
};

// ---- the new house of dark red plaster, with a cage of pale steel before its balconies
const TERRA = 0x7d4a3e, SOOT = 0x36383b, STEEL = 0xa9b0b6, ty = (k) => 5.7 + 3.1 * k;
const cage = join(...up(3, (k) => [doors('E', ty(k), k + 1, [[0.5, 3.2], [3.5, 6]]), doors('E', ty(k), k + 1, [[7, 8.5]], 0.3, 2.4), doors('S', ty(k), k + 1, [[1.4, 2.8], [6.6, 8.6]], 0.3, 2.4), doors('N', ty(k), k + 1, [[1, 3], [6, 7.4]], 0.3, 2.4)]));
const terra = {
  name: 'papandreou-dimitrakopoulou terra', at: AT, seed: 18691, levels: 5, gf: 5.7, fh: 3.1, back: 1, first: 9, paint: TERRA,
  ring: [[-21.1, -1.9, 0], [-21.9, -10.8, 2], [-12.4, -11.7, 1], [-11.6, -2.8, 2]], frames: { N: { wall: 1 }, E: { wall: 2 }, S: { wall: 3 } }, storeys: { 1: [[9.54, 'blind']], 2: [[8.94, 'blind']], 3: [[9.54, 'blind']] },
  plain: ['N', 'E', 'S'].map((f) => [f, 0, null, -0.8, 5.7, 0, SOOT]),
  panes: [...cage.panes, ['E', 0.9, 5.3, 3.2, 5.1, 0.05, BIG, OFFICE, 4, 1], ['E', 6.6, 8.6, 3.1, 5.2, 0.05, BIG, OFFICE, 2, 1], ['E', 7.9, 8.8, 0.1, 2.4, 0.05, BIG, OFFICE, 1], ['S', 5, 8.4, 0.5, 2.3, 0.05, BIG, OFFICE, 3]],
  boxes: [
    ['E', 0.9, 5.3, 0, 2.5, 0.02, 0.06, 0x3a3c3f], ...up(9, (k) => [['E', 0.9, 5.3, 0.15 + k * 0.27, 0.19 + k * 0.27, 0.06, 0.1, 0x53565a]]), ['E', 0.4, 0.9, -0.4, 5.6, 0, 0.25, SOOT], ['E', 5.3, 5.9, -0.4, 5.6, 0, 0.25, SOOT], ['E', 0.9, 5.3, 2.5, 3.1, 0, 0.25, SOOT],
    ['E', 6.5, 7.7, 0.05, 2.4, 0.03, 0.1, 0x5f271f], ['E', 6.4, 8.9, 2.5, 2.7, 0, 1, SOOT],
    ...[0, 1, 2, 3].map((k) => ['E', 0, 6.4, ty(k) - 0.12, ty(k) + 0.2, 0, 1.55, STEEL]), ...[0, 4.2, 6.24].map((u) => ['E', u, u + 0.16, 5.6, 15, 1.38, 1.55, STEEL]), ...up(3, (k) => [['E', 6.9, 7, ty(k) + 0.3, ty(k) + 2.4, 0, 0.1, 0x33241f], ['E', 8.5, 8.6, ty(k) + 0.3, ty(k) + 2.4, 0, 0.1, 0x33241f]]),
  ],
  rails: [['E', 0.95, 5.25, 3.1, 0.9, 0.27, 'bars', 0x77797b], ...[0, 1].map((k) => ['E', 0.1, 6.3, ty(k) + 0.2, 0.9, 1.45, 'glass', 0xc5d2d6]), ...up(3, (k) => [['E', 6.95, 8.55, ty(k) + 0.3, 0.9, 0.14, 'bars', 0x2b2422]])],
  boards: [['E', 0.16, 4.2, ty(2) + 0.2, ty(3) - 0.12, 1.42, 'blinds', 0], ['E', 4.36, 6.24, ty(2) + 0.2, ty(3) - 0.12, 1.42, 'blinds', 0], ['E', 2.3, 3.5, 4.7, 4.95, 0.1, 'gilt', 0.4]],
  pictures: {
    blinds: [260, 180, (g, w, h) => { ground(g, w, h, '#a7a8a4'); for (let y = 0; y < h; y += 9) (g.fillStyle = '#8b8d8a'), g.fillRect(0, y, w, 3); (g.fillStyle = '#74777a'), g.fillRect(0, 0, 5, h), g.fillRect(w - 5, 0, 5, h); }],
    gilt: [120, 26, (g, w, h) => { ground(g, w, h, '#33353a'), (g.fillStyle = '#d8b257'); for (let k = 0; k < 11; k++) g.fillRect(8 + k * 10, 7, 6, k % 3 ? 12 : 8); }],
  },
  street: [['mulberry', 'E', 8.6, 5, 0.9]],
  glows: [['E', 7.6, 1, 2.2, 1.6, 1.3, 0.9]],
};

// ---- COSMOSTROM: black parapets on cream walls, half-round balconies one over the other
const IVORY = 0xe3dccd, COAL = 0x47494c, S0 = 4.7, S1 = 2.9, sy = (k) => S0 + S1 * k;
const decks = join(...up(6, (j) => {
  const k = j + 1, o = { slab: 0xe6e1d6, wall: COAL, high: 0.85 };
  return [balcony('E', 0.1, 5, sy(k), 1.3, o), balcony('N', 0.3, 5.4, sy(k), 1.3, o), doors('E', sy(k), k + 1, [[0.8, 4.2], [6.3, 8.9]]), doors('N', sy(k), k + 1, [[1, 4.6]]), doors('N', sy(k), k + 1, [[7, 8.2], [10.8, 12]], 0.9, 2.1)];
}), balcony('E', 4.4, 9.4, sy(0), 1.2, { slab: 0xe6e1d6, wall: COAL, high: 0.85 }), doors('E', sy(0), 1, [[1, 2], [5, 6.6], [7.4, 8.8]]), doors('N', sy(0), 1, [[1.2, 2.8], [7, 8.2], [10.8, 12]], 0.6, 2.1));
const cosmo = {
  name: 'papandreou-dimitrakopoulou cosmo', at: AT, seed: 18690, levels: 8, gf: S0, fh: S1, back: 0, first: 9, paint: IVORY,
  ring: [[-23.3, 36.7, 2], [-24.8, 27.3, 2], [-21.1, 26.1, 1], [-7, 24.6, 1], [-5.9, 35.2, 2]], frames: { N: { wall: 2 }, E: { wall: 3 }, S: { wall: 4 } }, storeys: { 2: [[14.18, 'blind']], 3: [[10.66, 'blind']], 4: [[17.46, 'blind']] },
  plain: [['E', 0, 4.8, -0.8, 3.1, 0, COAL], ['E', 0, 4.8, 3.1, S0, 0, IVORY], ['E', 4.8, null, -0.8, S0, 0, COAL], ['N', 0, 9.6, -0.8, 3.1, 0, COAL], ['N', 0, 9.6, 3.1, S0, 0, IVORY], ['N', 9.6, null, -0.8, S0, 0, IVORY], ['S', 0, null, -0.8, S0, 0, IVORY]],
  panes: [...decks.panes, ['E', 0.9, 4.1, 3.3, 4.45, 0.05, BIG, OFFICE, 3, 1], ['E', 5.4, 9.9, 0.25, 2.9, 0.05, BIG, SMALL, 3], ['N', 0.8, 4.6, 0.25, 2.9, 0.05, BIG, SMALL, 3], ['N', 0.8, 4.6, 3.3, 4.45, 0.05, BIG, OFFICE, 3, 1], ['N', 6, 8.8, 0.9, 2.6, 0.05, BIG, SMALL, 2], ['S', 3, 6, 0.9, 2.6, 0.05, BIG, OFFICE, 2]],
  boxes: [...decks.boxes, ['E', 4.8, 10.6, 3, 4.65, 0, 0.45, 0x35373b], ['E', 10.05, 10.66, -0.4, 3, 0, 0.2, 0x35373b], ['E', 4.8, 5.3, -0.4, 3, 0, 0.2, 0x35373b], ['N', 0, 0.6, -0.4, 4.6, 0, 0.2, 0x35373b], ['N', 4.8, 5.5, -0.4, 3.1, 0, 0.12, 0x35373b]],
  rounds: up(6, (j) => [['E', 7.6, 0, 1.95, sy(j + 1) - 0.1, sy(j + 1) + 0.85, COAL, -90, 90], ['E', 7.6, 0, 2.05, sy(j + 1) - 0.4, sy(j + 1) - 0.1, 0xe6e1d6, -90, 90]]),
  cloths: [['E', 0.3, 4.9, sy(2) - 0.35, 1.2, 0.5, 0xcac4b5], ['N', 0.4, 5.2, sy(3) - 0.35, 1.2, 0.5, 0xcac4b5], ['N', 0.4, 5.2, sy(5) - 0.35, 1.2, 0.5, 0xcac4b5]],
  boards: [['E', 4.95, 10.45, 3.1, 4.55, 0.47, 'name', 0.5], ['E', 0.9, 4.1, 0.3, 2.95, 0.05, 'frosted', 0.1], ...up(6, (j) => [['E', 1.2, 4, sy(j + 1) + 0.12, sy(j + 1) + 0.72, 1.32, 'slot', 0], ['N', 1.4, 4.4, sy(j + 1) + 0.12, sy(j + 1) + 0.72, 1.32, 'slot', 0]]), ['E', 5.4, 8.4, sy(0) + 0.12, sy(0) + 0.72, 1.22, 'slot', 0]],
  pictures: {
    slot: SLOT,
    name: [620, 164, (g, w, h) => { ground(g, w, h, '#2f3135'), says(g, 'COSMOSTROM', w * 0.5, h * 0.47, w * 0.84, 'tech', 74, '#efeeea'), (g.strokeStyle = '#c8322e'), (g.lineWidth = 6), g.beginPath(), g.moveTo(w * 0.12, h * 0.2), g.lineTo(w * 0.93, h * 0.2), g.quadraticCurveTo(w * 0.96, h * 0.45, w * 0.92, h * 0.7), g.stroke(), lines(g, w * 0.58, h * 0.8, 180, 1, 26, '#a9abac'); }],
    frosted: [320, 260, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#6f8286'), f.addColorStop(1, '#a9bbb9'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = 'rgba(40,52,56,.35)'); for (let y = 20; y < h * 0.7; y += 13) g.fillRect(0, y, w, 5); (g.fillStyle = '#2b2d30'); for (const x of [0, w / 2 - 3, w - 6]) g.fillRect(x, 0, 6, h); }],
  },
  hedges: [['E', 0, 10, 2.1, 0.8]], street: [['clear', 'E', 5, 4.5, 6, 'tree']],
  glows: [['E', 7.6, 1.2, 3.2, 2.4, 2.1, 1.6], ['N', 2.7, 1.2, 2.8, 2.4, 2.1, 1.6]],
};

// ---- the old low house behind its hedge: two halves, each a wing with a hipped roof and a part that stands back
const OCHRE = 0xdcbb8b, EDGE = 0x3b2820, SNOW = 0xe6dfcf, TILE = 0xb0623f;
/** A tiled roof over a corner, course by course, up to a ridge `deep` metres behind the wall. */
const tiles = (path, y, deep, high, eave = 0.75) => up(9, (k) => { const o = (t) => eave - ((eave + deep) * t) / 9, h = (t) => y + (high * t) / 9; return [{ path, col: k % 2 ? TILE : 0xa45a39, profile: [[o(k), h(k) - 0.04], [o(k), h(k) + 0.05], [o(k + 1), h(k + 1)]] }]; }).concat([{ path, col: EDGE, profile: [[0, y - 0.12], [eave, y - 0.12], [eave, y - 0.02], [0, y - 0.02]] }]);
const brackets = (f, len) => ({ boxes: [...up(Math.round(len / 0.52), (k) => [[f, 0.12 + k * 0.52, 0.24 + k * 0.52, 5, 5.45, 0, 0.55, EDGE]]), [f, 0, len, 4.78, 4.95, 0, 0.08, SNOW]] });
const window1 = (f, u, cloth) => ({
  panes: [[f, u - 0.5, u + 0.5, 2.15, 4.25, 0.05, BIG, OFFICE, 2]], cloths: cloth ? [[f, u - 1, u + 1, 4.5, 0.75, 0.75, 0xd6d0c0]] : [],
  boxes: [[f, u - 0.6, u + 0.6, 4.25, 4.33, 0, 0.1, EDGE], [f, u - 0.04, u + 0.04, 2.15, 4.25, 0.05, 0.1, EDGE], [f, u - 0.5, u + 0.5, 3.5, 3.57, 0.05, 0.1, EDGE], [f, u - 0.7, u + 0.7, 2, 2.13, 0, 0.16, SNOW], [f, u - 0.6, u + 0.6, 4.42, 4.68, 0, 0.09, SNOW], ...(cloth ? [] : [[f, u - 0.92, u - 0.52, 2.1, 4.33, 0, 0.12, EDGE], [f, u + 0.52, u + 0.92, 2.1, 4.33, 0, 0.12, EDGE]])],
});
const foot = (f, len) => ({ boxes: [[f, 0, len, -0.8, 1.1, 0, 0.1, 0x9a8f80], [f, 0, len, 1.1, 1.24, 0, 0.13, SNOW]] });
const north = join(window1('w', 2.6), window1('b', 1.6), window1('n', 2.3), window1('p', 3), brackets('w', 5.2), brackets('n', 4.6), brackets('s', 1.4), ...[['w', 5.2], ['n', 4.6], ['s', 1.4], ['b', 3.1], ['p', 7.7], ['q', 1.7]].map(([f, l]) => foot(f, l)));
const old1 = {
  name: 'papandreou-dimitrakopoulou old', at: AT, seed: 26574, levels: 1, gf: 5.4, fh: 3, back: 0, first: 9, paint: OCHRE, worn: 0.15,
  ring: [[33.6, 9.7, 0], [33.8, 16.9, 2], [32.1, 16.9, 2], [32.2, 19.7, 0], [22.9, 20, 1], [22.8, 16.9, 2], [21.4, 16.9, 1], [21.3, 11.7, 1], [25.9, 11.6, 2], [25.9, 9.9, 1]],
  frames: { b: { wall: 4 }, s: { wall: 5 }, w: { wall: 6 }, n: { wall: 7 }, q: { wall: 8 }, p: { wall: 9 } }, storeys: { 4: [[3.1, 'blind']], 5: [[1.4, 'blind']], 6: [[5.2, 'blind']], 7: [[4.6, 'blind']], 8: [[1.7, 'blind']], 9: [[7.7, 'blind']] },
  plain: ['b', 's', 'w', 'n', 'q', 'p'].map((f) => [f, 0, null, -0.8, 5.4, 0, OCHRE]),
  panes: north.panes, cloths: north.cloths, boxes: [...north.boxes, ['w', 5.4, 5.75, -0.4, 1.9, 6.6, 6.95, 0xd9ad6c], ['b', 0, 0.1, 0.2, 5.2, 0, 0.1, 0xc99b5c], ['w', -4, 5.4, -0.4, 0.45, 6.7, 6.9, 0xcfc6b4]],
  sweeps: [...tiles([['n', 0], ['n'], ['w'], ['s']], 5.55, 2.6, 1.9), ...tiles([['b', 0.4], ['b']], 5.1, 3.2, 1.8, 0.45), ...tiles([['p', 0], ['p']], 5.1, 3.2, 1.8, 0.45)],
  hedges: [['w', -4, 5, 6.2, 1.1]], rails: [['w', 5.8, 9.4, 0, 1.7, 6.8, 'bars', 0x2b2a29]],
  street: [['clear', 'w', 4, 8, 6, 'tree'], ['palm', 'w', 4.4, 8, 1.15], ['bush', 'w', 1, 1.6, 0.8]], boards: [], pictures: {},
  glows: [['w', 2.6, 1.5, 2, 1.4, 1.1, 0.7]],
};
const south = join(window1('c', 1.8, true), window1('w', 2.6, true), window1('s', 2.4), brackets('w', 5.2), brackets('n', 1.1), brackets('s', 4.7), ...[['c', 3.6], ['n', 1.1], ['w', 5.2], ['s', 4.7]].map(([f, l]) => foot(f, l)));
const old2 = {
  name: 'papandreou-dimitrakopoulou old2', at: AT, seed: 26551, levels: 1, gf: 5.4, fh: 3, back: 0, first: 9, paint: OCHRE, worn: 0.15,
  ring: [[32.2, 19.7, 2], [32.3, 22.4, 2], [34.4, 22.3, 0], [34.6, 29, 2], [30.7, 29.2, 2], [30.8, 30.6, 1], [26.9, 30.7, 2], [26.8, 28.7, 1], [22, 28.8, 1], [21.9, 23.7, 2], [23, 23.6, 1], [22.9, 20, 0]],
  frames: { s: { wall: 7 }, w: { wall: 8 }, n: { wall: 9 }, c: { wall: 10 }, e: { wall: 5 }, d: { wall: 6 } }, storeys: { 5: [[3.9, 'blind']], 6: [[2, 'blind']], 7: [[4.8, 'blind']], 8: [[5.1, 'blind']], 9: [[1.1, 'blind']], 10: [[3.6, 'blind']] },
  plain: ['s', 'w', 'n', 'c', 'e', 'd'].map((f) => [f, 0, null, -0.8, 5.4, 0, OCHRE]),
  panes: [...south.panes, ['c', 1.3, 2.4, 0.1, 1.05, 0.13, BIG, OFFICE, 1]], cloths: south.cloths, boxes: [...south.boxes, ['w', 4.4, 4.8, 5.4, 7.9, -3.4, -3, 0x8a4a38], ['w', 4.3, 4.9, 7.9, 8.05, -3.5, -2.9, 0x5a3a30]],
  sweeps: [...tiles([['n', 0], ['n'], ['w'], ['s']], 5.55, 2.6, 1.9), ...tiles([['c', 0], ['c', 3.3]], 5.1, 3.2, 1.8, 0.45), ...tiles([['e', 0], ['e']], 5.1, 1.8, 0.8, 0.45)],
  hedges: [['w', 0, 5.5, 5.4, 1.2]], street: [['mulberry', 'w', 6.4, 6, 1.5], ['bush', 'w', 2.4, 2, 1]], boards: [], pictures: {},
  glows: [['w', 2.6, 1.5, 2, 1.4, 1.1, 0.7]],
};

// ---- flats with awnings, and the low school behind a wall of climbers
const flats = {
  name: 'papandreou-dimitrakopoulou flats', at: AT, seed: 18694, levels: 6, gf: 3.6, fh: 3, back: 1, first: 1, paint: 0xcbc5b7, slab: [0.25, 0xc4beb1], flats: { rail: 'ornate', iron: 0x3c3a37, cloth: 0xcfc9ba }, worn: 0.35,
  ring: [[-30.1, -34.9, 2], [-19.7, -22.9, 1], [-13.1, -23.5, 1], [-12.2, -14.9, 2], [-27.5, -14.1, 2], [-39.8, -26.5, 1]], frames: { N: { wall: 1 }, E: { wall: 2 } }, storeys: { 1: [[6.63, 'blind']], 2: [[8.65, 'flats', { deep: 1.5 }]] },
  plain: [['N', 0, null, -0.8, 3.6, 0, 0xb9b3a6], ['E', 0, null, -0.8, 3.6, 0, 0xb9b3a6]],
  ...join(entrance('E', 3.5, 5.3, 2.6, { wood: 0x3a3b3c, glass: 0.05 }), { panes: [['E', 0.6, 3, 0.2, 2.7, 0.05, BIG, SMALL, 2], ['E', 5.8, 8.1, 0.2, 2.7, 0.05, BIG, SMALL, 2]] }),
  boards: [], pictures: {}, hedges: [['E', 0, 8, 2.1, 0.8]], glows: [['E', 7, 1, 2.4, 1.8, 1.5, 1.1]],
};
const school = {
  name: 'papandreou-dimitrakopoulou school', at: AT, seed: 7394, levels: 2, gf: 3.8, fh: 3.4, back: 0, first: 9, paint: 0xe2e3df,
  ring: [[23.6, -41.5, 2], [26.1, -12.7, 1], [13.7, -11.6, 1], [11.3, -40.5, 0]], frames: { E: { wall: 0 }, S: { wall: 1 }, W: { wall: 2 } }, storeys: { 0: [[28.91, 'blind']], 1: [[12.45, 'blind']], 2: [[29, 'blind']] },
  plain: ['E', 'S', 'W'].map((f) => [f, 0, null, -0.8, 3.8, 0, 0xd6d6cf]),
  panes: [['W', 1, 28, 4.6, 6.2, 0.05, BIG, OFFICE, 18, 1], ['S', 1, 11.4, 4.6, 6.2, 0.05, BIG, OFFICE, 7, 1], ['S', 7, 11.4, 1, 2.8, 0.05, BIG, OFFICE, 3], ['E', 1, 28, 4.6, 6.2, 0.05, BIG, OFFICE, 18, 1], ['E', 1, 28, 1, 2.8, 0.05, BIG, OFFICE, 18]],
  sweeps: [{ path: [['W', 0], ['W'], ['S'], ['E']], col: 0xa9c4b0, profile: [[0, 6.7], [0.7, 6.7], [0.7, 7.5], [-2.5, 8.1]] }],
  // climbers on the fence, with the orange trumpets of the photographs
  hedges: [['W', 0, 29, 0.7, 3.5], ['W', 0.3, 29, 1.15, 2.7], ['S', 0, 6, 0.8, 3]],
  boxes: up(26, (k) => { const f = k % 5 ? 'W' : 'S', u = f === 'W' ? 17 + ((k * 7.3) % 11.5) : 0.4 + ((k * 1.7) % 5), y = 1.2 + ((k * 1.37) % 2.1); return [[f, u, u + 0.16, y, y + 0.14, 1.5, 1.62, 0xd9572b]]; }),
  boards: [], pictures: {}, glows: [],
};

export const PORTRAITS = { '25_43': { 18692: candia, 18691: terra, 18690: cosmo, 26574: old1, 26551: old2, 18694: flats, 7394: school } };
