// Ηρώων Πολυτεχνείου in Piraeus: the house of the Bar Association and the worn ornate house across the road. Measured on Mapillary 3505523169704317, 202758505482402, 6868415719847012, 173328935299160 and 517605863622948 (October 2022).
// The panoramas stand nearer to one side than their positions say, so heights are scaled by the width that the map gives each house, not by the distance of the camera.
import { BIG, CLOTHES, WINDOW, ground, plate, says } from './draw.js';

const AT = [-7818, 3767];
const shade = (g, x, y, w, h, a, b) => { const f = g.createLinearGradient(x, y, x + w * 0.4, y + h); f.addColorStop(0, a), f.addColorStop(1, b), (g.fillStyle = f), g.fillRect(x, y, w, h); };
const slats = (col, dark, step) => (g, w, h) => { ground(g, w, h, col); (g.fillStyle = dark); for (let y = 2; y < h; y += step) g.fillRect(0, y, w, 1.5); };

/** Shop of the left half: cream fascia with raised letters, below it the lattice that is down on the photographs. */
const lattice = (name, face, col) => (g, w, h) => {
  ground(g, w, h, '#c9b691'); says(g, name, w * 0.5, h * 0.2, w * 0.86, face, h * 0.12, col);
  shade(g, 0, h * 0.35, w, h * 0.65, '#3c4240', '#14181a'), shade(g, w * 0.05, h * 0.4, w * 0.4, h * 0.6, '#a78f80', '#4a3f3a');
  (g.strokeStyle = '#8f9894'), (g.lineWidth = 1), g.beginPath(); g.save(), g.rect(w * 0.5, h * 0.37, w * 0.48, h * 0.63), g.clip(), g.beginPath();
  for (let x = -h; x < w * 2; x += 9) g.moveTo(x, h * 0.35), g.lineTo(x + h * 0.65, h), g.moveTo(x + h * 0.65, h * 0.35), g.lineTo(x, h); g.stroke(), g.restore();
  (g.fillStyle = '#2f4a42'), g.fillRect(0, h * 0.35, w, 5), g.fillRect(w * 0.47, h * 0.35, 6, h), g.fillRect(0, h * 0.35, 5, h), g.fillRect(w - 5, h * 0.35, 5, h);
};
/** The photographs show people wearing the goods: here only the pale and dark shapes of the panels. */
const panels = (n, back, tone) => (g, w, h) => {
  ground(g, w, h, '#22282a'); const b = w / n;
  for (let k = 0; k < n; k++) { shade(g, k * b + 3, 4, b - 6, h - 8, back, tone); (g.strokeStyle = tone), (g.lineWidth = b * 0.12), g.beginPath(), g.moveTo(b * (k + 0.25), h * 0.85), g.lineTo(b * (k + 0.55), h * 0.45), g.lineTo(b * (k + 0.8), h * 0.8), g.stroke(); }
};
const bars3 = (g, x, y, s) => { (g.fillStyle = '#f1f1ee'); for (let k = 0; k < 3; k++) g.fillRect(x + k * s * 0.34, y, s * 0.2, s); };
const sport = (open) => (g, w, h) => {
  ground(g, w, h, '#202324'); const m = w / 3.35, top = m * 2, low = m * 2.6;
  shade(g, 4, 5, w - 8, top - 8, '#8fb0ae', '#2c3a3e'); (g.fillStyle = 'rgba(20,28,32,.55)'), g.beginPath(), g.ellipse(w * 0.3, top * 0.55, w * 0.1, top * 0.4, 0.5, 0, 7), g.ellipse(w * 0.72, top * 0.55, w * 0.07, top * 0.42, -0.5, 0, 7), g.fill();
  if (open) {
    says(g, 'adidas', w / 2, (top + low) / 2, w * 0.6, 'plain', m * 0.5, '#f3f3ef', 800); shade(g, 6, low + 6, w - 12, h, '#2b2e30', '#0f1112');
    for (const [x, c] of [[0.5, '#c9c6be'], [0.78, '#4a4d52']]) (g.fillStyle = c), g.fillRect(w * x - m * 0.17, low + m * 1.3, m * 0.34, m * 0.75), (g.fillStyle = x > 0.6 ? '#b3262b' : '#dfe3dc'), g.fillRect(w * x - m * 0.17, low + m * 2.05, m * 0.34, m * 0.4), (g.fillStyle = '#b7ab9c'), g.fillRect(w * x - m * 0.12, low + m * 2.45, m * 0.08, m), g.fillRect(w * x + m * 0.05, low + m * 2.45, m * 0.08, m);
  } else {
    bars3(g, m * 0.1, top + m * 0.06, m * 0.46); shade(g, 6, low + 4, w - 12, h, '#c3c1b8', '#a9a69b');
    (g.fillStyle = '#75563f'), g.fillRect(m * 0.15, low + m * 0.2, m * 0.95, m), g.fillRect(m * 1.75, low + m * 2.1, m * 1.4, m * 0.8), (g.fillStyle = '#6a625a'), g.fillRect(m * 0.15, low + m * 2.1, m * 0.7, m * 0.9);
    says(g, 'FOREVER', m * 0.75, low + m * 1.55, m * 1.2, 'plain', m * 0.26, '#26241f', 800), says(g, 'SPORT', m * 1.9, low + m * 3.2, m * 1, 'plain', m * 0.26, '#26241f', 800);
  }
};
const oak = (leaf, dark, glass) => (g, w, h) => {
  ground(g, w, h, leaf); const top = glass ? h * 0.18 : 0; if (glass) shade(g, w * 0.05, h * 0.02, w * 0.9, h * 0.14, '#8d8b84', '#3b3a38');
  (g.strokeStyle = dark), (g.lineWidth = 3); for (const x of [0.06, 0.54]) for (const [y, t] of [[0.04, 0.22], [0.3, 0.4], [0.74, 0.22]]) g.strokeRect(w * x, top + (h - top) * y, w * 0.4, (h - top) * t), g.strokeRect(w * (x + 0.06), top + (h - top) * (y + 0.03), w * 0.28, (h - top) * (t - 0.06));
  (g.fillStyle = dark), g.fillRect(w / 2 - 2, top, 4, h), g.fillRect(0, top, w, 5), g.fillRect(w * 0.44, h * 0.66, w * 0.03, w * 0.05), g.fillRect(w * 0.53, h * 0.66, w * 0.03, w * 0.05);
};
/** Both hang straight down in folds: as the law has them, turned by a quarter and only narrower. The Greek one has nine equal stripes from blue to blue and the white cross in a blue square five stripes wide; that of Europe twelve gold stars in a ring, each with a point upwards. */
const greek = (g, w, h) => { const s = w / 9, t = h / 13.5; ground(g, w, h, '#f4f6f8'), (g.fillStyle = '#0d5eaf'); for (let k = 0; k < 9; k += 2) g.fillRect(k * s, 0, s, h); g.fillRect(0, 0, 5 * s, 5 * t), (g.fillStyle = '#f4f6f8'), g.fillRect(2 * s, 0, s, 5 * t), g.fillRect(0, 2 * t, 5 * s, t); };
const europe = (g, w, h) => { ground(g, w, h, '#003399'), (g.fillStyle = '#ffcc00'); const R = w * 0.4, r = w * 0.085; for (let k = 0; k < 12; k++) { const x = w / 2 + R * Math.sin((k * Math.PI) / 6), y = h / 2 - R * Math.cos((k * Math.PI) / 6); g.beginPath(); for (let j = 0; j < 10; j++) { const q = j % 2 ? r * 0.382 : r, a = (j * Math.PI) / 5; g[j ? 'lineTo' : 'moveTo'](x + q * Math.sin(a), y - q * Math.cos(a)); } g.closePath(), g.fill(); } };
const banner = (g, w, h) => {
  ground(g, w, h, '#c9b6b0'); (g.fillStyle = '#7c4a4c'), g.beginPath(), g.moveTo(w * 0.44, 0), g.lineTo(w, 0), g.lineTo(w, h), g.lineTo(w * 0.34, h), g.fill();
  says(g, '100', w * 0.15, h * 0.45, w * 0.24, 'plain', h * 0.5, '#efe6e1'); ['ΔΙΚΗΓΟΡΙΚΟΣ', 'ΣΥΛΛΟΓΟΣ', 'ΠΕΙΡΑΙΑ'].forEach((t, k) => says(g, t, w * 0.72, h * (0.24 + 0.27 * k), w * 0.44, 'plain', h * 0.22, '#efe3dc'));
};

const OCHRE = 0xe2cda8, PALE = 0xdcd5c6, GROOVE = 0xb9a27c, IRON = 0x24262a;
const first = [2.74, 6.74, 11, 15.45, 19.55], attic = [2.86, 6.83, 11.14, 15.5, 19.6];
const bar = {
  name: 'iroon-polytechniou-h1 bar', at: AT, seed: 4320, levels: 3, gf: 7.4, fh: 5.05, back: 0, first: 1, paint: OCHRE, slab: [0.2, PALE],
  ring: [[40, 5.7, 2], [33.5, 15.2, 2], [29.1, 12.1, 2], [23, 21, 0], [14.8, 15.4, 2], [16.8, 12.5, 2], [14.5, 11, 2], [12.5, 13.8, 0], [6.5, 9.7, 1], [19.4, -8.6, 0]],
  frames: { N: { wall: 8 } },
  storeys: { 8: [[22.46, 'blind']] },
  plain: [['N', 0, null, -0.8, 7.4, 0, OCHRE]],
  panes: [
    ...first.slice(0, 2).map((u) => ['N', u - 0.7, u + 0.7, 7.7, 10, 0.05, WINDOW, 0, 1, 1]),
    ...attic.map((u) => ['N', u - 0.6, u + 0.6, 13.6, 14.6, 0.05, WINDOW, 0, 1, 2]),
  ],
  boxes: [
    ...[0.9, 1.4, 1.9, 2.4, 2.9, 3.4, 3.9, 4.4, 4.9, 5.4, 5.9].flatMap((y) => [[0, 0.9], [4.2, 4.95], [8.25, 8.7], [13.05, 13.7], [17.1, 17.85], [21.35, 22.46]].map(([a, z]) => ['N', a, z, y, y + 0.05, 0, 0.025, GROOVE])),
    ...Array.from({ length: 13 }, (_, k) => ['N', 0, 22.46, 7.85 + 0.42 * k, 7.89 + 0.42 * k, 0, 0.025, GROOVE]),
    ...[[0, 0.9], [4.2, 4.95], [8.25, 8.7], [13.05, 13.7], [17.1, 17.85], [21.35, 22.46]].map(([a, z]) => ['N', a, z, -0.8, 1.7, 0, 0.08, 0xc9c5bb]),
    ['N', 0, 22.46, 6.3, 6.5, 0, 0.12, PALE], ['N', 0, 22.46, 7.15, 7.38, 0, 0.16, PALE],
    ...[[8.75, 9.42], [12.3, 12.97]].flatMap(([a, z]) => [['N', a, z, 0.9, 6.1, 0, 0.3, 0xcfc8b9], ['N', a - 0.1, z + 0.1, -0.8, 0.9, 0, 0.42, 0xc4beb0], ['N', a - 0.1, z + 0.1, 6.1, 6.45, 0, 0.42, PALE], ['N', a + 0.1, z - 0.1, 6.5, 7.35, 0, 0.8, 0xbdb39f]]),
    ['N', 9.65, 10.05, -0.8, 5, 0, 0.14, PALE], ['N', 11.85, 12.2, -0.8, 5, 0, 0.14, PALE], ['N', 9.65, 12.2, 5, 5.4, 0, 0.18, PALE],
    ['N', 0.2, 8.1, 7.4, 7.65, 0, 1.05, PALE], ['N', 8.45, 13, 7.4, 7.65, 0, 1.15, PALE], ['N', 13.9, 21.6, 7.4, 7.65, 0, 1.05, PALE],
    ...[0.9, 3.4, 5.1, 7.6, 14.1, 16.8, 18.4, 21].map((u) => ['N', u - 0.17, u + 0.17, 6.75, 7.4, 0, 0.75, 0xc7bda9]),
    ...first.flatMap((u) => [['N', u - 1.15, u - 0.72, 7.65, 10.95, 0, 0.12, PALE], ['N', u + 0.72, u + 1.15, 7.65, 10.95, 0, 0.12, PALE], ['N', u - 1.15, u + 1.15, 10.95, 11.35, 0, 0.16, PALE]]),
    ['N', 0, 22.46, 13.2, 13.5, 0, 0.2, PALE], ['N', 0, 22.46, 15.45, 16.3, 0, 0.14, PALE], ['N', 0, 22.46, 16.3, 17, 0, 0.3, 0xd2c8b4], ['N', -0.2, 22.66, 17, 17.5, 0, 0.85, 0xc9c0ae],
    ...attic.flatMap((u) => [[-1.62, -1.32], [-1.22, -0.92], [0.92, 1.22], [1.32, 1.62]].map(([a, z]) => ['N', u + a, u + z, 13.5, 15.45, 0, 0.14, PALE])),
    ['N', 0, 22.46, 17.5, 18.1, -0.35, 0, OCHRE], ...[[0.3, 1.2], [4.4, 5.3], [17, 17.9], [21.3, 22.2]].map(([a, z]) => ['N', a, z, 17.5, 18.35, -0.4, 0.08, PALE]),
    ['N', 8.4, 13.8, 18.1, 18.45, -0.35, 0, OCHRE], ['N', 8.6, 9.7, 17.5, 18.85, -0.4, 0.08, PALE], ['N', 12.6, 13.7, 17.5, 18.85, -0.4, 0.08, PALE],
    ['N', 8.3, 8.35, 7.7, 11.85, 1.2, 1.25, 0x8d8c88], ['N', 13.45, 13.5, 7.7, 12.05, 1.2, 1.25, 0x8d8c88],
    ['N', 16.4, 17.2, 7.7, 8.45, 0.25, 0.6, 0xc9c8c2], ['N', 17.7, 18.5, 7.7, 8.45, 0.25, 0.6, 0xc9c8c2],
  ],
  rails: [['N', 0.2, 8.1, 7.65, 1.1, 1, 'ornate', IRON], ['N', 13.9, 21.6, 7.65, 1.1, 1, 'ornate', IRON], ['N', 8.45, 13, 7.65, 1.1, 1.1, 'ornate', IRON]],
  boards: [
    ['N', 0.95, 4.15, 0, 4.85, 0.05, 'iroon-h1 intimissimi', 0.12], ['N', 5, 8.2, 0, 4.85, 0.05, 'iroon-h1 calzedonia', 0.12],
    ['N', 0.95, 4.15, 4.85, 6.1, 0.05, 'iroon-h1 dark'], ['N', 5, 8.2, 4.85, 6.1, 0.05, 'iroon-h1 legs', 0.1],
    ['N', 13.75, 17.05, 0, 6.15, 0.05, 'iroon-h1 forever', 0.2], ['N', 17.9, 21.3, 0, 6.15, 0.05, 'iroon-h1 adidas', 0.25],
    ['N', 10.05, 11.85, 0, 5, 0.05, 'iroon-h1 oak'],
    ...first.map((u, k) => ['N', u - 0.7, u + 0.7, k < 2 ? 10 : 7.7, 10.95, 0.07, 'iroon-h1 shutter']),
    ...attic.map((u, k) => ['N', u - 0.6, u + 0.6, k === 3 ? 14.2 : 14.6, 15.1, 0.07, 'iroon-h1 shutter']),
    ['N', 8.5, 12.95, 7.7, 8.95, 1.18, 'iroon-h1 banner'], ['N', 8.37, 8.8, 8.7, 11.6, 1.22, 'iroon-h1 greek'], ['N', 13.3, 13.72, 8, 11.6, 1.28, 'iroon-h1 europe'],
  ],
  pictures: {
    'iroon-h1 intimissimi': [320, 485, lattice('intimissimi', 'plain', '#f6f3ea')], 'iroon-h1 calzedonia': [320, 485, lattice('CALZEDONIA', 'plain', '#f6f3ea')],
    'iroon-h1 dark': [64, 26, (g, w, h) => shade(g, 0, 0, w, h, '#34383a', '#1d2022')], 'iroon-h1 legs': [256, 100, panels(3, '#dccfca', '#a8656c')],
    'iroon-h1 forever': [335, 615, sport(false)], 'iroon-h1 adidas': [335, 615, sport(true)], 'iroon-h1 oak': [180, 500, oak('#69391f', '#3a1f11', true)],
    'iroon-h1 shutter': [70, 160, slats('#5b433b', '#43302a', 5)], 'iroon-h1 banner': [356, 100, banner], 'iroon-h1 greek': [72, 480, greek], 'iroon-h1 europe': [72, 480, europe],
  },
  street: [['clear', 'N', 4.2, 3, 2.8, 'tree'], ['clear', 'N', 17.3, 3, 2.8, 'tree'], ['orange', 'N', 2, 4, 1], ['orange', 'N', 6.2, 4, 1.05], ['orange', 'N', 15, 4, 1.15], ['mulberry', 'N', 22, 4, 0.5]],
  glows: [['N', 19.6, 1.3, 3, 2.6, 2.2, 1.2]],
};

const STONE = 0xaea090, DUST = 0x978978, ROSE = 0x94695c;
const bays = [[1.35, 3.75], [5.55, 7.65], [9.6, 12.1]];
const worn = {
  name: 'iroon-polytechniou-h1 worn', at: AT, seed: 9429, levels: 3, gf: 5.4, fh: 4.85, back: 0, first: 1, paint: STONE, slab: [0.2, DUST], worn: { N: 0.75 },
  ring: [[-7, -10.2, 1], [-14.6, 0.7, 0], [-29.8, -9.8, 0], [-22.2, -20.7, 0]],
  frames: { N: { wall: 0 } },
  storeys: { 0: [[13.29, 'blind']] },
  plain: [['N', 0, 8.5, -0.8, 5.4, 0, STONE, 0.6], ['N', 8.5, null, -0.8, 5.4, 0, 0xd9d6cf]],
  panes: [['N', 9.6, 12.3, 0.05, 3, 0.05, BIG, CLOTHES, 2]],
  boxes: [
    ...[0, 1].flatMap((k) => { const y = 5.4 + 4.85 * k; return [
      ...bays.flatMap(([a, z]) => [['N', a - 0.1, z + 0.1, y, y + 3.55, 0, 0.03, ROSE], ['N', a - 0.35, a - 0.05, y, y + 3.55, 0, 0.28, STONE], ['N', z + 0.05, z + 0.35, y, y + 3.55, 0, 0.28, STONE], ['N', a - 0.45, z + 0.45, y + 3.55, y + 4.05, 0, 0.36, DUST],
        ['N', a - 0.3, z + 0.3, y, y + 0.2, 0, 0.95, DUST], ['N', a - 0.35, a - 0.03, y - 0.55, y + 1.25, 0, 0.8, 0xa3978a], ['N', z + 0.03, z + 0.35, y - 0.55, y + 1.25, 0, 0.8, 0xa3978a]]),
    ]; }),
    ...[[0.08, 0.8], [4.3, 5], [8.3, 9], [12.6, 13.2]].flatMap(([a, z]) => [['N', a, z, 5.4, 14.2, 0, 0.22, STONE], ['N', a + 0.17, z - 0.17, 5.8, 13.8, 0.22, 0.27, DUST]]),
    ['N', 0, 13.29, 14.2, 14.6, 0, 0.4, DUST], ['N', -0.1, 13.39, 14.6, 15.1, 0, 0.8, 0x9f8f7c], ['N', 0, 13.29, 15.1, 15.7, -0.3, 0, STONE], ...[0.1, 4.3, 8.3, 12.5].map((u) => ['N', u, u + 0.7, 15.1, 16, -0.35, 0.06, STONE]),
    ['N', 0, 1.6, -0.8, 2.1, 0, 0.1, 0xc9c5bc], ['N', 4.3, 5.2, -0.8, 2.1, 0, 0.1, 0xc9c5bc], ['N', 8, 9.4, -0.8, 2.1, 0, 0.1, 0xc9c5bc], ['N', 12.5, 13.29, -0.8, 2.1, 0, 0.1, 0xc9c5bc],
    ['N', 0, 1.6, 2.1, 2.35, 0, 0.18, DUST], ['N', 4.3, 5.2, 2.1, 2.35, 0, 0.18, DUST],
    ['N', 5.3, 5.8, -0.8, 1.5, 0, 0.35, 0xbdb4a6], ['N', 7.6, 8.1, -0.8, 1.5, 0, 0.35, 0xbdb4a6],
    ['N', -0.2, 4.4, 4.9, 5, 0, 1.5, 0x26272a], ['N', 8.5, 13.4, 4.75, 5.1, 0, 1.7, 0xc4c6c4], ['N', 1.6, 2.5, 5.62, 6.4, 0.96, 1.35, 0xd5d4cd],
  ],
  rails: [0, 1].flatMap((k) => bays.map(([a, z]) => ['N', a, z, 5.6 + 4.85 * k, 1, 0.9, 'ornate', 0x38332f])).concat([['N', 0.3, 4, -0.1, 0.95, 3.4, 'bars', 0x2f4438], ['N', 4.8, 8.4, -0.1, 0.95, 3.4, 'bars', 0x2f4438]]),
  cloths: [['N', 0, 4.2, 4.85, 1.5, 0.9, 0xc9bca9]],
  boards: [
    ...[0, 1].flatMap((k) => [[1.9, 3.2], [5.95, 7.25], [10.1, 11.6]].map(([a, z]) => ['N', a, z, 5.6 + 4.85 * k, 8.65 + 4.85 * k, 0.06, 'iroon-h1 blind'])),
    ['N', 1.7, 4.25, 0, 3.8, 0.06, 'iroon-h1 pinko', 0.1], ['N', 5.8, 7.6, 0, 4.75, 0.06, 'iroon-h1 arch'], ['N', 9.6, 12.3, 3.35, 3.95, 0.05, 'iroon-h1 magnolia', 0.1],
  ],
  pictures: {
    'iroon-h1 blind': [80, 180, slats('#7d6a5b', '#594a3f', 5)],
    'iroon-h1 pinko': [255, 380, (g, w, h) => { slats('#4d5552', '#343b39', 7)(g, w, h); (g.fillStyle = '#17191b'), g.fillRect(0, 0, w, h * 0.16), g.fillRect(w * 0.7, 0, 5, h); shade(g, 0, h * 0.17, w * 0.7, h * 0.13, '#6d6a5c', '#2c2f2f'); says(g, 'PINKO', w * 0.36, h * 0.24, w * 0.5, 'plain', h * 0.075, '#d8d9d5'); }],
    'iroon-h1 arch': [180, 475, (g, w, h) => {
      ground(g, w, h, '#b9ad9e'); (g.fillStyle = '#d0c7ba'), g.beginPath(), g.ellipse(w / 2, h * 0.24, w * 0.5, h * 0.21, 0, Math.PI, 0), g.fill(), g.fillRect(0, h * 0.235, w, h * 0.04);
      (g.fillStyle = '#4a4542'), g.beginPath(), g.ellipse(w / 2, h * 0.16, w * 0.27, h * 0.045, 0, 0, 7), g.fill(); g.save(), g.translate(0, h * 0.27), oak('#653c2d', '#3e231b', false)(g, w, h * 0.73), g.restore();
    }],
    'iroon-h1 magnolia': plate(300, 66, '#dedbd4', [['MAGNOLIA GRACE', 0.52, 'plain', 30, '#3a3a36']]),
  },
  street: [['mulberry', 'N', 3, 3.2, 1], ['mulberry', 'N', 9.5, 3.2, 0.7], ['mulberry', 'N', 12.6, 3.2, 0.55]],
  hedges: [['N', 0.4, 2.2, 2.8, 0.8], ['N', 4.6, 6, 2.8, 0.8]],
  glows: [['N', 11, 1.2, 2.6, 2.2, 1.9, 1.1]],
};

/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '-14_42': { 4320: bar, 9429: worn } };
