// Εγνατία at Μητροπολίτου Γενναδίου, opposite the Μπέη Χαμάμ, measured on panoramas of 11 August 2026, a Tuesday (mapillary 1096743532887780, 2180015449602294, 1736388907601414, 1638104611268167, 1054019120717832, 850261184707376).
import { BIG, CAFE, CLOTHES, OFFICE, PHARMACY, SMALL, entrance, ground, plate } from './draw.js';

const AT = [394, -308], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();

/** A shop: its window between two posts, the board over it, and the light that falls out of it. */
const shop = (f, a, z, room, col, board, { lit = 0.6, top = 2.9, high = 0.75, o = 0.14 } = {}) => ({
  panes: [[f, a + 0.18, z - 0.18, 0.2, top, 0.06, BIG, room, Math.max(1, Math.round((z - a) / 1.5))]], boxes: [[f, a, a + 0.18, -0.5, top + high, 0, 0.12, col], [f, z - 0.18, z, -0.5, top + high, 0, 0.12, col], [f, a, z, -0.5, 0.2, 0, 0.1, col]],
  boards: board ? [[f, a, z, top + 0.04, top + high, o, board, lit]] : [], glows: [[f, (a + z) / 2, 1.3, 3, 2.2, 2, 1.6]],
});
const all = (parts, what) => parts.flatMap((p) => p[what] || []);
const blank = (col) => [120, 60, (g, w, h) => ground(g, w, h, col)];

// ---- the hotel on the corner: white, balconies round the corner, tall ribs between them
const IVORY = 0xf0ece1, HG = 5, HH = 3.25, SHADE = 0x4d463c;
const pair = (f, u, y, storey) => ({ panes: [[f, u, u + 1.5, y + 0.1, y + 2.35, 0.05, BIG, OFFICE, 2, storey]], boxes: [[f, u - 0.12, u + 1.62, y + 2.35, y + 2.5, 0, 0.12, 0xe2dccd]] });
const wrap = (f, a, z, y) => [[f, a, z, y - 0.18, y + 0.42, 0, 1.25, IVORY], [f, a, z, y + 0.62, y + 0.72, 1.12, 1.25, 0xe6e1d4], [f, a, z, y + 0.88, y + 0.98, 1.12, 1.25, 0xe6e1d4]];
const hung = up(4, (k) => { const y = HG + HH * k; return [...[1.2, 3.4, 10.6, 13].map((u) => pair('E', u, y, k + 1)), ...[1.2, 5.3, 7.6, 11.3, 15.2].map((u) => pair('G', u, y, k + 1))]; });
const hotel = {
  name: 'egnatia-gennadiou hotel', at: AT, seed: 2935, levels: 5, gf: HG, fh: HH, back: 0, first: 9, paint: IVORY,
  ring: [[38.8, -13.7, 2], [35.9, -9.5, 2], [34.8, -10.2, 2], [31.2, -5, 2], [33, -3.7, 0], [29, 2, 1], [16.9, -6.4, 1], [27.3, -21.4, 0]], frames: { E: { wall: 5 }, G: { wall: 6 } }, storeys: { 5: [[14.73, 'blind']], 6: [[18.25, 'blind']] },
  plain: [['E', 0, null, -0.8, HG, 0, 0xe7e1d2], ['G', 0, null, -0.8, HG, 0, 0xe7e1d2]],
  panes: [...hung.flatMap((p) => p.panes), ...[0.9, 3.6, 6.3, 9, 11.7].map((u) => ['E', u, u + 2, 0.1, 3.3, 0.05, BIG, OFFICE, 2]), ...[1, 4.4, 7.8, 11.2, 14.7].map((u) => ['G', u, u + 2.5, 0.1, 3.3, 0.05, BIG, OFFICE, 2])],
  boxes: [
    ...hung.flatMap((p) => p.boxes), ...up(4, (k) => [...wrap('E', -1.25, 5.6, HG + HH * k), ...wrap('E', 9.8, 14.73, HG + HH * k), ...wrap('G', 10.6, 18.2, HG + HH * k), ...(k ? wrap('G', 4.6, 9.6, HG + HH * k) : [])]),
    // the ribs, and the canopy over the pavement
    ...[6, 7.1, 8.2, 9.3].map((u) => ['E', u, u + 0.35, HG, HG + 4 * HH + 0.8, 0, 0.45, 0xf4f1e8]), ...[4.2, 6.9, 9.7].map((u) => ['G', u, u + 0.35, HG, HG + 4 * HH + 0.8, 0, 0.4, 0xf4f1e8]),
    ['E', -2.2, 14.73, 3.7, 4.5, 0, 2.2, 0xe9e4d6], ['G', 0, 18.25, 3.7, 4.5, 0, 2.2, 0xe9e4d6], ...[0.2, 3, 5.7, 8.4, 11.1, 13.9].map((u) => ['E', u, u + 0.6, -0.5, 3.7, 0, 0.35, 0xddd5c2]), ...[0.2, 3.6, 7, 10.4, 13.9, 17.5].map((u) => ['G', u, u + 0.6, -0.5, 3.7, 0, 0.35, 0xddd5c2]),
    ['E', -1.5, 14.73, HG + 4 * HH, HG + 4 * HH + 0.35, 0, 1.5, IVORY], ['G', 0, 18.25, HG + 4 * HH, HG + 4 * HH + 0.35, 0, 1.5, IVORY], ['E', 2.2, 14.6, HG + 4 * HH + 0.35, HG + 5 * HH, -9, -2.2, 0xe6dfcf], ['E', 1.4, 14.6, HG + 5 * HH, HG + 5 * HH + 0.2, -9, -1.6, IVORY],
  ],
  boards: [['E', -1.6, 5.6, 4.55, 5.25, 2.14, 'palace', 0.5], ['G', 11, 18.2, 4.55, 5.25, 2.14, 'palace', 0.5], ['E', 0.95, 2.85, 2.75, 3.25, 0.12, 'hotel', 0.6], ['G', 14.75, 17.15, 2.75, 3.25, 0.12, 'hotel', 0.6]],
  pictures: { palace: plate(460, 46, '#e9e4d6', [['EGNATIA PALACE', 0.55, 'didot', 42, '#8b8577']]), hotel: plate(120, 32, '#1f1e1d', [['HOTEL', 0.55, 'thin', 24, '#d9d6cf']]) }, glows: [['E', 4, 1.4, 4, 2.3, 2, 1.5], ['E', 11, 1.4, 4, 2.3, 2, 1.5], ['G', 13, 1.4, 4, 2.3, 2, 1.5]],
};
// ---- the block of offices: bands of windows between panels of pale pink
const OG = 6.4, OH = 2.85, ON = 6, FRAME = 0xd8cfc0, PINK = 0xc9a08c;
const bands = (f, len, n) => { const w = len / n; return {
  panes: up(ON, (k) => up(n, (q) => [[f, w * q + 0.1, w * (q + 1) - 0.75, OG + OH * k + 0.95, OG + OH * k + 2.6, 0.05, BIG, OFFICE, 2, k + 1]])),
  boxes: [...up(ON, (k) => [[f, 0, len, OG + OH * k + 0.1, OG + OH * k + 0.9, 0, 0.1, PINK], [f, 0, len, OG + OH * k - 0.12, OG + OH * k + 0.1, 0, 0.18, FRAME], ...up(n, (q) => [[f, w * (q + 1) - 0.72, w * (q + 1) - 0.12, OG + OH * k + 0.95, OG + OH * k + 2.6, 0, 0.06, 0x3c4146], ...((q * 5 + k * 3) % 4 === 0 ? [[f, w * q + 0.5, w * q + 1.3, OG + OH * k + 0.3, OG + OH * k + 0.85, 0.1, 0.42, 0xe3e2dc]] : [])])]), ...up(n + 1, (q) => [[f, Math.max(0, w * q - 0.1), Math.min(len, w * q + 0.1), OG, OG + ON * OH, 0, 0.16, FRAME]]), [f, -0.2, len + 0.2, OG + ON * OH - 0.1, OG + ON * OH + 0.5, 0, 0.3, FRAME]],
}; };
const oN = bands('N', 18.31, 7), oW = bands('W', 17.92, 7);
const hall = entrance('N', 6.8, 8.9, 2.9, { wood: 0x54524c, glass: 0.06, jamb: 0x6a5a4a });
const stores = [
  shop('N', 0.1, 2.4, SMALL, 0x6b665f, 'black', { lit: 0 }), shop('N', 2.6, 5.7, SMALL, 0x6b665f, 'black', { lit: 0 }), shop('N', 9.5, 13.5, CLOTHES, 0xb5274a, 'rags', { lit: 0.8 }), shop('N', 14, 18.1, CLOTHES, 0x8f8b84, null),
  shop('W', 0.2, 6, SMALL, 0x8f8b84, null), shop('W', 7, 9.7, SMALL, 0x8f8b84, null), shop('W', 10.4, 13, SMALL, 0x8f8b84, null), shop('W', 14, 16.4, SMALL, 0x8f8b84, null),
];
const offices = {
  name: 'egnatia-gennadiou offices', at: AT, seed: 3729, levels: 7, gf: OG, fh: OH, back: 0, first: 9, paint: FRAME,
  ring: [[14.3, 28, 0], [8.2, 37, 2], [5.1, 34.9, 2], [3.4, 37.4, 2], [-1.2, 34.3, 2], [-3.5, 37.7, 0], [-11.1, 32.5, 1], [-0.9, 17.8, 1]], frames: { W: { wall: 6 }, N: { wall: 7 } }, storeys: { 6: [[17.89, 'blind']], 7: [[18.31, 'blind']] },
  plain: [['N', 0, null, -0.8, OG, 0, 0xb9b0a2], ['W', 0, null, -0.8, OG, 0, 0xb9b0a2]], panes: [...oN.panes, ...oW.panes, ...all(stores, 'panes'), ...hall.panes, ...up(6, (q) => [['N', 0.3 + 3 * q, 2.6 + 3 * q, 4.75, 6, 0.05, BIG, OFFICE, 2, 1], ['W', 0.3 + 3 * q, 2.6 + 3 * q, 4.75, 6, 0.05, BIG, OFFICE, 2, 1]])],
  boxes: [...oN.boxes, ...oW.boxes, ...all(stores, 'boxes'), ...hall.boxes, ['N', 0, 5.8, 3.65, 4.45, 0, 0.75, 0xd9d7d0], ['N', 5.8, 13.6, 3.75, 4.2, 0, 0.6, 0x9d978b], ['N', 13.6, 18.9, 3.4, 4.5, 0, 0.8, 0xaaa69d], ['W', -0.8, 17.9, 3.4, 4.5, 0, 0.8, 0xaaa69d], ...[2.6, 3.6, 4.6].map((u) => ['N', u, u + 0.85, 4.45, 5.1, 0.1, 0.5, 0xdcdad2])],
  boards: [...all(stores, 'boards'), ['N', 0.2, 5.6, 3.72, 4.38, 0.78, 'xuti', 0.6], ['N', 14.6, 18, 3.5, 4.4, 0.83, 'nizamis', 0.8], ['W', 0.3, 3.7, 3.5, 4.4, 0.83, 'nizamis', 0.8], ['N', 13.5, 18.2, 6.05, 6.45, 0.22, 'gout', 0.4], ['W', 0.1, 9.5, 6.05, 6.45, 0.22, 'gout2', 0.4]], glows: all(stores, 'glows'),
  pictures: {
    black: blank('#3a3632'), rags: plate(300, 56, '#b5274a', [['ΕΠΩΝΥΜΑ ΡΟΥΧΑ', 0.55, 'tight', 38, '#f3e6e4']]), xuti: plate(420, 52, '#d9d7d0', [['ΧΥΤΙΡΟΓΛΟΥ', 0.55, 'plain', 46, '#2b2a29']]),
    nizamis: plate(280, 74, '#a19d94', [['NIZAMIS', 0.42, 'plain', 42, '#f4f2ec'], ['SHOES + SLIPPERS', 0.82, 'plain', 17, '#ecebe4']]), gout: plate(400, 34, '#7a2438', [['BON GOUT  ΩΡΑΙΟ ΓΟΥΣΤΟ', 0.55, 'plain', 25, '#eadfdc']]), gout2: plate(640, 28, '#7a2438', [['BON GOUT  ΩΡΑΙΟ ΓΟΥΣΤΟ', 0.55, 'plain', 22, '#eadfdc']]),
  },
};
// ---- the yellow café behind the bath, with three pointed arches
const tent = (g, x, w, y0, y1, r) => { const m = x + w / 2; g.beginPath(), g.moveTo(x - r, y1), g.lineTo(x - r, y0 + 60), g.quadraticCurveTo(x - r, y0 + 12, m, y0 - r), g.quadraticCurveTo(x + w + r, y0 + 12, x + w + r, y0 + 60), g.lineTo(x + w + r, y1), g.closePath(), g.fill(); };
const yellow = {
  name: 'egnatia-gennadiou yellow', at: AT, seed: 15789, levels: 2, gf: 3.6, fh: 3.4, back: 0, first: 9, paint: 0xdfc88a, style: 0,
  ring: [[10.1, -43.6, 2], [11.8, -37.3, 1], [2.5, -25.7, 1], [-8.1, -29.9, 0]], frames: { E: { wall: 1 }, S: { wall: 2 } }, storeys: { 1: [[14.87, 'blind']], 2: [[11.4, 'blind']] },
  plain: [['S', 0, null, -0.8, 3.6, 0, 0xdfc88a], ['E', 0, null, -0.8, 3.6, 0, 0xdfc88a]],
  panes: [['E', 2, 6, 0.2, 2.8, 0.05, BIG, CAFE, 3], ['E', 8.5, 12.5, 0.2, 2.8, 0.05, BIG, CAFE, 3]],
  boxes: [['S', -0.2, 11.6, 6.8, 7.1, 0, 0.4, 0xefe3c0], ['E', -0.4, 15, 6.8, 7.1, 0, 0.4, 0xefe3c0]], boards: [['S', 1.1, 10.3, 0.3, 6.1, 0.05, 'arches', 0.4]],
  pictures: { arches: [460, 290, (g, w, h) => {
    (g.fillStyle = '#dfc88a'), g.fillRect(0, 0, w, h);
    for (let k = 0; k < 3; k++) { const x = 18 + k * 148; (g.fillStyle = '#f3efe2'), tent(g, x + 8, 112, 28, h, 12), (g.fillStyle = '#5e5a4c'), tent(g, x + 8, 112, 32, h, 0), (g.fillStyle = '#e8d9b4'), g.beginPath(), g.moveTo(x + 8, 120), g.lineTo(x + 120, 120), g.lineTo(x + 126, 168), g.lineTo(x + 2, 168), g.fill(), (g.fillStyle = '#35332e'), g.fillRect(x + 14, 178, 46, 70), g.fillRect(x + 68, 178, 46, 70); }
  }] },
  glows: [['S', 5.5, 1.5, 4, 2.4, 2, 1.3]],
};
// ---- flats on the west corner: long balconies of smoked glass, one over the other
const FG = 4.7, FH = 2.95, EDGE = 0xb9b6ad, SKIN = 0xb8b3a7;
const deck = (f, a, z, y) => [[f, a, z, y - 0.22, y + 0.18, 0, 1.45, EDGE], [f, a, z, y + 1, y + 1.06, 1.38, 1.45, 0xb9bcba]];
const doors = (f, a, z, step, k) => up(Math.floor((z - a) / step), (q) => [[f, a + step * q + 0.5, a + step * q + 2.1, FG + FH * k + 0.18, FG + FH * k + 2.45, 0.05, BIG, OFFICE, 2, k + 1]]);
const lobby = entrance('N', 7.2, 9.6, 2.9, { wood: 0x2d2b29, glass: 0.06, jamb: 0x4a4644 });
const under = [
  shop('N', 0, 2.8, SMALL, 0x5d6068, 'ear', { lit: 0.9 }), shop('N', 3.2, 6.6, CLOTHES, 0x4a4644, 'nove', { lit: 0.8 }), shop('N', 10.2, 13.8, CLOTHES, 0xc9c6bf, 'eleven', { lit: 0.8 }), shop('N', 14.4, 17, PHARMACY, 0x3d4a42, 'farm', { lit: 1 }), shop('E', 7, 10.7, OFFICE, 0x5d6068, null), shop('E', 11, 14.2, OFFICE, 0x5d6068, null),
];
const scrawl = [420, 180, (g, w, h) => {
  ground(g, w, h, '#55565a'); g.lineJoin = 'round';
  for (const [wide, col] of [[74, '#3f6b3c'], [50, '#d9d6cc'], [38, '#1f1f20']]) { (g.lineWidth = wide), (g.strokeStyle = col), g.beginPath(); for (let k = 0; k < 9; k++) g.lineTo(40 + 42 * k, k % 2 ? 78 + 6 * (k % 3) : 142); g.stroke(); }
  g.fillStyle = '#d2a236'; for (let k = 0; k < 7; k++) g.beginPath(), g.ellipse(70 + 46 * k, 104 + 16 * (k % 3), 7, 13, 0.4 * k, 0, 7), g.fill();
}];
const smoked = {
  name: 'egnatia-gennadiou smoked', at: AT, seed: 25371, levels: 9, gf: FG, fh: FH, back: 0, first: 9, paint: SKIN,
  ring: [[-28.3, -0.7, 1], [-14.3, 9, 1], [-22.5, 20.7, 2], [-29.5, 16.3, 2], [-27, 12.3, 2], [-33.9, 8.1, 0]], frames: { N: { wall: 0 }, E: { wall: 1 } }, storeys: { 0: [[17.03, 'blind']], 1: [[14.29, 'blind']] },
  plain: [['N', 0, null, -0.8, FG, 0, 0x3b3937], ['E', 0, null, -0.8, FG, 0, 0x3b3937], ['N', 15.5, null, FG, 28.3, 0.03, 0xe6e3da]],
  panes: [...up(8, (k) => [...doors('N', 0.4, 15.4, 3, k), ...doors('E', 0.4, 14.2, 3.4, k)]), ...all(under, 'panes'), ...lobby.panes],
  boxes: [...up(8, (k) => [...deck('N', -1.45, 15.4, FG + FH * k), ...deck('E', 0, 14.29, FG + FH * k)]), ...all(under, 'boxes'), ...lobby.boxes, ['N', -1.2, 11, 3.85, 4.3, 0, 1.2, 0x6c6f78], ['E', 0, 14.3, 3.85, 4.3, 0, 1.2, 0x6c6f78], ['E', 6.9, 14.3, 2.95, 3.65, 0, 0.12, 0x6c6f78]],
  boards: [...all(under, 'boards'), ['E', 10.9, 14.1, 3, 3.6, 0.16, 'ear2', 0.6], ['E', 0.1, 6.8, -0.3, 2.5, 0.05, 'scrawl'], ['N', 11, 14, 3.9, 4.55, 0.9, 'eleven', 0.5]], glows: all(under, 'glows'),
  rails: up(8, (k) => [['N', -1.45, 15.4, FG + FH * k + 0.18, 0.82, 1.42, 'glass', 0x66695c], ['E', 0, 14.29, FG + FH * k + 0.18, 0.82, 1.42, 'glass', 0x66695c]]),
  pictures: {
    ear: plate(240, 64, '#d8dadd', [['Akoustica Medica', 0.42, 'round', 27, '#2d3550'], ['Κέντρο Ακοής', 0.82, 'plain', 14, '#2d3550']]), ear2: plate(240, 48, '#6c6f78', [['Akoustica Medica', 0.52, 'round', 27, '#23262f']]), nove: plate(240, 56, '#4a4644', [['NOVE', 0.55, 'plain', 32, '#f2f0ea']]),
    eleven: plate(260, 56, '#d3cfc5', [['eleven BRAND', 0.55, 'tight', 32, '#2a2826']]), farm: plate(230, 64, '#4c5a50', [['ΦΑΡΜΑΚΕΙΟ', 0.55, 'plain', 36, '#cfe3d2']]), scrawl,
  },
};
// ---- and the pink ones beside them, behind thin white posts
const ROSE = 0xd3ac90, RG = 4.7, R = 2.95;
const below = [shop('N', 0.2, 3, SMALL, 0x4b4038, 'grey', { lit: 0 }), shop('N', 3.2, 5.6, SMALL, 0x4b4038, 'grey', { lit: 0 }), shop('N', 5.8, 8.9, CLOTHES, 0x26292a, 'black', { lit: 0 }), shop('N', 9, 12, CLOTHES, 0x26292a, 'black', { lit: 0 }), shop('N', 12.8, 15.8, SMALL, 0x716b62, 'grey', { lit: 0 })];
const rose = {
  name: 'egnatia-gennadiou rose', at: AT, seed: 25370, levels: 8, gf: RG, fh: R, back: 0, first: 9, paint: ROSE,
  ring: [[-41.5, -9.9, 1], [-28.3, -0.7, 0], [-37.9, 14.2, 0], [-51.4, 5.5, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[16.09, 'blind']] },
  plain: [['N', 0, null, -0.8, RG, 0, 0x3b3937]], panes: up(7, (k) => [1.2, 4.1, 7.2, 10.3, 13.2].map((u) => ['N', u, u + 1.3, RG + R * k + 0.2, RG + R * k + 2.4, 0.05, BIG, OFFICE, 2, k + 1])).concat(all(below, 'panes')),
  boards: all(below, 'boards'), glows: all(below, 'glows'),
  boxes: [...all(below, 'boxes'), ...up(8, (k) => [['N', 0, 16.09, RG + R * k - 0.2, RG + R * k + 0.2, 0, 1.3, 0xe5e2da]]), ...[1.2, 4.6, 8, 11.4, 14.7].map((u) => ['N', u, u + 0.12, RG, RG + 7 * R, 1.18, 1.3, 0xece9e1]), ['N', 0, 0.5, RG, RG + 7 * R + 0.4, 0, 1.35, 0xe9e6de], ['N', 15.6, 16.09, RG, RG + 7 * R + 0.4, 0, 1.35, 0xe9e6de]],
  rails: up(7, (k) => [['N', 0.5, 15.6, RG + R * k + 0.2, 0.85, 1.26, 'bars', 0xd9d6ce]]), pictures: { grey: blank('#6a6258'), black: blank('#1f2223') },
};
export const PORTRAITS = { '22_25': { 2935: hotel, 3729: offices, 15789: yellow, 25371: smoked, 25370: rose } };
