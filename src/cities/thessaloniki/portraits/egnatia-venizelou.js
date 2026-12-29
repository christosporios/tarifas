// Εγνατία and Βενιζέλου with the two wedges of the metro, measured on panoramas of 23 May 2026, a Saturday, and 11 August 2026, a Tuesday (mapillary 1032272692695798, 867315523053375, 1321007992829588, 1041752912084493, 3662007303951496, 1053404180639990).
import { BIG, CAFE, CLOTHES, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [108, -500], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** Bills pasted over an empty shop, one over the other: only their colours. */
const bills = (back, n, wide = 300) => [wide, 140, (g, w, h) => {
  ground(g, w, h, back);
  for (let k = 0; k < n * 4; k++) { const x = ((k % n) * w) / n + 3 + ((k * 7) % 5), y = h * (0.12 + 0.22 * Math.floor(k / n)) + ((k * 5) % 6), a = w / n - 7, b = h * 0.2; (g.fillStyle = ['#c98a90', '#d8a2a4', '#8fa0b8', '#cfc6bb'][(k * 5 + (k >> 2)) % 4]), g.fillRect(x, y, a, b), (g.fillStyle = 'rgba(40,30,40,.55)'), g.fillRect(x + a * 0.12, y + b * 0.16, a * 0.76, b * 0.16), g.fillRect(x + a * 0.12, y + b * 0.44, a * 0.5, b * 0.1), (g.fillStyle = 'rgba(255,255,255,.5)'), g.fillRect(x + a * 0.2, y + b * 0.64, a * 0.6, b * 0.18); }
}];
/** A rolled down shutter with a scribble that says nothing. */
const shutter = (col, ink, posts, wide = 260) => [wide, 140, (g, w, h) => {
  ground(g, w, h, col), (g.fillStyle = 'rgba(0,0,0,.28)'); for (let y = 0; y < h; y += 7) g.fillRect(0, y, w, 2);
  (g.strokeStyle = ink), (g.lineWidth = 4), (g.lineJoin = 'round');
  for (let s = 0; s < Math.max(1, w / 150); s++) { g.beginPath(); for (let k = 0; k < 22; k++) { const t = k * 1.3 + s, x = 24 + s * 150 + k * 4.6 + 13 * Math.sin(t), y = h * (0.76 + 0.03 * Math.sin(k)) + h * 0.13 * Math.cos(t); g[k ? 'quadraticCurveTo' : 'moveTo'](...(k ? [x - 12 * Math.cos(t), y + 12 * Math.sin(t)] : []), x, y); } g.stroke(); }
  if (posts) (g.fillStyle = posts), [0.32, 0.66].forEach((x) => g.fillRect(w * x, 0, 12, h));
}];
/** Lit letters that the photographs do not let one read. */
const glare = (back, col) => [220, 60, (g, w, h) => { ground(g, w, h, back), (g.fillStyle = col); for (let k = 0; k < 8; k++) g.fillRect(w * (0.1 + k * 0.1), h * (0.36 + 0.06 * (k % 2)), w * 0.075, h * (0.34 - 0.08 * (k % 3))); }];

// ---- the metro: two wedges of glass that rise away from the crossing
const CEMENT = 0x5b5f63, INK = 0x15191a, LONG = 14.27, LOW = 1.25, TOP = 4.4, tall = (t) => LOW + ((TOP - LOW) * t) / LONG;
const wedge = (seed, ring, low, near, more) => {
  // the glass is a plain slope: the game has no pane with a slanting edge, so that the bays between the posts are set in below it
  const slope = (y, a, z, col) => ({ path: [[low.f, a], [low.f, z]], profile: [[0, y ? LOW - 0.12 : 0.75], [0, LOW + y], [-LONG, TOP + y], [-LONG, y ? TOP - 0.12 : 0.75]], col });
  const side = (f, rising) => { const t = (u) => (rising ? u : LONG - u); return up(7, (k) => { const a = k * 2.038, z = a + 2.038; return { post: [f, a, a + 0.09, 0.75, tall(t(a + 0.05)), 0, 0.06, INK], pane: [f, a + 0.12, z - 0.03, 0.85, Math.min(tall(t(a)), tall(t(z))) - 0.03, 0.03, k % 2 ? 'glass' : 'dim', 0.12] }; }); };
  const sides = [...side(near[0], near[1]), ...side(near[2], !near[1])];
  return {
    name: `egnatia-venizelou metro ${seed}`, at: AT, seed, levels: 1, gf: 0.75, fh: 3, back: 0, first: 9, paint: CEMENT, ring, frames: { E: { wall: 2 }, N: { wall: 1 }, S: { wall: 3 }, W: { wall: 0 } },
    storeys: Object.fromEntries(ring.map(([x, z], i) => [i, [[Math.hypot(x - ring[(i + 1) % 4][0], z - ring[(i + 1) % 4][1]), 'blind']]])),
    plain: ['E', 'N', 'S', 'W'].map((f) => [f, 0, null, -0.8, 0.75, 0.01, CEMENT, 0]), panes: [],
    sweeps: [slope(0, 0.02, low.len - 0.02, 0x4a6b68), ...[0, low.len / 2 - 0.05, low.len - 0.1].map((u) => slope(0.05, u, u + 0.1, INK))],
    boxes: [...sides.map((q) => q.post), ['W', 0.1, low.len - 0.1, 2.6, 2.75, 0, 0.05, INK], ['W', low.len / 2 - 0.05, low.len / 2 + 0.05, 0, TOP, 0, 0.05, INK], ...(more.boxes || [])],
    boards: [...sides.map((q) => q.pane), ['W', 0.12, low.len - 0.12, 0.05, 2.6, 0.03, 'mouth', 0.35]], hedges: more.hedges || [],
    pictures: {
      glass: [120, 180, (g, w, h) => { const f = g.createLinearGradient(0, 0, w * 0.5, h); f.addColorStop(0, '#6f9a97'), f.addColorStop(0.5, '#33524f'), f.addColorStop(1, '#213a38'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = 'rgba(200,230,226,.22)'), g.beginPath(), g.moveTo(w * 0.1, h), g.lineTo(w * 0.55, 0), g.lineTo(w * 0.8, 0), g.lineTo(w * 0.35, h), g.fill(); }],
      dim: [120, 180, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#4c7370'), f.addColorStop(1, '#1d3331'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.strokeStyle = 'rgba(210,225,222,.55)'), (g.lineWidth = 3), g.beginPath(), g.moveTo(0, h * 0.7), g.lineTo(w, h * 0.92), g.stroke(); }],
      mouth: [260, 190, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#c9d6d2'), f.addColorStop(0.4, '#5d6f6c'), f.addColorStop(1, '#161c1c'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#9aa5a3'); for (let k = 0; k < 7; k++) g.fillRect(w * 0.12, h * (0.6 + k * 0.055), w * 0.76, 3); }],
    },
    glows: [['W', low.len / 2, 1.2, 3, 1.6, 1.9, 1.8]],
  };
};
const south = wedge(22241, [[-36.14, 1.04, 1], [-33.94, -2.06, 1], [-22.3, 6.2, 1], [-24.5, 9.3, 1]], { f: 'E', len: 3.8 }, ['N', true, 'S'], {});
const north = wedge(22242, [[-11.32, -27.2, 1], [-9.22, -30.3, 1], [2.6, -22.3, 1], [0.5, -19.2, 1]], { f: 'E', len: 3.74 }, ['N', true, 'S'], {
  boxes: [['S', 0.2, 9.4, -0.4, 0.4, 0, 1.5, CEMENT], ['S', 9.4, 14, -0.4, 0.42, 0.9, 1.5, 0x6b5445]], hedges: [['S', 0.6, 9.2, 0.8, 0.95]],
});

// ---- the block of offices, and the white one of the tax office beside it
const PALE = 0xd9d5ca, EARTH = 0xa59a84, G = 4.6, H = 3.05, floor = (k) => G + H * (k - 1), Sn = 4, Wn = 12, Sl = 13.73, Wl = 39.41;
const grid = (f, len, n) => { const bay = len / n; return {
  panes: up(7, (k) => [[f, 0.02, len - 0.02, floor(k + 2) + 0.95, floor(k + 2) + 2.7, 0.04, BIG, OFFICE, n * 2, k + 2]]),
  boxes: [...up(8, (k) => [[f, 0, len, floor(k + 1) + (k ? 2.7 : 2.85) - 3.05, floor(k + 1) + 0.95, 0, 0.16, PALE]]).slice(1), [f, 0, len, floor(8) + 2.7, floor(8) + 3.5, 0, 0.16, PALE], ...up(n + 1, (k) => [[f, Math.max(0, bay * k - 0.42), Math.min(len, bay * k + 0.42), floor(2) + 0.9, floor(8) + 2.8, 0, 0.1, EARTH]]), ...up(n, (k) => [[f, bay * k + 0.42, bay * (k + 1) - 0.42, floor(2) + 0.9, floor(2) + 0.96, 0, 0.12, PALE]]),
    // the coolers, no two floors alike
    ...up(7, (k) => up(Math.ceil(n / 3), (j) => { const u = bay * ((j * 3 + k * 2) % n) + 0.6; return [[f, u, u + 0.8, floor(k + 2) + 0.35, floor(k + 2) + 0.9, 0.16, 0.48, 0xe3e2dc]]; }))],
}; };
const gS = grid('S', Sl, Sn), gW = grid('W', Wl, Wn), RED = 0xc5281f, LINT = 0xe9e6df;
const office = {
  name: 'egnatia-venizelou office', at: AT, seed: 9033, levels: 9, gf: G, fh: H, back: 0, first: 9, paint: PALE,
  ring: [[51.8, -35.9, 2], [30.6, -2.8, 1], [19, -10.1, 1], [40.2, -43.4, 2]], frames: { S: { wall: 1 }, W: { wall: 2 } }, storeys: { 1: [[13.71, 'blind']], 2: [[39.47, 'blind']] }, worn: 0.25,
  plain: [['S', 0, null, -0.8, G, 0, LINT], ['W', 0, null, -0.8, G, 0, 0xcfcbc1]],
  panes: [
    ...gS.panes, ...gW.panes, ['W', 0.1, 35.4, floor(1) + 0.7, floor(1) + 2.6, 0.04, BIG, OFFICE, 22, 1],
    ['S', 0.35, 3.1, 0.55, 2.6, 0.12, BIG, SMALL, 2], ['S', 3.85, 5.75, 0.1, 2.75, 0.05, BIG, SMALL, 1], ['S', 6.35, 7.95, 0.1, 2.6, 0.05, BIG, SMALL, 1], ['S', 8.4, 10.65, 0.1, 3.05, 0.05, BIG, SMALL, 2], ['S', 11.5, 13, 0.1, 2.85, 0.05, BIG, SMALL, 1],
    ['W', 36, 37.7, 0.55, 2.6, 0.12, BIG, SMALL, 1], ['W', 33, 35.2, 0.1, 2.9, 0.05, BIG, OFFICE, 1], ['W', 28.9, 32.2, 0.1, 3, 0.05, BIG, CLOTHES, 2], ['W', 24.6, 28, 0.1, 3, 0.05, BIG, CLOTHES, 2], ['W', 20.2, 23.8, 0.1, 3, 0.05, BIG, SMALL, 2], ['W', 15.8, 19.4, 0.1, 3, 0.05, BIG, CLOTHES, 2], ['W', 11.4, 15, 0.1, 3, 0.05, BIG, CAFE, 2], ['W', 7, 10.6, 0.1, 3, 0.05, BIG, CAFE, 2], ['W', 2.2, 6.2, 0.1, 3, 0.05, BIG, SMALL, 2],
  ],
  boxes: [
    ...gS.boxes, ...gW.boxes, ...up(23, (k) => [['W', k * 1.605, k * 1.605 + (k % 4 ? 0.08 : 0.16), floor(1) + 0.7, floor(1) + 2.6, 0, 0.1, 0xeceae4]]), ['W', 0, Wl, floor(1) - 0.05, floor(1) + 0.7, 0, 0.16, PALE], ['S', 0, Sl, floor(1) - 0.05, floor(1) + 0.35, 0, 0.16, PALE],
    // the ledge over the sixth part of the front, and the canopy over the shops
    ['S', 0, Sl, floor(2) - 0.35, floor(2) - 0.05, 0, 0.9, PALE], ['W', 0, Wl, floor(2) - 0.35, floor(2) - 0.05, 0, 0.9, PALE], ['S', 0, Sl, 4.2, 4.5, 0, 1.4, 0xc9c6bd], ['W', 0, Wl, 4.2, 4.5, 0, 1.4, 0xc9c6bd],
    ['S', 0, 3.5, -0.4, 4.1, 0, 0.1, RED], ['W', 35.75, Wl, -0.4, 4.1, 0, 0.1, RED], ['W', 32.6, 35.7, 3, 4.1, 0, 0.1, 0x0f7f7d],
    ...[[3.5, 3.8], [5.8, 6.1], [8, 8.35], [10.7, 10.95], [13.45, 13.7]].map(([a, z]) => ['S', a, z, -0.4, 4.2, 0, 0.14, 0xf0eee8]), ['S', 6.1, 8, 2.65, 4.1, 0, 0.08, 0x18181a],
    ...[32.3, 28.1, 23.9, 19.5, 15.1, 10.7, 6.3, 1.4].map((u) => ['W', u, u + 0.6, -0.4, 4.2, 0, 0.22, 0xdedad0]), ['W', 0, 32.3, 3.05, 3.75, 0, 0.12, 0x6d675d],
  ],
  cloths: [['W', 24.3, 28, 4.15, 1.7, 0.75, 0xd9cdb6], ['W', 28.6, 32.2, 4.15, 1.7, 0.75, 0xd9cdb6], ['W', 11.2, 15, 4.15, 1.5, 0.7, 0x4a3a30]],
  boards: [
    ['S', 0.15, 6.9, floor(1) + 0.4, floor(1) + 2.65, 0.2, 'sko', 0.3], ['S', 6.9, 13.55, floor(1) + 0.4, floor(1) + 2.65, 0.2, 'estate', 0.3], ['W', 35.5, 39.3, floor(1) + 0.4, floor(1) + 2.65, 0.2, 'skoshort', 0.3],
    ['S', 1.2, 12.6, floor(5) - 0.32, floor(5) + 0.72, 0.52, 'black', 0.25], ['S', 1.6, 12, floor(3) + 2.75, floor(3) + 3.75, 0.52, 'letters'], ['W', 27, 38.6, floor(5) - 0.32, floor(5) + 0.72, 0.52, 'black', 0.25], ['W', 21, 27.4, floor(4) + 2.75, floor(4) + 3.65, 0.52, 'crimson'], ['W', 37.9, 39.3, floor(3) + 0.8, floor(3) + 2.4, 0.54, 'emblem'],
    ['S', 0.1, 3.45, 3.05, 4.05, 0.13, 'gram', 0.5], ['S', 0.1, 3.45, 2.62, 3.03, 0.14, 'change', 0.6], ['W', 35.8, 39.35, 3.05, 4.05, 0.13, 'gram', 0.5], ['W', 35.8, 39.35, 2.62, 3.03, 0.14, 'change', 0.6], ['W', 37.85, 39.3, 0.1, 2.58, 0.14, 'money', 0.2], ['S', 0.35, 3.1, 0.1, 0.5, 0.13, 'stripes'],
    ['W', 32.75, 35.6, 3.2, 3.9, 0.14, 'teal', 0.9], ['S', 3.85, 5.75, 2.78, 3.35, 0.1, 'geo', 0.4], ['S', 6.15, 7.95, 2.75, 3.95, 0.1, 'hair', 0.4], ['S', 6.6, 7.7, 2.2, 2.5, 0.12, 'tops', 2], ['S', 5.82, 6.08, 0.8, 2.9, 0.16, 'ext', 0.2],
    ['S', 8.4, 10.65, 3.12, 3.85, 0.1, 'joom', 0.5], ['S', 10.95, 13.45, 2.9, 3.6, 0.16, 'gold', 0.5], ['S', 10.97, 11.45, 0.1, 2.85, 0.1, 'side', 0.3], ['S', 13.02, 13.45, 0.1, 2.85, 0.1, 'side', 0.3],
  ],
  pictures: {
    sko: [440, 150, (g, w, h) => { ground(g, w, h, '#c9c7d1'), says(g, 'Sko', w * 0.27, h * 0.38, w * 0.4, 'round', 82, '#4a4a55', 400), says(g, 'Real', w * 0.68, h * 0.38, w * 0.44, 'round', 82, '#c4494f', 400), says(g, 'ΜΕΣΙΤΙΚΑ ΓΡΑΦΕΙΑ', w * 0.5, h * 0.82, w * 0.84, 'round', 32, '#4a4a55', 400); }],
    estate: [440, 150, (g, w, h) => { ground(g, w, h, '#9f97ab'), (g.fillStyle = '#c9c7d1'), g.beginPath(), g.moveTo(0, 0), g.lineTo(w * 0.1, 0), g.lineTo(w * 0.02, h), g.lineTo(0, h), g.fill(), says(g, 'Προηγμένες υπηρεσίες', w * 0.53, h * 0.34, w * 0.8, 'round', 38, '#2e2a38', 400), says(g, 'Real Estate', w * 0.62, h * 0.7, w * 0.6, 'round', 43, '#2e2a38', 400); }],
    skoshort: [330, 190, (g, w, h) => { ground(g, w, h, '#c9c7d1'), (g.fillStyle = '#8f3a44'), g.beginPath(), g.moveTo(0, h * 0.45), g.lineTo(w * 0.22, h), g.lineTo(0, h), g.fill(), says(g, 'Sko', w * 0.33, h * 0.42, w * 0.34, 'round', 62, '#4a4a55', 400), says(g, 'Real', w * 0.68, h * 0.42, w * 0.36, 'round', 62, '#c4494f', 400); }],
    black: plate(560, 52, '#26262a', [['ΑΣΦΑΛΕΙΕΣ   INSURANCE SERVICES', 0.54, 'plain', 36, '#ecebe6']]), letters: plate(500, 48, '#d9d5ca', [['Α Σ Φ Α Λ Ε Ι Ε Σ', 0.54, 'plain', 44, '#8b8a86']]), crimson: plate(330, 46, '#d9d5ca', [['ΑΣΦΑΛΕΙΕΣ', 0.54, 'slab', 42, '#b5342f']]),
    emblem: [90, 100, (g, w, h) => { ground(g, w, h, '#e8e4dc'), (g.strokeStyle = '#4d2a3a'), (g.lineWidth = 7), g.beginPath(), g.ellipse(w / 2, h / 2, 34, 40, 0, 0, 7), g.stroke(), g.beginPath(), g.moveTo(w * 0.3, h * 0.72), g.lineTo(w * 0.3, h * 0.34), g.lineTo(w * 0.5, h * 0.6), g.lineTo(w * 0.7, h * 0.34), g.lineTo(w * 0.7, h * 0.72), g.stroke(); }],
    gram: [400, 118, (g, w, h) => { ground(g, w, h, '#29282a'), (g.fillStyle = '#d5402f'), g.beginPath(), g.arc(52, h / 2, 34, 0, 7), g.fill(), (g.strokeStyle = '#fff'), (g.lineWidth = 7), g.beginPath(), g.arc(50, h / 2 + 2, 17, 0.6, 4.6), g.moveTo(44, h / 2 + 6), g.lineTo(70, h / 2 - 16), g.stroke(), says(g, 'MoneyGram', w * 0.6, h * 0.4, w * 0.7, 'round', 50, '#efeeec'), says(g, 'money transfer', w * 0.58, h * 0.78, w * 0.6, 'round', 28, '#b9b6b3', 400); }],
    change: [400, 48, (g, w, h) => { ground(g, w, h, '#1d1c1e'), says(g, 'i', w * 0.33, h * 0.52, 20, 'fat', 42, '#ffffff'), says(g, 'X', w * 0.385, h * 0.52, 40, 'fat', 46, '#e0402c'), says(g, 'change', w * 0.56, h * 0.52, w * 0.32, 'fat', 38, '#ffffff'); }],
    money: [150, 250, (g, w, h) => { ground(g, w, h, '#cf2a22'); [['£', 0.2, 0.16], ['€', 0.55, 0.14], ['¥', 0.84, 0.26], ['€', 0.35, 0.38], ['$', 0.68, 0.46], ['¥', 0.16, 0.6], ['£', 0.8, 0.7], ['$', 0.36, 0.78], ['€', 0.6, 0.88]].forEach(([s, x, y]) => says(g, s, w * x, h * y, 60, 'round', 44, '#ffffff')); }],
    stripes: [280, 40, (g, w, h) => { ground(g, w, h, '#c9363a'), (g.fillStyle = '#3a3f8a'); for (let k = 0; k < 9; k++) g.fillRect(k * 34, 8 + 12 * (k % 2), 24, 9); }],
    teal: glare('#0f7f7d', '#f2fffd'), geo: plate(220, 66, '#1c2230', [['Γεωργιλάς', 0.5, 'brush', 42, '#dfe3ea']]), hair: plate(210, 140, '#18181a', [['ALL HAIR', 0.36, 'didot', 34, '#d9d7d2'], ['EXTENSIONS', 0.68, 'didot', 34, '#d9d7d2']]), tops: plate(120, 34, '#1c0506', [['HAIR TOPS', 0.54, 'tech', 24, '#ff3b36']]),
    ext: [26, 220, (g, w, h) => { ground(g, w, h, '#f0eee8'), [...'EXTENSIONS'].forEach((c, k) => says(g, c, w / 2, 14 + k * 21, 22, 'didot', 19, '#3a3a3e')); }],
    joom: [260, 84, (g, w, h) => { ground(g, w, h, '#eef0ea'), (g.fillStyle = '#3d9a45'), g.beginPath(), g.arc(40, h / 2, 26, 0, 7), g.fill(), (g.fillStyle = '#eef0ea'), g.fillRect(8, 34, 34, 4), g.fillRect(4, 46, 30, 4), g.beginPath(), g.arc(46, h / 2, 9, 0, 7), g.fill(), says(g, 'JOOM', w * 0.46, h * 0.44, w * 0.34, 'wide', 36, '#22262a'), says(g, 'TECH', w * 0.8, h * 0.44, w * 0.3, 'wide', 34, '#5a9a58', 400), says(g, 'ELECTRIC SCOOTER', w * 0.6, h * 0.8, w * 0.5, 'round', 13, '#5a9a58', 400); }],
    gold: plate(270, 74, '#e0a72c', [['ΑΓΟΡΑ ΧΡΥΣΟΥ', 0.54, 'tight', 54, '#231c10']]), side: [50, 280, (g, w, h) => { ground(g, w, h, '#1f1c18'), [...'ΑΓΟΡΑ', '', ...'ΧΡΥΣΟΥ'].forEach((c, k) => says(g, c, w / 2, 16 + k * 22.5, 40, 'tight', 24, '#d9a63a')); }],
  },
  glows: [['S', 1.8, 1.4, 3, 2.4, 1.7, 1.5], ['S', 9.5, 1.3, 3, 2, 2, 1.7], ['W', 34.3, 1.3, 3, 1.3, 2.2, 2.1], ['W', 28, 1.3, 3.4, 2.2, 2, 1.7]],
};
const BLUE = 0x2145a6, SNOW = 0xf2f2ef, A0 = 4.3, AH = 3.07;
/** Panes with white frames and a pale curtain, that have the sky in them. */
const sky = (n) => [36 * n, 84, (g, w, h) => { ground(g, w, h, '#eceeee'); for (let k = 0; k < n; k++) { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, ['#7f9bb5', '#a9bccb', '#5f7f9c'][(k * 2) % 3]), f.addColorStop(1, '#c4d0d8'), (g.fillStyle = f), g.fillRect(k * 36 + 3, 4, 30, h - 8); } }];
const tax = {
  name: 'egnatia-venizelou tax', at: AT, seed: 9037, levels: 10, gf: A0, fh: AH, back: 1, first: 11, paint: SNOW,
  ring: [[37.7, -14, 2], [49.6, -5.9, 0], [42, 5.1, 1], [30.6, -2.8, 0]], frames: { S: { wall: 2 } }, storeys: { 2: [[13.87, 'blind']] },
  plain: [['S', 0, null, -0.8, A0, 0, 0xe8e6e1]], panes: up(8, (k) => [['S', 0.5, 13.5, A0 + AH * k + 1, A0 + AH * k + 2.75, 0.04, BIG, OFFICE, 14, k + 1]]).filter((_, k) => k % 3 === 1),
  boxes: [
    ...up(9, (k) => [['S', 0, 13.87, A0 + AH * k - 0.32, A0 + AH * k + 1, 0, 0.18, SNOW]]), ['S', 0, 0.5, A0, A0 + 8 * AH, 0, 0.18, SNOW], ['S', 13.4, 13.87, A0, A0 + 8 * AH, 0, 0.18, SNOW],
    ...up(8, (k) => [3.7, 7.9, 12.1].map((u) => ['S', u, u + 0.7, A0 + AH * k + 1, A0 + AH * k + 2.75, 0, 0.2, BLUE])), ...up(8, (k) => [1.55, 2.62, 5.4, 6.5, 9.7, 10.85].map((u) => ['S', u, u + 0.09, A0 + AH * k + 1, A0 + AH * k + 2.75, 0, 0.1, SNOW])),
    ['S', 0, 13.87, 4, 4.3, 0, 1.6, 0xe3e1db], ['S', 0, 1.3, -0.4, 4, 0, 0.16, SNOW], ['S', 12.6, 13.87, -0.4, 4, 0, 0.16, SNOW], ['S', 0.5, 0.8, -0.2, 1, 0.16, 0.4, 0xb23a32],
  ],
  // the tax office lets the shop below stand empty: it is shut on a Saturday and on a Tuesday
  boards: [...up(8, (k) => (k % 3 === 1 ? [] : [[0.5, 3.7], [4.4, 7.9], [8.6, 12.1], [12.8, 13.4]].map(([a, z], n) => ['S', a, z, A0 + AH * k + 1, A0 + AH * k + 2.75, 0.05, n === 3 ? 'one' : 'blue']))), ['S', 1.3, 12.6, -0.1, 3.5, 0.06, 'shut'], ['S', 3.6, 12.4, A0 + AH - 0.42, A0 + AH + 0.98, 0.24, 'tax', 0.4]],
  pictures: { blue: sky(6), one: sky(1), shut: shutter('#2c2c4a', '#b9bccb', '#2438a0', 640), tax: [560, 90, (g, w, h) => { ground(g, w, h, '#f4f4f2'), (g.fillStyle = '#1f49b0'), g.fillRect(14, 16, 44, 44), (g.fillStyle = '#f4f4f2'), g.beginPath(), g.moveTo(14, 60), g.lineTo(58, 30), g.lineTo(58, 42), g.lineTo(30, 60), g.fill(), says(g, 'ΑΑΔΕ', w * 0.27, h * 0.4, w * 0.3, 'fat', 56, '#1f49b0'), says(g, 'Ανεξάρτητη Αρχή', w * 0.67, h * 0.26, w * 0.4, 'round', 23, '#2c3f70'), says(g, 'Δημοσίων Εσόδων', w * 0.67, h * 0.54, w * 0.4, 'round', 23, '#2c3f70'), says(g, '1ο ΕΛΕΓΚΤΙΚΟ ΚΕΝΤΡΟ ΘΕΣΣΑΛΟΝΙΚΗΣ', w * 0.5, h * 0.85, w * 0.92, 'round', 20, '#2c3f70'); }] },
};

// ---- the round block of flats with Mélie, and the empty house beside it
const ROSE = 0xc3b5af, F = 4.1, FH = 3, IRON = 0x4c5250, TEAL = 0x7e8a8a, FASCIA = 0x232424;
const y = (k) => F + FH * k, seen = (f, u, k) => (Math.round(u * 10) + k * 3 + f.charCodeAt(0)) % 5, hole = (f, u, w, tall, k) => [f, u - w / 2, u + w / 2, y(k) + (tall ? 0.1 : 0.95), y(k) + 2.35, 0.04];
/** Most of its windows have a brown blind that is down; behind the others there is a room. */
const roller = (down) => [64, 140, (g, w, h) => { ground(g, w, h, '#cfc8c2'), (g.fillStyle = '#2e2c2c'), g.fillRect(5, 5, w - 10, h - 10), (g.fillStyle = '#6f584b'), g.fillRect(5, 5, w - 10, (h - 10) * down), (g.fillStyle = 'rgba(0,0,0,.22)'); for (let v = 5; v < h * down - 6; v += 5) g.fillRect(5, v, w - 10, 1.5); }];
const HOLES = [['N', 2.6, 1.3], ...[5.7, 7.4, 9.1, 10.7].map((u) => ['N', u, 1.05, 1]), ['N', 12.7, 1.1], ['B', 1, 1.2], ['D', 1.2, 1.4, 1], ...[1.4, 4, 6.3, 9.1].map((u) => ['W', u, 1.1, 1]), ['W', 13.6, 1.3], ['W', 17.6, 1.2, 1]];
const flats = {
  name: 'egnatia-venizelou flats', at: AT, seed: 5099, levels: 8, gf: F, fh: FH, back: 0, first: 9, paint: ROSE, worn: 0.2,
  ring: [[-3.7, 18.5, 1], [-2, 16.9, 1], [-0.3, 16.2, 1], [1.7, 16.3, 1], [4.2, 17.6, 1], [15.2, 25.2, 0], [5.1, 38.9, 0], [-0.5, 46.2, 2], [-16.2, 34.2, 1]],
  frames: { N: { wall: 4 }, A: { wall: 3 }, B: { wall: 2 }, C: { wall: 1 }, D: { wall: 0 }, W: { wall: 8 } }, storeys: { 0: [[2.33, 'blind']], 1: [[1.84, 'blind']], 2: [[2, 'blind']], 3: [[2.82, 'blind']], 4: [[13.37, 'blind']], 8: [[20.06, 'blind']] },
  plain: [['N', 0, null, -0.8, F, 0, ROSE], ...['A', 'B', 'C', 'D'].map((f) => [f, 0, null, -0.8, F, 0, FASCIA, 0]), ['W', 0, null, -0.8, F, 0, 0x8e8a84]],
  panes: [
    ...up(7, (k) => HOLES.filter(([f, u]) => !seen(f, u, k)).map(([f, u, w, tall]) => [...hole(f, u, w, tall, k), BIG, OFFICE, 1, k + 1])),
    ['N', 1.3, 4.9, 0.1, 2.75, 0.05, BIG, CLOTHES, 2], ['N', 5.45, 8.45, 0.1, 2.75, 0.05, BIG, CLOTHES, 2],
    ['A', 0.3, 2.6, 0.7, 2.45, 0.05, BIG, 2, 1], ['B', 0.15, 1.85, 0, 2.45, 0.05, BIG, 2, 1], ['C', 0.1, 1.75, 0.3, 2.45, 0.05, BIG, 2, 1], ['D', 0.15, 2.2, 0, 2.45, 0.05, BIG, CAFE, 1],
    ['W', 0.4, 3.2, 0, 2.6, 0.05, BIG, CAFE, 1], ['W', 7.4, 11, 0.1, 2.6, 0.05, BIG, CLOTHES, 2], ['W', 11.6, 15, 0.1, 2.6, 0.05, BIG, SMALL, 2], ['W', 15.7, 19.3, 0.1, 2.6, 0.05, BIG, 1, 2],
  ],
  boxes: [
    ...up(7, (k) => [['N', 4.8, 11.5, y(k) - 0.1, y(k) + 0.08, 0, 0.95, 0xd3c8c2], ['D', 0.1, 2.33, y(k) - 0.1, y(k) + 0.08, 0, 0.9, 0xd3c8c2], ['W', -0.3, 11, y(k) - 0.1, y(k) + 0.08, 0, 0.9, 0xd3c8c2], ['W', 16.4, 18.8, y(k) - 0.1, y(k) + 0.08, 0, 0.9, 0xd3c8c2]]),
    // the ribs of the wall, and the edge of the roof
    ...[[4.3, 4.5], [11.9, 12.1], [0, 0.2]].map(([a, z]) => ['N', a, z, F, y(7), 0, 0.1, 0xb3a59f]), ...[11.4, 15.3].map((u) => ['W', u, u + 0.2, F, y(7), 0, 0.1, 0xa2958f]), ['N', 0, 13.37, y(7) - 0.1, y(7) + 0.25, 0, 0.3, 0xd3c8c2], ['W', 0, 20.06, y(7) - 0.1, y(7) + 0.25, 0, 0.3, 0xd3c8c2], ...[['A', 2.82], ['B', 2], ['C', 1.84], ['D', 2.33]].map(([f, l]) => [f, -0.05, l + 0.05, y(7) - 0.1, y(7) + 0.25, 0, 0.3, 0xd3c8c2]),
    ['N', 0, 8.7, 3.05, 3.3, 0, 1.3, 0xd6d1c8], ['N', 8.7, 13.4, 3.05, 3.35, 0, 1.3, 0xb04a38], ['A', -0.1, 2.9, 3.05, 3.35, 0, 1.3, 0xb04a38], ['B', -0.3, 2.3, 3.05, 3.3, 0, 1.3, 0x55585a], ['C', -0.3, 2.1, 3.05, 3.3, 0, 1.3, 0x55585a], ['D', -0.3, 2.5, 3.05, 3.3, 0, 1.3, 0x55585a], ['W', -0.2, 20.06, 3.05, 3.3, 0, 1.3, 0x77797a],
    ['N', 1, 8.6, 2.78, 3.05, 0, 0.14, 0x1c1b1b], ['N', 4.95, 5.4, -0.4, 3, 0, 0.16, 0xb5aca6], ['N', 0, 1.2, -0.4, 3, 0, 0.12, 0xa79e98], ['N', 8.55, 8.9, -0.4, 3, 0, 0.16, 0xb5aca6], ['N', 12.7, 13.37, -0.4, 3, 0, 0.12, FASCIA],
    // coolers on the canopy
    ...[0.5, 5.2, 6.3, 7.3].map((u) => ['N', u, u + 0.85, 3.32, 3.95, 0.1, 0.45, 0xe0ddd6]), ['A', 0.6, 1.4, 3.36, 4.6, 0, 0.35, 0xdedbd4], ...[3.3, 7.05, 11.15, 15.2, 19.5].map((u) => ['W', u, u + 0.35, -0.4, 3, 0, 0.16, 0xb9b3ab]),
  ],
  rails: [...up(7, (k) => [['N', 4.85, 11.45, y(k) + 0.08, 0.95, 0.92, 'bars', IRON], ['D', 0.12, 2.33, y(k) + 0.08, 0.95, 0.87, 'bars', IRON], ['W', -0.3, 10.95, y(k) + 0.08, 0.95, 0.87, 'glass', TEAL], ['W', 16.45, 18.75, y(k) + 0.08, 0.95, 0.87, 'glass', TEAL]])],
  boards: [
    ...up(7, (k) => HOLES.filter(([f, u]) => seen(f, u, k)).map(([f, u, w, tall]) => [...hole(f, u, w, tall, k), seen(f, u, k) === 1 ? 'door' : tall ? 'long' : 'blind'])),
    ['N', 8.95, 12.65, 0, 2.95, 0.08, 'bills'], ['A', 0.15, 1.65, 2.42, 3.02, 0.1, 'melie', 1.2], ['A', 1.7, 2.8, 2.42, 3.02, 0.1, 'thin', 0.4], ['B', 0, 2, 2.42, 3.02, 0.1, 'thin', 0.4], ['D', 0.5, 2.1, 2.45, 3, 0.1, 'cafe', 1],
    ['W', 3.7, 7, 0, 2.95, 0.07, 'shut'], ['W', 7.4, 11.1, 2.55, 3.45, 1.35, 'sign', 0.4], ['W', 11.6, 15, 2.62, 3.02, 0.1, 'plum', 0.5], ['W', 15.7, 19.3, 2.62, 3.02, 0.1, 'white', 0.5], ['W', 18.7, 19.4, 1.95, 2.55, 0.5, 'cross', 2],
  ],
  pictures: {
    blind: roller(1), long: roller(0.62), door: [64, 140, (g, w, h) => { ground(g, w, h, '#dedbd5'); for (const x of [0.09, 0.54]) (g.fillStyle = '#3b444a'), g.fillRect(w * x, h * 0.05, w * 0.37, h * 0.9), (g.fillStyle = '#c5c8c6'), g.fillRect(w * x, h * 0.05, w * 0.37, h * 0.4); }],
    bills: bills('#c9b465', 5), melie: plate(180, 72, '#232424', [['Mélie', 0.52, 'slab', 58, '#ffffff']]), thin: plate(260, 60, '#232424', [['boulangerie · patisserie', 0.5, 'thin', 22, '#a9a59d']]), cafe: glare('#1c211e', '#f4fff8'), shut: shutter('#8b8883', '#4d4a4a'),
    sign: glare('#dcdad6', '#3b3a3c'), plum: glare('#5a3f56', '#e9e2e6'), white: glare('#e6e6e4', '#4c5a86'), cross: [70, 70, (g, w, h) => { ground(g, w, h, '#0c1a12'), (g.fillStyle = '#35e07a'), g.fillRect(w * 0.36, h * 0.08, w * 0.28, h * 0.84), g.fillRect(w * 0.08, h * 0.36, w * 0.84, h * 0.28); }],
  },
  street: [['clear', 'N', 5.1, 1.5, 2, 'tree'], ['clear', 'N', 11.9, 1.4, 2, 'tree'], ['clear', 'N', 15, 1.4, 2, 'tree']],
  glows: [['N', 3.1, 1.3, 3.2, 2.7, 2.3, 1.7], ['N', 7, 1.3, 3.2, 2.7, 2.3, 1.7], ['B', 1, 1.3, 3.4, 2.4, 1.6, 0.8], ['W', 9.2, 1.3, 3.2, 2, 1.9, 1.7], ['W', 17.5, 1.3, 3.2, 1.6, 2.2, 1.9]],
};
const DUST = 0xa59f90, MINT = 0x8c9285, E0 = 5.1, EH = 3.5, BAYS = [[0.9, 3.7], [4.3, 7.5], [7.5, 10.7], [11.6, 14.4]];
/** A window of old wood without a curtain, and nobody behind it. */
const old = (pane, wood) => [120, 140, (g, w, h) => { ground(g, w, h, wood), (g.fillStyle = pane); for (const x of [0.05, 0.37, 0.69]) g.fillRect(w * x, h * 0.04, w * 0.26, h * 0.26), g.fillRect(w * x, h * 0.35, w * 0.26, h * 0.6); }];
const empty = {
  name: 'egnatia-venizelou empty', at: AT, seed: 5100, levels: 4, gf: E0, fh: EH, back: 0, first: 9, paint: DUST, worn: 0.75,
  ring: [[5.1, 38.9, 0], [15.2, 25.2, 1], [27.5, 33.6, 0], [17.8, 48, 0]], frames: { N: { wall: 1 } }, storeys: { 1: [[14.9, 'blind']] },
  plain: [['N', 0, null, -0.8, E0, 0, 0x9b9484, 0.8]],
  panes: [],
  boxes: [
    // bays that stand out of the wall, a slim pillar on each side of every window, and heavy balconies between the floors
    ...BAYS.map(([a, z]) => ['N', a, z, E0, E0 + 3 * EH - 0.5, 0, 0.72, DUST]), ...BAYS.flatMap(([a, z]) => up(3, (k) => [a + 0.12, z - 0.42].map((u) => ['N', u, u + 0.3, E0 + EH * k + 0.4, E0 + EH * k + 2.85, 0.72, 0.86, 0xd3cdb6]))),
    ...up(3, (k) => [[0.6, 3.95], [4.1, 10.9], [11.35, 14.65]].flatMap(([a, z]) => [['N', a, z, E0 + EH * k - 0.35, E0 + EH * k + (k ? 0.35 : 0.65), 0, 1.35, MINT], ['N', a - 0.1, z + 0.1, E0 + EH * k + (k ? 0.35 : 0.65), E0 + EH * k + (k ? 0.45 : 0.75), 0, 1.45, 0x8f9a85]])),
    ['N', 0, 14.9, E0 + 3 * EH - 0.5, E0 + 3 * EH - 0.15, 0, 1.2, 0xb0ab96], ['N', 4.1, 10.9, E0 + 3 * EH, E0 + 3 * EH + 0.9, -0.4, 0.1, DUST],
    // the flat canopy, and the dark vault over the way in
    ['N', 0, 9.2, 2.95, 3.15, 0, 1.7, 0x8d8a80], ['N', 10.9, 14.9, 4.2, 4.4, 0, 1.2, 0x8d8a80], ...up(9, (k) => { const a = (k * 20 * Math.PI) / 180, b = ((k + 1) * 20 * Math.PI) / 180, [p, q] = [7.3 - 2.3 * Math.cos(a), 7.3 - 2.3 * Math.cos(b)], h = 3.15 + 1.35 * Math.sin((a + b) / 2); return [['N', p, q, h - 0.12, h + 0.1, 0.1, 2.1, 0x4a4945]]; }),
    ...[0, 3.7, 9.2, 11, 14.5].map((u) => ['N', u, u + 0.4, -0.4, 2.95, 0, 0.14, 0x9f9888]),
  ],
  boards: [...up(3, (k) => BAYS.map(([a, z], n) => ['N', a + 0.45, z - 0.45, E0 + EH * k + 0.5, E0 + EH * k + 2.75, 0.75, (k + n) % 3 ? 'black' : 'broken'])), ['N', 5.05, 9.55, 3.15, 4.42, 0.12, 'vault'], ['N', 11.1, 14.8, 3.05, 4.15, 0.08, 'tiles'], ['N', 0.4, 3.7, 0, 2.95, 0.06, 'shut'], ['N', 4.1, 9.2, 0, 2.95, 0.06, 'bills'], ['N', 9.6, 11, 0, 2.95, 0.06, 'dark'], ['N', 11.4, 14.5, 0, 2.95, 0.06, 'more']],
  pictures: {
    black: old('#23221f', '#5a4a3a'), broken: old('#3c3b36', '#7a6a52'),
    vault: [300, 90, (g, w, h) => { ground(g, w, h, '#9b9484'), (g.fillStyle = '#141313'), g.beginPath(), g.ellipse(w / 2, h, w / 2 - 4, h - 6, 0, Math.PI, 0), g.fill(); }],
    tiles: [260, 80, (g, w, h) => { ground(g, w, h, '#c9c3ab'); const s = 13; for (let x = 0; x < 20; x++) for (let v = 0; v < 6; v++) if ((x * 7 + v * 11 + ((x * v) % 5)) % 7 < 2 || (x + 2 * v) % 9 < 2) (g.fillStyle = (x + v) % 3 ? '#2f7183' : '#3f8a96'), g.fillRect(x * s, v * s + 1, s, s); }],
    shut: shutter('#4c4a44', '#2b2a28'), bills: bills('#5b4a44', 6, 420), dark: bills('#4a2026', 2, 110), more: bills('#8b887c', 4),
  },
  street: [['clear', 'N', 6.4, 1.6, 2, 'tree'], ['clear', 'N', -0.4, 1.7, 1, 'tree']],
};

export const PORTRAITS = { '21_24': { 9033: office, 9037: tax, 22242: north }, '21_25': { 5099: flats, 5100: empty, 22241: south } };
