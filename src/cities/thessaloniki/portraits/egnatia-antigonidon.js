// Εγνατία, Αντιγονιδών and Λέοντος Σοφού, measured on panoramas of 2026 (mapillary 2074558100163846, 1319516356930370, 1830686397934411, 2033669843921237, 910752804913555, 1587377852976633, 3466424246845341, 903184605719948, 1610038777326029, 2310353563068495, 1430016942143661, 1322469733282795).
// The game itself hangs the upright signs of KASTORIA and ΗΛΥΣΙΑ here (egnatia.js).
import { BIG, CAFE, CLOTHES, DOOR, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [-171, -691], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const roll = (col, line, paint) => [230, 190, (g, w, h) => { ground(g, w, h, col), paint?.(g, w, h), (g.fillStyle = line); for (let y = 5; y < h; y += 8) g.fillRect(0, y, w, 2); }];
/** Letters one under the other. */
const tower = (words, back, col, face = 'didot', size = 56) => [64, words.length * 62, (g, w, h) => { ground(g, w, h, back); [...words].forEach((c, k) => says(g, c, w / 2, (h * (k + 0.5)) / words.length, w * 0.9, face, size, col)); }];

// ---- Hotel Mandrino: a dark pier with its name between balconies of green glass
const M0 = 5.3, MH = 3.1, MT = M0 + 8 * MH, JADE = 0x9fc6bb;
const mandrino = {
  name: 'egnatia-antigonidon mandrino', at: AT, seed: 30157, levels: 9, gf: M0, fh: MH, back: 0, first: 12, paint: 0x77787a,
  ring: [[27.3, -22.2, 1], [34.3, -32, 0], [46.5, -23.7, 2], [47.2, -19.6, 2], [44.1, -16.1, 0], [31.7, -14.3, 1]], frames: { W: { wall: 0 }, S: { wall: 5 } }, storeys: { 0: [[12.04, 'blind']], 5: [[9.04, 'blind']] },
  plain: [['W', 0, null, -0.8, M0, 0, 0x3a3b3e], ['S', 0, null, -0.8, M0, 0, 0x3a3b3e]],
  panes: [
    ...up(8, (k) => [['W', 0.3, 11.6, M0 + MH * k + 0.1, M0 + MH * k + 2.6, 0.05, BIG, OFFICE, 7, k + 1], ['S', 5.2, 8.8, M0 + MH * k + 0.1, M0 + MH * k + 2.6, 0.05, BIG, OFFICE, 2, k + 1]]),
    ['W', 1, 5, 0.2, 3.2, 0.05, BIG, CAFE, 3], ['W', 6, 10.6, 0.2, 3.2, 0.05, BIG, CAFE, 3], ['S', 0.9, 4.2, 0.1, 3.2, 0.05, BIG, CAFE, 2], ['S', 5.3, 8.5, 0.2, 3.2, 0.05, BIG, CAFE, 2], ['S', 0.9, 4.2, 3.6, 4.9, 0.05, BIG, OFFICE, 2],
  ],
  boxes: [
    ['S', 0, 5, M0, MT + 1, 0, 0.7, 0x55575a], ['W', 11.4, 12.04, M0, MT + 1, 0, 0.7, 0x55575a], ...up(9, (k) => [['W', 0, 11.4, M0 + MH * k - 0.22, M0 + MH * k, 0, 1.3, 0xd3c4a4], ['S', 5, 9.04, M0 + MH * k - 0.22, M0 + MH * k, 0, 1.3, 0xd3c4a4]]),
    ...up(8, (k) => [3.8, 7.6].map((u) => ['W', u, u + 0.08, M0 + MH * k, M0 + MH * (k + 1) - 0.22, 0, 1.2, 0x6a6c70])), ['S', 0, 0.7, -0.8, M0, 0, 0.6, 0x9a9b9c], ['S', 4.4, 5, -0.8, M0, 0, 0.6, 0x9a9b9c], ['W', 11.4, 12.04, -0.8, M0, 0, 0.6, 0x9a9b9c],
  ],
  rails: up(8, (k) => [['W', 0.05, 11.4, M0 + MH * k, 1, 1.25, 'glass', JADE], ['S', 5, 9, M0 + MH * k, 1, 1.25, 'glass', JADE]]),
  boards: [['S', 1.7, 3.2, M0 + 1.4, MT - 0.4, 0.72, 'name', 0.6]],
  pictures: { name: tower('HOTEL MANDRINO', '#55575a', '#f0f1ef') },
  glows: [['S', 2.6, 1.6, 3.2, 2.6, 1.6, 1], ['W', 6, 1.6, 3.2, 4, 1.4, 1]],
};

// ---- the yellow flats with the painted shutters
const Y0 = 5.4, YH = 3.1, YEL = 0xe4d08e, RED = 0xa57b6e, WOOD = 0x6b4632;
const pairs = (f, u, y) => [[f, u - 0.75, u + 0.75, y, y + 1.5, 0, 0.07, WOOD], [f, u - 0.04, u + 0.04, y, y + 1.5, 0.07, 0.1, 0x4a2f20]];
const yellow = {
  name: 'egnatia-antigonidon yellow', at: AT, seed: 21825, levels: 7, gf: Y0, fh: YH, back: 0, first: 12, paint: YEL, worn: 0.15,
  ring: [[31.7, -14.3, 0], [41.1, -15.7, 2], [41.5, -9.4, 2], [52.5, -0.9, 0], [46.2, 8.8, 1], [30.8, -1.8, 1]], frames: { S: { wall: 4 }, W: { wall: 5 } }, storeys: { 4: [[18.7, 'blind']], 5: [[12.53, 'blind']] },
  plain: [['S', 0, null, -0.8, Y0, 0, 0xdcc276, 0.3], ['W', 0, null, -0.8, Y0, 0, 0xdcc276, 0.3]],
  panes: [
    ...up(6, (k) => [['S', 6, 9, Y0 + YH * k + 0.1, Y0 + YH * k + 2.4, 0.05, BIG, OFFICE, 2, k + 1], ['S', 12.4, 15.4, Y0 + YH * k + 0.1, Y0 + YH * k + 2.4, 0.05, BIG, OFFICE, 2, k + 1], ['W', 3.4, 5.8, Y0 + YH * k + 0.1, Y0 + YH * k + 2.4, 0.05, BIG, OFFICE, 2, k + 1]]),
    ['S', 0.6, 4.4, 0.1, 2.9, 0.05, BIG, CAFE, 2], ['W', 7, 11.8, 0.1, 2.9, 0.05, BIG, CAFE, 3], ['S', 0.7, 4.6, 3.8, 4.9, 0.05, BIG, OFFICE, 3], ['W', 6.6, 11.9, 3.8, 4.9, 0.05, BIG, OFFICE, 4], ['W', 3, 5.6, 3.8, 4.7, 0.05, BIG, SMALL, 3],
  ],
  boxes: [
    ...up(6, (k) => [...pairs('S', 2, Y0 + YH * k + 0.9), ...pairs('S', 3.9, Y0 + YH * k + 0.9), ...pairs('S', 17.2, Y0 + YH * k + 0.9), ...pairs('W', 1.5, Y0 + YH * k + 0.9), ...pairs('W', 8.4, Y0 + YH * k + 0.9), ...pairs('W', 10.8, Y0 + YH * k + 0.9), ['S', 5.6, 9.6, Y0 + YH * k - 0.15, Y0 + YH * k + 0.12, 0, 1.2, RED], ['S', 11.8, 15.8, Y0 + YH * k - 0.15, Y0 + YH * k + 0.12, 0, 1.2, RED], ['W', 3, 6.2, Y0 + YH * k - 0.15, Y0 + YH * k + 0.12, 0, 1.1, RED]]),
    ['S', 0, 18.7, Y0 + 6 * YH, Y0 + 6 * YH + 0.8, -0.3, 0.25, 0xeed996], ['W', 0, 12.53, Y0 + 6 * YH, Y0 + 6 * YH + 0.8, -0.3, 0.25, 0xeed996], ['S', 0, 18.7, 5.05, 5.3, 0, 0.5, 0xefe2b4], ['W', 0, 12.53, 5.05, 5.3, 0, 0.5, 0xefe2b4],
    ...[[0, 0.5], [4.5, 5], [7.5, 8.6], [11.5, 12]].map(([a, z]) => ['S', a, z, -0.8, 1.3, 0, 0.1, 0x42525f]), ['W', 11.9, 12.53, -0.8, 3.4, 0, 0.15, 0x2c2f33], ['S', 12, 15.3, 2.95, 3.9, 0, 0.25, 0x6d6b66], ['S', 15.5, 18.6, 2.95, 3.9, 0, 0.25, 0x85827b], ['W', 0, 2.6, -0.8, 3.4, 0, 0.1, 0x8a8c8c],
  ],
  rails: up(6, (k) => [['S', 5.6, 9.6, Y0 + YH * k + 0.12, 0.9, 1.15, 'bars', 0x5a4640], ['S', 11.8, 15.8, Y0 + YH * k + 0.12, 0.9, 1.15, 'bars', 0x5a4640], ['W', 3, 6.2, Y0 + YH * k + 0.12, 0.9, 1.05, 'bars', 0x5a4640]]),
  cloths: [['S', 0, 11.8, 3.65, 1.7, 0.55, 0xc9b691], ['W', 6.4, 12.5, 3.65, 2, 0.6, 0x6d6c68]],
  boards: [['S', 5.05, 7.45, 0, 2.9, 0.05, 'cloud', 0.03], ['S', 8.65, 11.45, 0, 2.9, 0.05, 'poet', 0.03], ['S', 12.05, 15.25, 0, 2.9, 0.05, 'moon', 0.03], ['S', 15.5, 18.6, 0, 2.9, 0.05, 'cat', 0], ['S', 12.1, 15.2, 3, 3.85, 0.27, 'union', 0.3], ['S', 15.6, 18.5, 3, 3.85, 0.27, 'tsele', 0.1], ['S', 6, 11, 3.15, 3.42, 0, 'vape', 0.05, 'cloth']],
  pictures: {
    // the painted shutters: a cloud with the number of the shop, a face with a moustache, a moon, a cat of straight lines
    cloud: roll('#2f7fc0', 'rgba(20,30,50,.22)', (g, w, h) => { (g.fillStyle = '#d9812b'), g.fillRect(0, h * 0.55, w * 0.55, h * 0.45), (g.fillStyle = '#c23c30'), g.fillRect(w * 0.55, h * 0.4, w * 0.45, h * 0.32), (g.fillStyle = '#eceae4'); for (const [x, y, r] of [[0.2, 0.2, 34], [0.45, 0.14, 42], [0.7, 0.24, 36], [0.4, 0.36, 38]]) g.beginPath(), g.arc(w * x, h * y, r, 0, 7), g.fill(); says(g, 'VAP', w * 0.42, h * 0.26, w * 0.6, 'fat', 50, '#c8372e'), says(g, '29', w * 0.42, h * 0.58, w * 0.5, 'fat', 66, '#c8372e'), says(g, 'STR', w * 0.45, h * 0.86, w * 0.5, 'fat', 36, '#f1ede2'); }),
    poet: roll('#c43a2f', 'rgba(20,30,50,.22)', (g, w, h) => { (g.fillStyle = '#2f7fc0'), g.fillRect(0, h * 0.62, w, h * 0.38), (g.fillStyle = '#eceae4'); for (const [x, y, r] of [[0.1, 0.2, 40], [0.3, 0.1, 36], [0.18, 0.42, 30]]) g.beginPath(), g.arc(w * x, h * y, r, 0, 7), g.fill(); (g.fillStyle = '#e0a067'), g.beginPath(), g.ellipse(w * 0.64, h * 0.4, 38, 52, 0, 0, 7), g.fill(), (g.fillStyle = '#1b1c22'), g.beginPath(), g.ellipse(w * 0.66, h * 0.13, 44, 20, 0, 0, 7), g.fill(), g.fillRect(w * 0.4, h * 0.72, w * 0.5, h * 0.28), g.fillRect(w * 0.53, h * 0.33, 14, 5), g.fillRect(w * 0.68, h * 0.33, 14, 5), (g.strokeStyle = '#1b1c22'), (g.lineWidth = 5), g.beginPath(), g.moveTo(w * 0.47, h * 0.43), g.quadraticCurveTo(w * 0.64, h * 0.58, w * 0.82, h * 0.43), g.stroke(), (g.fillStyle = '#c43a2f'), g.fillRect(w * 0.61, h * 0.72, 12, h * 0.28); }),
    moon: roll('#2e2f33', 'rgba(0,0,0,.35)', (g, w, h) => { (g.fillStyle = '#e2b92f'), g.beginPath(), g.arc(w * 0.36, h * 0.45, 52, 0, 7), g.fill(), (g.fillStyle = '#2e2f33'), g.beginPath(), g.arc(w * 0.48, h * 0.38, 45, 0, 7), g.fill(), (g.fillStyle = '#77787c'), g.beginPath(), g.ellipse(w * 0.66, h * 0.36, 18, 25, 0, 0, 7), g.fill(), g.beginPath(), g.moveTo(w * 0.46, h), g.quadraticCurveTo(w * 0.66, h * 0.35, w * 0.9, h), g.fill(); }),
    cat: roll('#8b8983', '#6d6b66', (g, w, h) => { (g.fillStyle = '#e4e3de'), (g.strokeStyle = '#1e1f22'), (g.lineWidth = 5), g.beginPath(); [[0.22, 0.25], [0.4, 0.4], [0.62, 0.4], [0.8, 0.25], [0.76, 0.66], [0.51, 0.9], [0.26, 0.66]].forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](w * x, h * y)); g.closePath(), g.fill(), g.moveTo(w * 0.4, h * 0.4), g.lineTo(w * 0.51, h * 0.9), g.lineTo(w * 0.62, h * 0.4), g.moveTo(w * 0.26, h * 0.66), g.lineTo(w * 0.76, h * 0.66), g.stroke(); }),
    tsele: plate(320, 82, '#b5b2ab', [['ΤΣΕΛΕΠΙΔΗΣ', 0.5, 'wide', 40, '#4b4a48']]), union: plate(320, 86, '#6d6b66', [['UnionGold', 0.52, 'round', 48, '#eceae2']]), vape: plate(420, 26, '#c9b691', [['VAPE 29 STR', 0.54, 'plain', 22, '#b23a2c']]),
  },
  glows: [['S', 2.5, 1.5, 3, 2.6, 1.8, 1.2], ['W', 9.4, 1.6, 3, 3, 1.7, 1.2]],
};

// ---- the pink hotel at the corner of Αντιγονιδών, and its yellow and red neighbour
const I0 = 6, IH = 3.35, PINK = 0xc79d92, PALE = 0xdcd8d0, IRON = 0x33302f;
const french = (f, a, z, y, o = 0) => [[f, a, z, y, y + 2.35, o, o + 0.07, 0xe9e8e4], ...up(Math.round((z - a) / 0.65) - 1, (k) => [[f, a + 0.65 * (k + 1) - 0.02, a + 0.65 * (k + 1) + 0.02, y, y + 2.35, o + 0.07, o + 0.09, 0xb5b3ad]])];
const ilios = {
  name: 'egnatia-antigonidon ilios', at: AT, seed: 15057, levels: 7, gf: I0, fh: IH, back: 0, first: 12, paint: PINK, worn: 0.15,
  ring: [[-1.9, -31.1, 1], [-11.4, -27.7, 1], [-23.3, -35.5, 0], [-15.2, -47.2, 2], [-13.6, -46.1, 2], [-12.7, -47.2, 2], [-9.6, -45.3, 2], [-8.3, -47.2, 2], [-4.2, -44.6, 0], [-4.2, -41, 0], [-2.2, -40.9, 0], [-2, -37.5, 0], [-2.9, -37.3, 0]], frames: { C: { wall: 0 }, S: { wall: 1 } }, storeys: { 0: [[10.09, 'blind']], 1: [[14.23, 'blind']] },
  plain: [['S', 0, 8.6, -0.8, I0, 0, 0x4a4643, 0.3], ['S', 8.6, null, -0.8, I0, 0, 0xdedbd2, 0.2], ['C', 0, null, -0.8, I0, 0, 0xdedbd2, 0.2]],
  panes: [['S', 0.4, 3.6, 0.2, 2.8, 0.05, BIG, SMALL, 2], ['S', 5, 7.6, 0.3, 2.7, 0.05, BIG, CLOTHES, 2], ['S', 8, 8.6, 0, 2.6, 0.05, DOOR], ['S', 9.1, 10.8, 1.2, 2.7, 0.2, BIG, CAFE, 1], ['S', 11.3, 13.8, 1.2, 2.7, 0.2, BIG, CAFE, 2], ['C', 0.6, 2.4, 1.2, 2.7, 0.2, BIG, CAFE, 1], ['C', 2.9, 6.2, 0.1, 2.8, 0.05, BIG, CAFE, 2], ['C', 6.6, 9.8, 0.1, 2.8, 0.05, BIG, CAFE, 2]],
  boxes: [
    ...up(6, (k) => { const y = I0 + IH * k; return [...french('S', 1, 2.3, y + 0.12), ...french('S', 4.4, 5.7, y + 0.12), ...french('S', 7.4, 8.7, y + 0.12), ...french('S', 11.4, 12.7, y + 0.12), ...french('C', 1, 2.3, y + 0.12), ...french('C', 4.3, 5.6, y + 0.12), ...french('C', 7.6, 8.9, y + 0.12),
      ['S', 0.5, 2.9, y - 0.12, y + 0.1, 0, 0.95, PALE], ['S', 3.7, 9.4, y - 0.12, y + 0.1, 0, 1.1, PALE], ['S', 10.8, 13.4, y - 0.12, y + 0.1, 0, 0.95, PALE], ...(k < 3 ? [[0.6, 2.7], [3.9, 6], [7.2, 9.3]] : [[0.5, 9.5]]).map(([a, z]) => ['C', a, z, y - 0.12, y + 0.1, 0, 1.1, PALE])]; }),
    ['S', 0, 14.23, I0 + 6 * IH, I0 + 6 * IH + 0.6, -0.3, 0.5, 0xe0dcd3], ['C', 0, 10.09, I0 + 6 * IH, I0 + 6 * IH + 0.6, -0.3, 0.5, 0xe0dcd3], ['S', 0, 14.23, I0 - 0.5, I0 - 0.3, 0, 0.35, PALE], ['C', 0, 10.09, I0 - 0.5, I0 - 0.3, 0, 0.35, PALE],
    // the iron canopy over the cafe
    ['S', 0, 15, 4.5, 4.62, 0, 1.6, IRON], ['C', -0.8, 10.09, 4.5, 4.62, 0, 1.6, IRON], ['S', 8.8, 14.23, -0.8, 1.15, 0, 0.25, 0xd9d6cd], ['C', 0, 2.6, -0.8, 1.15, 0, 0.25, 0xd9d6cd], ['S', 4.1, 4.9, -0.8, 3.9, 0, 0.2, 0x1f6fb0], ['S', 4.1, 7.8, 2.9, 3.9, 0, 0.22, 0x1f6fb0],
    ['S', 14.05, 14.23, I0, I0 + 6 * IH, 0.15, 0.3, 0x5d6b86],
  ],
  rails: up(6, (k) => { const y = I0 + IH * k + 0.1; return [['S', 0.5, 2.9, y, 0.95, 0.9, 'ornate', IRON], ['S', 3.7, 9.4, y, 0.95, 1.05, 'bars', IRON], ['S', 10.8, 13.4, y, 0.95, 0.9, 'ornate', IRON], ...(k < 3 ? [[0.6, 2.7], [3.9, 6], [7.2, 9.3]] : [[0.5, 9.5]]).map(([a, z]) => ['C', a, z, y, 0.95, 1.05, k < 3 ? 'ornate' : 'bars', IRON])]; }),
  cloths: [['S', 8.7, 14.2, 3.9, 1.9, 0.7, 0x6b6863], ['C', 0, 10.05, 3.9, 2.3, 0.8, 0x6b6863]],
  boards: [['S', 13.45, 14.15, I0 + 0.4, I0 + 6 * IH - 0.6, 0.35, 'ilios', 0.8], ['C', 0.05, 0.75, I0 + 0.4, I0 + 6 * IH - 0.6, 0.35, 'ilios', 0.8], ['S', 9.1, 10.8, 0.4, 0.95, 0.27, 'polis', 0.2], ['S', 11.3, 13.8, 0.4, 0.8, 0.27, 'menu', 0.2], ['C', 0.6, 2.4, 0.4, 0.95, 0.27, 'polis', 0.2], ['S', 4.95, 7.7, 2.95, 3.85, 0.24, 'blue', 0.3], ['S', 0.4, 3.4, 2.95, 3.7, 0.1, 'gold', 0.4]],
  pictures: {
    ilios: tower('HOTEL ILIOS', '#c79d92', '#2c4f96', 'plain', 60), polis: plate(180, 58, '#cfc8b8', [['POLIS', 0.54, 'slab', 32, '#2b2a28']]), menu: [220, 36, (g, w, h) => { ground(g, w, h, '#8e2f2a'), (g.fillStyle = '#e8d9c8'), g.fillRect(w * 0.12, 15, w * 0.76, 6); }],
    blue: [240, 78, (g, w, h) => { ground(g, w, h, '#1f6fb0'), (g.fillStyle = '#e8eef4'), g.fillRect(w * 0.08, 18, w * 0.5, 14), g.fillRect(w * 0.08, 44, w * 0.36, 10), (g.fillStyle = '#e8d23c'), g.beginPath(), g.arc(w * 0.82, h / 2, 24, 0, 7), g.fill(); }],
    gold: [240, 60, (g, w, h) => { ground(g, w, h, '#d98a24'), (g.fillStyle = '#f4e3b8'), g.beginPath(), g.arc(w * 0.5, h / 2, 22, 0, 7), g.fill(), (g.fillStyle = '#5a3410'), g.fillRect(w * 0.06, 24, w * 0.28, 10), g.fillRect(w * 0.66, 24, w * 0.28, 10); }],
  },
  glows: [['S', 11.6, 1.6, 3.2, 3, 1.8, 1], ['C', 5.2, 1.8, 3.2, 4.4, 1.8, 1]],
};
const R0 = 5, RH = 3.35, LEMON = 0xe2cf94, BRICK = 0xa06250;
const bays = { S: [[1.3, 2.9], [4.2, 7.4], [8.7, 10.3]], E: [[1.2, 2.6], [4.4, 7.2], [9, 10.4]] };
const lemon = {
  name: 'egnatia-antigonidon lemon', at: AT, seed: 15056, levels: 7, gf: R0, fh: RH, back: 0, first: 12, paint: LEMON, worn: 0.15,
  ring: [[15.8, -43.8, 1], [9, -34.4, 1], [-1.9, -31.1, 0], [-2.9, -37.3, 0], [-2, -37.5, 0], [-2.2, -40.9, 0], [-4.2, -41, 0], [-4.2, -44.6, 2], [-1.8, -51.6, 2], [-0.4, -51, 2], [1.3, -53.1, 2], [3.1, -52.2, 2], [4.2, -54.2, 0]], frames: { E: { wall: 0 }, S: { wall: 1 } }, storeys: { 0: [[11.6, 'blind']], 1: [[11.39, 'blind']] },
  plain: [['S', 0, null, -0.8, R0, 0, 0x45423f, 0.2], ['E', 0, null, -0.8, R0, 0, 0x45423f, 0.2]],
  panes: [...['S', 'E'].flatMap((f) => up(6, (k) => bays[f].map(([a, z]) => [f, a, z, R0 + RH * k + (k ? 0.12 : 0.5), R0 + RH * k + 2.5, 0.05, BIG, OFFICE, z - a > 2 ? 2 : 1, k + 1]))), ...['S', 'E'].flatMap((f) => [[f, 0.5, 3.4, 0.1, 3, 0.05, BIG, CAFE, 2], [f, 4, 7.4, 0.1, 3, 0.05, BIG, CAFE, 2], [f, 8, 10.9, 0.1, 3, 0.05, BIG, CAFE, 2]])],
  boxes: ['S', 'E'].flatMap((f) => [
    ...up(6, (k) => bays[f].map(([a, z]) => (k ? [f, a - 0.45, z + 0.45, R0 + RH * k - 0.15, R0 + RH * k + (k > 2 ? 0.45 : 0.1), 0, 1.05, BRICK] : [f, a - 0.45, z + 0.45, R0 + 0.2, R0 + 0.45, 0, 0.35, BRICK]))),
    ...[[3.2, 3.9], [7.7, 8.4]].map(([a, z]) => [f, a, z, R0 + 0.7, R0 + 2.4, 0, 0.06, BRICK]), [f, 0, f === 'S' ? 11.39 : 11.6, R0 + RH - 0.55, R0 + RH - 0.35, 0, 0.25, 0xf0e4bc], [f, 0, f === 'S' ? 11.39 : 11.6, R0 + 6 * RH - 0.1, R0 + 6 * RH + 0.2, 0, 0.9, BRICK], [f, 0, f === 'S' ? 11.39 : 11.6, R0 + 6 * RH + 0.2, R0 + 6 * RH + 1, -0.3, 0.6, LEMON], [f, 0, f === 'S' ? 11.39 : 11.6, 3.9, 4.05, 0, 1.3, 0x26241f],
    ...[3.5, 7.5].map((u) => [f, u, u + 0.4, -0.4, 3.9, 0, 0.2, 0x9a958a]),
  ]),
  rails: ['S', 'E'].flatMap((f) => up(5, (n) => bays[f].map(([a, z]) => [f, a - 0.45, z + 0.45, R0 + RH * (n + 1) + (n > 1 ? 0.45 : 0.1), n > 1 ? 0.5 : 0.95, 1, n > 1 ? 'bars' : 'ornate', 0x2e2b2a]))),
  cloths: [['S', 0.1, 7.6, 3.85, 1.8, 0.7, 0xbdb8ab], ['S', 7.7, 11.3, 3.85, 1.6, 0.6, 0x4f6b5a], ['E', 0.2, 11, 3.85, 1.6, 0.6, 0x4f6b5a]],
  boards: ['S', 'E'].flatMap((f) => bays[f].map(([a, z]) => [f, a - 0.1, z + 0.1, R0 + 2.35, R0 + 2.95, 0.08, z - a > 2 ? 'arch' : 'arc', 0])),
  pictures: Object.fromEntries([['arch', 180], ['arc', 90]].map(([n, q]) => [n, [q, 40, (g, w, h) => { ground(g, w, h, '#e2cf94'), (g.fillStyle = '#a06250'), g.beginPath(), g.ellipse(w / 2, h, w / 2, h * 0.95, 0, Math.PI, 0), g.fill(), (g.fillStyle = '#5b6f78'), g.beginPath(), g.ellipse(w / 2, h, w / 2 - 7, h * 0.75, 0, Math.PI, 0), g.fill(); }]])),
  glows: [['S', 5.6, 1.6, 3, 4, 1.7, 1], ['E', 5.6, 1.6, 3, 4, 1.5, 1]],
};

// ---- across Εγνατία: the grey corner house of Λέοντος Σοφού
const L0 = 7.2, LH = 4, ASH = 0xbdbab2, LT = L0 + 3 * LH, DARK = 0x3f464d, STONE = 0x8d8a84;
const old = { S: [1.3, 4, 6.7, 9.4, 12.2], W: [1.5, 4.3, 7.4, 10.4, 13.4] }, long = { S: 14.81, W: 15.21 };
const corner = {
  name: 'egnatia-antigonidon corner', at: AT, seed: 19024, levels: 4, gf: L0, fh: LH, back: 0, first: 12, paint: ASH, worn: 0.45,
  ring: [[-18.9, 25.9, 0], [-31.6, 17, 1], [-22.8, 4.6, 1], [-10.6, 13, 0]], frames: { W: { wall: 1 }, S: { wall: 2 } }, storeys: { 1: [[15.21, 'blind']], 2: [[14.81, 'blind']] },
  plain: [['S', 0, null, -0.8, L0, 0, STONE, 0.4], ['W', 0, null, -0.8, L0, 0, STONE, 0.4]],
  panes: [
    ...['S', 'W'].flatMap((f) => old[f].map((u) => [f, u - 0.95, u + 0.95, 4.6, 6.3, 0.05, BIG, OFFICE, 2])), ['S', 0.4, 2.8, 0.1, 2.6, 0.05, BIG, SMALL, 2], ['S', 3.4, 5.5, 0.1, 2.9, 0.05, BIG, CLOTHES, 1], ['S', 6, 8, 0.1, 2.9, 0.05, BIG, SMALL, 1], ['S', 8.8, 14.2, 0.1, 2.9, 0.05, BIG, CAFE, 3], ['W', 0.5, 6.4, 0.1, 2.9, 0.05, BIG, CAFE, 4], ['W', 7.2, 8.4, 0, 2.8, 0.05, DOOR], ['W', 9.2, 14.4, 0.2, 2.9, 0.05, BIG, SMALL, 3],
  ],
  boxes: ['S', 'W'].flatMap((f) => [
    ...up(3, (k) => old[f].flatMap((u) => [[f, u - 0.6, u + 0.6, L0 + LH * k + 0.3, L0 + LH * k + 3, 0, 0.07, DARK], [f, u - 0.02, u + 0.02, L0 + LH * k + 0.3, L0 + LH * k + 3, 0.07, 0.1, 0x23282d], [f, u - 0.85, u + 0.85, L0 + LH * k + 3.1, L0 + LH * k + 3.35, 0, 0.25, 0xd3d0c8], [f, u - 1, u + 1, L0 + LH * k, L0 + LH * k + 0.2, 0, 0.8, 0xa19d95]])),
    // rosy panels under the cornice, between the windows of the top storey
    ...old[f].slice(1).map((u, n) => { const m = (u + old[f][n]) / 2; return [f, m - 0.45, m + 0.45, L0 + 2 * LH + 1.4, L0 + 2 * LH + 3, 0, 0.06, 0xc29a90]; }), ...old[f].slice(1).flatMap((u, n) => { const m = (u + old[f][n]) / 2; return [[f, m - 0.3, m + 0.3, L0 + 0.2, L0 + 2 * LH + 1, 0, 0.14, 0xcfccc4]]; }),
    [f, 0, long[f], L0 - 0.3, L0, 0, 0.45, 0xa39f97], [f, 0, long[f], LT - 0.35, LT + 0.05, 0, 0.9, 0x9c988f], [f, 0, long[f], LT + 0.05, LT + 0.7, -0.3, 0.1, 0xaaa69d], [f, 0, long[f], 3.95, 4.2, 0, 0.5, 0x55524e],
  ]),
  // the bays stand out in a round, with the cornice above them
  rounds: [['S', 1.3, -0.3, 1.5, L0, LT, ASH, -60, 60], ['W', 13.4, -0.3, 1.5, L0, LT, ASH, -60, 60], ['S', 1.3, -0.3, 2.2, LT - 0.3, LT + 0.1, 0x9c988f, -90, 90], ['W', 13.4, -0.3, 2.2, LT - 0.3, LT + 0.1, 0x9c988f, -90, 90], ...up(3, (k) => [['S', 1.3, -0.3, 1.56, L0 + LH * k + 0.3, L0 + LH * k + 3, DARK, -22, 22], ['W', 13.4, -0.3, 1.56, L0 + LH * k + 0.3, L0 + LH * k + 3, DARK, -22, 22]])],
  rails: ['S', 'W'].flatMap((f) => up(3, (k) => old[f].map((u) => [f, u - 1, u + 1, L0 + LH * k + 0.2, 0.95, 0.77, 'ornate', 0x2b2c2e]))),
  cloths: [['S', 8.5, 14.7, 3.9, 2, 0.9, 0x3b3937], ['W', 0.2, 6.8, 3.9, 2, 0.9, 0x3b3937], ['S', 3.2, 5.7, 3.9, 1, 0.8, 0xdedcd6]],
  boards: [['S', 0.2, 3, 2.75, 3.75, 0.1, 'case', 0.6], ['S', 11.4, 12.5, 4.9, 6, 0.3, 'clock', 0.4], ['S', 8.8, 11.2, 4.3, 4.6, 0.55, 'red', 1.3]],
  pictures: {
    case: plate(300, 106, '#2c2c30', [['in’case', 0.48, 'round', 66, '#eeeeec']]), red: [200, 26, (g, w, h) => { ground(g, w, h, '#1c0808'), (g.fillStyle = '#ff3c2c'); for (let k = 0; k < 12; k++) g.fillRect(8 + k * 16, 7, k % 3 ? 10 : 5, 12); }],
    clock: [110, 110, (g, w, h) => { ground(g, w, h, '#8d8a84'), (g.fillStyle = '#d9763a'), g.beginPath(), g.arc(w / 2, h / 2, 52, 0, 7), g.fill(), (g.fillStyle = '#2a211c'), g.beginPath(), g.arc(w / 2, h / 2, 43, 0, 7), g.fill(), (g.fillStyle = '#efe2cc'), g.beginPath(), g.ellipse(w / 2, h * 0.54, 23, 14, 0, 0, 7), g.fill(); }],
  },
  glows: [['S', 11.6, 1.6, 3.2, 4.4, 1.8, 1.1], ['W', 3.4, 1.6, 3.2, 4, 1.6, 1.1], ['S', 1.6, 1.3, 2.9, 1.8, 1.7, 1.6]],
};

// ---- the old hotel with its name on the attic
const E0 = 4.9, EH = 3.8, GREY = 0xc6c0b0, CORN = 0x9d978a, ET = E0 + 4 * EH, COL = [2.2, 6.1, 9.2, 13.1];
const attic = {
  name: 'egnatia-antigonidon attic', at: AT, seed: 18900, levels: 5, gf: E0, fh: EH, back: 0, first: 12, paint: GREY, worn: 0.35,
  ring: [[-2.8, 29, 2], [-15.4, 20.4, 0], [-10.6, 13, 1], [2.1, 21.6, 0]], frames: { S: { wall: 2 } }, storeys: { 2: [[15.34, 'blind']] },
  plain: [['S', 0, null, -0.8, E0, 0, 0x8b877f, 0.3]],
  panes: [
    ...up(4, (k) => COL.map((u, n) => ['S', u - (n % 3 ? 0.95 : 0.6), u + (n % 3 ? 0.95 : 0.6), E0 + EH * k + 0.4, E0 + EH * k + 2.9, k && k < 3 && n % 3 ? 0.36 : 0.09, BIG, OFFICE, n % 3 ? 2 : 1, k + 1])),
    ['S', 0.6, 3.6, 0.2, 2.8, 0.05, BIG, CLOTHES, 2], ['S', 4.4, 6.8, 0.1, 2.8, 0.05, BIG, CLOTHES, 2], ['S', 7.7, 10.4, 0.1, 2.8, 0.05, BIG, CLOTHES, 2], ['S', 11.4, 13.8, 0.1, 2.8, 0.05, BIG, CLOTHES, 2],
  ],
  boxes: [
    ['S', 4.7, 10.6, E0 + EH, E0 + 3 * EH, 0, 0.3, 0xc99a72], ...[4.5, 7.45, 10.4].map((u) => ['S', u, u + 0.45, E0, E0 + 3 * EH, 0, 0.42, 0xd6d1c3]), ...[0.05, 14.7].map((u) => ['S', u, u + 0.6, E0, ET, 0, 0.3, 0xd6d1c3]), ...[3.6, 11.1].map((u) => ['S', u, u + 0.6, E0 + 3 * EH, ET, 0, 0.3, 0xd6d1c3]),
    ['S', 0, 15.34, E0 - 0.35, E0, 0, 1.4, 0x3a3734], ['S', 0, 15.34, E0 + 3 * EH - 0.3, E0 + 3 * EH + 0.1, 0, 1.1, CORN], ['S', 0, 15.34, E0 + 3 * EH - 0.6, E0 + 3 * EH - 0.3, 0, 0.6, 0xb3ad9f], ['S', 0, 15.34, ET - 0.2, ET + 0.1, 0, 0.5, CORN], ['S', 0, 4.2, ET + 0.1, ET + 1.1, -0.4, 0.15, GREY], ['S', 11.1, 15.34, ET + 0.1, ET + 1.1, -0.4, 0.15, GREY], ['S', 4.2, 11.1, ET + 0.1, ET + 0.9, -0.4, 0.3, 0xd0cabb],
    ...up(3, (k) => COL.map((u, n) => ['S', u - (n % 3 ? 1.2 : 0.95), u + (n % 3 ? 1.2 : 0.95), E0 + EH * k + 0.15, E0 + EH * k + 0.35, 0, n % 3 ? 1 : 0.7, 0xb3ad9f])),
    ...[0.1, 3.9, 7.1, 10.7, 14.4].map((u) => ['S', u, u + 0.5, -0.8, E0 - 0.35, 0, 0.25, 0xaaa69c]),
  ],
  rails: up(3, (k) => COL.map((u, n) => ['S', u - (n % 3 ? 1.2 : 0.95), u + (n % 3 ? 1.2 : 0.95), E0 + EH * k + 0.35, 0.9, n % 3 ? 0.96 : 0.66, 'ornate', 0x2c2a29])),
  cloths: [['S', 11, 14.3, 4.1, 1.2, 0.8, 0x3f6358]],
  boards: [['S', 5, 10.3, ET + 0.15, ET + 0.85, 0.32, 'hotel', 0.3], ['S', 7.8, 10.3, 2.95, 3.45, 0.12, 'red', 1.4], ['S', 0.7, 3.8, 3, 3.9, 0.1, 'papa', 0.1], ['S', 7.8, 10.3, 2.3, 2.92, 0.12, 'papa', 0.1]],
  pictures: { hotel: plate(300, 42, '#c2bcad', [['H O T E L', 0.54, 'slab', 36, '#4a4640']]), red: [180, 36, (g, w, h) => { ground(g, w, h, '#2a0808'), (g.fillStyle = '#ff4a38'); for (let k = 0; k < 10; k++) g.fillRect(9 + k * 17, 10, k % 4 === 3 ? 6 : 12, 16); }], papa: plate(230, 58, '#4a4744', [['ΠΑΠΑΠΟΣΤΟΛΟΥ', 0.54, 'plain', 32, '#e6e2d8']]) },
  glows: [['S', 5.6, 1.4, 3, 2.6, 1.6, 1.4], ['S', 11, 1.4, 3, 3.4, 1.6, 1.4]],
};

// ---- the low white house, which leaves the painted side of the curtain shop free
const W0 = 5.6, WH = 3.3, CHALK = 0xd6d1c4;
const low = {
  name: 'egnatia-antigonidon low', at: AT, seed: 18834, levels: 3, gf: W0, fh: WH, back: 0, first: 12, paint: CHALK, worn: 0.5,
  ring: [[12.9, 29, 0], [4.1, 41.1, 2], [9, 44.5, 0], [0.6, 56.4, 1], [-11, 48.4, 0], [-3.9, 37.9, 2], [-1.4, 39.6, 2], [2.9, 33, 2], [-2.8, 29, 0], [2.1, 21.6, 1]], frames: { S: { wall: 9 } }, storeys: { 9: [[13.09, 'blind']] },
  plain: [['S', 0, null, -0.8, W0, 0, 0xa8a297, 0.4]],
  panes: [...up(2, (k) => [2.2, 5.2, 8.1, 11].map((u) => ['S', u - 0.6, u + 0.6, W0 + WH * k + 0.2, W0 + WH * k + 2.5, 0.05, BIG, OFFICE, 1, k + 1])), ['S', 0.8, 4.6, 0.1, 2.8, 0.05, BIG, SMALL, 2], ['S', 5.8, 7.2, 0, 2.7, 0.05, DOOR], ['S', 8, 12.5, 0.2, 2.8, 0.05, BIG, CLOTHES, 3]],
  boxes: [...up(2, (k) => [2.2, 5.2, 8.1, 11].flatMap((u) => [['S', u - 1, u + 1, W0 + WH * k, W0 + WH * k + 0.18, 0, 0.7, 0xb9b3a6], ['S', u - 0.85, u + 0.85, W0 + WH * k + 2.55, W0 + WH * k + 2.75, 0, 0.18, 0xe4e0d6]])), ['S', 0, 13.09, W0 + 2 * WH, W0 + 2 * WH + 0.3, 0, 0.5, 0xc3bdb0], ['S', 0, 13.09, W0 + 2 * WH + 0.3, W0 + 2 * WH + 1.1, -0.3, 0.05, 0xd0cbbe], ['S', 0, 13.09, W0 - 0.3, W0, 0, 0.5, 0xb9b3a6]],
  rails: up(2, (k) => [2.2, 5.2, 8.1, 11].map((u) => ['S', u - 1, u + 1, W0 + WH * k + 0.18, 0.95, 0.67, 'ornate', 0x2b2a29])),
  cloths: [['S', 0.1, 4.9, 4.6, 1.9, 1.3, 0x8f8c85], ['S', 5, 13, 4.6, 1.9, 1.3, 0xb7b4ad]],
  boards: [['S', 5.05, 5.45, 0.7, 2.7, 0.08, 'red', 1.3], ['S', 0.2, 0.6, 0.7, 2.7, 0.08, 'red', 1.3]],
  pictures: { red: [36, 180, (g, w, h) => { ground(g, w, h, '#2a0808'), (g.fillStyle = '#ff4030'); for (let k = 0; k < 7; k++) g.fillRect(9, 10 + k * 24, 18, k % 3 ? 14 : 6); }] },
  glows: [['S', 3, 1.4, 3, 2.6, 1.5, 1.5], ['S', 10.2, 1.4, 3, 3, 1.5, 1.5]],
};

// ---- the curtain shop: seven red storeys with a white fringe, barrels at the edge, discs on its side
const K0 = 5, KH = 2.95, KT = K0 + 7 * KH, ROSE = 0x9c6058, MILK = 0xe2dcd2;
const curtains = {
  name: 'egnatia-antigonidon curtains', at: AT, seed: 18833, levels: 8, gf: K0, fh: KH, back: 0, first: 12, paint: MILK, worn: 0.2,
  ring: [[13.9, 45.8, 2], [5.1, 39.7, 0], [15, 26, 1], [24.4, 32.2, 0]], frames: { S: { wall: 2 }, W: { wall: 1 } }, storeys: { 1: [[16.9, 'blind']], 2: [[11.26, 'blind']] },
  plain: [['S', 0, null, -0.8, K0, 0, 0x231a1a]],
  panes: [['S', 0.4, 5.2, 0.1, 2.9, 0.05, BIG, CLOTHES, 3], ['S', 6, 10.8, 0.1, 2.9, 0.05, BIG, CLOTHES, 3], ...up(4, (k) => [['W', 7.5, 8.7, K0 + KH * (k + 3) + 0.6, K0 + KH * (k + 3) + 2.2, 0.05, BIG, OFFICE, 1, k + 4]])],
  boxes: [['S', 0, 11.26, 3.1, 4.8, 0, 1.6, 0x2a1e1e], ...up(7, (k) => [['S', 0, 11.26, K0 + KH * (k + 1) - 0.35, K0 + KH * (k + 1) + 0.1, 0, 0.5, MILK]]), ['S', 0, 0.4, K0, KT, 0, 0.5, MILK], ['S', 10.85, 11.26, K0, KT, 0, 0.5, MILK]],
  rounds: up(7, (k) => [['S', 10.6, 0.75, 0.5, K0 + KH * k + 0.9, K0 + KH * k + 2, 0xd9d2c6]]),
  boards: [
    ...up(7, (k) => [['S', 0.4, 10.85, K0 + KH * k + 0.1, K0 + KH * (k + 1) - 0.35, 0.06, 'fringe', 0.02]]), ...up(4, (k) => [2, 10.2].map((u) => ['W', u, u + 2.6, K0 + KH * (k + 3) + 0.15, K0 + KH * (k + 3) + 2.75, 0.05, 'disc', 0])),
    ['S', 0.1, 5.4, 4.85, 6.4, 1.62, 'sign', 0.6], ['S', 5.6, 6.8, 3.4, 4.6, 1.63, 'round', 0.4], ['S', 0.3, 5.4, 3.5, 4.3, 1.63, 'firm', 0.3],
  ],
  pictures: {
    fringe: [320, 78, (g, w, h) => { ground(g, w, h, '#8f665e'), (g.fillStyle = '#e8e2d8'), g.fillRect(0, 0, w, 8); for (let k = 0; k < 10; k++) (g.fillStyle = '#5b3430'), g.beginPath(), g.arc(16 + k * 32, 26, 15, Math.PI, 0), g.fill(), (g.strokeStyle = '#e8e2d8'), (g.lineWidth = 7), g.beginPath(), g.arc(16 + k * 32, 24, 14, Math.PI, 0), g.stroke(); (g.strokeStyle = 'rgba(80,40,36,.35)'), (g.lineWidth = 1); for (let y = 34; y < h; y += 6) g.beginPath(), g.moveTo(0, y), g.lineTo(w, y), g.stroke(); }],
    disc: [100, 100, (g, w, h) => { ground(g, w, h, '#e2dcd2'), (g.fillStyle = '#96685b'), g.beginPath(), g.arc(w / 2, h / 2, 47, 0, 7), g.fill(); }],
    firm: plate(420, 66, '#2a1e1e', [['ΔΗΜΗΤΡΙΑΔΗΣ Α.Ε.', 0.52, 'plain', 42, '#e4ddd2']]), sign: plate(460, 134, '#a5342a', [['ΚΟΥΡΤΙΝΕΣ', 0.52, 'fat', 84, '#f2cf3c']]), round: [110, 110, (g, w, h) => { ground(g, w, h, '#2a1e1e'), (g.fillStyle = '#e8ded0'), g.beginPath(), g.arc(w / 2, h / 2, 52, 0, 7), g.fill(), (g.fillStyle = '#c2502c'), g.beginPath(), g.moveTo(w / 2, 16), g.lineTo(w * 0.8, h * 0.76), g.lineTo(w * 0.2, h * 0.76), g.fill(); }],
  },
  glows: [['S', 5.6, 1.4, 2.9, 4.6, 1.9, 1.7]],
};

export const PORTRAITS = { '20_24': { 30157: mandrino, 21825: yellow, 15057: ilios, 15056: lemon, 19024: corner, 18900: attic, 18834: low, 18833: curtains } };
