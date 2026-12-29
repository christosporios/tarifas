// Εγνατία at Αγαπηνού, with Παναγία Δεξιά across from the arch, measured on panoramas of 4 May 2026 (mapillary 1287907302879906, 809091812276296, 2221942821908233, 1956964238267373, 1985269398782475)
// and 11 August 2026 (1059739429749266, 1902991734440013, 2027098787933637, 2148260339084362, 1409971600986856). All were taken on working days. See src/world/portrait.js for what the numbers are.
import { BIG, CAFE, DOOR, OFFICE, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [977, 87], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ---- Παναγία Δεξιά. The cab stops at the outline, so it is that of the ground floor; the tower and the dome rise 19 m above it, which the tests allow this house by its name.
// The arms of the cross, the dome and the towers stand on it as boxes, with the stones painted on them
const STONE = 0xc3b8a4, BRICK = '#844638', TILE = 0x73433a, LEAD = 0x9d998c, MARBLE = 0xdcd9d0, GF = 7.6;
/** Stones in rows, s pixels high. */
const stones = (g, w, h, s = 11) => { const r = dice(41); ground(g, w, h, '#aea28d'); for (let y = 0, k = 0; y < h; y += s, k++) for (let x = -s * 2.4 * r(); x < w; ) { const l = s * (1.6 + 1.6 * r()); (g.fillStyle = ['#c9bea9', '#c0b5a0', '#cfc5b3', '#b9ae99'][Math.floor(4 * r())]), g.fillRect(x + 0.8, y + 0.8, l - 1.6, s - 1.6), (x += l); } };
/** An arch with its foot at y: r wide to each side of x and `high` up to where it begins to bend. */
const arch = (g, x, y, r, high, col) => { (g.fillStyle = col), g.beginPath(), g.arc(x, y - high, r, Math.PI, 0), g.lineTo(x + r, y), g.lineTo(x - r, y), g.fill(); };
/** A window of stone lattice under an arch of bricks. */
const pierced = (g, x, y, r, high) => {
  arch(g, x, y, r * 1.32, high, BRICK), arch(g, x, y, r, high, '#ded9cd'), g.save(), g.beginPath(), g.arc(x, y - high, r * 0.94, Math.PI, 0), g.lineTo(x + r * 0.94, y), g.lineTo(x - r * 0.94, y), g.clip(), (g.fillStyle = '#2b2a2a');
  const q = Math.max(4, r * 0.36); for (let a = x - r + q * 0.6; a < x + r; a += q) for (let b = y - q * 0.7; b > y - high - r; b -= q) g.beginPath(), g.arc(a, b, q * 0.34, 0, 7), g.fill();
  g.restore();
};
function porch(g, w, h) {
  stones(g, w, h, 10); const pitch = w * 0.1418, m = h / 7.6;
  for (let k = 0; k < 5; k++) { const x = w * 0.1455 + pitch * (k + 0.5), r = pitch * 0.42, y = h - 1.5 * m; arch(g, x, y, r * 1.12, 3.3 * m, '#a89a82'), arch(g, x, y, r, 3.3 * m, '#4a4238'), (g.fillStyle = '#46342a'), g.fillRect(x - r * 0.55, y - 2.6 * m, r * 1.1, 2.6 * m), arch(g, x, y - 2.8 * m, r * 0.6, 0.4 * m, '#8b8577'); }
  for (const x of [0.07, 0.93]) pierced(g, w * x, h - 2.6 * m, 0.62 * m, 2.6 * m); (g.fillStyle = '#d9d1c0'), g.fillRect(0, 0, w, 0.35 * m), (g.fillStyle = '#d6d2c8'), g.fillRect(0, h - 1.5 * m, w, 1.5 * m);
}
function gable(g, w, h) {
  stones(g, w, h, 9); const x = w / 2; arch(g, x, h, w * 0.47, h * 0.42, BRICK), arch(g, x, h, w * 0.43, h * 0.42, '#c6b89f'), g.save(), arch(g, x, h, w * 0.4, h * 0.42, 'rgba(110,95,75,.25)');
  for (const [d, r, q] of [[-0.19, 0.075, 0.3], [0.19, 0.075, 0.3], [0, 0.09, 0.42]]) pierced(g, x + w * d, h * 0.9, w * r, h * q); g.restore();
}
const base = (g, w, h) => { stones(g, w, h, 11); pierced(g, w / 2, h * 0.66, w * 0.21, h * 0.3), (g.fillStyle = '#d6d2c8'), g.fillRect(0, h * 0.74, w, h * 0.26), (g.fillStyle = '#b98f78'), g.fillRect(0, h * 0.02, w, h * 0.02); };
const wall = (g, w, h) => stones(g, w, h, 10);
const slit = (g, w, h) => { stones(g, w, h, 10); for (const x of [0.25, 0.5, 0.75]) pierced(g, w * x, h * 0.72, w * 0.075, h * 0.3); };
const lantern = (g, w, h) => { stones(g, w, h, 10), pierced(g, w / 2, h * 0.92, w * 0.26, h * 0.4); };
/** A square tower with a cap of lead: from u, 5.4 m on each side, its front o out. */
const cap = (u, o, y, r) => [['P', u, o, r, y, y + r * 0.35, STONE], ['P', u, o, r * 1.1, y + r * 0.35, y + r * 0.45, 0xb9ae99], ...[[1.02, 0.45, 0.62], [0.9, 0.62, 0.77], [0.7, 0.77, 0.89], [0.42, 0.89, 0.97], [0.15, 0.97, 1.03]].map(([q, a, z]) => ['P', u, o, r * q, y + r * a, y + r * z, LEAD])];
const pier = (a, z, o0, o1) => ['P', a, z, 14.2, 21, o0, o1, STONE];
const church = {
  name: 'egnatia-agapinou panagia', at: AT, seed: 12297, levels: 1, gf: GF, fh: GF, back: 0, first: 9, paint: STONE,
  ring: [[26.6, -35.5, 1], [26.6, -32, 1], [46.2, -32, 1], [46.2, -34.3, 1], [51.3, -34.4, 1], [51.3, -24.1, 1], [53.2, -21, 1], [51.3, -18.3, 1], [51.3, -6.9, 1], [46.2, -6.9, 1], [46.2, -10.3, 1], [27, -10.3, 1], [27.1, -6.4, 1], [21.4, -6.4, 1], [21.4, -11.5, 1], [17.1, -11.5, 1], [17.1, -30.4, 1], [21.2, -30.6, 1], [21.2, -35.5, 1]],
  // P the porch to the west, A the arcade to the south, TS and TW the great tower, NW and NN the small one, ES the turret in the east
  frames: { P: { wall: 15 }, A: { wall: 10 }, TS: { wall: 12 }, TW: { wall: 13 }, NW: { wall: 17 }, NN: { wall: 18 }, ES: { wall: 8 }, PS: { wall: 14 }, ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 9, 11, 16].map((k) => ['X' + k, { wall: k }])) },
  storeys: Object.fromEntries([3.5, 19.6, 2.3, 5.1, 10.3, 3.64, 3.3, 11.4, 5.1, 3.4, 19.2, 3.9, 5.7, 5.1, 4.3, 18.9, 4.1, 4.9, 5.4].map((l, k) => [k, [[l, 'blind']]])),
  plain: ['P', 'A', 'TS', 'TW', 'NW', 'NN', 'ES', 'PS', ...[0, 1, 2, 3, 4, 5, 6, 7, 9, 11, 16].map((k) => 'X' + k)].map((f) => [f, 0, null, -0.8, GF, 0, STONE]),
  sweeps: [
    { path: [['A', -6.1], ['A', 23.2]], col: TILE, profile: [[-4.6, 15], [-10.7, 18.8], [-16.8, 15]] }, { path: [['A', -6.2], ['A', 23.3]], col: STONE, profile: [[-5.2, 15], [-10.7, 18.4], [-16.2, 15]] },
    { path: [['P', -0.8], ['P', 17.6]], col: TILE, profile: [[-13.3, 15], [-19.4, 18.8], [-25.5, 15]] }, { path: [['P', -0.9], ['P', 17.7]], col: STONE, profile: [[-13.9, 15], [-19.4, 18.4], [-24.9, 15]] },
    // the lean roofs over the corners between the arms
    { path: [['A', -5.8], ['A', 23]], col: TILE, profile: [[-2.4, 10.9], [-5.2, 12.6]] }, { path: [['P', -0.8], ['P', 17.6]], col: TILE, profile: [[-3.9, 10.9], [-6, 12.2]] },
  ],
  rounds: [
    ['A', 9.5, -10.7, 4.3, 16.5, 21, 0xb79c84], ['A', 9.5, -10.7, 4.6, 21, 21.35, 0xc9bda6], ...[[4.4, 21.35, 21.9], [4.05, 21.9, 22.5], [3.5, 22.5, 23.05], [2.7, 23.05, 23.5], [1.7, 23.5, 23.8], [0.7, 23.8, 24]].map(([r, a, z]) => ['A', 9.5, -10.7, r, a, z, LEAD]),
    ...cap(21.15, -7.15, 23.7, 2.75), ...cap(-2.5, -6.8, 15.8, 2.4), ...cap(21.1, -31.65, 13.6, 2.3), ...cap(-1.5, -31.65, 13.6, 2.3),
    ...up(6, (k) => [['P', 2.75 + 2.68 * k, 0.28, 0.24, 1.5, 4.6, 0xe4e1d8], ['A', 2.8 + 2.72 * k, 0.28, 0.24, 1.5, 4.6, 0xe4e1d8]]),
    // the columns in the openings of the belfry
    ...[20.3, 22].flatMap((u) => [['P', u, -4.6, 0.2, 14.8, 18.9, 0xe4e1d8], ['P', u, -9.7, 0.2, 14.8, 18.9, 0xe4e1d8]]), ...[-8, -6.3].flatMap((o) => [['P', 23.7, o, 0.2, 14.8, 18.9, 0xe4e1d8], ['P', 18.6, o, 0.2, 14.8, 18.9, 0xe4e1d8]]),
  ],
  boxes: [
    // steps, along the porch and before the arcade
    ...up(6, (k) => [['P', 2.2, 16.7, -0.3, 1.5 - 0.25 * k, 0, 0.6 + 0.42 * k, MARBLE], ['A', 0.6, 18.6, -0.3, 1.5 - 0.25 * k, 0, 0.5 + 0.35 * k, MARBLE]]),
    ...up(6, (k) => [['P', 2.45 + 2.68 * k, 3.05 + 2.68 * k, 4.6, 4.95, 0, 0.58, 0xeae6dc], ['A', 2.5 + 2.72 * k, 3.1 + 2.72 * k, 4.6, 4.95, 0, 0.58, 0xeae6dc]]), ['P', -0.15, 19.05, GF - 0.1, GF + 0.35, -0.3, 0.2, 0xd9d1c0], ['A', 0, 19.2, GF - 0.1, GF + 0.35, -0.3, 0.2, 0xd9d1c0],
    ['P', -0.6, 17.8, GF, 10.9, -33, -4.1, STONE], ['P', 3.9, 14.9, 10.9, 15, -33.2, -4, STONE], ['P', -0.7, 17.4, 10.9, 15, -24.9, -13.9, STONE], ['P', 5, 13.8, 15, 17, -23.8, -15, STONE],
    // the great tower: its shaft, the belfry of four piers, and the top
    ['P', 18.3, 24, GF, 14.2, -10, -4.3, STONE], ['P', 18.1, 24.2, 14.05, 14.35, -10.2, -4.1, 0xb98f78], pier(18.3, 19.6, -5.6, -4.3), pier(22.7, 24, -5.6, -4.3), pier(18.3, 19.6, -10, -8.7), pier(22.7, 24, -10, -8.7), ['P', 18.3, 24, 20.6, 23.6, -10, -4.3, STONE], ['P', 18, 24.3, 23.5, 23.8, -10.3, -4, 0xd9d1c0], ['P', 19.6, 22.7, 14.2, 14.9, -9.8, -4.5, STONE],
    ['P', 20.7, 21.6, 16.7, 17.8, -7.6, -6.7, 0x5c4a33], ['P', 21.1, 21.2, 17.8, 20.6, -7.2, -7.1, 0x3a3835],
    ['P', -5.1, 0.1, GF, 15.7, -9.5, -4.1, STONE], ['P', -5.3, 0.3, 15.6, 15.85, -9.7, -3.9, 0xd9d1c0], ['P', 18.7, 23.5, GF, 13.5, -34.2, -29.2, STONE], ['P', 18.5, 23.7, 13.4, 13.65, -34.4, -29, 0xd9d1c0], ['P', -4, 1, GF, 13.5, -34.2, -29.2, STONE], ['P', -4.2, 1.2, 13.4, 13.65, -34.4, -29, 0xd9d1c0],
    // the cross on the dome
    ['A', 9.45, 9.55, 24, 25.6, -10.75, -10.65, 0x4a4238], ['A', 9.05, 9.95, 25, 25.1, -10.75, -10.65, 0x4a4238],
    // the little shrine at the foot of the tower
    ['TW', 1.2, 2.8, -0.2, 1.9, 0.5, 1.9, 0xc9b79a], ['TW', 1.55, 2.45, 0.7, 1.6, 1.9, 1.93, 0x3a2f26],
  ],
  cloths: [['TW', 1, 3, 2.7, 1, 0.65, 0xa5563c, 1.2], ['TW', 1, 3, 2.7, 0.01, 0.65, 0xa5563c, 0.4]],
  boards: [
    ['P', 0, 18.9, 0, GF - 0.1, 0.03, 'porch'], ['A', 0, 19.2, 0, GF - 0.1, 0.03, 'porch'], ['TS', 0, 5.7, 0, GF, 0.03, 'base'], ['TW', 0, 5.1, 0, GF, 0.03, 'base'], ['ES', 0, 5.1, 0, GF, 0.03, 'base'], ['NW', 0, 4.9, 0, GF, 0.03, 'base'], ['NN', 0, 5.4, 0, GF, 0.03, 'base'], ['PS', 0, 4.3, 0, GF, 0.03, 'wall'], ['X9', 0, 3.4, 0, GF, 0.03, 'wall'], ['X11', 0, 3.9, 0, GF, 0.03, 'wall'], ['X16', 0, 4.1, 0, GF, 0.03, 'wall'], ['X0', 0, 3.5, 0, GF, 0.03, 'wall'],
    ['P', 4.4, 14.4, 8.4, 15, -3.95, 'gable'], ['A', 4.5, 14.5, 8.4, 15, -2.65, 'gable'], ['P', -0.5, 3.8, GF + 0.4, 10.8, -4.05, 'slit'], ['P', 15, 17.7, GF + 0.4, 10.8, -4.05, 'wall'], ['A', -5.4, 3.9, GF + 0.4, 10.8, -2.25, 'slit'], ['A', 15.1, 22.9, GF + 0.4, 10.8, -2.25, 'slit'],
    ['P', 18.3, 24, GF, 14, -4.25, 'wall'], ['TS', 0, 5.7, GF, 14, 0.05, 'wall'], ['P', 18.3, 24, 20.7, 23.5, -4.25, 'wall'], ['TS', 0, 5.7, 20.7, 23.5, 0.05, 'wall'], ['P', -5.1, 0.1, GF, 15.6, -4.05, 'lantern'], ['ES', 0, 5.1, GF, 13.4, 0.05, 'lantern'], ['NN', 0, 5.4, GF, 15.6, 0.05, 'lantern'],
    ['A', 7.6, 11.4, 17.6, 20.9, -6.35, 'slit'], ['P', 7.5, 11.3, 17.6, 20.9, -15.05, 'slit'],
  ],
  pictures: { porch: [640, 254, porch], gable: [320, 211, gable], base: [160, 226, base], wall: [150, 160, wall], slit: [170, 110, slit], lantern: [130, 160, lantern] },
  street: [['clear', 'P', 9, 4, 6, 'tree']],
  glows: [['P', 9.4, 2, 5, 2.4, 1.9, 1.2], ['A', 9.6, 2, 5, 2.4, 1.9, 1.2]],
};

// ---- the flats over the National Bank
const TEAL = 0x1b8fa6, RAW = 0xbfb3a2;
const pane = (blind) => (g, w, h) => { ground(g, w, h, '#39474b'); const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#5c7177'), f.addColorStop(1, '#2d393c'), (g.fillStyle = f), g.fillRect(4, 4, w - 8, h - 8); if (blind) (g.fillStyle = '#8fbf5a'), g.fillRect(w * 0.08, h * 0.1, w * 0.84, h * 0.8), (g.fillStyle = '#f1efe9'), g.beginPath(), g.ellipse(w * 0.62, h * 0.48, w * 0.24, h * 0.22, 0, 0, 7), g.fill(), (g.fillStyle = '#5d4436'), g.beginPath(), g.ellipse(w * 0.6, h * 0.46, w * 0.11, h * 0.1, 0.5, 0, 7), g.fill(), (g.fillStyle = '#ffffff'), g.fillRect(w * 0.14, h * 0.76, w * 0.5, 6); };
const national = (g, w, h) => { ground(g, w, h, '#1b8fa6'), says(g, 'ΕΘΝΙΚΗ', w * 0.42, h * 0.3, w * 0.5, 'plain', h * 0.38, '#f3f7f7'), says(g, 'ΤΡΑΠΕΖΑ', w * 0.62, h * 0.7, w * 0.6, 'plain', h * 0.38, '#f3f7f7'), (g.fillStyle = '#7fd3df'), g.beginPath(), g.ellipse(w * 0.2, h * 0.7, h * 0.24, h * 0.17, 0, 0, 7), g.fill(); };
const relief = (g, w, h) => { ground(g, w, h, '#1b8fa6'), (g.strokeStyle = '#15788c'), (g.lineWidth = 3); for (let x = 10; x < w; x += 34) for (const y of [0.25, 0.6]) g.beginPath(), g.moveTo(x, h * (y + 0.2)), g.lineTo(x, h * y), g.lineTo(x + 16, h * y), g.arc(x + 16, h * (y + 0.1), h * 0.1, -1.5, 1.5), g.stroke(); };
const louvre = (g, w, h) => { ground(g, w, h, '#9b9b96'), (g.fillStyle = '#83837e'); for (let y = 3; y < h; y += 6) g.fillRect(0, y, w, 2); };
const bank = {
  name: 'egnatia-agapinou bank', at: AT, seed: 25903, levels: 8, gf: 6.1, fh: 2.85, back: 0, first: 1, paint: RAW, worn: 0.3, slab: [0.35, 0x8f8c78], flats: { rail: 'glass', iron: 0x8f9c9d, cloth: false },
  ring: [[16.3, 46.9, 2], [-1.1, 34.5, 0], [8, 20.8, 1], [36.3, 40.6, 1], [33.5, 46.2, 1], [28.8, 51.6, 0], [20.6, 43.2, 0]], frames: { N: { wall: 2 }, E: { wall: 3 }, F: { wall: 4 } },
  storeys: { 2: [[11, 'flats', { deep: 1.9 }], [22.2, 'flats', { deep: 1.9 }], [28.4, 'blind'], [34.54, 'flats', { deep: 1.2 }]], 3: [[6.26, 'flats', { deep: 1.9 }]], 4: [[7.16, 'blind']] },
  plain: [['N', 0, null, -0.8, 6.1, 0, 0x8f9190], ['E', 0, null, -0.8, 6.1, 0, 0x8f9190], ['F', 0, null, -0.8, 6.1, 0, 0x8f9190]],
  panes: [
    ...up(7, (k) => [23.2, 25.6].flatMap((u) => [['N', u, u + 1.7, 7 + 2.85 * k, 8.4 + 2.85 * k, 0.05, WINDOW, 0, 1, k + 1]])), ['N', 0.9, 4, 0, 3.1, 0.05, BIG, OFFICE, 2], ...up(5, (n) => [['N', 10.7 + 3.1 * n, 13.5 + 3.1 * n, 0.1, 3.1, 0.05, BIG, OFFICE, 2]]), ['N', 31.2, 33.4, 0, 2.7, 0.05, DOOR], ['E', 0.7, 5.6, 0.1, 3.1, 0.05, BIG, OFFICE, 3],
  ],
  boxes: [['N', 0, 28.6, 3.2, 4, 0, 0.28, TEAL], ['E', 0, 6.55, 3.2, 4, 0, 0.28, TEAL], ['N', -0.6, 34.5, 5.5, 6.35, 0, 1.5, 0xc3bcae], ['E', -0.8, 7, 5.5, 6.35, 0, 1.5, 0xc3bcae], ...up(10, (n) => [['N', 0.1 + 3.1 * n, 0.45 + 3.1 * n, -0.6, 5.5, 0, 0.16, 0xa8a9a6]]), ['N', 28.7, 34.5, 3.1, 5.5, 0, 0.1, 0x35363a], ['N', 28.7, 31, -0.6, 3.1, 0, 0.14, 0x4b4a48], ['N', 33.6, 34.5, -0.6, 3.1, 0, 0.14, 0x4b4a48], ...up(6, (k) => [['N', 22.2, 28.4, 6.35 + 2.85 * (k + 1) - 0.3, 6.35 + 2.85 * (k + 1), 0, 0.12, 0xcdc4b4]])],
  boards: [...up(9, (n) => [['N', 0.5 + 3.1 * n, 3.15 + 3.1 * n, 4.05, 5.45, 0.05, 'louvre']]), ['N', 4.6, 7.3, 0.1, 3.1, 0.06, 'poster', 0.12], ['N', 7.7, 10.4, 0.1, 3.1, 0.06, 'dark'], ...[0.1, 9.2, 20.6].map((u) => ['N', u, u + 2.7, 3.22, 3.98, 0.3, 'national', 0.6]), ...[3.4, 12.6, 16.6, 24].map((u) => ['N', u, u + 4, 3.22, 3.98, 0.3, 'relief', 0.25]), ['E', 0.5, 3.2, 3.22, 3.98, 0.3, 'national', 0.6]],
  pictures: { louvre: [130, 70, louvre], poster: [170, 190, pane(true)], dark: [90, 100, pane(false)], national: [240, 68, national], relief: [280, 56, relief] },
  glows: [['N', 6, 1.4, 3, 1.8, 2.1, 2.1], ['N', 13, 1.4, 3, 1.8, 2.1, 2.1], ['N', 20, 1.4, 3, 1.8, 2.1, 2.1]],
};

// ---- the pale flats at the corner of Αγαπηνού
const christos = {
  name: 'egnatia-agapinou christos', at: AT, seed: 11028, levels: 8, gf: 4.2, fh: 3.05, back: 0, first: 1, paint: 0xddd9ce, worn: 0.35, slab: [0.3, 0x8f9cab], flats: { rail: 'bars', iron: 0xd5d9da, cloth: false },
  ring: [[-1.1, 34.5, 0], [-12.9, 26.4, 1], [-3.9, 12.8, 1], [8, 20.8, 0]], frames: { N: { wall: 2 }, W: { wall: 1 } }, storeys: { 2: [[0.9, 'blind'], [7.6, 'flats', { deep: 1.4 }], [14.34, 'flats', { deep: 1.4 }]], 1: [[8, 'flats', { deep: 1.4 }], [16.31, 'flats', { deep: 1.4 }]] },
  plain: [['N', 0, null, -0.8, 4.2, 0, 0xd6cbb2], ['W', 0, null, -0.8, 4.2, 0, 0xa7a796]],
  panes: [['N', 0.8, 7, 0.1, 2.75, 0.05, BIG, CAFE, 4], ['N', 8.1, 9.7, 0, 2.6, 0.05, DOOR], ['N', 10.7, 13.9, 1, 2.8, 0.05, BIG, CAFE, 2], ['W', 0.5, 3.4, 1, 2.8, 0.05, BIG, CAFE, 2], ['W', 5.6, 8.4, 0.2, 2.8, 0.05, BIG, SMALL, 2], ['W', 9.4, 10.7, 0, 2.6, 0.05, DOOR]],
  boxes: [['N', 7.2, 8, -0.6, 3.1, 0, 0.12, 0x4a4b49], ['N', 9.8, 10.3, -0.6, 3.1, 0, 0.12, 0x4a4b49], ['N', 7.2, 10.3, 2.65, 3.1, 0, 0.12, 0x4a4b49], ['N', 0, 14.8, 3.9, 4.15, 0, 1.2, 0x9aa4ae], ['W', -0.5, 16, 3.9, 4.15, 0, 1.2, 0x9aa4ae], ['N', 10.6, 14, 0.05, 0.95, 0, 0.12, 0xeceae4], ['W', 0.4, 3.5, 0.05, 0.95, 0, 0.12, 0xeceae4], ['N', 0, 0.6, -0.6, 3.9, 0, 0.1, 0xc9bea6]],
  cloths: [['N', 10.4, 14.3, 3.75, 1.3, 0.6, 0x34363c, 0.12]], sun: true,
  boards: [['N', 2.2, 5.6, 2.8, 3.75, 0.14, 'name', 0.8], ['N', 10.5, 14.2, 2.85, 3.75, 0.05, 'dots', 0.12], ['W', 0.15, 4.6, 2.85, 3.75, 0.05, 'dots', 0.25], ['N', 3.8, 7.4, 6.4, 7.3, 1.5, 'union'], ['W', 11.6, 15.6, 0, 3, 0.05, 'roll']],
  pictures: {
    name: [340, 95, (g, w, h) => { ground(g, w, h, '#d6cbb2'), (g.fillStyle = '#b3272d'), g.fillRect(w * 0.34, h * 0.06, w * 0.42, h * 0.2); (g.lineJoin = 'round'), (g.lineWidth = 12), (g.strokeStyle = '#a81f26'), says(g, 'ΧΡΗΣΤΟΣ', w * 0.5 + 4, h * 0.66 + 4, w * 0.92, 'plain', 62, '#6d1418'), g.strokeText('ΧΡΗΣΤΟΣ', w * 0.5, h * 0.66, w * 0.92), says(g, 'ΧΡΗΣΤΟΣ', w * 0.5, h * 0.66, w * 0.92, 'plain', 62, '#f6f2ea'); }],
    // the green writing could not be read for certain
    dots: [330, 80, (g, w, h) => { ground(g, w, h, '#e4e4dd'), (g.fillStyle = '#a9aca4'); for (let x = 6; x < w; x += 12) for (let y = 6; y < h; y += 12) if ((x * 7 + y * 3) % 5 > 1) g.beginPath(), g.arc(x, y, 2.6, 0, 7), g.fill(); (g.strokeStyle = '#4fb52c'), (g.lineWidth = 7), (g.lineCap = 'round'), g.beginPath(), g.moveTo(w * 0.3, h * 0.7); for (let k = 0; k < 6; k++) g.quadraticCurveTo(w * (0.34 + 0.07 * k), h * (k % 2 ? 0.95 : 0.1), w * (0.37 + 0.07 * k), h * (k % 2 ? 0.45 : 0.65)); g.stroke(); }],
    union: plate(290, 72, '#e9e8e2', [['ΣΥΛΛΟΓΟΣ ΣΥΝΤΑΞΙΟΥΧΩΝ', 0.3, 'plain', 19, '#474b50'], ['ΠΟΛΙΤΙΚΩΝ ΔΗΜΟΣΙΩΝ ΥΠΑΛΛΗΛΩΝ', 0.68, 'plain', 16, '#474b50']]), roll: [130, 100, louvre],
  },
  glows: [['N', 3.9, 1.3, 3.2, 2.5, 2, 1.3], ['N', 12.3, 1.3, 3, 2.4, 2.1, 1.4], ['W', 2, 1.3, 3, 2.4, 2.1, 1.4]],
};

// ---- beyond the church: the cream flats with narrow balconies, and the pink ones on its square
const BUTTER = 0xe3d09c, LB = [[0.6, 4.4], [8.2, 12.4], [15.6, 19.9]];
const cream = {
  name: 'egnatia-agapinou cream', at: AT, seed: 21025, levels: 7, gf: 4.4, fh: 3.05, back: 1, first: 9, paint: BUTTER, worn: 0.25,
  ring: [[39.4, 4.7, 1], [49.6, 6.1, 1], [53.2, 6.4, 1], [57.2, 1.1, 0], [63.3, 5.9, 0], [52.7, 22.2, 1], [35.4, 10.6, 1]], frames: { S: { wall: 5 }, W: { wall: 6 }, N: { wall: 0 } }, storeys: { 5: [[20.83, 'blind']], 6: [[7.13, 'flats', { rail: 'bars', iron: 0x35363a, cloth: false }]], 0: [[10.3, 'flats', { rail: 'bars', iron: 0x35363a, cloth: false }]] },
  plain: [['S', 0, null, -0.8, 4.4, 0, 0xcfc3a4], ['W', 0, null, -0.8, 4.4, 0, 0x55524d], ['N', 0, null, -0.8, 4.4, 0, 0xb5aa92]],
  panes: [...up(6, (k) => { const y = 4.45 + 3.05 * k; return [...LB.flatMap(([a, z]) => [['S', a + 0.3, a + 1.6, y, y + 2.2, 0.04, WINDOW, 0, 1, k + 1], ['S', z - 1.6, z - 0.3, y, y + 2.2, 0.04, WINDOW, 0, 1, k + 1]]), ['S', 5.6, 6.8, y + 0.8, y + 2.2, 0.04, WINDOW, 0, 1, k + 1], ['S', 13.2, 14.4, y + 0.8, y + 2.2, 0.04, WINDOW, 0, 1, k + 1]]; }), ['S', 0.4, 4.8, 0.1, 2.9, 0.05, BIG, CAFE, 3], ['S', 5.4, 9.4, 0.1, 2.9, 0.05, BIG, SMALL, 3], ['S', 10.2, 13.4, 0.1, 2.9, 0.05, BIG, SMALL, 2], ['S', 14.2, 15.5, 0, 2.7, 0.05, DOOR], ['S', 16.6, 19.8, 0.1, 2.7, 0.05, BIG, SMALL, 2], ['W', 0.6, 6.4, 0.1, 2.9, 0.05, BIG, CAFE, 4]],
  boxes: [...up(5, (k) => LB.map(([a, z]) => ['S', a, z, 4.25 + 3.05 * k, 4.45 + 3.05 * k, 0, 1.3, 0xe9c777])), ['S', -0.4, 20.9, 3.95, 4.25, 0, 1.7, 0xe6cf8e], ['W', 0, 7.4, 3.95, 4.25, 0, 1.6, 0xe6cf8e], ['S', 0, 16, 3, 3.9, 0, 0.35, 0x4c4a47], ['W', 0, 7.1, 3, 3.9, 0, 0.35, 0x33322f], ['S', 16.2, 16.55, -0.6, 3.9, 0, 0.16, 0x77716a], ['S', 19.9, 20.4, -0.6, 3.9, 0, 0.16, 0x77716a]],
  rails: up(5, (k) => LB.map(([a, z]) => ['S', a, z, 4.45 + 3.05 * k, 0.95, 1.26, 'bars', 0x35363a])),
  boards: [['S', 16.5, 19.95, 2.8, 3.9, 0.12, 'aroma', 0.4], ['S', 15.7, 19.8, 7.55, 8.45, 1.33, 'parallaxi', 0], ['S', 5.6, 9.2, 3.05, 3.85, 0.37, 'sea', 0.3]],
  pictures: { aroma: [360, 115, (g, w, h) => { ground(g, w, h, '#d8d4c9'), says(g, 'άρωμα', w * 0.36, h * 0.3, w * 0.6, 'didot', 48, '#8a3f94'), says(g, 'ΟΝΕΙΡΟΥ', w * 0.6, h * 0.72, w * 0.64, 'didot', 42, '#4e4a46'); }], parallaxi: plate(400, 88, '#eeeeea', [['ΠΑΡΑΛΛΑΞΗ', 0.54, 'thin', 54, '#5b5e62']]), sea: plate(180, 40, '#4c7d7c', [['▬▬ ▬ ▬▬', 0.5, 'plain', 18, '#dfe9e6']]) },
  glows: [['S', 2.6, 1.4, 3, 2.4, 2, 1.3], ['S', 8, 1.4, 3, 2.2, 2, 1.5], ['S', 18.2, 1.4, 3, 2.3, 2.1, 1.9], ['W', 3.5, 1.4, 3, 2.4, 2, 1.3]],
};
const ROSE = 0xdccbbb;
const pink = {
  name: 'egnatia-agapinou pink', at: AT, seed: 14110, levels: 8, gf: 4.4, fh: 3.05, back: 0, first: 1, paint: ROSE, slab: [0.2, 0xe7dccf], flats: { rail: 'wall', iron: 0xe3d6c8, cloth: false }, style: 0,
  ring: [[7.7, -32.7, 1], [0.1, -37.8, 0], [13.8, -58.5, 2], [25.4, -50.7, 1], [21.2, -44, 2], [13.4, -40.6, 1]], frames: { S: { wall: 0 }, E: { wall: 5 }, F: { wall: 4 } }, storeys: { 0: [[2.2, 'blind'], [6.4, 'flats'], [9.15, 'blind']], 5: [[3, 'blind'], [6.6, 'flats'], [9.74, 'blind']], 4: [[8.51, 'flats']] },
  plain: [['S', 0, null, -0.8, 4.4, 0, 0x4a4540], ['E', 0, null, -0.8, 4.4, 0, 0x4a4540], ['F', 0, null, -0.8, 4.4, 0, 0x4a4540]],
  panes: [['S', 0.5, 8.7, 0.1, 3, 0.05, BIG, CAFE, 5], ['E', 0.5, 9.2, 0.1, 3, 0.05, BIG, CAFE, 5], ['F', 0.5, 8, 0.1, 3, 0.05, BIG, CAFE, 4], ...up(7, (k) => [['S', 0.5, 1.6, 5.3 + 3.05 * k, 6.7 + 3.05 * k, 0.04, WINDOW, 0, 1, k + 1], ['S', 7.2, 8.4, 5.3 + 3.05 * k, 6.7 + 3.05 * k, 0.04, WINDOW, 0, 1, k + 1], ['E', 1, 2.2, 5.3 + 3.05 * k, 6.7 + 3.05 * k, 0.04, WINDOW, 0, 1, k + 1], ['E', 7.4, 8.6, 5.3 + 3.05 * k, 6.7 + 3.05 * k, 0.04, WINDOW, 0, 1, k + 1]])],
  boxes: [['S', -0.3, 9.4, 3.4, 4.3, 0, 2, 0x3a3632], ['E', -0.3, 10, 3.4, 4.3, 0, 2, 0x3a3632], ...[[4, 5.2]].flatMap(([u, o]) => [['S', u - 1.9, u + 1.9, 2.6, 2.75, o - 1.9, o + 1.9, 0xe2b32c], ['S', u - 1.2, u + 1.2, 2.75, 2.95, o - 1.2, o + 1.2, 0xe2b32c], ['S', u - 0.5, u + 0.5, 2.95, 3.15, o - 0.5, o + 0.5, 0xe2b32c], ['S', u - 0.05, u + 0.05, 0, 2.6, o - 0.05, o + 0.05, 0xd8d6d0]])],
  boards: [], pictures: {}, glows: [['S', 4.5, 1.6, 3.4, 2.5, 2, 1.3], ['E', 5, 1.6, 3.4, 2.5, 2, 1.3]],
};

export const PORTRAITS = { '25_27': { 12297: church, 21025: cream }, '24_27': { 25903: bank, 11028: christos, 14110: pink } };
