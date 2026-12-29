// Εγνατία and Ίωνος Δραγούμη, measured on panoramas of 23 May 2026, a Saturday, and 11 August 2026, a Tuesday (mapillary 1507002687497624, 995171626359080, 1318920313662650, 1031585883193431, 2297928697686833, 1409039131042189, 1753277779356666).
// Some shops have their shutters down in August for the holidays: how they look when open is taken from May.
import { BIG, CAFE, CLOTHES, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [15, -561], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** Bills pasted over an empty shop, one over the other: only their colours. */
const bills = (back, n, wide = 300) => [wide, 120, (g, w, h) => {
  ground(g, w, h, back);
  for (let k = 0; k < n * 4; k++) { const x = ((k % n) * w) / n + 2 + ((k * 7) % 5), y = h * (0.12 + 0.22 * Math.floor(k / n)) + ((k * 5) % 6), a = w / n - 6, b = h * 0.2; (g.fillStyle = ['#d9d3c8', '#c9584e', '#e2ddd2', '#b9a08c', '#d8b35a'][(k * 7 + (k >> 2)) % 5]), g.fillRect(x, y, a, b), (g.fillStyle = 'rgba(40,30,40,.5)'), g.fillRect(x + a * 0.12, y + b * 0.16, a * 0.76, b * 0.16), g.fillRect(x + a * 0.12, y + b * 0.5, a * 0.5, b * 0.1); }
}];
/** A line of paint that says nothing. */
const scrawl = (g, x0, wide, y0, high, col, thick) => { (g.strokeStyle = col), (g.lineWidth = thick), (g.lineJoin = g.lineCap = 'round'), g.beginPath(); for (let k = 0; k <= 26; k++) { const t = k * 1.35 + x0, x = x0 + (wide * k) / 26 + high * 0.35 * Math.sin(t), y = y0 + high * 0.5 * Math.cos(t * 1.1); g[k ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); };
/** Letters that the photographs do not let one read. */
const glare = (back, col) => [220, 60, (g, w, h) => { ground(g, w, h, back), (g.fillStyle = col); for (let k = 0; k < 8; k++) g.fillRect(w * (0.1 + k * 0.1), h * (0.36 + 0.06 * (k % 2)), w * 0.075, h * (0.34 - 0.08 * (k % 3))); }];

// ---- the block with the folded front, over Coffee Island
const SAND = 0xb9aa91, G = 4.5, H = 2.9, NL = 18.33, EL = 20.2, y = (k) => G + H * k;
const folds = (f, len, n, far) => { const b = len / n; return {
  panes: up(8, (k) => [[f, 0.05, len - 0.05, y(k) + 1.05, y(k) + 2.55, 0.05, BIG, OFFICE, n * 3, k + 1]]),
  boxes: [...up(8, (k) => [[f, 0, len, y(k) - 0.35, y(k) + 1.05, 0, 0.12, SAND], [f, 0, len, y(k) + 1, y(k) + 1.1, 0, 0.3, 0xcfc3ad]]), [f, 0, len, y(7) + 2.55, y(8) + 0.4, 0, 0.35, SAND], ...up(n + 1, (k) => [[f, Math.max(0, b * k - 0.3), Math.min(len, b * k + 0.3), G, y(8), 0, 0.14, 0xa99a82]]),
    // two of three bays stand out as a prow
    ...up(8, (k) => up(n, (j) => ((j + far) % 3 === 2 && k < 7 ? [] : [[f, b * j + 0.9, b * (j + 1) - 0.9, y(k) + 0.95, y(k) + 1.12, 0, 0.62, 0xcfc3ad], [f, b * j + 0.9, b * (j + 1) - 0.9, y(k) + 2.5, y(k) + 2.65, 0, 0.55, 0xa99a82]]))),
    ...up(8, (k) => up(2, (j) => { const u = b * ((j * 2 + k) % n) + 0.4; return [[f, u, u + 0.8, y(k) + 0.3, y(k) + 0.85, 0.14, 0.5, 0xdedbd2]]; }))],
  boards: up(8, (k) => up(n, (j) => ((j + far) % 3 === 2 && k < 7 ? [] : [[f, b * j + 0.9, b * (j + 1) - 0.9, y(k) - 0.25, y(k) + 0.96, 0.14, (j + k) % 2 ? 'fold' : 'dolf', 0, -0.46]]))),
}; };
const n = folds('N', NL, 4, 0), e = folds('E', EL, 5, 1);
const folded = {
  name: 'egnatia-dragoumi folded', at: AT, seed: 9455, levels: 9, gf: G, fh: H, back: 0, first: 10, paint: SAND, worn: 0.45,
  ring: [[-12.4, 2.7, 1], [-24.2, 19.1, 0], [-27.7, 16.6, 2], [-24.7, 12.2, 2], [-36.1, 4.5, 0], [-27.5, -7.7, 1]], frames: { E: { wall: 0 }, N: { wall: 5 } }, storeys: { 0: [[20.2, 'blind']], 5: [[18.33, 'blind']] },
  plain: [['N', 0, null, -0.8, G, 0, 0x4a413a], ['E', 0, null, -0.8, G, 0, 0x5a5148]],
  panes: [...n.panes, ...e.panes,
    ['N', 0.4, 3.5, 0.1, 2.9, 0.06, BIG, CAFE, 2], ['N', 4.2, 7, 0, 2.6, 0.06, BIG, CAFE, 1], ['N', 7.7, 10.6, 0, 2.7, 0.06, BIG, CLOTHES, 1], ['N', 11.2, 14.1, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['N', 14.9, 18, 0, 2.9, 0.06, BIG, CAFE, 2],
    ['E', 17.4, 19.8, 0.1, 2.9, 0.06, BIG, CAFE, 1], ['E', 14.9, 16.9, 0.1, 2.5, 0.06, BIG, CLOTHES, 1], ['E', 9.3, 12.4, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['E', 5.2, 8.6, 0.1, 2.9, 0.06, BIG, CLOTHES, 2], ['E', 1, 4.4, 0.1, 2.9, 0.06, BIG, CAFE, 2]],
  boxes: [...n.boxes, ...e.boxes, ['N', -2, NL, 4.1, 4.4, 0, 2, 0xa9a192], ['E', 0, EL + 2, 4.1, 4.4, 0, 2, 0xa9a192],
    ...[[0, 0.35], [3.6, 3.95], [7.2, 7.55], [10.7, 11.1], [14.2, 14.8], [18, 18.33]].map(([a, z]) => ['N', a, z, -0.4, 4.1, 0, 0.2, 0x3a322c]), ...[0.4, 4.5, 8.7, 12.5, 17, 19.85].map((u) => ['E', u, u + 0.35, -0.4, 4.1, 0, 0.2, 0x8a94a0])],
  boards: [...n.boards, ...e.boards,
    ['N', 0.35, 3.6, 2.95, 3.75, 0.1, 'espresso', 1], ['E', 17.4, 19.8, 2.95, 4.05, 0.1, 'moon', 0.8], ['N', 4, 7.15, 2.65, 3.6, 0.22, 'island', 0.8], ['N', 7.6, 10.65, 2.75, 3.8, 0.12, 'outlet', 0.4], ['N', 11.15, 14.15, 2.75, 3.95, 0.12, 'level', 1], ['N', 14.85, 18.1, 2.95, 3.85, 0.12, 'mikel', 0.9],
    ['E', 12.95, 14.85, 0.1, 3.7, 0.1, 'sea', 0.2], ['E', 14.9, 16.9, 2.55, 3.7, 0.1, 'sails', 0.5], ['E', 5.2, 8.6, 3, 3.8, 0.1, 'red', 0.6], ['E', 9.3, 12.4, 3, 3.8, 0.1, 'white', 0.6], ['E', 1, 4.4, 3, 3.8, 0.1, 'brown', 0.6],
    // the paint on the first storey round the corner, and the long sign over it
    ['N', 0.3, 5.6, y(0) + 0.05, y(0) + 1, 0.64, 'paint'], ['E', 14.5, 19.9, y(0) + 0.05, y(0) + 1, 0.64, 'paint'], ['N', 3.5, 10.5, y(1) + 0.02, y(1) + 0.92, 0.66, 'wine', 0.2], ['E', 13, 19.6, y(1) + 0.02, y(1) + 0.92, 0.66, 'wine', 0.2]],
  pictures: {
    fold: [120, 50, (g, w, h) => { ground(g, w, h, '#a3957e'), (g.fillStyle = '#c0b198'), g.beginPath(), g.moveTo(0, 0), g.lineTo(w * 0.55, 0), g.lineTo(w * 0.35, h), g.lineTo(0, h), g.fill(), (g.fillStyle = '#8d806b'), g.beginPath(), g.moveTo(w * 0.35, h), g.lineTo(w * 0.55, 0), g.lineTo(w, h), g.fill(); }],
    dolf: [120, 50, (g, w, h) => { ground(g, w, h, '#b7a88f'), (g.fillStyle = '#93866f'), g.beginPath(), g.moveTo(w, 0), g.lineTo(w * 0.5, 0), g.lineTo(w * 0.7, h), g.lineTo(w, h), g.fill(), (g.fillStyle = '#a69881'), g.beginPath(), g.moveTo(w * 0.7, h), g.lineTo(w * 0.5, 0), g.lineTo(0, h), g.fill(); }],
    espresso: plate(330, 82, '#1c1c1e', [['THE ESPRESSO', 0.52, 'tight', 50, '#e9f4ff']]), moon: [200, 92, (g, w, h) => { ground(g, w, h, '#1c1c1e'), (g.fillStyle = '#e4f1fa'), g.beginPath(), g.arc(w / 2, h / 2, 32, 0, 7), g.fill(), (g.fillStyle = '#7fb6cf'), g.beginPath(), g.arc(w / 2, h / 2, 24, 0, 7), g.fill(), (g.fillStyle = '#e4f1fa'), g.beginPath(), g.moveTo(w / 2 - 14, h * 0.7), g.lineTo(w / 2 + 2, h * 0.3), g.lineTo(w / 2 + 14, h * 0.62), g.fill(); }],
    island: [330, 100, (g, w, h) => { ground(g, w, h, '#3a322e'), (g.fillStyle = '#e8a92c'); for (let k = 0; k < 5; k++) { const a = (k * 2 * Math.PI) / 5 - 1.2; g.beginPath(), g.ellipse(58 + 20 * Math.cos(a), 52 + 20 * Math.sin(a), 19, 9, a, 0, 7), g.fill(); } says(g, 'COFFEE', w * 0.56, h * 0.32, w * 0.42, 'fat', 42, '#f3efe8'), says(g, 'ISLAND', w * 0.55, h * 0.7, w * 0.42, 'fat', 42, '#f3efe8'), g.beginPath(), (g.fillStyle = '#e8a92c'), g.moveTo(w * 0.86, h), g.lineTo(w * 0.93, 0), g.lineTo(w * 0.96, 0), g.lineTo(w * 0.89, h), g.fill(); }],
    outlet: plate(300, 104, '#1f2126', [['OUTLET', 0.52, 'didot', 62, '#d5d3cd']]),
    level: [300, 120, (g, w, h) => { ground(g, w, h, '#f1ece6'), says(g, 'ONE', w * 0.36, h * 0.28, w * 0.4, 'slab', 46, '#6d2430'), says(g, 'LEVEL UP', w * 0.42, h * 0.62, w * 0.62, 'slab', 40, '#6d2430'), says(g, 'STEEL CHAIN ACCESSORIES', w * 0.44, h * 0.88, w * 0.7, 'plain', 14, '#4a3a3c'), (g.fillStyle = '#6d2430'); for (let k = 0; k < 6; k++) g.fillRect(w * (0.74 + 0.025 * k), h * (0.14 + 0.12 * k), w * 0.16, h * 0.08); }],
    mikel: [330, 92, (g, w, h) => { ground(g, w, h, '#2b1d16'), (g.fillStyle = '#b5322c'), g.beginPath(), g.arc(48, h / 2, 36, 0, 7), g.fill(), (g.fillStyle = '#efe4d2'), g.beginPath(), g.arc(48, h / 2, 26, 0, 7), g.fill(), (g.fillStyle = '#5a3a2a'), g.beginPath(), g.arc(48, h / 2 + 2, 14, 0, 7), g.fill(), says(g, 'mikel', w * 0.44, h * 0.5, w * 0.28, 'soft', 50, '#e9a53a'), says(g, 'coffee', w * 0.76, h * 0.52, w * 0.32, 'soft', 44, '#f3ede2'); }],
    sea: [110, 200, (g, w, h) => { ground(g, w, h, '#2f9fc0'), (g.fillStyle = '#1d6f8e'); for (let k = 0; k < 9; k++) g.beginPath(), g.ellipse(w * ((k * 0.37) % 1), h * (0.1 + 0.1 * k), 24, 8, k, 0, 7), g.fill(); (g.fillStyle = '#c9ecf4'); for (let k = 0; k < 6; k++) g.fillRect(w * 0.2, h * (0.2 + 0.11 * k), w * (0.35 + 0.05 * (k % 3)), 5); }],
    sails: [200, 110, (g, w, h) => { ground(g, w, h, '#1c1c1e'); for (let k = 0; k < 3; k++) (g.fillStyle = '#3fa7c4'), g.beginPath(), g.moveTo(8 + k * 64, 4), g.lineTo(64 + k * 64, 4), g.lineTo(60 + k * 64, h - 14), g.lineTo(36 + k * 64, h - 2), g.lineTo(12 + k * 64, h - 14), g.fill(), (g.fillStyle = '#10313c'), g.fillRect(24 + k * 64, 30, 24, 8), g.fillRect(30 + k * 64, 46, 12, 28); }],
    red: glare('#8f2a2a', '#f3e7df'), white: glare('#e9e6df', '#5b4a44'), brown: glare('#3a2d26', '#d9b98a'), wine: glare('#7b3343', '#e6cfd2'),
    paint: [340, 62, (g, w, h) => { ground(g, w, h, '#5d8fae'), scrawl(g, 20, w - 50, h * 0.52, h * 0.62, '#23344a', 17), scrawl(g, 20, w - 50, h * 0.52, h * 0.62, '#e08a3c', 11); }],
  },
  glows: [['N', 2, 1.4, 3, 2, 2, 2], ['N', 5.6, 1.4, 3, 2.7, 2, 1.1], ['N', 12.6, 1.4, 3, 2.7, 2.4, 2], ['N', 16.5, 1.4, 3, 2.6, 1.9, 1], ['E', 18.4, 1.4, 3, 2, 2, 2], ['E', 7, 1.4, 3, 2.4, 1.9, 1.5]],
};

// ---- the restored house with the arcade of blind arches
const CREAM = 0xe0d7bb, G2 = 4.5, H2 = 3.8, y2 = (k) => G2 + H2 * k, N2 = 15.6, W2 = 23.18;
/** The ground floor of the house: arches closed with green panes or corrugated iron, and painted over by everybody. arch: [from, to, kind] in metres. */
const arcade = (wide, long, arches) => [wide, 180, (g, w, h) => {
  const m = w / long, base = h - 2, r = [];
  ground(g, w, h, '#d9d1b8'), (g.fillStyle = 'rgba(120,110,85,.35)'); for (let k = 1; k < 7; k++) g.fillRect(0, base - k * 24, w, 1.5);
  for (const [a, z, kind] of arches) {
    const x = a * m, q = z * m, half = (q - x) / 2, top = kind === 'square' ? 24 : 22, bow = (grow) => { g.beginPath(), g.moveTo(x - grow, base), kind === 'square' ? (g.lineTo(x - grow, top - grow), g.lineTo(q + grow, top - grow)) : (g.lineTo(x - grow, top + half * 0.92), g.ellipse((x + q) / 2, top + half * 0.92, half + grow, half * 0.92 + grow, 0, Math.PI, 0)), g.lineTo(q + grow, base), g.fill(); };
    (g.fillStyle = '#e8dfc4'), bow(6), (g.fillStyle = kind === 'door' ? '#3b352c' : kind === 'iron' || kind === 'square' ? '#9da3a0' : '#93aea5'), bow(0), r.push([x, q, half, top]);
    if (kind === 'iron' || kind === 'square') { (g.fillStyle = 'rgba(60,65,65,.35)'); for (let v = x + 3; v < q; v += 6) g.fillRect(v, top + half * 0.9, 2, h); (g.fillStyle = '#6d6a68'), g.beginPath(), g.moveTo(x + 2, top + half * 0.7), g.lineTo(x + half, top + 2), g.lineTo(q - 2, top + half * 0.7), g.lineTo(q - half * 0.5, top + half * 1.15), g.lineTo(x + 4, top + half * 0.9), g.fill(); }
    if (kind === 'fan') { (g.strokeStyle = '#6b5a3c'), (g.lineWidth = 4), g.beginPath(), g.moveTo(x, top + half * 0.92), g.lineTo(q, top + half * 0.92); for (let k = 1; k < 5; k++) { const t = Math.PI + (k * Math.PI) / 5; g.moveTo((x + q) / 2 + half * 0.35 * Math.cos(t), top + half * 0.92 + half * 0.32 * Math.sin(t)), g.lineTo((x + q) / 2 + half * Math.cos(t), top + half * 0.92 + half * 0.92 * Math.sin(t)); } g.stroke(), g.beginPath(), g.ellipse((x + q) / 2, top + half * 0.92, half, half * 0.92, 0, Math.PI, 0), g.stroke(); }
    if (kind === 'iron') scrawl(g, x + 8, q - x - 24, base - 40, 40, '#1c4d33', 13), scrawl(g, x + 8, q - x - 24, base - 40, 40, '#3f9a66', 8); else if (kind === 'square') scrawl(g, x + 8, q - x - 22, base - 44, 48, '#6b2030', 11);
    else if (kind !== 'door') scrawl(g, x + 6, q - x - 20, base - 16, 18, '#37443f', 2.5), (g.fillStyle = 'rgba(225,235,230,.4)'), g.fillRect(x + 6, base - 62, q - x - 14, 26);
  }
  for (let k = 0; k + 1 < r.length; k++) scrawl(g, r[k][1] + 6, Math.max(6, r[k + 1][0] - r[k][1] - 16), base - 30 - 14 * (k % 2), 12, ['#2f3a3a', '#7a2a30'][k % 2], 2);
  if (long > 20) scrawl(g, w * 0.2, w * 0.3, base - 42, 62, '#8f9694', 17), scrawl(g, w * 0.2, w * 0.3, base - 42, 62, '#1d1f20', 11), scrawl(g, w * 0.55, w * 0.24, base - 36, 50, '#1d1f20', 12);
}];
const NW = [2, 5.4, 8.7, 11.9, 14.4], WW = [1.6, 4.9, 8.2, 11.6, 15, 18.3, 21.6];
const arches = {
  name: 'egnatia-dragoumi arches', at: AT, seed: 23235, levels: 5, gf: G2, fh: H2, back: 0, first: 9, paint: CREAM, worn: 0.15,
  ring: [[15.6, 21.2, 0], [9.1, 30.8, 2], [8.7, 32.2, 2], [6.2, 30.5, 2], [0.5, 38.9, 0], [-10.3, 31.6, 1], [2.7, 12.4, 1]], frames: { W: { wall: 5 }, N: { wall: 6 } }, storeys: { 5: [[23.19, 'blind']], 6: [[15.62, 'blind']] },
  plain: [['N', 0, null, -0.8, G2, 0, 0xd9d1b8], ['W', 0, null, -0.8, G2, 0, 0xd9d1b8]],
  panes: [...up(2, (k) => [...NW.map((u) => ['N', u - 0.65, u + 0.65, y2(k) + 0.45, y2(k) + 2.95, 0.05, BIG, OFFICE, 1, k + 1]), ...WW.map((u) => ['W', u - 0.65, u + 0.65, y2(k) + 0.45, y2(k) + 2.95, 0.05, BIG, OFFICE, 1, k + 1])]), ...NW.map((u) => ['N', u - 0.5, u + 0.5, 17, 18, 0.05, BIG, OFFICE, 1, 4]), ...WW.map((u) => ['W', u - 0.5, u + 0.5, 17, 18, 0.05, BIG, OFFICE, 1, 4])],
  boxes: [
    ...['N', 'W'].flatMap((f) => { const l = f === 'N' ? N2 : W2; return [[f, 0, l, 12.1, 12.45, 0, 0.35, 0xe6dbbb], [f, 0, l, 12.45, 12.8, 0, 0.7, 0xe6dbbb], [f, 0, l, 19.5, 19.9, -0.3, 0.12, 0xe6dfcc], [f, 0, l, 8.1, 8.25, 0, 0.1, 0xe6dbbb], ...up(6, (k) => [[f, 0, l, 13.6 + k, 13.63 + k, 0, 0.02, 0xc6baa0]])]; }),
    ...up(2, (k) => [...NW.map((u) => ['N', u, 1]), ...WW.map((u) => ['W', u, 1])].flatMap(([f, u]) => [[f, u - 0.85, u - 0.65, y2(k) + 0.45, y2(k) + 3.05, 0, 0.1, 0xe9e0c4], [f, u + 0.65, u + 0.85, y2(k) + 0.45, y2(k) + 3.05, 0, 0.1, 0xe9e0c4], [f, u - 0.03, u + 0.03, y2(k) + 0.45, y2(k) + 2.95, 0.04, 0.09, 0xf0ece0], [f, u - 0.9, u + 0.9, y2(k) + 0.25, y2(k) + 0.45, 0, 0.18, 0xe9e0c4]])),
    ...up(2, (k) => [[5.4, 'N'], [8.7, 'N'], [11.9, 'N'], [8.2, 'W'], [15, 'W']].map(([u, f]) => [f, u - 1.1, u + 1.1, y2(k) + 0.1, y2(k) + 0.26, 0, 0.8, 0xe6dbbb])), ...[...NW.map((u) => ['N', u]), ...WW.map((u) => ['W', u])].flatMap(([f, u]) => [[f, u - 0.6, u + 0.6, 16.9, 17, 0, 0.08, 0xc6baa0]]),
    // the bare ribs of a canopy that has lost its glass
    ...[['N', N2, 11], ['W', W2, 16]].flatMap(([f, l, m]) => [...up(m, (k) => [[f, (l * (k + 0.5)) / m - 0.05, (l * (k + 0.5)) / m + 0.05, 4.42, 4.6, 0, 1.9, 0x23282a]]), [f, 0, l, 4.42, 4.6, 1.85, 1.95, 0x23282a], ...[0.55, 1, 1.45].map((o) => [f, 0, l, 4.6, 4.63, o, o + 0.04, 0x3a4040])]),
  ],
  rails: up(2, (k) => [[5.4, 'N'], [8.7, 'N'], [11.9, 'N'], [8.2, 'W'], [15, 'W']].map(([u, f]) => [f, u - 1.08, u + 1.08, y2(k) + 0.26, 0.95, 0.77, 'ornate', 0x24282a])),
  boards: [['N', 0.02, N2 - 0.02, -0.1, 4.35, 0.03, 'north'], ['W', 0.02, W2 - 0.02, -0.1, 4.35, 0.03, 'west'], ['N', 3.4, 12.8, 13, 15.9, 0.04, 'lunette', 0.1], ['W', 5.6, 15, 13, 15.9, 0.04, 'lunette', 0.1]],
  pictures: {
    north: arcade(560, 15.6, [[0.35, 2.6, 'green'], [3.3, 5.6, 'square'], [6.5, 9.2, 'iron'], [10.1, 12.3, 'door'], [13.1, 15.2, 'green']]), west: arcade(740, 23.2, [[1.2, 6.6, 'fan'], [8.1, 11, 'green'], [12.7, 16.3, 'green'], [18.2, 21.4, 'green']]),
    lunette: [420, 130, (g, w, h) => { ground(g, w, h, '#e0d4b0'), (g.fillStyle = '#efe7cf'), g.beginPath(), g.ellipse(w / 2, h, w * 0.49, h * 0.97, 0, Math.PI, 0), g.fill(), (g.fillStyle = '#6f93b0'), g.beginPath(), g.ellipse(w / 2, h, w * 0.46, h * 0.88, 0, Math.PI, 0), g.fill(), (g.strokeStyle = '#e9e5d8'), (g.lineWidth = 3), g.beginPath(); for (let k = 1; k < 8; k++) { const t = Math.PI + (k * Math.PI) / 8; g.moveTo(w / 2 + w * 0.2 * Math.cos(t), h + h * 0.4 * Math.sin(t)), g.lineTo(w / 2 + w * 0.46 * Math.cos(t), h + h * 0.88 * Math.sin(t)); } g.stroke(), g.beginPath(), g.ellipse(w / 2, h, w * 0.2, h * 0.4, 0, Math.PI, 0), g.stroke(); }],
  },
};

// ---- the pink house with the loggia, a clothes shop below it and a shut kiosk at its end
const BLUSH = 0xcbbcae, G3 = 4.3, H3 = 3.6, y3 = (k) => G3 + H3 * k;
const loggia = {
  name: 'egnatia-dragoumi loggia', at: AT, seed: 23805, levels: 4, gf: G3, fh: H3, back: 0, first: 9, paint: BLUSH, worn: 0.6,
  ring: [[10.7, 31.9, 2], [9.1, 30.8, 0], [15.6, 21.2, 1], [28.3, 29.7, 0], [23.4, 37.3, 2], [16.2, 47, 2], [6.2, 40.4, 2]], frames: { N: { wall: 2 } }, storeys: { 2: [[15.28, 'blind']] },
  plain: [['N', 0, null, -0.8, G3, 0, 0x5d554c]],
  panes: [['N', 0.3, 5.9, 0.1, 3.1, 0.06, BIG, CLOTHES, 4], ['N', 6.4, 12.2, 0.1, 3.1, 0.06, BIG, CLOTHES, 4], ...up(3, (k) => [['N', 5.3, 6.7, y3(k) + 0.1, y3(k) + 2.6, 0.05, BIG, OFFICE, 1, k + 1], ['N', 8.2, 9.6, y3(k) + 0.1, y3(k) + 2.6, 0.05, BIG, OFFICE, 1, k + 1]])],
  boxes: [
    // the towers at both ends stand forward, so that the middle lies in the shade
    ['N', 0, 4, G3, y3(3) + 0.3, 0, 0.9, BLUSH], ['N', 11, 15.28, G3, y3(3) + 0.3, 0, 0.9, BLUSH], ...up(4, (k) => [['N', 4, 11, y3(k) - 0.15, y3(k) + 0.05, 0, 0.9, 0xb8a99b]]), ['N', 6.9, 7.9, G3, y3(3), 0, 0.12, 0xb8a99b], ...[4.2, 10.4].map((u) => ['N', u, u + 0.4, G3, y3(3), 0.5, 0.9, 0xd8cbbd]),
    ['N', -0.2, 4.4, y3(3) + 0.3, y3(3) + 0.55, 0, 1.6, 0xb5a797], ['N', 10.6, 15.28, y3(3) + 0.3, y3(3) + 0.55, 0, 1.6, 0xb5a797], ...up(3, (k) => [2, 13.1].map((u) => ['N', u - 0.95, u + 0.95, y3(k) + 0.02, y3(k) + 0.2, 0.9, 1.6, 0xb8a99b])),
    ['N', 0, 13.6, 3.85, 4.15, 0, 2, 0x8f877a], ['N', 0, 13.6, 4.15, 4.3, 0, 1.5, 0x8f877a], ...[0, 1.5, 2.95, 4.4, 5.95, 7.9, 9.35, 10.8, 12.2].map((u, k) => ['N', u, u + (k % 4 ? 0.1 : 0.35), -0.4, 3.85, 0, 0.18, 0x33302c]), ['N', 0.3, 12.2, 3.1, 3.2, 0, 0.14, 0x33302c],
    ['N', 13, 15.2, -0.2, 2.5, 0.05, 1.7, 0x8b9190],
  ],
  cloths: [['N', 12.7, 15.28, 3.3, 2.5, 0.75, 0xd9d7d0, 0.1]],
  rails: [...up(3, (k) => [2, 13.1].map((u) => ['N', u - 0.93, u + 0.93, y3(k) + 0.2, 0.9, 1.56, 'ornate', 0x2a2a2a])), ...up(3, (k) => [['N', 4.6, 10.4, y3(k) + 0.05, 0.95, 0.86, 'ornate', 0x2a2a2a]])],
  boards: [...up(3, (k) => [2, 13.1].map((u) => ['N', u - 0.65, u + 0.65, y3(k) + 0.3, y3(k) + 2.9, 0.93, 'slats'])), ['N', 0.6, 5.8, 3.25, 3.75, 0.1, 'name', 0.3], ['N', 13.15, 15, 0, 2.2, 1.73, 'hatch'], ['N', 11.1, 15.2, y3(0) - 0.05, y3(0) + 0.3, 0.92, 'spray'], ['N', 0.1, 3.9, y3(0) - 0.05, y3(0) + 0.3, 0.92, 'spray']],
  pictures: {
    slats: [70, 140, (g, w, h) => { ground(g, w, h, '#ded3c6'), (g.fillStyle = '#7d8478'), g.fillRect(6, 6, w / 2 - 8, h - 10), g.fillRect(w / 2 + 2, 6, w / 2 - 8, h - 10), (g.fillStyle = 'rgba(0,0,0,.25)'); for (let v = 10; v < h - 8; v += 5) g.fillRect(9, v, w / 2 - 14, 2), g.fillRect(w / 2 + 5, v, w / 2 - 14, 2); }],
    name: glare('#3a302c', '#a8463c'), hatch: [180, 200, (g, w, h) => { ground(g, w, h, '#8b9190'), (g.fillStyle = '#6f7675'), g.fillRect(w * 0.1, h * 0.12, w * 0.8, h * 0.6), (g.fillStyle = 'rgba(0,0,0,.25)'); for (let v = h * 0.12; v < h * 0.72; v += 7) g.fillRect(w * 0.1, v, w * 0.8, 2); scrawl(g, 26, w - 70, h * 0.45, 50, '#2f2b2b', 6), scrawl(g, 18, w - 60, h * 0.86, 24, '#7c2f34', 4); }],
    spray: [300, 26, (g, w, h) => { ground(g, w, h, '#b9ab9d'), scrawl(g, 10, w - 30, h / 2, h * 0.7, '#3d8f86', 7), scrawl(g, 120, w - 160, h / 2, h * 0.7, '#a84a6a', 5); }],
  },
  glows: [['N', 3, 1.4, 3.4, 2.6, 2.2, 1.6], ['N', 9.4, 1.4, 3.4, 2.6, 2.2, 1.6]],
};

// ---- the corner of Sandra, shut, with Kassapidis and the empty Brand Outlet
const STONE = 0xcdc3ad, G4 = 4.4, H4 = 3.6, y4 = (k) => G4 + H4 * k, SL = 16.56, YELLOW = 0xe3b81f;
const TALL = [['S', 1.6], ['S', 4.6], ['S', 7.6], ['S', 10.6], ['S', 13.8], ['C', 2.06], ['E', 2.2], ['E', 5.4], ['E', 8.6], ['E', 11.8], ['E', 15]];
const sandra = {
  name: 'egnatia-dragoumi sandra', at: AT, seed: 22365, levels: 3, gf: G4, fh: H4, back: 0, first: 9, paint: STONE, worn: 0.55,
  ring: [[-11.4, -32, 0], [-6, -40, 2], [-0.6, -36.2, 2], [6.1, -44.6, 0], [16.2, -38, 1], [5.5, -23.8, 1], [1.8, -22, 1]], frames: { S: { wall: 6 }, C: { wall: 5 }, E: { wall: 4 } }, storeys: { 4: [[17.78, 'blind']], 5: [[4.11, 'blind']], 6: [[SL, 'blind']] },
  plain: [['S', 0, null, -0.8, G4, 0, 0x2b2828], ['C', 0, null, -0.8, G4, 0, 0x7d776c], ['E', 0, null, -0.8, G4, 0, 0x7d776c]],
  panes: [...up(2, (k) => TALL.map(([f, u]) => [f, u - 0.95, u + 0.95, y4(k) + 0.6, y4(k) + (k ? 2.4 : 2.8), 0.05, BIG, OFFICE, 2, k + 1])), ['S', 0.6, 3.4, 0.5, 3.1, 0.06, BIG, OFFICE, 1], ['S', 3.9, 6.4, 0.5, 3.1, 0.06, BIG, OFFICE, 1], ['S', 8.9, 10.6, 0, 3, 0.06, BIG, OFFICE, 1], ['E', 9, 12.6, 0.1, 3, 0.06, BIG, SMALL, 2], ['E', 13.3, 17, 0.1, 3, 0.06, BIG, CLOTHES, 2]],
  boxes: [
    ...TALL.flatMap(([f, u]) => up(2, (k) => [[f, u - 1.15, u - 0.95, y4(k) + 0.5, y4(k) + 2.8, 0, 0.14, 0xdfd6c2], [f, u + 0.95, u + 1.15, y4(k) + 0.5, y4(k) + 2.8, 0, 0.14, 0xdfd6c2], [f, u - 1.25, u + 1.25, y4(k) + 0.38, y4(k) + 0.6, 0, 0.3, 0xdfd6c2]])),
    ...[['S', SL], ['C', 4.11], ['E', 17.78]].flatMap(([f, l]) => [[f, 0, l, G4 - 0.1, G4 + 0.15, 0, 0.3, 0xdfd6c2], [f, 0, l, y4(1) - 0.1, y4(1) + 0.12, 0, 0.25, 0xdfd6c2], [f, 0, l, y4(2) - 0.35, y4(2), 0, 0.6, 0xdfd6c2], [f, 0, l, y4(2), y4(2) + 0.55, -0.25, 0.1, STONE]]),
    // the canopy goes round the corner, and the red letters stand on it
    ['S', 12.4, SL + 0.3, 3.3, 3.5, 0, 1.4, 0x5d5a55], ['C', -0.6, 4.7, 3.3, 3.5, 0, 1.4, 0x5d5a55], ['E', -0.3, 8.6, 3.3, 3.5, 0, 1.4, 0x5d5a55],
    ['S', 6.7, 11.9, -0.4, 4.3, 0, 0.12, YELLOW], ['S', 0, 0.45, -0.4, 4.3, 0, 0.14, 0x1d1b1b], ['S', 3.4, 3.9, -0.4, 3.2, 0, 0.14, 0x1d1b1b], ['S', 0, 6.6, -0.4, 0.45, 0, 0.16, 0x9d978b], ['S', 12, 12.5, -0.4, 4.3, 0, 0.15, 0xa79f90], ...[8.5, 12.75, 17.2].map((u) => ['E', u, u + 0.4, -0.4, 4.3, 0, 0.16, 0xb5ab98]),
  ],
  boards: [
    ...TALL.map(([f, u]) => [f, u - 0.95, u + 0.95, y4(1) + 2.4, y4(1) + 3.05, 0.07, 'bow']),
    ['S', 0.1, 6.55, 3.15, 4.3, 0.16, 'brand', 0.25], ['S', 6.75, 11.85, 3.1, 4.3, 0.16, 'exchange', 0.8], ['S', 6.75, 7.15, 0.3, 3.05, 0.15, 'tall', 0.4], ['S', 7.2, 8.8, 0, 3.05, 0.15, 'atm', 0.7], ['S', 10.7, 11.85, 0.2, 3.05, 0.15, 'union', 0.6], ['S', 0.8, 3.2, 0.6, 1.6, 0.09, 'torn'], ['S', 3.42, 3.88, 0.6, 3.1, 0.16, 'sizes', 0.1],
    ['S', 12.6, SL - 0.1, 0, 3.25, 0.06, 'bills'], ['C', 0.1, 4, 0, 3.25, 0.06, 'more'], ['E', 0.2, 8.4, 0, 3.25, 0.06, 'bills'], ['C', -0.3, 4.4, 3.5, 4.75, 1.3, 'sandra', 0.5], ['E', 9, 12.6, 3.15, 4.05, 0.1, 'gold', 0.5], ['E', 13.3, 17, 3.15, 4.05, 0.1, 'pale', 0.5],
  ],
  pictures: {
    bow: [130, 44, (g, w, h) => { ground(g, w, h, '#cdc3ad'), (g.fillStyle = '#dfd6c2'), g.beginPath(), g.ellipse(w / 2, h, w * 0.5, h, 0, Math.PI, 0), g.fill(), (g.fillStyle = '#5a656c'), g.beginPath(), g.ellipse(w / 2, h, w * 0.42, h * 0.82, 0, Math.PI, 0), g.fill(), (g.fillStyle = '#dfd6c2'), g.fillRect(w / 2 - 2, 0, 4, h); }],
    brand: [560, 100, (g, w, h) => { ground(g, w, h, '#191818'), says(g, 'BRAND', w * 0.21, h * 0.42, w * 0.3, 'round', 52, '#dedbd5', 400), says(g, 'OUTLET', w * 0.77, h * 0.42, w * 0.32, 'round', 52, '#dedbd5', 400), says(g, 'B', w * 0.475, h * 0.42, 40, 'didot', 36, '#dedbd5'), says(g, 'ΓΥΝΑΙΚΕΙΑ', w * 0.2, h * 0.84, 90, 'round', 15, '#c9c6c0', 400), says(g, 'ΑΝΔΡΙΚΑ', w * 0.8, h * 0.84, 90, 'round', 15, '#c9c6c0', 400), (g.strokeStyle = '#dedbd5'), (g.lineWidth = 5); for (const s of [-1, 1]) g.beginPath(), g.ellipse(w * 0.475, h * 0.42, 38, 36, 0, s > 0 ? -1.1 : Math.PI - 1.3, s > 0 ? 1.3 : Math.PI + 1.1), g.stroke(); (g.fillStyle = '#4a7a3c'), g.fillRect(w * 0.41, h * 0.88, 26, 4), (g.fillStyle = '#b5322c'), g.fillRect(w * 0.51, h * 0.88, 26, 4); }],
    exchange: [500, 118, (g, w, h) => { ground(g, w, h, '#e3b81f'), (g.fillStyle = '#1b1a18'), g.fillRect(w * 0.02, h * 0.08, w * 0.46, h * 0.5), says(g, 'KASSAPIDIS', w * 0.28, h * 0.2, w * 0.36, 'round', 27, '#e3b81f'), says(g, 'EXCHANGE', w * 0.28, h * 0.44, w * 0.36, 'round', 30, '#e3b81f'), says(g, 'ΑΝΤΑΛΛΑΚΤΗΡΙΟ', w * 0.74, h * 0.2, w * 0.46, 'round', 26, '#1b1a18'), says(g, 'ΣΥΝΑΛΛΑΓΜΑΤΟΣ', w * 0.74, h * 0.44, w * 0.46, 'round', 26, '#1b1a18'), says(g, 'TRAVEL', w * 0.25, h * 0.79, w * 0.36, 'round', 30, '#1b1a18'), (g.fillStyle = '#1b1a18'), g.fillRect(w * 0.52, h * 0.64, 40, 34), says(g, 'W', w * 0.56, h * 0.79, 34, 'fat', 30, '#e3b81f'), says(g, 'Western Union', w * 0.8, h * 0.79, w * 0.34, 'round', 28, '#1b1a18'); }],
    tall: [42, 270, (g, w, h) => { ground(g, w, h, '#e3b81f'), [...'EXCHANGE'].forEach((c, k) => says(g, c, w / 2, 22 + k * 32, 36, 'plain', 29, '#1b1a18')); }],
    atm: [160, 270, (g, w, h) => { ground(g, w, h, '#e6a81c'), (g.fillStyle = '#2b2440'), g.beginPath(), g.moveTo(0, h * 0.62), g.lineTo(w, h * 0.42), g.lineTo(w, h), g.lineTo(0, h), g.fill(), says(g, 'ATM', w * 0.5, h * 0.26, w * 0.6, 'round', 42, '#ffffff'), (g.fillStyle = '#17171a'), g.fillRect(w * 0.26, h * 0.4, w * 0.5, h * 0.5), (g.fillStyle = '#5fb4d8'), g.fillRect(w * 0.34, h * 0.46, w * 0.34, h * 0.12); }],
    union: [112, 270, (g, w, h) => { ground(g, w, h, '#e3b81f'), (g.fillStyle = '#1b1a18'), g.fillRect(w * 0.2, 8, w * 0.6, 40), says(g, 'W', w / 2, 29, 50, 'fat', 34, '#e3b81f'), says(g, 'SEND', w / 2, 76, 96, 'plain', 27, '#1b1a18'), says(g, 'MONEY', w / 2, 104, 96, 'plain', 27, '#1b1a18'), says(g, 'HERE', w / 2, 132, 96, 'plain', 27, '#1b1a18'), g.fillRect(8, 152, w - 16, 24), says(g, 'CHANGE', w / 2, 165, 88, 'plain', 19, '#e3b81f'), (g.fillStyle = '#1b1a18'); for (let k = 0; k < 6; k++) g.fillRect(16, 190 + k * 12, 60 + ((k * 13) % 22), 4); }],
    sizes: [34, 190, (g, w, h) => { ground(g, w, h, '#1d1b1b'); for (let k = 1; k < 9; k++) says(g, String(k), 13, k * 21, 18, 'plain', 17, '#dedbd5'); }], torn: bills('#3a3634', 5, 200), bills: bills('#cfc9bd', 9, 420), more: bills('#b9b2a5', 5, 220),
    sandra: [470, 125, (g, w, h) => { ground(g, w, h, '#4a4640'), says(g, 'SANDRA', w / 2 + 3, h * 0.55 + 3, w * 0.94, 'slab', 112, '#2a1a18'), says(g, 'SANDRA', w / 2, h * 0.55, w * 0.94, 'slab', 112, '#c1382f'); }], gold: glare('#d9ad2f', '#3a2d1a'), pale: glare('#e2ded4', '#6b4a44'),
  },
  glows: [['S', 9.6, 1.3, 3.2, 2.8, 2.3, 0.9], ['E', 10.8, 1.3, 3, 2.3, 2, 1.6], ['E', 15, 1.3, 3, 2.3, 2, 1.6]],
};

// ---- the block of glass and aluminium
const ALU = 0x9aa0a2, G5 = 4.8, H5 = 3, L5 = 17.02, y5 = (k) => G5 + H5 * k;
const curtain = {
  name: 'egnatia-dragoumi curtain', at: AT, seed: 1918, levels: 9, gf: G5, fh: H5, back: 0, first: 10, paint: 0x8a8f90,
  ring: [[-11.4, -32, 1], [-25.1, -42.1, 0], [-16.5, -54.8, 2], [-14.6, -53.5, 2], [-7.8, -63.4, 2], [2.1, -56.7, 2], [-4.7, -46.7, 2], [-2.4, -45.2, 0]], frames: { S: { wall: 0 } }, storeys: { 0: [[L5, 'blind']] },
  plain: [['S', 0, null, -0.8, G5, 0, 0x2f2b29]],
  panes: [...up(8, (k) => [['S', 0.1, L5 - 0.1, y5(k) + 1.05, y5(k) + 2.7, 0.05, BIG, OFFICE, 14, k + 1]]), ['S', 1.7, 5.3, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['S', 10.3, 13.2, 0.1, 2.6, 0.06, BIG, 2, 2], ['S', 0, 0.9, 0.1, 2.9, 0.06, BIG, 1, 1]],
  boxes: [
    ...up(9, (k) => [['S', 0, L5, y5(k) - 0.3, y5(k) + (k < 8 ? 1.05 : 0.6), 0, 0.1, 0x73797b]]), ...up(13, (k) => [['S', (k * L5) / 12 - (k === 12 ? 0.1 : 0), (k * L5) / 12 + 0.09, G5, y5(8) + 0.6, 0, 0.17, 0xc3c8c8]]), ...up(8, (k) => [['S', 0, L5, y5(k) + 1, y5(k) + 1.07, 0, 0.15, 0xc3c8c8], ['S', 0, L5, y5(k) + 2.68, y5(k) + 2.75, 0, 0.15, 0xc3c8c8]]),
    ['S', 1.1, 5.7, 3.4, 4.3, 0, 0.45, 0xd9691f], ['S', 1.1, 1.65, -0.4, 3.4, 0, 0.3, 0xd9691f], ['S', 5.3, 5.75, -0.4, 3.4, 0, 0.3, 0xd9691f], ['S', 9.8, 10.2, -0.4, 4.6, 0, 0.2, 0x2f4450], ['S', 13.3, 13.6, -0.4, 4.6, 0, 0.2, 0xb5afa4], ['S', 16.7, L5, -0.4, 4.6, 0, 0.2, 0x3a3533], ['S', 10.2, 13.3, 2.95, 3.15, 0, 0.9, 0xd8d3c8], ['S', 5.8, 6.3, 3.3, 4.3, 0.05, 0.45, 0xd9d6ce],
  ],
  boards: [
    ['S', 5.75, 9.8, 0, 2.7, 0.05, 'passage', 0.12], ['S', 5.8, 9.75, 2.7, 3.35, 0.14, 'avanti', 0.7], ['S', 2.2, 4.8, 2.05, 3.35, 0.32, 'optics', 0.6], ['S', 11, 12.6, 3.3, 4.45, 0.1, 'flower', 0.4], ['S', 10.3, 13.2, 2.62, 2.92, 0.1, 'stars', 0.4], ['S', 13.65, 16.65, 0, 3.1, 0.08, 'grille'], ['S', 14, 16.3, 3.2, 4.4, 0.12, 'music', 0.4], ['S', 0, 1, 3, 3.8, 0.12, 'green', 1.2],
    // a hoarding without a poster
    ['S', 9.2, 14.7, y5(0) + 0.1, y5(0) + 2.3, 0.45, 'blank'],
  ],
  pictures: {
    passage: [260, 175, (g, w, h) => { ground(g, w, h, '#1a1716'), (g.fillStyle = '#2d2826'), g.beginPath(), g.moveTo(0, h), g.lineTo(w * 0.3, h * 0.72), g.lineTo(w * 0.7, h * 0.72), g.lineTo(w, h), g.fill(), (g.fillStyle = '#e9e2cf'); for (let k = 0; k < 4; k++) g.fillRect(w * (0.42 + 0.02 * k), h * (0.12 + 0.09 * k), w * (0.16 - 0.04 * k), 4); (g.strokeStyle = '#8a8f90'), (g.lineWidth = 3); for (let k = 0; k < 8; k++) g.strokeRect(8 + k * 10, h * 0.66, 10, h * 0.28); }],
    avanti: [400, 66, (g, w, h) => { ground(g, w, h, '#161515'), says(g, 'avanti', w * 0.2, h * 0.38, w * 0.32, 'round', 40, '#f0eeea'), says(g, 'MENS FASHION', w * 0.2, h * 0.8, w * 0.3, 'wide', 13, '#d5d2cc'), says(g, 'bord de l’eau', w * 0.72, h * 0.42, w * 0.46, 'round', 34, '#f0eeea', 400), (g.fillStyle = '#4a9a4a'), g.fillRect(w * 0.55, h * 0.78, 60, 4), (g.fillStyle = '#c23a32'), g.fillRect(w * 0.72, h * 0.78, 60, 4); }],
    optics: plate(260, 130, '#121212', [['ΟΠΤΙΚΑ', 0.27, 'wide', 40, '#f2f0ec'], ['ΦΑΚΟΙ', 0.6, 'wide', 26, '#f2f0ec'], ['ΕΠΑΦΗΣ', 0.83, 'wide', 26, '#f2f0ec']]), flower: [150, 105, (g, w, h) => { ground(g, w, h, '#1b1a1a'), (g.fillStyle = '#ece9e2'); for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; g.beginPath(), g.ellipse(w / 2 + 11 * Math.cos(a), 28 + 11 * Math.sin(a), 9, 4, a, 0, 7), g.fill(); } g.fillRect(w * 0.28, h * 0.56, w * 0.13, h * 0.26), g.fillRect(w * 0.46, h * 0.56, w * 0.11, h * 0.36), g.fillRect(w * 0.62, h * 0.56, w * 0.06, h * 0.26); }],
    stars: [290, 30, (g, w, h) => { ground(g, w, h, '#4d5560'), (g.fillStyle = '#dcd8cd'); for (let k = 0; k < 12; k++) g.fillRect(12 + k * 23, 8, 9, 9); }], music: plate(230, 118, '#1d2a26', [['ΜΟΥΣΙΚΑ', 0.32, 'wide', 38, '#5fc7a4'], ['ΟΡΓΑΝΑ', 0.7, 'wide', 38, '#d2473c']]), green: plate(80, 60, '#0c1a12', [['✚', 0.52, 'plain', 50, '#35e07a']]), blank: plate(40, 20, '#e7e7e4', []),
    grille: [240, 230, (g, w, h) => { ground(g, w, h, '#a89a80'), (g.fillStyle = 'rgba(50,40,30,.55)'); for (let v = 4; v < h; v += 9) for (let x = 4 + (v % 2) * 4; x < w; x += 10) g.fillRect(x, v, 6, 5); (g.fillStyle = '#d9d3c4'), g.fillRect(w * 0.2, h * 0.5, 40, 26), g.fillRect(w * 0.56, h * 0.62, 30, 40); }],
  },
  glows: [['S', 3.4, 1.3, 3, 2.7, 2.1, 1.5], ['S', 11.8, 1.3, 3, 2.7, 2.1, 1.4], ['S', 0.5, 1.2, 2.6, 0.8, 2.2, 1.2]],
};

export const PORTRAITS = { '20_24': { 9455: folded }, '21_24': { 23235: arches, 23805: loggia, 22365: sandra, 1918: curtain } };
