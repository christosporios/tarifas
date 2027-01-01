// Γρηγορίου Λαμπράκη in Piraeus, the six houses on the tram side south of the church Ευαγγελίστρια, from the old corner house to the air conditioners. Drawn by eye from Mapillary 959033511514195, 218368769749447, 183422730211179, 296565045479330, 297910288503135,
// 175055857741199 (from the side) and 841291479809109, 513904350043764 (down the street, for the storeys), all of October 2018, and so are the signs. No photograph was straightened: widths are scaled so that each front fills the map's wall, heights go by the doors and shop fronts. The backs are in no photograph.
import { BAKERY, BIG, CLOTHES, OFFICE, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [-7190, 3470], many = (n, f) => Array.from({ length: n }, (_, k) => f(k));
const box = (g, col, x, y, w, h) => ((g.fillStyle = col), g.fillRect(x, y, w, h));
const sashes = (frame, a, b, n = 2) => (g, w, h) => {
  ground(g, w, h, frame); const p = (w - 6) / n;
  for (let k = 0; k < n; k++) { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, a), f.addColorStop(1, b), (g.fillStyle = f), g.fillRect(5 + k * p, 6, p - 4, h * 0.26), g.fillRect(5 + k * p, h * 0.26 + 11, p - 4, h * 0.74 - 17); }
};
const shutter = (g, w, h) => { ground(g, w, h, '#55585a'); for (let y = 0; y < h; y += 5) box(g, '#3d4042', 0, y, w, 1.6); };

// --- the corner before the church: two storeys of about 1900 under a roof of tiles, round where the streets meet ---
const CREAM = 0xe2dcc4, TRIM = 0xeeead9, BLUE = 0xa9cfdd, HOOD = 0x8d8272, G1 = 5.7, F1 = 4.5, TOP1 = G1 + F1;
const openings = [2.05, 4.75, 7.45, 10.6];
const old = {
  name: 'lampraki-evangelistria old', at: AT, seed: 13034, style: 2, levels: 2, gf: G1, fh: F1, back: 0, first: 99, paint: CREAM, worn: 0.25,
  ring: [[21.2, -31.8, 1], [21.9, -32.1, 1], [22.8, -31.9, 1], [30.7, -26.5, 0], [25.5, -18.8, 2], [23.9, -19.8, 2], [21.5, -16.3, 0], [14, -21.3, 1]],
  frames: { W: { wall: 7 }, a: { wall: 0 }, b: { wall: 1 }, N: { wall: 2 } },
  storeys: { 0: [[0.76, 'blind']], 1: [[0.92, 'blind']], 2: [[9.57, 'blind']], 7: [[12.73, 'blind']] },
  plain: [['W', 0, null, -0.8, G1, 0, CREAM], ['a', 0, null, -0.8, G1, 0, CREAM], ['b', 0, null, -0.8, G1, 0, CREAM], ['N', 0, null, -0.8, G1, 0, CREAM]],
  panes: [['W', 0.6, 2.5, 0.35, 4.1, 0.04, BIG, CLOTHES, 1], ['W', 3.4, 5.5, 0.35, 4.1, 0.04, BIG, CLOTHES, 1], ['W', 6.3, 8.5, 1.1, 4.1, 0.04, BIG, CLOTHES, 1], ...[1.2, 4.1, 7].map((u) => ['N', u, u + 1.8, 0.5, 4.1, 0.04, BIG, CLOTHES, 1]), ...entrance('W', 9.95, 11.35, 3.5, { wood: 0xd9d5c6, jamb: TRIM, glass: 0.6 }).panes],
  boxes: [
    ...entrance('W', 9.95, 11.35, 3.5, { wood: 0xd9d5c6, jamb: TRIM, glass: 0.6 }).boxes,
    // flat pillars between the shop windows, the blue band and the cornice; round the corner as well
    ...[0, 2.65, 5.65, 8.7, 11.75].map((u) => ['W', u, u + 0.6, -0.8, 4.3, 0, 0.16, TRIM]), ...[0, 2.65, 5.65, 8.7, 11.75].map((u) => ['W', u - 0.08, u + 0.68, 4.3, 4.55, 0, 0.26, TRIM]), ...[0.2, 3.2, 6.1, 8.9].map((u) => ['N', u, u + 0.5, -0.8, 4.4, 0, 0.16, TRIM]),
    ...[['W', 12.73], ['a', 0.76], ['b', 0.92], ['N', 9.57]].flatMap(([f, l]) => [
      [f, -0.05, l + 0.05, 5.2, 5.6, 0, 0.09, BLUE], [f, -0.12, l + 0.12, 5.6, 5.78, 0, 0.24, TRIM], [f, -0.05, l + 0.05, TOP1 - 0.55, TOP1 - 0.15, 0, 0.1, BLUE], [f, -0.2, l + 0.2, TOP1 - 0.15, TOP1 + 0.1, 0, 0.42, TRIM], [f, -0.3, l + 0.3, TOP1 + 0.1, TOP1 + 0.28, 0, 0.6, 0x4a4440],
    ]),
    // the row of tiles that stand up along the edge
    ...many(32, (k) => ['W', 0.1 + k * 0.4, 0.26 + k * 0.4, TOP1 + 0.28, TOP1 + 0.52, 0.42, 0.58, 0xb9a893]), ...many(24, (k) => ['N', 0.1 + k * 0.4, 0.26 + k * 0.4, TOP1 + 0.28, TOP1 + 0.52, 0.42, 0.58, 0xb9a893]),
    ...openings.flatMap((m) => [['W', m - 0.85, m - 0.65, 6.25, 9, 0, 0.12, TRIM], ['W', m + 0.65, m + 0.85, 6.25, 9, 0, 0.12, TRIM], ['W', m - 0.85, m + 0.85, 5.95, 6.3, 0, 0.14, TRIM], ['W', m - 1.05, m + 1.05, 9, 9.18, 0, 0.3, HOOD], ['W', m - 0.95, m + 0.95, 9.18, 9.36, 0, 0.2, HOOD]]),
    ...[2.2, 5, 7.8].flatMap((m) => [['N', m - 0.95, m + 0.95, 9, 9.3, 0, 0.26, HOOD], ['N', m - 0.85, m + 0.85, 5.95, 6.3, 0, 0.14, TRIM]]),
    ['W', 3.1, 6.35, 5.62, 5.8, 0, 1.05, TRIM], ['W', 3.35, 3.65, 5.1, 5.62, 0, 0.6, TRIM], ['W', 5.8, 6.1, 5.1, 5.62, 0, 0.6, TRIM], ['W', 9.25, 9.36, 0, TOP1 - 0.2, 0.02, 0.13, 0xd9d4c2],
    ['W', 6.2, 8.6, 2.35, 2.45, 0, 0.5, 0x8f938f], ['W', 9.8, 11.6, -0.6, 0, 0, 0.7, 0xa9927a],
  ],
  rails: [['W', 3.15, 6.3, 5.8, 1, 1, 'ornate', 0x2f3b34]],
  boards: [...openings.map((m, k) => ['W', m - 0.65, m + 0.65, 6.3, 9, 0.05, k === 2 ? 'shut' : 'sash']), ...[2.2, 5, 7.8].map((m) => ['N', m - 0.65, m + 0.65, 6.3, 9, 0.05, 'sash']), ['W', 1.7, 6, 4.58, 5.18, 0.2, 'karassavas', 0.12]],
  pictures: {
    sash: [80, 166, sashes('#e4e1d5', '#8fa1a6', '#46545a')], shut: [80, 166, sashes('#d8d4c5', '#c9c5b6', '#bdb8a8')],
    karassavas: [250, 38, (g, w, h) => { ground(g, w, h, '#ecebe6'), says(g, 'kara', w * 0.27, h * 0.5, w * 0.36, 'slab', h * 0.86, '#27386f'), says(g, 'ss', w * 0.52, h * 0.5, w * 0.13, 'slab', h * 0.86, '#b63a44'), says(g, 'avas', w * 0.77, h * 0.5, w * 0.36, 'slab', h * 0.86, '#27386f'); }],
  },
  glows: [['W', 4.5, 1.3, 3, 2, 1.8, 1.4]],
};

// --- the block of the bakery: balconies from end to end behind burgundy walls with white edges ---
const BURG = 0x6e2a32, EDGE = 0xd6d2ca, YELLOW = 0xb99b62, G2 = 5.4, F2 = 3.05, WOOD = 0x7d4a26;
const bread = (g, w, h) => {
  ground(g, w, h, '#7d4a26'); for (let y = 6; y < h; y += 9) box(g, 'rgba(45,20,8,.3)', 0, y, w, 1.6);
  for (const [t, x, wide] of [['ψωμί γλυκό', 0.11, 0.18], ['καφές παγωτό', 0.88, 0.2]]) says(g, t, w * x, h * 0.45, w * wide, 'plain', h * 0.34, '#f0b52c');
  says(g, 'ΔΥΤΙΚΟΙ ΦΟΥΡΝΟΙ', w * 0.56 + 2, h * 0.5 + 2, w * 0.4, 'plain', h * 0.44, '#3a1108', 800), says(g, 'ΔΥΤΙΚΟΙ ΦΟΥΡΝΟΙ', w * 0.56, h * 0.5, w * 0.4, 'plain', h * 0.44, '#e23a34', 800), box(g, '#f0b52c', w * 0.36, h * 0.8, w * 0.4, h * 0.05);
  const x = w * 0.295; (g.fillStyle = '#f0b52c'), g.beginPath(), g.moveTo(x - 17, h * 0.95), g.lineTo(x - 10, h * 0.22), g.lineTo(x + 10, h * 0.22), g.lineTo(x + 17, h * 0.95), g.fill();
  (g.strokeStyle = '#f0b52c'), (g.lineWidth = 6), g.beginPath(), g.moveTo(x - 27, h * 0.05), g.lineTo(x + 27, h * 0.48), g.moveTo(x + 27, h * 0.05), g.lineTo(x - 27, h * 0.48), g.stroke();
};
const bakery = {
  name: 'lampraki-evangelistria bakery', at: AT, seed: 12918, levels: 7, gf: G2, fh: F2, back: 0, first: 1, paint: YELLOW, worn: 0.15, flats: { rail: 'wall', iron: BURG, cloth: 0xc39a35 },
  ring: [[13.8, -4.3, 2], [8.1, 3.5, 0], [0.6, -1.5, 1], [14, -21.3, 0], [23.1, -15.2, 2], [17.7, -7.3, 2], [19.6, -6, 2], [25, -14, 0], [32.2, -9.1, 1], [23.8, 3.9, 0], [16.4, -0.8, 2], [17.3, -2.1, 2]],
  frames: { W: { wall: 2 } },
  storeys: { 2: [[0.8, 'blind'], [22.8, 'flats'], [23.91, 'blind']] },
  plain: [['W', 0, null, -0.8, G2, 0, 0x6b5d50]],
  panes: [['W', 0.3, 4.2, 0, 2.75, 0.04, BIG, CLOTHES, 2], ['W', 4.7, 11.6, 0.1, 2.8, 0.04, BIG, SMALL, 4], ['W', 14.4, 22.6, 0, 2.7, 0.04, BIG, BAKERY, 5], ['W', 4.7, 11.8, 3.3, 4.7, 0.04, BIG, OFFICE, 6], ...entrance('W', 12.3, 14, 2.7, { wood: 0xd6d2c8, jamb: 0xa9825a, glass: 0.1 }).panes],
  boxes: [
    ...entrance('W', 12.3, 14, 2.7, { wood: 0xd6d2c8, jamb: 0xa9825a, glass: 0.1 }).boxes,
    ['W', 0, 4.5, 2.8, 5.5, 0, 0.75, 0xe0dcd0], ['W', 0, 0.3, -0.8, 2.8, 0, 0.3, 0x8a2632], ['W', 4.2, 4.6, -0.8, 2.8, 0, 0.3, 0x8a2632], ['W', 4.5, 11.9, 2.85, 3.2, 0, 1.1, EDGE], ['W', 11.9, 23.95, 2.85, 4.75, 0, 0.95, WOOD], ['W', 14, 14.4, -0.8, 2.85, 0, 0.25, 0xd9a63a], ['W', 22.6, 23.3, -0.8, 2.85, 0, 0.25, 0xd9a63a], ['W', 23.3, 23.91, -0.8, 2.85, 0, 0.3, WOOD],
    // the white edge of every balcony, and the penthouse behind the last one
    ...many(6, (k) => ['W', 0.75, 22.85, G2 + k * F2 - 0.36, G2 + k * F2 - 0.02, 0, 1.36, EDGE]), ['W', 0, 23.91, G2 + 6 * F2 - 0.02, G2 + 6 * F2 + 0.25, 0, 1.36, EDGE],
  ],
  cloths: [['W', 14.3, 22.8, 2.9, 1.5, 0.55, 0xd9a63a]],
  boards: [['W', 11.95, 23.9, 2.88, 4.72, 0.98, 'bread', 0.25], ['W', 0.05, 4.45, 2.85, 5.45, 0.78, 'calpak', 0.15], ['W', 15.4, 20.6, 4.8, 5.85, 1.42, 'yellow', 0.08], ['W', 6.6, 8, 0, 2.7, 0.07, 'grille']],
  pictures: {
    bread: [760, 118, bread], calpak: [280, 166, (g, w, h) => { ground(g, w, h, '#dedacd'), box(g, '#b3202f', 0, 0, w, h * 0.17), box(g, '#b3202f', 0, h * 0.8, w, h * 0.2), says(g, 'Calpak', w * 0.5, h * 0.44, w * 0.62, 'plain', h * 0.32, '#34363a', 800), box(g, '#34363a', w * 0.4, h * 0.63, w * 0.36, h * 0.03); }],
    yellow: [330, 68, (g, w, h) => { ground(g, w, h, '#e3d24e'), says(g, 'ΟΙ ΔΥΤΙΚΟΙ ΦΟΥΡΝΟΙ', w * 0.58, h * 0.5, w * 0.74, 'plain', h * 0.42, '#a3325e', 800); }], grille: [80, 160, (g, w, h) => { ground(g, w, h, '#3a3f42'); for (let y = 4; y < h; y += 26) for (let x = 5; x < w - 10; x += 25) box(g, '#d6d3ca', x, y, 21, 3), box(g, '#d6d3ca', x, y, 3, 26); }],
  },
  glows: [['W', 18.5, 1.5, 4.5, 3.4, 2.4, 1.3], ['W', 2.2, 1.4, 3, 2.2, 2, 1.8]],
};

// --- the white house of two storeys, a terrace on its roof ---
const PALE = 0xdddbd2, G3 = 4.6;
const low = {
  name: 'lampraki-evangelistria low', at: AT, seed: 12977, levels: 2, gf: G3, fh: 3.2, back: 0, first: 99, paint: PALE, worn: 0.3,
  ring: [[9.6, 4.5, 2], [3, 14.2, 0], [-6.1, 8.4, 1], [0.6, -1.5, 0]], frames: { W: { wall: 2 } }, storeys: { 2: [[11.95, 'blind']] },
  plain: [['W', 0, null, -0.8, G3, 0, PALE]],
  panes: [['W', 0.9, 3.9, 0, 2.7, 0.04, BIG, SMALL, 2], ...entrance('W', 4.5, 5.7, 3.2, { wood: 0x7c7f80, leaves: 1, jamb: 0xc9c7bf }).panes],
  boxes: [
    ...entrance('W', 4.5, 5.7, 3.2, { wood: 0x7c7f80, leaves: 1, jamb: 0xc9c7bf }).boxes, ['W', 0, 11.95, -0.8, 0.5, 0, 0.06, 0xa9a79f], ['W', 0, 11.95, G3 - 0.35, G3 - 0.02, 0, 1.2, 0xe6e4dc], ['W', 0, 11.95, G3 + 3, G3 + 3.35, 0, 1.2, 0xe6e4dc],
    ['W', 0.8, 4, 2.75, 3.9, 0, 0.16, 0x25407c],
  ],
  rails: [['W', 0.05, 11.9, G3, 0.95, 1.15, 'bars', 0xc9c6bd], ['W', 0.05, 11.9, G3 + 3.35, 0.9, 1.15, 'bars', 0xb9b6ae]],
  boards: [...[2.6, 5.9, 9.3].map((m, k) => ['W', m - 0.6, m + 0.6, G3 + 0.05, G3 + 2.4, 0.05, k === 1 ? 'pale' : 'brown']), ...[7.3, 9.7].map((m) => ['W', m - 0.5, m + 0.5, 0.85, 2.85, 0.05, 'slats']), ['W', 0.85, 3.95, 2.8, 3.85, 0.18, 'winds', 0.05]],
  pictures: {
    brown: [70, 136, sashes('#cfccc3', '#6b4438', '#4e3028')], pale: [70, 136, sashes('#cfccc3', '#a9b2b2', '#5d686b')], slats: [66, 130, (g, w, h) => { ground(g, w, h, '#a58f86'); for (let y = 4; y < h; y += 6) box(g, '#7e6a62', 4, y, w - 8, 2); box(g, '#7e6a62', w / 2 - 1, 0, 2, h); }],
    winds: plate(200, 66, '#25407c', [['ΟΥΖΟΠΩΛΕΙΟ', 0.3, 'plain', 20, '#aebfdd'], ['ΟΙ ΑΝΕΜΟΛΟΓΟΙ', 0.7, 'plain', 20, '#aebfdd']]),
  },
  street: [['mulberry', 'W', 8.2, 3.1, 0.6], ['mulberry', 'W', 11.4, 3.1, 0.75]],
};

// --- pale grey plaster and balconies of milky glass, over a shop with a storey of its own ---
const G4 = 6.9, FH = 3.05, SNOW = 0xe9eaea, up = (k) => G4 + k * FH;
const glassy = {
  name: 'lampraki-evangelistria glass', at: AT, seed: 12940, levels: 7, gf: G4, fh: FH, back: 0, first: 1, paint: 0xc5cad0, flats: { rail: 'glass', iron: 0xc3d6d3, cloth: false },
  ring: [[-6.1, 8.4, 0], [3, 14.2, 0], [-2.9, 23, 0], [-11.9, 16.9, 1]], frames: { W: { wall: 3 } }, storeys: { 3: [[3.3, 'blind'], [9.2, 'flats'], [10.28, 'blind']] },
  plain: [['W', 0, null, -0.8, G4, 0, 0xcfd3d6]],
  panes: [['W', 0.2, 3.6, 0, 2.7, 0.04, BIG, SMALL, 2], ['W', 6.1, 10, 0, 2.7, 0.04, BIG, SMALL, 2], ['W', 0.2, 3.9, 4.3, 6.2, 0.04, BIG, OFFICE, 3], ['W', 5, 9.8, 4.5, 6.2, 0.04, BIG, OFFICE, 4], ...entrance('W', 4, 5.8, 2.9, { wood: 0x6d6f70, jamb: 0xb9bcbd, glass: 0.05 }).panes],
  boxes: [...entrance('W', 4, 5.8, 2.9, { wood: 0x6d6f70, jamb: 0xb9bcbd, glass: 0.05 }).boxes, ['W', 0, 10.28, 3.7, 4, 0, 0.7, SNOW], ['W', 5.75, 10.25, 3.65, 5.75, 0.3, 0.9, 0xe6e6e2], ['W', 0.1, 3.7, 2.75, 3.65, 0, 0.2, 0x1f2124], ...many(6, (k) => ['W', 3.3, 9.2, up(k) - 0.3, up(k), 0, 1.36, SNOW]), ...many(6, (k) => ['W', 0, 3.3, up(k) - 0.12, up(k) + 0.03, 0, 0.05, SNOW]), ...many(5, (k) => ['W', 1.35, 2.15, up(k) + 0.35, up(k) + 0.9, 0, 0.36, 0xdcdcd6])],
  boards: [...many(6, (k) => ['W', 1.2, 2.7, up(k) + 1.05, up(k) + 2.35, 0.05, 'blind']), ['W', 5.8, 10.2, 3.7, 5.7, 0.93, 'cool', 0.1], ['W', 6, 10.1, 2.75, 3.5, 0.08, 'cooler', 0.1]],
  pictures: {
    blind: [80, 70, (g, w, h) => { ground(g, w, h, '#5a4346'); for (let y = 4; y < h; y += 5) box(g, '#463337', 3, y, w - 6, 1.6); }],
    cool: plate(260, 118, '#e6e6e2', [['ΚΛΙΜΑΤΙΣΜΟΣ', 0.1, 'plain', 13, '#2e3f86'], ['MITSUBISHI', 0.31, 'plain', 33, '#2c2e33'], ['PRESIDENT', 0.66, 'slab', 33, '#c2452c'], ['ΦΙΟΡΕΝΤΙΝΟΣ', 0.89, 'plain', 17, '#7c2836']]), cooler: plate(250, 46, '#8d9093', [['MITSUBISHI', 0.5, 'plain', 28, '#ececea']]),
  },
  glows: [['W', 8, 1.4, 3, 2, 1.9, 1.6]],
};

// --- offices: bands of dark glass between ledges of concrete ---
const RAW = 0xb0aca0, G5 = 6.9;
const band = (g, w, h) => { ground(g, w, h, '#241f22'); for (let k = 0; k < 7; k++) { const x = (w * k) / 7 + 3, f = g.createLinearGradient(x, 0, x + 40, h); f.addColorStop(0, k % 3 ? '#2f292d' : '#3b3439'), f.addColorStop(1, '#1f1b1e'), (g.fillStyle = f), g.fillRect(x, 4, w / 7 - 5, h - 8); } };
const offices = {
  name: 'lampraki-evangelistria offices', at: AT, seed: 12958, levels: 7, gf: G5, fh: FH, back: 0, first: 99, paint: RAW, worn: 0.4,
  ring: [[-9.1, 32.2, 0], [-18.1, 26.1, 1], [-11.9, 16.9, 0], [-2.9, 23, 2]], frames: { W: { wall: 1 } }, storeys: { 1: [[11.09, 'blind']] },
  plain: [['W', 0, null, -0.8, G5, 0, 0x2c2a2a]],
  panes: [['W', 0.7, 8.3, 0.3, 4.1, 0.04, BIG, SMALL, 3], ...entrance('W', 8.9, 10.7, 3, { wood: 0x3a3634, jamb: 0x5d5853, glass: 0.1 }).panes],
  boxes: [
    ...entrance('W', 8.9, 10.7, 3, { wood: 0x3a3634, jamb: 0x5d5853, glass: 0.1 }).boxes, ['W', 0, 11.09, 4.35, 6.05, 0, 0.55, 0xecebe7], ['W', 0, 0.55, -0.8, 4.35, 0, 0.3, 0xd2cfc0], ['W', 8.3, 8.75, -0.8, 4.35, 0, 0.3, 0xd2cfc0], ['W', 0.55, 8.3, -0.8, 0.3, 0, 0.12, 0x4b4744],
    ['W', 0, 0.55, 6.05, G5 + 6 * FH, 0, 0.55, 0xbdb9ad], ['W', 10.4, 11.09, 6.05, G5 + 6 * FH, 0, 0.55, 0xbdb9ad],
    ...many(6, (k) => ['W', 0.55, 10.4, up(k) - 0.35, up(k) + 0.1, 0, 0.5, 0xc6c2b5]), ...many(6, (k) => ['W', 0.55, 10.4, up(k) + 0.1, up(k) + 0.65, 0, 0.3, 0xa9a596]), ...many(6, (k) => ['W', 0.55, 10.4, up(k) + 2.45, up(k) + 2.65, 0, 0.42, 0xd0ccc0]),
  ],
  boards: [...many(6, (k) => ['W', 0.6, 10.35, up(k) + 0.68, up(k) + 2.42, 0.06, 'band']), ['W', 2.4, 8, 4.5, 5.95, 0.58, 'nostos', 0.12]],
  pictures: { band: [460, 82, band], nostos: [330, 85, (g, w, h) => { ground(g, w, h, '#ecebe7'); says(g, 'NO', w * 0.24, h * 0.5, w * 0.24, 'didot', h * 0.6, '#26262a'), says(g, 'S', w * 0.43, h * 0.55, w * 0.14, 'didot', h * 0.86, '#a03038'), says(g, 'TO', w * 0.6, h * 0.5, w * 0.2, 'didot', h * 0.6, '#26262a'), says(g, 'S', w * 0.77, h * 0.55, w * 0.14, 'didot', h * 0.86, '#a03038'); }] },
  glows: [['W', 4.5, 1.6, 3.5, 2.6, 1.9, 1.1]],
};

// --- flats with railings, a red shop under them ---
const G6 = 5.4;
const cooling = {
  name: 'lampraki-evangelistria cooling', at: AT, seed: 13100, levels: 7, gf: G6, fh: FH, back: 0, first: 1, paint: 0xbab6ac, worn: 0.3, flats: { rail: 'bars', iron: 0xdad8d2, cloth: 0x41557c },
  ring: [[-15.9, 39.2, 0], [-23.5, 34.1, 1], [-18.1, 26.1, 0], [-9.1, 32.2, 0], [-11.3, 35.3, 2], [-12.6, 34.4, 2]], frames: { W: { wall: 1 } }, storeys: { 1: [[9.65, 'flats']] },
  plain: [['W', 0, null, -0.8, G6, 0, 0x55514c]],
  panes: [['W', 3, 9.2, 0, 2.6, 0.04, BIG, SMALL, 4], ...entrance('W', 0.4, 2.2, 2.9, { wood: 0x4a4644, jamb: 0x7a756e, glass: 0.1 }).panes],
  boxes: [...entrance('W', 0.4, 2.2, 2.9, { wood: 0x4a4644, jamb: 0x7a756e, glass: 0.1 }).boxes, ['W', 2.5, 3, -0.8, 2.7, 0, 0.2, 0xa8242f], ['W', 5.9, 6.3, 0, 2.7, 0, 0.16, 0xa8242f], ['W', 9.2, 9.65, -0.8, 2.7, 0, 0.2, 0xa8242f], ['W', 2.5, 9.65, 2.65, 4.85, 0, 0.5, 0xc9cacb], ['W', 0, 9.65, G6 - 0.35, G6 - 0.03, 0, 1.36, 0xc4c0b6]],
  boards: [['W', 2.55, 9.6, 2.7, 4.8, 0.53, 'electric', 0.15]],
  pictures: { electric: [440, 131, (g, w, h) => { ground(g, w, h, '#cfd0d1'); for (const x of [0, w / 2]) { says(g, 'MITSUBISHI', x + w * 0.31, h * 0.2, w * 0.3, 'plain', 25, '#2c2e33'), says(g, 'ELECTRIC', x + w * 0.29, h * 0.4, w * 0.26, 'plain', 25, '#2c2e33'), says(g, 'ΚΛΙΜΑΤΙΣΜΟΣ', x + w * 0.27, h * 0.61, w * 0.3, 'plain', 17, '#55585e'); (g.fillStyle = '#c62536'); for (const [a, b] of [[0, -1], [-1, 0.7], [1, 0.7]]) { const m = x + w * 0.07 + a * 9, y = h * 0.29 + b * 11; g.beginPath(), g.moveTo(m, y - 11), g.lineTo(m + 8, y), g.lineTo(m, y + 11), g.lineTo(m - 8, y), g.fill(); } } box(g, '#c62536', 0, h * 0.75, w, h * 0.25), says(g, 'ΦΙΟΡΕΝΤΙΝΟΣ', w * 0.2, h * 0.88, w * 0.32, 'plain', 21, '#f3e9e6'), says(g, 'ΗΛΙΑΚΑ ΣΥΣΤΗΜΑΤΑ - ΦΥΣΙΚΟ ΑΕΡΙΟ', w * 0.69, h * 0.88, w * 0.55, 'plain', 14, '#f3e9e6'); }] },
  glows: [['W', 6, 1.4, 3.4, 2.4, 2, 1.7]],
};

/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '-11_40': { 13034: old, 12918: bakery, 12977: low, 12940: glassy, 12958: offices }, '-11_41': { 13100: cooling } };
