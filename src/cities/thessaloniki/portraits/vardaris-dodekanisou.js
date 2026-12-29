// Βαρδάρης, Εγνατία and Δωδεκανήσου, measured on panoramas of 2026 (mapillary 1047759891444298, 2368316607029035, 4432694317018096, 28001461059539866, 926059917135854, 937698535974445, 1628188682346304, 1509743260924352).
// The money changers and Service κινητών are open on both days; the shutters at the corner and those of the bank are down on a Tuesday and on Saturdays alike.
import { BIG, CLOTHES, DOOR, OFFICE, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [-387, -842], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** Lines of a roller shutter, with a tag nobody can read when there is paint for one. */
const shutter = (col, line, tag) => [230, 190, (g, w, h) => {
  ground(g, w, h, col), (g.fillStyle = line); for (let y = 5; y < h; y += 8) g.fillRect(0, y, w, 2);
  if (!tag) return;
  (g.lineCap = 'round'), (g.lineJoin = 'round');
  for (const [paint, thick, dy] of tag) { (g.strokeStyle = paint), (g.lineWidth = thick), g.beginPath(); for (let k = 0; k < 6; k++) { const x = w * (0.12 + 0.13 * k), y = h * (0.6 + 0.07 * Math.sin(k * 2.3)) + dy; g.moveTo(x, y + 26), g.bezierCurveTo(x - 10, y - 40, x + 34, y - 44, x + 26, y + 4), g.bezierCurveTo(x + 22, y + 30, x + 2, y + 24, x + 12, y - 6); } g.stroke(); }
}];
/** Words that run down a pillar: turned a quarter, as they stand at the money changers. */
const down = (back, words, col, face = 'soft') => [44, 290, (g, w, h) => { ground(g, w, h, back), g.save(), g.translate(w / 2, h / 2), g.rotate(Math.PI / 2), says(g, words, 0, 2, h * 0.94, face, 32, col), g.restore(); }];
/** The arrow in a ring of MoneyGram. */
const gram = (g, x, y, r, col, back) => { (g.fillStyle = col), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(), (g.strokeStyle = back), (g.lineWidth = r * 0.28), g.beginPath(), g.arc(x, y + r * 0.1, r * 0.5, -0.4, 3.4), g.stroke(), (g.fillStyle = back), g.beginPath(), g.moveTo(x + r * 0.1, y - r * 0.2), g.lineTo(x + r * 0.75, y - r * 0.6), g.lineTo(x + r * 0.7, y + r * 0.15), g.fill(); };

// ---- the brown office block, with the money changers under its canopy
const F0 = 5.2, FH = 2.97, floor = (k) => F0 + FH * k, BAND = 0x5f574d, PIER = 0x9c8c75, SLAB = 0xb5a78f, band = '#48413a';
const E3 = [['S', 19.83, 6], ['W', 17.76, 5], ['N', 23.33, 7]];
/** How far a thing that stands out o goes round the corner to meet its other half. */
const past = (f, len, o) => [f === 'S' ? -0.75 * o : 0, f === 'W' ? len + 0.75 * o : len];
const topfit = [400, 72, (g, w, h) => { ground(g, w, h, band), (g.textAlign = 'left'); says(g, 'TOP', w * 0.18, h * 0.52, w * 0.34, 'plain', 66, '#2f9a7c'), says(g, 'fit', w * 0.46, h * 0.52, w * 0.2, 'plain', 66, '#d9604f'), says(g, 'ness', w * 0.77, h * 0.52, w * 0.42, 'plain', 66, '#2f9a7c'); }];
const ergo = {
  name: 'vardaris-dodekanisou ergo', at: AT, seed: 19904, levels: 9, gf: F0, fh: FH, back: 0, first: 12, paint: 0x6b6256,
  ring: [[57.8, -2, 2], [55, -1.9, 0], [45.2, 12.6, 1], [28.7, 1.6, 1], [34, -15.4, 1], [57.3, -16.1, 0]], frames: { S: { wall: 2 }, W: { wall: 3 }, N: { wall: 4 } },
  storeys: { 2: [[19.83, 'blind']], 3: [[17.76, 'blind']], 4: [[23.33, 'blind']] },
  plain: [['S', 0, null, -0.8, F0, 0, 0xa3967f, 0.6], ['W', 0, null, -0.8, F0, 0, 0xa3937a, 0.7], ['N', 0, null, -0.8, F0, 0, 0x8f8471, 0.7]],
  panes: [
    ...E3.flatMap(([f, len, n]) => up(8, (k) => [[f, 0.25, len - 0.25, k ? floor(k) + 0.15 : 6.3, k ? floor(k) + 2.07 : 7.3, 0.05, BIG, OFFICE, n * 3, k + 1]])),
    ['S', 2.55, 4.3, 0.1, 2.8, 0.05, BIG, 3, 1], ['S', 5.75, 7.2, 0.15, 2.7, 0.05, BIG, SMALL, 1], ['S', 8.35, 9.75, 0.2, 2.6, 0.05, BIG, SMALL, 1],
    ['W', 1.2, 2.3, 0, 2.9, 0.05, DOOR], ['W', 9, 10.45, 0, 3, 0.05, DOOR], ['W', 4.4, 7.4, 1.9, 3.1, 0.05, BIG, SMALL, 2],
    ['N', 1, 4.4, 0.2, 3, 0.05, BIG, SMALL, 2], ['N', 11, 12.4, 0, 2.8, 0.05, DOOR],
  ],
  boxes: [
    ...E3.flatMap(([f, len, n]) => { const [a, z] = past(f, len, 0.45), [c, d] = past(f, len, 2), [e, t] = past(f, len, 0.47); return [
      ...up(8, (k) => [[f, a, z, k < 7 ? floor(k + 1) - 0.9 : 28, k < 7 ? floor(k + 1) + 0.15 : 29.2, 0, 0.45, BAND]]), ...up(7, (k) => (k ? [[f, e + 0.9, t - 0.9, floor(k + 1) - 0.72, floor(k + 1) - 0.32, 0.4, 0.47, 0x37322d]] : [])),
      [f, a, z, 29.2, 29.45, 0, 0.6, 0xa89c88], ...up(n + 1, (k) => [[f, Math.min(len - 0.5, (len / n) * k), Math.min(len, (len / n) * k + 0.5), 6.2, 28, 0, 0.34, PIER]]), [f, c, d, 5.05, 6.2, 0, 2, SLAB], [f, c + 0.1, d - 0.1, 4.98, 5.05, 0, 1.9, 0x39332d]]; }),
    // kafekopteio, the yellow snack bar, the phones, the grille
    ['S', 1.95, 2.5, -0.4, 3.25, 0, 0.14, 0xf0c814], ['S', 4.35, 4.95, -0.4, 3.25, 0, 0.14, 0xf0c814], ['S', 1.95, 4.95, 2.85, 3.3, 0, 0.15, 0xf0c814], ['S', 5.05, 5.7, -0.4, 3.1, 0, 0.16, 0x2c2320], ['S', 7.25, 7.75, -0.4, 3.1, 0, 0.16, 0x2c2320],
    ['S', 7.8, 8.3, -0.4, 2.9, 0, 0.16, 0xf0c814], ['S', 9.8, 10.2, -0.4, 2.9, 0, 0.16, 0xf0c814], ['S', 5, 7.5, 3.1, 4.4, 0, 0.35, 0xe8e6e0], ['S', 1.95, 2.7, 3.7, 4.4, 0, 0.5, 0xd9d8d2], ['S', 8.3, 9.4, 3.3, 4.1, 0, 0.5, 0xe2e1dc], ['S', 11.3, 12.3, 4.55, 5.05, 0, 0.5, 0xd6d5cf],
    ['S', 10.3, 13.1, 2.95, 4.45, 0, 0.2, 0xb3262b], ['S', 13.15, 16.35, 2.95, 4.75, 0, 0.2, 0x1c2f77], ['S', 16.4, 19.75, 2.9, 4.8, 0, 0.2, 0x1d1c1f],
    ['W', 0, 0.9, -0.8, 5.05, 0, 0.35, 0xb0a48d], ['W', 7.7, 8.8, -0.8, 5.05, 0, 0.2, 0xc2ab84], ['W', 10.75, 11.35, -0.4, 3, 0, 0.14, 0x17879b], ['W', 13.75, 14.3, -0.4, 3, 0, 0.14, 0x17879b], ['W', 10.7, 14.35, 3, 3.6, 0, 0.2, 0xb9b8b0], ['W', 14.4, 15, -0.8, 5.05, 0, 0.35, 0xa2927a], ['W', 17.3, 17.76, -0.8, 5.05, 0, 0.3, 0xa2927a], ['S', 0, 0.75, -0.8, 5.05, 0, 0.3, 0xa2927a],
    ['W', 12, 12.9, 3.75, 4.35, 0, 0.45, 0xd9d8d2], ['W', 15.3, 16.2, 3.75, 4.35, 0, 0.45, 0xd9d8d2],
  ],
  cloths: [['W', 10.6, 17.7, 5, 1.95, 0.75, 0xa89878]],
  boards: [
    ['S', 7.2, 14.5, 7.05, 8.4, 0.5, 'topfit', 0.5], ['S', 1.8, 6.8, 7.4, 8.15, 0.5, 'gym', 0.15], ['S', 15, 19.4, 7.4, 8.15, 0.5, 'excl', 0.15], ['S', 9.9, 14.9, floor(3) - 0.95, floor(3) + 0.35, 0.52, 'ergo', 0.8], ['S', 11.8, 17.6, floor(6) - 1, floor(6) + 0.6, 0.52, 'econ', 0.6],
    ['W', 4.6, 12.6, floor(4) - 0.95, floor(4) + 0.35, 0.52, 'topfit', 0.5], ['W', 5.9, 10.9, floor(3) - 0.95, floor(3) + 0.35, 0.52, 'ergo', 0.8], ['W', 7.6, 13.4, floor(6) - 1, floor(6) + 0.6, 0.52, 'econ', 0.6], ['W', 7.8, 15.4, 7.05, 8.4, 0.5, 'topfit', 0.5],
    ['S', 0.6, 3.2, floor(2) + 0.2, floor(2) + 2, 0.09, 'kdap', 0.1], ['S', 3.9, 6.5, floor(2) + 0.2, floor(2) + 2, 0.09, 'kids', 0.05], ['S', 13.7, 16.3, floor(2) + 0.2, floor(2) + 2, 0.09, 'kids', 0.05], ['W', 14.6, 17.2, floor(2) + 0.2, floor(2) + 2, 0.09, 'kids', 0.05], ['S', 6.9, 11, floor(2) - 0.35, floor(2) + 0.55, 0.52, 'rust', 0],
    // on the edge of the canopy
    ['S', 2.6, 12.6, 5.25, 6.05, 2.03, 'fascia', 0], ['S', -1.45, 2.4, 5.1, 6.35, 2.04, 'glass', 0.05], ['S', 13, 17.1, 4.95, 7, 2.05, 'capital', 0.6], ['S', 17.2, 19.8, 5, 6.7, 2.05, 'gramblack', 0.5],
    ['S', 0.8, 1.9, 0.1, 2.5, 0.05, 'grey', 0], ['S', 0.8, 1.9, 2.5, 3.6, 0.06, 'coffee', 0.05], ['S', 2.55, 4.3, 2.35, 2.8, 0.08, 'neon', 1.2], ['S', 2.95, 4.05, 3.45, 4.55, 0.12, 'face', 0.6], ['S', 0.1, 0.65, 2.3, 2.8, 0.32, 'one', 0],
    ['S', 5.05, 7.45, 3.35, 4.3, 0.37, 'service', 0.4], ['S', 5.75, 7.2, 2.7, 3.05, 0.17, 'led', 1.4], ['S', 5.12, 5.62, 0.2, 3, 0.18, 'phones', 0.2], ['S', 7.28, 7.72, 0.2, 3, 0.18, 'extras', 0.2],
    ['S', 10.35, 13.05, 3.05, 4.4, 0.22, 'gram', 0.7], ['S', 10.3, 10.8, 0.1, 2.9, 0.12, 'gramdown', 0.4], ['S', 12.8, 13.1, 0.1, 2.9, 0.12, 'gramdown', 0.4], ['S', 13.15, 16.35, 3, 4.7, 0.22, 'capital', 0.7], ['S', 13.8, 15.7, 2.42, 2.9, 0.1, 'free', 0.6], ['S', 13.15, 13.7, 0.1, 2.9, 0.12, 'cambio', 0.4], ['S', 15.85, 16.35, 0.1, 2.9, 0.12, 'change', 0.4],
    ['S', 10.85, 12.75, 0.15, 2.9, 0.05, 'office', 0.7], ['S', 13.75, 15.75, 0.15, 2.9, 0.05, 'desk', 0.7], ['S', 17, 19.2, 0.15, 2.9, 0.05, 'office', 0.7],
    ['S', 16.45, 19.7, 3.1, 4.7, 0.22, 'gramblack', 0.7], ['S', 16.4, 16.95, 0.1, 2.9, 0.12, 'money', 0.4], ['S', 19.25, 19.75, 0.1, 2.9, 0.12, 'gramdown', 0.4],
    ['W', 2.4, 4, 0.3, 2.9, 0.08, 'milk', 0.25], ['W', 4.4, 7.4, 0, 1.9, 0.08, 'grey', 0], ['W', 4.3, 7.5, 3.1, 4.7, 0.15, 'glass', 0.05], ['W', 11.4, 13.7, 0, 3, 0.05, 'red', 0], ['W', 11.4, 13.5, 3.08, 3.52, 0.22, 'city', 0.1], ['W', 15.05, 17.25, 0, 3.5, 0.05, 'black', 0],
    ['N', 5.2, 9.8, 0, 3, 0.05, 'grey', 0], ['N', 13.4, 17.6, 0, 3, 0.05, 'grey', 0], ['N', 18.4, 22.6, 0, 3, 0.05, 'grey', 0],
  ],
  pictures: {
    topfit, gym: plate(300, 45, band, [['ΓΥΜΝΑΣΤΗΡΙ', 0.54, 'tight', 42, '#b9b5ac']]), excl: plate(260, 45, band, [['EXCLUSIVE', 0.54, 'tight', 42, '#b9b5ac']]), ergo: plate(280, 74, band, [['ERGO', 0.54, 'fat', 74, '#e0322f']]),
    econ: [320, 88, (g, w, h) => { ground(g, w, h, band), says(g, 'e', w * 0.17, h * 0.5, 90, 'round', 92, '#f4f4f2'), says(g, 'c', w * 0.38, h * 0.5, 90, 'round', 92, '#f4f4f2'), says(g, 'n', w * 0.83, h * 0.5, 90, 'round', 92, '#f4f4f2'), g.save(), g.translate(w * 0.6, h * 0.36), g.scale(-1, 1), says(g, 'c', 0, 0, 90, 'round', 92, '#f4f4f2'), g.restore(); }],
    kdap: [150, 100, (g, w, h) => { ground(g, w, h, '#20487c'), (g.strokeStyle = '#e9d24a'), (g.lineWidth = 6), g.beginPath(), g.arc(w / 2, h / 2, 42, 0, 7), g.stroke(), says(g, 'ΚΔΑΠ', w / 2, h / 2, 76, 'round', 32, '#ffffff'); }],
    kids: [150, 100, (g, w, h) => { ground(g, w, h, '#6f8f98'); for (const [x, c, d] of [[0.02, '#355f8a', '#d8c9a4'], [0.35, '#b98a52', '#e6d6b0'], [0.68, '#3f7f86', '#d9cdb2']]) (g.fillStyle = c), g.fillRect(w * x, 4, w * 0.3, h - 8), (g.fillStyle = d), g.beginPath(), g.arc(w * (x + 0.15), h * 0.45, 13, 0, 7), g.fill(), g.fillRect(w * x + 6, h * 0.74, w * 0.3 - 12, 7); }],
    rust: [200, 44, (g, w, h) => { ground(g, w, h, '#b0642f'), (g.fillStyle = '#8f4d26'); for (const x of [0.1, 0.42, 0.7]) g.fillRect(w * x, 0, w * 0.13, h); (g.fillStyle = 'rgba(240,225,200,.4)'), g.fillRect(10, 18, w - 20, 5); }],
    fascia: [640, 52, (g, w, h) => { ground(g, w, h, '#b5a78f'), (g.fillStyle = 'rgba(90,75,55,.25)'); for (let k = 0; k < 40; k++) g.fillRect((k * 97) % w, 0, 3, 14 + ((k * 31) % 38)); says(g, 'ΑΝΑΠΤΥΞΗ - ΕΞΟΠΛΙΣΜΟΣ ΓΥΜΝΑΣΤΗΡΙΩΝ', w / 2, h * 0.54, w * 0.96, 'wide', 34, '#3d3630'); }],
    glass: plate(300, 120, '#e2dcd4', [['ΤΖΑΜΙΑ · ΚΡΥΣΤΑΛΛΑ', 0.18, 'wide', 26, '#a8333a'], ['PLEXIGLASS', 0.46, 'wide', 32, '#a8333a'], ['ΚΑΡΣΙΚΗΣ', 0.79, 'wide', 40, '#6e2530']]),
    capital: [340, 180, (g, w, h) => { ground(g, w, h, '#1c2f77'), (g.fillStyle = '#f2d22b'), g.fillRect(0, h * 0.7, w, h * 0.3), says(g, 'WesternUnion', w * 0.42, h * 0.86, w * 0.66, 'plain', 38, '#1d1d1f'), says(g, 'WU', w * 0.86, h * 0.86, w * 0.2, 'plain', 40, '#1d1d1f'), says(g, 'CAPITAL', w * 0.63, h * 0.25, w * 0.64, 'wide', 52, '#ffffff'), says(g, 'EXCHANGE', w * 0.72, h * 0.54, w * 0.44, 'wide', 27, '#f0b23a'), (g.strokeStyle = '#ffffff'), (g.lineWidth = 12), g.beginPath(), g.arc(w * 0.14, h * 0.28, 25, 0.7, 5.6), g.stroke(), (g.strokeStyle = '#f0b23a'), (g.lineWidth = 5), g.beginPath(), g.arc(w * 0.16, h * 0.28, 13, 1, 5.2), g.stroke(); }],
    gram: [300, 150, (g, w, h) => { ground(g, w, h, '#c8282e'), gram(g, w * 0.16, h * 0.38, 26, '#ffffff', '#c8282e'), says(g, 'MoneyGram', w * 0.63, h * 0.36, w * 0.68, 'round', 45, '#ffffff'), (g.fillStyle = '#1b1a1c'), g.fillRect(w * 0.3, h * 0.6, w * 0.6, h * 0.24), says(g, 'money transfer', w * 0.6, h * 0.71, w * 0.55, 'round', 25, '#ffffff', 400); }],
    gramblack: [330, 160, (g, w, h) => { ground(g, w, h, '#1d1c1f'), gram(g, w * 0.12, h * 0.26, 20, '#d8323a', '#1d1c1f'), says(g, 'MoneyGram', w * 0.47, h * 0.25, w * 0.52, 'round', 36, '#ffffff'), says(g, 'EXCHANGE', w * 0.52, h * 0.7, w * 0.76, 'fat', 48, '#ffffff'); }],
    // the changers' rooms, open to the street: lit walls, a counter behind glass, a poster
    office: [150, 200, (g, w, h) => { ground(g, w, h, '#e9e4de'), (g.fillStyle = '#c8282e'), g.fillRect(0, 0, w * 0.16, h), g.fillRect(w * 0.42, h * 0.56, w * 0.58, h * 0.24), (g.fillStyle = '#35383c'), g.fillRect(w * 0.45, h * 0.22, w * 0.5, h * 0.3), gram(g, w * 0.7, h * 0.36, 17, '#d8323a', '#f1efec'), (g.fillStyle = '#b9b3aa'), g.fillRect(0, h * 0.86, w, h * 0.14), (g.fillStyle = 'rgba(40,40,44,.8)'), g.fillRect(w * 0.4, 0, 3, h); }],
    desk: [150, 200, (g, w, h) => { ground(g, w, h, '#e4e6e4'), (g.fillStyle = '#2b3036'), g.fillRect(0, h * 0.3, w * 0.4, h * 0.42), (g.fillStyle = '#c9cbc6'), g.fillRect(w * 0.52, h * 0.24, w * 0.24, h * 0.6), (g.fillStyle = '#2d2a6e'), g.fillRect(w * 0.12, h * 0.6, w * 0.4, h * 0.36), (g.fillStyle = '#f0b23a'), g.fillRect(w * 0.16, h * 0.64, w * 0.32, 7), g.fillRect(w * 0.16, h * 0.72, w * 0.32, 5), (g.fillStyle = '#e8e8f2'); for (const x of [0.17, 0.26, 0.35, 0.44]) g.fillRect(w * x, h * 0.8, 8, 12); }],
    gramdown: down('#c8282e', 'Money Gram', '#ffffff'), cambio: down('#2447a8', 'ΣΥΝΑΛΛΑΓΜΑ CAMBIO', '#ffffff', 'tight'), change: down('#2447a8', 'CHANGE EXCHANGE', '#ffffff', 'tight'), money: down('#c8282e', '$ € EXCHANGE £', '#ffffff', 'tight'), phones: down('#2c2320', 'SERVICE ΚΙΝΗΤΩΝ', '#e07a3a', 'tight'), extras: down('#2c2320', 'ΑΞΕΣΟΥΑΡ', '#e07a3a', 'tight'),
    free: plate(200, 50, '#1c2f77', [['NO COMMISSION 0%', 0.54, 'tight', 30, '#f0a23a']]), service: plate(260, 100, '#e8e6e0', [['SERVICE ΚΙΝΗΤΩΝ', 0.46, 'tight', 38, '#33363d']]),
    led: [120, 30, (g, w, h) => { ground(g, w, h, '#06281c'), (g.fillStyle = '#35e6a0'); for (let k = 0; k < 9; k++) g.fillRect(6 + k * 13, 8, 8, 14); }], neon: [140, 36, (g, w, h) => { ground(g, w, h, '#1c1016'), (g.fillStyle = '#ec4fc4'); for (const [x, q] of [[10, 22], [38, 30], [74, 20], [100, 28]]) g.fillRect(x, 9, q, 18); }],
    face: [110, 110, (g, w, h) => { ground(g, w, h, '#b8ab92'), (g.fillStyle = '#e58a1f'), g.beginPath(), g.moveTo(w / 2, 0), g.lineTo(w, h / 2), g.lineTo(w / 2, h), g.lineTo(0, h / 2), g.fill(), (g.strokeStyle = '#221a12'), (g.lineWidth = 5), g.beginPath(), g.arc(w / 2, h * 0.52, 20, 0, 7), g.moveTo(w * 0.34, h * 0.42), g.quadraticCurveTo(w / 2, h * 0.2, w * 0.66, h * 0.42), g.moveTo(w * 0.4, h * 0.53), g.lineTo(w * 0.47, h * 0.53), g.moveTo(w * 0.54, h * 0.53), g.lineTo(w * 0.61, h * 0.53), g.stroke(); }],
    coffee: [120, 120, (g, w, h) => { ground(g, w, h, '#4a2c1c'), (g.fillStyle = '#c08a4c'); for (let k = 0; k < 40; k++) g.beginPath(), g.ellipse((k * 37) % w, 48 + ((k * 23) % 72), 7, 4, k, 0, 7), g.fill(); (g.fillStyle = '#e9e2d2'), g.fillRect(0, 0, w, 36), says(g, 'ΚΑΦΕΚΟΠΤΕΙΟ', w / 2, 19, w * 0.94, 'plain', 24, '#3a2a20'); }],
    one: plate(44, 40, '#e9ecee', [['1', 0.54, 'plain', 34, '#24386c']]), milk: [110, 180, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#9fc9c4'), f.addColorStop(1, '#7fb0ae'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#b9a878'), g.fillRect(0, h * 0.42, w, 9), (g.fillStyle = '#23323a'), g.fillRect(0, h * 0.9, w, h * 0.1); }],
    city: plate(230, 48, '#b9b8b0', [['CityPay', 0.52, 'round', 32, '#3b3b3a']]), grey: shutter('#7c7b75', '#605f5a', [['#4d4f4c', 6, 0]]), red: shutter('#a9a59a', '#8b877d', [['#2a1a16', 30, 0], ['#c03a24', 20, 0], ['#e3c53a', 5, 8]]), black: shutter('#6f6b63', '#565249', [['#23211f', 6, -40], ['#a9808c', 14, 44], ['#2b5866', 4, 46]]),
  },
  glows: [['S', 3.4, 1.4, 3.2, 2, 2, 1.4], ['S', 6.5, 1.4, 3, 1.8, 1.7, 1.7], ['S', 11.8, 1.5, 3.2, 2.4, 1.6, 1.6], ['S', 14.8, 1.5, 3.2, 1.7, 1.8, 2.3], ['S', 18, 1.5, 3.2, 2.5, 1.4, 1.4]],
};

// ---- the glass block across Εγνατία: its storeys stand out over the pavement, so its ring here is that of the ground floor
const G0 = 5.3, GH = 3.05, OUT = 1.3, BEIGE = 0xb7ad98, STONE = 0xc4b896, BRONZE = 0x4b423a, TOP = G0 + 7 * GH;
/** Front, length, and how much farther than the ground floor each end goes for a metre that the storeys stand out. */
const G3 = [['E', 22.05, 0, 0.68], ['C', 12.43, 0.68, 0.585], ['W', 17.17, 0.585, 0]];
const wide = ([, len, a, z], o) => [-a * o, len + z * o];
const bank = {
  name: 'vardaris-dodekanisou bank', at: AT, seed: 6193, levels: 8, gf: G0, fh: GH, back: 0, first: 12, paint: 0x8c8474,
  ring: [[13.83, 31.47, 1], [32.26, 43.57, 1], [24.9, 54.2, 2], [22.6, 54.2, 2], [22.6, 51.7, 2], [26.3, 46.2, 2], [19.9, 42.2, 2], [16, 48.7, 2], [16.6, 54.9, 0], [5.4, 55.71, 1], [3.67, 38.63, 1]],
  frames: { E: { wall: 0 }, C: { wall: 10 }, W: { wall: 9 } }, storeys: { 0: [[22.05, 'blind']], 9: [[17.17, 'blind']], 10: [[12.43, 'blind']] },
  plain: [['E', 0, null, -0.8, G0, 0, 0x857e70, 0.3], ['C', 0, null, -0.8, G0, 0, 0x857e70, 0.3], ['W', 0, null, -0.8, G0, 0, 0x857e70, 0.3]],
  panes: [...G3.flatMap((q) => { const [a, z] = wide(q, OUT); return up(7, (k) => [[q[0], a + 0.1, z - 0.1, G0 + GH * k + 0.95, G0 + GH * (k + 1) - 0.35, OUT + 0.03, BIG, OFFICE, Math.round((z - a) / 1.15), k + 1]]); }), ['C', 7.2, 7.9, 0, 2.7, 0.05, DOOR]],
  boxes: [
    ...G3.flatMap((q) => { const f = q[0], [a, z] = wide(q, OUT), [c, d] = wide(q, OUT + 0.14), n = Math.round((z - a) / 4.6); return [
      [f, a, z, G0 - 0.05, TOP, 0, OUT, 0x6e675b], ...up(8, (k) => [[f, c, d, G0 + GH * k - (k ? 0.32 : 0.05), G0 + GH * k + 0.38, OUT, OUT + 0.14, BEIGE]]), ...up(n + 1, (k) => { const u = a + ((z - a - 0.22) / n) * k; return [[f, u, u + 0.22, G0 + 0.38, TOP, OUT, OUT + 0.09, BRONZE]]; }),
      [f, c, d, TOP + 0.38, TOP + 1.2, 0.3, OUT + 0.05, 0xc4b58f], [f, c, d, TOP + 1.2, TOP + 1.4, 0.3, OUT + 0.2, 0xd6c9a6]]; }),
    ...[0, 3.55, 7.1, 10.65, 14.2, 17.75, 21.35].map((u) => ['E', u, u + 0.7, -0.8, G0 - 0.05, 0, 0.3, STONE]), ...[0, 4, 8.1, 12.2, 16.4].map((u) => ['W', u, u + 0.75, -0.8, G0 - 0.05, 0, 0.3, STONE]),
    ['C', 0, 0.35, -0.8, G0 - 0.05, 0, 0.3, STONE], ['C', 3.3, 3.75, -0.8, 4, 0, 0.2, STONE], ['C', 6.1, 8.3, -0.8, G0 - 0.05, 0, 0.3, STONE], ['C', 11.7, 12.43, -0.8, G0 - 0.05, 0, 0.3, STONE], ...G3.map(([f, len]) => [f, 0, len, 4.85, G0 - 0.05, 0, 0.36, 0xa79d88]),
  ],
  boards: [
    ...[0, 1, 2, 3, 4, 5].map((k) => ['E', 0.7 + 3.55 * k, 3.55 + 3.55 * k + (k === 5 ? 0.05 : 0), 0, 4, 0.05, 'roll', 0]), ...[[0.75, 4], [4.75, 8.1], [8.85, 12.2], [12.95, 16.4]].map(([a, z]) => ['W', a, z, 0, 4, 0.05, 'roll', 0]),
    ['C', 0.35, 3.3, 0, 4, 0.05, 'roll', 0], ['C', 3.75, 6.1, 0, 4, 0.05, 'roll', 0], ['C', 0.35, 6.1, 4.05, 4.8, 0.22, 'alpha', 0.12], ['E', 18.45, 21.35, 4.05, 4.8, 0.22, 'star', 0.12],
    ['C', 8.3, 11.7, 0, 3.6, 0.05, 'cash', 0.3], ['C', 8.3, 11.7, 3.7, 4.6, 0.08, 'star', 0.12],
  ],
  pictures: {
    roll: [150, 180, (g, w, h) => { ground(g, w, h, '#5f5e5c'), (g.fillStyle = '#4a4947'); for (let y = 4; y < h; y += 7) g.fillRect(0, y, w, 2); (g.fillStyle = '#77766f'), g.fillRect(w * 0.49, 0, 3, h); }],
    alpha: [520, 68, (g, w, h) => { ground(g, w, h, '#1b2b52'), (g.fillStyle = '#e9ecf2'), g.beginPath(), g.arc(34, h / 2, 24, 0, 7), g.fill(), (g.strokeStyle = '#1b2b52'), (g.lineWidth = 4); for (let k = 0; k < 5; k++) { const a = (k * 2 * Math.PI) / 5 - Math.PI / 2; g.beginPath(), g.moveTo(34, h / 2), g.lineTo(34 + 19 * Math.cos(a), h / 2 + 19 * Math.sin(a)), g.stroke(); } says(g, 'ALPHA BANK', w * 0.55, h * 0.54, w * 0.74, 'wide', 48, '#e9ecf2'); }],
    star: [300, 72, (g, w, h) => { ground(g, w, h, '#1b2b52'), (g.fillStyle = '#e9ecf2'), g.beginPath(), g.arc(w * 0.2, h / 2, 25, 0, 7), g.fill(), (g.strokeStyle = '#1b2b52'), (g.lineWidth = 4); for (let k = 0; k < 5; k++) { const a = (k * 2 * Math.PI) / 5 - Math.PI / 2; g.beginPath(), g.moveTo(w * 0.2, h / 2), g.lineTo(w * 0.2 + 20 * Math.cos(a), h / 2 + 20 * Math.sin(a)), g.stroke(); } }],
    cash: [270, 280, (g, w, h) => { ground(g, w, h, '#39504c'); for (const x of [0.1, 0.55]) (g.fillStyle = '#d3d6d6'), g.fillRect(w * x, h * 0.22, w * 0.35, h * 0.68), (g.fillStyle = '#1d3a78'), g.fillRect(w * x, h * 0.22, w * 0.35, h * 0.09), (g.fillStyle = '#6fa8c8'), g.fillRect(w * (x + 0.07), h * 0.38, w * 0.21, h * 0.13), (g.fillStyle = '#3a3d40'), g.fillRect(w * (x + 0.07), h * 0.56, w * 0.21, h * 0.07); }],
  },
};

// ---- across the slip road: the cream flats, then bricks, dark glass and white balconies in one house
const CREAM = 0xe3d9bd, BRICK = 0xbf6438, C0 = 4.6, CH = 3.2;
const flats = {
  name: 'vardaris-dodekanisou flats', at: AT, seed: 21873, levels: 8, gf: C0, fh: CH, back: 0, first: 1, paint: CREAM, slab: [0.25, 0xeae3d0], flats: { rail: 'bars', iron: 0xd9d6cc, cloth: 0xd8cfb6, stripes: false },
  ring: [[30, -50.7, 0], [19.6, -34.8, 1], [11, -40.7, 0], [20.7, -53, 2], [21.5, -52.1, 2], [23.4, -54.8, 2]], frames: { S: { wall: 1 } }, storeys: { 1: [[9.3, 'flats'], [10.43, 'blind', { tint: 0xa4492f }]] },
  plain: [['S', 0, null, -0.8, C0, 0, 0x6d6a64]],
  panes: [['S', 0.5, 4.2, 0.2, 3, 0.05, BIG, 3, 3], ['S', 6.2, 9, 0.2, 3, 0.05, BIG, 3, 2], ['S', 4.7, 5.8, 0, 2.7, 0.05, DOOR]],
  boxes: [...up(7, (k) => [['S', 6.4, 8.6, C0 + CH * k + 0.05, C0 + CH * k + 0.75, 0, 0.12, 0xb85a35]]), ['S', 0, 10.43, 3.3, 4.3, 0, 0.2, 0x3c3a38], ['S', 0, 10.43, C0 - 0.2, C0 + 0.05, 0, 1.3, 0xcfc8b4]],
  pictures: {},   glows: [['S', 3, 1.4, 3, 2.4, 1.5, 1.1]],
};
const B0 = 5.3, BH = 3.7, GREEN = 0x2f7853, WHITE = 0xe9e6de, BLUE = 0x3a6ea6;
/** Where the white part of the house begins above each storey: it takes more of the glass the higher it goes. */
const STEP = [10.4, 10.2, 7.7, 4.6];
const brick = {
  name: 'vardaris-dodekanisou brick', at: AT, seed: 22134, levels: 5, gf: B0, fh: BH, back: 0, first: 12, paint: WHITE,
  ring: [[29.3, -49.6, 2], [38.8, -45, 2], [38.5, -44, 0], [36.2, -40.4, 0], [38.1, -32.8, 1], [23.2, -32.2, 1], [19.6, -34.8, 0]], frames: { S: { wall: 4 }, C: { wall: 5 } }, storeys: { 4: [[14.91, 'blind']], 5: [[4.44, 'blind', { tint: BRICK }]] },
  plain: [['S', 0, null, -0.8, B0, 0, 0x55534f], ['C', 0, null, -0.8, B0, 0, 0x55534f]],
  panes: [
    ...up(4, (k) => [['C', 1.95, 3.15, B0 + BH * k + 1, B0 + BH * k + 2.5, 0.1, WINDOW, 0, 1, k + 1]]), ['S', 11.3, 12.6, B0 + 1, B0 + 2.4, 0.13, WINDOW, 0, 1, 1],
    ...STEP.flatMap((u, k) => (k ? [[u + 1.1, u + 2.1], [13, 14]].map(([a, z]) => ['S', a, z, B0 + BH * k + 0.9, B0 + BH * k + 2.7, 0.13, WINDOW, 0, 1, k + 1]) : [])), ...[8, 10.4].map((u) => ['S', u, u + 1.1, B0 + 3 * BH + 0.9, B0 + 3 * BH + 2.7, 0.13, WINDOW, 0, 1, 4]),
    // a few of the dark panes have somebody behind them
    ...[[0, 0], [3.8, 0], [5.7, 1], [1.9, 2]].map(([u, k]) => ['S', u + 0.08, u + 1.82, B0 + BH * k + 0.3, B0 + BH * k + 1.8, 0.09, BIG, OFFICE, 2, k + 1]),
    ['C', 0.75, 3.7, 0.2, 3, 0.05, BIG, CLOTHES, 2], ['S', 0.6, 3.7, 0.2, 3.1, 0.05, BIG, CLOTHES, 2], ['S', 4.3, 7.6, 0.2, 3.1, 0.05, BIG, CLOTHES, 2], ['S', 7.8, 9.9, 0.2, 3.1, 0.05, BIG, SMALL, 1], ['S', 12.4, 14.4, 0.2, 3, 0.05, BIG, SMALL, 2], ['S', 10.7, 11.7, 0, 2.7, 0.05, DOOR],
  ],
  boxes: [
    ['S', -0.45, 14.9, B0 - 0.2, B0 + 0.05, 0, 1.6, 0x8a7f6f], ['C', 0, 4.9, B0 - 0.2, B0 + 0.05, 0, 1.6, 0x8a7f6f],
    ['C', 0.1, 0.65, -0.4, B0 - 0.2, 0, 0.2, GREEN], ['C', 3.85, 4.44, -0.4, B0 - 0.2, 0, 0.2, GREEN], ['S', 10, 10.6, -0.4, B0 - 0.2, 0, 0.2, 0x8f8c84], ['S', 11.8, 12.3, -0.4, B0 - 0.2, 0, 0.2, 0x8f8c84], ['S', 14.45, 14.9, -0.4, B0 - 0.2, 0, 0.2, 0xb5b0a4],
    ...up(4, (k) => [['C', 1.8, 3.3, B0 + BH * k + 0.85, B0 + BH * k + 2.65, 0, 0.07, BLUE]]), ['C', 0, 4.44, B0 + 4 * BH, B0 + 4 * BH + 1.4, -0.3, 0.02, BRICK], ['S', 0, 3.1, B0 + 4 * BH, B0 + 4 * BH + 1.4, -0.3, 0.02, BRICK],
    ['S', 10.4, 14.9, B0 + 0.05, B0 + BH, 0, 0.1, BRICK], ...STEP.flatMap((u, k) => (k ? [['S', u, 14.9, B0 + BH * k, B0 + BH * (k + 1), 0, 0.1, WHITE], ['S', u, 14.9, B0 + BH * k - 0.15, B0 + BH * k + 0.85, 0, 1.25, 0xf0eee8]] : [])),
    ['S', 3.1, 14.9, B0 + 4 * BH - 0.2, B0 + 4 * BH + 1, 0, 1.35, 0xf0eee8], ...[3.4, 6.2, 9, 11.8, 14.6].map((u) => ['S', u, u + 0.1, B0 + 4 * BH + 1, B0 + 4 * BH + 3, 1.1, 1.2, 0x8b9094]), ['S', 3.4, 14.7, B0 + 4 * BH + 2.9, B0 + 4 * BH + 3, 1.1, 1.2, 0x8b9094], ['S', 3.4, 14.7, B0 + 4 * BH + 2, B0 + 4 * BH + 2.08, 1.1, 1.2, 0x8b9094],
  ],
  cloths: [['C', 0.3, 4.2, 3.75, 0.9, 0.35, 0xe4dfd2], ['S', 0.2, 3.95, 4.9, 1.7, 1.3, 0xd9d0bd], ['S', 4, 7.7, 4.9, 1.7, 1.3, 0xd9d0bd], ['S', 7.8, 10, 4.9, 1.7, 1.25, 0x8fae94]],
  boards: [['S', 0.02, 9.95, B0 + 0.1, B0 + 4 * BH, 0.05, 'curtain', 0], ['C', 0.7, 3.8, 3.8, 5.05, 0.22, 'angel', 0.4], ['S', 1.4, 3.6, 3.75, 4.45, 0, 'saias', 0.05, 'cloth'], ['S', 5.2, 7.4, 3.75, 4.45, 0, 'saias', 0.05, 'cloth'], ['S', 12.3, 14.4, 3.3, 4.3, 0.15, 'blue', 0.4]],
  pictures: {
    curtain: [280, 416, (g, w, h) => { ground(g, w, h, '#1c232c'); for (let r = 0; r < 8; r++) for (let c = 0; c < 10; c++) { const q = ((r * 7 + c * 5 + ((r * c) % 4)) % 6) / 6; (g.fillStyle = `rgb(${44 + 34 * q},${56 + 38 * q},${74 + 46 * q})`), g.fillRect(c * 28 + 1, r * 52 + 1, 26, 49); } (g.fillStyle = '#6f93b8'); for (const [c, r] of [[7, 3], [6, 5], [9, 5]]) g.fillRect(c * 28 + 1, r * 52 + 4, 26, 40); }],
    angel: [310, 124, (g, w, h) => { ground(g, w, h, '#4a3226'), (g.fillStyle = 'rgba(180,130,90,.25)'); for (let k = 0; k < 30; k++) g.fillRect((k * 53) % w, 0, 3, h); says(g, 'Angel', w * 0.4, h * 0.54, w * 0.66, 'brush', 84, '#efe3cf'), (g.fillStyle = '#19140f'), g.fillRect(w * 0.79, h * 0.12, w * 0.18, h * 0.76), (g.fillStyle = '#d8cdb8'); for (const y of [0.24, 0.42, 0.6]) g.fillRect(w * 0.82, h * y, w * 0.12, 7); }],
    saias: plate(200, 64, '#d9d0bd', [['SAIAS', 0.54, 'wide', 50, '#c23a34']]),
    blue: [210, 100, (g, w, h) => { ground(g, w, h, '#1f3f78'), (g.fillStyle = '#e6ebf2'); for (const [x, y, q] of [[0.08, 0.2, 0.3], [0.42, 0.2, 0.48], [0.08, 0.5, 0.5], [0.62, 0.5, 0.28]]) g.fillRect(w * x, h * y, w * q, h * 0.13); (g.fillStyle = '#d9b23c'), g.fillRect(w * 0.08, h * 0.8, w * 0.84, 5); }],
  },
  glows: [['C', 2.2, 1.4, 3, 1.8, 1.8, 1.6], ['S', 4, 1.5, 3.2, 3.4, 1.9, 1.7], ['S', 13.4, 1.4, 3, 1.4, 1.5, 1.6]],
};

export const PORTRAITS = { '19_23': { 19904: ergo, 6193: bank, 21873: flats, 22134: brick } };
