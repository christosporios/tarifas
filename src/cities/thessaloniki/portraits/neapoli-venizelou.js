// Νεάπολη, where Βενιζέλου, Χατζούδη and Νεοχωρίου meet, measured on panoramas of 23 May 2026, a Saturday (mapillary 965512149605380, 1680409150081153, 2295744977496031, 1509656864143022, 2119832238863755, 1020021974062694, 1716671286435718, 1726558235305350).
import { BAKERY, BIG, CAFE, OFFICE, SMALL, ground, says } from './draw.js';

const AT = [-294, -1928], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();

// ---- Mr Coffee: anthracite, with red bands under dark balconies
const COAL = 0x4b4d52, RED = 0xb8242f, G = 4.3, H = 3.05, y = (k) => G + H * k;
const FR = [['W', 10.44], ['N', 7.9], ['E', 22.52]];
const mr = (g, w, h) => { ground(g, w, h, '#7e1c26'), says(g, 'Mr. Coffee', w * 0.55, h * 0.5, w * 0.7, 'fat', h * 0.62, '#f1efec'), (g.fillStyle = '#17181a'), g.beginPath(), g.arc(w * 0.1, h * 0.52, h * 0.34, 0, 7), g.fill(), (g.fillStyle = '#f1efec'), g.fillRect(w * 0.1 - h * 0.2, h * 0.32, h * 0.4, h * 0.1), g.fillRect(w * 0.1 - h * 0.12, h * 0.16, h * 0.24, h * 0.18), g.fillRect(w * 0.1 - h * 0.16, h * 0.56, h * 0.32, h * 0.06); };
const coffee = {
  name: 'neapoli-venizelou coffee', at: AT, seed: 6884, levels: 4, gf: G, fh: H, back: 0, first: 9, paint: COAL, worn: 0.1,
  ring: [[2.1, 46.9, 0], [0.1, 43.6, 0], [1.6, 36.1, 0], [-0.3, 33.4, 0], [-10.6, 25.3, 1], [-4.4, 16.9, 1], [3.5, 17, 1], [16.6, 35.3, 0]], frames: { W: { wall: 4 }, N: { wall: 5 }, E: { wall: 6 } },
  storeys: { 4: [[10.44, 'blind']], 5: [[7.9, 'blind']], 6: [[14.5, 'blind'], [22.51, 'flats', { rail: 'bars', iron: 0xd6d4ce, cloth: false, tint: 0xd2cdc2 }]] },
  plain: [['W', 0, null, -0.8, G, 0, 0x2c2d31], ['N', 0, null, -0.8, G, 0, 0x2c2d31], ['E', 0, null, -0.8, G, 0, 0x2c2d31]],
  panes: [
    ['N', 1, 3.6, 0.1, 2.9, 0.06, BIG, CAFE, 2], ['N', 4.4, 7, 0.1, 2.9, 0.06, BIG, CAFE, 2], ['W', 1, 5, 0.1, 2.9, 0.06, BIG, CAFE, 3], ['W', 6, 9.6, 0.1, 2.9, 0.06, BIG, CAFE, 2], ['E', 17.2, 20.6, 0.1, 2.9, 0.06, BIG, CAFE, 2], ['E', 9.4, 13.4, 0.1, 2.7, 0.06, BIG, SMALL, 3], ['E', 1, 4.4, 0.1, 2.7, 0.06, BIG, SMALL, 2],
    ...up(3, (k) => [['N', 4, 5.6, y(k) + (k ? 0.15 : 0.9), y(k) + 2.25, 0.06, BIG, 0, 2, k + 1], ['W', 1.4, 3.2, y(k) + 0.15, y(k) + 2.25, 0.06, BIG, 0, 2, k + 1], ['W', 6.6, 8.2, y(k) + 0.9, y(k) + 2.25, 0.06, BIG, 0, 1, k + 1], ['E', 16.4, 18, y(k) + 0.15, y(k) + 2.25, 0.06, BIG, 0, 1, k + 1], ['E', 19.6, 21.2, y(k) + 0.9, y(k) + 2.25, 0.06, BIG, 0, 1, k + 1]]),
  ],
  boxes: [
    ...up(3, (k) => FR.flatMap(([f, l], i) => { const a = i === 2 ? 14.6 : -0.2, z = i === 0 ? l : l + 0.2; return [[f, a, z, y(k) + 2.42, y(k + 1) - 0.1, 0, 0.08, RED], [f, a, z + (i < 2 ? 0.4 : 0), y(k) - 0.15, y(k) + 0.22, 0, 1.25, 0x3a3d43]]; })), ...FR.map(([f, l], i) => [f, i === 2 ? 14.6 : -0.2, l + 0.3, y(3) - 0.15, y(3) + 0.35, 0, 1.3, 0x3a3d43]),
    ['N', 6.9, 7.9, y(0), y(3) + 1.5, 0, 0.1, RED], ['W', 0, 0.5, 0, 3, 0, 0.12, 0x8f1f29], ['W', 5.2, 5.8, 0, 3, 0, 0.14, 0x8f1f29], ['N', 3.75, 4.25, 0, 3, 0, 0.14, 0x8f1f29], ['E', 16.4, 17.1, 0, 3, 0, 0.12, 0x8f1f29], ['E', 20.7, 21.3, 0, 3, 0, 0.12, 0x8f1f29], ['E', 14.3, 14.7, 0, y(3), 0, 0.25, 0xbdb8ae],
    ['E', 0, 14.4, 3, G, 0, 0.3, 0x3c3b3b],
  ],
  rails: [...up(4, (k) => [['W', -0.2, 10.8, y(k) + (k < 3 ? 0.22 : 0.35), 0.75, 1.2, 'bars', k < 3 ? 0x6a6e74 : 0xd0d2d2], ['N', -0.3, 8.3, y(k) + (k < 3 ? 0.22 : 0.35), 0.75, 1.2, 'bars', k < 3 ? 0x6a6e74 : 0xd0d2d2], ['E', 14.6, 22.8, y(k) + (k < 3 ? 0.22 : 0.35), 0.75, 1.2, 'bars', k < 3 ? 0x6a6e74 : 0xd0d2d2]]), ['E', 15.4, 22, 0, 1, 2.2, 'bars', 0x35373b]],
  cloths: [['N', 0, 7.8, 3.3, 2.4, 0.8, 0x3a3b3f, 0.15], ['W', 0.2, 10.2, 3.3, 2.4, 0.8, 0x3a3b3f, 0.15], ['E', 15.2, 22.4, 3.3, 1.8, 0.7, 0x3a3b3f, 0.15]],
  boards: [['N', 0.4, 7.4, 3.35, 4.12, 0.14, 'mr', 0.9], ['W', 5, 10.2, 3.4, 4.1, 0.14, 'mr', 0.9], ['E', 16.4, 22.2, 3.35, 4.12, 0.14, 'mr', 0.9]], pictures: { mr: [500, 58, mr] },
  street: [['clear', 'N', 4, 4, 3.5, 'tree'], ['clear', 'E', 18, 3, 3, 'tree'], ['orange', 'N', 7.6, 5, 1.05], ['orange', 'E', 13.5, 2.8, 1.1], ['bush', 'W', 8, 4.4, 0.7], ['bush', 'W', 6.8, 4.6, 0.6]],
  glows: [['N', 3.9, 1.7, 5, 2.7, 2.3, 1.6], ['E', 19, 1.5, 4, 2.7, 2.2, 1.5], ['W', 5, 1.7, 5, 2.7, 2.2, 1.4]],
};

// ---- the orange flats over the pastry shop of Γιάννα
const BRICK = 0xc07a4a, OR = 0xc96a38, G1 = 6.3, L1 = 11, L2 = 11.83, STONE = 0x8f8071;
const sweet = (long) => (g, w, h) => { ground(g, w, h, '#4f473d'), (g.fillStyle = '#6a6052'), g.fillRect(0, h * 0.93, w, h * 0.07), says(g, 'ΖΑΧΑΡΟΠΛΑΣΤΕΙΟ', w * (long ? 0.32 : 0.33), h * 0.5, w * 0.58, 'fat', h * 0.5, '#d9d2c2'), says(g, 'ΓΙΑΝΝΑ', w * 0.82, h * 0.52, w * 0.31, 'fat', h * 0.66, '#d5673a'); };
const oval = (g, w, h) => { ground(g, w, h, '#4f473d'), (g.fillStyle = '#e9e0d2'), g.beginPath(), g.ellipse(w / 2, h / 2, w * 0.48, h * 0.46, 0, 0, 7), g.fill(), g.strokeStyle = '#8a5a3a', (g.lineWidth = 4), g.stroke(), says(g, 'Γιάννα', w / 2, h * 0.5, w * 0.72, 'didot', h * 0.44, '#8a3a2a'); };
const pastry = {
  name: 'neapoli-venizelou pastry', at: AT, seed: 12803, levels: 5, gf: G1, fh: 3.05, back: 0, first: 1, paint: BRICK, worn: 0.15, slab: [0.75, OR], flats: { rail: 'bars', iron: 0xe9e7e0, cloth: 0xd39a2e, stripes: false },
  ring: [[20.7, -1.6, 0], [28.4, 7.6, 0], [19.1, 15.2, 1], [12.3, 5.5, 1]], frames: { S: { wall: 2 }, N: { wall: 3 } }, storeys: { 2: [[10.4, 'flats'], [L2, 'blind']], 3: [[1.3, 'blind'], [10.98, 'flats']] },
  plain: [['N', 0, null, -0.8, G1, 0, STONE], ['S', 0, null, -0.8, G1, 0, STONE]],
  panes: [
    ['N', 0.6, 3.4, 0.7, 2.8, 0.06, BIG, BAKERY, 2], ['N', 4, 7.4, 0.1, 2.8, 0.06, BIG, BAKERY, 3], ['N', 8, 10.4, 0.5, 2.8, 0.06, BIG, BAKERY, 2], ['S', 0.6, 3.6, 0.1, 2.8, 0.06, BIG, BAKERY, 2], ['S', 4.4, 7.4, 0.5, 2.8, 0.06, BIG, BAKERY, 2], ['S', 8.2, 11.2, 0.5, 2.8, 0.06, BIG, BAKERY, 2],
    ...[0.6, 4, 7.6].map((u) => ['N', u, u + 2.8, 4.6, 5.8, 0.06, BIG, OFFICE, 2, 1]), ...[0.6, 4.4, 8.2].map((u) => ['S', u, u + 3, 4.6, 5.8, 0.06, BIG, OFFICE, 2, 1]),
  ],
  boxes: [['N', -0.05, L1, 3.25, 4.35, 0, 0.3, 0x4f473d], ['S', -0.1, L2, 3.25, 4.35, 0, 0.3, 0x4f473d], ...[0, 3.45, 7.45, 10.45].map((u) => ['N', u, u + 0.52, -0.4, 6.1, 0, 0.2, 0xa08f7d]), ...[0, 3.7, 7.5, 11.3].map((u) => ['S', u, u + 0.52, -0.4, 6.1, 0, 0.2, 0xa08f7d]), ['N', 0, L1, 5.95, G1, 0, 0.3, 0xa08f7d], ['S', 0, L2, 5.95, G1, 0, 0.3, 0xa08f7d]],
  cloths: [['N', 0.3, 10.8, 3.25, 1.1, 0.7, 0xc98350, 0.25], ['S', 0.4, 11.4, 3.25, 0.9, 0.5, 0xb5a288, 0.25]],
  boards: [['N', 0.4, 10.8, 3.35, 4.25, 0.33, 'sweet', 0.5], ['S', 0.5, 11.4, 3.35, 4.25, 0.33, 'sweet', 0.5], ['S', 0.3, 2.3, 2.5, 3.5, 1.3, 'oval', 0.9]], pictures: { sweet: [690, 60, sweet(true)], oval: [200, 100, oval] },
  street: [['clear', 'N', 3, 4, 3.5, 'tree'], ['clear', 'N', 7.3, 9.2, 1.5, 'tree'], ['clear', 'S', 5, 4, 3.5, 'tree'], ['mulberry', 'N', 5.4, 3, 0.75], ['orange', 'S', 5.6, 2.6, 0.95]],
  glows: [['N', 5.6, 1.4, 5, 2.7, 2.5, 1.8], ['S', 2.4, 1.4, 4, 2.7, 2.5, 1.7]],
};

// ---- MIRROR behind its black awnings, under the municipal nursery
const nursery = (g, w, h) => { ground(g, w, h, '#e6e6e4'), says(g, 'ΔΗΜΟΣ ΝΕΑΠΟΛΗΣ - ΣΥΚΕΩΝ', w * 0.5, h * 0.33, w * 0.86, 'plain', h * 0.34, '#5a6a8a'), says(g, "Α' ΒΡΕΦΙΚΟΣ ΣΤΑΘΜΟΣ ΣΤΡ. ΣΑΡΑΦΗ", w * 0.5, h * 0.73, w * 0.86, 'plain', h * 0.26, '#7a7f8a'); };
const G2 = 4.6, mirror = {
  name: 'neapoli-venizelou mirror', at: AT, seed: 3127, levels: 6, gf: G2, fh: 3, back: 0, first: 1, paint: 0xd9c98f, worn: 0.15, slab: [0.55, 0xd2c08a], flats: { rail: 'bars', iron: 0x4a78ab, cloth: 0xb9b7ae, stripes: false },
  ring: [[41.3, 5.8, 0], [34.6, 6.4, 0], [30.3, 10, 0], [18.3, -4.5, 1], [18.5, -5.4, 1], [40.3, -7.2, 0]], frames: { P: { wall: 2 }, N: { wall: 4 } }, storeys: { 2: [[3.7, 'blind'], [18.82, 'blind']], 4: [[15, 'flats'], [21.87, 'flats', { cloth: false }]] },
  plain: [['N', 0, null, -0.8, G2, 0, 0x34302d], ['P', 0, 3.8, -0.8, G2, 0, 0x34302d]],
  panes: [['N', 9.5, 14.8, 0.6, 2.8, 0.06, BIG, CAFE, 3], ['N', 15.4, 21.2, 0.6, 2.8, 0.06, BIG, CAFE, 3], ['P', 0.4, 3.4, 0.6, 2.8, 0.06, BIG, CAFE, 2], ['N', 2, 6.4, 0.1, 2.7, 0.06, BIG, SMALL, 3], ...up(5, (k) => [['P', 1, 2.8, G2 + 3 * k + 0.9, G2 + 3 * k + 2.3, 0.05, BIG, 0, 2, k + 1]])],
  boxes: [['N', 8.8, 21.9, -0.4, 0.55, 0, 2.6, 0x8a7a6c], ['P', 0, 3.8, -0.4, 0.55, 0, 1.6, 0x8a7a6c], ['N', 0, 21.88, 4.1, G2, 0, 0.25, 0xc9b98a], ['P', 0, 3.8, G2 - 0.25, G2, 0, 0.9, 0xd2c08a], ['N', 8.4, 8.7, -0.4, 4.2, 0, 0.3, 0xb07a4a]],
  rails: [['N', 8.8, 21.9, 0.55, 0.9, 2.55, 'bars', 0xb9bcbe], ['P', 0, 3.8, 0.55, 0.9, 1.55, 'bars', 0xb9bcbe], ['P', 0.1, 3.7, G2, 0.9, 0.85, 'bars', 0x4a78ab]],
  cloths: [['N', 9, 15.3, 4.4, 2.4, 1.6, 0x3a383d, 0.28], ['N', 15.5, 21.7, 4.4, 2.4, 1.6, 0x3a383d, 0.28], ['P', 0.1, 3.7, 4.4, 1.6, 1.5, 0x3a383d, 0.1]],
  boards: [['N', 12.6, 21.4, G2 + 0.1, G2 + 1, 1.75, 'nursery', 0.2], ['N', 16.2, 19.4, 4.15, 4.65, 1.5, 'mirror', 1]], pictures: { nursery: [600, 62, nursery], mirror: [230, 36, (g, w, h) => { ground(g, w, h, '#3a383d'), says(g, 'MIRROR', w / 2, h * 0.54, w * 0.9, 'didot', h * 0.8, '#ea4a3c'); }] },
  street: [['clear', 'N', 18, 4, 3, 'tree']], glows: [['N', 18, 1.6, 5, 2.7, 2.2, 1.4], ['N', 12, 1.6, 5, 2.7, 2.2, 1.4]],
};

// ---- ΜΥΛΟΣ, the bakery in the white house (the small line under the name cannot be read in any photo: strokes)
const PALE = 0xd6d4cf, G3 = 4.5, F3 = 3.1;
const mylos = (g, w, h) => { ground(g, w, h, '#dcdcda'); says(g, 'ΜΥΛ', w * 0.36, h * 0.4, w * 0.3, 'round', h * 0.44, '#4a4a48', 400), says(g, 'Σ', w * 0.68, h * 0.4, w * 0.12, 'round', h * 0.44, '#4a4a48', 400), (g.fillStyle = '#8d9a5a'); for (let k = 0; k < 6; k++) g.beginPath(), g.ellipse(w * 0.585 + Math.cos(k * 1.047) * h * 0.13, h * 0.4 + Math.sin(k * 1.047) * h * 0.13, h * 0.1, h * 0.05, k * 1.047, 0, 7), g.fill(); (g.strokeStyle = '#8d9a5a'), (g.lineWidth = 2), g.beginPath(), g.arc(w * 0.5, h * 0.1, w * 0.36, 1.1, 2.04), g.stroke(), (g.fillStyle = '#6a6a66'); for (const [x, l] of [[0.29, 0.11], [0.44, 0.13], [0.61, 0.1]]) g.fillRect(w * x, h * 0.76, w * l, h * 0.045); };
const bakery = {
  name: 'neapoli-venizelou mylos', at: AT, seed: 32132, levels: 3, gf: G3, fh: F3, back: 0, first: 1, paint: 0xd9d6cf, worn: 0.05, slab: [0.55, 0xb9b8b4], flats: { rail: 'bars', iron: 0xc6cacb, cloth: 0xc8c8a4, stripes: false },
  ring: [[42.1, -14, 1], [25.5, -12.4, 1], [24.7, -17.6, 1], [38.2, -27.5, 0], [41.5, -22.7, 0], [38.8, -19.7, 0]], frames: { S: { wall: 0 }, W: { wall: 1 }, N: { wall: 2 } }, storeys: { 0: [[8, 'blind'], [16.68, 'flats']], 1: [[5.26, 'flats']], 2: [[5.6, 'flats', { cloth: 0xb5a48c }], [16.74, 'flats']] },
  plain: [['S', 0, null, -0.8, G3, 0, PALE], ['W', 0, null, -0.8, G3, 0, 0xe6e6e4], ['N', 0, 9.6, -0.8, G3, 0, PALE], ['N', 9.6, null, -0.8, G3, 0, 0xe6e6e4]],
  panes: [['N', 11.4, 14.2, 0.9, 2.6, 0.06, BIG, BAKERY, 2], ['N', 14.4, 15.8, 0.1, 2.6, 0.06, BIG, BAKERY, 1], ['W', 1.4, 4.2, 0.1, 2.6, 0.06, BIG, BAKERY, 3], ['N', 6.2, 8.4, 0.5, 2.8, 0.06, BIG, SMALL, 1], ['S', 11, 15, 0.8, 2.6, 0.06, BIG, BAKERY, 3]],
  boxes: [['N', 11.2, 14.3, 0, 0.85, 0.1, 0.18, 0xa8502f], ['N', 0, 16.9, G3 + 2 * F3 - 0.05, G3 + 2 * F3 + 0.4, 0, 1.1, 0xb9b8b4], ['W', -0.2, 5.4, G3 + 2 * F3 - 0.05, G3 + 2 * F3 + 0.4, 0, 1.1, 0xb9b8b4], ['N', 3, 5.4, 0, 3, 0, 0.08, 0x9a9a96]],
  rails: [['N', 0, 17.6, G3 + 2 * F3 + 0.4, 0.8, 1.05, 'bars', 0xd6dadb], ['W', -0.2, 5.9, G3 + 2 * F3 + 0.4, 0.8, 1.05, 'bars', 0xd6dadb]],
  cloths: [['N', 10.4, 16.5, 2.95, 1.3, 0.5, 0xb5b0a4, 0.12], ['W', 0.2, 5, 2.95, 1.3, 0.5, 0xb5b0a4, 0.06]],
  boards: [['N', 10.8, 16, 3.0, 3.85, 0.08, 'mylos', 0.5], ['W', 0.5, 4.8, 3.0, 3.75, 0.08, 'mylos', 0.5], ['N', 3.1, 5.3, 0.1, 2.9, 0.1, 'spray'], ['N', 0.4, 2.4, 0.1, 2.9, 0.06, 'swirl']],
  pictures: {
    mylos: [430, 76, mylos], spray: [180, 220, (g, w, h) => { ground(g, w, h, '#8f908c'), (g.strokeStyle = '#3aa8b0'), (g.lineWidth = 16), (g.lineJoin = 'round'); for (let r = 0; r < 4; r++) { g.beginPath(); for (let k = 0; k <= 8; k++) g[k ? 'lineTo' : 'moveTo'](24 + k * 17, 34 + r * 48 + ((k * (r + 2)) % 3) * 12); g.stroke(); } }],
    swirl: [160, 220, (g, w, h) => { ground(g, w, h, '#b9b6b0'); ['#c9463c', '#e0a52f', '#3f8f6a', '#3a6fa8', '#8a4a9a'].forEach((c, i) => { (g.strokeStyle = c), (g.lineWidth = 9), g.beginPath(); for (let k = 0; k <= 14; k++) { const a = i * 1.257 + k * 0.2, r = 6 + k * 4; g[k ? 'lineTo' : 'moveTo'](w / 2 + r * Math.cos(a), h * 0.45 + r * Math.sin(a)); } g.stroke(); }); }],
  },
  street: [['clear', 'N', 10, 3, 3, 'tree'], ['orange', 'N', 8.8, 2.6, 0.9], ['orange', 'N', 2, 2.6, 0.9]], glows: [['N', 13.6, 1.4, 4, 2.6, 2.5, 1.8], ['W', 2.7, 1.3, 3, 2.6, 2.5, 1.6]],
};

// ---- the pale green corner with AUTO CORNER
const MINT = 0xb9cdc3, G4 = 4.3, F4 = 3.05, y4 = (k) => G4 + F4 * k;
const auto = (g, w, h) => {
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#c4502f'), f.addColorStop(1, '#b23a2a'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  says(g, 'ΑΞΕΣΟΥΑΡ ΑΥΤΟΚΙΝΗΤΩΝ', w * 0.66, h * 0.2, w * 0.6, 'plain', h * 0.22, '#e8c79a'), says(g, 'AUTO CORNER', w * 0.52, h * 0.6, w * 0.9, 'black', h * 0.42, '#eab98c'), (g.strokeStyle = '#eab98c'), (g.lineWidth = 4), g.beginPath(), g.moveTo(w * 0.05, h * 0.42), g.quadraticCurveTo(w * 0.17, h * 0.02, w * 0.31, h * 0.36), g.stroke(), says(g, 'CAR ACCESSORIES', w * 0.55, h * 0.91, w * 0.5, 'plain', h * 0.12, '#3a1c18');
};
const parts = (g, w, h) => { ground(g, w, h, '#22252a'); for (let r = 0; r < 6; r++) for (let k = 0; k < 4; k++) (g.fillStyle = ['#b5392f', '#d9d6cf', '#3a5f8f', '#c9a23a', '#7a7f86'][(r * 3 + k) % 5]), g.fillRect(8 + (k * (w - 16)) / 4, 10 + (r * (h - 20)) / 6, w / 4 - 9, h / 6 - 12); };
const mint = {
  name: 'neapoli-venizelou auto', at: AT, seed: 22482, levels: 4, gf: G4, fh: F4, back: 0, first: 9, paint: MINT, worn: 0.15,
  // the corner is cut, which the map does not have
  ring: [[19.4, -50.2, 0], [21.3, -47.1, 0], [23.9, -48.8, 0], [29.1, -40.8, 1], [21.3, -36.2, 1], [16, -38.3, 1], [13.6, -46.7, 0]], frames: { E: { wall: 3 }, C: { wall: 4 }, W: { wall: 5 } }, storeys: { 3: [[9.06, 'blind']], 4: [[5.7, 'blind']], 5: [[8.74, 'blind']] },
  plain: [['E', 0, null, -0.8, G4, 0, 0xa9a9a6], ['C', 0, null, -0.8, G4, 0, 0xa9a9a6], ['W', 0, null, -0.8, G4, 0, MINT]],
  panes: [['E', 0.6, 2.6, 0.1, 2.7, 0.05, BIG, SMALL, 1], ['E', 4.6, 8.2, 0.2, 2.8, 0.05, BIG, SMALL, 2], ['C', 3, 4.1, 0.1, 2.7, 0.05, BIG, SMALL, 1], ['W', 6.6, 8.2, 0.1, 2.7, 0.05, BIG, SMALL, 1], ...up(3, (k) => [['C', 2, 3.6, y4(k) + 0.8, y4(k) + 2.2, 0.05, BIG, 0, 2, k + 1], ['E', 1.4, 3, y4(k) + 0.1, y4(k) + 2.2, 0.05, BIG, 0, 1, k + 1], ['E', 5.4, 7, y4(k) + 0.8, y4(k) + 2.2, 0.05, BIG, 0, 1, k + 1], ['W', 3, 3.8, y4(k) + 1.2, y4(k) + 1.9, 0.05, BIG, 0, 1, k + 1]])],
  boxes: [
    ...up(3, (k) => [['C', -1.1, 6.1, y4(k + 1) - 0.18, y4(k + 1) + 0.25, 0, 1.2, 0xc6d8cf], ['E', -0.2, 8.6, y4(k + 1) - 0.18, y4(k + 1) + 0.25, 0, 1.2, 0xc6d8cf]]),
    ['C', -0.2, 5.9, 2.95, 4.75, 0, 0.35, 0xb23a2a], ['W', 5.8, 8.9, 2.95, 4.75, 0, 0.35, 0xb23a2a], ['E', -0.2, 9, 2.95, 4.2, 0, 0.35, 0xb5442f], ['C', 0, 0.3, 0, 3, 0, 0.1, 0xc4c4c0], ['C', 4.4, 5.7, 0, 3, 0, 0.1, 0xb9b9b6], ['C', 1.3, 2, 0, 3, 0, 0.1, 0xb9b9b6],
    // the pole with the cross of the chemist
    ['E', 9.6, 9.72, -0.2, 4.4, 2.6, 2.72, 0x9a9d9e],
  ],
  rails: up(3, (k) => [['C', -1.1, 6.1, y4(k + 1) + 0.25, 0.75, 1.15, 'bars', 0xb9c9c4], ['E', -0.2, 8.6, y4(k + 1) + 0.25, 0.75, 1.15, 'bars', 0xb9c9c4]]),
  cloths: [['C', 0, 5.7, 2.95, 0.7, 0.45, 0xc9592e, 0.3], ['E', 0.2, 8.8, 2.95, 1, 0.5, 0xc9592e, 0.3], ['W', 6, 8.7, 2.95, 0.7, 0.45, 0xc9592e, 0.3]],
  boards: [['C', -0.1, 5.8, 3, 4.72, 0.38, 'auto', 0.6], ['W', 5.9, 8.8, 3, 4.72, 0.38, 'short', 0.6], ['C', 2, 2.95, 0.1, 2.6, 0.08, 'parts', 0.4], ['C', 3.15, 3.95, 0.9, 1.7, 0.1, 'moly', 0.5], ['W', 6.7, 8.1, 0.2, 2.6, 0.09, 'parts', 0.4], ['C', 6.35, 7.25, 3.6, 4.5, 2, 'cross', 1.2]],
  pictures: { auto: [560, 163, auto], short: [270, 160, (g, w, h) => { ground(g, w, h, '#b9422c'), says(g, 'AUTO', w * 0.5, h * 0.36, w * 0.8, 'black', h * 0.34, '#eab98c'), says(g, 'CORNER', w * 0.5, h * 0.72, w * 0.86, 'black', h * 0.34, '#eab98c'); }], parts: [110, 250, parts], moly: [90, 90, (g, w, h) => { ground(g, w, h, '#c8323c'), (g.fillStyle = '#e9ecf2'), g.fillRect(5, 5, w - 10, h - 10), says(g, 'LIQUI', w / 2, h * 0.34, 74, 'black', 26, '#234a9a'), says(g, 'MOLY', w / 2, h * 0.68, 74, 'black', 26, '#c8323c'); }], cross: [80, 80, (g, w, h) => { ground(g, w, h, '#e4eae6'), (g.fillStyle = '#2fb35a'), g.fillRect(w * 0.36, h * 0.12, w * 0.28, h * 0.76), g.fillRect(w * 0.12, h * 0.36, w * 0.76, h * 0.28); }] },
  street: [['clear', 'C', 3, 4, 4, 'tree'], ['clear', 'E', 5, 3, 3, 'tree'], ['mulberry', 'W', 5, 3.2, 0.7], ['mulberry', 'E', 8.4, 3, 0.8]], glows: [['C', 3, 1.4, 4, 2.6, 2, 1.4]],
};

// ---- the flats with round balconies over the pink shop, by the park
const SAND = 0xcfc3a4, G5 = 4.4, F5 = 3.05, y5 = (k) => G5 + F5 * k, L5 = 14.23;
const love = {
  name: 'neapoli-venizelou love', at: AT, seed: 11089, levels: 4, gf: G5, fh: F5, back: 0, first: 9, paint: 0xc2ab84, worn: 0.35,
  ring: [[-33.3, 14.5, 0], [-28.1, 7.7, 0], [-32.6, 4.4, 0], [-29.5, 0.4, 1], [-18.9, 6.8, 1], [-26.7, 18.7, 0]], frames: { N: { wall: 3 }, E: { wall: 4 } }, storeys: { 3: [[12.38, 'blind']], 4: [[L5, 'blind']] },
  plain: [['N', 0, null, -0.8, G5, 0, 0xcfcac0], ['E', 0, null, -0.8, G5, 0, 0xcfcac0]],
  panes: [
    ['E', 9.8, 13.7, 0.2, 2.9, 0.06, BIG, CAFE, 2], ['N', 0.5, 3.4, 0.2, 2.9, 0.06, BIG, CAFE, 2], ['N', 4, 5.6, 0.2, 2.9, 0.06, BIG, CAFE, 1], ['N', 0.6, 5.6, 3.1, 4, 0.06, BIG, SMALL, 3], ['E', 3.2, 6, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['N', 7.4, 11, 0.4, 2.8, 0.06, BIG, SMALL, 2],
    ...up(3, (k) => [['E', 10, 11.6, y5(k) + 0.1, y5(k) + 2.2, 0.05, BIG, 0, 2, k + 1], ['N', 1.6, 3.2, y5(k) + 0.1, y5(k) + 2.2, 0.05, BIG, 0, 2, k + 1], ['E', 2, 3.6, y5(k) + 0.1, y5(k) + 2.2, 0.05, BIG, 0, 1, k + 1], ['N', 7.6, 9.6, y5(k) + 0.8, y5(k) + 2.2, 0.05, BIG, 0, 2, k + 1]]),
  ],
  boxes: [
    ...up(4, (k) => { const v = y5(k), s = k < 3 ? 0.35 : 0.3; return [['E', 7.6, L5 - 0.7, v - 0.25, v + s, 0, 1.3, SAND], ['N', 0.7, 5.2, v - 0.25, v + s, 0, 1.3, SAND]]; }), ...up(3, (k) => [['E', 0.6, 5.4, y5(k) - 0.2, y5(k) + 0.35, 0, 1.1, SAND], ['N', 7.2, 11.4, y5(k) - 0.2, y5(k) + 0.35, 0, 1, SAND], ['E', 5.8, 7, y5(k), y5(k + 1), 0, 0.3, 0xcbbfa4]]),
    ['E', L5 - 0.5, L5, 0, G5 - 0.2, -0.2, 0.12, 0xe4e2dc], ['E', 9.4, L5, 2.95, 3.15, 0, 0.7, 0xd6a9ae], ['E', 6.4, 9.3, 0, G5, 0, 0.08, 0xd9d6ce],
  ],
  rounds: [...up(4, (k) => [['E', L5 - 0.7, -0.7, 2, y5(k) - 0.25, y5(k) + (k < 3 ? 0.35 : 0.3), SAND, -2, 95]]), ...up(3, (k) => [['E', L5 - 0.7, -0.7, 1.97, y5(k) + 0.93, y5(k) + 1, 0x7d8a72, -2, 95], ['E', L5 - 0.7, -0.7, 1.97, y5(k) + 0.6, y5(k) + 0.64, 0x7d8a72, -2, 95]])],
  rails: up(3, (k) => [['E', 7.6, L5 - 0.7, y5(k) + 0.35, 0.65, 1.27, 'ornate', 0x7d8a72], ['N', 0.7, 5.2, y5(k) + 0.35, 0.65, 1.27, 'ornate', 0x7d8a72], ['E', 0.6, 5.4, y5(k) + 0.35, 0.65, 1.07, 'bars', 0x7d8a72], ['N', 7.2, 11.4, y5(k) + 0.35, 0.65, 0.97, 'bars', 0x7d8a72]]),
  cloths: [['N', 0.4, 5.4, 4.1, 1.2, 0.45, 0xb23a32, 0.08]],
  boards: [...up(3, (k) => [['E', 7.7, 9.4, y5(k) - 0.2, y5(k) + 0.32, 1.32, 'holes'], ['N', 3.6, 5.1, y5(k) - 0.2, y5(k) + 0.32, 1.32, 'holes']]), ['E', 9.7, 13.6, 3.2, 4.15, 0.1, 'sign', 0.4], ['E', 10.1, 13.4, 0.9, 2.6, 0.09, 'love', 0.6], ['N', 0.9, 3.2, 0.9, 2.6, 0.09, 'love', 0.6], ['E', 3, 6.2, 2.8, 3.5, 0.1, 'plum', 0.3],
    // the kiosk of iq stores on the edge of the park
    ['N', 7.4, 11.4, 2.5, 3.7, 7.5, 'iq', 0.3, 1.2], ['E', L5 + 4.2, L5 + 7.5, 2.5, 3.7, -7.32, 'iq', 0.3, 0.6]],
  pictures: {
    holes: [150, 46, (g, w, h) => { ground(g, w, h, '#cfc3a4'), (g.fillStyle = '#a04a38'); for (let k = 0; k < 6; k++) for (let r = 0; r < 2; r++) g.fillRect(8 + k * 23, 5 + r * 19, 18, 15); }], sign: [360, 88, (g, w, h) => { ground(g, w, h, '#e2d6d2'), says(g, 'love', w * 0.2, h * 0.55, w * 0.3, 'didot', h * 0.6, '#c47a5a', 400), (g.fillStyle = '#d9a9a0'); for (let k = 0; k < 7; k++) g.fillRect(w * 0.42 + k * 26, h * 0.3, 18, h * 0.16); }],
    love: [220, 114, (g, w, h) => { ground(g, w, h, '#4a2c30'), (g.fillStyle = '#8f5a5c'), g.fillRect(0, h * 0.7, w, h * 0.3), says(g, 'love', w / 2, h * 0.46, w * 0.8, 'didot', h * 0.8, '#f29ac0', 400); }], plum: [220, 48, (g, w, h) => { ground(g, w, h, '#a04a44'), (g.fillStyle = '#e4cfc4'); for (let k = 0; k < 6; k++) g.fillRect(20 + k * 30, h * 0.34, 22, h * 0.32); }],
    iq: [400, 120, (g, w, h) => { ground(g, w, h, '#dedad6'), (g.fillStyle = '#d2595a'); for (let k = 0; k < 40; k++) g.beginPath(), g.arc((k * 67) % w, (k * 41) % h, 5 + (k % 4) * 2, 0, 7), g.fill(); (g.fillStyle = '#dedad6'), g.fillRect(w * 0.18, h * 0.3, w * 0.64, h * 0.46), says(g, 'iq stores', w / 2, h * 0.53, w * 0.56, 'fat', h * 0.42, '#c8323c'); }],
  },
  street: [['clear', 'N', 9, 6, 4, 'tree'], ['clear', 'N', 9, 6, 4, 'stuff'], ['clear', 'E', 11, 3, 3, 'tree']], glows: [['E', 11.7, 1.4, 4, 2.6, 2.5, 1.8], ['N', 3, 1.4, 4, 2.6, 2.4, 1.7]],
};
love.boxes.push(['N', 7.8, 11, -0.2, 2.5, 4.6, 7, 0x6d6c6b], ['N', 7.4, 11.4, 2.42, 2.6, 4.2, 7.45, 0xd2cfc8], ['N', 7.4, 11.4, 2.6, 3.72, 5.4, 6.25, 0xdedad6]);
export const PORTRAITS = { '19_19': { 6884: coffee, 12803: pastry, 3127: mirror, 32132: bakery, 22482: mint, 11089: love } };
