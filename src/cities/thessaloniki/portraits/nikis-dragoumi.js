// Νίκης and Ίωνος Δραγούμη with the gate of the port, measured on panoramas of Saturday 8 August 2026 (mapillary 1616394536511834, 1068822558958185, 1087140003973267, 2199981347462490, 884880824372889, 1211629531137075).
// The other half of the gate, beyond the way in, is in ladadika-votsi.js.
import { BAKERY, BIG, CAFE, DOOR, OFFICE, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [-286, -142], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const FAN = [48, 36, (g, w, h) => { ground(g, w, h, '#dcdcd6'), (g.fillStyle = '#4a4c4c'), g.beginPath(), g.arc(w * 0.4, h / 2, h * 0.4, 0, 7), g.fill(), (g.fillStyle = '#8b8d8c'), g.beginPath(), g.arc(w * 0.4, h / 2, h * 0.12, 0, 7), g.fill(); }];
const cooler = (f, u, y, o) => [f, u, u + 0.85, y, y + 0.62, o, o + 0.36, 0xdededa], fan = (f, u, y, o) => [f, u + 0.02, u + 0.83, y + 0.02, y + 0.6, o + 0.38, 'fan'];

// ---- the cream offices over Γρηγόρης
const CREAM = 0xd9c9ab, F0 = 5.5, FH = 2.85, SAGE = 0x7d8a78;
const SW = [[0, 1.3], [2, 3.8], [4.5, 6.3], [7, 8.9], [9.5, 11.5], [12.1, 14.85], [15.35, 16.85]], EW = [[0.35, 2.3], [2.85, 5], [5.6, 7.8], [8.4, 10.6], [11.2, 13.4]];
const AIR = [['S', 9.8, 2], ['S', 12.2, 3], ['S', 9.7, 4], ['S', 10.6, 4], ['S', 4.6, 4], ['S', 9.7, 5], ['S', 10.6, 5], ['S', 7.2, 6], ['S', 2.1, 3], ['E', 3, 1], ['E', 6.6, 1], ['E', 2.9, 2], ['E', 5.7, 3], ['E', 8.6, 3], ['E', 3.8, 4], ['E', 9.6, 5], ['E', 5.8, 5], ['E', 3.1, 6], ['E', 8.7, 6]];
const cream = {
  name: 'nikis-dragoumi cream', at: AT, seed: 18006, levels: 8, gf: F0, fh: FH, back: 0, first: 9, paint: CREAM, worn: 0.25,
  ring: [[7.9, -29.9, 1], [-0.6, -18.7, 1], [-14.3, -28.9, 0], [-8, -36.9, 2], [-1.7, -31.7, 2], [1, -35.1, 0]], frames: { E: { wall: 0 }, S: { wall: 1 } }, storeys: { 0: [[14.06, 'blind']], 1: [[17.08, 'blind']] },
  plain: [['S', 0, null, -0.8, F0, 0, 0xcfc3a8], ['E', 0, null, -0.8, F0, 0, 0xcfc3a8]],
  panes: [
    ...up(7, (k) => [...SW.map(([a, z]) => ['S', a, z, F0 + FH * k + 0.85, F0 + FH * k + 2.35, 0.04, BIG, OFFICE, 2, k + 1]), ...EW.map(([a, z]) => ['E', a, z, F0 + FH * k + 0.85, F0 + FH * k + 2.35, 0.04, BIG, OFFICE, 2, k + 1])]),
    ['S', 0.3, 2.9, 0, 2.8, 0.05, BIG, OFFICE, 3], ['S', 9.1, 10.8, 0.9, 2.7, 0.05, BIG, BAKERY, 1], ['S', 12.1, 14.9, 0.9, 2.8, 0.05, BIG, CAFE, 1], ['S', 15.3, 16.7, 0, 2.8, 0.05, BIG, CAFE, 1],
    ['E', 0.5, 3.6, 0, 2.8, 0.05, BIG, CAFE, 2], ['E', 4.1, 6.6, 0.1, 2.8, 0.05, BIG, CAFE, 2], ['E', 7.4, 10, 0.1, 2.8, 0.05, BIG, CAFE, 2], ['E', 10.6, 13.4, 0.1, 2.8, 0.05, BIG, CAFE, 2],
  ],
  boxes: [
    // between the windows the wall stands forward, under them it leans out
    ...[[1.3, 2], [3.8, 4.5], [6.3, 7], [8.9, 9.5], [11.5, 12.1], [14.85, 15.35]].map(([a, z]) => ['S', a + 0.12, z - 0.12, F0, F0 + 7 * FH, 0, 0.32, 0xe0d2b8]), ...[[-0.05, 0.3], [2.35, 2.8], [5.05, 5.55], [7.85, 8.35], [10.65, 11.15], [13.45, 14.06]].map(([a, z]) => ['E', a, z, F0, F0 + 7 * FH, 0, 0.32, 0xe0d2b8]), ['S', 16.88, 17.4, F0, F0 + 7 * FH, 0, 0.32, 0xe0d2b8],
    ...up(7, (k) => [['S', 0, 17.3, F0 + FH * k + 0.05, F0 + FH * k + 0.78, 0, 0.24, 0xdcc6a2], ['E', 0, 14.06, F0 + FH * k + 0.05, F0 + FH * k + 0.78, 0, 0.24, 0xdcc6a2]]),
    ['S', 0, 17.3, F0 + 7 * FH - 0.3, F0 + 7 * FH + 1.1, -0.2, 0.3, 0xa9a59b], ['E', -0.3, 14.06, F0 + 7 * FH - 0.3, F0 + 7 * FH + 1.1, -0.2, 0.3, 0xa9a59b],
    // the white board round the corner
    ['S', 8.55, 18.68, 2.95, 4, 1.45, 1.6, 0xe9e7e1], ['E', -1.6, 7, 2.95, 4, 1.45, 1.6, 0xe9e7e1], ['S', 8.55, 18.6, 3.95, 4.02, 0, 1.6, 0xb9b6ae], ['E', 0, 7, 3.95, 4.02, 0, 1.6, 0xb9b6ae], ['E', 7, 14.06, 3.1, 4, 0, 1.3, 0xb8b2a4],
    ['S', 0, 3.1, 3, 3.9, 0, 0.7, 0xcabfa7], ['S', 2.95, 3.35, -0.4, 5.2, 0, 0.3, 0xcfc3a8], ['S', 5.75, 6.25, -0.4, 3, 0, 0.12, 0xd8d6d0], ['S', 8.55, 9.05, -0.4, 3, 0, 0.18, 0xe3d6b4], ['S', 11.1, 11.95, -0.4, 3, 0, 0.18, 0xe3d6b4], ['S', 10.85, 11.45, 0.1, 2.1, 0.18, 0.7, 0xe6e4de],
    ['S', 9.1, 10.8, -0.4, 0.9, 0, 0.35, 0xe9e6de], ['S', 12.1, 14.9, -0.4, 0.55, 0, 0.35, SAGE], ['S', 12.1, 14.9, 0.55, 0.95, 0, 0.4, 0xcaa46c], ['S', 14.95, 15.3, -0.4, 3, 0, 0.2, SAGE], ['S', 16.7, 17.08, -0.4, 3, 0, 0.2, SAGE],
    ['E', 0, 0.45, -0.4, 3, 0, 0.2, SAGE], ['E', 3.65, 4.05, -0.4, 3, 0, 0.2, SAGE], ['E', 6.65, 7.35, -0.4, 3.1, 0, 0.35, 0xd8ccb2], ['E', 10.05, 10.55, -0.4, 3.1, 0, 0.2, 0xd8ccb2], ['E', 13.45, 14.06, -0.4, 5.5, 0, 0.25, 0xd8ccb2],
    ...AIR.map(([f, u, k]) => cooler(f, u, F0 + FH * k + 0.45, 0.25)),
  ],
  cloths: [
    // dark net over the board
    ['S', 3.4, 18.7, 5.15, 1.75, 0.95, 0x3b3a35], ['E', -1.7, 7, 5.15, 1.75, 0.95, 0x3b3a35],
    ['S', 8.55, 13.2, 2.95, 1.1, 0.3, 0x66655f, 1.5], ['S', 13.35, 18.6, 2.95, 1.1, 0.3, 0x66655f, 1.5], ['E', -1.5, 6.9, 2.95, 1.1, 0.3, 0x66655f, 1.5],
  ],
  boards: [
    ...AIR.map(([f, u, k]) => fan(f, u, F0 + FH * k + 0.45, 0.25)),
    ['S', 3.2, 8.4, 2.95, 3.95, 0.75, 'poliz', 0.5], ['S', 3.6, 8.4, 2.6, 2.94, 0.3, 'strip', 0.2], ['S', 3.45, 5.7, 0, 2.6, 0.06, 'offers', 0.4], ['S', 6.3, 8.5, 0, 2.6, 0.06, 'offers', 0.4], ['S', 5.8, 6.2, 0.2, 2.6, 0.14, 'stick', 0.1],
    ['S', 9.55, 10.55, 3, 3.98, 1.63, 'fregio', 0.9], ['S', 15.7, 18.5, 3.05, 3.95, 1.63, 'greg', 0.9], ['E', -1.4, 1.4, 3.05, 3.95, 1.63, 'greg', 0.9], ['S', 9.2, 9.9, 2.35, 2.6, 2.62, 'small', 0.1], ['S', 13.7, 14.4, 2.35, 2.6, 2.62, 'tiny', 0.1], ['S', 10.9, 11.4, 0.2, 2, 0.72, 'cola', 0.4],
  ],
  pictures: {
    fan: FAN,
    poliz: [520, 100, (g, w, h) => { ground(g, w, h, '#eceae6'), (g.fillStyle = '#34357a'), g.beginPath(), g.arc(52, 50, 36, 0, 7), g.fill(), says(g, 'PTS', 52, 51, 58, 'round', 26, '#eceae6'), says(g, 'POLIZAS', 300, 38, 390, 'wide', 62, '#34357a'), says(g, 'TRAVEL  SERVICES', 300, 82, 370, 'plain', 20, '#6a6c76', 400); }],
    strip: [300, 21, (g, w, h) => { ground(g, w, h, '#a9aaa8'), says(g, 'POLIZAS', w * 0.24, h * 0.55, w * 0.36, 'wide', 19, '#26272b'), (g.fillStyle = '#b5352e'), g.beginPath(), g.ellipse(w * 0.55, h / 2, 14, 7, -0.4, 0, 7), g.fill(); }],
    offers: [200, 230, (g, w, h) => { ground(g, w, h, '#8f979b'), (g.fillStyle = '#69757c'); for (let k = 0; k < 9; k++) g.fillRect((k * 47) % 180, (k * 71) % 200, 34, 20); (g.fillStyle = '#0d141c'), g.beginPath(), g.arc(60, 125, 48, Math.PI / 2, -Math.PI / 2), g.arc(145, 125, 48, -Math.PI / 2, Math.PI / 2), g.fill(); for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) if ((r * 5 + c) % 7) (g.fillStyle = '#4aa6d2'), g.fillRect(30 + c * 25, 90 + r * 26, 20, 22), (g.fillStyle = '#e6eef2'), g.fillRect(30 + c * 25, 103 + r * 26, 20, 6); }],
    stick: [40, 230, (g, w, h) => { ground(g, w, h, '#dcdbd6'); ['#3a3b7d', '#b8433a', '#4c9ac0', '#8c8d90', '#c9a24a', '#4c9ac0'].forEach((c, k) => { (g.fillStyle = c), g.fillRect(5, 20 + k * 34, 30, 15 + ((k * 7) % 12)); }); }],
    fregio: [110, 110, (g, w, h) => { ground(g, w, h, '#e9e7e1'), (g.fillStyle = '#2f3a2c'), g.beginPath(), g.arc(w / 2, h / 2, 54, 0, 7), g.fill(), (g.fillStyle = '#f2efd8'), g.beginPath(), g.arc(w / 2, h / 2, 47, 0, 7), g.fill(), says(g, 'FREGIO', w / 2, h * 0.47, 78, 'slab', 25, '#2f3a2c'), (g.fillStyle = '#7c8374'), g.fillRect(40, 74, 30, 3); }],
    greg: [340, 108, (g, w, h) => { ground(g, w, h, '#e9e7e1'), says(g, 'Γρηγόρης', w / 2 + 3, h * 0.53, w * 0.9, 'brush', 84, '#178a3a'), says(g, 'Γρηγόρης', w / 2, h * 0.5, w * 0.9, 'brush', 84, '#22d85a'); }],
    small: plate(80, 28, '#66655f', [['FREGIO', 0.55, 'slab', 18, '#e4e2da']]), tiny: plate(80, 28, '#66655f', [['Γρηγόρης', 0.5, 'brush', 22, '#e4e2da']]),
    cola: [50, 180, (g, w, h) => { ground(g, w, h, '#eceae6'), (g.fillStyle = '#a8262c'), g.fillRect(0, 0, 8, h), g.fillRect(0, h - 22, w, 22), g.save(), g.translate(28, 78), g.rotate(-Math.PI / 2), says(g, 'Coca-Cola', 0, 0, 120, 'brush', 30, '#c22a30'), g.restore(); }],
  },
  street: [['clear', 'S', 6.5, 8.1, 1.5, 'tree'], ['mulberry', 'S', 6.6, 4.6, 0.7]],
  glows: [['S', 10, 1.5, 3.2, 2.6, 2.2, 1.5], ['S', 13.5, 1.5, 3.2, 2.4, 2, 1.4], ['S', 6, 1.3, 3, 1.4, 1.7, 1.9], ['E', 2, 1.5, 3.4, 2.4, 2, 1.4], ['E', 9, 1.4, 3, 2.2, 1.8, 1.2]],
};

// ---- the white block with the terrace, and the dark tower next to it
const PALE = 0xd6d4cd, P0 = 6.4, PH = 2.85, PW = [[0.3, 3.3, 3], [4.9, 8, 3], [8.5, 11.7, 3], [13.8, 17, 3]];
const HUM = [[5.2, 4], [15, 4], [5.6, 3], [7.4, 3], [14.6, 3], [9, 2], [0.8, 2], [1.7, 4]];
const pale = {
  name: 'nikis-dragoumi pale', at: AT, seed: 24013, levels: 7, gf: P0, fh: PH, back: 0, first: 9, paint: PALE, worn: 0.2,
  ring: [[1, -35.1, 2], [-2.4, -38, 2], [8.3, -52.6, 0], [18.9, -44.6, 1], [7.9, -29.9, 0]], frames: { E: { wall: 3 } }, storeys: { 3: [[18.35, 'blind']] },
  plain: [['E', 0, null, -0.8, P0, 0, 0x2c2a28]],
  panes: [...up(6, (k) => PW.map(([a, z, n]) => ['E', a, z, P0 + PH * k + 0.35, P0 + PH * k + 2.35, 0.05, BIG, OFFICE, n, k + 1])), ['E', 0.4, 17.4, 4.3, 6.1, 0.05, BIG, CAFE, 9, 0], ['E', 0.5, 5.4, 0, 3, 0.05, BIG, CAFE, 3], ['E', 6.2, 11, 0, 3, 0.05, BIG, CAFE, 3], ['E', 11.8, 17, 0, 3, 0.05, BIG, CAFE, 3]],
  boxes: [
    ...up(6, (k) => PW.flatMap(([a, z]) => [['E', a - 0.1, z + 0.1, P0 + PH * k + 0.2, P0 + PH * k + 0.35, 0, 0.16, 0xe4e2dc], ['E', a, z, P0 + PH * k + 0.9, P0 + PH * k + 0.98, 0.05, 0.12, 0xe4e2dc]])),
    ['E', 17.3, 18.35, -0.4, 24, 0, 0.35, 0xbdbab2], ['E', 0, 18.35, P0 - 0.25, P0 + 0.1, 0, 0.5, 0xe2e0d9], ['E', 0, 17.3, P0 + 6 * PH - 0.25, P0 + 6 * PH, 0, 0.6, 0xe2e0d9], ['E', 0.4, 17, P0 + 6 * PH, P0 + 6 * PH + 1.5, -3, -1.4, 0xcac8c1],
    ['E', 0, 18.35, 3.4, 3.95, 0, 1.4, 0xdad8d1], ...[0.05, 5.7, 11.3, 17.4].map((u) => ['E', u, u + 0.4, -0.4, 3.4, 0, 0.2, 0xb0aba0]), ...HUM.map(([u, k]) => cooler('E', u, P0 + PH * k + 0.4, 0.06)),
  ],
  rails: [['E', 0, 18.35, 3.95, 0.95, 1.36, 'bars', 0xd8d6d0], ['E', 0.4, 17.2, P0 + 6 * PH, 0.9, 0.5, 'bars', 0xb9b7b0]],
  boards: [...HUM.map(([u, k]) => fan('E', u, P0 + PH * k + 0.4, 0.06)), ...[2.8, 8.2, 14].map((u) => ['E', u - 2.2, u + 2.2, 3.05, 3.35, 0.24, 'bulbs', 0.9])],
  pictures: { fan: FAN, bulbs: [300, 22, (g, w, h) => { ground(g, w, h, '#1c1713'); for (let k = 0; k < 9; k++) (g.fillStyle = '#ffd79a'), g.beginPath(), g.arc(18 + k * 33, 8 + 5 * Math.sin(k), 4, 0, 7), g.fill(); }] },
  glows: [['E', 3, 1.6, 3.4, 2.4, 1.8, 1.1], ['E', 9, 1.6, 3.4, 2.4, 1.8, 1.1], ['E', 14.5, 1.6, 3.4, 2.4, 1.8, 1.1]],
};
/** A storey of the tower. Painted, because the panes of the game are lighter than this glass. at: which panes show a blind. */
const smoked = (...at) => [180, 78, (g, w, h) => { ground(g, w, h, '#1b1816'); for (let k = 0; k < 8; k++) { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#3a332d'), f.addColorStop(1, '#25201d'), (g.fillStyle = f), g.fillRect(2 + k * 22.3, 2, 19, h * 0.66), (g.fillStyle = '#2b2622'), g.fillRect(2 + k * 22.3, h * 0.7, 19, h * 0.28); if (at.includes(k)) (g.fillStyle = '#6d655b'), g.fillRect(3 + k * 22.3, 4, 17, h * 0.5); } }];
const T0 = 5, TH = 2.7;
const dark = {
  name: 'nikis-dragoumi dark', at: AT, seed: 18005, levels: 9, gf: T0, fh: TH, back: 0, first: 9, paint: 0x2b2623,
  ring: [[19.5, -75.8, 2], [34.1, -64.7, 1], [18.9, -44.6, 0], [8.3, -52.6, 2], [10.2, -55.2, 2], [11.7, -54, 2], [20.5, -65.7, 2], [15, -69.8, 0]], frames: { E: { wall: 1 } }, storeys: { 1: [[25.17, 'blind']] },
  plain: [['E', 0, null, -0.8, T0, 0, 0x2b2826]],
  panes: [...[[1.2, 1], [8.4, 3], [14.9, 5], [20.4, 2], [3.4, 6]].map(([u, k]) => ['E', u, u + 0.7, T0 + TH * k + 0.9, T0 + TH * (k + 1) - 0.1, 0.09, BIG, OFFICE, 1, k + 1]), ['E', 0.8, 6, 0, 3.2, 0.05, BIG, CAFE, 3], ['E', 7, 12.2, 0, 3.2, 0.05, BIG, CAFE, 3], ['E', 13.2, 18.4, 0, 3.2, 0.05, BIG, SMALL, 3], ['E', 19.4, 24.4, 0, 3.2, 0.05, BIG, SMALL, 3]],
  boxes: [...[0, 6.2, 12.4, 18.6, 24.8].map((u) => ['E', u, u + 0.38, T0 - 0.2, T0 + 8 * TH + 0.6, 0, 0.4, 0xb6b1a7]), ['E', 0, 25.17, T0 + 8 * TH, T0 + 8 * TH + 0.35, 0, 0.5, 0xd9d6cd], ['E', 0, 25.17, T0 + 8 * TH + 0.7, T0 + 8 * TH + 0.95, 0, 0.6, 0xd9d6cd], ['E', 0, 25.17, 3.5, 4.1, 0, 1.2, 0x8d877d], ...[0.1, 6.3, 12.5, 18.7, 24.7].map((u) => ['E', u, u + 0.45, -0.4, 3.5, 0, 0.25, 0x9b958a]), ['E', 0.4, 5, T0 + 8 * TH + 0.9, T0 + 8 * TH + 3, -6, -3, 0xcbbfa5]],
  boards: up(8, (k) => [0, 1, 2, 3].map((n) => ['E', 0.38 + 6.2 * n, 6.2 + 6.2 * n, T0 + TH * k, T0 + TH * (k + 1), 0.06, k === 5 ? 'blinds' : (k + n) % 3 ? 'deep' : 'one'])),
  pictures: { deep: smoked(), one: smoked(5), blinds: smoked(0, 1, 3, 4, 5, 7) },
  glows: [['E', 4, 1.6, 3.4, 2.2, 1.7, 1.1], ['E', 10, 1.6, 3.4, 2.2, 1.7, 1.1]],
};

// ---- the low building on the left of the port gate, with its tower
const LIME = 0xf0e8d4, LEDGE = 0xf2ecdc, IRON = 0x23282b, U = 11.3, END = 14.18;
/** Broad dark slats one over the other, with air between them. */
const slats = (f, a, z, o0, o1, y) => [...up(5, (k) => { const l = y + 0.12 + 0.39 * k, h = l + 0.1; return [[f, a - 0.1, z + 0.1, l, h, o1 - 0.06, o1 + 0.1, 0x2a2523], [f, a - 0.1, z + 0.1, l, h, o0 - 0.1, o0 + 0.06, 0x2a2523], [f, a - 0.1, a + 0.06, l, h, o0 + 0.06, o1 - 0.06, 0x2a2523], [f, z - 0.06, z + 0.1, l, h, o0 + 0.06, o1 - 0.06, 0x2a2523]]; }), ...[a, z - 0.1, (a + z) / 2].flatMap((u) => [[f, u, u + 0.1, y, y + 1.9, o0, o0 + 0.1, 0x2a2523], [f, u, u + 0.1, y, y + 1.9, o1 - 0.1, o1, 0x2a2523]])];
const gate = {
  // style 2, or the game takes a low house for a home and puts a garden fence before it
  name: 'nikis-dragoumi gate', at: AT, seed: 23600, style: 2, levels: 1, gf: 4.3, fh: 3, back: 0, first: 9, paint: LIME, slab: [0.12, LEDGE],
  // a corner of the house is open: there the tower stands on a post over the way for walkers
  ring: [[-16.5, 5.1, 2], [-23.8, 13.4, 2], [-34.1, 4.4, 1], [-29.81, -0.94, 1], [-27.36, 0.84, 1], [-25.66, -1.51, 1]], frames: { N: { wall: 5 }, G: { wall: 2 }, P: { wall: 4 }, Q: { wall: 3 }, L: { wall: 5, from: [13.95, -0.25], to: [14.5, -3.3] }, O: { wall: 0 } },
  storeys: { 5: [[11.3, 'blind']], 2: [[6.85, 'blind']], 4: [[2.9, 'blind']], 3: [[3.03, 'blind']], 0: [[11.05, 'blind']] },
  plain: [['N', 0, null, -0.8, 4.3, 0, LIME], ['G', 0, null, -0.8, 4.3, 0, LIME], ['P', 0, null, -0.8, 4.3, 0, LIME], ['Q', 0, null, -0.8, 4.3, 0, LIME], ['O', 0, null, -0.8, 4.3, 0, LIME]],
  panes: [['Q', 0.5, 1.4, 0, 2.3, 0.05, DOOR], ['O', 2, 3, 1.6, 3.1, 0.05, WINDOW], ['O', 6, 7, 1.6, 3.1, 0.05, WINDOW], ['G', 2, 3, 1.6, 3.1, 0.05, WINDOW], ['G', 4.4, 5.4, 1.6, 3.1, 0.05, WINDOW]],
  boxes: [
    ...[['N', -0.15, END + 0.15], ['G', -2.9, 6.85], ['O', 0, 11.2]].map(([f, a, z]) => [f, a, z, 3.7, 3.86, 0, 0.18, LEDGE]), 
    ['N', U, END, 3.3, 5.2, -2.9, 0, LIME], ['N', 13.75, END, -0.4, 3.3, -0.43, 0, 0xe9e5da], ['N', 11.95, END, 5.2, 7.2, -2.35, -0.02, LIME], ['N', 11.6, END + 0.35, 7.2, 7.33, -2.7, 0.33, LEDGE], ...slats('N', 12, END - 0.05, -2.3, -0.07, 7.33),
    ...[[2.1, 3, 1.55, 3.05], [5.6, 6.15, 2.2, 3.05], [8.75, 9.75, 1.55, 3.05]].flatMap(([a, z, y, t]) => [['N', a - 0.25, z + 0.25, t, t + 0.12, 0, 0.14, LEDGE], ['N', a - 0.25, z + 0.25, y - 0.16, y - 0.02, 0, 0.14, LEDGE]]),
    ['N', 0.1, 0.22, 0, 3.7, 0, 0.12, 0xcfc8b6], ['N', 1, 1.5, 3.2, 3.6, 0, 0.15, 0xd3ccba],
    // the leaf of the gate stands open into the yard
    ['L', 0, 3.1, -0.1, 0.75, -0.04, 0.04, IRON], ['L', 0, 0.08, -0.1, 3.1, -0.05, 0.05, IRON], ['L', 3.02, 3.1, -0.1, 2.2, -0.05, 0.05, IRON],
  ],
  rails: [['L', 0, 1, 0.75, 2.25, 0, 'bars', IRON], ['L', 1, 2, 0.75, 1.8, 0, 'bars', IRON], ['L', 2, 3.1, 0.75, 1.45, 0, 'bars', IRON]],
  boards: [['N', 2.1, 3, 1.55, 3.05, 0.05, 'grille'], ['N', 5.6, 6.15, 2.2, 3.05, 0.05, 'grille'], ['N', 8.75, 9.75, 1.55, 3.05, 0.05, 'grille'], ['N', 12.8, 13.3, 5.75, 6.25, 0.01, 'hole'], ['N', 1.55, 2, 3.2, 3.5, 0.05, 'plate'], ['N', 13.72, 14.2, 1.4, 1.88, 0.03, 'walk', 0.1], ['N', 13.72, 14.2, 1.95, 2.43, 0.03, 'noride', 0.1]],
  pictures: {
    grille: [70, 105, (g, w, h) => { ground(g, w, h, '#e4decf'), (g.fillStyle = '#27302f'), g.fillRect(5, 5, w - 10, h - 10), (g.fillStyle = '#46524f'), g.fillRect(9, 9, 24, 40), (g.fillStyle = '#0e1112'); for (let x = 9; x < w - 5; x += 9) g.fillRect(x, 0, 2.5, h); for (const y of [22, 52, 82]) g.fillRect(3, y, w - 6, 2.5); }],
    hole: [44, 44, (g, w, h) => { ground(g, w, h, '#f0e8d4'), (g.fillStyle = '#17191a'), g.beginPath(), g.arc(22, 22, 20, 0, 7), g.fill(); }],
    plate: [60, 40, (g, w, h) => { ground(g, w, h, '#26344a'), (g.fillStyle = '#c9ced4'), g.fillRect(12, 11, 36, 4), g.fillRect(18, 23, 24, 4); }],
    walk: [50, 50, (g, w, h) => { ground(g, w, h, '#e9e5da'), (g.fillStyle = '#1f4fa0'), g.beginPath(), g.arc(25, 25, 24, 0, 7), g.fill(), (g.fillStyle = '#ffffff'); for (const [x, y, k] of [[19, 13, 1], [32, 21, 0.7]]) g.beginPath(), g.arc(x, y, 3.5 * k, 0, 7), g.fill(), g.fillRect(x - 4 * k, y + 4 * k, 8 * k, 12 * k), g.fillRect(x - 4 * k, y + 16 * k, 3 * k, 9 * k), g.fillRect(x + 1 * k, y + 16 * k, 3 * k, 9 * k); }],
    noride: [50, 50, (g, w, h) => { ground(g, w, h, '#e9e5da'), (g.fillStyle = '#c4262d'), g.beginPath(), g.arc(25, 25, 24, 0, 7), g.fill(), (g.fillStyle = '#f4f2ee'), g.beginPath(), g.arc(25, 25, 18, 0, 7), g.fill(), (g.strokeStyle = '#1b1c1e'), (g.lineWidth = 3), g.beginPath(), g.arc(17, 30, 5, 0, 7), g.moveTo(38, 30), g.arc(33, 30, 5, 0, 7), g.moveTo(17, 30), g.lineTo(26, 21), g.lineTo(33, 30), g.stroke(); }],
  },
  street: [['clear', 'N', 11.8, 1.2, 1], ...[-2.6, 1, 4.6, 8.2, 11.8].map((u) => ['bollard', 'N', u, 5.4])],
};

export const PORTRAITS = { '19_26': { 18006: cream, 24013: pale, 18005: dark, 23600: gate } };
