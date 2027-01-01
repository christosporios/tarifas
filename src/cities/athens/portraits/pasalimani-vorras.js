// Ακτή Μουτσοπούλου in Πασαλιμάνι, five blocks of flats on the north shore, from Γρηγορίου Λαμπράκη to the west: the one with the dark strip and the blade VENETSANOS, the dark one with the long balconies, the cream one behind its awnings, the corner over KFC and, after the school, the corner with lavender slabs.
// Drawn by eye from Mapillary pictures of October 2018, taken in the street: 151086850251243, 470290247366943, 313592053470903, 770157717196095, 377783666967421, 314948726871027, 818332769089802, 302909034658095, 313743860219857, 807257000190168, 803695193886083, 474038233928994, 1438967616436413 and 799767220933689.
// Nothing was straightened: widths are scaled so that each front fills the map's wall, storeys were counted on the pictures. Trees, tents and cars hide much of the ground floors; the backs are in no photograph.
import { BIG, OFFICE, SMALL, entrance, ground, says } from './draw.js';

const AT = [-7700, 4060], many = (n, f) => Array.from({ length: n }, (_, k) => f(k));
const box = (g, col, x, y, w, h) => ((g.fillStyle = col), g.fillRect(x, y, w, h));
/** Letters on a plain board. */
const board = (col, text, ink, face = 'plain', high = 0.6) => (g, w, h) => { ground(g, w, h, col); says(g, text, w / 2, h / 2, w * 0.9, face, h * high, ink, 800); };
/** The white or coloured edge of a balcony on each storey of flats. */
const edges = (f, l, G, F, n, col, high = 0.34) => many(n, (k) => [f, 0, l, G + k * F - high, G + k * F - 0.02, 0, 1.36, col]);

// --- white slabs and small balconies to the west, a strip of dark glass from bottom to top beside them ---
const G1 = 4.6, F1 = 3.1, L1 = 14.53, W1 = 21.73, TOP1 = G1 + 6 * F1, PALE = 0xd9d8cf;
const venetsanos = {
  name: 'pasalimani-vorras venetsanos', at: AT, seed: 21474, levels: 7, gf: G1, fh: F1, back: 0, first: 99, paint: PALE, worn: 0.25,
  ring: [[76.4, -19.4, 1], [63.5, -36.9, 2], [73.9, -44.5, 0], [90.2, -24.8, 2], [90.4, -23.4, 1]], frames: { S: { wall: 4 }, W: { wall: 0 } }, storeys: { 4: [[L1, 'blind']], 0: [[W1, 'blind']] },
  plain: [['S', 0, null, -0.8, G1, 0, 0x8d8b84], ['W', 0, null, -0.8, TOP1, 0.02, 0xbdb294]],
  panes: [['S', 0.6, 5.4, 0.1, 3, 0.04, BIG, SMALL, 1], ['S', 6, 10.4, 0.1, 3, 0.04, BIG, OFFICE, 2], ...entrance('S', 11.2, 12.8, 3, { wood: 0x5b5c5c, jamb: 0xb9b8b0, glass: 0.2 }).panes],
  boxes: [
    ...entrance('S', 11.2, 12.8, 3, { wood: 0x5b5c5c, jamb: 0xb9b8b0, glass: 0.2 }).boxes, ['S', 0, L1, 3.6, 4.4, 0, 1.6, 0x77787a],
    ...many(6, (k) => ['S', 0.3, 3.6, G1 + k * F1 - 0.15, G1 + k * F1, 0, 1.2, PALE]), ...many(6, (k) => ['S', 0.3, 3.6, G1 + k * F1, G1 + k * F1 + 0.95, 1.1, 1.2, 0xcbbf9d]), ...many(6, (k) => ['S', 11.6, L1, G1 + k * F1 - 0.15, G1 + k * F1 + 0.95, 0, 1.1, PALE]),
    ['S', 6.2, 6.5, G1, TOP1, 0, 0.35, PALE], ['S', 11, 11.3, G1, TOP1, 0, 0.35, PALE], ...many(6, (k) => ['S', 6.5, 11, G1 + k * F1 - 0.1, G1 + k * F1 + 0.12, 0, 0.2, 0xb9b8b0]), ['S', -0.1, L1 + 0.1, TOP1, TOP1 + 0.3, 0, 1.5, PALE],
    // the scars of the house that stood against its side, and the blade at the far corner
    ['W', 2, W1, 7.6, 8.1, 0, 0.12, 0x5d5140], ['W', 0.3, 1.2, 1, 8, 0, 0.16, 0x84755a], ['S', L1 - 0.2, L1 + 0.05, 5.4, 13.2, 1.1, 2, 0x26282b],
  ],
  rails: [['S', 0, L1, TOP1 + 0.3, 1, 1.45, 'bars', 0x55585a]],
  boards: [...many(6, (k) => ['S', 6.55, 10.95, G1 + k * F1 + 0.14, G1 + (k + 1) * F1 - 0.12, 0.06, 'dark']), ...many(6, (k) => ['S', 0.6, 3.3, G1 + k * F1 + 0.05, G1 + k * F1 + 2.35, 0.05, 'door']), ...many(6, (k) => ['S', 4.3, 5.6, G1 + k * F1 + 0.8, G1 + k * F1 + 2.3, 0.05, 'door']), ['S', L1 - 0.17, L1 + 0.02, 5.6, 13, 2.02, 'blade', 0.1]],
  pictures: {
    dark: [150, 100, (g, w, h) => { ground(g, w, h, '#1f1c1c'); for (let k = 0; k < 5; k++) box(g, k % 2 ? '#2f2a2a' : '#3a3636', 3 + (k * w) / 5, 3, w / 5 - 5, h - 6); }],
    door: [110, 90, (g, w, h) => { ground(g, w, h, '#d6d5cc'); for (let k = 0; k < 2; k++) box(g, k ? '#5d6a70' : '#495458', 5 + (k * (w - 6)) / 2, 5, (w - 6) / 2 - 5, h - 8); }],
    blade: [10, 300, (g, w, h) => ground(g, w, h, '#e9eaea')],
  },
};

// --- eight storeys behind one long balcony each: white edges, dark walls, smoked glass ---
const G2 = 5.2, F2 = 3.05, L2 = 14.87;
const dark = {
  name: 'pasalimani-vorras dark', at: AT, seed: 21551, levels: 8, gf: G2, fh: F2, back: 0, first: 1, paint: 0x5a4a42, worn: 0.15, flats: { rail: 'glass', iron: 0x6d7074, cloth: false },
  ring: [[48.8, -11.4, 0], [47.2, -17.2, 0], [38.4, -25.6, 2], [49.2, -34.4, 2], [63.1, -15.6, 1]], frames: { S: { wall: 4 } }, storeys: { 4: [[1, 'blind'], [L2, 'flats']] },
  plain: [['S', 0, null, -0.8, G2, 0, 0x4a4541]],
  panes: [['S', 0.5, 4.4, 0.1, 3.2, 0.04, BIG, SMALL, 1], ['S', 5, 9, 0.1, 3.2, 0.04, BIG, SMALL, 2], ...entrance('S', 12.2, 14, 3, { wood: 0x3d3835, jamb: 0x7a746b, glass: 0.2 }).panes],
  boxes: [...entrance('S', 12.2, 14, 3, { wood: 0x3d3835, jamb: 0x7a746b, glass: 0.2 }).boxes, ...edges('S', L2, G2, F2, 7, 0xd9d3c3, 0.5), ['S', 0, 0.6, G2, G2 + 7 * F2, 0, 0.3, 0xd9d3c3], ['S', 0, L2, G2 + 7 * F2 - 0.4, G2 + 7 * F2 + 0.2, 0, 1.36, 0xd9d3c3]],
  cloths: [['S', 0.3, 11.6, 3.4, 2, 0.9, 0x5f9a86]], pictures: {},
};

// --- cream, with awnings the colour of sand over every balcony ---
const G3 = 4.8, F3 = 3, L3 = 23.45, CREAM = 0xd9d0a8;
const sand = {
  name: 'pasalimani-vorras sand', at: AT, seed: 21455, levels: 7, gf: G3, fh: F3, back: 0, first: 1, paint: CREAM, worn: 0.25, flats: { rail: 'bars', iron: 0x2f3031, cloth: 0xc9c0a2 },
  ring: [[26, -17.2, 2], [25.5, -19.2, 2], [27.4, -19.7, 2], [26.9, -21.5, 2], [35.7, -24.1, 2], [36.2, -22.3, 2], [40.5, -23.5, 0], [47.2, -17.2, 0], [48.8, -11.4, 1], [26.3, -4.9, 0], [23, -16.3, 2]], frames: { S: { wall: 8 } }, storeys: { 8: [[2.2, 'blind'], [L3, 'flats']] },
  plain: [['S', 0, null, -0.8, G3, 0, 0xbdb48f]],
  panes: [['S', 0.4, 5, 0.1, 3, 0.04, BIG, SMALL, 1], ['S', 5.6, 10.6, 0.1, 3, 0.04, BIG, SMALL, 2], ['S', 13.8, 18, 0.1, 3, 0.04, BIG, OFFICE, 3], ['S', 18.6, 22.8, 0.1, 3, 0.04, BIG, SMALL, 4], ...entrance('S', 11.4, 13, 3, { wood: 0x4b4338, jamb: 0xcfc6a2, glass: 0.2 }).panes],
  boxes: [...entrance('S', 11.4, 13, 3, { wood: 0x4b4338, jamb: 0xcfc6a2, glass: 0.2 }).boxes, ...many(6, (k) => ['S', 2.2, L3, G3 + k * F3 - 0.34, G3 + k * F3 - 0.02, 0, 1.36, 0xe0d8b6]), ['S', 0.3, 0.7, G3, G3 + 6 * F3, 0, 0.2, 0xe3dcbc], ...many(6, (k) => ['S', 1.1, 1.6, G3 + k * F3 + 0.9, G3 + k * F3 + 2.2, 0, 0.05, 0x4b4a42]), ['S', 18.4, 23, 3.15, 4.1, 0, 0.3, 0x3a2b25]],
  cloths: [['S', 0.4, 10.6, 3.2, 2.2, 0.8, 0xcfc8b2]],
  boards: [['S', 18.5, 22.9, 3.2, 4.05, 0.33, 'pita', 0.2]], pictures: { pita: [260, 50, board('#3a2b25', 'Η ΚΑΛΗ ΠΙΤΑ', '#efe6d2')] },
};

// --- the corner before the school: pale yellow, white rails all round, red pillars and KFC below ---
const G4 = 6.6, F4 = 3.05, E4 = 14.65, C4 = 15.68, RED = 0x8e1f22;
const kfc = {
  name: 'pasalimani-vorras kfc', at: AT, seed: 21537, levels: 7, gf: G4, fh: F4, back: 0, first: 1, paint: 0xe0dcc6, worn: 0.2, flats: { rail: 'bars', iron: 0xe4e3dd, cloth: 0xcbc6b0 },
  ring: [[15, -14, 2], [23, -16.3, 0], [26.3, -4.9, 1], [12.2, -0.8, 1], [-0.7, -9.6, 1], [9, -24, 0], [17.8, -18, 2]], frames: { S: { wall: 2 }, W: { wall: 3 } }, storeys: { 2: [[E4, 'flats']], 3: [[C4, 'flats']] },
  plain: [['S', 0, null, -0.8, G4, 0, 0xc9c5b2], ['W', 0, null, -0.8, G4, 0, 0xc9c5b2]],
  panes: [['S', 4.4, 11.6, 0, 2.7, 0.04, BIG, SMALL, 1], ['S', 4.4, 11.6, 4.2, 6, 0.04, BIG, SMALL, 1], ['S', 0.4, 2.6, 0, 2.8, 0.04, BIG, OFFICE, 2], ['S', 0.4, 2.8, 3.8, 6, 0.04, BIG, OFFICE, 2], ['W', 9.4, 15.2, 3.8, 6, 0.04, BIG, OFFICE, 2], ['W', 9.4, 15.2, 0, 2.8, 0.04, BIG, OFFICE, 2], ['W', 0.6, 4.6, 0, 2.8, 0.04, BIG, SMALL, 3], ...entrance('W', 5.8, 7.6, 3, { wood: 0x4b4338, jamb: 0xcfcabb, glass: 0.2 }).panes],
  boxes: [
    ...entrance('W', 5.8, 7.6, 3, { wood: 0x4b4338, jamb: 0xcfcabb, glass: 0.2 }).boxes, ['S', 3.1, 4.3, -0.8, 6.1, 0, 0.3, RED], ['S', 11.7, 13.4, -0.8, 6.1, 0, 0.3, RED], ['S', 4.3, 11.7, 2.8, 4.1, 0, 0.45, 0x2b2624], ['S', 0, E4, 6.15, 6.6, 0, 1.36, 0xe9e8e1], ['W', 0, C4, 6.15, 6.6, 0, 1.36, 0xe9e8e1],
    ...edges('S', E4, G4 + F4, F4, 5, 0xe9e8e1, 0.45), ...edges('W', C4, G4 + F4, F4, 5, 0xe9e8e1, 0.45), ['S', 0, E4, G4 + 6 * F4, G4 + 6 * F4 + 0.3, 0, 1.36, 0xe9e8e1], ['W', 0, C4, G4 + 6 * F4, G4 + 6 * F4 + 0.3, 0, 1.36, 0xe9e8e1],
  ],
  boards: [['S', 6, 10, 2.9, 4, 0.48, 'kfc', 0.6]], pictures: { kfc: [200, 56, board('#2b2624', 'KFC', '#f1efe9', 'slab', 0.86)] },
  glows: [['S', 8, 1.6, 5, 3, 2.1, 1.7]],
};

// --- the corner to the west of them: yellow walls between grey frames, lavender slabs, cream rails, awnings round the shop ---
const G5 = 4.9, F5 = 3.05, S5 = 15.34, W5 = 16.51, LAV = 0xa9abb8;
const lavender = {
  name: 'pasalimani-vorras lavender', at: AT, seed: 3778, levels: 7, gf: G5, fh: F5, back: 0, first: 1, paint: 0xd6cd98, worn: 0.3, flats: { rail: 'bars', iron: 0xe0dcc4, cloth: 0xa89a7c },
  ring: [[-70.5, 76.1, 1], [-79.7, 88.4, 1], [-93.7, 79.6, 0], [-86.5, 68.3, 2], [-81.2, 71.6, 2], [-80, 69.8, 0]], frames: { S: { wall: 0 }, W: { wall: 1 } }, storeys: { 0: [[S5, 'flats']], 1: [[W5, 'flats', { cloth: false }]] },
  plain: [['S', 0, null, -0.8, G5, 0, 0x8f8d88], ['W', 0, null, -0.8, G5, 0, 0x8f8d88]],
  panes: [['S', 0.8, 5.6, 0, 3, 0.04, BIG, SMALL, 1], ['S', 6.2, 11, 0, 3, 0.04, BIG, SMALL, 2], ['W', 0.8, 5.4, 0, 3, 0.04, BIG, SMALL, 3], ['W', 10.6, 15.8, 0, 3, 0.04, BIG, SMALL, 1], ...entrance('W', 6.6, 8.4, 3, { wood: 0x4b4338, jamb: 0xb9b8b2, glass: 0.2 }).panes, ['S', 11.6, 14.8, 0, 3, 0.04, BIG, SMALL, 4]],
  boxes: [...entrance('W', 6.6, 8.4, 3, { wood: 0x4b4338, jamb: 0xb9b8b2, glass: 0.2 }).boxes, ...['S', 'W'].flatMap((f) => { const l = f === 'S' ? S5 : W5; return [...edges(f, l, G5, F5, 6, LAV, 0.45), [f, 0, l, G5 + 6 * F5 - 0.1, G5 + 6 * F5 + 0.25, 0, 1.36, LAV], [f, 0, l, 3.7, 3.9, 0, 0.9, 0xb9bac0]]; })],
  cloths: [['S', 0.4, 14.9, 3.6, 2, 1, 0xcfcaba], ['W', 9.8, 16.3, 3.6, 2, 1, 0xcfcaba]], pictures: {},
};

/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '-13_43': { 21474: venetsanos, 21551: dark, 21455: sand, 21537: kfc }, '-14_43': { 3778: lavender } };
