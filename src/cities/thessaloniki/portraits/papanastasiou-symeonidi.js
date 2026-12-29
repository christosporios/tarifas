// Παπαναστασίου and Συμεωνίδη, measured on panoramas of Thursday 22 October 2026 (mapillary 1136622085720677, 953586560732525, 1578244984057866, 1828493015271294, 29298283633109374).
import { BAKERY, BIG, CAFE, CLOTHES, OFFICE, PHARMACY, SMALL, entrance, ground, plate, says } from './draw.js';

const up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat(), all = (...ps) => { const o = {}; for (const p of ps) for (const [k, v] of Object.entries(p)) o[k] = [...(o[k] || []), ...v]; return o; };
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Storeys of flats from u0 to u1, each with a balcony out before it. at: the middles of the doors, blind: colour of the roller shutters, that hang at different heights. The game's own flats would throw dice for brick or stone. */
const flats = (f, u0, u1, n, y, fh, { out = 1.2, slab, rail = 'bars', iron, high = 0.9, at, blind = 0xd8d4c8, wide = 1.5, tall = 2.2, seed = 7, thick = 0.22 }) => { const r = dice(seed), F = (k) => y + fh * k; return {
  boxes: up(n, (k) => [[f, u0, u1, F(k) - thick, F(k), 0, out, slab], ...(rail === 'wall' ? [[f, u0, u1, F(k), F(k) + high, out - 0.12, out, iron], [f, u0, u0 + 0.1, F(k), F(k) + high, 0, out - 0.12, iron], [f, u1 - 0.1, u1, F(k), F(k) + high, 0, out - 0.12, iron]] : [[f, u0, u1, F(k) + high, F(k) + high + 0.05, out - 0.08, out - 0.02, iron], [f, u0, u0 + 0.04, F(k), F(k) + high, 0, out - 0.05, iron], [f, u1 - 0.04, u1, F(k), F(k) + high, 0, out - 0.05, iron]]),
    ...at.map((u) => [f, u - wide / 2, u + wide / 2, F(k) + tall - tall * (0.12 + 0.75 * r() ** 2), F(k) + tall + 0.05, 0.05, 0.1, blind])]),
  rails: rail === 'wall' ? [] : up(n, (k) => [[f, u0, u1, F(k), high, out - 0.05, rail, iron]]), panes: up(n, (k) => at.map((u) => [f, u - wide / 2, u + wide / 2, F(k) + 0.05, F(k) + tall, 0.04, BIG, 0, 1, k + 1])) }; };
/** A shop window with its frame, open and lit. */
const shop = (f, a, z, room, { n = 2, h = 2.9, low = 0.12, frame = 0x2b2c2e, o = 0.05, warm = [2.3, 2, 1.6] } = {}) => ({
  panes: [[f, a, z, low, h, o, BIG, room, n]], boxes: [[f, a - 0.08, a, -0.3, h + 0.08, o, o + 0.1, frame], [f, z, z + 0.08, -0.3, h + 0.08, o, o + 0.1, frame], [f, a, z, h, h + 0.08, o, o + 0.1, frame], [f, a, z, -0.3, low, o, o + 0.1, frame], ...up(n - 1, (k) => [[f, a + ((z - a) * (k + 1)) / n - 0.04, a + ((z - a) * (k + 1)) / n + 0.04, low, h, o, o + 0.08, frame]])],
  glows: [[f, (a + z) / 2, 1.2, 2.6, ...warm]] });
const AT = [1568, 1633];
const scrawl = (back, inks, s) => [340, 90, (g, w, h) => { ground(g, w, h, back); const r = dice(s); inks.forEach((c, k) => { (g.strokeStyle = c), (g.lineWidth = 4 + 5 * r()), g.beginPath(); const x = 14 + (k * (w - 60)) / inks.length; g.moveTo(x, h * (0.3 + 0.5 * r())); for (let q = 1; q < 6; q++) g.quadraticCurveTo(x + q * 16 * r(), h * r(), x + q * 13, h * (0.25 + 0.6 * r())); g.stroke(); }); }];

// ---- the corner house: Mon Kool Oor in white and yellow, and the bakery ΕΦΕΣΣΟΥ behind rounded windows in dark grey
const M0 = 4.6, M1 = 3, PUTTY = 0xd9cfb9, STONE = 0x5f5c59;
/** Parapets in thick bands with a dark slot in them, as this house has them on both streets. */
const bands = (f, a, z, n, s) => ({
  boxes: up(n, (k) => { const y = M0 + M1 * k, d = k % 2 ? 0.5 : 0; return [[f, a, z, y - 0.3, y + 0.05, 0, 1.45, PUTTY], [f, a, z, y + 0.05, y + 0.4, 1.3, 1.45, PUTTY], [f, a + 0.9 + d, z - 0.7, y + 0.42, y + 0.9, 1.34, 1.42, 0x33302d], [f, a + 0.9 + d, z - 0.7, y + 0.9, y + 0.97, 1.3, 1.45, 0xc9c2b2], [f, a, a + 0.9 + d, y + 0.4, y + 0.75, 1.1, 1.45, PUTTY]]; }),
  cloths: up(n - 1, (k) => (k % 2 === s ? [[f, a + 1, z - 1.2, M0 + M1 * (k + 1) - 0.35, 1.7, 0.75, 0xb7b3aa]] : [])),
});
const arch = (f, a, z) => ({ ...shop(f, a, z, BAKERY, { n: Math.max(1, Math.round((z - a) / 1.7)), h: 2.75, low: 0.35, frame: 0x222222 }) });
const fan = (wide) => [Math.round(wide * 60), 78, (g, w, h) => { ground(g, w, h, '#5f5c59'), (g.fillStyle = '#2a2a2a'), g.beginPath(), g.moveTo(0, h), g.quadraticCurveTo(2, 4, 58, 3), g.lineTo(w - 58, 3), g.quadraticCurveTo(w - 2, 4, w, h), g.fill(), (g.fillStyle = '#a9a89a'), g.beginPath(), g.moveTo(9, h), g.quadraticCurveTo(12, 12, 62, 11), g.lineTo(w - 62, 11), g.quadraticCurveTo(w - 12, 12, w - 9, h), g.fill(), (g.fillStyle = '#2a2a2a'); for (let x = 20; x < w; x += 24) g.fillRect(x, 8, 2, h); g.fillRect(0, 44, w, 2); (g.fillStyle = '#1d1c1b'), g.beginPath(), g.arc(w / 2, 44, 28, 0, 7), g.fill(), (g.strokeStyle = '#dcd8d0'), (g.lineWidth = 3), g.beginPath(), g.arc(w / 2, 44, 24, 0, 7), g.stroke(), (g.fillStyle = '#dcd8d0'), g.beginPath(), g.ellipse(w / 2, 40, 7, 10, 0, 0, 7), g.fill(), g.fillRect(w / 2 - 10, 52, 20, 9); }];
const cakes = {
  name: 'papanastasiou-symeonidi cakes', at: AT, seed: 20821, levels: 7, gf: M0, fh: M1, back: 1, first: 9, paint: 0xcfc3aa,
  ring: [[13.8, -33.1, 0], [21, -24.1, 1], [5.7, -12.3, 1], [-2, -21, 2]], frames: { S: { wall: 2 }, E: { wall: 1 } }, storeys: { 1: [[19.32, 'blind']], 2: [[11.62, 'blind']] },
  plain: [['S', 0, 6.9, -0.8, M0, 0, 0xf0eee6], ['S', 6.9, null, -0.8, M0, 0, STONE], ['E', 0, null, -0.8, M0, 0, STONE]],
  ...all(bands('S', 0.8, 11.9, 6, 1), bands('E', -0.3, 19, 6, 0), shop('S', 2.6, 6.5, BAKERY, { n: 3, h: 2.95, low: 0.9, frame: 0xd8b92f, warm: [2.6, 2.3, 1.7] }), arch('S', 7.6, 11), arch('E', 0.6, 5.8), arch('E', 7, 10), arch('E', 11.2, 14.2), arch('E', 15.4, 18.6), {
    panes: up(6, (k) => [...[2.4, 5.8, 9.2].map((u) => ['S', u - 0.9, u + 0.9, M0 + M1 * k + 0.1, M0 + M1 * k + 2.25, 0.05, BIG, 0, 1, k + 1]), ...[1.8, 5.6, 9.4, 13.2, 17].map((u) => ['E', u - 0.9, u + 0.9, M0 + M1 * k + 0.1, M0 + M1 * k + 2.25, 0.05, BIG, 0, 1, k + 1])]),
    boxes: [['S', 0, 6.9, 4.2, M0, 0, 0.35, 0x8b867c], ['S', 6.6, 6.95, -0.6, 4.2, 0, 0.2, 0xe5c02c], ['S', 2.2, 2.45, -0.6, 4.2, 0, 0.2, 0xe5c02c], ['S', 0, 0.35, -0.6, 4.2, 0, 0.3, 0x55585c], ...[['S', 7.5, 11.1], ['E', 0.5, 5.9], ['E', 6.9, 10.1], ['E', 11.1, 14.3], ['E', 15.3, 18.7]].map(([f, a, z]) => [f, a, z, 2.83, 3.3, 0.05, 0.22, 0x232222])],
    cloths: [['S', 0.4, 6.8, 4.3, 1.3, 0.5, 0xe8bf2e], ['S', 7.4, 11.4, 2.85, 1.2, 0.35, 0x8c7466]],
    boards: [
      ['S', 0.4, 2.2, 0, 3.9, 0.06, 'smile', 0.4], ['S', 3, 6.2, 3.05, 4, 0.07, 'dots', 0.3], ['S', 7.6, 11, 2.86, 3.28, 0.24, 'name', 0.5], ['E', 0.6, 5.8, 2.86, 3.28, 0.24, 'name', 0.5], ['E', 7, 10, 2.86, 3.28, 0.24, 'short', 0.4], ['E', 11.2, 14.2, 2.86, 3.28, 0.24, 'name', 0.5], ['E', 15.4, 18.6, 2.86, 3.28, 0.24, 'name', 0.5],
      ['S', 7.5, 11.1, 3.3, 4.55, 0.06, 'fan'], ['E', 0.5, 5.9, 3.3, 4.55, 0.06, 'wide'], ['E', 6.9, 10.1, 3.3, 4.55, 0.06, 'fan'], ['E', 11.1, 14.3, 3.3, 4.55, 0.06, 'fan'], ['E', 15.3, 18.7, 3.3, 4.55, 0.06, 'fan'],
    ],
  }),
  pictures: {
    smile: [180, 390, (g, w, h) => { ground(g, w, h, '#f3f2ec'), (g.fillStyle = '#efc52f'); for (const [x, y, r] of [[34, 36, 15], [14, 190, 30], [40, 330, 18], [170, 352, 22], [122, 232, 46]]) g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(); says(g, 'MON', 96, 72, 90, 'round', 40, '#1f1e1c', 800), says(g, 'KOOL', 104, 108, 100, 'round', 40, '#1f1e1c', 800), says(g, 'OOR', 116, 144, 80, 'round', 40, '#1f1e1c', 800), (g.strokeStyle = '#1f1e1c'), (g.lineWidth = 5), g.beginPath(), g.arc(106, 222, 8, 0, 7), g.moveTo(148, 216), g.arc(140, 216, 8, 0, 7), g.moveTo(144, 244), g.arc(122, 240, 22, 0.2, 2.6), g.stroke(); }],
    dots: [320, 95, (g, w, h) => { ground(g, w, h, '#f3f2ec'), (g.fillStyle = '#efc52f'); for (const [x, y, r] of [[40, 30, 26], [286, 70, 34], [120, 84, 14]]) g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(); says(g, 'MON KOOL', w / 2, 34, 170, 'round', 32, '#1f1e1c', 800), says(g, 'OOR', w / 2, 68, 100, 'round', 32, '#1f1e1c', 800); }],
    name: [440, 46, (g, w, h) => { ground(g, w, h, '#232222'), says(g, 'Bakery', w * 0.2, h * 0.54, 110, 'plain', 31, '#f0eee8', 700), says(g, 'ΕΦΕΣΣΟΥ', w * 0.52, h * 0.54, 140, 'plain', 31, '#f0eee8', 700), says(g, 'Cafe', w * 0.82, h * 0.54, 80, 'plain', 31, '#f0eee8', 700); }],
    short: plate(260, 46, '#232222', [['ΕΦΕΣΣΟΥ', 0.54, 'plain', 31, '#f0eee8']]), fan: fan(3.4), wide: fan(5.4),
  },
};

// ---- the narrow house with orange awnings, ochre walls to both sides, and ΟΠΑΠ
const narrow = {
  name: 'papanastasiou-symeonidi narrow', at: AT, seed: 20820, levels: 5, gf: 4, fh: 3, back: 0, first: 9, paint: 0xcbb283, worn: 0.35,
  ring: [[6.4, -42.5, 0], [12, -35.5, 2], [-3.4, -23.5, 1], [-9.2, -30.2, 0]], frames: { S: { wall: 2 } }, storeys: { 2: [[8.86, 'blind', { tint: 0xe1dac8 }]] },
  plain: [['S', 0, null, -0.8, 4, 0, 0xa9a59c]],
  ...all(shop('S', 0.7, 3.3, CLOTHES, { n: 2, h: 2.8 }), entrance('S', 3.9, 5.1, 2.7, { wood: 0x4b3a30, jamb: 0xb9b4a8, leaves: 1 }), shop('S', 5.6, 8.5, SMALL, { n: 2, h: 2.8, frame: 0x1f2a38 }), flats('S', 0.2, 8.4, 4, 4, 3, { out: 1.3, slab: 0xe5dfd0, iron: 0x8f8a80, at: [1.6, 4.4, 7.2], blind: 0xcdbfa6, seed: 3 }), {
    cloths: [['S', 0.3, 3.6, 3.75, 1.5, 0.6, 0xd9d6cc], ['S', 5.4, 8.7, 3.9, 1.3, 0.95, 0x2f66a5], ['S', 0.4, 4, 9.6, 1.6, 0.6, 0xb9614b], ['S', 4.2, 8.2, 9.6, 1.6, 0.7, 0xc27a5e], ['S', 0.4, 4.4, 12.6, 1.6, 0.6, 0xb9614b], ['S', 4.4, 8.2, 15.6, 1.6, 0.6, 0xdcd8cc]],
    boxes: [['S', 0, 8.86, 15.9, 16.2, 0, 1.3, 0xe5dfd0], ['S', 8.5, 8.86, 0, 16, 0, 0.05, 0xe6cf9a]],
    boards: [['S', 5.7, 8.4, 3.05, 3.8, 1, 'opap', 0.6, 'cloth'], ['S', 1.2, 2.6, 2.35, 2.7, 0.18, 'neon', 0.9]],
  }),
  pictures: { opap: [270, 90, (g, w, h) => { ground(g, w, h, '#2f66a5'), (g.fillStyle = '#e8622f'), g.beginPath(), g.moveTo(30, 66), g.lineTo(52, 24), g.lineTo(74, 66), g.fill(), says(g, 'οπαπ', 172, 44, 165, 'round', 62, '#eef3f8', 700); }], neon: [140, 34, (g, w, h) => { ground(g, w, h, '#1c1314'), (g.fillStyle = '#ff3a33'); for (let x = 12; x < 126; x += 15) g.fillRect(x, 10 + (x % 4), 9, 5), g.fillRect(x + (x % 3) * 2, 15, 4, 10); }] },
};

// ---- the white flats with grey edges: THESS BRAND and the crêperie
const brand = {
  name: 'papanastasiou-symeonidi brand', at: AT, seed: 20819, levels: 7, gf: 3.9, fh: 3, back: 1, first: 9, paint: 0xdfe0de,
  ring: [[-22.1, -44.9, 0], [-11.5, -53.2, 2], [-10.6, -52.1, 2], [-9.2, -53, 2], [-8, -52.3, 2], [-5.2, -53.9, 2], [6.3, -55.6, 2], [9.6, -52.2, 2], [6.5, -49.8, 2], [7.2, -49, 2], [3.9, -46.4, 2], [3.2, -47.3, 2], [0.7, -45.3, 2], [3, -41.8, 2], [-1.5, -38.1, 2], [-0.3, -37, 0], [-9.2, -30.2, 1]], frames: { S: { wall: 16 } }, storeys: { 16: [[17.2, 'blind'], [19.56, 'blind', { tint: 0xcbb283 }]] },
  plain: [['S', 0, 17.2, -0.8, 3.9, 0, 0xe4e3df], ['S', 17.2, null, -0.8, 3.9, 0, 0x5c574e]],
  ...all(shop('S', 0.5, 2.6, SMALL, { n: 1, h: 2.8 }), shop('S', 3.6, 6.2, CLOTHES, { n: 1, h: 2.7, low: 0.3 }), shop('S', 7.3, 10, CLOTHES, { n: 2, h: 3, low: 0.06, frame: 0x1f1f20 }), shop('S', 10.9, 13.4, CLOTHES, { n: 1, h: 2.7, low: 0.3 }), shop('S', 14, 16.9, CAFE, { n: 2, h: 2.6, low: 0.9 }), flats('S', 0, 17, 6, 3.9, 3, { out: 1.35, slab: 0xb7bfc4, iron: 0xd8dadb, at: [1.6, 4.8, 8, 11.2, 14.8], blind: 0xe6e6e2, seed: 41 }), {
    boxes: [['S', 0, 17.4, 3.55, 3.9, 0, 1.5, 0xa9b3b9], ['S', 14, 16.9, 0, 0.85, 0.06, 0.16, 0xb48a52], ['S', 17.4, 19.4, -0.4, 2.1, 0, 0.12, 0x35322f], ['S', 0, 0.2, 3.9, 21.5, 0, 0.12, 0xc3c9cc], ['S', 17, 17.25, -0.6, 21.8, -0.2, 0.15, 0xd8d9d6]],
    cloths: [['S', 13.7, 17.2, 3.4, 1.1, 0.3, 0xdcd9d0], ['S', 6.6, 11.4, 6.75, 1.5, 0.5, 0x3a6fa3], ['S', 11.8, 15.6, 6.75, 1.4, 0.45, 0x3c4656], ['S', 5.6, 11, 9.7, 1.7, 0.7, 0xd4d2ca], ['S', 11.1, 16.6, 9.7, 1.7, 0.7, 0xd4d2ca], ['S', 1, 5.6, 6.75, 1.5, 0.6, 0xc6c6c0]],
    boards: [['S', 3.3, 6.6, 2.85, 3.5, 0.09, 'thess', 0.5], ['S', 10.6, 13.6, 2.85, 3.5, 0.09, 'thess', 0.5], ['S', 6.55, 7.05, 0.2, 2.8, 0.07, 'men', 0.2], ['S', 10.2, 10.7, 0.2, 2.8, 0.07, 'gyn', 0.2], ['S', 14, 16.8, 3.12, 3.3, 1.13, 'crepes', 0.4], ['S', 17.9, 18.9, 0.3, 1.9, 0.14, 'poster']],
  }),
  pictures: {
    thess: [330, 65, (g, w, h) => { ground(g, w, h, '#e9e8e4'), says(g, 'THESS', 78, 26, 120, 'plain', 32, '#26282a', 700), says(g, 'BRAND', 250, 26, 130, 'plain', 32, '#26282a', 700), (g.strokeStyle = '#3a3c3e'), (g.lineWidth = 4), g.beginPath(), g.arc(163, 24, 15, 0, 7), g.stroke(), says(g, 'MEN & WOMEN', 165, 54, 120, 'plain', 14, '#26282a', 700), says(g, 'OUTLET', 285, 54, 60, 'plain', 14, '#b8322e', 700); }],
    men: [44, 230, (g, w, h) => { ground(g, w, h, '#e9e8e4'); [...'MEN'].forEach((c, k) => says(g, c, 22, 22 + k * 24, 36, 'plain', 22, '#26282a', 600)); [...'WOMEN'].forEach((c, k) => says(g, c, 22, 112 + k * 24, 36, 'plain', 22, '#26282a', 600)); }],
    gyn: [44, 230, (g, w, h) => { ground(g, w, h, '#e9e8e4'); [...'ΑΝΔΡΙΚΑ'].forEach((c, k) => says(g, c, 14, 18 + k * 24, 22, 'plain', 19, '#26282a', 600)); [...'ΓΥΝΑΙΚΕΙΑ'].forEach((c, k) => says(g, c, 33, 16 + k * 24, 22, 'plain', 19, '#26282a', 600)); }],
    crepes: plate(280, 20, '#dcd9d0', [['more than crepes', 0.52, 'plain', 18, '#2f2f2e']]), poster: [80, 128, (g, w, h) => { ground(g, w, h, '#e2662c'), (g.fillStyle = '#3a2418'), g.beginPath(), g.arc(40, 48, 20, 0, 7), g.fill(), g.fillRect(14, 86, 52, 6), g.fillRect(20, 100, 40, 5); }],
  },
};

// ---- across the street: the beige flats with the paint shop and the wigs, the white ones with ΕΦΑΡΜΟΓΗ and CBD Oil shop
const wigs = {
  name: 'papanastasiou-symeonidi wigs', at: AT, seed: 18650, levels: 6, gf: 4.3, fh: 3, back: 0, first: 9, paint: 0xe0d6bf, worn: 0.25,
  ring: [[-1.6, 8.6, 1], [6.3, 18, 2], [-15.9, 29, 2], [-16.3, 27.7, 2], [-20.1, 29.2, 2], [-22.9, 22.1, 2], [-19.1, 20.6, 2], [-20.1, 18.2, 0], [-11.5, 13.7, 2], [-12.5, 11.3, 2], [-7.1, 8, 0], [-5, 10.4, 2]], frames: { N: { wall: 0 }, E: { wall: 1 } }, storeys: { 0: [[12.28, 'blind']] },
  plain: [['N', 0, null, -0.8, 4.3, 0, 0x8d867a, 0.3], ['E', 0, null, -0.8, 4.3, 0, 0xe3dcc8, 0.4]],
  ...all(shop('N', 0.6, 3.1, SMALL, { n: 2, h: 3 }), shop('N', 3.7, 6.3, SMALL, { n: 2, h: 3 }), shop('N', 7.1, 9.2, CLOTHES, { n: 1, h: 2.95 }), shop('N', 10, 12, CLOTHES, { n: 1, h: 2.95 }), flats('N', 0, 12.1, 5, 4.3, 3, { out: 1.35, slab: 0xe3cfc0, iron: 0x9d968a, at: [1.6, 4.4, 7.4, 10.4], blind: 0xe3cf9e, seed: 17 }), {
    boxes: [['N', -0.2, 12.4, 4, 4.3, 0, 1.6, 0xd0c8b8], ['N', 0, 0.5, -0.6, 3.2, 0, 0.18, 0xcfc8ba], ['N', 6.35, 7, -0.6, 4, 0, 0.12, 0x34302c], ['N', 12, 12.28, -0.6, 4, 0, 0.12, 0x34302c], ...up(6, (k) => [['N', 9.3, 9.9, -0.3 + 0.52 * k, 0.22 + 0.52 * k, 0, 0.35, k % 2 ? 0xc3352c : 0xece9e2]]), ...[[3, 1], [5.9, 2], [8.9, 1], [2.9, 3]].map(([u, k]) => ['N', u, u + 0.8, 4.3 + 3 * k + 1.9, 4.3 + 3 * k + 2.45, 0.1, 0.45, 0xdedcd4]), ['N', 0, 12.28, 19.3, 19.6, 0, 1.35, 0xe3cfc0]],
    cloths: [['N', 0.3, 5.8, 9.95, 1.5, 0.8, 0x2f6e5c], ['N', 6.2, 11.9, 6.95, 1.5, 0.55, 0xc6b9a2], ['N', 6, 11.8, 12.95, 1.5, 0.6, 0xc6b9a2]],
    rails: [['N', 0.1, 12, 19.6, 0.9, 1.25, 'bars', 0x9d968a]],
    boards: [['N', 0.3, 6.3, 3.15, 3.9, 0.12, 'iron', 0.15], ['N', 8.4, 12.1, 2.98, 3.92, 0.3, 'wigs', 0.6], ['N', 0.7, 1.7, 0.3, 2.9, 0.09, 'tins', 0.2], ['N', 3.8, 6.2, 2, 2.95, 0.09, 'cans', 0.2], ['E', 2, 12, 0, 2.1, 0.04, 'tag'], ['E', 14, 21, 0.1, 1.9, 0.04, 'tag2']],
  }),
  pictures: {
    iron: [560, 70, (g, w, h) => { ground(g, w, h, '#b59a62'), says(g, 'ΣΙΔΗΡΙΚΑ - ΒΕΡΝΙΚΙΑ - ΧΡΩΜΑΤΑ', w / 2, 24, w * 0.94, 'plain', 30, '#3a2f1e', 700), (g.fillStyle = '#4a3c26'); for (let x = 30; x < 520; x += 24) g.fillRect(x, 48, 17, 9); }],
    wigs: [370, 94, (g, w, h) => { ground(g, w, h, '#e6632f'), says(g, 'ΠΕΡΟΥΚΕΣ', w * 0.65, 34, 235, 'tight', 54, '#f6f0ea', 700), (g.fillStyle = '#eceae6'), g.fillRect(0, 66, w, 28), says(g, 'ΠΕΡΟΥΚΕΣ ΠΑΘΗΣΕΩΝ', w * 0.62, 81, 190, 'plain', 16, '#8a6a5c', 600); }],
    tins: [100, 260, (g, w, h) => { ground(g, w, h, '#4a4f58'), (g.fillStyle = '#c62f3c'), g.fillRect(8, 20, 84, 60), (g.fillStyle = '#e9e7ea'), g.fillRect(20, 34, 58, 12), g.fillRect(8, 90, 84, 160), (g.fillStyle = '#c62f3c'), g.beginPath(), g.moveTo(92, 90), g.lineTo(92, 250), g.lineTo(50, 250), g.fill(), (g.fillStyle = '#5b9a4a'), g.fillRect(16, 100, 12, 70); }],
    cans: [240, 95, (g, w, h) => { ground(g, w, h, '#2a2522'), (g.fillStyle = '#8a4b2c'), g.fillRect(122, 6, 112, 82), (g.fillStyle = '#d99a63'), g.beginPath(), g.arc(158, 42, 24, 0, 7), g.fill(), (g.fillStyle = '#e8e4da'), g.fillRect(20, 60, 80, 8), g.beginPath(), g.arc(58, 32, 14, 0, 7), g.fill(); }],
    tag: scrawl('#e3dcc8', ['#2b2b30', '#3a3a42', '#2b2b30', '#6a3f7a', '#2b2b30'], 77), tag2: scrawl('#e0d8c3', ['#7a3f8a', '#2f2f36', '#b0446a'], 13),
  },
};

const white = {
  name: 'papanastasiou-symeonidi white', at: AT, seed: 18649, levels: 6, gf: 4.3, fh: 3, back: 0, first: 9, paint: 0xeaecee,
  ring: [[-26.1, 7, 2], [-23.3, 5.9, 2], [-22.4, 8.1, 2], [-16.3, 5.7, 2], [-17.1, 4.2, 2], [-15.1, 3.4, 2], [-12.7, 7.3, 2], [-7.5, 2.6, 1], [-2.9, 7.5, 2], [-5, 9.4, 0], [-7.8, 6.9, 2], [-11.9, 9.9, 2], [-13.6, 10.6, 2], [-12, 14, 0], [-18.5, 17.4, 2], [-18.9, 16.4, 2], [-21.1, 18.1, 2], [-20.4, 20, 2], [-23.2, 21.1, 2], [-23.7, 20.2, 2], [-22, 17.4, 2]], frames: { N: { wall: 7 } }, storeys: { 7: [[6.72, 'blind']] },
  plain: [['N', 0, null, -0.8, 4.3, 0, 0xe2e0da]],
  ...all(shop('N', 0.3, 2.3, SMALL, { n: 2, h: 2.75, frame: 0xc9b06a }), shop('N', 2.9, 4.3, SMALL, { n: 1, h: 2.95 }), shop('N', 4.7, 6.4, SMALL, { n: 1, h: 2.95 }), flats('N', 0.1, 6.7, 5, 4.3, 3, { out: 1.25, slab: 0xc3cedb, iron: 0xb3b9be, at: [1.4, 3.5, 5.6], blind: 0xf0f0ee, wide: 1.2, seed: 29 }), {
    // the staircase between the two houses, which stands back
    boxes: [['N', -1.55, 0.02, -0.8, 19.8, -2, -0.35, 0xe6e6e4], ['N', -1.55, 0.02, 4, 4.3, -0.4, 1.4, 0xd0c8b8], ['N', 0, 6.72, 4, 4.3, 0, 1.5, 0xccd2d8], ['N', 0, 6.8, 19.1, 19.5, 0, 1.3, 0xeaecee], ...up(5, (k) => [['N', 0.75, 0.95, 4.35 + 3 * k, 6.45 + 3 * k, 0.05, 0.12, 0x8c9fb4], ['N', 6.15, 6.35, 4.35 + 3 * k, 6.45 + 3 * k, 0.05, 0.12, 0x8c9fb4]])],
    cloths: [['N', 2.9, 6.5, 9.95, 1.4, 0.5, 0xc9d2b4]],
    boards: [['N', 0, 2.55, 2.85, 3.95, 0.1, 'fit', 0.35], ['N', 2.7, 6.65, 3.05, 3.95, 0.12, 'cbd', 0.6], ['N', 3, 4.2, 0.4, 2.4, 0.08, 'man', 0.2], ['N', 4.9, 6.2, 0.6, 1.9, 0.08, 'leaf', 0.3]],
  }),
  pictures: {
    fit: [250, 108, (g, w, h) => { ground(g, w, h, '#ece8de'), (g.fillStyle = '#a56a45'); for (const x of [10, 208]) g.fillRect(x, 8, 34, 7), g.fillRect(x + 4, 18, 26, 44); says(g, 'ΕΦΑΡΜΟΓΗ', w / 2, 40, 150, 'thin', 34, '#3a3530'), says(g, 'ΠΟΡΤΕΣ ΑΣΦΑΛΕΙΑΣ - ΚΟΥΦΩΜΑΤΑ', w / 2, 76, 210, 'plain', 14, '#4a453e', 600), says(g, 'ΚΟΥΖΙΝΕΣ - ΝΤΟΥΛΑΠΕΣ', w / 2, 94, 170, 'plain', 14, '#4a453e', 600); }],
    cbd: [400, 90, (g, w, h) => { ground(g, w, h, '#1f2a26'), says(g, 'Η λύση είναι', 58, 18, 96, 'soft', 17, '#cfd8c4'), says(g, 'στην', 58, 38, 60, 'soft', 17, '#cfd8c4'), says(g, 'φύση!', 58, 62, 80, 'soft', 27, '#a8cf4a'), (g.fillStyle = '#3f9b5a'), g.beginPath(), g.moveTo(148, 16), g.quadraticCurveTo(172, 46, 148, 62), g.quadraticCurveTo(124, 46, 148, 16), g.fill(), says(g, 'CBD', 206, 36, 70, 'plain', 36, '#f0f3f0', 800), says(g, 'Oil', 260, 36, 34, 'plain', 34, '#3f9b5a', 700), says(g, 'shop', 306, 38, 56, 'plain', 28, '#f0f3f0', 500), says(g, 'natural biological products', 248, 68, 200, 'plain', 16, '#dfe6e0', 500), (g.strokeStyle = '#e9ece9'), (g.lineWidth = 4), g.beginPath(), g.arc(368, 44, 24, 0, 7), g.stroke(); }],
    man: [120, 200, (g, w, h) => { ground(g, w, h, '#1b1e1f'), (g.fillStyle = '#cfd6d6'), g.beginPath(), g.arc(60, 50, 11, 0, 7), g.fill(), g.fillRect(48, 64, 24, 54), g.fillRect(40, 66, 6, 46), g.fillRect(74, 66, 6, 46), g.fillRect(49, 118, 9, 58), g.fillRect(62, 118, 9, 58), (g.fillStyle = '#8b9292'); for (let y = 70; y < 170; y += 16) g.fillRect(8, y, 24, 4), g.fillRect(90, y, 22, 4); }],
    leaf: [130, 130, (g, w, h) => { ground(g, w, h, '#173a33'), (g.fillStyle = '#e9efe9'), g.beginPath(), g.moveTo(40, 22), g.quadraticCurveTo(60, 50, 40, 64), g.quadraticCurveTo(20, 50, 40, 22), g.fill(), says(g, 'CBD', 44, 86, 60, 'plain', 26, '#e9efe9', 700), (g.fillStyle = '#3f9b5a'), g.fillRect(14, 106, 70, 7); }],
  },
};

// ---- the long grey house: ΦΡΟΝΤΙΣΤΗΡΙΟΝ ΞΕΝΩΝ ΓΛΩΣΣΩΝ in iron letters over a row of small shops
const L0 = 4.2, SLATE = 0x9aa6b3, MAUVE = 0xa89aa3;
const lessons = {
  name: 'papanastasiou-symeonidi lessons', at: AT, seed: 18651, levels: 7, gf: L0, fh: 3, back: 1, first: 9, paint: 0xd5d8d6,
  ring: [[-36.4, -18.6, 0], [-29.2, -22.9, 1], [-12.6, -5.3, 2], [-13.7, -4.3, 2], [-12.9, -3.4, 1], [-18.9, 1.6, 2], [-23.1, -2.4, 2], [-30.9, -0.3, 2]], frames: { N: { wall: 1 }, E: { wall: 4 } }, storeys: { 1: [[2, 'blind', { tint: SLATE }], [18.4, 'blind'], [21, 'blind', { tint: MAUVE }], [24.19, 'blind']], 4: [[7.81, 'blind', { tint: SLATE }]] },
  plain: [['N', 0, null, -0.8, L0, 0, 0xb9b3a8], ['E', 0, null, -0.8, L0, 0, 0xa8a49a]],
  ...all(shop('N', 0.6, 3, BAKERY, { n: 2, h: 2.9, warm: [2.6, 2, 1.3] }), shop('N', 3.4, 5.9, BAKERY, { n: 2, h: 2.9, warm: [2.6, 2, 1.3] }), entrance('N', 6.9, 9, 2.9, { wood: 0x3c4043, glass: 0.05, jamb: 0x55575a }), shop('N', 9.7, 11.3, CLOTHES, { n: 1, h: 2.5 }), shop('N', 12.2, 14, SMALL, { n: 2, h: 2.6, frame: 0x3a1f22 }), shop('N', 14.8, 16.6, OFFICE, { n: 1, h: 2.7, frame: 0x9aa39f }), shop('N', 17.4, 19, SMALL, { n: 2, h: 2.4, frame: 0x8fc637 }), shop('N', 20.4, 23.6, SMALL, { n: 3, h: 2.6, frame: 0x223a52 }), shop('E', 3.6, 7.2, CAFE, { n: 2, h: 2.8 }),
    flats('N', 2, 18.3, 6, L0, 3, { out: 1.3, slab: 0xb3bec8, iron: 0x3d4043, at: [3.6, 6.4, 9.2, 12, 14.8, 17.2], blind: 0xeceae4, wide: 1.3, seed: 51 }), flats('N', 21.1, 24.1, 6, L0, 3, { out: 1.3, slab: 0xb3bec8, iron: 0x3d4043, at: [22.6], blind: 0xeceae4, seed: 53 }), {
    panes: up(6, (k) => [['N', 0.5, 1.5, L0 + 3 * k + 0.9, L0 + 3 * k + 2.2, 0.04, BIG, 0, 1, k + 1], ['N', 19.2, 20.3, L0 + 3 * k + 0.9, L0 + 3 * k + 2.2, 0.04, BIG, 0, 1, k + 1], ['E', 2, 3.2, L0 + 3 * k + 0.9, L0 + 3 * k + 2.2, 0.04, BIG, 0, 1, k + 1]]),
    boxes: [['N', 0, 24.2, L0 - 0.35, L0, 0, 1.35, 0xb3bec8], ['N', 0, 2, L0, L0 + 0.05, 0, 1.3, 0xb3bec8], ...up(6, (k) => [['N', 0.4, 1.6, L0 + 3 * k + 1.75 - 0.2 * (k % 3), L0 + 3 * k + 2.25, 0.05, 0.12, 0xf0f0ec], ['N', 19.1, 20.4, L0 + 3 * k + 1.9 - 0.25 * ((k + 1) % 3), L0 + 3 * k + 2.25, 0.05, 0.12, 0xf0f0ec]]), ['N', 9.3, 9.65, -0.6, 3.8, 0, 0.14, 0x6d86c4], ['N', 11.4, 11.8, -0.6, 3.8, 0, 0.14, 0x6d86c4], ['N', 17, 17.35, -0.6, 3.8, 0, 0.14, 0x9ad03c], ['N', 19.05, 19.4, -0.6, 3.8, 0, 0.14, 0x9ad03c], ['N', 20, 24, 2.7, 3.8, 0, 0.12, 0x3b6284], ['N', 12, 14.2, 2.7, 3.8, 0, 0.1, 0x8a6a80], ['N', 9.7, 11.3, 3.05, 3.8, 0, 0.16, 0xc4596b], ...[11.6, 14.3, 16.8, 19.5].map((u) => ['N', u - 0.4, u + 0.4, 3.1, 3.65, 0.14, 0.5, 0xdedcd6])],
    cloths: [['N', 0.2, 6.2, 3.8, 1.8, 0.55, 0xc58a4e], ['E', 3.2, 7.6, 3.3, 2.2, 0.8, 0x7e2a30], ['N', 8, 13, 13.05, 1.6, 0.5, 0xdcdad4], ['N', 14, 18, 18.9, 1.5, 0.6, 0x7e8f76]],
    boards: [['N', 6.4, 11.7, 6.45, 7.1, 1.33, 'school', 0], ['N', 12.3, 17.6, 6.45, 7, 1.33, 'langs', 0], ['N', 9.7, 11.3, 2.65, 3.05, 0.2, 'night', 0.9], ['N', 14.6, 16.5, 2.85, 3.7, 0.12, 'aigis', 0.4], ['N', 17.4, 19, 2.5, 3.75, 0.12, 'pc', 0.4], ['N', 14.9, 16.5, 0.5, 2.3, 0.08, 'list'], ['N', 12.4, 13.2, 1, 2.3, 0.09, 'red', 0.1], ['E', 3.6, 7, 2.62, 3.2, 1, 'mikel', 0.4, 'cloth']],
  }),
  pictures: {
    school: plate(560, 68, '#c9cdcc', [['ΦΡΟΝΤΙΣΤΗΡΙΟΝ', 0.53, 'slab', 60, '#1c1d1e']]), langs: plate(560, 58, '#c9cdcc', [['ΞΕΝΩΝ ΓΛΩΣΣΩΝ', 0.53, 'wide', 44, '#1c1d1e']]), night: plate(190, 48, '#1d1012', [['ΠΥΤΖΑΜ', 0.54, 'tech', 34, '#ff3b34']]),
    aigis: [190, 85, (g, w, h) => { ground(g, w, h, '#1f5a48'), (g.fillStyle = '#e9f0ea'), g.beginPath(), g.moveTo(24, 18), g.lineTo(46, 24), g.quadraticCurveTo(46, 48, 24, 60), g.quadraticCurveTo(2, 48, 2, 24), g.fill(), says(g, 'Αιγίς', 118, 40, 120, 'didot', 48, '#e9f0ea'); }],
    pc: [160, 125, (g, w, h) => { ground(g, w, h, '#9ad03c'), says(g, 'PC STEP', w / 2, 36, 146, 'plain', 34, '#1f2a14', 800), says(g, 'SERVICE CENTER', w / 2, 70, 130, 'plain', 15, '#1f2a14', 600), (g.fillStyle = '#26301c'), g.fillRect(8, 84, 144, 34), (g.fillStyle = '#e9f2d4'); for (let x = 20; x < 140; x += 18) g.fillRect(x, 95, 11, 12); }],
    list: [90, 100, (g, w, h) => { ground(g, w, h, '#4d5a57'), (g.fillStyle = '#d6dedb'); for (let y = 22; y < 90; y += 13) g.fillRect(14, y, 34 + ((y * 7) % 26), 4); }], red: [70, 110, (g, w, h) => { ground(g, w, h, '#b23a30'), (g.fillStyle = '#efe0da'); for (let y = 14; y < 96; y += 15) g.fillRect(9, y, 52, 6); }],
    mikel: [330, 58, (g, w, h) => { ground(g, w, h, '#7e2a30'), says(g, 'mikel', 112, 30, 130, 'brush', 50, '#efc02c'), says(g, 'coffee', 230, 31, 120, 'soft', 38, '#f0ece6'); }],
  },
};

// ---- the chemist's under grey flats, and its blind ochre wall over the car park
const CHALK = 0xd7d0c0;
const chemist = {
  name: 'papanastasiou-symeonidi chemist', at: AT, seed: 18641, levels: 6, gf: 4.3, fh: 3, back: 0, first: 9, paint: 0xd2c9b6, worn: 0.3,
  ring: [[14, 27.2, 1], [21.6, 36.2, 2], [8.7, 47.1, 2], [1.1, 38.4, 1]], frames: { N: { wall: 0 }, W: { wall: 3 } }, storeys: { 0: [[11.78, 'blind']], 3: [[17.08, 'blind', { tint: 0xc9ab78, worn: 0.6 }]] },
  plain: [['N', 0, null, -0.8, 4.3, 0, 0xd9d6cd], ['W', 0, null, -0.8, 4.3, 0, 0xc9ab78, 0.7]],
  ...all(shop('N', 0.7, 2.2, SMALL, { n: 1, h: 2.8, frame: 0x8c8c8a }), entrance('N', 2.9, 4.7, 2.8, { wood: 0x3b2f2a, jamb: 0xc9c5bb }), shop('N', 6, 8, PHARMACY, { n: 1, h: 2.8, frame: 0xb23a34 }), shop('N', 9, 11.3, PHARMACY, { n: 2, h: 2.8 }), flats('N', 0, 11.7, 5, 4.3, 3, { out: 1.4, slab: CHALK, iron: 0xcfcbc2, at: [1.7, 4.4, 7.4, 10], blind: 0xe9e5da, seed: 61 }), {
    boxes: [['N', -0.1, 11.9, 4, 4.3, 0, 1.6, CHALK], ['N', 5.3, 11.78, 2.95, 4, 0, 0.3, 0x262b2c], ['N', 8.15, 8.8, -0.6, 2.95, 0, 0.3, 0xe2dfd8], ['N', 0, 11.78, 19.2, 19.6, 0, 1.4, CHALK], ['N', 0, 11.7, 8.25, 8.31, 1.33, 1.41, 0xa3543e], ['N', 0, 11.7, 14.25, 14.31, 1.33, 1.41, 0xa3543e], ['N', 11.7, 11.78, -0.6, 19.4, 0, 0.12, 0xc4b496],
      // bare brick along the top of the blind wall, and the smoke pipe on it
      ['W', 0.2, 6.6, 17.6, 19.3, 0, 0.04, 0xa9694d], ['W', 9.4, 15, 17.9, 19.3, 0, 0.04, 0xa9694d], ['W', 0, 2.4, 15.9, 17.6, 0, 0.035, 0xb3775a], ['W', 8.1, 8.4, 3.2, 19.9, 0, 0.3, 0x6f6d68], ['W', 7.7, 8.8, 5.4, 6.6, 0.01, 0.06, 0x4b4845]],
    cloths: [['N', 5.6, 11, 15.95, 1.6, 0.4, 0xd5cbb4], ['N', 0.4, 5, 10, 1.6, 0.5, 0xd5cbb4]], rails: [['N', 0, 11.7, 19.6, 0.9, 1.35, 'bars', 0xe0ddd6]],
    boards: [['N', 5.4, 11.7, 3.02, 3.95, 0.32, 'name', 0.6], ['N', 11.1, 11.75, 3.1, 3.75, 1.4, 'cross', 0.8], ['N', 0.6, 5, 3.1, 3.7, 0.05, 'plain', 0.05], ['W', 1.4, 8.4, 0, 1.9, 0.04, 'tag'], ['W', 9.6, 16, 0, 1.7, 0.04, 'tag2']],
  }),
  pictures: {
    name: [500, 74, (g, w, h) => { ground(g, w, h, '#262b2c'), (g.fillStyle = '#3fa79a'), g.fillRect(56, 14, 14, 44), g.fillRect(41, 29, 44, 14), says(g, 'ΦΑΡΜΑΚΕΙΟ', w * 0.57, h * 0.46, 310, 'thin', 46, '#eceeec'); }], cross: [70, 70, (g, w, h) => { ground(g, w, h, '#10261c'), (g.fillStyle = '#2bd46e'), g.fillRect(25, 5, 20, 60), g.fillRect(5, 25, 60, 20); }],
    plain: [260, 36, (g, w, h) => { ground(g, w, h, '#dedbd2'), (g.fillStyle = '#5b5852'); for (let x = 20; x < 235; x += 15) g.fillRect(x, 13, 10, 9); }], tag: scrawl('#c4a673', ['#7a3a6a', '#2d2d34', '#a03a4a', '#3a4a7a', '#2d2d34'], 5), tag2: scrawl('#c1a270', ['#2d2d34', '#7a3a8a', '#2d2d34'], 23),
  },
};
export const PORTRAITS = { '27_33': { 20821: cakes, 20820: narrow, 20819: brand, 18650: wigs, 18649: white, 18651: lessons, 18641: chemist } };
