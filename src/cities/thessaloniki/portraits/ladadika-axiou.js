// Κουντουριώτου and Αξιού before Λαδάδικα, measured on panoramas of Saturday 8 August 2026 (mapillary 1356245562835226, 1592145625783561, 1448799737281566, 1397007795700949, 2873975762984377, 1077193464954003).
import { BIG, CAFE, CLOTHES, MARKET, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [-399, -238], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const FAN = [48, 36, (g, w, h) => { ground(g, w, h, '#dcdcd6'), (g.fillStyle = '#4a4c4c'), g.beginPath(), g.arc(w * 0.4, h / 2, h * 0.4, 0, 7), g.fill(), (g.fillStyle = '#8b8d8c'), g.beginPath(), g.arc(w * 0.4, h / 2, h * 0.12, 0, 7), g.fill(); }];
const cooler = (f, u, y, o) => [f, u, u + 0.85, y, y + 0.62, o, o + 0.36, 0xdededa], fan = (f, u, y, o) => [f, u + 0.02, u + 0.83, y + 0.02, y + 0.6, o + 0.38, 'fan'];

// ---- 4all under the concrete in the colour of sand
const SAND = 0xb3a67e, F0 = 7, FH = 2.8, BAY = 4.67, FLAT = 0xdcd8cc, IRON = 0x2f3336, RED = 0xc8281f;
/** Where a balcony stands out: at every other storey, and not at the same ones in the next bay. */
const out = (n, k) => (n * 2 + k) % 3 === 0;
const sand = {
  name: 'ladadika-axiou sand', at: AT, seed: 9920, levels: 9, gf: F0, fh: FH, back: 0, first: 9, paint: 0x4a463e, worn: 0.2,
  ring: [[28.2, 8.3, 1], [10.3, -6.7, 2], [20.1, -17.7, 0], [37.3, -1.4, 0]], frames: { S: { wall: 0 }, W: { wall: 1 } }, storeys: { 0: [[23.35, 'blind']], 1: [[14.73, 'blind', { tint: SAND }]] },
  plain: [['S', 0, 13.2, -0.8, F0, 0, 0x8c887c, 0.4], ['S', 13.2, null, -0.8, F0, 0, IRON], ['W', 0, null, -0.8, F0, 0, 0xc6b8a2, 0.4]],
  panes: [
    ...up(8, (k) => [...up(5, (n) => [['S', BAY * n + 0.5, BAY * (n + 1) - 0.45, F0 + FH * k + 1.05, F0 + FH * (k + 1) - 0.1, 0.05, BIG, OFFICE, 4, k + 1]]), ...[2.2, 6.4, 10.4].map((u) => ['W', u, u + 3, F0 + FH * k + 1.05, F0 + FH * k + 2.4, 0.05, BIG, OFFICE, 3, k + 1])]),
    ['S', 0.4, 4.3, 0.1, 3.1, 0.05, BIG, CAFE, 4], ['S', 5.3, 6.5, 0, 3, 0.05, BIG, SMALL, 1], ['S', 6.8, 8.7, 0.1, 2.9, 0.05, BIG, MARKET, 2], ['S', 10.3, 12.2, 0, 2.6, 0.05, BIG, OFFICE, 3], ['S', 9.8, 12.8, 4.7, 6.1, 0.05, BIG, OFFICE, 3], ['S', 0.4, 4.3, 4.1, 6, 0.05, BIG, OFFICE, 4], ['S', 5.3, 8.7, 4.6, 6.1, 0.05, BIG, OFFICE, 4],
    ['S', 15.7, 17.6, 0, 3.1, 0.05, BIG, MARKET, 2], ['S', 19.2, 22, 1.3, 3, 0.05, BIG, CAFE, 1], ['S', 13.95, 17.7, 5.15, 6.6, 0.05, BIG, OFFICE, 3], ['S', 18.5, 22.6, 5.15, 6.6, 0.05, BIG, OFFICE, 4],
    ['W', 9.4, 13.9, 0.1, 3.1, 0.05, BIG, CAFE, 5], ['W', 9.4, 13.9, 4.1, 6, 0.05, BIG, OFFICE, 5], ['W', 2, 7.6, 4.1, 6, 0.05, BIG, OFFICE, 5],
  ],
  boxes: [
    // two thin fins side by side between the bays
    ...up(6, (n) => [-0.33, 0.07].map((d) => { const u = Math.min(23.08, Math.max(0, BAY * n + d)); return ['S', u, u + 0.26, F0 + 0.4, F0 + 8 * FH + 1.2, 0, 1.25, SAND]; })),
    ...up(8, (k) => up(5, (n) => [['S', BAY * n + 0.42, BAY * (n + 1) - 0.4, F0 + FH * k + (k ? 0 : 0.55), F0 + FH * k + (out(n, k) && k ? 1.15 : 0.95), 0, k && out(n, k) ? 1.55 : 0.4, FLAT], ['S', BAY * n + 0.42, BAY * n + 1.05, F0 + FH * k + 1, F0 + FH * (k + 1), 0, 0.3, 0x9d9270]])),
    // over the shops each bay has a trough of rough concrete
    ...up(5, (n) => [['S', BAY * n + 0.15, BAY * (n + 1) - 0.12, F0 - 0.15, F0 + 0.55, 0, 1.75, 0xa3976f]]), ['W', 0, 14.73, F0 - 0.15, F0 + 0.5, 0, 0.8, 0xa3976f], ...up(8, (k) => [['W', 1.9, 13.6, F0 + FH * k + 0.55, F0 + FH * k + 1, 0, 0.12, FLAT]]), ...[0, 5.5, 9.7, 13.9].map((u) => ['W', u, u + 0.8, F0, F0 + 8 * FH + 1.2, 0, 0.3, SAND]), ['S', 0, 23.35, F0 + 8 * FH, F0 + 8 * FH + 1.1, -0.4, 0.2, SAND],
    ...[[0, 0.35], [4.35, 5.2], [8.8, 9.6], [12.6, 13.25]].map(([a, z]) => ['S', a, z, -0.4, F0, 0, 0.5, 0x8f8b80]), ['S', 9.6, 12.6, 3.3, 4.55, 0, 0.08, 0xe0dccf], ['S', 9.6, 10.25, -0.4, 3.3, 0, 0.1, 0xb9bab5], ['S', 12.25, 12.6, -0.4, 3.3, 0, 0.1, 0xb9bab5], ['S', 10.25, 12.25, 2.6, 3.3, 0, 0.1, 0xb9bab5], ['S', 9.65, 10.2, -0.2, 0.5, 0.3, 0.8, 0x8b8c88],
    ['S', 13.75, 23.1, 3.85, 5.1, 0, 0.3, 0x3a3e42], ['S', 13.7, 17.85, 3.7, 3.85, 0, 1.05, RED], ['S', 18.15, 23.1, 3.7, 3.85, 0, 1.05, RED], ['S', 13.7, 23.1, 3.6, 3.7, 0, 1, 0x222528], ['S', 17.65, 18.35, 3.1, F0, 0, 0.55, IRON], ['S', 22.7, 23.35, 3.1, F0, 0, 0.55, IRON], ...[[13.25, 13.75], [17.7, 18.3], [22.75, 23.35]].map(([a, z]) => ['S', a, z, 0, 3.15, 0, 0.6, RED]),
    ['S', 18.95, 22.1, 0, 1.25, 0, 0.35, 0x1c1d1f], ['S', 18.95, 22.1, 1.25, 1.32, 0, 0.5, 0xe6e4de], ['W', 13.95, 14.73, -0.4, F0, 0, 0.2, 0xcfbfa6], ['W', 8.6, 9.3, -0.4, F0, 0, 0.2, 0xcfbfa6], cooler('S', 5.2, 3.9, 0.35),
  ],
  cloths: [['S', -0.8, 4.6, 3.95, 1.5, 0.65, 0x3d3c39], ['W', 9, 14.73, 3.95, 1.5, 0.65, 0x3d3c39], ['S', 6.2, 8.85, 3.6, 1, 0.45, 0x2f6d52]],
  boards: [
    fan('S', 5.2, 3.9, 0.35), ['S', 6.45, 8.65, 3.75, 4.6, 0.55, 'green', 0.2], ['S', 6.2, 8.85, 2.92, 3.15, 1.05, 'site', 0.2], ['S', 0.8, 2.3, 0.6, 2.6, 0.08, 'menus', 0.3], ['S', 2.6, 4, 0.6, 2.6, 0.08, 'menus', 0.3], ['S', 4.45, 5.05, 1.7, 2.1, 0.52, 'water', 0.2], ['W', 10, 11.6, 0.6, 2.6, 0.08, 'menus', 0.3],
    ['S', 14.9, 15.95, 3.95, 5, 0.34, 'disc', 0.9], ['S', 20.2, 21.25, 3.95, 5, 0.34, 'disc', 0.9], ['S', 17, 19, 3.95, 5, 0.6, 'four', 0.9], ['S', 13.8, 15.65, 0, 3.1, 0.07, 'skater', 0.3], ['S', 18.35, 18.95, 0, 3.1, 0.07, 'shards', 0.3], ['S', 22.1, 22.7, 0, 3.1, 0.07, 'cup', 0.3], ['S', 19, 22, 0.05, 1.2, 0.38, 'coffee', 0.5], ...[[13.25, 13.75], [17.7, 18.3], [22.75, 23.35]].map(([a, z]) => ['S', a, z, 0, 3.15, 0.62, 'post', 0.4]),
  ],
  pictures: {
    fan: FAN, green: [240, 92, (g, w, h) => { ground(g, w, h, '#3b7a5b'), (g.strokeStyle = '#2b5c44'), (g.lineWidth = 5), g.strokeRect(2, 2, w - 4, h - 4), (g.fillStyle = '#6f9a72'), g.fillRect(w * 0.27, h / 2 - 1.5, w * 0.46, 3); }], site: plate(290, 25, '#2f6d52', [['www.apotontopomas.gr', 0.55, 'plain', 21, '#e4ede6']]),
    menus: [140, 180, (g, w, h) => { ground(g, w, h, '#2a2620'); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) (g.fillStyle = ['#d98a34', '#a8442c', '#e2cf9a', '#59727a'][(r * 2 + c * 3) % 4]), g.fillRect(8 + c * 43, 8 + r * 43, 36, 36), (g.fillStyle = '#2a2620'), g.fillRect(13 + c * 43, 14 + r * 43, 24, 5); }], water: plate(70, 46, '#d9c49c', [['ΥΔΡΟ', 0.52, 'thin', 22, '#4a4236']]),
    disc: [120, 120, (g, w, h) => { ground(g, w, h, '#3a3e42'), (g.fillStyle = '#d42a1f'), g.beginPath(), g.arc(60, 60, 58, 0, 7), g.fill(), says(g, '4all', 60, 62, 92, 'slab', 52, '#f4f1ec'); }],
    four: [230, 120, (g, w, h) => { ground(g, w, h, '#34383c'), says(g, '4all', w / 2 + 3, h * 0.55, w * 0.96, 'slab', 112, '#7c150f'), says(g, '4all', w / 2, h * 0.52, w * 0.96, 'slab', 112, '#e2301f'); }],
    skater: [185, 310, (g, w, h) => {
      ground(g, w, h, '#1b1c1e'), g.save(), g.beginPath(), g.rect(0, 0, 88, h), g.clip(); for (const [c, ...q] of [['#d42a1f', 0, 60, 60, 90, 30, 150], ['#e6e4e2', 30, 10, 88, 0, 88, 70, 50, 80], ['#6d6c70', 0, 0, 40, 20, 20, 70, 0, 50], ['#4d4b50', 88, 90, 88, 170, 40, 140], ['#e6e4e2', 0, 170, 26, 210, 0, 250], ['#6d6c70', 40, 160, 88, 190, 60, 250, 20, 220], ['#d42a1f', 10, 290, 88, 270, 88, 310, 0, 310]]) { (g.fillStyle = c), g.beginPath(); for (let k = 0; k < q.length; k += 2) g[k ? 'lineTo' : 'moveTo'](q[k], q[k + 1]); g.fill(); } g.restore();
      says(g, '4all', 136, 48, 60, 'brush', 26, '#d42a1f'), says(g, 'choices!', 136, 70, 74, 'brush', 24, '#d42a1f'), (g.strokeStyle = '#e8e6e2'), (g.lineWidth = 4), (g.lineJoin = 'round'), g.beginPath(), g.arc(130, 122, 9, 0, 7), g.moveTo(130, 134), g.lineTo(138, 164), g.lineTo(118, 180), g.lineTo(132, 204), g.moveTo(138, 164), g.lineTo(156, 178), g.lineTo(158, 204), g.moveTo(130, 142), g.lineTo(106, 138), g.lineTo(98, 122), g.moveTo(132, 142), g.lineTo(156, 146), g.lineTo(174, 128), g.moveTo(108, 218), g.lineTo(174, 206), g.stroke(), g.beginPath(), g.arc(120, 222, 4, 0, 7), g.arc(164, 214, 4, 0, 7), g.stroke();
    }],
    shards: [60, 310, (g, w, h) => { ground(g, w, h, '#4d4b50'), (g.fillStyle = '#d42a1f'), g.beginPath(), g.moveTo(0, 190), g.lineTo(60, 170), g.lineTo(60, 230), g.lineTo(10, 260), g.fill(), (g.fillStyle = '#8d8c90'), g.beginPath(), g.moveTo(0, 40), g.lineTo(60, 80), g.lineTo(30, 170), g.lineTo(0, 150), g.fill(), says(g, '4all', 30, 140, 50, 'slab', 24, '#e2dfda'); }],
    cup: [60, 310, (g, w, h) => { ground(g, w, h, '#a83a24'), (g.strokeStyle = '#e0b49a'), (g.lineWidth = 3), g.beginPath(), g.arc(30, 120, 11, 0, 7), g.moveTo(16, 140), g.lineTo(12, 210), g.lineTo(24, 280), g.moveTo(44, 140), g.lineTo(48, 210), g.lineTo(40, 280), g.moveTo(16, 140), g.lineTo(44, 140), g.stroke(), says(g, '4all', 30, 40, 48, 'slab', 24, '#f0ddd0'); }],
    coffee: [330, 125, (g, w, h) => { ground(g, w, h, '#1c1d1f'), (g.fillStyle = '#d42a1f'), g.fillRect(0, h - 14, w, 14), says(g, '4', 42, 72, 60, 'slab', 88, '#e2301f'), says(g, 'coffee', 132, 80, 120, 'slab', 44, '#e2301f'), (g.fillStyle = '#c9372f'), g.beginPath(), g.ellipse(286, 34, 24, 9, -0.2, 0, 7), g.fill(), says(g, 'NESCAFÉ', 284, 56, 66, 'plain', 17, '#f0eeea'); }],
    post: [60, 320, (g, w, h) => { ground(g, w, h, '#d42a1f'), says(g, '4all', 30, 42, 46, 'slab', 25, '#f4f1ec'), g.save(), g.translate(32, 184), g.rotate(-Math.PI / 2), says(g, 'καταστήματα ψιλικών', 0, 0, 220, 'round', 27, '#f4f1ec', 400), g.restore(); }],
  },
  street: [['clear', 'S', 15.8, 7.4, 1.5, 'tree'], ['clear', 'S', 6.3, 6.9, 1.5, 'tree'], ['basket', 'S', 13.4, 2.6], ['orange', 'S', 22.4, 3, 0.5]],
  glows: [['S', 2.3, 1.4, 3, 2, 1.7, 1], ['S', 7.7, 1.3, 2.8, 1.8, 2, 1.6], ['S', 16.5, 1.4, 3.2, 2.5, 2.3, 2], ['S', 20.6, 1.4, 3.2, 2.6, 2.1, 1.8], ['W', 11.6, 1.4, 3, 2, 1.7, 1]],
};

// ---- the car park that was never closed in: slabs and pillars, and the ramp that winds up over them
const RAW = 0xa39d8c, G0 = 4.1, GH = 3.3, C5 = up(6, (k) => [k * 4.72]);
const park = {
  name: 'ladadika-axiou park', at: AT, seed: 5999, levels: 5, gf: G0, fh: GH, back: 0, first: 9, paint: 0x1f1e1c, slab: [0.3, RAW],
  ring: [[7.2, -53.6, 2], [20.6, -32.7, 2], [3, -13.6, 1], [-14.7, -29.9, 2]], frames: { S: { wall: 2 }, E: { wall: 1 }, W: { wall: 3 } }, storeys: { 1: [[25.97, 'blind']], 2: [[24.06, 'blind']], 3: [[32.27, 'blind']] },
  plain: ['S', 'E', 'W'].map((f) => [f, 0, null, -0.8, G0, 0, 0x1b1a18]),
  boxes: [
    ...[['S', 24.06, 6], ['E', 25.97, 6], ['W', 32.27, 7]].flatMap(([f, len, n]) => [...up(5, (k) => [[f, -0.05, len + 0.05, G0 + GH * k - 0.45, G0 + GH * k + 0.6, 0, 0.55, RAW]]), ...up(n, (k) => { const u = (k * (len - 0.75)) / (n - 1); return [[f, u, u + 0.75, -0.6, G0 + 4 * GH + 0.6, 0, 0.7, 0xb0aa98]]; }), ...up(4, (k) => up(n - 1, (m) => { const w = (len - 0.75) / (n - 1); return [[f, m * w + 1.1, m * w + w - 0.3, G0 + GH * (k + 1) - 0.75, G0 + GH * (k + 1) - 0.45, 0.02, 0.1, 0x57534a]]; }))]),
    ['S', 11.4, 12.6, 17, 23.5, -5.8, -4.6, 0xb0aa98], ['S', 11.6, 15.6, 17.3, 20.5, -9, -4.6, RAW],
  ],
  rounds: [...up(4, (k) => [['S', 6.6, -6.2, 5.2, 17.7 + 2.95 * k, 18.6 + 2.95 * k, k % 2 ? 0xaba594 : 0xb3ad9b]]), ['S', 6.6, -6.2, 1, 17, 28, RAW]],
  rails: [['S', 0.5, 23.6, -0.1, 2, 0.9, 'bars', 0x8d8f8c], ['E', 0.5, 25.5, -0.1, 2, 0.9, 'bars', 0x8d8f8c]],
  boards: [['S', 4.9, 9.2, 0, 1.5, 1, 'boardup'], ...[[0, 'S', 6], [1, 'S', 15.5], [2, 'E', 5], [0, 'E', 15]].map(([k, f, u]) => [f, u, u + 2.8, G0 + GH * k + 0.75, G0 + GH * k + 1.9, 0.03, 'depth'])],
  pictures: { boardup: [260, 90, (g, w, h) => { ground(g, w, h, '#a9aeae'), (g.fillStyle = '#8b9192'); for (let x = 0; x < w; x += 9) g.fillRect(x, 0, 3, h); }], depth: [90, 40, (g, w, h) => { ground(g, w, h, '#1f1e1c'), (g.fillStyle = '#3b382f'), g.fillRect(38, 0, 10, h), (g.fillStyle = '#2d2b26'), g.fillRect(0, 26, w, 6); }] },
  street: [['orange', 'S', 6, 2.6, 1.1], ['orange', 'S', 18, 2.6, 0.9]],
};

// ---- the leather shop in white stone and brown glass
const LAP = 0xe3e0d8, BROWN = 0x2e2522, L0 = 7.1, LH = 2.85;
const lapel = {
  name: 'ladadika-axiou lapel', at: AT, seed: 1693, levels: 4, gf: L0, fh: LH, back: 0, first: 9, paint: LAP, slab: [0.2, LAP],
  ring: [[-7.5, 15.9, 1], [4.6, 27.2, 2], [-10.5, 43.2, 0], [-15.9, 48.7, 0], [-27.9, 37.5, 1]], frames: { N: { wall: 0 }, W: { wall: 4 }, E: { wall: 1 } }, storeys: { 0: [[16.56, 'blind']], 1: [[22, 'blind']], 4: [[29.7, 'blind']] },
  plain: [['N', 0, null, -0.8, L0, 0, LAP], ['W', 0, null, -0.8, L0, 0, LAP], ['E', 0, null, -0.8, L0, 0, LAP]],
  panes: [
    ['N', 0.75, 4.2, 0, 3.2, 0.05, BIG, OFFICE, 3], ['N', 5.15, 12, 0.1, 3.7, 0.05, BIG, CLOTHES, 4], ['N', 12.8, 14.8, 0.1, 3.7, 0.05, BIG, CLOTHES, 1],
    ...[[0.75, 4.2], [5.1, 7.4], [8, 12], [12.8, 15.4]].flatMap(([a, z]) => [['N', a + 0.1, z - 0.1, 7.5, 8.6, 0.09, BIG, OFFICE, 3, 1], ['N', a + 0.1, z - 0.1, 11.2, 12.3, 0.09, BIG, OFFICE, 3, 2], ['N', a + 0.1, z - 0.1, 13.7, 14.7, 0.09, BIG, OFFICE, 3, 3]]),
    ...up(5, (n) => [['W', 1.6 + 5.7 * n, 6.4 + 5.7 * n, 0.1, 3.6, 0.05, BIG, n ? OFFICE : CLOTHES, 3], ['W', 1.7 + 5.7 * n, 6.3 + 5.7 * n, 5.3, 6.5, 0.09, BIG, OFFICE, 4], ['W', 1.7 + 5.7 * n, 6.3 + 5.7 * n, 7.6, 8.6, 0.09, BIG, OFFICE, 4, 1], ['W', 1.7 + 5.7 * n, 6.3 + 5.7 * n, 11.2, 12.4, 0.09, BIG, OFFICE, 4, 2], ['W', 1.7 + 5.7 * n, 6.3 + 5.7 * n, 13.7, 14.6, 0.09, BIG, OFFICE, 4, 3]]),
    ...up(3, (n) => [6, 9, 12].map((y, k) => ['E', 2 + 6.6 * n, 5 + 6.6 * n, y, y + 1.4, 0.05, BIG, OFFICE, 3, k])),
  ],
  boxes: [
    // the glass and what is brown round it
    ['N', 0.7, 4.3, 3.2, 9, 0, 0.06, BROWN], ...[[5.05, 7.5], [7.95, 12.1], [12.75, 15.5]].map(([a, z]) => ['N', a, z, 7, 9, 0, 0.06, BROWN]), ...[[0.7, 4.3], [5.05, 7.5], [7.95, 12.1], [12.75, 15.5]].map(([a, z]) => ['N', a, z, 10.5, 14.9, 0, 0.06, BROWN]), ...up(5, (n) => [['W', 1.5 + 5.7 * n, 6.5 + 5.7 * n, 4.9, 9, 0, 0.06, BROWN], ['W', 1.5 + 5.7 * n, 6.5 + 5.7 * n, 10.5, 14.9, 0, 0.06, BROWN]]),
    ...[[0, 0.7], [4.3, 5.05], [7.5, 7.95], [12.1, 12.75], [15.5, 16.56]].map(([a, z]) => ['N', a, z, 6.9, 15.2, 0, 0.3, LAP]), ...[[0, 0.7], [4.3, 5.05], [12.1, 12.75], [14.9, 16.56]].map(([a, z]) => ['N', a, z, -0.4, 6.9, 0, 0.3, LAP]), ...up(6, (n) => [['W', 0.7 + 5.7 * n - 0.6, Math.min(29.7, 1.5 + 5.7 * n), -0.4, 15.2, 0, 0.3, LAP]]),
    // joints between the stones
    ...up(11, (k) => [[4.3, 5.05], [12.1, 12.75], [14.9, 16.56]].map(([a, z]) => ['N', a, z, 0.4 + 0.58 * k, 0.43 + 0.58 * k, 0.3, 0.31, 0xa9a69e])),
    ['N', -0.45, 16.9, 9, 10.45, 0, 0.6, 0xc9ccd4], ['W', -0.45, 29.7, 9, 10.45, 0, 0.6, 0xc9ccd4], ['N', 0, 16.56, 14.9, 16, -0.3, 0.35, LAP], ['W', 0, 29.7, 14.9, 16, -0.3, 0.35, LAP], ['N', 4.85, 16.2, 4.1, 5.35, 0.3, 0.7, 0x17181a], ['W', 0.2, 6.8, 4.1, 4.9, 0.3, 0.5, 0x17181a],
  ],
  boards: [
    ['N', 4.85, 16.2, 4.1, 5.35, 0.72, 'lapel', 0.5], ['N', 5.1, 7.4, 5.35, 6.7, 0.05, 'dark'], ['N', 12.8, 14.85, 5.35, 6.7, 0.05, 'dark'], ['N', 7.7, 12.4, 5.35, 6.95, 0.32, 'arch'], ['N', 0.75, 4.25, 12.4, 14.9, 0.08, 'round'],
    ['N', 5.2, 7.7, 9.15, 10.3, 0.62, 'nn', 0.6], ['W', 1.8, 4.3, 9.15, 10.3, 0.62, 'nn', 0.6], ['W', 0.3, 6.7, 4.15, 4.85, 0.52, 'side', 0.3],
  ],
  pictures: {
    lapel: [700, 77, (g, w, h) => { ground(g, w, h, '#17181a'), says(g, 'LEATHER', 66, 22, 112, 'round', 26, '#c9b77e'), says(g, 'КОЖА', 50, 54, 80, 'round', 26, '#c9b77e'), says(g, 'LAPEL', 290, 40, 210, 'didot', 74, '#eceae4'), says(g, 'ΔΕΡΜΑΤΙΝΑ', 606, 48, 160, 'round', 30, '#c9b77e'); }],
    dark: plate(60, 40, '#1a1a1b', [['', 0.5, 'plain', 8, '#1a1a1b']]),
    arch: [300, 102, (g, w, h) => { ground(g, w, h, '#d9d6ce'), (g.strokeStyle = '#a9a69e'), (g.lineWidth = 2); for (let k = 1; k < 10; k++) { const a = (k * Math.PI) / 10; g.beginPath(), g.moveTo(w / 2, h + 20), g.lineTo(w / 2 - 260 * Math.cos(a), h + 20 - 200 * Math.sin(a)), g.stroke(); } (g.fillStyle = '#060607'), g.beginPath(), g.ellipse(w / 2, h, 134, 84, 0, Math.PI, 0), g.fill(); }],
    round: [180, 130, (g, w, h) => { ground(g, w, h, '#d9d6ce'), (g.fillStyle = '#2e2522'), g.beginPath(), g.moveTo(8, h), g.lineTo(8, 90), g.arc(90, 90, 82, Math.PI, 0), g.lineTo(172, h), g.fill(), (g.fillStyle = '#7d8a92'), g.fillRect(24, 74, 60, 40), g.fillRect(96, 74, 60, 40), (g.fillStyle = '#2e2522'), g.fillRect(58, 70, 5, 50), g.fillRect(118, 70, 5, 50); }],
    nn: [220, 100, (g, w, h) => { ground(g, w, h, '#c9ccd4'), (g.fillStyle = '#e8702a'), g.beginPath(), g.arc(52, 50, 38, 0, 7), g.fill(), (g.strokeStyle = '#f4efe8'), (g.lineWidth = 9), g.beginPath(), g.moveTo(38, 68), g.lineTo(38, 34), g.lineTo(66, 66), g.lineTo(66, 32), g.stroke(), says(g, 'NN', 142, 52, 80, 'wide', 38, '#4a4c50'); }],
    side: plate(400, 44, '#17181a', [['LAPEL', 0.55, 'didot', 36, '#eceae4']]),
  },
  glows: [['N', 8.5, 1.4, 3.4, 2.4, 2.1, 1.7], ['N', 13.8, 1.4, 2.8, 2, 1.8, 1.4]],
};

// ---- the brokers' offices over the tacos
const PEACH = 0xd3bd97, B0 = 7.1, BH = 2.75, MB = [0.15, 3.55, 7.1, 10.65, 14.2, 17.5], CREAM = 0xe4e1d6;
const HUM = [[1.2, 0], [4.3, 0], [13.4, 0], [2.6, 1], [7.6, 1], [10.2, 2], [4.8, 3], [11.2, 4], [15.6, 4], [5, 5], [13.8, 6], [16.4, 6], [8.8, 7], [6.3, 5], [2.4, 6]];
const tacos = {
  name: 'ladadika-axiou tacos', at: AT, seed: 30966, levels: 9, gf: B0, fh: BH, back: 0, first: 9, paint: PEACH, worn: 0.45,
  ring: [[55.3, 7.2, 2], [41.6, 20.1, 1], [28.2, 8.3, 0], [35.7, 0.4, 2], [37.6, 2.4, 2], [39.9, 0.3, 2], [41.3, 1.8, 2], [45.9, -2.5, 0]], frames: { S: { wall: 1 }, E: { wall: 0 } }, storeys: { 0: [[18.82, 'blind']], 1: [[17.86, 'blind']] },
  plain: [['S', 0, null, -0.8, B0, 0, CREAM], ['E', 0, null, -0.8, B0, 0, CREAM]],
  panes: [
    ...up(8, (k) => [...up(5, (n) => [['S', MB[n] + 0.35, MB[n + 1] - 0.05, B0 + BH * k + 0.65, B0 + BH * k + 2.3, 0.04, BIG, OFFICE, 4, k + 1]]), ...up(5, (n) => [['E', 0.5 + 3.7 * n, 3.7 + 3.7 * n, B0 + BH * k + 0.65, B0 + BH * k + 2.3, 0.04, BIG, OFFICE, 4, k + 1]])]),
    ['S', 1, 3.9, 0, 3.3, 0.05, BIG, OFFICE, 4], ['S', 8, 10.8, 0.1, 3.4, 0.05, BIG, SMALL, 3], ['S', 11.4, 14.4, 1, 3.1, 0.05, BIG, CAFE, 3], ['S', 15, 17.55, 1, 3.1, 0.05, BIG, CAFE, 3], ['S', 0.5, 3.8, 4.7, 6.1, 0.05, BIG, OFFICE, 3], ['S', 4.6, 7.4, 4.7, 6.1, 0.05, BIG, OFFICE, 2], ['S', 8.2, 17.4, 4.7, 6.1, 0.05, BIG, OFFICE, 11],
    ['E', 0.6, 5, 0.4, 3.1, 0.05, BIG, CAFE, 4], ['E', 5.6, 10, 0.4, 3.1, 0.05, BIG, CAFE, 4], ['E', 11, 18, 4.7, 6.1, 0.05, BIG, OFFICE, 7], ['E', 11, 18, 0.2, 3.1, 0.05, BIG, CAFE, 5],
  ],
  boxes: [
    ...MB.map((u) => ['S', u, u + 0.3, B0, B0 + 8 * BH, 0, 0.35, 0xdac6a2]), ...up(6, (n) => [['E', Math.min(18.5, 3.7 * n + 0.1), Math.min(18.82, 3.7 * n + 0.42), B0, B0 + 8 * BH, 0, 0.3, 0xdac6a2]]), ...up(9, (k) => [['S', 0, 17.86, B0 + BH * k - 0.22, B0 + BH * k + 0.12, 0, 0.4, 0xdac6a2], ['E', 0, 18.82, B0 + BH * k - 0.22, B0 + BH * k + 0.12, 0, 0.35, 0xdac6a2]]),
    ['S', 0, 18.4, 6.2, 6.95, 0, 0.55, 0xd9c7a4], ['E', -0.5, 18.82, 6.2, 6.95, 0, 0.55, 0xd9c7a4], ['S', 0, 18.4, 4, 4.6, 0, 0.6, 0xe9e7e0], ['E', -0.5, 18.82, 4, 4.6, 0, 0.6, 0xe9e7e0],
    ['S', 0, 0.95, -0.4, 4, 0, 0.1, 0x2b2c2c], ['S', 3.95, 4.5, -0.4, 4, 0, 0.3, 0xeceae4], ['S', 7.2, 7.85, -0.4, 4, 0, 0.3, 0xeceae4], ['S', 10.85, 11.35, -0.4, 4, 0, 0.3, 0xeceae4], ['S', 14.45, 14.95, -0.4, 4, 0, 0.3, 0xeceae4], ['S', 17.6, 17.86, -0.4, 4, 0, 0.3, 0xeceae4], ['S', 4.45, 7.25, -0.4, 0.25, 0, 0.2, 0x26392e], ['S', 11.35, 17.6, -0.4, 0.3, 0, 0.2, 0xe0ddd2], ['S', 7.9, 10.8, 3.45, 4.35, 0.3, 0.75, 0x6a2620],
    ...HUM.map(([u, k]) => cooler('S', u, B0 + BH * k + 0.1, 0.3)),
  ],
  cloths: [['S', 11, 18.6, 4.05, 1.3, 0.55, 0xb9aa8c, 0.6], ['E', 0, 10.4, 4.05, 1.3, 0.55, 0xb9aa8c, 0.6]],
  boards: [
    ...HUM.map(([u, k]) => fan('S', u, B0 + BH * k + 0.1, 0.3)), ['S', 0.3, 4.4, 6.27, 6.9, 0.58, 'club', 0.1], ['S', 12, 16.4, 6.27, 6.9, 0.58, 'thess', 0.1],
    ['S', 4.5, 7.2, 0.25, 3.7, 0.06, 'cactus', 0.4], ['S', 7.95, 10.75, 3.5, 4.3, 0.78, 'gifts', 0.1], ['S', 11.4, 14.4, 0.3, 1.05, 0.08, 'film', 0.1], ['S', 15, 17.55, 0.3, 1.05, 0.08, 'film', 0.1], ['S', 14.48, 14.92, 1.9, 2.7, 0.33, 'plaque', 0.7], ['S', 17.4, 18.2, 3.28, 3.48, 1.93, 'altos', 0.1],
  ],
  pictures: {
    fan: FAN,
    club: [330, 50, (g, w, h) => { ground(g, w, h, '#d2c09c'), [...'ΣΥΛΛΟΓΟΣ'].forEach((c, k) => { says(g, c, 32 + k * 38, 28, 34, 'plain', 38, '#8c4a24'), says(g, c, 30 + k * 38, 25, 34, 'plain', 38, '#c4703a'); }); }],
    thess: [350, 50, (g, w, h) => { ground(g, w, h, '#d2c09c'), [...'ΘΕΣ-ΝΙΚΗΣ'].forEach((c, k) => { says(g, c, 30 + k * 36.5, 28, 34, 'plain', 38, '#8c4a24'), says(g, c, 28 + k * 36.5, 25, 34, 'plain', 38, '#c4703a'); }); }],
    cactus: [240, 306, (g, w, h) => {
      ground(g, w, h, '#22362c'), (g.fillStyle = '#c9dadb'), g.fillRect(8, 8, w - 16, 48); for (const x of [8, 66, 124, 182]) g.fillRect(x, 66, 50, h - 72);
      for (const [x, y, r] of [[62, 10, 15], [120, 120, 14], [116, 214, 12]]) { (g.fillStyle = '#2f7a42'), g.beginPath(), g.arc(x, y + r, r, Math.PI, 0), g.lineTo(x + r, h - 6), g.lineTo(x - r, h - 6), g.fill(), (g.strokeStyle = '#a5cf9a'), (g.lineWidth = 2); for (const d of [-0.5, 0, 0.5]) g.beginPath(), g.moveTo(x + d * r, y + 6), g.lineTo(x + d * r, h - 8), g.stroke(); }
      (g.fillStyle = '#22362c'); for (const x of [58, 116, 174]) g.fillRect(x, 58, 8, h); says(g, 'Tacos', 150, 28, 96, 'brush', 42, '#20302a'), (g.fillStyle = '#20302a'), g.fillRect(118, 46, 60, 3);
    }],
    // the tree hides half of its words
    gifts: [240, 70, (g, w, h) => { ground(g, w, h, '#6a2620'), (g.fillStyle = '#b08a80'); for (const [x, y, l] of [[24, 18, 110], [150, 18, 60], [70, 40, 100]]) for (let k = 0; k < l; k += 18) g.fillRect(x + k, y - 6, 11, 12); }],
    film: [270, 68, (g, w, h) => { ground(g, w, h, '#aab7bb'), (g.fillStyle = '#2c4a3a'), g.fillRect(0, 26, w, 16), g.beginPath(), g.arc(w * 0.62, 34, 24, 0, 7), g.fill(), (g.fillStyle = '#23272a'); for (const x of [0, 88, 178, 266]) g.fillRect(x, 0, 4, h); }],
    plaque: [44, 80, (g, w, h) => { ground(g, w, h, '#7a3524'), (g.strokeStyle = '#f0d8c0'), (g.lineWidth = 2.5), g.beginPath(), g.arc(22, 26, 5, 0, 7), g.moveTo(22, 31), g.lineTo(22, 48), g.moveTo(10, 56), g.quadraticCurveTo(22, 44, 34, 56), g.stroke(), (g.fillStyle = '#f0d8c0'), g.fillRect(8, 9, 28, 4), g.fillRect(8, 66, 28, 4); }],
    altos: plate(90, 22, '#b9aa8c', [['ALTOS', 0.55, 'wide', 15, '#3a3730']]),
  },
  street: [['mulberry', 'S', 3.4, 3, 0.7], ['plane', 'S', 10, 3.6, 0.6]],
  glows: [['S', 5.8, 1.3, 2.8, 1.9, 2, 1.8], ['S', 9.4, 1.3, 2.8, 2, 1.8, 1.4], ['S', 13, 1.4, 3, 2.4, 1.9, 1.3], ['S', 16.3, 1.4, 3, 2.4, 1.9, 1.3], ['E', 5, 1.4, 3.2, 2.3, 1.8, 1.2]],
};

export const PORTRAITS = { '19_26': { 9920: sand, 1693: lapel, 30966: tacos }, '19_25': { 5999: park } };
