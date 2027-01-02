// Λιοσίων with Πεισιστράτου, Σεπολίων and Αγορακρίτου. Mapillary 1085446245769616, 844100870264246 and 3688070571427066 (June 2023: the hotel is orange since then), 813384989807423 and 973932149988555 (August 2022),
// 453863923162020 and 4876551599088660 (April 2022), 434374844700008 and 727474314967529 (February 2022).
// The photos put the hotel's corner up to three metres further in than the map; the map's corner is kept, and the shop on Λιοσίων is stretched to reach it.
import { BIG, DOOR, OFFICE, SHOP, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [-1111, -2347];
const ORANGE = 0xf47e42, MAUVE = 0xa99fa0, SLAB = 0xb7afae, GRANITE = 0x6b625c;
const four = [0, 1, 2, 3], hy = (k) => 4.4 + 3.35 * k;

const slats = (col, dark, step = 7) => (g, w, h) => { ground(g, w, h, col); (g.fillStyle = dark); for (let y = 3; y < h; y += step) g.fillRect(0, y, w, 2); };
const panes = (n) => (g, w, h) => {
  ground(g, w, h, '#eceae6'); const b = (w - 6) / n;
  for (let k = 0; k < n; k++) (g.fillStyle = '#4a565e'), g.fillRect(6 + k * b, 7, b - 6, h - 14), (g.fillStyle = '#b9bcb9'), g.fillRect(6 + k * b + (k ? b * 0.45 : 0), 7, b * 0.45, h - 14);
};
function lube(g, w, h) {
  ground(g, w, h, '#22262b');
  says(g, '- ΜΑΝΙΚΑΣ Α.Ο.Ε. -', w * 0.47, h * 0.12, w * 0.4, 'plain', h * 0.14, '#e8e8e4');
  says(g, 'ΛΙΠΑΝΤΙΚΑ ΑΥΤΟ - ΜΟΤΟ - ΒΙΟΜΗΧΑΝΙΚΑ', w * 0.45, h * 0.34, w * 0.8, 'plain', h * 0.2, '#93a3b0');
  says(g, 'ΦΙΛΤΡΑ - ΧΗΜΙΚΑ - ΜΠΟΥΖΙ', w * 0.45, h * 0.58, w * 0.64, 'plain', h * 0.2, '#93a3b0');
  (g.fillStyle = '#2f9cc4'), g.beginPath(), g.moveTo(w * 0.83, h * 0.8), g.lineTo(w * 0.95, 0), g.lineTo(w, 0), g.lineTo(w, h * 0.3), g.lineTo(w * 0.93, h * 0.8), g.fill();
  (g.fillStyle = '#a9adad'), g.fillRect(0, h * 0.8, w, h * 0.2);
  says(g, 'AXON · MOTUL · ENEOS · REPSOL · ENI · ARAL', w * 0.45, h * 0.905, w * 0.8, 'plain', h * 0.14, '#33383c');
}
function barred(g, w, h) {
  ground(g, w, h, '#2a3034');
  for (let r = 0; r < 4; r++) for (let k = 0; k < 16; k++) (g.fillStyle = ['#8d8874', '#74403a', '#3b6478', '#7d7f7c', '#465248'][(k * 3 + r * 2) % 5]), g.fillRect((w * k) / 16 + 2, h * (0.12 + r * 0.2), w / 20, h * 0.11);
  (g.fillStyle = '#aeb0ab'); for (let x = 0; x < w; x += w / 26) g.fillRect(x, 0, 4, h * 0.88); for (const y of [0, 0.42, 0.86]) g.fillRect(0, h * y, w, 5);
  (g.fillStyle = '#cfcac0'), g.fillRect(0, h * 0.88, w, h * 0.12);
}
function pillar(g, w, h) {
  ground(g, w, h, '#dcdedd'), (g.fillStyle = '#39a9cf'), g.beginPath(), g.moveTo(0, 0), g.lineTo(w, 0), g.lineTo(w, h * 0.14), g.lineTo(0, h * 0.36), g.fill();
  g.save(), g.translate(w / 2, h * 0.64), g.rotate(-Math.PI / 2), says(g, 'Αλλαγή Λαδιών', 0, 0, h * 0.55, 'plain', w * 0.42, '#30353a'), g.restore();
}
function glass(g, w, h) {
  ground(g, w, h, '#eadb2c'), says(g, 'ΤΖΑΜΙΑ', w / 2, h * 0.16, w * 0.6, 'plain', h * 0.23, '#c5402c'), says(g, 'ΚΡΥΣΤΑΛΛΑ', w / 2, h * 0.4, w * 0.86, 'plain', h * 0.23, '#23484f'), says(g, 'ΚΑΘΡΕΦΤΕΣ', w / 2, h * 0.64, w * 0.86, 'plain', h * 0.23, '#23484f');
  (g.fillStyle = '#b8322a'), g.fillRect(0, h * 0.84, w, h * 0.16);
}
function disc(g, w, h) {
  ground(g, w, h, '#6b625c'), (g.fillStyle = '#e9e7e2'), g.beginPath(), g.ellipse(w / 2, h / 2, w * 0.47, h * 0.46, 0, 0, 7), g.fill();
  says(g, 'ATHENS', w / 2, h * 0.26, w * 0.6, 'slab', h * 0.17, '#33363c'), says(g, 'LYDIA', w / 2, h * 0.5, w * 0.7, 'slab', h * 0.22, '#33363c'), says(g, 'HOTEL', w / 2, h * 0.75, w * 0.5, 'slab', h * 0.16, '#33363c');
}
const green = (g, w, h) => { ground(g, w, h, '#d9d8d2'); (g.fillStyle = '#1c7d4c'), g.fillRect(0, h * 0.04, w * 0.52, h * 0.96); (g.fillStyle = '#1b2422'), g.fillRect(w * 0.08, h * 0.12, w * 0.36, h * 0.5); (g.fillStyle = '#8d9290'), g.fillRect(w * 0.55, h * 0.04, w * 0.41, h * 0.96); (g.fillStyle = '#666b6a'); for (let y = h * 0.06; y < h; y += 8) g.fillRect(w * 0.55, y, w * 0.41, 2); };

const upP = [[5.5, 'blind', { tint: ORANGE }], [9.6, 'blind'], [14.76, 'blind', { tint: ORANGE }]];
const upL = [[4, 'blind', { tint: ORANGE }], [8.2, 'blind'], [12.2, 'blind', { tint: ORANGE }], [16.4, 'blind'], [21.1, 'blind', { tint: ORANGE }], [22.13, 'blind']];
const hotel = {
  name: 'liosion-peisistratou hotel', at: AT, seed: 11890, levels: 5, gf: 4.4, fh: 3.35, back: 0, first: 1, paint: MAUVE, slab: [0.2, SLAB],
  ring: [[-3.1, -43.4, 1], [-4.2, -21.3, 1], [-18.9, -22, 0], [-17.9, -42.8, 2], [-10.8, -42.4, 2], [-10.8, -43.8, 0]],
  frames: { L: { wall: 0 }, P: { wall: 1 } },
  storeys: { 0: upL, 1: upP },
  plain: [['P', 0, 2.9, -0.8, 4.4, 0, 0xdedcd4], ['P', 2.9, null, -0.8, 4.4, 0, 0xc4bfb6], ['L', 0, 10, -0.8, 4.4, 0, 0xc4bfb6], ['L', 10, null, -0.8, 4.4, 0, GRANITE]],
  panes: [
    ['L', 11.6, 13, 0, 2.6, 0.05, DOOR], ['L', 14.1, 16.9, 0.5, 2.9, 0.05, BIG, OFFICE], ['L', 17.6, 19.2, 0.5, 2.9, 0.05, SHOP, OFFICE],
  ],
  boxes: [
    ...four.flatMap((k) => [['P', 0, 5.5, hy(k) - 0.1, hy(k) + 0.08, 0, 1.2, SLAB], ['P', 9.6, 14.76, hy(k) - 0.1, hy(k) + 0.08, 0, 1.2, SLAB], ['L', -1.2, 4, hy(k) - 0.1, hy(k) + 0.08, 0, 1.2, SLAB], ['L', 8.2, 12.2, hy(k) - 0.1, hy(k) + 0.08, 0, 1.2, SLAB], ['L', 16.4, 21.1, hy(k) - 0.1, hy(k) + 0.08, 0, 1.2, SLAB]]),
    ['P', 0, 14.76, 17.75, 17.98, 0, 1.3, SLAB], ['L', -1.3, 22.1, 17.75, 17.98, 0, 1.3, SLAB],
    ['P', 2.9, 12.1, 17.98, 20.5, 1, 1.25, 0x26262a], ['L', 10, 13.9, 2.85, 3.15, 0, 0.8, GRANITE],
  ],
  rails: four.flatMap((k) => [['P', 0, 5.5], ['P', 9.6, 15.9], ['L', -1.15, 4], ['L', 8.2, 12.2], ['L', 16.4, 21.1]].map(([f, a, z]) => [f, a, z, hy(k) + 0.08, 0.95, 1.15, 'bars', 0x5c5b5e])),
  // Drawn, since a WINDOW pane brings the grey of the house on to the orange. Some of them are lit at night.
  boards: [
    ...four.flatMap((k) => [['P', 0.7, 'french'], ['P', 3.8, 'french'], ['P', 11.6, 'french'], ['L', 1.4, 'french'], ['L', 9.6, 'french'], ['L', 18.2, 'french'], ['P', 6.6, 'sash'], ['L', 5.2, 'sash'], ['L', 13.4, 'sash']].map(([f, u, kind], n) => [f, u, u + (kind === 'sash' ? 1.8 : 1.3), hy(k) + (kind === 'sash' ? 0.95 : 0.1), hy(k) + 2.4, 0.04, kind, (n * 5 + k * 3) % 7 < 2 ? 0.25 : 0])),
    ['P', 2.95, 12.05, 18, 20.45, 1.28, 'roof', 0.3], ['P', 5.65, 9.5, hy(1) - 0.75, hy(1) + 0.8, 0.05, 'name', 0.3],
    ['P', 0.1, 2.7, 0, 3, 0.05, 'shutter'], ['P', 3, 6.1, 0, 2.95, 0.05, 'shutter'], ['P', 2.95, 6.15, 3, 4.25, 0.12, 'glass', 0.15],
    ['P', 6.3, 14.74, 2.95, 4.2, 0.12, 'lube', 0.15], ['P', 6.4, 9.6, 0, 2.93, 0.05, 'barred', 0.06], ['P', 9.6, 10.3, 0, 2.93, 0.08, 'pillar'], ['P', 10.3, 13.95, 0, 2.93, 0.05, 'barred', 0.06], ['P', 13.95, 14.7, 0, 2.93, 0.08, 'pillar'],
    ['L', 0.02, 9.9, 2.95, 4.2, 0.12, 'lube', 0.15], ['L', 0.05, 0.75, 0, 2.93, 0.08, 'pillar'], ['L', 0.75, 4.7, 0, 2.93, 0.05, 'barred', 0.06], ['L', 4.7, 5.4, 0, 2.93, 0.08, 'pillar'], ['L', 5.4, 9.9, 0, 2.93, 0.05, 'barred', 0.06], ['L', 5.9, 6.8, 1.5, 2.4, 0.09, 'motul'],
    ['L', 11.6, 12.8, 3.25, 4.2, 0.06, 'disc', 0.2], ['L', 14.1, 16.9, 3.1, 4, 0.1, 'athens', 0.35], ['L', 17.6, 20.7, 3.1, 4, 0.1, 'lydia', 0.35], ['L', 19.25, 20.7, 0.1, 2.9, 0.06, 'shutter'],
  ],
  pictures: {
    roof: plate(560, 150, '#26262a', [['HOTEL', 0.28, 'plain', 66, '#f1f0ec'], ['ATHENS LYDIA', 0.74, 'plain', 66, '#f1f0ec']]), french: [100, 176, panes(2)], sash: [130, 104, panes(2)], name: plate(390, 150, '#8f8587', [['HOTEL', 0.28, 'slab', 60, '#ffffff'], ['ATHENS LYDIA', 0.72, 'slab', 54, '#ffffff']]),
    lube: [700, 104, lube], glass: [340, 133, glass], barred: [340, 260, barred], pillar: [70, 290, pillar], disc: [130, 104, disc], shutter: [160, 160, slats('#8b9698', '#667073')],
    motul: plate(90, 90, '#c22a2c', [['MOTUL', 0.42, 'plain', 22, '#f5f2ee']]), athens: plate(300, 96, '#dfe2e6', [['ATHENS', 0.54, 'slab', 66, '#2c4f9e']]), lydia: plate(330, 96, '#dfe2e6', [['LYDIA', 0.54, 'slab', 70, '#2c4f9e']]),
  },
  glows: [['L', 12.3, 1.2, 2.8, 1.8, 1.8, 1.2]],
  street: [['clear', 'P', 2.1, 11, 1.5, 'tree'], ['clear', 'P', 11.5, 3, 1.5, 'tree'], ['clear', 'P', 11.6, 10.2, 1.5, 'tree'], ['clear', 'L', 10.4, 12.1, 1.5, 'tree'], ['clear', 'L', 18.9, 12.4, 1.5, 'tree'], ['clear', 'L', 19.2, 3.8, 1.5, 'tree'],
    ['orange', 'P', 1.2, 22, 1.5]],
};

const CREAM = 0xece2b8, GREY = 0x94979c, PALE = 0xdfe0de;
function brick(g, w, h) {
  ground(g, w, h, '#a39c9d'); for (let r = 0, y = 2; y < h; y += 9, r++) for (let x = (r % 2) * 9 - 9; x < w; x += 18) (g.fillStyle = '#5f5a5e'), g.fillRect(x, y, 12, 3);
}
function taxi(g, w, h) {
  const f = g.createLinearGradient(0, 0, w, 0); f.addColorStop(0, '#e9b23a'), f.addColorStop(1, '#d9503a'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  says(g, 'ΤΑΞΙ', w * 0.22, h * 0.17, w * 0.3, 'plain', h * 0.17, '#33211a'), says(g, 'ΣΚΛΑΒΗΣ', w / 2, h * 0.5, w * 0.84, 'plain', h * 0.44, '#1d1a1a', 800);
  for (let k = 0; k < 28; k++) (g.fillStyle = k % 2 ? '#e8c23a' : '#1d1a1a'), g.fillRect((w * k) / 28, h * 0.82, w / 28, h * 0.08), (g.fillStyle = k % 2 ? '#1d1a1a' : '#e8c23a'), g.fillRect((w * k) / 28, h * 0.9, w / 28, h * 0.08);
}
const cab = (g, w, h) => { ground(g, w, h, '#e3b62d'); (g.fillStyle = '#1f2628'), g.fillRect(w * 0.06, 0, w * 0.5, h * 0.94); (g.fillStyle = 'rgba(200,215,220,.2)'), g.fillRect(w * 0.18, 0, w * 0.12, h * 0.94); (g.fillStyle = '#2354a6'), g.fillRect(w * 0.6, 0, w * 0.29, h); (g.fillStyle = '#17397a'); for (let y = 2; y < h; y += 8) g.fillRect(w * 0.6, y, w * 0.29, 2); };
const desk = (g, w, h) => { ground(g, w, h, '#1d2022'); (g.fillStyle = '#6b4a38'); for (let k = 0; k <= 3; k++) g.fillRect((w - 7) * (k / 3), h * 0.4, 7, h * 0.6); g.fillRect(0, h * 0.38, w, 7), g.fillRect(0, h - 7, w, 7); (g.fillStyle = '#eceae6'), g.fillRect(w * 0.04, h * 0.44, w * 0.24, h * 0.2), (g.fillStyle = '#cf3a30'), g.fillRect(w * 0.04, h * 0.64, w * 0.24, h * 0.14); };
const taxis = {
  name: 'liosion-peisistratou taxis', at: AT, seed: 11888, levels: 3, gf: 4.7, fh: 3.2, back: 0, first: 1, paint: CREAM, slab: [0.24, PALE], flats: { rail: 'bars', iron: 0x4f8a78, cloth: 0xd8c9a4, stripes: false },
  ring: [[-18.9, -22, 1], [-35.6, -21.8, 1], [-42.1, -37, 0], [-32.7, -40.9, 2], [-29.9, -33.9, 2], [-26.4, -36.7, 2], [-26.3, -39.6, 2], [-18.1, -39.1, 0]],
  frames: { A: { wall: 0 }, G: { wall: 1 } },
  storeys: { 0: [[8, 'flats'], [12.2, 'blind', { tint: PALE }], [16.72, 'flats']], 1: [[8.2, 'flats'], [16.46, 'flats']] },
  plain: [['A', 0, 11.2, -0.8, 4.7, 0, GREY], ['A', 11.2, null, -0.8, 4.7, 0, 0xdad8d0], ['G', 0, null, -0.8, 4.7, 0, GREY]],
  panes: [['A', 9.2, 11.1, 5.6, 7.1, 0.04, WINDOW, 0, 1, 1], ['A', 9.2, 11.1, 8.8, 10.3, 0.04, WINDOW, 0, 1, 2], ...[[0.8, 3.5], [4.1, 7], [7.6, 10.8]].map(([a, z]) => ['A', a, z, 3.6, 4.25, 0.05, SHOP, SMALL]), ['A', 5.6, 7, 1, 3.05, 0.05, SHOP, OFFICE], ['G', 13.2, 15.8, 3.6, 4.25, 0.05, SHOP, SMALL], ['G', 10.6, 12, 0, 2.6, 0.05, DOOR]],
  boxes: [
    ...[0, 3.6, 7.1, 10.85].map((u) => ['A', u, u + 0.45, -0.8, 4.6, 0, 0.14, 0xa5a8ac]), ['A', 0, 11.3, 3.12, 3.5, 0, 0.1, 0xa5a8ac], ['A', 4.1, 5.5, 0, 2.3, 0, 0.07, 0x8ba3b1],
    ...[12.6, 16].map((u) => ['G', u, u + 0.45, -0.8, 4.6, 0, 0.14, 0xa5a8ac]), ['A', 14.75, 16.72, 3.05, 4.4, 0, 0.12, 0xe6e4dc], ['A', 0, 16.72, 11.1, 11.75, -0.2, 0.1, CREAM], ['G', 0, 16.46, 11.11, 11.74, -0.2, 0.09, CREAM],
  ],
  cloths: [['A', 11.4, 14.6, 2.95, 1.1, 0.7, 0xd9ccb0], ['A', 12.4, 16.5, 7.7, 1.4, 1, 0xdccba0], ['A', 8.4, 16.4, 10.95, 1.5, 0.8, 0xdac8a2]],
  boards: [['A', 0.5, 3.55, 0, 3.1, 0.06, 'brick'], ['G', 13.1, 15.95, 0, 3.1, 0.06, 'brick'], ['A', 7.6, 10.8, 0.85, 3.08, 0.06, 'desk', 0.06], ['A', 11.4, 14.6, 3, 4.3, 0.14, 'taxi', 0.3], ['A', 11.4, 14.6, 0, 2.95, 0.06, 'cab', 0.08], ['A', 14.8, 16.7, 0, 3, 0.05, 'green'],
    ['G', 1, 4, 0, 3, 0.05, 'roller'], ['G', 5.4, 9, 0, 3, 0.05, 'roller']],
  pictures: { brick: [250, 250, brick], taxi: [340, 138, taxi], cab: [250, 230, cab], desk: [300, 208, desk], green: [240, 270, green], roller: [160, 160, slats('#b9b096', '#8e866f')] },
};

const BASE = 0x7f8790, WHITE = 0xf0eee6;
const bays = ['S', 'R'].flatMap((f) => [0, 1, 2, 3].map((k) => [f, k]));
const depot = {
  name: 'liosion-peisistratou depot', at: AT, seed: 26268, levels: 2, gf: 3.3, fh: 5.7, back: 0, first: 1, paint: WHITE, slab: [0.2, WHITE], worn: 0.15,
  // The long walls have a point in their middle, since whatever hangs on a house must be within 20 m of a corner of its ring.
  ring: [[16.5, -62.5, 2], [50.25, -59, 2], [84, -55.5, 1], [80, -17.5, 1], [46.25, -21, 1], [12.5, -24.5, 1]],
  frames: { E: { wall: 2 }, R: { wall: 3 }, S: { wall: 4 }, W: { wall: 5 }, N: { wall: 0 }, M: { wall: 1 } },
  storeys: { 0: [[33.93, 'blind']], 1: [[33.93, 'blind']], 2: [[38.21, 'blind']], 3: [[33.93, 'blind']], 4: [[33.93, 'blind']], 5: [[38.23, 'blind']] },
  plain: [['S', 0, null, -0.8, 3.3, 0, BASE], ['R', 0, null, -0.8, 3.3, 0, BASE], ['W', 0, null, -0.8, 3.3, 0, BASE], ['E', 0, null, -0.8, 3.3, 0, BASE], ['N', 0, null, -0.8, 3.3, 0, BASE], ['M', 0, null, -0.8, 3.3, 0, BASE]],
  panes: [
    ...bays.flatMap(([f, k]) => [1.5, 3.6, 5.7].map((u) => [f, u + 8.2 * k, u + 1.8 + 8.2 * k, 4.9, 6.4, 0.05, SHOP, OFFICE]).concat([[f, 1.9 + 8.2 * k, 4.7 + 8.2 * k, 1.3, 2.4, 0.05, SHOP, OFFICE]])),
    ...[2, 9, 16, 23, 30, 34].flatMap((u) => [['W', u, u + 1.8, 4.6, 6.3, 0.05, SHOP, OFFICE], ['W', u - 0.3, u + 2.3, 1.7, 2.6, 0.05, SHOP, SMALL]]),
  ],
  boxes: [['S', -0.4, 33.93, 8.7, 9.05, 0, 0.45, WHITE], ['R', 0, 33.9, 8.7, 9.05, 0, 0.45, WHITE], ['W', 0, 38.2, 8.71, 9.04, 0, 0.4, WHITE], ['S', 0.5, 4.6, 3.45, 4.5, 0, 0.12, 0x33363a], ['W', 37.6, 37.75, 0, 8.6, 0, 0.15, 0xa9abaa]],
  boards: [], pictures: {},
  street: [['mulberry', 'S', 4.5, 11, 0.8], ['mulberry', 'S', 9.5, 11.5, 0.8], ['mulberry', 'S', 1.6, 20, 0.7], ['bush', 'S', 7, 19, 1], ['bush', 'S', 10, 18, 1]],
};

export const PORTRAITS = { '13_17': { 11890: hotel, 11888: taxis, 26268: depot } };
