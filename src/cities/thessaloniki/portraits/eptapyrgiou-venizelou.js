// Επταπυργίου and Βενιζέλου in the Άνω Πόλη, at the church and the walls, measured on photos of 12 October 2026, a Monday, and 7 June 2018, a Thursday (mapillary 1629065108616211, 1083232154583097, 1096069823319894, 1086449597724203, 1131910989351199, 970425899440546, 1738532057441160, 1081654901427017, 506607193800545, 298578135264308, 1367266183673216, 465631164515603, 1073432039812174, 961246397752165, 309865423931533, 4455154624511917).
import { BIG, CAFE, MARKET, OFFICE, PHARMACY, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [1596, -1003], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const slats = (g, x, y, w, h, col) => { (g.fillStyle = col), g.fillRect(x, y, w, h), (g.fillStyle = 'rgba(0,0,0,.22)'); for (let v = y + 5; v < y + h - 3; v += 6) g.fillRect(x + 3, v, w - 6, 2); };

// ---- the church
const HONEY = 0xeccb8c, BRICK = 0x69232a, TILE = 0x7d3a30, C = 8.6, EL = 14.48, SL = 23.33;
/** A storey of the nave that stands back, with its edge of tiles. */
const tier = (u0, u1, y0, y1, o0, o1) => [['S', u0, u1, y0, y1, o0, o1, HONEY], ['S', u0 - 0.25, u1 + 0.25, y1 - 0.25, y1, o0 - 0.2, o1 + 0.2, BRICK], ['S', u0 - 0.4, u1 + 0.4, y1, y1 + 0.18, o0 - 0.35, o1 + 0.35, TILE]];
const arched = (g, x, w, y, h, pane) => { (g.fillStyle = '#6e262b'), g.beginPath(), g.moveTo(x, y + h), g.lineTo(x, y + w / 2), g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0), g.lineTo(x + w, y + h), g.fill(), (g.fillStyle = pane), g.beginPath(), g.moveTo(x + w * 0.2, y + h - 5), g.lineTo(x + w * 0.2, y + w / 2), g.arc(x + w / 2, y + w / 2, w * 0.3, Math.PI, 0), g.lineTo(x + w * 0.8, y + h - 5), g.fill(); };
const church = {
  name: 'eptapyrgiou-venizelou church', at: AT, seed: 4934, levels: 3, gf: 4, fh: 2.3, back: 0, first: 9, paint: HONEY, style: 1, worn: 0.08,
  ring: [[6.9, -13.6, 1], [-4, -4.1, 1], [-19.4, -21.6, 1], [-8.5, -31.1, 1]], frames: { E: { wall: 0 }, S: { wall: 1 }, W: { wall: 2 }, N: { wall: 3 } }, storeys: { 0: [[EL, 'blind']], 1: [[SL, 'blind']], 2: [[EL, 'blind']], 3: [[SL, 'blind']] },
  plain: [...['E', 'S', 'W', 'N'].map((f) => [f, 0, null, -1.6, 4, 0, HONEY, 0.08]), ['E', 0, null, -1.6, 1.5, 0.05, 0xd5d6d6, 0.1], ['S', 17.5, null, -1.6, 0.7, 0.05, 0xc9b79a, 0.2]],
  boxes: [
    ...tier(1, 22.2, C, C + 1.75, -13.3, -1.7), ...tier(2.4, 20.6, C + 1.75, C + 3, -11, -4),
    // the turret with the round window, and the chimney
    ['S', 3.3, 6, C + 2.6, C + 4.35, -5.6, -3.2, HONEY], ['S', 3.1, 6.2, C + 4.35, C + 4.55, -5.8, -3, TILE], ['S', 3.7, 5.6, C + 4.55, C + 4.8, -5.3, -3.5, TILE], ['S', 3.3, 3.55, C + 2.6, C + 4.35, -3.2, -3.12, BRICK], ['S', 5.75, 6, C + 2.6, C + 4.35, -3.2, -3.12, BRICK], ['S', 16.4, 17.05, 4, C + 3.3, 0, 0.5, 0xe9c680],
    ...['E', 'S', 'W', 'N'].flatMap((f) => { const l = f === 'S' || f === 'N' ? SL : EL; return [[f, -0.1, 0.55, -1.2, C, 0, 0.12, BRICK], [f, l - 0.55, l + 0.1, -1.2, C, 0, 0.12, BRICK], [f, -0.2, l + 0.2, C - 0.3, C - 0.02, 0, 0.25, BRICK]]; }),
    // the little roof over the side door, on struts
    ['S', 19, 21.9, 3.5, 3.62, 0, 1, TILE], ['S', 19, 21.9, 3.62, 3.76, 0, 0.6, TILE], ['S', 19.05, 19.15, 2.7, 3.5, 0, 0.75, 0x2c2622], ['S', 21.75, 21.85, 2.7, 3.5, 0, 0.75, 0x2c2622], ['S', 17.6, 22.7, -1.4, 0.35, 1.6, 1.8, 0xc2ab88],
    ['W', 4.4, 10.1, 3.7, 3.9, 0, 2.2, TILE], ['W', 4.6, 4.9, -0.6, 3.7, 1.8, 2.1, 0xe5e2da], ['W', 9.6, 9.9, -0.6, 3.7, 1.8, 2.1, 0xe5e2da], ...up(3, (k) => [['W', 4.4, 10.1, -1, 0.45 - 0.2 * k, 0, 1.6 + 0.35 * k, 0xb9b5ab]]),
  ],
  // the apse, a little lower than the nave
  rounds: [['E', 7.2, -0.9, 3.2, -1.6, 1.5, 0xd5d6d6, -78, 78], ['E', 7.2, -0.9, 3.15, 1.5, 6.6, HONEY, -78, 78], ['E', 7.2, -0.9, 3.4, 6.6, 6.85, BRICK, -78, 78], ['E', 7.2, -0.9, 3.55, 6.85, 7.05, TILE, -78, 78], ['E', 7.2, -0.9, 2.6, 7.05, 7.3, TILE, -78, 78]],
  rails: [['S', 17.6, 22.7, 0.35, 1.3, 1.7, 'bars', 0x2a2a2c]],
  boards: [
    ...['S', 'N'].flatMap((f) => [4.4, 7.7, 10.9, 14, 18.4].map((u) => [f, u, u + 1.9, 6.1, 7.5, 0.06, 'pair', 0.1])), ['S', 19.5, 21.4, 0, 3.3, 0.06, 'door'], ['S', 3.75, 5.55, C + 2.8, C + 4.2, -3.14, 'rose'],
    ['E', 1, 3.4, 2, 5.6, 0.07, 'triple', 0.1], ['E', 11.1, 13.5, 2, 5.6, 0.07, 'triple', 0.1], ['E', 6.7, 7.7, 2.2, 5, 2.4, 'single', 0.1], ['W', 5.8, 8.7, 0.45, 3.5, 0.07, 'gate'], ['W', 1.2, 3.1, 5.6, 7, 0.06, 'pair', 0.1], ['W', 11.4, 13.3, 5.6, 7, 0.06, 'pair', 0.1], ['W', 6.3, 8.2, 5.6, 7, 0.06, 'pair', 0.1],
  ],
  pictures: {
    pair: [120, 90, (g, w, h) => { ground(g, w, h, '#e4c487'), arched(g, 4, 58, 4, h - 4, '#2c3338'), arched(g, 58, 58, 4, h - 4, '#2c3338'); }],
    triple: [200, 300, (g, w, h) => { ground(g, w, h, '#6e262b'), (g.fillStyle = 'rgba(40,8,8,.4)'); for (let v = 0; v < h; v += 11) g.fillRect(0, v, w, 2); for (let k = 0; k < 3; k++) { const x = 16 + k * 60; (g.fillStyle = '#24292d'), g.beginPath(), g.moveTo(x, h - 14), g.lineTo(x, 40), g.arc(x + 24, 40, 24, Math.PI, 0), g.lineTo(x + 48, h - 14), g.fill(), (g.strokeStyle = '#6b747a'), (g.lineWidth = 2); for (let q = 0; q < 7; q++) g.beginPath(), g.arc(x + 24, 50 + q * 36, 14, 0, 7), g.moveTo(x + 24, 34 + q * 36), g.lineTo(x + 24, 68 + q * 36), g.stroke(); } }],
    single: [80, 220, (g, w, h) => { ground(g, w, h, '#6e262b'), (g.fillStyle = '#24292d'), g.beginPath(), g.moveTo(16, h - 12), g.lineTo(16, 42), g.arc(40, 42, 24, Math.PI, 0), g.lineTo(64, h - 12), g.fill(); }],
    door: [150, 260, (g, w, h) => { ground(g, w, h, '#e4c487'), arched(g, 6, w - 12, 6, h + 8, '#35464a'), (g.fillStyle = '#26333a'), g.fillRect(w / 2 - 2, 50, 4, h), (g.fillStyle = '#4c6266'), g.fillRect(42, 90, 28, 60), g.fillRect(82, 90, 28, 60); }],
    gate: [220, 230, (g, w, h) => { ground(g, w, h, '#e4c487'), arched(g, 6, w - 12, 6, h + 8, '#4a2d1f'), (g.fillStyle = '#2f1c13'), g.fillRect(w / 2 - 2, 40, 4, h); for (const x of [58, 122]) (g.fillStyle = '#643f2b'), g.fillRect(x, 110, 40, 90); }],
    rose: [110, 86, (g, w, h) => { ground(g, w, h, '#e4c487'), (g.strokeStyle = '#6e262b'), (g.lineWidth = 11), g.beginPath(), g.arc(w / 2, h / 2, 31, 0, 7), g.stroke(), (g.fillStyle = '#c49a62'), g.beginPath(), g.arc(w / 2, h / 2, 26, 0, 7), g.fill(); }],
  },
  street: [['cypress', 'S', 17.4, 0.9, 0.55], ['cypress', 'S', 18.6, 1.1, 0.45]],
};

// ---- the hall of the parish before it, with the round chapel at the corner
const AL = 14.45, G2 = 4.5, hall = {
  name: 'eptapyrgiou-venizelou hall', at: AT, seed: 7246, levels: 1, gf: G2, fh: 0, back: 0, first: 9, paint: HONEY, style: 1, tiles: true, worn: 0.12,
  ring: [[-7.9, -8.5, 1], [-15.4, -1.9, 1], [-25, -12.7, 1], [-17.4, -19.3, 0]], frames: { E: { wall: 0 }, S: { wall: 1 }, W: { wall: 2 } }, storeys: { 0: [[9.99, 'blind']], 1: [[AL, 'blind']], 2: [[10.07, 'blind']] },
  plain: ['E', 'S', 'W'].map((f) => [f, 0, null, -1.6, G2, 0, HONEY, 0.12]),
  panes: [['S', 9.7, 11.6, 1.7, 3.4, 0.05, BIG, OFFICE, 2], ['S', 6.4, 7.8, 1.9, 3.3, 0.05, BIG, OFFICE, 2], ['E', 2, 3.6, 1.7, 3.3, 0.05, BIG, OFFICE, 2], ['E', 6, 7.6, 1.7, 3.3, 0.05, BIG, OFFICE, 2], ['W', 3.4, 5, 1.7, 3.3, 0.05, BIG, OFFICE, 2]],
  boxes: [
    // the deep red edge under the tiles
    ['S', -0.35, AL + 0.35, 3.75, G2, 0, 0.4, BRICK], ['W', -0.2, 10.4, 3.75, G2, 0, 0.4, BRICK], ['E', -0.35, 10.1, 3.75, G2, 0, 0.4, BRICK],
    ...[[9.6, 11.7], [6.3, 7.9]].flatMap(([a, z]) => [['S', a, z, 1.55, 1.7, 0, 0.12, 0xe8e6de], ['S', a - 0.08, a + 0.04, 1.6, 3.5, 0, 0.08, 0xf0efea], ['S', z - 0.04, z + 0.08, 1.6, 3.5, 0, 0.08, 0xf0efea], ['S', (a + z) / 2 - 0.04, (a + z) / 2 + 0.04, 1.7, 3.4, 0.03, 0.09, 0xf0efea]]),
    ['S', 12.5, 12.7, 0.9, 4.9, 0.4, 0.6, 0xbfc4c6], ['S', 12.95, 13.75, 2, 2.6, 0, 0.35, 0xdcdad2],
    ['S', 4.9, 5.2, -1.6, 2.7, 0, 0.2, 0xe3c283],
    // the porch towards the square
    ...[0.2, 3, 6].map((u) => ['W', u, u + 0.35, -1.4, 3.75, 1.4, 1.75, 0xe9e6de]), ['W', 0, 6.4, -1.4, 0.7, 0, 1.75, 0xdcd8ce], ['W', 0, 6.6, 3.6, 3.78, 0, 2, 0xe9e6de],
  ],
  rounds: [['S', 2.3, 0.5, 2, -1.6, 2.75, HONEY], ['S', 2.3, 0.5, 2.2, 2.75, 2.95, BRICK], ['S', 2.3, 0.5, 2.3, 2.95, 3.1, TILE], ['S', 2.3, 0.3, 1.35, 3.1, 3.7, HONEY], ['S', 2.3, 0.3, 1.6, 3.7, 3.9, TILE], ['S', 2.3, 0.3, 1.05, 3.9, 4.1, TILE]],
  rails: [['W', 0.4, 6, 0.7, 0.95, 1.6, 'bars', 0x2c2826]],
  boards: [['S', 1.75, 2.85, 0.3, 2.2, 2.52, 'arch'], ['S', 6.4, 8.4, -0.4, 0.3, 0.05, 'grid'], ['S', 13.2, 14.2, -1, 0.5, 0.05, 'grid'], ['W', 1, 2.6, 0.75, 3.1, 0.05, 'door'], ['W', 3.6, 5.8, -0.9, 0.2, 1.78, 'grid']],
  pictures: {
    arch: [90, 156, (g, w, h) => { ground(g, w, h, '#e4c487'), (g.fillStyle = '#cfd6d8'), g.beginPath(), g.moveTo(4, h), g.lineTo(4, 45), g.arc(45, 45, 41, Math.PI, 0), g.lineTo(86, h), g.fill(), (g.fillStyle = '#33424a'), g.beginPath(), g.moveTo(16, h - 8), g.lineTo(16, 45), g.arc(45, 45, 29, Math.PI, 0), g.lineTo(74, h - 8), g.fill(), (g.fillStyle = '#7d8b92'), g.fillRect(43, 18, 4, h), g.fillRect(16, 80, 58, 4); }],
    grid: [120, 60, (g, w, h) => { ground(g, w, h, '#2d2a28'), (g.fillStyle = '#57524c'); for (let k = 0; k < 10; k++) g.fillRect(3 + k * 12, 0, 3, h); }], door: plate(110, 160, '#e6e4dc', []),
  },
};

// ---- the tower of the walls that stands at the kerb: broken stone, with brick and white mortar left at the top
const T1 = [-6.2, 5.4], T0 = [-13.5, 12.2], T3 = [3.1, 15.2], T2 = [-4.2, 22], STONE = 0x6f5c4c;
const stones = (pale) => [600, 440, (g, w, h) => {
  ground(g, w, h, '#54453b');
  for (let r = 0, y = 0; y < h; r++) { const t = r % 13 === 9 ? 15 : 5 + ((r * 7) % 5); for (let x = -((r * 23) % 40), k = 0; x < w; k++) { const l = 14 + ((r * 31 + k * 47 + r * k * 3) % 46), mortar = y < h * pale && Math.sin(x / 55 + r / 4) + Math.cos(x / 23 - r / 7) > 0.3; (g.fillStyle = mortar ? ['#ab9f90', '#9c8f80', '#b3a898'][(k + r) % 3] : (r * 7 + k * 11) % 19 === 0 ? '#8a5644' : ['#6f5a4a', '#7a6553', '#655246', '#806c5a', '#6a5850', '#74604c', '#5f4e45'][(r * 3 + k * 5) % 7]), g.fillRect(x + 1, y + 0.7 + (k % 2), l - 1.6, t - 1.2 - (k % 2)), (x += l); } y += t; }
}];
const tower = {
  name: 'eptapyrgiou-venizelou tower', at: AT, seed: 22368, levels: 3, gf: 3.6, fh: 2.8, back: 0, first: 9, paint: STONE, style: 0, worn: 0.9,
  ring: [[...T0, 1], [...T1, 1], [...T3, 1], [...T2, 0]], frames: { W: { wall: 0 }, N: { wall: 1 }, E: { wall: 2 } }, storeys: { 0: [[9.98, 'blind']], 1: [[13.5, 'blind']], 2: [[9.98, 'blind']] },
  plain: ['W', 'N', 'E'].map((f) => [f, 0, null, -1.6, 3.6, 0, STONE, 0.9]),
  boxes: [
    ...['W', 'N', 'E'].flatMap((f) => { const l = f === 'N' ? 13.5 : 9.98; return up(9, (k) => [[f, (k * l) / 9, ((k + 1) * l) / 9, 9.9, 10.15 + 0.3 * ((k * 5) % 4), -0.9, 0.02, [0x786453, 0x8a7a69, 0x6a5748][k % 3]]]); }),
    ...['W', 'N', 'E'].flatMap((f) => { const l = f === 'N' ? 13.5 : 9.98; return up(7, (k) => [[f, (k * l) / 7 + 0.1, ((k + 0.8) * l) / 7, -1.4, 0.15 + 0.14 * ((k * 3) % 4), 0, 0.25 + 0.1 * (k % 3), [0x857a6c, 0x74685a, 0x958b7e][k % 3]]]); }),
  ],
  boards: ['W', 'N', 'E'].flatMap((f) => { const l = f === 'N' ? 13.5 : 9.98; return [[f, 0, l / 2, -0.3, 5.1, 0.04, 'low'], [f, l / 2, l, -0.3, 5.1, 0.05, 'low'], [f, 0, l / 2, 5.1, 10.1, 0.05, 'high'], [f, l / 2, l, 5.1, 10.1, 0.04, 'high']]; }),
  pictures: { high: stones(0.6), low: stones(0) },
};

// ---- the market with the open floor of concrete over it
const DUST = 0xbdb3a4, FRAME = 0xcfc8bb, G3 = 3.9, L3 = 12.98;
const market = {
  name: 'eptapyrgiou-venizelou market', at: AT, seed: 6805, levels: 1, gf: G3, fh: 0, back: 0, first: 9, paint: DUST, style: 0,
  ring: [[11.4, 5.8, 1], [21.7, -2.1, 1], [24, 0.7, 0], [21.3, 3.3, 0], [13.2, 8.5, 1]], frames: { N: { wall: 0 }, W: { wall: 4 } }, storeys: { 0: [[L3, 'blind']] },
  plain: [['N', 0, null, -0.8, G3, 0, DUST, 0.1], ['W', 0, null, -0.8, G3, 0, DUST, 0.1]],
  panes: [['N', 7.6, 10, 0, 2.6, 0.06, BIG, MARKET, 2], ['N', 10.3, 12.6, 0, 2.6, 0.06, BIG, CAFE, 2], ['N', 5, 7.3, 0, 2.6, 0.06, BIG, MARKET, 2], ['N', 1, 1.7, 1, 1.8, 0.05, BIG, OFFICE, 1], ['N', 2.4, 3.1, 1, 1.8, 0.05, BIG, OFFICE, 1], ['W', 0.5, 2.7, 0, 2.6, 0.06, BIG, CAFE, 2]],
  boxes: [
    ['N', 4.6, L3, 2.75, 3.5, 0, 0.3, 0x55504b], ['N', 4.6, 4.95, -0.4, 2.75, 0, 0.15, 0x9a9184], ['N', 12.65, L3, -0.4, 2.75, 0, 0.15, 0x9a9184],
    // the frame upstairs, without walls
    ['N', 4.8, L3, G3 + 0.95, G3 + 1.05, -4, 0, FRAME], ...[4.8, 8.7, 12.5].flatMap((u) => [['N', u, u + 0.45, G3 + 0.9, G3 + 3.3, -0.5, 0, FRAME], ['N', u, u + 0.45, G3 + 0.9, G3 + 3.3, -4, -3.5, FRAME]]), ['N', 4.6, L3 + 0.2, G3 + 3.3, G3 + 3.75, -4.2, 0.15, FRAME], ['N', 2.6, 5.8, G3 + 2.6, G3 + 2.8, -3, 0.9, FRAME],
  ],
  cloths: [['N', 5, 12.8, 2.75, 1.5, 0.45, 0xcfc6b2, 0.32]],
  boards: [['N', 5.4, 12.4, 2.8, 3.45, 0.34, 'market', 0.7], ['N', 3.4, 4.4, 0, 2.2, 0.05, 'door']],
  pictures: { market: plate(600, 56, '#55504b', [['market • coffee & more', 0.5, 'soft', 38, '#e6e2d9']]), door: plate(90, 190, '#4a433c', []) },
  glows: [['N', 9, 1.4, 3.6, 2.5, 2.3, 1.8]],
};
const over = {
  name: 'eptapyrgiou-venizelou over', at: AT, seed: 11564, levels: 2, gf: 3.6, fh: 2.9, back: 0, first: 9, paint: DUST, style: 0,
  ring: [[14.6, 10.3, 0], [21.8, 3.9, 0], [26.8, 5.2, 0], [28.8, 8, 0], [33.5, 4.8, 0], [35.7, 7.7, 0], [27.8, 12.4, 0], [26.5, 10.7, 0], [16.2, 13.8, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[9.63, 'blind']] },
  plain: [['N', 0, null, -0.8, 3.6, 0, DUST]], panes: [['N', 1.4, 3.6, 4.2, 6, 0.05, BIG, OFFICE, 2, 1], ['N', 5.4, 7.6, 4.2, 6, 0.05, BIG, OFFICE, 2, 1]], pictures: {},
};

// ---- the light blue house, the pink one with the balcony, the pharmacy, and the yellow one with the loggia
const MINT = 0xa9d0cb, blue = {
  name: 'eptapyrgiou-venizelou blue', at: AT, seed: 11563, levels: 2, gf: 3.3, fh: 3, back: 0, first: 9, paint: MINT, style: 1, tiles: true,
  ring: [[24.6, 2.1, 1], [29, -1.2, 0], [33.5, 4.7, 0], [28.9, 7.9, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[5.5, 'blind']] }, plain: [['N', 0, null, -0.8, 3.3, 0, MINT]],
  panes: [['N', 2.3, 3, 1, 2.1, 0.05, BIG, OFFICE, 1]], boxes: [['N', 0, 5.5, 6.1, 6.25, 0, 0.12, 0xdfe6e2], ['N', 0.55, 0.65, 2.1, 2.5, 0, 0.2, 0x2a2a2a]], boards: [['N', 0.7, 1.7, 0, 2.3, 0.05, 'door'], ['N', 4.5, 4.9, 1.1, 1.9, 0.05, 'small']],
  pictures: { door: [100, 210, (g, w, h) => { ground(g, w, h, '#3a2c26'), (g.fillStyle = '#54413a'), g.fillRect(12, 14, 34, 80), g.fillRect(54, 14, 34, 80), g.fillRect(12, 110, 76, 86); }], small: plate(50, 90, '#3a464c', []) },
};
const MAUVE = 0xd6abb0, rosy = {
  name: 'eptapyrgiou-venizelou rosy', at: AT, seed: 4777, levels: 2, gf: 3.4, fh: 3, back: 0, first: 9, paint: MAUVE, style: 1, tiles: true, worn: 0.1,
  ring: [[29, -1.2, 1], [31.4, -2.9, 1], [30.1, -4.6, 1], [34.1, -7.7, 0], [42.1, 3, 0], [35.7, 7.7, 0]], frames: { A: { wall: 0 }, S: { wall: 1 }, N: { wall: 2 } }, storeys: { 0: [[2.94, 'blind']], 1: [[2.14, 'blind']], 2: [[5.06, 'blind']] },
  plain: ['A', 'S', 'N'].map((f) => [f, 0, null, -0.8, 3.4, 0, MAUVE, 0.1]),
  boxes: [['N', -0.1, 5.25, 3.2, 3.5, 0, 1.3, MAUVE], ['N', 0, 5.2, 6, 6.12, 0, 1.45, 0xb9b0a6], ...[0.05, 2.5, 5].map((u) => ['N', u, u + 0.1, 3.5, 6, 1.12, 1.22, 0x33302e]), ['N', 0.8, 1.7, 2.4, 3, 0, 0.35, 0xdedbd2], ['A', 0.2, 2.8, 3.2, 3.5, 0, 0.9, MAUVE]],
  rails: [['N', 0, 5.2, 3.5, 0.95, 1.25, 'bars', 0x2f2c2b], ['A', 0.2, 2.8, 3.5, 0.95, 0.86, 'bars', 0x2f2c2b]], cloths: [['N', 0.05, 2.6, 5.95, 0.5, 1.2, 0xe2ddd0, 1.2]],
  boards: [['N', 0.7, 2.6, 1, 2.2, 0.05, 'cage', 0.2], ['N', 3, 4.6, 1, 2.2, 0.05, 'cage', 0.2], ['N', 0.8, 2.1, 3.55, 5.7, 0.05, 'dark'], ['N', 3, 4.3, 3.55, 5.7, 0.05, 'dark'], ['A', 0.8, 2.1, 3.55, 5.7, 0.05, 'dark'], ['A', 0.6, 2.2, 1, 2.2, 0.05, 'cage', 0.2]],
  pictures: { cage: [150, 100, (g, w, h) => { ground(g, w, h, '#5b3f38'), (g.fillStyle = '#38444a'), g.fillRect(8, 8, 62, h - 16), g.fillRect(80, 8, 62, h - 16), (g.fillStyle = '#1f2022'); for (let k = 0; k < 13; k++) g.fillRect(3 + k * 12, 0, 3, h); g.fillRect(0, 30, w, 3), g.fillRect(0, 70, w, 3); }], dark: [100, 160, (g, w, h) => { ground(g, w, h, '#5a3a34'), (g.fillStyle = '#3a454b'), g.fillRect(8, 8, 38, h - 8), g.fillRect(54, 8, 38, h - 8); }] },
};
const PL = 8.44, FROST = 0xdfe3e2, chemist = {
  name: 'eptapyrgiou-venizelou chemist', at: AT, seed: 11565, levels: 2, gf: 3.6, fh: 3.1, back: 0, first: 9, paint: FROST, style: 0, worn: 0.1,
  ring: [[34.1, -7.7, 1], [40.9, -12.7, 0], [48.9, -2, 0], [42.1, 3, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[PL, 'blind']] },
  plain: [['N', 0, null, -0.8, 3.6, 0, 0xa9cdd0, 0.1]], panes: [['N', 1, 3.6, 0.6, 2.4, 0.06, BIG, PHARMACY, 3], ['N', 5, 7.4, 0, 2.5, 0.06, BIG, PHARMACY, 2]],
  boxes: [
    ['N', -0.1, PL + 0.1, 3.35, 3.55, 0, 1.4, 0xd5dad9], ['N', -0.1, PL + 0.1, 2.75, 3.55, 1.4, 1.55, 0xe6eae9], ['N', -0.3, PL + 0.3, 6.5, 6.95, 0, 1.5, 0xe9ebe9], ...[0, 2.8, 5.6, 8.3].map((u) => ['N', u, u + 0.1, 3.55, 6.5, 1.35, 1.45, 0x33363a]),
    ['N', 0.85, 1, 0.5, 2.5, 0, 0.12, 0x5a3a26], ['N', 3.6, 3.75, 0.5, 2.5, 0, 0.12, 0x5a3a26], ['N', 0.85, 3.75, 2.4, 2.55, 0, 0.12, 0x5a3a26], ['N', 4.85, 5, -0.2, 2.6, 0, 0.12, 0x5a3a26], ['N', 7.4, 7.55, -0.2, 2.6, 0, 0.12, 0x5a3a26], ['N', 4.85, 7.55, 2.5, 2.65, 0, 0.12, 0x5a3a26], ['N', 4.2, 4.45, -0.6, 2.75, 1.2, 1.45, 0xe6eae9],
  ],
  rails: [['N', 0, PL, 3.55, 0.95, 1.5, 'bars', 0x2c2f33]], boards: [['N', 0.2, 4, 2.8, 3.5, 1.58, 'pharmacy', 0.6], ['N', 4.4, 8.2, 2.8, 3.5, 1.58, 'pharmacy', 0.6], ...[0.8, 3.3, 6].map((u) => ['N', u, u + 1.5, 3.6, 5.9, 0.05, 'red'])],
  pictures: { pharmacy: plate(430, 80, '#e8eceb', [['ΦΑΡΜΑΚΕΙΟ', 0.54, 'didot', 60, '#2f5550']]), red: [110, 170, (g, w, h) => { ground(g, w, h, '#d5d9d8'), slats(g, 4, 4, 26, h - 4, '#6b2a30'), slats(g, w - 30, 4, 26, h - 4, '#6b2a30'), (g.fillStyle = '#3a464c'), g.fillRect(33, 6, 44, h - 6), (g.fillStyle = '#e6e6e2'), g.fillRect(53, 6, 4, h); }] },
  glows: [['N', 6.2, 1.4, 2.8, 2.4, 2.7, 2.3]],
};
const SUN = 0xe7cd8a, WOOD = 0x5d3c28, loggia = (seed, name, ring, l, back, gable, low) => ({
  name: `eptapyrgiou-venizelou ${name}`, at: AT, seed, levels: 2, gf: 3.5, fh: 3, back: 0, first: 9, paint: SUN, style: 1, tiles: true, ring, frames: { N: { wall: 0 } }, storeys: { 0: [[l, 'blind']] }, plain: [['N', 0, null, -0.8, 3.5, 0, SUN, 0.1]],
  boxes: [['N', 0, l, 3.3, 3.5, 0, 1.35, SUN], ['N', 0, l, 3.5, 4.35, 1.2, 1.35, 0xefdca6], ['N', 0, l, 4.35, 4.47, 1.12, 1.4, WOOD], ['N', 0, l, 6.05, 6.3, 0, 1.4, WOOD], ...[0.02, l / 2 - 0.08, l - 0.18].map((u) => ['N', u, u + 0.16, 4.47, 6.05, 1.18, 1.34, WOOD]), ...(gable ? up(6, (k) => [['N', 0.28 * k, l - 0.28 * k, 6.3 + 0.17 * k, 6.47 + 0.17 * k, 1.1, 1.3, 0xefdca6]]) : []), ...back],
  boards: [['N', 0.5, l - 0.5, 3.6, 4.25, 1.38, 'lozenge'], ['N', 0.6, 1.7, 3.6, 5.9, 0.05, 'dark'], ['N', l - 1.7, l - 0.6, 3.6, 5.9, 0.05, 'dark'], ...low.boards], pictures: { dark: [90, 160, (g, w, h) => { ground(g, w, h, '#5a3a28'), (g.fillStyle = '#39444a'), g.fillRect(8, 8, 33, h - 8), g.fillRect(49, 8, 33, h - 8); }], lozenge: [220, 50, (g, w, h) => { ground(g, w, h, '#eddaa3'), (g.fillStyle = '#d8bd78'); for (let k = 0; k < 5; k++) g.beginPath(), g.moveTo(60 + k * 25, 25), g.lineTo(72 + k * 25, 12), g.lineTo(84 + k * 25, 25), g.lineTo(72 + k * 25, 38), g.fill(); }], ...low.pictures }, ...low.more,
});
const wooden = entrance('N', 0.7, 2.7, 2.5, { wood: 0x6b4226, jamb: 0xd9c38a, light: 0.5 });
const yellow = loggia(11566, 'yellow', [[40.9, -12.7, 1], [43.8, -14.8, 0], [52.1, -5.2, 0], [48.9, -2, 0]], 3.58, [...wooden.boxes, ['N', 0.6, 2.8, 2.65, 3.1, 0, 0.2, 0x5d3c28]], true, { boards: [], pictures: {}, more: { panes: wooden.panes } });
const teal = loggia(11567, 'teal', [[43.8, -14.8, 1], [47.1, -17.3, 0], [55.3, -7.9, 0], [52.1, -5.2, 0]], 4.14, [['N', 0, 0.35, -0.6, 3.3, 0, 0.12, 0xd9c38a], ['N', 3.75, 4.14, -0.6, 3.3, 0, 0.12, 0xd9c38a]], false, { boards: [['N', 0.4, 3.7, 0, 2.9, 0.06, 'roll']], pictures: { roll: [220, 190, (g, w, h) => slats(g, 0, 0, w, h, '#5f8488')] }, more: {} });

// ---- the pink box for old bottles and the orange lockers for parcels beside the bus stop, where the map has a hut
const stop = {
  name: 'eptapyrgiou-venizelou stop', at: AT, seed: 6804, levels: 1, gf: 0.95, fh: 0, back: 0, first: 9, paint: 0xe0641e, style: 0,
  ring: [[27.5, -7.2, 1], [30.2, -8.9, 1], [30.65, -8.2, 1], [27.95, -6.5, 1]], frames: { N: { wall: 0 }, E: { wall: 1 }, S: { wall: 2 } }, storeys: { 0: [[3.19, 'blind']], 1: [[0.83, 'blind']], 2: [[3.19, 'blind']] },
  plain: [['N', 0, null, -0.6, 0.95, 0, 0xe0641e], ['E', 0, null, -0.6, 0.95, 0.01, 0xa8387c], ['S', 1.66, null, -0.6, 0.95, 0.01, 0xa8387c]],
  boxes: [['N', 1.44, 1.56, -0.6, 1.97, -0.84, 0.03, 0x33363a]], boards: [['N', 0, 1.44, -0.1, 1.95, 0.04, 'bottles'], ['N', 1.56, 3.19, -0.1, 1.95, 0.04, 'parcels']],
  pictures: {
    bottles: [140, 200, (g, w, h) => { ground(g, w, h, '#a8387c'), (g.fillStyle = '#e7b9d6'), g.beginPath(), g.ellipse(48, 58, 30, 22, 0, 0, 7), g.ellipse(98, 104, 26, 20, 0, 0, 7), g.fill(), (g.fillStyle = '#7fb857'), g.fillRect(16, 140, 60, 12), g.fillRect(16, 160, 90, 8), (g.fillStyle = '#2b2430'), g.fillRect(88, 34, 34, 34); }],
    parcels: [160, 200, (g, w, h) => { ground(g, w, h, '#e0641e'), (g.strokeStyle = '#a84512'), (g.lineWidth = 2); for (let c = 0; c < 3; c++) for (let r = 0; r < 7; r++) g.strokeRect(6 + c * 50, 34 + r * 23, 48, 21); (g.fillStyle = '#26262a'), g.fillRect(58, 82, 44, 62), (g.fillStyle = '#9fb6c4'), g.fillRect(64, 88, 32, 24), says(g, 'point', w / 2, 19, 110, 'round', 26, '#26262a'); }],
  },
};

// ---- the café under the plane trees, dark glass over cream awnings
const KL = 16.51, DARK = 0x2a2a2a, crepe = {
  name: 'eptapyrgiou-venizelou crepe', at: AT, seed: 19161, levels: 2, gf: 4, fh: 2.8, back: 0, first: 9, paint: 0xd9cfb8, style: 0,
  ring: [[-40.1, -43.7, 1], [-39.7, -33.9, 1], [-56.2, -33.3, 1], [-56.6, -44.5, 0], [-41.6, -45, 0]], frames: { E: { wall: 0 }, S: { wall: 1 } }, storeys: { 0: [[9.81, 'blind']], 1: [[KL, 'blind']] },
  plain: [['E', 0, null, -0.8, 4, 0, 0xcfc4ac], ['S', 0, null, -0.8, 4, 0, 0xcfc4ac]],
  panes: [...up(6, (k) => [['S', 0.4 + 2.65 * k, 2.95 + 2.65 * k, 4.6, 6.4, 0.06, BIG, CAFE, 2, 1]]), ...up(3, (k) => [['E', 0.4 + 3.1 * k, 3.3 + 3.1 * k, 4.6, 6.4, 0.06, BIG, CAFE, 2, 1]]), ['S', 0.6, 4.6, 0, 2.7, 0.06, BIG, CAFE, 3], ['S', 5.4, 9.4, 0, 2.7, 0.06, BIG, CAFE, 3], ['S', 10.2, 15.9, 0, 2.7, 0.06, BIG, CAFE, 4], ['E', 0.6, 4.4, 0, 2.7, 0.06, BIG, CAFE, 3], ['E', 5.2, 9.2, 0, 2.7, 0.06, BIG, CAFE, 3]],
  boxes: [['S', -0.2, KL + 0.3, 6.6, 7, 0, 0.7, 0x4a3a30], ['E', -0.3, 9.9, 6.6, 7, 0, 0.7, 0x4a3a30], ['S', 0, KL, 2.95, 3.35, 0, 0.3, DARK], ['E', 0, 9.8, 2.95, 3.35, 0, 0.3, DARK], ['S', 0, KL, 3.35, 4.35, 0, 0.4, 0xe0d7c2], ['E', 0, 9.8, 3.35, 4.35, 0, 0.4, 0xe0d7c2], ...up(7, (k) => [['S', 0.2 + 2.65 * k, 0.4 + 2.65 * k, 4.35, 6.6, 0, 0.16, DARK]].filter(([, , z]) => z < KL)), ...up(4, (k) => [['E', 0.15 + 3.1 * k, 0.35 + 3.1 * k, 4.35, 6.6, 0, 0.16, DARK]])],
  cloths: [['S', 0.4, 6.4, 2.95, 2.4, 0.75, 0xe6dcc4, 0.32], ['S', 7, 16.2, 2.95, 2.4, 0.75, 0xe6dcc4, 0.32], ['E', 0.3, 9.4, 2.95, 1.8, 0.6, 0xe6dcc4, 0.32]],
  boards: [['S', 9.6, 14.6, 2.97, 3.33, 0.34, 'crepe', 0.8], ['E', 2.4, 7.4, 2.97, 3.33, 0.34, 'crepe', 0.8]], pictures: { crepe: plate(560, 42, '#2a2a2a', [['ΚΡΕΠΑ • ΚΑΦΕΣ • ΠΙΤΣΑ', 0.54, 'round', 32, '#f2f0ea']]) },
  glows: [['S', 4, 1.5, 3.8, 2.6, 2.2, 1.4], ['S', 12, 1.5, 3.8, 2.6, 2.2, 1.4]],
};

export const PORTRAITS = { '27_22': { 4934: church, 7246: hall, 4777: rosy, 11565: chemist, 11566: yellow, 11567: teal, 6804: stop, 19161: crepe }, '27_23': { 22368: tower, 6805: market, 11564: over, 11563: blue } };
