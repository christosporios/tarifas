// Εγνατία at Αγίας Σοφίας, measured on panoramas of Tuesday 11 August 2026 (mapillary 1076413738112439, 1054019124051165, 1037100082467152, 1710997803535080, 3534010146766792, 1027520543502211).
import { BAKERY, BIG, CAFE, CLOTHES, DOOR, OFFICE, PHARMACY, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [529, -212], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();

const lobby = entrance('A', 9.4, 11.3, 3.8, { wood: 0x5a3822, light: 1.1, jamb: 0xb39c78 }), stairs = entrance('A', 10.35, 12.75, 5.2, { wood: 0x5f3d26, light: 2.4, jamb: 0xcbbfa6 }), arch = entrance('S', 5.1, 7.1, 4.1, { wood: 0x3b4046, glass: 0.3, light: 1.2, jamb: null, bars: true });

// ---- McDonald's under white balconies
const WHITE = 0xf2f1ee, RUST = 0xc8683a, F1 = 3.35, G1 = 7;
const arches = [110, 90, (g, w, h) => { ground(g, w, h, '#f2f1ee'), (g.strokeStyle = '#f2b61c'), (g.lineWidth = 13), (g.lineCap = 'butt'); for (const x of [0.31, 0.69]) g.beginPath(), g.ellipse(w * x, h * 0.95, w * 0.19, h * 0.82, 0, Math.PI, 0), g.stroke(); }];
const mac = {
  name: 'egnatia-agias-sofias mac', at: AT, seed: 6862, levels: 8, gf: G1, fh: F1, back: 0, first: 9, paint: 0xb8b2a6,
  ring: [[5.8, 25.6, 2], [3.1, 29.6, 0], [-3.4, 25.2, 1], [3.4, 15.3, 1], [16.7, 24.4, 0], [12.7, 30.2, 2]], frames: { A: { wall: 2 }, E: { wall: 3 } }, storeys: { 2: [[12.01, 'blind']], 3: [[16.12, 'blind']] },
  plain: [['E', 0, null, -0.8, G1, 0, 0x3a3936], ['A', 0, 8.1, -0.8, G1, 0, 0x3a3936], ['A', 8.1, null, -0.8, G1, 0, 0xa8997f]],
  panes: [
    ...lobby.panes, ['E', 0.5, 3.4, 0.1, 4, 0.05, BIG, CAFE, 2], ['E', 3.7, 13.9, 0.1, 4, 0.05, BIG, CAFE, 6], ['E', 0.3, 14.7, 5.2, 6.9, 0.05, BIG, CAFE, 11, 1],
    ['A', 0.5, 8.05, 0.1, 4, 0.05, BIG, CAFE, 5], ['A', 0.3, 7.9, 5.2, 6.9, 0.05, BIG, CAFE, 6, 1], ['A', 8.5, 11, 5.2, 6.6, 0.05, BIG, OFFICE, 2, 1],
    ...up(7, (k) => [['E', 0.4, 6.1, G1 + F1 * k + 0.1, G1 + F1 * k + 2.6, 0.05, BIG, OFFICE, 4, k + 2], ['E', 6.9, 13.4, G1 + F1 * k + 0.1, G1 + F1 * k + 2.6, 0.05, BIG, OFFICE, 5, k + 2], ['A', 0.6, 5.5, G1 + F1 * k + 0.1, G1 + F1 * k + 2.6, 0.05, BIG, OFFICE, 4, k + 2], ['A', 6.1, 9.2, G1 + F1 * k + 0.1, G1 + F1 * k + 2.6, 0.05, BIG, OFFICE, 2, k + 2], ['A', 10, 11.4, G1 + F1 * k + 0.7, G1 + F1 * k + 2.3, 0.05, BIG, OFFICE, 1, k + 2]]),
  ],
  boxes: [
    ...lobby.boxes, ['E', 0, 16.13, 4.05, 5.15, 0, 1.2, WHITE], ['A', -1.2, 11.1, 4.05, 5.15, 0, 1.2, WHITE],
    ['E', 14.1, 16.13, -0.8, 4.05, 0, 0.3, RUST], ['A', -0.3, 0.45, -0.8, 4.05, 0, 0.3, RUST], ['E', 14.8, 16.13, 5.15, G1, 0, 0.3, RUST], ['A', -0.3, 0.3, 5.15, G1, 0, 0.3, RUST], ['E', 3.4, 3.7, -0.8, 4.05, 0, 0.25, 0xd8d6d0],
    ['A', 8.05, 8.4, -0.8, 4.05, 0, 0.35, 0xb39c78], ['A', 11.3, 11.98, -0.8, 4.05, 0, 0.3, 0xc9bda4],
    // the balconies: a white edge that comes up to the knee, the rail above it dark, a slanting wall between two of them
    ...up(7, (k) => [['E', 0.1, 6.35, G1 - 0.15 + F1 * k, G1 + 0.6 + F1 * k, 0, 1.5, WHITE], ['E', 6.65, 13.7, G1 - 0.15 + F1 * k, G1 + 0.6 + F1 * k, 0, 1.5, WHITE], ['A', -0.3, 5.65, G1 - 0.15 + F1 * k, G1 + 0.6 + F1 * k, 0, 1.5, WHITE], ['A', 5.95, 9.6, G1 - 0.15 + F1 * k, G1 + 0.6 + F1 * k, 0, 1.5, WHITE], ['E', 6.4, 6.6, G1 + F1 * k, G1 + F1 * (k + 1), 0, 0.9, 0xd9d6cf], ['A', 5.7, 5.9, G1 + F1 * k, G1 + F1 * (k + 1), 0, 0.9, 0xd9d6cf]]),
    ['E', 0, 16.13, G1 + 7 * F1, G1 + 7 * F1 + 0.5, 0, 1.5, WHITE], ['A', -1.5, 9.6, G1 + 7 * F1, G1 + 7 * F1 + 0.5, 0, 1.5, WHITE],
  ],
  rails: [['E', 0.1, 16.13, 5.15, 0.75, 1.15, 'bars', 0x33363a], ['A', -1.15, 11, 5.15, 0.75, 1.15, 'bars', 0x33363a], ...up(7, (k) => [['E', 0.1, 6.35, G1 + 0.6 + F1 * k, 0.55, 1.42, 'bars', 0x2b2c2e], ['E', 6.65, 13.7, G1 + 0.6 + F1 * k, 0.55, 1.42, 'bars', 0x2b2c2e], ['A', -0.3, 5.65, G1 + 0.6 + F1 * k, 0.55, 1.42, 'bars', 0x2b2c2e], ['A', 5.95, 9.6, G1 + 0.6 + F1 * k, 0.55, 1.42, 'bars', 0x2b2c2e]])],
  boards: [['E', 9.1, 10.1, 4.2, 5, 1.23, 'm', 0.35], ['A', 0.4, 1.4, 4.2, 5, 1.23, 'm', 0.35], ['A', 8.6, 9, 1.3, 2, 0.06, 'bells']],
  pictures: {
    m: arches, bells: [40, 70, (g, w, h) => { ground(g, w, h, '#3a3734'), (g.fillStyle = '#c9c6be'); for (let k = 0; k < 6; k++) g.fillRect(8, 6 + k * 10, 24, 5); }],
  },
  street: [['clear', 'E', 3.3, 1.7, 2, 'tree'], ['orange', 'A', 9.5, 6.2, 0.9]],
  glows: [['E', 8, 1.8, 5, 2.4, 2.1, 1.6], ['E', 2, 1.4, 3, 2.2, 1.9, 1.5], ['A', 4, 1.6, 4, 2.4, 2.1, 1.6]],
};
// ---- the bank under bare concrete
const RAW = 0xc6bfb1, F2 = 3.35, G2 = 6.2;
const bank = {
  name: 'egnatia-agias-sofias bank', at: AT, seed: 3101, levels: 8, gf: G2, fh: F2, back: 0, first: 9, paint: 0x6d675d, worn: 0.3,
  ring: [[6.1, 31.7, 2], [0.3, 40.1, 2], [5.1, 43.3, 2], [-0.2, 50.9, 0], [-14.5, 40.6, 1], [-3.4, 25.2, 0]], frames: { A: { wall: 4 } }, storeys: { 4: [[18.98, 'blind']] },
  plain: [['A', 0, null, -0.8, G2, 0, 0xc4b89f]],
  panes: [...stairs.panes, ['A', 1.45, 2.7, 0.3, 2.7, 0.05, BIG, OFFICE, 1], ['A', 3.75, 6.45, 0.3, 2.7, 0.05, BIG, OFFICE, 2], ['A', 6.7, 9.4, 0.3, 2.7, 0.05, BIG, OFFICE, 2], ['A', 3.7, 9.4, 3.45, 5.3, 0.05, BIG, OFFICE, 2, 1], ['A', 13.7, 16, 0.1, 3.3, 0.05, BIG, CLOTHES, 1], ['A', 16.3, 18.8, 0.1, 3.3, 0.05, BIG, CLOTHES, 1], ...up(7, (k) => [['A', 0.6, 18.4, G2 + F2 * k + 0.1, G2 + F2 * k + 2.5, 0.05, BIG, OFFICE, 10, k + 2]])],
  boxes: [
    ...stairs.boxes, ['A', 0, 18.98, 5.6, 6.7, 0, 1.9, 0xd8d0c2], ...up(6, (k) => [['A', 0, 18.98, G2 + F2 * (k + 1) - 0.35, G2 + F2 * (k + 1) + 0.25, 0, 1.75, RAW], ['A', 0, 18.98, G2 + F2 * (k + 1) + 0.25, G2 + F2 * (k + 1) + 0.85, 1.6, 1.85, 0xd3ccbe]]), ['A', 0, 18.98, G2 + 7 * F2 - 0.2, G2 + 7 * F2 + 0.6, 0, 1.85, RAW],
    ['A', 0, 0.2, -0.8, 5.6, 0, 0.3, 0xcbbfa6], ['A', 2.75, 3.6, -0.8, 5.6, 0, 0.3, 0xcbbfa6], ['A', 9.5, 10.3, -0.8, 5.6, 0, 0.3, 0xcbbfa6], ['A', 12.8, 13.5, -0.8, 5.6, 0, 0.3, 0xcbbfa6], ['A', 0.2, 9.45, 2.75, 3.35, 0, 0.45, 0x22262c], ['A', 13.5, 18.98, 3.4, 4.4, 0, 0.3, 0xe6e4df],
    ['A', 0.7, 1.4, 3.4, 4, 0.05, 0.4, 0xe4e4e0],
  ],
  boards: [['A', 4, 6.4, 2.82, 3.28, 0.47, 'euro', 1], ['A', 8.9, 9.4, 2.8, 3.3, 0.47, 'mark', 1], ['A', 0.3, 1.35, 0.3, 2.5, 0.06, 'cash', 0.7]],
  pictures: {
    euro: plate(240, 46, '#22262c', [['EUROBANK', 0.54, 'plain', 34, '#ffffff']]), mark: [50, 50, (g, w, h) => { ground(g, w, h, '#22262c'), (g.strokeStyle = '#e23b45'), (g.lineWidth = 5), g.beginPath(), g.moveTo(25, 9), g.lineTo(42, 38), g.lineTo(8, 38), g.closePath(), g.stroke(); }],
    cash: [100, 210, (g, w, h) => { ground(g, w, h, '#22262c'), (g.fillStyle = '#e23b45'), g.fillRect(0, 0, 4, h), says(g, 'EUROBANK', w / 2, 18, w * 0.8, 'plain', 17, '#ffffff'), (g.fillStyle = '#cfd4d8'), g.fillRect(24, 38, 56, 92), (g.fillStyle = '#3f8fd0'), g.fillRect(32, 62, 38, 28), (g.fillStyle = '#5b6167'), g.fillRect(32, 98, 38, 20); }],
  },
  street: [['mulberry', 'A', 1.9, 4, 0.65], ['mulberry', 'A', 15.6, 4, 0.75]],
  glows: [['A', 6.5, 1.4, 3.2, 2, 2, 2], ['A', 16, 1.4, 3.2, 2.3, 2.1, 1.8]],
};
// ---- the white corner over the security shop
const PALE = 0xe9e8e4, GREY = 0xbcc4cc, F3 = 3, G3 = 6.1;
const k2 = {
  name: 'egnatia-agias-sofias k2', at: AT, seed: 6351, levels: 8, gf: G3, fh: F3, back: 0, first: 9, paint: PALE,
  ring: [[36.6, -6.5, 0], [31.2, 1.1, 1], [19.3, -7.4, 1], [24.7, -14.9, 0]], frames: { E: { wall: 1 }, N: { wall: 2 } }, storeys: { 1: [[14.62, 'blind']], 2: [[4.4, 'blind'], [9.24, 'blind', { tint: GREY }]] },
  plain: [['E', 0, null, -0.8, G3, 0, 0xdcd8cf], ['N', 0, null, -0.8, G3, 0, 0xdcd8cf]],
  panes: [
    ['E', 0.2, 2.3, 0.75, 2.5, 0.05, BIG, OFFICE, 1], ['E', 6, 8.1, 0, 2.6, 0.05, BIG, SMALL, 2], ['E', 8.5, 10.9, 0.5, 2.6, 0.05, BIG, SMALL, 1], ['E', 11.9, 13.9, 0.5, 2.7, 0.05, BIG, SMALL, 1], ['E', 3, 3.6, 0, 2.4, 0.05, DOOR], ['N', 5, 8.6, 0.3, 2.5, 0.05, BIG, OFFICE, 2], ['N', 0.6, 4.2, 0.3, 2.5, 0.05, BIG, CAFE, 2],
    ...[0.5, 3.4, 6.2, 8.9, 11.8].flatMap((u) => [['E', u, u + 1.15, 4.6, 5.75, 0.05, BIG, OFFICE, 2, 1], ...up(7, (k) => [['E', u, u + 1.15, G3 + F3 * k + 0.1, G3 + F3 * k + 2.25, 0.05, BIG, OFFICE, 2, k + 2]])]),
    ...up(7, (k) => [['N', 1.2, 2.5, G3 + F3 * k + 0.1, G3 + F3 * k + 2.25, 0.05, BIG, OFFICE, 2, k + 2], ['N', 6, 7.1, G3 + F3 * k + 0.7, G3 + F3 * k + 2.1, 0.05, BIG, OFFICE, 2, k + 2]]),
  ],
  boxes: [
    ['E', -0.9, 14.62, 3.55, 4.25, 0, 1.3, 0xf3f2ef], ['N', 0, 10.1, 3.55, 4.25, 0, 0.9, 0xf3f2ef], ['E', -0.1, 2.9, 2.65, 3.35, 0, 0.5, 0xa9aca4], ['N', 4.6, 9.3, 2.65, 3.35, 0, 0.5, 0xa9aca4], ['E', 2.35, 2.95, -0.8, 3.5, 0, 0.12, 0x9da199], ['N', 8.7, 9.27, -0.8, 3.5, 0, 0.12, 0x9da199],
    ...up(7, (k) => [['E', 0.3, 13.6, G3 - 0.35 + F3 * k, G3 + 0.1 + F3 * k, 0, 1.4, PALE], ['N', 0, 4.2, G3 - 0.35 + F3 * k, G3 + 0.1 + F3 * k, 0, 1.2, PALE]]), ['E', 0, 14.62, G3 + 7 * F3, G3 + 7 * F3 + 0.4, 0, 1.4, PALE], ['N', 0, 9.27, G3 + 7 * F3, G3 + 7 * F3 + 0.4, 0, 0.4, PALE],
    ['E', 13.75, 14.62, 4.25, G3 + 7 * F3, 0, 0.12, 0xd9c9a4], ...[[5.3, 1.1], [6.3, 0.6], [7.8, 0.65], [8.8, 0.65], [10.9, 0.6]].map(([u, h]) => ['E', u, u + 0.85, 4.25, 4.25 + h, 0.5, 0.95, 0xefeeea]),
  ],
  cloths: [['E', 5.4, 9.6, 3.5, 1.3, 0.8, 0xcdb18f]],
  rails: [...up(7, (k) => [['E', 0.3, 13.6, G3 + 0.1 + F3 * k, 0.9, 1.36, 'bars', 0xdedcd6], ['N', 0, 4.2, G3 + 0.1 + F3 * k, 0.9, 1.16, 'bars', 0xdedcd6]])],
  boards: [['E', 0.6, 5.5, 6.35, 7.4, 1.45, 'centre', 0.6], ['N', 7.2, 9.2, 4.3, 5.6, 0.95, 'k2', 1.2], ['E', 1.75, 2.5, 4.55, 5.5, 0.08, 'badge', 0.3], ['E', 9.7, 11, 2.75, 3.45, 0.1, 'red', 0.8], ['E', 8.6, 10.8, 0.55, 1.5, 0.08, 'orange', 0.2], ['E', 12, 13.8, 0.6, 2.6, 0.08, 'yellow', 0.2], ['E', 0.4, 2.1, 0.75, 1.35, 0.08, 'mint', 0.2]],
  pictures: {
    centre: [420, 90, (g, w, h) => { ground(g, w, h, '#e9e8e4'), (g.fillStyle = '#2f93d6'), g.beginPath(), g.roundRect(0, 8, w, h - 10, 36), g.fill(), says(g, 'Dyslexia Centers', w / 2, 36, w * 0.86, 'round', 42, '#ffffff'), (g.fillStyle = '#c23a52'), g.beginPath(), g.roundRect(70, 62, w - 140, 17, 8), g.fill(); }],
    k2: [200, 130, (g, w, h) => { ground(g, w, h, '#dfe1e2'), says(g, 'K2', w / 2, 46, w * 0.7, 'fat', 84, '#c8202c'), says(g, 'SECURITY', w / 2, 108, w * 0.92, 'plain', 34, '#2b2d30'); }],
    badge: [75, 95, (g, w, h) => { ground(g, w, h, '#e9e8e4'), (g.fillStyle = '#c9ccce'), g.beginPath(), g.moveTo(6, 10), g.lineTo(69, 10), g.lineTo(66, 60), g.lineTo(37, 90), g.lineTo(9, 60), g.fill(), says(g, 'K2', w / 2, 40, 50, 'fat', 32, '#c8202c'); }],
    red: [130, 70, (g, w, h) => { ground(g, w, h, '#2a1214'), (g.fillStyle = '#e0303a'); for (const [y, a] of [[16, 90], [38, 76]]) for (let x = 0; x < a; x += 13) g.fillRect(20 + x, y, 9, 14); }],
    orange: [220, 95, (g, w, h) => { ground(g, w, h, '#eebc4a'), (g.fillStyle = '#b8472a'); for (let k = 0; k < 4; k++) g.fillRect(18, 14 + k * 20, w - 36 - 30 * (k % 2), 8); }],
    yellow: [180, 200, (g, w, h) => { ground(g, w, h, '#f1d83c'), (g.fillStyle = '#2d2a20'); for (let k = 0; k < 7; k++) g.fillRect(18, 16 + k * 25, w - 36 - 34 * (k % 3), k % 3 ? 7 : 13); }],
    mint: [170, 60, (g, w, h) => { ground(g, w, h, '#a9cdb8'), (g.fillStyle = '#eef4ef'), g.fillRect(24, 22, w - 48, 8), g.fillRect(40, 38, w - 80, 6); }],
  },
  street: [['clear', 'N', 10, 5, 7.6, 'tree']],
  glows: [['E', 1.3, 1.3, 2.6, 1.9, 2, 1.8], ['E', 7.4, 1.4, 3.2, 2.3, 2, 1.6], ['N', 6.8, 1.3, 2.8, 1.9, 2, 1.8]],
};
// ---- the office house behind it, with its wall of glass
const FRAME = 0xe0ddd5, F4 = 3.3, G4 = 5.2;
const curtain = [420, 220, (g, w, h) => { ground(g, w, h, '#aeb4b8'); for (let c = 0; c < 8; c++) for (const [y, t] of [[3, 120], [126, 91]]) { const q = 0.8 + 0.25 * Math.sin(c * 2.4 + y), f = g.createLinearGradient(0, y, 0, y + t); f.addColorStop(0, `rgb(${52 * q},${74 * q},${104 * q})`), f.addColorStop(1, `rgb(${36 * q},${50 * q},${72 * q})`), (g.fillStyle = f), g.fillRect(3 + c * 52.3, y, 48, t); } }];
const offices = {
  name: 'egnatia-agias-sofias offices', at: AT, seed: 11225, levels: 8, gf: G4, fh: F4, back: 0, first: 9, paint: FRAME,
  ring: [[24.7, -14.9, 1], [36.1, -30.2, 0], [47.1, -22.8, 2], [35.8, -7, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[19.08, 'blind']] },
  plain: [['N', 0, null, -0.8, G4, 0, 0x4a4a48]],
  panes: [['N', 1, 5.6, 0.1, 3.3, 0.05, BIG, CAFE, 3], ['N', 6.2, 12.4, 0.1, 3.3, 0.05, BIG, CAFE, 4], ['N', 13, 18.4, 0.1, 3.3, 0.05, BIG, SMALL, 3], ...up(7, (k) => [15, 17].map((u) => ['N', u, u + 1.6, G4 + F4 * k + 0.9, G4 + F4 * k + 2.6, 0.05, BIG, OFFICE, 1, k + 1])), ...[1.4, 3.6, 5.8, 8, 10.2, 12.2].map((u) => ['N', u, u + 1.6, G4 + F4 * 6 + 0.9, G4 + F4 * 6 + 2.6, 0.05, BIG, OFFICE, 1, 7])],
  boxes: [['N', 0, 19.05, 3.9, 5.2, 0, 0.35, FRAME], ['N', 0, 0.9, -0.8, 28.3, 0, 0.3, FRAME], ['N', 13.9, 14.6, 5.2, 28.3, 0, 0.3, FRAME], ['N', 18.6, 19.05, 5.2, 28.3, 0, 0.3, FRAME], ['N', 0, 19.05, G4 + 6 * F4 - 0.05, G4 + 6 * F4 + 0.6, 0, 0.3, FRAME], ['N', 0, 19.05, G4 + 7 * F4 - 0.3, G4 + 7 * F4 + 0.6, 0, 0.5, FRAME], ['N', 16.62, 16.98, 5.2, 28.3, 0, 0.2, FRAME], ...up(7, (k) => [['N', 14.6, 18.6, G4 + F4 * k, G4 + F4 * k + 0.6, 0, 0.18, 0xd2cec4]])],
  cloths: [['N', 1, 12.4, 3.8, 2, 0.7, 0x2f3134]],
  boards: up(6, (k) => [['N', 0.95, 13.85, G4 + F4 * k + (k ? 0 : 0.1), G4 + F4 * (k + 1), 0.06, 'curtain']]),
  pictures: { curtain },
  glows: [['N', 4, 1.6, 4, 2.3, 2, 1.5], ['N', 10, 1.6, 4, 2.3, 2, 1.5]],
};
// ---- the round corner of the thirties
const CREAM = 0xe9dfbd, LILAC = 0xa9aec0, STUCCO = 0xeeeade, F5 = 3.5, G5 = 5.3, BROWN = 0x5d4636, H = (k) => G5 + F5 * k;
/** A bay that stands out of the wall: two storeys cream between lilac strips, with three windows each, and above it the lilac wall with one. */
const bay = (f, a, z) => {
  const w = z - a, m = (a + z) / 2;
  return {
    boxes: [[f, a, z, 5.3, H(2), 0, 0.7, CREAM], [f, a, z, H(2), H(5), 0, 0.25, LILAC], [f, a - 0.1, z + 0.1, H(0) - 0.05, H(0) + 0.75, 0, 0.85, STUCCO], [f, m - w * 0.24, m - w * 0.17, H(0) + 0.75, H(2), 0.7, 0.85, LILAC], [f, m + w * 0.17, m + w * 0.24, H(0) + 0.75, H(2), 0.7, 0.85, LILAC], [f, a, z, H(2) - 0.05, H(2) + 0.2, 0, 0.8, LILAC]],
    panes: [...[0, 1].flatMap((k) => [[a + w * 0.05, a + w * 0.23], [m - w * 0.16, m + w * 0.16], [z - w * 0.23, z - w * 0.05]].map(([p, q], n) => [f, p, q, H(k) + 1, H(k) + 2.8, 0.74, BIG, OFFICE, n === 1 ? 2 : 1, k + 1])), ...[2, 3, 4].map((k) => [f, m - 0.6, m + 0.6, H(k) + 0.9, H(k) + 2.5, 0.29, BIG, OFFICE, 2, k + 1])],
    rails: [[f, a, z, H(2) + 0.2, 0.8, 0.76, 'bars', 0x6f7480]],
  };
};
/** Balconies between the bays: the lowest of white plaster with openings, the others an edge with an iron rail; doors with grey shutters behind. */
const deck = (f, a, z, us, wide = 1.1) => ({
  boxes: up(5, (k) => [[f, a, z, H(k) - 0.15, H(k) + (k ? 0.12 : 0.85), 0, 1.1, STUCCO], ...us.flatMap((u) => (k === 1 || k === 4 ? [[f, u - 0.35, u, H(k) + 0.15, H(k) + 2.6, 0, 0.08, 0x9a9b96], [f, u + wide, u + wide + 0.35, H(k) + 0.15, H(k) + 2.6, 0, 0.08, 0x9a9b96]] : []))]),
  panes: up(5, (k) => us.map((u) => [f, u, u + wide, H(k) + 0.15, H(k) + 2.6, 0.05, BIG, OFFICE, 2, k + 1])),
  rails: up(4, (k) => [[f, a, z, H(k + 1) + 0.12, 0.85, 1.05, 'bars', 0x55585c]]),
});
const parts = [bay('E', 1, 5.2), deck('E', 5.8, 11.1, [6.5, 9.2]), bay('E', 11.5, 16.1), deck('E', 16.3, 18.9, [16.9]), deck('S', 1.2, 9.6, [1.9, 4.7, 7.6]), bay('S', 10.7, 16.4)];
const R = 3.05;
const thirties = {
  name: 'egnatia-agias-sofias thirties', at: AT, seed: 3779, levels: 6, gf: G5, fh: F5, back: 0, first: 9, paint: CREAM, worn: 0.25,
  ring: [[-51.3, -21, 1], [-34.9, -10.07, 1], [-33.64, -8.16, 1], [-34.09, -5.92, 1], [-43.8, 8.3, 0], [-62.8, -4.4, 0]], frames: { E: { wall: 0 }, P: { wall: 1 }, Q: { wall: 2 }, S: { wall: 3 } }, storeys: { 0: [[19.71, 'blind']], 1: [[2.29, 'blind']], 2: [[2.28, 'blind']], 3: [[17.22, 'blind']] },
  plain: [['E', 0, null, -0.8, 5.3, 0, 0xd3c8a6], ['S', 0, null, -0.8, 5.3, 0, 0xd3c8a6], ['P', 0, null, -0.8, 5.3, 0, 0xd3c8a6], ['Q', 0, null, -0.8, 5.3, 0, 0xd3c8a6]],
  rounds: up(5, (k) => [['E', 0, -3, R, H(k), H(k + 1), CREAM, -90, 0, null, 8], ['E', 0, -3, R + 0.95, H(k) - 0.15, H(k) + (k ? 0.12 : 0.85), STUCCO, -96, 6, undefined, 8], ...(k ? [['E', 0, -3, R + 0.9, H(k) + 0.9, H(k) + 0.95, 0x85888b, -96, 6, undefined, 8], ['E', 0, -3, R + 0.9, H(k) + 0.5, H(k) + 0.53, 0x85888b, -96, 6, undefined, 8]] : []), ...[-78, -48, -18].map((a) => ['E', 0, -3, R + 0.04, H(k) + 0.15, H(k) + 2.6, CREAM, a - 9, a + 9, BIG, 1, OFFICE, k + 1])]),
  panes: [
    ...parts.flatMap((p) => p.panes), ...arch.panes, ['P', 0.4, 2.1, 0.4, 2.8, 0.05, BIG, BAKERY, 1], ['Q', 0.15, 1.9, 0.4, 2.8, 0.05, BIG, BAKERY, 1], ['E', 0.2, 1.6, 0.4, 2.8, 0.05, BIG, BAKERY, 1], ['S', 15.6, 17, 0.4, 2.8, 0.05, BIG, BAKERY, 1],
    ['E', 2.4, 4.2, 0.4, 2.6, 0.05, BIG, BAKERY, 1], ['E', 6.2, 9.1, 0.1, 2.9, 0.05, BIG, PHARMACY, 2], ['E', 9.6, 12.1, 0.1, 2.6, 0.05, BIG, SMALL, 2], ['E', 12.7, 16, 0.1, 2.9, 0.05, BIG, CLOTHES, 2], ['E', 16.7, 19.3, 0.1, 2.9, 0.05, BIG, SMALL, 2],
    ['S', 1, 4.2, 0.1, 2.5, 0.05, BIG, SMALL, 2], ['S', 8.2, 12.2, 0.3, 2.6, 0.05, BIG, SMALL, 2], ['S', 13.2, 15.2, 0, 2.5, 0.05, DOOR],
  ],
  boxes: [
    ...parts.flatMap((p) => p.boxes), ...arch.boxes, ['E', 0, 19.7, 4.15, 4.45, 0, 1.4, 0xa7abb0], ['P', -0.4, 2.7, 4.15, 4.45, 0, 1.3, 0xa7abb0], ['Q', -0.4, 2.7, 4.15, 4.45, 0, 1.3, 0xa7abb0], ['S', 7.7, 17.2, 4.15, 4.45, 0, 1.4, 0xa7abb0], ['S', 0, 4.5, 4.15, 4.4, 0, 0.8, 0xb9bcc0],
    ['E', 1.6, 2.3, -0.8, 4.1, 0, 0.12, BROWN], ['E', 4.3, 6, -0.8, 4.1, 0, 0.12, BROWN], ['S', 12.4, 13.1, -0.8, 4.1, 0, 0.12, BROWN], ['S', 15.2, 15.5, -0.8, 4.1, 0, 0.12, BROWN],
    // the arch over the door of the house
    ['S', 4.6, 5.1, -0.8, 4.3, 0, 0.3, 0x9da0a6], ['S', 7.1, 7.6, -0.8, 4.3, 0, 0.3, 0x9da0a6], ['S', 4.4, 7.8, 4.3, 4.65, 0, 1, 0xb4b7bc], ['S', 5, 7.2, 4.65, 4.85, 0, 1, 0xb4b7bc],
    ...[1.2, 2.3, 3.4, 5.1, 6.6, 8.4, 9.4, 11.6, 12.8, 14.6].map((u) => ['E', u, u + 0.8, 4.45, 5.02, 0.3, 0.7, 0xe2e0d8]), ...[1.6, 9.2, 10.6].map((u) => ['S', u, u + 0.8, 4.45, 5.02, 0.2, 0.6, 0xe2e0d8]),
    ['E', 0, 19.7, H(5) - 0.1, H(5) + 0.35, 0, 0.7, STUCCO], ['S', 0, 17.2, H(5) - 0.1, H(5) + 0.35, 0, 0.7, STUCCO],
  ],
  rails: parts.flatMap((p) => p.rails),
  boards: [
    ['P', 0.2, 2.2, 2.95, 3.95, 0.08, 'bread', 0.7], ['Q', 0.1, 2.1, 2.95, 3.95, 0.08, 'bread', 0.7], ['E', 5.95, 9.3, 3, 4.1, 0.1, 'pharmacy', 0.9], ['E', 9.5, 12.2, 2.75, 4.05, 0.08, 'brown', 0.1], ['E', 12.6, 16.1, 3.05, 4, 0.08, 'grey', 0.2], ['E', 16.6, 19.4, 3.05, 4, 0.08, 'sand', 0.3],
    ['S', 0.8, 4.4, 2.6, 3.4, 0.08, 'pink', 0.6], ['S', 7.9, 12.3, 2.75, 4.1, 0.1, 'metro', 0.7], ['S', 13.1, 15.2, 2.6, 4.05, 0.06, 'brown', 0.1],
  ],
  pictures: {
    bread: [200, 100, (g, w, h) => { ground(g, w, h, '#ddd3bb'), says(g, 'ΓΑΤΙΔΗΣ', w * 0.56, 42, w * 0.74, 'slab', 36, '#4a3222'), says(g, 'FRESH', w * 0.56, 76, w * 0.5, 'thin', 22, '#6a4c36', 400), (g.fillStyle = '#7a5230'), g.beginPath(), g.ellipse(24, 46, 15, 9, -0.4, 0, 7), g.fill(); }],
    pharmacy: [330, 108, (g, w, h) => { ground(g, w, h, '#17191a'), says(g, 'ΦΑΡΜΑΚΕΙΟ', w * 0.42, 56, w * 0.66, 'plain', 38, '#f2f4f2'), (g.fillStyle = '#25d366'), g.fillRect(w * 0.86, 24, 18, 60), g.fillRect(w * 0.86 - 21, 45, 60, 18); }],
    brown: [220, 110, (g, w, h) => { ground(g, w, h, '#5d4636'), (g.fillStyle = '#4d392c'); for (let y = 0; y < h; y += 9) g.fillRect(0, y, w, 2); }],
    grey: [300, 80, (g, w, h) => { ground(g, w, h, '#a29d96'), (g.fillStyle = '#8b867f'), g.fillRect(0, h - 8, w, 8); }], sand: [260, 88, (g, w, h) => { ground(g, w, h, '#2d2723'), (g.strokeStyle = '#c9b68e'), (g.lineWidth = 3), g.strokeRect(8, 8, w - 16, h - 16); }],
    pink: [320, 72, (g, w, h) => { ground(g, w, h, '#f0ece6'), says(g, 'Αρώματα', w * 0.46, h * 0.5, w * 0.7, 'brush', 48, '#d63a6c'); }],
    metro: [400, 122, (g, w, h) => { ground(g, w, h, '#1b1a1c'), (g.strokeStyle = '#f2f2f0'), (g.lineWidth = 4), g.strokeRect(16, 14, w * 0.7, 70), says(g, 'ΜΕΤΡΟ', 16 + w * 0.35, 51, w * 0.62, 'plain', 52, '#f2f2f0'), (g.fillStyle = '#d23a4c'), g.beginPath(), g.arc(w * 0.87, 48, 32, 0, 7), g.fill(), (g.fillStyle = '#f2f2f0'), g.fillRect(30, 96, w * 0.62, 6); }],
  },
  street: [['clear', 'S', 17.9, 25.2, 2, 'tree'], ['clear', 'S', 8.7, 25, 2, 'tree'], ['clear', 'S', -0.8, 24.9, 2, 'tree']],
  glows: [['P', 1, 1.4, 3.4, 2.5, 2.1, 1.4], ['E', 7.6, 1.4, 3.2, 1, 2.4, 1.4], ['E', 14, 1.4, 3, 2.2, 2, 1.7], ['S', 2.6, 1.3, 2.8, 2.4, 2, 1.9], ['S', 10, 1.3, 3, 2.2, 2, 1.7]],
};
export const PORTRAITS = { '22_26': { 3779: thirties }, '23_26': { 6862: mac, 3101: bank, 6351: k2, 11225: offices } };
