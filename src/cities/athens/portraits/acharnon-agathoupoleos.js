// Αχαρνών with Αγαθουπόλεως. Measured on Mapillary 324114863165486, 5273965705956766, 356687999616202, 723010995519809, 388516683149101, 1104641676759522, 1225703254894177, 517242369902464, 668629124217707,
// 355047290019372 and 515706500234854 (April 2022). Every one of them has its camera about four metres too far south, so the shops are set back by that much along Αχαρνών.
import { BIG, CAFE, CLOTHES, CREAM, DOOR, GAS, MARKET, OFFICE, SHOP, SMALL, TEAL, WINDOW, gasBand, gasMark, ground, plate, says } from './draw.js';

const AT = [-610, -2931];
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const lattice = (g, x, y, w, h, step, col) => { g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(), (g.strokeStyle = col), (g.lineWidth = 1.2), g.beginPath(); for (let k = -h; k < w + h; k += step) g.moveTo(x + k, y), g.lineTo(x + k + h * 0.7, y + h), g.moveTo(x + k, y), g.lineTo(x + k - h * 0.7, y + h); g.stroke(), g.restore(); };
const scrawl = (g, x, y, w, col, seed) => { const r = dice(seed); (g.strokeStyle = col), (g.lineWidth = 3), g.beginPath(), g.moveTo(x, y); for (let k = 1; k < 9; k++) g.quadraticCurveTo(x + w * (k / 9) - 6, y + 34 * (r() - 0.5), x + (w * k) / 8, y + 26 * (r() - 0.5)); g.stroke(); };
const arched = (g, text, x, y, wide, bend, face, size, col) => { const n = text.length; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n - 0.5; g.save(), g.translate(x + t * wide, y + bend * 4 * t * t), g.rotate((bend * 8 * t) / wide), says(g, text[k], 0, 0, (wide / n) * 1.15, face, size, col), g.restore(); } };
const slats = (col, dark) => (g, w, h) => { ground(g, w, h, col), (g.fillStyle = dark); for (let y = 3; y < h; y += 7) g.fillRect(0, y, w, 2); };

const RED = '#b3131f', REDS = 0xb3131f;
const fonte = (g, w, h) => { ground(g, w, h, RED), arched(g, 'ΕΣΩΡΟΥΧΑ ΚΑΛΣΟΝ ACCESSORIES', w / 2, h * 0.27, w * 0.92, h * 0.17, 'plain', h * 0.24, '#e6b32c'), says(g, 'le fonte', w / 2, h * 0.66, w * 0.4, 'brush', h * 0.34, '#efc23a'), (g.strokeStyle = '#efc23a'), (g.lineWidth = 3), g.beginPath(), g.moveTo(w * 0.38, h * 0.88), g.quadraticCurveTo(w * 0.5, h * 0.8, w * 0.64, h * 0.86), g.stroke(); };
const grid = (g, w, h) => { ground(g, w, h, '#23262a'), (g.fillStyle = '#343a3f'), g.fillRect(w * 0.1, h * 0.25, w * 0.35, h * 0.6), g.fillRect(w * 0.56, h * 0.18, w * 0.32, h * 0.7), (g.fillStyle = '#4b4e50'), g.fillRect(w * 0.49, 0, 5, h), lattice(g, 0, 0, w, h, 11, 'rgba(165,170,172,.55)'); };
const sale = (g, w, h) => { grid(g, w, h), (g.fillStyle = '#8fb4c9'), g.fillRect(w * 0.12, h * 0.12, w * 0.6, h * 0.72); for (const [t, y] of [['1€', 0.46], ['15€', 0.7]]) (g.fillStyle = '#c8202c'), g.fillRect(w * 0.18, h * (y - 0.1), w * 0.48, h * 0.19), says(g, t, w * 0.42, h * y, w * 0.4, 'plain', h * 0.15, '#fff'); lattice(g, 0, 0, w, h, 11, 'rgba(150,155,158,.4)'); };
const papers = (g, w, h) => { ground(g, w, h, '#c9a596'); const r = dice(9); for (let k = 0; k < 11; k++) { const x = w * 0.62 * r(), y = h * (0.28 + 0.36 * r()); (g.fillStyle = ['#e9e6ee', '#5b2340', '#c9b7dc', '#8c2230', '#9fd0c8'][k % 5]), g.fillRect(x, y, w * 0.4, h * 0.1), (g.fillStyle = 'rgba(40,30,50,.5)'); for (let j = 1; j < 4; j++) g.fillRect(x + 4, y + j * h * 0.022, w * 0.3, 2); } scrawl(g, w * 0.1, h * 0.12, w * 0.75, '#23191c', 5), scrawl(g, w * 0.1, h * 0.76, w * 0.75, '#1c1518', 8), (g.fillStyle = RED), g.fillRect(0, h * 0.88, w, h * 0.12); };
const shirts = (g, w, h) => { ground(g, w, h, '#d79a22'), (g.fillStyle = 'rgba(250,225,150,.6)'); for (let k = 0; k < 6; k++) g.fillRect(w * (0.12 + 0.13 * k), h * 0.08, w * 0.07, h * 0.16); for (let k = 0; k < 3; k++) { const x = w * (0.2 + 0.3 * k), y = h * (k === 1 ? 0.4 : 0.48); (g.fillStyle = '#d2451f'), g.fillRect(x - w * 0.09, y, w * 0.18, h * 0.5), g.beginPath(), g.moveTo(x - w * 0.09, y), g.lineTo(x - w * 0.15, y + h * 0.17), g.lineTo(x + w * 0.15, y + h * 0.17), g.lineTo(x + w * 0.09, y), g.fill(), (g.fillStyle = '#f0c9a0'), g.fillRect(x - w * 0.05, y + h * 0.13, w * 0.1, h * 0.07); } };
const FRUIT = ['#c62f22', '#e58a1f', '#e8c52e', '#5f9a35', '#a3212f', '#7cae3c'];
const stand = (g, w, h) => { ground(g, w, h, '#2b2a26'); const r = dice(23); for (let row = 0; row < 4; row++) { const y = h * (0.1 + 0.235 * row); for (let k = 0; k < 5; k++) { (g.fillStyle = FRUIT[(k + row * 2) % 6]); for (let j = 0; j < 22; j++) g.beginPath(), g.arc(w * ((k + 0.1 + 0.8 * r()) / 5), y + h * 0.13 * r(), 6, 0, 7), g.fill(); } (g.fillStyle = '#d8d9d4'), g.fillRect(0, y + h * 0.15, w, h * 0.028); } };
const PITA = 0xe6e0d3;
const fonteHouse = {
  name: 'acharnon-agathoupoleos red', at: AT, seed: 28793, levels: 6, gf: 5, fh: 3.2, back: 0, first: 1, sun: true, paint: PITA, slab: [0.22, 0xe4dfd4],
  flats: { rail: 'bars', iron: 0xb9b5aa, cloth: 0x2f8f6c, stripes: false },
  ring: [[26.5, -23.1, 2], [25.6, -19.3, 2], [24, -19.7, 2], [23.3, -16.8, 2], [24.4, -16.6, 0], [20.6, 0.1, 1], [10.7, -2.2, 1], [16, -25.5, 0]],
  frames: { G: { wall: 5 }, A: { wall: 6 } },
  storeys: { 5: [[0.9, 'blind', { tint: 0xd9c0b0 }], [8.7, 'flats'], [10.16, 'blind', { tint: 0xd9c0b0 }]], 6: [[9, 'flats'], [13.7, 'blind'], [22.7, 'flats'], [23.89, 'blind']] },
  plain: [['G', 0, 9.8, -0.8, 5, 0, REDS], ['G', 9.8, null, -0.8, 5, 0, 0xd6cfbe], ['A', 0, 9.8, -0.8, 5, 0, 0xbfb5a2], ['A', 9.8, 12.7, -0.8, 5, 0, 0xd3c4a4], ['A', 12.7, 16.4, -0.8, 5, 0, 0xc98a3a], ['A', 16.4, null, -0.8, 5, 0, REDS]],
  panes: [['A', 0.2, 1.8, 0.1, 2.9, 0.05, SHOP, SMALL], ['A', 2.1, 5.6, 0.1, 3, 0.05, BIG, CLOTHES, 2], ['A', 6.1, 9.3, 0.1, 3.3, 0.05, BIG, SMALL, 2], ['A', 10.3, 11.5, 2.5, 4.6, 0.05, DOOR], ['A', 11.6, 12.4, 2.5, 4.6, 0.05, DOOR], ['A', 10.3, 11.3, 0.1, 2.4, 0.05, DOOR], ['A', 13, 16.1, 0.1, 2.7, 0.05, BIG, MARKET], ['A', 16.8, 19.6, 0.3, 3.2, 0.05, BIG, CLOTHES],
    ...[0, 1, 2, 3, 4].flatMap((k) => [['A', 9.7, 11, 5.9 + 3.2 * k, 7.3 + 3.2 * k, 0.04, WINDOW, 0, 1, k + 1], ['A', 11.6, 12.7, 5.9 + 3.2 * k, 7.3 + 3.2 * k, 0.04, WINDOW, 0, 1, k + 1]])],
  boxes: [['A', 9.75, 10.2, -0.8, 4.8, 0, 0.12, 0xd9d2c2], ['A', 12.45, 12.8, -0.8, 4.8, 0, 0.12, 0xd9d2c2], ['A', 11.4, 12.4, 0, 2.4, 0, 0.09, 0xb8701f], ['A', 11.65, 12.15, 1.1, 2, 0.09, 0.11, 0x40382e],
    ['A', 19.7, 20.2, -0.8, 3.35, 0, 0.12, REDS], ['A', 17, 17.8, 4.2, 4.7, 0, 0.35, 0xd6d5cf], ['G', 4.9, 5.5, -0.8, 3.35, 0, 0.12, REDS], ['G', 9.2, 9.8, -0.8, 3.35, 0, 0.12, REDS], ['A', -0.02, 23.92, 21, 21.25, 0, 0.8, 0xe4dfd4], ['G', 0, 10.18, 21.01, 21.24, 0, 0.8, 0xe4dfd4]],
  cloths: [['A', 0.3, 8.7, 20.85, 1.5, 0.4, 0x2f8f6c], ['A', 0.3, 8.7, 17.65, 1.6, 0.9, 0x2f8f6c], ['A', 4.8, 8.7, 14.45, 1.5, 1, 0x2f8f6c], ['A', 0.3, 4.6, 11.25, 1.5, 1.2, 0x3f9a78], ['A', 14, 22.4, 20.85, 1.5, 0.4, 0x2f8f6c], ['A', 14, 22.4, 11.25, 1.5, 0.7, 0x2f8f6c], ['G', 1.1, 8.5, 20.85, 1.5, 0.6, 0x2f8f6c], ['G', 1.1, 8.5, 17.65, 1.6, 0.8, 0x3a9a76], ['A', 0.1, 1.8, 4.1, 1.5, 0.8, 0xd8d0be], ['A', 1.9, 5.8, 4.1, 1.5, 0.9, 0xcfc4aa], ['A', 12.8, 16.3, 3.5, 1.7, 0.8, 0xe2d8c4], ['A', 16.5, 19.7, 3.35, 1.4, 0.7, 0xd9cfbd]],
  boards: [['A', 17.9, 23.8, 3.4, 4.9, 0.08, 'fonte', 0.12], ['G', 0.2, 6.6, 3.4, 4.9, 0.08, 'fonte', 0.12], ['A', 20.25, 23.1, 0.15, 3.3, 0.06, 'sale'], ['A', 23.15, 23.9, 0, 3.3, 0.07, 'papers'], ['G', 0, 1, 0, 3.3, 0.07, 'papers'], ['G', 1.05, 4.85, 0.15, 3.3, 0.06, 'grid'], ['G', 5.6, 9.1, 0.15, 3.2, 0.06, 'shirts'],
    ['A', 5.9, 9.5, 3.4, 3.95, 0.12, 'women', 0.3], ['A', 13, 16.1, 3.65, 4.7, 0.12, 'mini', 0.25], ['A', 13.1, 15.4, 0, 1.2, 0.9, 'stand', 0, 0.5]],
  pictures: { fonte: [620, 145, fonte], sale: [230, 254, sale], papers: [100, 300, papers], grid: [230, 190, grid], shirts: [220, 192, shirts], stand: [300, 240, stand], women: plate(380, 58, '#1b1b1d', [["WOMEN'S ACCESSORIES", 0.54, 'plain', 34, '#f2f2ee']]),
    mini: [320, 108, (g, w, h) => { ground(g, w, h, '#e4e0b8'), (g.fillStyle = '#3f8a4a'), g.fillRect(0, 0, w, h * 0.12), says(g, 'BISMILLAH MINI MARKET', w * 0.5, h * 0.32, w * 0.94, 'plain', h * 0.22, '#23466e'); const r = dice(31); for (let k = 0; k < 40; k++) (g.fillStyle = FRUIT[k % 6]), g.fillRect(w * r() * 0.94, h * (0.55 + 0.3 * r()), 13, 13); }] },
  glows: [['A', 7.7, 1.2, 3, 2.6, 2, 1], ['A', 14.6, 1.2, 2.8, 2.4, 1.9, 1.2]],
  street: [['clear', 'A', 5.2, 5.8, 1.5, 'tree'], ['clear', 'A', 14.7, 5.7, 1.5, 'tree'], ['mulberry', 'A', 1.1, 3, 0.9], ['mulberry', 'A', 8.8, 3, 0.8], ['mulberry', 'A', 15.3, 3, 1], ['bollard', 'A', 20.4, 5.8], ['bollard', 'A', 22.6, 5.8]],
};

const food = (seed, big) => (g, w, h) => {
  ground(g, w, h, '#86bf22'); const r = dice(seed), disc = (x, y, a, c) => { (g.fillStyle = c), g.beginPath(), g.arc(x, y, a, 0, 7), g.fill(); }; (g.strokeStyle = 'rgba(200,235,120,.5)'), (g.lineWidth = 3);
  for (let k = 0; k < 9; k++) g.beginPath(), g.arc(w * r(), h * 0.45 * r(), 10 + 12 * r(), 0, 4.6), g.stroke();
  if (big) { for (let k = 0; k < 17; k++) disc(w * (0.06 + 0.42 * r()), h * (0.55 + 0.36 * r()), h * 0.055, '#ece6d6'), disc(w * (0.06 + 0.42 * r()), h * (0.55 + 0.36 * r()), h * 0.04, ['#b5562b', '#7d8f3a', '#d9b45a', '#6d3a24'][k % 4]); for (const x of [0.62, 0.76]) (g.fillStyle = '#d99a14'), g.fillRect(w * x, h * 0.42, w * 0.1, h * 0.5), g.fillRect(w * (x + 0.035), h * 0.22, w * 0.03, h * 0.22), (g.fillStyle = '#7a4a12'), g.fillRect(w * (x + 0.03), h * 0.17, w * 0.04, h * 0.06); (g.fillStyle = '#b3202a'), g.fillRect(w * 0.2, h * 0.14, w * 0.13, h * 0.34); }
  else { disc(w * 0.4, h * 0.6, h * 0.34, '#8c4f1b'); for (let a = 1; a < 5; a++) for (let k = 0; k < 6 * a; k++) disc(w * 0.4 + Math.cos((k / (6 * a)) * 6.283) * h * 0.072 * a, h * 0.6 + Math.sin((k / (6 * a)) * 6.283) * h * 0.072 * a, h * 0.031, a % 2 ? '#d8a24a' : '#a9b545'); (g.fillStyle = '#4a2316'), g.fillRect(w * 0.8, h * 0.3, w * 0.12, h * 0.5); }
};
const superSign = (g, w, h) => { ground(g, w, h, '#6fae2a'), (g.fillStyle = '#c5232b'), g.beginPath(), g.moveTo(0, 0), g.lineTo(w * 0.72, 0), g.lineTo(w * 0.64, h), g.lineTo(0, h), g.fill(), says(g, 'SUPER MARKET', w * 0.35, h * 0.56, w * 0.6, 'plain', h * 0.62, '#f7f3e4', 800), says(g, 'Halal', w * 0.84, h * 0.56, w * 0.22, 'plain', h * 0.5, '#f3e34a'); };
const teal = 0x2a9c7c;
const market = {
  name: 'acharnon-agathoupoleos market', at: AT, seed: 26916, levels: 6, gf: 5.4, fh: 3.2, back: 0, first: 1, sun: true, paint: 0xd6cbb8, slab: [0.24, 0xe2ded3],
  flats: { rail: 'bars', iron: 0x6a665c, cloth: teal, stripes: false },
  ring: [[32.7, 11.9, 2], [32.5, 13.1, 1], [33.7, 13.3, 0], [31.8, 23.1, 2], [6.7, 19.9, 1], [9.2, 7.3, 1]],
  frames: { A: { wall: 4 }, G: { wall: 5 }, S: { wall: 1 } },
  storeys: { 1: [[1.21, 'blind']], 3: [[25.3, 'blind', { tint: 0xe3dfd6 }]], 4: [[0.5, 'blind'], [6.6, 'flats'], [12.84, 'flats']], 5: [[7.4, 'flats', { rail: 'bars', iron: 0x24433a, cloth: 0x2c5a4c }], [14.9, 'flats', { rail: 'bars', iron: 0x24433a, cloth: 0x2c5a4c }], [22.4, 'flats', { rail: 'bars', iron: 0x24433a, cloth: 0x2c5a4c }], [23.94, 'blind']] },
  plain: [['A', 0, 6.8, -0.8, 5.4, 0, 0xe0dccf], ['A', 6.8, null, -0.8, 5.4, 0, 0xb9b09c], ['G', 0, null, -0.8, 5.4, 0, 0xd3c09a], ['S', 0, null, -0.8, 5.4, 0, 0xd3c09a]],
  panes: [['A', 1, 3, 0.9, 2.6, 0.05, BIG, MARKET], ['A', 3.1, 4.2, 0, 2.6, 0.05, SHOP, MARKET], ['A', 4.2, 6.2, 0, 2.6, 0.05, BIG, MARKET], ['A', 2.7, 6.2, 4.1, 5, 0.05, BIG, 0, 3], ['A', 7.1, 12.4, 0.1, 3.4, 0.05, BIG, MARKET, 3], ['G', 21, 23.4, 2.6, 4.9, 0.05, BIG, 0], ['G', 11.1, 12.6, 1.3, 3.6, 0.05, DOOR], ['G', 8.6, 10.4, 0, 2.6, 0.05, DOOR]],
  boxes: [['A', 1.1, 3, 0, 0.95, 0, 0.6, 0x8fd0ac], ['A', 6.3, 6.8, -0.8, 5.4, 0, 0.18, 0xd8d3c5], ['A', 0, 0.6, -0.8, 5.4, 0, 0.1, 0xcfa9ae], ['A', 6.8, 12.78, 4.55, 5.2, 0, 0.35, 0xd9cfae], ['A', 6.9, 7.8, 4.65, 5.25, 0.35, 0.75, 0xdad9d3],
    ...[20.7, 16.8, 12.8].map((u) => ['G', u - 0.12, u + 0.12, -0.8, 5.2, 0, 0.1, 0xb7a57f]), ['G', 21, 23.4, 0.2, 2.2, 0, 0.05, 0xe4e2da], ['G', 21, 23.4, 1.7, 2.1, 0.05, 0.07, 0xe2b32a], ...[2.9, 3.3, 3.7, 4.1].map((y) => ['G', 21, 23.4, y, y + 0.08, 0.08, 0.12, 0xded9cc]),
    ['G', 16, 17, 2.7, 3.4, 0.1, 0.5, 0xdcdbd4], ['G', 11.4, 12.3, 3.7, 4.3, 0, 0.4, 0xd2d0c8], ['A', 0, 12.78, 21.4, 21.65, 0, 1, 0xe2ded3], ['G', 0, 23.96, 21.41, 21.64, 0, 0.8, 0xe2ded3]],
  rails: [['A', 0, 12.78, 21.65, 0.95, 0.95, 'bars', 0x8d897d]],
  cloths: [...[1, 2, 3, 4, 5].flatMap((k) => [['A', 0.7, 6.4, 5.23 + 3.2 * k, 1.6, [0.9, 0.6, 1.2, 0.5, 0.3][k - 1], k === 3 ? 0x1fa394 : teal], ['A', 6.8, 12.6, 5.23 + 3.2 * k, 1.6, [0.9, 0.7, 0.8, 0.4, 0.3][k - 1], teal]]), ['G', 7.8, 14.6, 8.43, 1.5, 1, 0x2c5a4c], ['G', 15.2, 22, 8.43, 1.5, 0.8, 0x2c5a4c], ['A', 0.05, 2.65, 5.1, 1.5, 2.9, 0xe9e6de], ['A', 2.75, 6.25, 5.3, 0.7, 0.35, 0xded8c8], ['A', 6.9, 12.7, 4.5, 1.7, 0.6, 0xcfc6b2]],
  boards: [['A', 2.2, 6.2, 2.7, 3.4, 0.14, 'super', 0.5], ['A', 4.3, 6.2, 0, 1.9, 0.75, 'stand', 0, 0.45], ['A', 9.8, 12.2, 0.1, 1.2, 0.9, 'stand', 0, 0.5], ['G', 17, 20.55, 0.3, 2.4, 0.06, 'oil'], ['G', 17, 20.55, 2.9, 4.8, 0.06, 'sweet'], ['G', 13, 16.6, 2.9, 4.8, 0.06, 'oil'], ['G', 13, 16.6, 0.3, 2.4, 0.06, 'sweet'], ['G', 5, 8, 0, 3.1, 0.06, 'roller']],
  pictures: { super: [480, 84, superSign], stand: [300, 240, stand], oil: [280, 166, food(3, true)], sweet: [280, 166, food(7, false)], roller: [140, 145, slats('#8a867c', '#5e5a52')] },
  glows: [['A', 4, 1.3, 3.4, 2.6, 2, 1.4], ['A', 9.6, 1.3, 4, 2.4, 2, 1]],
  street: [['mulberry', 'A', 8.6, 3, 0.9], ['cabinet', 'A', 7.2, 2.6], ['bollard', 'A', 0.6, 5.8], ['bollard', 'A', 3, 5.8], ['bollard', 'A', 5.4, 5.8]],
};

const curtains = (g, w, h) => { ground(g, w, h, '#15181d'); for (const [x, b] of [[0.06, 0.2], [0.42, 0.12], [0.76, 0.18]]) for (let k = 0; k < 6; k++) (g.fillStyle = k % 2 ? '#6d7074' : '#8b8e92'), g.fillRect(w * (x + (b * k) / 6), h * 0.03, (w * b) / 6 + 1, h * 0.94); (g.fillStyle = 'rgba(130,155,190,.18)'), g.fillRect(0, h * 0.5, w, h * 0.18), (g.fillStyle = '#d9dadb'); for (const x of [0, 0.33, 0.66, 0.975]) g.fillRect(w * x, 0, w * 0.025, h); g.fillRect(0, 0, w, h * 0.035), g.fillRect(0, h * 0.96, w, h * 0.04); };
const grille = (g, w, h) => { ground(g, w, h, '#1f1d1d'), (g.fillStyle = '#4a2323'), g.fillRect(0, h * 0.8, w, h * 0.2), (g.strokeStyle = '#8c867b'), (g.lineWidth = 2); for (let k = 0; k < 4; k++) for (let j = 0; j < 5; j++) g.strokeRect(w * (0.05 + 0.235 * k), h * (0.05 + 0.15 * j), w * 0.2, h * 0.13), g.beginPath(), g.arc(w * (0.15 + 0.235 * k), h * (0.115 + 0.15 * j), w * 0.06, 0, 7), g.stroke(); (g.fillStyle = '#5a4a40'), g.fillRect(w * 0.485, 0, 5, h); };
const YELLOW = 0xd9c312, GREY = 0x55565a, CAFERED = 0xa81f2e;
const cafe = {
  name: 'acharnon-agathoupoleos cafe', at: AT, seed: 12423, levels: 5, gf: 4.1, fh: 3.05, back: 0, first: 1, sun: true, paint: 0xb29a80, slab: [0.22, 0xb9ab97], worn: 0.35,
  flats: { rail: 'bars', iron: 0x4c4a45, cloth: 0x23735a, stripes: false },
  ring: [[-12.1, -18.9, 1], [-14.3, -8.3, 1], [-28.1, -11.1, 0], [-25.9, -21.7, 0]],
  frames: { A: { wall: 0 }, G: { wall: 1 } },
  storeys: { 0: [[3.4, 'flats'], [5.8, 'blind'], [9.1, 'flats'], [10.82, 'blind']], 1: [[4.6, 'flats'], [9.7, 'blind'], [14.08, 'flats']] },
  plain: [['A', 0, 5.8, -0.8, 4.1, 0, 0x8b8784], ['A', 5.8, null, -0.8, 4.1, 0, 0xcf9c80], ['G', 0, 6.2, -0.8, 4.1, 0, YELLOW], ['G', 6.2, null, -0.8, 4.1, 0, GREY]],
  panes: [['A', 0.8, 2.4, 0, 2.7, 0.05, SHOP, CAFE], ['A', 3.2, 4.8, 0, 2.7, 0.05, SHOP, CAFE],
    ...[0, 1, 2, 3].flatMap((k) => [['A', 4.1, 5.1, 5 + 3.05 * k, 6.4 + 3.05 * k, 0.04, WINDOW, 0, 1, k + 1], ['A', 9.6, 10.2, 4.8 + 3.05 * k, 6.4 + 3.05 * k, 0.04, WINDOW, 0, 1, k + 1], ['G', 6.7, 8.1, 5 + 3.05 * k, 6.4 + 3.05 * k, 0.04, WINDOW, 0, 1, k + 1]])],
  boxes: [['A', 0, 0.7, -0.8, 3, 0, 0.06, CAFERED], ['A', 2.5, 3.1, -0.8, 3, 0, 0.06, CAFERED], ['A', 4.9, 5.4, -0.8, 3, 0, 0.06, CAFERED], ['G', 13.3, 14.05, -0.8, 3.1, 0, 0.06, CAFERED], ['G', 9.35, 9.95, -0.8, 3.1, 0, 0.06, CAFERED], ['G', 6.45, 6.75, -0.8, 3.1, 0, 0.06, CAFERED],
    ['A', 7, 7.35, -0.8, 3.3, 0, 0.1, 0xd9bd92], ['A', 8.95, 9.3, -0.8, 3.3, 0, 0.1, 0xd9bd92], ['A', 7, 9.3, 3, 3.3, 0, 0.11, 0xd9bd92], ['G', 9, 9.35, 3.3, 3.65, 0, 0.08, 0xc9c5b6], ['G', 12, 12.35, 3.3, 3.65, 0, 0.08, 0xc9c5b6],
    ['A', 0, 10.83, 16.3, 16.55, 0, 0.6, 0xb9ab97], ['G', 0, 14.05, 16.31, 16.54, 0, 0.6, 0xb9ab97]],
  cloths: [...[2, 3, 4].flatMap((k) => [['A', 0.2, 3.2, 3.93 + 3.05 * k, 1.5, 1.4, 0x23735a], ['G', 9.9, 13.9, 3.93 + 3.05 * k, 1.5, 1.4, 0x23735a]]), ['A', 6, 8.9, 10.03, 1.4, 1.2, 0x23735a], ['A', 6, 8.9, 13.08, 1.4, 1, 0x23735a], ['A', 0.1, 5.7, 3.8, 2, 0.8, 0x8f978c]],
  boards: [['G', 6.8, 9.3, 0.15, 3.05, 0.06, 'curtains', 0.06], ['G', 10, 13.25, 0.15, 3.05, 0.06, 'curtains', 0.06], ['G', 0.3, 2.8, 0, 3.4, 0.06, 'grid'], ['G', 3.4, 5.9, 0, 3.4, 0.06, 'grid'], ['A', 7.4, 8.9, 0, 3, 0.06, 'grille'], ['A', 9.4, 10.5, 0.7, 2.4, 0.05, 'scrawl']],
  pictures: { curtains: [300, 270, curtains], grid: [230, 190, grid], grille: [130, 260, grille], scrawl: [110, 170, (g, w, h) => { ground(g, w, h, '#cf9c80'); for (let k = 0; k < 4; k++) scrawl(g, w * 0.08, h * (0.18 + 0.22 * k), w * 0.8, '#4a3a3a', 11 + k); }] },
  glows: [['A', 2.7, 1.4, 3.6, 2.8, 1.9, 1.2]],
  street: [['bush', 'A', 6.3, 2, 1.2], ['planter', 'A', 4.6, 2.6], ['orange', 'A', 13.6, 3, 1.3]],
};

const BUTTER = '#e6d3a0', BRICK = 0x9a5a38;
const maron = (g, w, h) => { ground(g, w, h, BUTTER), arched(g, 'άρτος', w * 0.29, h * 0.3, w * 0.24, h * 0.1, 'slab', h * 0.32, '#a8392b'), arched(g, 'γεύση', w * 0.71, h * 0.3, w * 0.24, h * 0.1, 'slab', h * 0.32, '#a8392b'), says(g, 'Μαρόν', w * 0.5, h * 0.7, w * 0.34, 'brush', h * 0.42, '#6d2430'); };
const loaves = (g, x, y, w, h, seed) => { const r = dice(seed); (g.fillStyle = '#7a3a1c'), g.fillRect(x, y, w, h); g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(); for (let k = 0; k < 34; k++) (g.fillStyle = ['#d99a4a', '#e8c07a', '#b8662c', '#f0dcb0', '#a8322c'][k % 5]), g.beginPath(), g.ellipse(x + w * r(), y + h * r(), 13, 8, 3 * r(), 0, 7), g.fill(); g.restore(); };
const oven = (g, w, h) => { ground(g, w, h, '#241c18'), (g.fillStyle = '#58483a'); for (let k = 0; k < 3; k++) g.fillRect(w * 0.06, h * (0.22 + 0.17 * k), w * 0.88, 4); const r = dice(41); for (let k = 0; k < 26; k++) (g.fillStyle = ['#c98f4c', '#efe6d2', '#8f3a2e', '#7d8a6a'][k % 4]), g.fillRect(w * (0.07 + 0.82 * r()), h * (0.15 + 0.17 * (k % 3)), 12, h * 0.065); loaves(g, 0, h * 0.7, w, h * 0.22, 6), (g.strokeStyle = '#a2421f'), (g.lineWidth = 9), g.strokeRect(4, 4, w - 8, h - 8), (g.fillStyle = '#a2421f'), g.fillRect(0, h * 0.68, w, 6); };
const entry = (g, w, h) => { ground(g, w, h, '#a2421f'), loaves(g, w * 0.05, h * 0.03, w * 0.9, h * 0.24, 12), (g.fillStyle = '#231b18'), g.fillRect(w * 0.07, h * 0.31, w * 0.39, h * 0.6), g.fillRect(w * 0.54, h * 0.31, w * 0.39, h * 0.6), (g.fillStyle = '#e8e2d2'), g.fillRect(w * 0.14, h * 0.45, w * 0.12, h * 0.08), (g.fillStyle = '#d9a75a'), g.fillRect(w * 0.6, h * 0.55, w * 0.27, h * 0.05), g.fillRect(w * 0.6, h * 0.68, w * 0.27, h * 0.05); };
const bakery = {
  name: 'acharnon-agathoupoleos bakery', at: AT, seed: 11349, levels: 6, gf: 4.8, fh: 3.05, back: 0, first: 1, sun: true, paint: 0xd2cabb, slab: [0.24, 0xdcd8ce],
  flats: { rail: 'bars', iron: 0xa9a69c, cloth: 0x2f5f9c, stripes: false },
  ring: [[-40.6, -3.5, 1], [-16.6, 1.6, 1], [-19.2, 13.3, 0], [-43.1, 8.2, 0]],
  frames: { G: { wall: 0 }, A: { wall: 1 } },
  storeys: { 0: [[1.2, 'blind'], [8.4, 'flats'], [10.6, 'blind'], [17.4, 'flats'], [24.53, 'flats']], 1: [[5.6, 'flats'], [11.3, 'flats'], [11.98, 'blind']] },
  plain: [['A', 0, 5.6, -0.8, 4.8, 0, 0xc6bfb0], ['A', 5.6, null, -0.8, 4.8, 0, BRICK], ['G', 0, 1.2, -0.8, 4.8, 0, BRICK], ['G', 1.2, null, -0.8, 4.8, 0, 0xc4b9a4]],
  panes: [['A', 0.3, 2, 0.1, 2.9, 0.05, SHOP, SMALL], ['G', 1.6, 3.6, 0.8, 3, 0.05, BIG, CAFE], ['G', 6, 7.6, 0, 2.6, 0.05, DOOR], ['G', 11, 14, 0.3, 2.9, 0.05, BIG, OFFICE]],
  boxes: [['A', 2.1, 2.45, -0.8, 4.8, 0, 0.12, 0xdad6cc], ['A', 5.35, 5.65, -0.8, 4.8, 0, 0.12, 0xdad6cc], ['A', 0.1, 2.1, 3, 3.7, 0, 0.1, 0x2f8a4c], ['G', 4.2, 5, 3, 3.6, 0, 0.4, 0xd8d7d0], ['A', 0, 11.99, 20.05, 20.3, 0, 1, 0xdcd8ce], ['G', 0, 24.54, 20.06, 20.29, 0, 0.8, 0xdcd8ce]],
  cloths: [...[1, 2, 3, 4].flatMap((k) => [['A', 0.2, 5.4, 4.63 + 3.05 * k, 1.6, 1.3, k === 1 ? 0xa9abac : 0x2f5f9c], ['A', 5.8, 11.1, 4.63 + 3.05 * k, 1.6, 1.2, k === 1 ? 0xa9abac : 0x2f5f9c]]), ['G', 1.4, 8.2, 7.68, 1.5, 0.9, 0x2f5f9c], ['A', 2.5, 5.3, 3.2, 0.5, 0.25, 0xd8d6cf]],
  boards: [['A', 5.75, 11.6, 3.5, 4.55, 0.1, 'maron', 0.35], ['A', 6, 8.6, 0.35, 3.45, 0.06, 'oven', 0.3], ['A', 9.2, 10.9, 0, 3.45, 0.06, 'entry', 0.25], ['A', 11.4, 11.9, 0.7, 3.3, 0.12, 'banner'], ['A', 2.5, 5.3, 3.5, 4.3, 0.1, 'optics', 0.3], ['A', 2.55, 5.3, 0.1, 3, 0.06, 'shut'], ['G', 17, 20, 0, 3, 0.06, 'shut']],
  pictures: { maron: [600, 108, maron], oven: [270, 320, oven], entry: [180, 300, entry], optics: plate(290, 83, '#c6bfb0', [['ΟΠΤΙΚΑ', 0.52, 'plain', 62, '#c79a2e']]), shut: [150, 158, slats('#6d7a74', '#4a5550')],
    banner: [54, 280, (g, w, h) => { ground(g, w, h, '#2a1f26'), (g.fillStyle = '#a8283a'); for (let k = 0; k < 6; k++) g.fillRect(w * 0.25, h * (0.12 + 0.12 * k), w * 0.5, h * 0.07); }] },
  glows: [['A', 8.6, 1.4, 3.6, 3, 2.1, 1.4]],
  street: [['clear', 'A', 8.5, 11.7, 1.5, 'tree'], ['mulberry', 'A', 5, 3, 1.2], ['mulberry', 'A', 9, 2.6, 0.6]],
};

const garage = (g, w, h) => {
  ground(g, w, h, '#17181a'), (g.fillStyle = '#2c2d2e'), g.fillRect(0, h * 0.8, w, h * 0.2), (g.fillStyle = '#3a3b3a'), g.fillRect(0, 0, w, h * 0.12);
  for (let k = 0; k < 6; k++) (g.fillStyle = '#dfe6e2'), g.fillRect(w * (0.08 + 0.15 * k), h * 0.2, 16, 2);
  for (const [x, c] of [[0.03, '#787c80'], [0.24, '#8e2a26'], [0.44, '#3f4a5a']]) (g.fillStyle = c), g.fillRect(w * x, h * 0.64, w * 0.17, h * 0.15), g.fillRect(w * (x + 0.035), h * 0.53, w * 0.1, h * 0.12), (g.fillStyle = '#0c0d0e'), g.fillRect(w * (x + 0.045), h * 0.55, w * 0.08, h * 0.08), g.beginPath(), g.arc(w * (x + 0.04), h * 0.8, 6, 0, 7), g.arc(w * (x + 0.135), h * 0.8, 6, 0, 7), g.fill();
  (g.fillStyle = TEAL), g.fillRect(w * 0.66, h * 0.27, w * 0.26, h * 0.09), (g.fillStyle = CREAM), g.fillRect(w * 0.66, h * 0.36, w * 0.26, h * 0.025); for (const x of [0.68, 0.82]) (g.fillStyle = '#c9ccca'), g.fillRect(w * x, h * 0.45, w * 0.05, h * 0.38), (g.fillStyle = '#e58a1f'), g.fillRect(w * x, h * 0.62, w * 0.05, h * 0.16);
};
const shoes = (g, w, h) => { ground(g, w, h, '#4b4c4a'); const r = dice(77); for (let j = 0; j < 4; j++) { for (let k = 0; k < 20; k++) (g.fillStyle = ['#23262b', '#7a3b34', '#a9a8a0', '#39506a'][Math.floor(4 * r())]), g.fillRect(w * (0.02 + 0.048 * k), h * (0.12 + 0.22 * j), w * 0.036, h * 0.1); (g.fillStyle = '#8f908c'), g.fillRect(0, h * (0.23 + 0.22 * j), w, 3); } };
const station = {
  name: 'acharnon-agathoupoleos station', at: AT, seed: 26914, levels: 1, gf: 5.8, fh: 3, back: 0, first: 1, sun: true, paint: 0xdcd9d0, slab: [0.2, 0xdcd9d0],
  ring: [[27.2, 22.5, 2], [26.1, 26.7, 2], [27.2, 27.1, 2], [22.1, 52.8, 0], [0.2, 49, 1], [6.7, 19.9, 0]],
  frames: { A: { wall: 4 } }, storeys: { 4: [[29.81, 'blind']] },
  plain: [['A', 0, null, -0.8, 5.8, 0, 0xdcd9d0]],
  panes: [['A', 6.2, 7.7, 0, 2.4, 0.05, SHOP, SMALL]],
  boxes: [['A', 8.4, 29.8, 4.5, 5.35, 0, 0.7, GAS.paint], ['A', 8.4, 29.8, 4.3, 4.5, 0, 0.71, GAS.cream], ['A', 8.4, 29.8, 5.35, 5.6, 0, 0.72, 0xe9e7e0], ['A', 8, 8.6, -0.8, 4.3, 0, 0.35, 0xd9d6cc], ['A', 19, 19.6, -0.8, 4.3, 0, 0.35, 0xd9d6cc], ['A', 1.2, 1.7, -0.8, 3, 0, 0.2, 0xd9d6cc],
    ['A', 19.2, 19.8, -0.2, 5.4, 3.3, 3.6, 0x4a5878], ['A', 18.3, 19.8, 5.4, 6.7, 3.3, 3.6, 0x5a6470], ['A', 18.6, 19.8, 6.7, 8.3, 3.3, 3.6, 0xe9e7e0]],
  rails: [['A', 8, 29.8, 5.8, 2.6, -0.3, 'bars', 0x8a8880]],
  cloths: [['A', 0.4, 8, 3.9, 2, 1.4, 0xeeebe3]],
  boards: [['A', 8.6, 18.95, 0, 4.25, 0.05, 'garage', 0.2], ['A', 19.65, 29.7, 0, 4.25, 0.05, 'garage', 0.2], ['A', 8.8, 11.6, 4.52, 5.33, 0.74, 'word', 0.5], ['A', 18.62, 19.78, 6.8, 8.2, 3.63, 'mark', 0.6], ['A', 1.8, 6, 0.2, 2, 0.06, 'shoes', 0.05]],
  pictures: { garage: [330, 136, garage], word: [250, 72, gasBand()], mark: [116, 140, gasMark], shoes: [240, 103, shoes] },
  glows: [['A', 14, 1, 4, 3, 2.4, 1], ['A', 25, 1, 4, 3, 2.4, 1]],
  street: [['clear', 'A', 9.6, 6.3, 1.5, 'tree']],
};

/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '15_15': { 28793: fonteHouse, 26916: market, 12423: cafe, 11349: bakery, 26914: station } };
