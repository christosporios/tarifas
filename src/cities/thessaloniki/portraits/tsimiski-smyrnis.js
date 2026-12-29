// Τσιμισκή and Χρυσοστόμου Σμύρνης, the stop Διαγώνιος, measured on panoramas of May and August 2026 (mapillary 1755573479098150, 975962621823041, 2181071186165608, 2071881033746326, 1537926634683713, 1504744258091266, 1039132305583224).
// Those of August are of a Sunday: on Saturday 23 May the shops stood open, and so they do here. The house of the arches stands lower than its neighbours, whatever the map says.
import { BIG, CLOTHES, DOOR, OFFICE, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [545, 268], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat(), box = (o, y0, y1) => [[0, y0], [o, y0], [o, y1], [0, y1]];
const IRON = 0x3a3634;

// ---- the ochre house with the round corner: Under Armour and Bodytalk
const OCHRE = 0xd0b076, BAND = 0xa98c66, WINE = 0x4d342e, G = 5.3, H = 3.45, TOP = G + 4 * H, tT = [1.6, 7.5], tS = [2.2, 5.4, 9];
const leaf = (f, u, k, w = 0.6) => [[f, u - w - 0.45, u - w - 0.02, G + 0.2 + H * k, G + 2.6 + H * k, 0, 0.09, WINE], [f, u + w + 0.02, u + w + 0.45, G + 0.2 + H * k, G + 2.6 + H * k, 0, 0.09, WINE]];
const ochre = {
  name: 'tsimiski-smyrnis ochre', at: AT, seed: 21879, levels: 6, gf: G, fh: H, back: 0, first: 9, paint: OCHRE, worn: 0.2,
  ring: [[-1.6, 11.2, 1], [5.5, 18.2, 0], [-3.5, 28.4, 0], [-12.3, 20.7, 1], [-4.5, 12, 1]], frames: { T: { wall: 0 }, C: { wall: 4 }, S: { wall: 3 } }, storeys: { 0: [[9.97, 'blind']], 4: [[3, 'blind']], 3: [[11.65, 'blind']] },
  plain: [['T', 0, null, -0.8, G, 0, 0xd8d6cf], ['C', 0, null, -0.8, G, 0, 0x26282a], ['S', 0, null, -0.8, G, 0, 0x26282a]],
  panes: [
    ...up(5, (k) => [...tT.map((u) => ['T', u - 0.6, u + 0.6, G + 0.2 + H * k, G + 2.6 + H * k, 0.05, BIG, OFFICE, 2, k + 1]), ['T', 3.6, 5.6, G + 0.2 + H * k, G + 2.6 + H * k, 0.05, BIG, OFFICE, 3, k + 1], ...tS.map((u) => ['S', u - 0.6, u + 0.6, G + 0.2 + H * k, G + 2.6 + H * k, 0.05, BIG, OFFICE, 2, k + 1])]),
    ['T', 0.7, 2.6, 0.6, 3, 0.05, BIG, CLOTHES, 1], ['T', 3, 4.9, 0.6, 3, 0.05, BIG, CLOTHES, 1], ['T', 5.9, 6.9, 0, 2.8, 0.05, DOOR], ['T', 7.5, 9.7, 0.1, 3, 0.05, BIG, CLOTHES, 2], ['C', 0.4, 2.6, 0.1, 3, 0.05, BIG, CLOTHES, 2], ['S', 0.4, 3.6, 0.1, 3, 0.05, BIG, CLOTHES, 2], ['S', 4.2, 7.4, 0.1, 3, 0.05, BIG, CLOTHES, 2], ['S', 9, 10.2, 0, 2.7, 0.05, DOOR],
  ],
  rounds: [
    // the turret, its windows in five storeys, the bands round it and the brown dome
    ['C', 1.5, -0.7, 2.3, G, TOP + H + 1.2, OCHRE, -110, 110, null], ...up(5, (k) => [-58, 0, 58].map((a) => ['C', 1.5, -0.7, 2.36, G + 0.3 + H * k, G + 2.6 + H * k, 0, a - 14, a + 14, BIG, 1, OFFICE, k + 1])), ...up(5, (k) => [-58, 0, 58].flatMap((a) => [['C', 1.5, -0.7, 2.4, G + 0.3 + H * k, G + 2.6 + H * k, WINE, a - 23, a - 14], ['C', 1.5, -0.7, 2.4, G + 0.3 + H * k, G + 2.6 + H * k, WINE, a + 14, a + 23]])),
    ...[1, 2, 3].map((k) => ['C', 1.5, -0.7, 2.85, G + H * k - 0.12, G + H * k + 0.1, BAND, -100, 100]), ['C', 1.5, -0.7, 2.8, G - 0.25, G + 0.85, 0xd6bd8a, -100, 100], ['C', 1.5, -0.7, 3.1, TOP - 0.3, TOP + 0.1, BAND, -105, 105], ['C', 1.5, -0.7, 2.6, TOP + 3.9, TOP + 4.3, 0xc4a878, -180, 180],
    ...[[2.3, 4.3, 5], [2.05, 5, 5.7], [1.6, 5.7, 6.25], [0.95, 6.25, 6.6]].map(([r, a, z]) => ['C', 1.5, -0.7, r, TOP + a, TOP + z, 0x8d5238, -180, 180]),
    // small balconies of the right window, round like a basket
    ...[1, 2, 3].flatMap((k) => tT.map((u) => ['T', u, 0, 0.95, G + H * k - 0.12, G + H * k + 0.05, BAND, -90, 90])),
  ],
  boxes: [
    ...up(5, (k) => [...tT.flatMap((u) => leaf('T', u, k)), ...leaf('T', 4.6, k, 1), ...tS.flatMap((u) => leaf('S', u, k))]),
    // heavy balconies in the middle, with their pierced walls
    ...[1, 2, 3].flatMap((k) => [['T', 2.9, 6.3, G + H * k - 0.2, G + H * k + 0.85, 0, 1.1, 0xc2a271], ['S', 4, 6.8, G + H * k - 0.2, G + H * k + 0.05, 0, 0.9, BAND], ['S', 7.9, 10.1, G + H * k - 0.2, G + H * k + 0.05, 0, 0.9, BAND]]),
    ['T', 0, 9.6, TOP - 0.3, TOP + 0.05, 0, 0.95, BAND], ['S', 0.4, 11.7, TOP - 0.3, TOP + 0.05, 0, 0.95, BAND], ...up(9, (k) => [['T', 0.3 + 1.05 * k, 0.55 + 1.05 * k, TOP - 0.7, TOP - 0.3, 0, 0.7, 0xe2d3b4]]), ['T', 0, 9, TOP - 1.05, TOP - 0.72, 0, 0.05, 0x9fa39a], ['T', 0, 9.97, G + 5 * H, G + 5 * H + 0.3, 0, 0.7, BAND], ['S', 0, 11.7, G + 5 * H, G + 5 * H + 0.3, 0, 0.7, BAND], ['T', 0, 9.4, G - 0.2, G, 0, 0.35, BAND],
    ['T', 0.2, 5.3, 3, 3.75, 0, 0.3, 0xf0f0ec], ['T', 0.2, 0.65, -0.4, 3, 0, 0.3, 0xf0f0ec], ['T', 2.65, 2.95, -0.4, 3, 0, 0.3, 0xd2d2ce], ['T', 4.95, 5.3, -0.4, 3, 0, 0.3, 0xf0f0ec], ['T', 0.65, 2.65, -0.4, 0.6, 0, 0.12, 0x7cc4b4], ['T', 2.95, 4.95, -0.4, 0.6, 0, 0.12, 0x7cc4b4], ['T', 0.4, 5.2, 4, 4.9, 0, 0.06, 0x8d9698],
    ['T', 7.2, 9.97, 3.05, 4.9, 0, 0.12, 0x1c1e20], ['T', 7.15, 7.45, -0.4, 3.05, 0, 0.14, 0x1c1e20], ['C', 0, 3.02, 3.05, 4.9, 0, 0.12, 0x1c1e20], ['S', 0, 8, 3.05, 4.9, 0, 0.12, 0x1c1e20], ['S', 8, 11.7, -0.4, 4.9, 0, 0.05, 0xd8d6cf],
  ],
  rails: [1, 2, 3].flatMap((k) => [['S', 4, 6.8, G + H * k + 0.05, 0.9, 0.88, 'ornate', IRON], ['S', 7.9, 10.1, G + H * k + 0.05, 0.9, 0.88, 'ornate', IRON], ...tT.map((u) => ['T', u - 0.85, u + 0.85, G + H * k + 0.05, 0.9, 0.75, 'ornate', IRON])]).concat([['T', 0.2, 9, TOP + 0.05, 0.9, 0.9, 'bars', IRON]]),
  boards: [
    ['T', 7.15, 9.95, 3.3, 3.8, 0.15, 'ua', 0.9], ['C', 0.1, 2.9, 3.3, 3.8, 0.15, 'ua', 0.9], ['S', 0.6, 4.4, 3.2, 3.9, 0.15, 'ua', 0.9], ['T', 0.5, 1.9, 3.15, 3.6, 0.33, 'body', 0.2], ...[1, 2, 3].flatMap((k) => [['T', 3.1, 6.1, G + H * k + 0.05, G + H * k + 0.7, 1.12, 'pierced']]),
  ],
  pictures: {
    ua: [330, 60, (g, w, h) => { ground(g, w, h, '#1c1e20'), says(g, 'UNDER ARMOUR', w * 0.58, h * 0.53, w * 0.78, 'wide', 34, '#f2f3f4'), (g.strokeStyle = '#f2f3f4'), (g.lineWidth = 6), g.beginPath(), g.arc(12, h / 2, 15, -1.1, 1.1), g.stroke(), g.beginPath(), g.arc(42, h / 2, 15, 2.05, 4.25), g.stroke(), g.fillRect(19, h / 2 - 3, 16, 6); }],
    body: plate(180, 58, '#f0f0ec', [['Bodytalk', 0.52, 'round', 40, '#1d1f22']]), pierced: [150, 34, (g, w, h) => { ground(g, w, h, '#c2a271'), (g.fillStyle = '#6e4a28'); for (const [x, q] of [[8, 22], [38, 74], [120, 22]]) g.fillRect(x, 9, q, 15); }],
  },
  glows: [['T', 8.6, 1.5, 3, 2, 2.2, 1.8], ['C', 1.5, 1.6, 3, 2, 2.2, 1.8], ['T', 2.8, 1.5, 3, 2.3, 2.1, 1.9], ['S', 4, 1.5, 3, 2.6, 2, 1.7]],
};

// ---- the front of aluminium and blue glass: Nike
const ALU = 0xc9ced2, NG = 5.4, NH = 3.05;
const nike = {
  name: 'tsimiski-smyrnis nike', at: AT, seed: 23810, levels: 8, gf: NG, fh: NH, back: 0, first: 9, paint: ALU,
  ring: [[5.5, 18.2, 1], [15, 26.4, 0], [-0.2, 43.5, 2], [-9.5, 35.4, 0]], frames: { T: { wall: 0 } }, storeys: { 0: [[12.55, 'blind']] },
  plain: [['T', 0, null, -0.8, NG, 0, 0x26292b]],
  panes: [['T', 1.2, 7.4, 0.1, 3.6, 0.05, BIG, CLOTHES, 3], ['T', 8.1, 9.7, 0.1, 3.4, 0.05, BIG, CLOTHES, 1], ['T', 10.4, 11.9, 0, 2.7, 0.05, DOOR]],
  boxes: [
    ...up(8, (k) => [['T', 0, 12.51, NG + NH * k - 0.55, NG + NH * k + 0.6, 0, 0.3, ALU]]), ...[0, 3, 6.1, 9.2, 12.1].map((u) => ['T', u, u + 0.4, NG, NG + 7 * NH, 0, 0.22, 0xb3b9be]),
    // the cooling machines of the storeys, in louvred boxes, now here and now there
    ...up(7, (k) => [(k * 2 + 1) % 4, (k * 2 + 3) % 4].map((b) => ['T', 0.6 + 3.05 * b, 2 + 3.05 * b, NG + NH * k - 0.5, NG + NH * k + 0.45, 0.3, 0.95, 0xd9dcde])),
    ['T', 0.4, 7.9, 3.6, 4.85, 0, 0.12, 0x17191a], ['T', 0.4, 1.15, -0.4, 3.6, 0, 0.14, 0x17191a], ['T', 7.45, 7.95, -0.4, 3.6, 0, 0.14, 0x17191a], ['T', 9.9, 12.3, 3, 4.8, 0, 0.1, 0x3d4143],
  ],
  boards: [...up(7, (k) => [0, 1, 2, 3].map((b) => ['T', 0.4 + 3.05 * b, 3.1 + 3.05 * b, NG + NH * k + 0.6, NG + NH * (k + 1) - 0.55, 0.06, (k + b) % 3 ? 'sky' : 'sky2'])), ['T', 2.6, 5.8, 3.65, 4.8, 0.14, 'swoosh', 0.9]],
  pictures: {
    sky: [130, 90, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#5f93c4'), f.addColorStop(1, '#2c5684'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#22303e'), g.fillRect(w * 0.32, 0, 4, h), g.fillRect(w * 0.7, 0, 4, h); }],
    sky2: [130, 90, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#3f6a96'), f.addColorStop(1, '#233f5c'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#8fb4d2'), g.fillRect(0, 0, w * 0.32, h), (g.fillStyle = '#1b2732'), g.fillRect(w * 0.32, 0, 4, h), g.fillRect(w * 0.7, 0, 4, h); }],
    swoosh: [320, 115, (g, w, h) => { ground(g, w, h, '#17191a'), (g.fillStyle = '#ffffff'), g.beginPath(), g.moveTo(66, 34), g.bezierCurveTo(24, 78, 34, 112, 92, 92), g.lineTo(262, 26), g.lineTo(100, 72), g.bezierCurveTo(62, 82, 52, 64, 66, 34), g.fill(); }],
  },
  glows: [['T', 4.3, 1.6, 3, 2.8, 2.3, 2]],
};
const minerva = {
  name: 'tsimiski-smyrnis minerva', at: AT, seed: 23823, levels: 8, gf: 4.6, fh: 3.1, back: 1, first: 1, paint: 0xd8d5cc, slab: [0.32, 0xdcd6bd], flats: { rail: 'bars', iron: 0xf2f1ec, cloth: false },
  ring: [[15, 26.4, 1], [25, 34.3, 0], [9.3, 52.2, 2], [-0.2, 43.5, 0]], frames: { T: { wall: 0 } }, storeys: { 0: [[11.8, 'flats'], [12.74, 'blind', { tint: 0x5c6468 }]] },
  plain: [['T', 0, null, -0.8, 4.6, 0, 0x4d5051]],
  panes: [['T', 0.5, 4.6, 0.2, 3.1, 0.05, BIG, CLOTHES, 3], ['T', 5.4, 7.2, 0, 2.8, 0.05, DOOR], ['T', 8.1, 11.6, 0.2, 3, 0.05, BIG, CLOTHES, 2]],
  boxes: [['T', 0, 12.74, 4.3, 4.62, 0, 1.1, 0xdcd6bd], ['T', 0.3, 5, 3.15, 4, 0, 0.14, 0x26292a], ['T', 7.7, 11.9, 3.05, 3.85, 0, 0.16, 0xb5251f], ['T', 7.7, 8.05, -0.4, 3.05, 0, 0.12, 0xb5251f], ['T', 11.65, 12, -0.4, 3.05, 0, 0.12, 0xb5251f], ['T', 5, 5.35, -0.4, 4, 0, 0.12, 0xb9b7ae], ['T', 7.3, 7.65, -0.4, 4, 0, 0.12, 0xb9b7ae]],
  boards: [['T', 7.8, 11.8, 3.1, 3.8, 0.18, 'minerva', 0.6], ['T', 0.9, 2, 2.4, 2.65, 0.1, 'tag', 0.4], ['T', 3.3, 4.4, 2.4, 2.65, 0.1, 'tag', 0.4]],
  pictures: { minerva: [400, 70, (g, w, h) => { ground(g, w, h, '#b5251f'), says(g, 'MINERVA', w * 0.58, h * 0.54, w * 0.7, 'wide', 44, '#ffffff'), (g.fillStyle = '#ffffff'), g.beginPath(), g.arc(46, h / 2, 23, 0, 7), g.fill(), (g.fillStyle = '#b5251f'), g.beginPath(), g.moveTo(34, 48), g.lineTo(46, 18), g.lineTo(58, 48), g.fill(); }], tag: [110, 25, (g, w, h) => { ground(g, w, h, '#c22a30'), (g.fillStyle = '#f5e9e6'); for (let x = 14; x < 92; x += 14) g.fillRect(x, 7, 9, 11); }] },
  glows: [['T', 9.8, 1.5, 3, 2, 2, 1.8], ['T', 2.6, 1.5, 3, 2.2, 2, 1.6]],
};

// ---- the long flats on the other side, as far as Παύλου Μελά: Calzedonia and the red corner of Nobacco
const SANDY = 0xd9cdb6, EDGE = 0xd3c6ab, CRIMSON = 0xb02d28;
const long = {
  name: 'tsimiski-smyrnis long', at: AT, seed: 13875, levels: 8, gf: 5, fh: 3.1, back: 1, first: 1, paint: SANDY, slab: [0.55, EDGE], flats: { rail: 'bars', iron: 0x3b3835, cloth: 0xd9d2c0, stripes: false },
  ring: [[19.6, -16.9, 0], [30.2, -6.1, 0], [37.9, -7.3, 1], [41.8, 11.6, 1], [33.9, 13.1, 1], [9.6, -7.1, 0]], frames: { T: { wall: 4 }, C: { wall: 3 }, M: { wall: 2 } }, storeys: { 4: [[31.6, 'flats']], 3: [[8.04, 'flats']], 2: [[19.3, 'flats']] },
  plain: [['T', 0, null, -0.8, 5, 0, 0x5b534b], ['C', 0, null, -0.8, 5, 0, CRIMSON], ['M', 0, null, -0.8, 5, 0, 0x6d665d]],
  panes: [
    ['T', 0.7, 4.5, 0.3, 3.5, 0.05, BIG, CLOTHES, 2], ['T', 5.4, 9.8, 0.3, 3, 0.05, BIG, SMALL, 3], ['T', 17.2, 19.4, 0.3, 2.9, 0.05, BIG, CLOTHES, 2], ['T', 20.4, 23.2, 0.4, 2.9, 0.05, BIG, SMALL, 2], ['T', 24.5, 27.4, 0.2, 3.1, 0.05, BIG, SMALL, 2], ['T', 28.4, 30.9, 0.2, 3.1, 0.05, BIG, SMALL, 2],
    ['C', 0.8, 3.8, 0.2, 3.1, 0.05, BIG, SMALL, 2], ['C', 4.6, 7.4, 0.2, 3.1, 0.05, BIG, SMALL, 2], ['M', 0.6, 3.4, 0.2, 3.1, 0.05, BIG, SMALL, 2], ['M', 4.6, 9, 0.2, 3.2, 0.05, BIG, CLOTHES, 3], ['M', 10, 14, 0.2, 3.2, 0.05, BIG, OFFICE, 3], ['M', 15, 18.6, 0.2, 3.2, 0.05, BIG, CLOTHES, 2],
  ],
  boxes: [
    ['T', 0, 0.6, -0.4, 4.3, 0, 0.2, 0xe4e1da], ['T', 4.6, 5.2, -0.4, 4.3, 0, 0.2, 0xe4e1da], ['T', 5.2, 10, 3, 3.75, 0, 0.14, 0xdedbd2], ['T', 5.2, 10, 3.75, 4.5, 0, 0.1, 0x3a2f27], ['T', 13, 13.4, -0.4, 4.3, 0, 0.2, 0xe9e7e2], ['T', 0.6, 4.6, 3.5, 4.3, 0, 0.1, 0x35302c],
    ['T', 16.7, 17.1, -0.4, 4.6, 0, 0.16, 0x3b312b], ['T', 16.7, 19.8, 2.95, 4, 0, 0.18, 0xd6cdb8], ['T', 19.9, 23.7, 2.95, 4.6, 0, 0.16, 0xdad3c3], ['T', 19.9, 20.3, -0.4, 2.95, 0, 0.16, 0xdad3c3], ['T', 23.3, 23.7, -0.4, 2.95, 0, 0.16, 0xdad3c3],
    ['T', 23.9, 24.45, -0.4, 3.2, 0, 0.35, CRIMSON], ['T', 27.5, 28.3, -0.4, 3.2, 0, 0.35, CRIMSON], ['T', 31, 31.6, -0.4, 3.2, 0, 0.35, CRIMSON], ['C', 0, 0.7, -0.4, 3.2, 0, 0.35, CRIMSON], ['C', 3.9, 4.5, -0.4, 3.2, 0, 0.35, CRIMSON], ['C', 7.45, 8, -0.4, 3.2, 0, 0.35, CRIMSON], ['M', 0, 0.5, -0.4, 3.2, 0, 0.35, CRIMSON], ['M', 3.5, 4, -0.4, 3.2, 0, 0.35, CRIMSON],
  ],
  sweeps: [{ path: [['T', 23.9], ['T'], ['C'], ['M', 4]], profile: box(0.45, 3.2, 5), col: CRIMSON }],
  boards: [
    ['T', 0.8, 4.4, 3.55, 4.25, 0.12, 'calz', 1], ['T', 5.3, 9.9, 3.05, 3.7, 0.16, 'mark', 0.2], ['T', 10.2, 12.9, 0, 2.7, 0.06, 'boarded'], ['T', 10.1, 13, 2.7, 4.3, 0.06, 'dark'], ['T', 13.5, 16.6, 0, 4.3, 0.07, 'wood', 0.08], ['T', 17, 19.6, 3.2, 3.6, 0.2, 'fine', 0.15], ['T', 20.4, 23.2, 3.2, 3.8, 0.18, 'raised', 0.15], ['T', 24.5, 25.4, 0.4, 3, 0.09, 'poster', 0.4],
    ['C', 0.9, 7.1, 3.5, 4.7, 0.47, 'nobacco', 0.8], ['T', 26.2, 31.2, 3.6, 4.6, 0.47, 'nobacco', 0.8],
  ],
  pictures: {
    calz: [380, 74, (g, w, h) => { ground(g, w, h, '#35302c'), says(g, 'CALZEDONIA', w / 2, h * 0.53, w * 0.94, 'plain', 56, '#f7f6f2'); }],
    nobacco: [560, 108, (g, w, h) => { ground(g, w, h, '#b02d28'), says(g, 'NOBACCO', w / 2 + 3, h * 0.56, w * 0.92, 'tight', 88, '#7c1b18'), says(g, 'NOBACCO', w / 2, h * 0.53, w * 0.92, 'tight', 88, '#ffffff'); }],
    mark: [420, 60, (g, w, h) => { ground(g, w, h, '#dedbd2'), (g.fillStyle = '#a9a294'), g.beginPath(), g.arc(36, 30, 22, 0, 7), g.fill(), (g.fillStyle = '#b7b1a4'); for (let x = 90; x < 380; x += 34) g.fillRect(x, 18, 7, 26), g.fillRect(x, 38, 20, 6); }],
    boarded: [240, 220, (g, w, h) => { ground(g, w, h, '#b59a72'), (g.fillStyle = '#7d6848'), g.fillRect(w * 0.32, 0, 3, h), g.fillRect(0, 0, w, 5), g.fillRect(0, h - 10, w, 10), (g.fillStyle = '#eef0ee'), g.fillRect(w * 0.4, h * 0.2, w * 0.4, h * 0.24), says(g, 'ΕΝΟΙΚΙΑΖΕΤΑΙ', w * 0.6, h * 0.29, w * 0.37, 'plain', 17, '#b8262a'), (g.fillStyle = '#3f77a8'), g.fillRect(w * 0.44, h * 0.37, w * 0.32, 7); }], dark: plate(60, 34, '#25221f', []),
    wood: [250, 350, (g, w, h) => { ground(g, w, h, '#4d2c1c'), (g.fillStyle = '#2a1a14'); for (const x of [0.05, 0.29, 0.53, 0.77]) g.fillRect(w * x, h * 0.05, w * 0.19, h * 0.22); (g.fillStyle = '#1e1614'), g.fillRect(w * 0.27, h * 0.42, w * 0.46, h * 0.5); for (const x of [0.05, 0.79]) g.fillRect(w * x, h * 0.42, w * 0.16, h * 0.34); (g.fillStyle = '#6f4128'), g.fillRect(w * 0.485, h * 0.42, w * 0.03, h * 0.5), says(g, 'ΤΣΙΜΙΣΚΗ 99', w / 2, h * 0.34, w * 0.5, 'plain', 18, '#c9a66a'); }],
    fine: [250, 40, (g, w, h) => { ground(g, w, h, '#d6cdb8'), (g.fillStyle = '#55504a'); for (let x = 40; x < 210; x += 17) g.fillRect(x, 16, 11, 3), g.fillRect(x, 24, 11, 3), g.fillRect(x, 16, 3, 11); }], raised: [280, 60, (g, w, h) => { ground(g, w, h, '#dad3c3'), (g.fillStyle = '#b8b0a0'); for (let x = 20; x < 250; x += 40) g.fillRect(x, 12, 8, 36), g.fillRect(x, 28, 26, 7); }],
    poster: [90, 260, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#d9e2ee'), f.addColorStop(0.5, '#d86a86'), f.addColorStop(1, '#8ea7d6'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#f4f2f0'), g.fillRect(34, 60, 22, 130); }],
  },
  glows: [['T', 2.6, 1.5, 3, 2.2, 2.2, 2], ['T', 7.6, 1.5, 3, 2.3, 2.2, 2], ['T', 21.8, 1.5, 3, 2, 2, 1.6], ['T', 28, 1.6, 3, 2.6, 2.2, 1.8], ['C', 4, 1.6, 3, 2.8, 2.2, 2], ['M', 11, 1.6, 3, 3, 2, 1.6]],
};

// ---- the white house of the arches
const LIME = 0xf0ece2, AG = 5, AH = 3.6;
const arches = {
  name: 'tsimiski-smyrnis arches', at: AT, seed: 24234, levels: 4, gf: AG, fh: AH, back: 0, first: 9, paint: LIME, worn: 0.08,
  ring: [[11.4, -29.8, 2], [18.2, -24, 0], [19.6, -16.9, 0], [9.6, -7.1, 1], [-0.9, -15.9, 0]], frames: { T: { wall: 3 } }, storeys: { 3: [[13.7, 'blind']] },
  plain: [['T', 0, null, -0.8, AG, 0, LIME]],
  panes: [
    ['T', 0.8, 1.9, 0, 2.7, 0.05, DOOR], ['T', 3, 4, 0.3, 3.3, 0.05, BIG, CLOTHES, 1], ['T', 4.7, 8.4, 0.2, 4.3, 0.05, BIG, CLOTHES, 2], ['T', 9.7, 12.8, 0.3, 3.1, 0.05, BIG, CLOTHES, 2],
    ...up(3, (k) => [2.2, 11.4].map((u) => ['T', u - 0.65, u + 0.65, AG + 0.7 + AH * k, AG + 2.9 + AH * k, 0.05, BIG, OFFICE, 2, k + 1])),
  ],
  boxes: [
    ...up(8, (k) => [[2.1, 2.8], [4.1, 4.6], [8.5, 9]].map(([a, z]) => ['T', a, z, -0.35 + 0.6 * k, 0.21 + 0.6 * k, 0, 0.16, 0xe2e4e4])), ...up(8, (k) => [['T', 0, 0.65, -0.35 + 0.6 * k, 0.21 + 0.6 * k, 0, 0.16, 0xe2e4e4]]), ['T', 0, 13.6, AG - 0.3, AG, 0, 0.35, 0xe0ddd4], ['T', 9.1, 13.6, 4.2, 4.5, 0, 1, 0xdedcd6],
    ['T', 9.1, 9.6, -0.4, 4.2, 0, 0.14, 0xd3c49c], ['T', 12.9, 13.5, -0.4, 4.2, 0, 0.14, 0xd3c49c], ['T', 9.6, 12.9, 3.1, 4.2, 0, 0.14, 0xd3c49c],
    ...up(3, (k) => [2.2, 11.4].flatMap((u) => [['T', u - 1.1, u - 0.67, AG + 0.7 + AH * k, AG + 2.9 + AH * k, 0, 0.09, 0x8b9489], ['T', u + 0.67, u + 1.1, AG + 0.7 + AH * k, AG + 2.9 + AH * k, 0, 0.09, 0x8b9489], ['T', u - 1, u + 1, AG + 3 + AH * k, AG + 3.15 + AH * k, 0, 0.2, 0xe0ddd4]])),
    ...up(3, (k) => [['T', 4.8, 8.8, AG + AH * k - 0.05, AG + AH * k + 0.15, 0, 0.95, 0xdcd9d0]]), ['T', 0, 13.6, AG + 3 * AH - 0.1, AG + 3 * AH + 0.25, 0, 0.5, 0xd9d4c6], ...[0, 4.2, 8.7, 12.9].map((u) => ['T', u, u + 0.7, AG + 3 * AH + 0.25, AG + 3 * AH + 1.35, -0.4, 0.05, LIME]),
  ],
  rails: up(3, (k) => [['T', 4.8, 8.8, AG + AH * k + 0.15, 0.95, 0.93, 'ornate', 0x8f938f]]),
  boards: [...up(2, (k) => [['T', 5, 8.6, AG + AH * k + 0.15, AG + AH * k + 3.2, 0.06, 'loggia', 0.04]]), ['T', 5, 8.6, AG + 2 * AH + 0.15, AG + 2 * AH + 3.4, 0.06, 'great', 0.04], ['T', 0.2, 13.4, AG + 3 * AH + 0.25, AG + 3 * AH + 1.1, 0.03, 'parapet'], ['T', 0.75, 1.95, 2.8, 3.5, 0.18, 'trilogy', 0.4], ['T', 10.2, 12.3, 3.4, 3.8, 0.16, 'gold', 0.2]],
  pictures: {
    loggia: [250, 210, (g, w, h) => { ground(g, w, h, '#ece8de'); for (const [x, q] of [[0.03, 0.24], [0.33, 0.34], [0.73, 0.24]]) (g.fillStyle = '#4b4a46'), g.beginPath(), g.moveTo(w * x, h), g.lineTo(w * x, h * 0.3), g.arc(w * (x + q / 2), h * 0.3, (w * q) / 2, Math.PI, 0), g.lineTo(w * (x + q), h), g.fill(); (g.fillStyle = '#aab6ba'), g.fillRect(w * 0.42, h * 0.32, w * 0.16, h * 0.68); }],
    great: [250, 235, (g, w, h) => { ground(g, w, h, '#ece8de'), (g.fillStyle = '#4b4a46'), g.beginPath(), g.moveTo(w * 0.12, h), g.lineTo(w * 0.12, h * 0.5), g.arc(w / 2, h * 0.5, w * 0.38, Math.PI, 0), g.lineTo(w * 0.88, h), g.fill(), (g.fillStyle = '#a9b3b6'), g.fillRect(w * 0.36, h * 0.36, w * 0.28, h * 0.64), (g.strokeStyle = '#b08f5c'), (g.lineWidth = 4), g.beginPath(), g.arc(w / 2, h * 0.5, w * 0.46, Math.PI, 0), g.stroke(); }],
    parapet: [440, 30, (g, w, h) => { ground(g, w, h, '#ece8de'), (g.fillStyle = '#8f9a9f'); for (let x = 6; x < w; x += 14) g.beginPath(), g.arc(x, 16, 5, 0, 7), g.fill(); }],
    trilogy: [130, 76, (g, w, h) => { ground(g, w, h, '#16202b'); ['THE', 'TRILOGY', 'HOUSE'].forEach((t, k) => says(g, t, w / 2, 16 + 22 * k, w * 0.86, 'plain', 20, '#eef2f4')); }],
    gold: [210, 40, (g, w, h) => { ground(g, w, h, '#d3c49c'), (g.fillStyle = '#8f7a48'); for (let x = 50; x < 160; x += 24) g.fillRect(x, 8, 6, 24), g.fillRect(x, 26, 16, 6); }],
  },
  glows: [['T', 6.5, 1.6, 3.4, 2.4, 2.4, 2], ['T', 11.3, 1.5, 3, 2, 2, 1.7]],
};
const FLAT = 0xc9c9c4, white = { rail: 'wall', iron: 0xecebe6, cloth: 0xddd6c6, stripes: false };
const glassy = {
  name: 'tsimiski-smyrnis glassy', at: AT, seed: 24224, levels: 8, gf: 4.8, fh: 3.1, back: 1, first: 1, paint: FLAT, slab: [0.4, 0xeceae4], flats: white,
  ring: [[-10.1, -23.5, 0], [2.4, -37.4, 2], [11.4, -29.8, 0], [-0.9, -15.9, 1]], frames: { T: { wall: 3 } }, storeys: { 3: [[11.98, 'flats']] },
  plain: [['T', 0, null, -0.8, 4.8, 0, 0xc4c2bb]],
  panes: [['T', 0.4, 5.2, 0.1, 3.3, 0.05, BIG, CLOTHES, 3], ['T', 5.8, 7.2, 0, 2.7, 0.05, DOOR], ['T', 7.9, 11.4, 0.1, 3.2, 0.05, BIG, CLOTHES, 2]],
  boxes: [['T', 0, 11.98, 4.5, 4.82, 0, 1.1, 0xeceae4], ['T', 0.2, 5.4, 3.35, 4.2, 0, 0.12, 0xd6d5cf], ['T', 7.6, 11.7, 3.25, 4.2, 0, 0.12, 0xb8a98c], ['T', 7.5, 7.85, -0.4, 4.2, 0, 0.14, 0xb8a98c], ['T', 11.45, 11.8, -0.4, 4.2, 0, 0.14, 0xb8a98c]],
  boards: [['T', 1.6, 4, 3.55, 3.95, 0.14, 'lines', 0.2]], pictures: { lines: [240, 40, (g, w, h) => { ground(g, w, h, '#d6d5cf'), (g.fillStyle = '#6e6c66'); for (let x = 30; x < 200; x += 26) g.fillRect(x, 10, 6, 20), g.fillRect(x, 10, 16, 5); }] },
  glows: [['T', 2.8, 1.5, 3, 2.4, 2.1, 1.8], ['T', 9.6, 1.5, 3, 2, 2, 1.7]],
};
const celestino = {
  name: 'tsimiski-smyrnis celestino', at: AT, seed: 24225, levels: 8, gf: 4.8, fh: 3.1, back: 1, first: 1, paint: 0xd6d2c8, slab: [0.3, 0xdedad0], flats: { rail: 'bars', iron: 0xb9b8b2, cloth: 0xb99a6a, stripes: false },
  ring: [[-10.1, -23.5, 1], [-17.9, -30.1, 0], [-5.3, -44.3, 2], [2.4, -37.4, 0]], frames: { T: { wall: 0 } }, storeys: { 0: [[10.25, 'flats']] },
  plain: [['T', 0, null, -0.8, 4.8, 0, 0x2b2c2e]],
  panes: [['T', 0.6, 4.6, 0.1, 3.3, 0.05, BIG, CLOTHES, 2], ['T', 5, 9.4, 0.1, 3.3, 0.05, BIG, CLOTHES, 2]], boxes: [['T', 0, 10.22, 4.5, 4.82, 0, 1.1, 0xdedad0], ['T', 0.2, 9.9, 3.35, 4.45, 0, 0.14, 0x1e1f21]],
  boards: [['T', 0.6, 5, 3.42, 4.38, 0.16, 'name', 0.7]], pictures: { name: plate(440, 96, '#1e1f21', [['celestino', 0.48, 'round', 78, '#f1f1ef']]) }, glows: [['T', 2.6, 1.5, 3, 2.2, 2.1, 1.8], ['T', 7.2, 1.5, 3, 2.2, 2.1, 1.8]],
};

// ---- the grey flats with white balconies: Me & Joe, sugarcube, Missoni
const LEAD = 0x7f8385, joeWhite = { rail: 'wall', iron: 0xf0f0ed, cloth: false };
const joe = {
  name: 'tsimiski-smyrnis joe', at: AT, seed: 24218, levels: 8, gf: 4.8, fh: 3.1, back: 0, first: 1, paint: LEAD, slab: [0.5, 0xf0f0ed], flats: joeWhite,
  ring: [[-28.4, 7, 2], [-31.5, 4, 2], [-32.1, 0.3, 0], [-25.2, -7.6, 1], [-12.4, 3.3, 1], [-12.5, 6, 1], [-23, 16.9, 0]], frames: { T: { wall: 3 }, C: { wall: 4 }, S: { wall: 5 } },
  storeys: { 3: [[4.2, 'flats'], [10, 'flats', { rail: 'glass', iron: 0x5f7478 }], [12.6, 'flats'], [16.78, 'flats', { rail: 'glass', iron: 0x8a9698 }]], 4: [[2.65, 'blind']], 5: [[15.1, 'flats']] },
  plain: [['T', 0, null, -0.8, 4.8, 0, 0x55585a], ['C', 0, null, -0.8, 4.8, 0, 0x8b8a85], ['S', 0, null, -0.8, 4.8, 0, 0x6d6e6e]],
  panes: [['T', 0.5, 3.5, 0.2, 3, 0.05, BIG, CLOTHES, 2], ['T', 4.1, 7.1, 0.2, 3, 0.05, BIG, CLOTHES, 2], ['T', 7.7, 10, 0.2, 3.1, 0.05, BIG, CLOTHES, 2], ['T', 10.5, 13.2, 0.2, 3.1, 0.05, BIG, CLOTHES, 2], ['T', 13.9, 16.3, 0.2, 3, 0.05, BIG, SMALL, 2], ['C', 0.4, 2.3, 0.2, 3, 0.05, BIG, CLOTHES, 1], ['S', 0.6, 4.4, 0.2, 3, 0.05, BIG, OFFICE, 3], ['S', 5.2, 6.6, 0, 2.7, 0.05, DOOR], ['S', 7.4, 14.4, 0.2, 3, 0.05, BIG, CLOTHES, 5]],
  boxes: [
    ['T', 0, 3.8, 3.05, 4, 0, 0.14, 0xc9c1ae], ['T', 0, 0.4, -0.4, 3.05, 0, 0.14, 0xc9c1ae], ['T', 3.55, 3.95, -0.4, 3.05, 0, 0.14, 0xe4e2dc], ['T', 3.95, 7.4, 3.05, 4, 0, 0.14, 0x4a3524], ['T', 7.4, 13.5, 3.15, 4, 0, 0.14, 0x232527], ['T', 7.2, 7.6, -0.4, 3.15, 0, 0.14, 0xb9bab7], ['T', 10.05, 10.4, -0.4, 3.15, 0, 0.14, 0xb9bab7], ['T', 13.3, 13.7, -0.4, 4, 0, 0.14, 0x2f5fb0], ['T', 13.7, 16.7, 3, 4, 0, 0.3, 0x2f5fb0], ['T', 16.4, 16.8, -0.4, 4, 0, 0.14, 0x2f5fb0],
    // the concrete ribs under the balconies, that everybody sees who looks up
    ...up(8, (k) => [0.1, 3.4, 6.7, 10, 13.3, 16.5].map((u) => ['T', u, u + 0.22, 4.15 + 3.1 * k, 4.4 + 3.1 * k, 0, 1.15, 0xe6e6e2])),
  ],
  boards: [['T', 0.7, 3.2, 3.25, 3.8, 0.16, 'joe', 0.4], ['T', 4.1, 7.2, 3.2, 3.9, 0.16, 'sugar', 0.5], ['T', 11.1, 12.7, 3.4, 3.75, 0.16, 'missoni', 0.8]],
  pictures: { joe: plate(260, 56, '#c9c1ae', [['ME & JOE', 0.53, 'plain', 38, '#2c2a26']]), sugar: plate(320, 72, '#4a3524', [['sugarcube', 0.48, 'round', 56, '#e0a848']]), missoni: plate(180, 40, '#232527', [['MISSONI', 0.53, 'plain', 30, '#f3f3f1']]) },
  glows: [['T', 2, 1.5, 3, 2, 2.1, 1.8], ['T', 5.6, 1.5, 3, 2, 2.1, 1.9], ['T', 10.6, 1.5, 3, 2.8, 2.1, 1.8], ['S', 10, 1.5, 3, 2.8, 1.8, 1.4]],
};

export const PORTRAITS = { '23_27': { 24234: arches, 24224: glassy, 24225: celestino }, '23_28': { 21879: ochre, 23810: nike, 23823: minerva, 13875: long, 24218: joe } };
