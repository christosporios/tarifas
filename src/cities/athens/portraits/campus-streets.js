// Houses on the streets round the two campuses of Ζωγράφου and Ιλίσια: Εθνικής Αντιστάσεως and Ταξίλου by the fence of Πανεπιστημιούπολη, Κουσίδη from Πολυτεχνειούπολη to the other gate, Κρήτης at its corner with Χρυσανθέμων,
// and the first houses of Καισαριανή on Εθνικής Αντίστασης. Seen on photographs of October 2018 (Mapillary 242510481001858, 522942705390704, 924691581718081, 306000394387983, 271610728043744, 257185099496515, 469207437498950,
// 820719215236832, 765891070758449, 3018906661661161, 798536381036747, 816677132290195, 888477038675952, 834478150818873, 838206437129309, 292397115855136, 312276306966608, 921303841772446, 503153280829265, 985334452205372,
// 938882556911209, 988315478573962, 520667445777743, 485795732645334, 302741948108117, 318373223008629, 221543236038367), of 2023 (750924683402061) and, by the gate only at night, of 2024 (700434902218044, 1546095242984325,
// 1011755413876195). What a tree or a van hides on a ground floor is as usual in the street, and so are the colours of the houses seen at night.
import { BIG, CAFE, CLOTHES, DOOR, PHARMACY, SHOP, SMALL, WINDOW, ground, plate, says } from './draw.js';

const SHADE = 0x4a4844;
/** Cars under a house on pillars, as they are seen from the sunny street. A model of a car in there would cost more than the whole house. */
const cars = [360, 150, (g, w, h) => {
  ground(g, w, h, '#3a3936');
  for (const [x, wide, col] of [[0.04, 0.4, '#8c9196'], [0.53, 0.43, '#6b2f2c']]) {
    const X = x * w, W = wide * w;
    (g.fillStyle = '#1c1c1b'), g.fillRect(X, h * 0.84, W, h * 0.1), (g.fillStyle = col), g.fillRect(X, h * 0.46, W, h * 0.4);
    g.beginPath(), g.moveTo(X + W * 0.1, h * 0.48), g.lineTo(X + W * 0.22, h * 0.18), g.lineTo(X + W * 0.78, h * 0.18), g.lineTo(X + W * 0.9, h * 0.48), g.fill();
    (g.fillStyle = '#20262a'), g.beginPath(), g.moveTo(X + W * 0.17, h * 0.46), g.lineTo(X + W * 0.26, h * 0.23), g.lineTo(X + W * 0.74, h * 0.23), g.lineTo(X + W * 0.83, h * 0.46), g.fill();
    (g.fillStyle = '#d8d6cc'), g.fillRect(X + W * 0.04, h * 0.54, W * 0.15, h * 0.09), g.fillRect(X + W * 0.81, h * 0.54, W * 0.15, h * 0.09), (g.fillStyle = '#2a2b2b'), g.fillRect(X + W * 0.3, h * 0.6, W * 0.4, h * 0.12);
  }
}];
const slats = [200, 160, (g, w, h) => { ground(g, w, h, '#c9c8c2'); for (let y = 0; y < h; y += 8) (g.fillStyle = '#a3a29c'), g.fillRect(0, y, w, 2), (g.fillStyle = '#dedcd5'), g.fillRect(0, y + 3, w, 2); (g.fillStyle = '#77766f'), g.fillRect(0, h - 6, w, 6); }];

/** One house. bays: what stands on the ground before a wall, from left to right: [kind, how wide, and more], stretched to the length of the wall.
    'glass' a shop { frame, cloth, sign, room, bars }, 'door' { col }, 'roll' a shutter, 'win' a window { leaf, low } (low: of the basement), 'open' pillars with cars behind them, 'wall' { col }.
    upper: parts of the storeys above that are not flats all along, with `holes`: windows in them [wall, middle, wide, foot, high].
    garden: [metres out, colour of the railings, 'hedge'] before a wall. lie: how high the street is at the left and the right end of a wall, since a house stands at the mean height of its corners.
    hand: windows and balconies are set here, because the wall shader would face the flats of this number in brick. */
function house(key, [name, at, ring, { bays, upper = {}, holes = [], garden = {}, lie = {}, post = 0xd9d7d0, hand, ...look }]) {
  const p = { name: `campus-streets-${name}`, at, seed: +key.split('/')[1], style: 0, gf: 3.6, fh: 3, back: 0, first: 1, ring, frames: {}, storeys: {}, plain: [], panes: [], boxes: [], rails: [], cloths: [], hedges: [], boards: [], pictures: {}, ...look, flats: { tint: look.paint, ...look.flats } }, gf = p.gf;
  ring.forEach(([x, z, sort], k) => {
    if (sort !== 1) return;
    const [a, b] = ring[(k + 1) % ring.length], long = Math.hypot(a - x, b - z), f = `W${k}`, [left, right] = lie[k] || [0, 0], g = (u) => left + ((right - left) * u) / long, foot = Math.min(-0.8, Math.min(left, right) - 0.5);
    p.frames[f] = { wall: k };
    p.storeys[k] = (upper[k] || [[1, long < 3.2 ? 'blind' : 'flats']]).map(([to, ...more]) => [to * long, ...more]);
    if (hand) for (const [q, [to, kind, more]] of p.storeys[k].entries()) if (kind === 'flats') {
      const from = q ? p.storeys[k][q - 1][0] : 0, n = Math.max(1, Math.round((to - from) / 5.2)), cloth = more?.cloth ?? look.flats.cloth;
      for (let floor = 1; floor < p.levels - p.back; floor++) for (let t = 0; t < n; t++) {
        const y = gf + p.fh * (floor - 1), c = from + ((to - from) * t) / n + 0.3, d = from + ((to - from) * (t + 1)) / n - (t < n - 1 ? 0.5 : 0.3), roll = (t * 5 + floor * 3) % 4;
        p.panes.push([f, c, d, y - 0.1, y + 2.9, 0.04, WINDOW, 0, 2, floor]), p.boxes.push([f, c, d, y - 0.2, y + 0.02, 0, 1.2, look.slab[1]]), p.rails.push([f, c, d, y + 0.02, 0.95, 1.17, 'bars', look.flats.iron]);
        if (roll && cloth) p.cloths.push([f, c + 0.1, d - 0.1, y + 2.6, [0, 1.2, 0.8, 1.2][roll], [0, 1.1, 0.4, 0.8][roll], cloth]);
      }
      p.storeys[k][q] = [to, 'blind'];
    }
    const list = bays[k] || (long < 3.2 ? [['wall', 1]] : [['wall', 0.6], ...Array.from({ length: Math.max(1, Math.round(long / 4)) }, () => ['win', 2.6]), ['wall', 0.6]]), sum = list.reduce((s, q) => s + q[1], 0);
    p.plain.push([f, 0, null, foot, gf, 0, look.paint]);
    let u = 0;
    for (const [kind, wide, { col, frame = 0x55565a, cloth, sign, room = SMALL, bars, leaf, low } = {}] of list) {
      const v = u + (wide * long) / sum, m = (u + v) / 2, y = Math.max(g(u), g(v)), w = (v - u) / 2;
      if (kind === 'glass') {
        p.plain.push([f, u, v, foot, gf, 0.03, frame]), p.panes.push([f, u + 0.3, v - 0.3, y + 0.35, gf - 0.85, 0.06, SHOP, room]);
        for (const e of w > 2.2 ? [u + 0.1, m, v - 0.1] : [u + 0.1, v - 0.1]) p.boxes.push([f, e - 0.1, e + 0.1, foot, gf - 0.75, 0.03, 0.16, frame]);
        p.boxes.push([f, u + 0.02, v - 0.02, gf - 0.8, gf - 0.12, 0.03, 0.2, frame]);
        if (sign) p.boards.push([f, m - Math.min(w - 0.15, sign[1] / 2), m + Math.min(w - 0.15, sign[1] / 2), gf - 0.78, gf - 0.14, 0.23, sign[0], sign[2] ?? 0.25]);
        if (cloth) p.cloths.push([f, u + 0.15, v - 0.15, gf - 0.82, 1.2, 0.55, cloth]);
        if (bars) p.rails.push([f, u + 0.3, v - 0.3, y + 0.35, gf - 1.4 - y, 0.12, 'bars', bars]);
      } else if (kind === 'door') {
        const h = Math.min(1.1, w - 0.1);
        p.boxes.push([f, m - h - 0.12, m + h + 0.12, foot, y + 2.75, 0.02, 0.1, col ?? 0xcfcabd]), p.panes.push([f, m - h, m + h, y + 0.05, y + 2.6, 0.13, DOOR]), p.boxes.push([f, m - h - 0.3, m + h + 0.3, y + 2.8, y + 2.95, 0, 0.8, look.slab[1]]);
      } else if (kind === 'roll') {
        p.boxes.push([f, u + 0.1, v - 0.1, foot, Math.min(gf - 0.2, y + 2.75), 0.02, 0.08, frame]), p.boards.push([f, u + 0.25, v - 0.25, y + 0.05, Math.min(gf - 0.35, y + 2.6), 0.11, 'slats']), (p.pictures.slats = slats);
      } else if (kind === 'win') {
        const h = Math.min(low ? 1.8 : 0.65, w - 0.15), [y0, y1] = low ? [y + 0.5, y + 1.35] : [y + 1.05, Math.min(gf - 0.4, y + 2.5)];
        p.panes.push([f, m - h, m + h, y0, y1, 0.05, BIG, 0, low ? 1 : 2]); // not WINDOW: its picture has wall round it, which the shader may face in stone
        if (low || bars) p.rails.push([f, m - h, m + h, y0, y1 - y0, 0.1, 'bars', bars ?? low]);
        if (leaf) for (const s of [-1, 1]) p.boxes.push([f, m + s * (h + 0.3) - 0.27, m + s * (h + 0.3) + 0.27, y0 - 0.03, y1 + 0.03, 0.02, 0.08, leaf]);
        if (!low) p.boxes.push([f, m - h - 0.1, m + h + 0.1, y0 - 0.12, y0 - 0.02, 0, 0.16, look.slab[1]]);
      } else if (kind === 'open') {
        p.plain.push([f, u, v, foot, gf, 0.02, SHADE]);
        for (const e of [u + 0.22, v - 0.22]) p.boxes.push([f, e - 0.22, e + 0.22, foot, gf, 0.03, 0.4, post]);
        p.boxes.push([f, u, v, gf - 0.4, gf, 0.03, 0.36, look.slab[1]]);
        if (w > 1.9) p.boards.push([f, u + 0.6, v - 0.6, y + 0.02, y + 1.75, 0.06, 'cars']), (p.pictures.cars = cars);
      } else if (col) p.plain.push([f, u, v, foot, gf, 0.03, col]);
      u = v;
    }
    if (garden[k]) {
      const [o, iron, plants] = garden[k], gate = long * 0.55, high = Math.max(left, right) + 0.45;
      for (const [c, d] of [[0.1, gate - 0.9], [gate + 0.9, long - 0.1]]) p.boxes.push([f, c, d, foot, high, o - 0.1, o + 0.1, 0xd3cfc4]), p.rails.push([f, c, d, high, 0.8, o, 'bars', iron]), plants && p.hedges.push([f, c + 0.5, d - 0.5, o - 0.75, high + 0.5]);
    }
  });
  for (const [k, u, wide, y0, high] of holes) p.panes.push([`W${k}`, u - wide / 2, u + wide / 2, y0, y0 + high, 0.05, BIG, 0, Math.max(1, Math.round(wide / 1.3)), 1]), p.boxes.push([`W${k}`, u - wide / 2 - 0.1, u + wide / 2 + 0.1, y0 - 0.12, y0 - 0.02, 0, 0.14, look.slab[1]]);
  return p;
}
/** Boards that could not be read for certain have their colours and strokes, no words. */
const strokes = (back, ink) => [300, 60, (g, w, h) => { ground(g, w, h, back), (g.strokeStyle = ink), (g.lineWidth = 7); for (let x = w * 0.14; x < w * 0.84; x += 26) g.beginPath(), g.moveTo(x, h * 0.72), g.lineTo(x + 9, h * 0.3), g.lineTo(x + 17, h * 0.68), g.stroke(); }];
const driving = [380, 80, (g, w, h) => { ground(g, w, h, '#efece2'), says(g, 'L', w * 0.1, h * 0.52, w * 0.15, 'plain', h * 0.8, '#c22a22', 900), says(g, 'ΣΧΟΛΗ ΟΔΗΓΩΝ', w * 0.58, h * 0.52, w * 0.74, 'plain', h * 0.42, '#26303c'); }];
const PICTURES = {
  clean: plate(520, 90, '#efe6cc', [['MG', 0.27, 'plain', 38, '#c8432f'], ['CLEAN HOUSE', 0.72, 'plain', 38, '#2b8f8a']]), mirror: plate(420, 64, '#34393d', [['MIRROR', 0.52, 'plain', 44, '#eef0f0']]), beaute: plate(420, 66, '#efdcc6', [['La beauté', 0.52, 'brush', 46, '#c0305a']]),
  pharmacy: plate(420, 60, '#e9ece6', [['ΦΑΡΜΑΚΕΙΟ', 0.54, 'plain', 42, '#1d7a48']]), tattoo: plate(340, 60, '#1b1c1e', [['TATTOO', 0.54, 'plain', 44, '#e9e8e2']]), rites: plate(520, 60, '#e8e6df', [['ΓΡΑΦΕΙΟ ΤΕΛΕΤΩΝ', 0.54, 'plain', 40, '#2c3a5c']]),
  driving, wood: strokes('#c98a44', '#b03a2c'), blue: strokes('#26508f', '#e6e8ea'), cream: strokes('#ece5d2', '#5a4a3c'), orange: strokes('#e2932f', '#5a2f1c'),
};
const ROWS = {
  '29_28/28624': ['la-beaute', [2944, 375], [[0.1, -0.3, 0], [-0.1, 13.9, 2], [-8.1, 13.8, 2], [-8, 9.4, 2], [-13.8, 9.3, 2], [-13.8, 15.3, 0], [-29.2, 15.1, 1], [-29, -0.6, 1]], { levels: 5, paint: 0xa9a176, slab: [0.35, 0xd8d2c2], flats: { rail: 'bars', iron: 0xe0d9c6, cloth: 0xe0b040, stripes: false }, worn: 0.2, bays: { 7: [['glass', 4.5, { frame: 0x3b3a3a, sign: ['cream', 3] }], ['roll', 3.6, { frame: 0x55534f }], ['glass', 4, { frame: 0x2b4f8c, sign: ['blue', 3.2], room: CAFE }], ['glass', 4.3, { frame: 0x79c942 }], ['glass', 5, { frame: 0xb0186c, sign: ['beaute', 3.6] }], ['door', 2.2, { col: 0x5a3a24 }], ['win', 2, { bars: 0xd2a888 }], ['glass', 5, { frame: 0xdad7cc, sign: ['pharmacy', 3.6], room: PHARMACY }]], 6: [['glass', 4, { frame: 0xdad7cc, room: PHARMACY }], ['roll', 3], ['win', 2.6], ['door', 2.4], ['win', 2.6]] }, lie: { 6: [-1.3, -0.6], 7: [0.3, -1.3] } }],
  '29_28/28612': ['driving-school', [2944, 375], [[0.1, -0.3, 1], [13.6, -0.1, 0], [13.5, 10.1, 2], [7.4, 10, 2], [7.3, 11.9, 2], [5.8, 11.8, 2], [5.8, 13.1, 2], [0, 13.1, 0]], { levels: 5, paint: 0xcfc4a4, slab: [0.35, 0xd9d3c4], flats: { rail: 'glass', iron: 0x8f979a, cloth: 0x7f8c74, stripes: false }, worn: 0.3, bays: { 0: [['roll', 2.2, { frame: 0x8b9496 }], ['door', 2, { col: 0xf1f0ec }], ['glass', 5, { frame: 0x3c3f45, bars: 0x4a5f9a }], ['glass', 4.2, { frame: 0xc8482a, sign: ['driving', 3.6] }]] }, lie: { 0: [0.2, -0.6] } }],
  '29_28/28610': ['kafeneio', [2958, 375], [[-0.4, -0.1, 1], [11.6, 0, 0], [11.5, 12.5, 2], [3.7, 12.5, 2], [3.7, 13.8, 2], [-0.6, 13.7, 0]], { levels: 6, back: 1, paint: 0xd8cda8, slab: [0.4, 0xd5cfc0], flats: { rail: 'wall', iron: 0xd9d0b4, cloth: 0xcfc6ae, stripes: false }, worn: 0.25, bays: { 0: [['door', 2.8, { col: 0x5c6a4a }], ['glass', 7, { frame: 0x4a4f42, sign: ['orange', 2.4], room: CAFE }], ['roll', 2.2, { frame: 0x9aa09c }]] }, street: [['planter', 'W0', 5, 2.1], ['planter', 'W0', 7.6, 2.1]], lie: { 0: [0.2, -0.5] } }],
  '29_28/28596': ['clean-house', [2893, 389], [[-0.3, 0.1, 2], [-6.1, -0.6, 2], [0.5, -14.7, 1], [15.7, -14.6, 1], [13.8, 15.9, 1], [-0.5, 16.9, 0]], { levels: 7, back: 1, gf: 5, paint: 0xe9d6a6, slab: [0.35, 0xe9e2d2], flats: { rail: 'bars', iron: 0x7a3a2c, cloth: 0xe8d8ac, stripes: false }, bays: { 2: [['glass', 8.5, { frame: 0xe9d6a6, sign: ['clean', 5] }], ['glass', 6, { frame: 0x3f8f86, cloth: 0xeadfc2 }]], 3: [['win', 3, { leaf: 0x8b7f6a }], ['door', 2.6], ['win', 3, { leaf: 0x8b7f6a }], ['glass', 4.5, { frame: 0x54524e }], ['glass', 4.5, { frame: 0x54524e }], ['glass', 4.5, { frame: 0x54524e }], ['wall', 4]] }, lie: { 2: [-0.2, -1], 3: [1.2, -0.2], 4: [0.7, 1.2] } }],
  '29_28/29271': ['mirror', [2935, 350], [[0.1, -0.2, 2], [8.2, 2.4, 1], [4.1, 12.2, 1], [-10.6, 11.9, 1], [-15.2, 2, 0], [-8, -1.1, 2], [-6.3, 1.2, 2]], { levels: 5, paint: 0xe9e6dd, slab: [0.4, 0xf0eee8], flats: { rail: 'wall', iron: 0xeceae3, cloth: 0xe6dcc6, stripes: true }, bays: { 2: [['glass', 9, { frame: 0x4a5055, sign: ['mirror', 3.6], room: CLOTHES }], ['glass', 5.6, { frame: 0x7c2c28, room: 2 }]], 1: [['glass', 5, { frame: 0x7c2c28, cloth: 0xdcae92, room: 2 }], ['win', 2.4], ['win', 2.4]], 3: [['glass', 4, { frame: 0x4a5055, room: CLOTHES }], ['door', 2.4], ['win', 2.6]] }, lie: { 1: [0.5, 0.8], 2: [-0.4, 0.5], 3: [-0.7, -0.4] } }],
  '29_28/29293': ['red-corner', [3000, 346], [[-0.2, -0.5, 1], [-5.9, 15.1, 1], [-14.8, 15.2, 0], [-14.7, 2.9, 2], [-10.9, 2.9, 2], [-8.4, -1.8, 2], [-5.6, -0.7, 2], [-4.7, -2.4, 0]], { levels: 6, back: 1, paint: 0xe6e3da, slab: [0.4, 0xefede7], flats: { rail: 'bars', iron: 0xdedcd4, cloth: 0xa9c4a8, stripes: false }, bays: { 1: [['glass', 4, { frame: 0xc98a44, sign: ['wood', 3], cloth: 0xf0eee8 }], ['glass', 4.6, { frame: 0xc8322a, bars: 0x9a9d9c }]], 0: [['glass', 3, { frame: 0xc8322a }], ['door', 2.4, { col: 0x9a9d9c }], ['win', 2.6], ['roll', 3.4], ['win', 2.6]] }, lie: { 0: [-0.1, 0.6], 1: [-0.7, -0.1] } }],
  '28_28/29261': ['brown-loggia', [2727, 319], [[0.1, -0.3, 2], [5.2, 2.4, 2], [6.7, -0.4, 2], [-0.6, -4.3, 0], [3.6, -10.9, 1], [17.1, -2.7, 0], [13.7, 3.4, 2], [10.9, 1.8, 2], [9.1, 5.1, 2], [11.9, 6.4, 2], [12.5, 5.5, 0], [16.1, 7.4, 0], [11.8, 17.8, 1], [-4.7, 8.3, 0]], { levels: 7, back: 1, paint: 0x8f7f6e, slab: [0.35, 0xb8aa98], flats: { rail: 'bars', iron: 0x6a5140, cloth: 0xd8b45c, stripes: false }, worn: 0.2, bays: { 12: [['win', 3, { bars: 0xeceae4 }], ['win', 3, { bars: 0xeceae4 }], ['door', 3.4, { col: 0x6b3a26 }], ['wall', 1, { col: 0x8d8e8c }], ['win', 3.6, { low: 0xd9d8d2 }], ['roll', 2.4, { frame: 0x3f4244 }], ['wall', 1, { col: 0x8d8e8c }]] }, lie: { 4: [0.4, -0.4], 12: [-0.6, 0.4] } }],
  '28_28/29258': ['yellow-lintel', [2741, 332], [[0, -0.5, 2], [4.1, 1.5, 2], [7, -2.8, 0], [9.5, -1.4, 1], [13, 1.3, 1], [10.5, 5.6, 1], [7.4, 8.4, 1], [3.7, 8.6, 1], [-2.2, 4.8, 0]], { levels: 5, gf: 4.2, paint: 0xe3e6e6, slab: [0.4, 0xeff0ee], flats: { rail: 'wall', iron: 0xe9ebea, cloth: 0xcfd4d2, stripes: false }, bays: { 7: [['door', 2.4, { col: 0xe6c62c }], ['glass', 4.4, { frame: 0xb4bcbe }]], 6: [['glass', 3, { frame: 0xb4bcbe }]], 5: [['wall', 1]], 4: [['glass', 4, { frame: 0xb4bcbe }]], 3: [['glass', 3, { frame: 0xb4bcbe }]] }, lie: { 3: [0.4, 0.1], 4: [0.3, 0.4], 5: [0.2, 0.3], 7: [-0.4, 0] } }],
  '29_28/3348': ['dark-green', [2773, 343], [[-0.3, -0.4, 2], [-1.3, 2.3, 2], [2.4, 4.4, 0], [-3.5, 14.6, 1], [-15.2, 7.1, 1], [-10.6, -5.5, 0]], { levels: 6, back: 0, paint: 0xd9d8d0, slab: [0.35, 0xe6e4dc], flats: { rail: 'bars', iron: 0xe4e2da, cloth: 0x2d5244, stripes: false }, bays: { 4: [['glass', 4, { frame: 0xcdccc4, sign: ['driving', 3.4] }], ['door', 3, { col: 0xf0efea }], ['win', 3, { bars: 0xeceae4 }], ['wall', 1.4]], 3: [['win', 3, { bars: 0xeceae4 }], ['win', 3, { bars: 0xeceae4 }], ['roll', 3.4], ['win', 3]] }, lie: { 3: [-0.6, 0.4], 4: [-0.6, -0.6] } }],
  '30_28/27019': ['handrail', [3008, 394], [[0.3, 0.2, 2], [0.3, 3, 2], [8.5, 3, 0], [8.3, 12.8, 1], [-11.1, 12.4, 1], [-11, 0.2, 0]], { levels: 5, paint: 0xd9caa0, slab: [0.35, 0xe2dac4], flats: { rail: 'ornate', iron: 0xe6e2d6, cloth: 0xdccfa8, stripes: false }, upper: { 3: [[0.45, 'blind'], [1, 'flats']] }, holes: [4.4, 7.4, 10.4, 13.4].flatMap((y) => [[3, 2, 1.1, y, 1.3], [3, 6.4, 1.1, y, 1.3]]), bays: { 3: [['wall', 1], ['win', 4.4, { low: 0xeceae2 }], ['wall', 2.4], ['win', 2, { leaf: 0x6b3a30 }], ['door', 2.4], ['win', 2, { leaf: 0x6b3a30 }]], 4: [['win', 2.4, { leaf: 0x6b3a30 }], ['door', 2.4], ['win', 2.4, { leaf: 0x6b3a30 }], ['roll', 2.6, { frame: 0x6b6a62 }]] }, lie: { 3: [-0.4, 0.8], 4: [-0.8, -0.4] } }],
  '30_28/27025': ['tattoo', [2995, 425], [[0.3, 0.1, 1], [0.3, -11.1, 1], [19.3, -11.1, 0], [19.3, -3.6, 2], [13.6, -3.6, 2], [13.6, 0.1, 0]], { levels: 5, gf: 4, paint: 0xcdbf98, slab: [0.35, 0xd9d2be], flats: { rail: 'ornate', iron: 0xe0dccf, cloth: 0x3f8f6e, stripes: false }, worn: 0.2, bays: { 0: [['win', 3, { leaf: 0x6b3a30 }], ['wall', 0.8], ['win', 3.6, { low: 0x1d1e20 }], ['glass', 4, { frame: 0x26272a, sign: ['tattoo', 2.8], bars: 0x1d1e20 }]], 1: [['glass', 6, { frame: 0x3a4a50, sign: ['tattoo', 2.8], cloth: 0x2f7a5c }], ['door', 2.2, { col: 0x8ea3ae }], ['roll', 3.6], ['win', 2.4], ['win', 2.4]] }, lie: { 0: [-0.9, -0.5], 1: [0.3, -0.9] } }],
  '31_25/10973': ['two-awnings', [3426, -298], [[-0.3, -0.2, 2], [7.8, 3, 2], [8.3, 0.1, 2], [2.8, -6.6, 1], [7, -10.9, 1], [17.4, 0.8, 1], [13.9, 13.1, 1], [-2.4, 7.1, 0]], { hand: true, levels: 5, paint: 0xefe3b8, slab: [0.4, 0xf0ecdc], flats: { rail: 'bars', iron: 0xcfc9b4, cloth: 0x2f8f72, stripes: true }, upper: { 4: [[0.74, 'flats'], [1, 'blind']], 5: [[1, 'flats', { cloth: 0xd9ccaa }]] }, holes: [4.5, 7.5, 10.5, 13.5].map((y) => [4, 13.6, 1.1, y, 1.3]), bays: { 4: [['win', 2.6, { leaf: 0x7a8a94 }], ['door', 2.4], ['win', 2.6, { leaf: 0x7a8a94 }], ['win', 2.6, { leaf: 0x7a8a94 }], ['wall', 1.2]] } }],
  '32_26/15015': ['brown-balconies', [3516, -198], [[-0.1, 0.4, 1], [9.3, 3.3, 1], [17.3, 12, 0], [3.9, 20.2, 2], [0, 15.3, 2], [-4.6, 13.9, 0]], { levels: 5, paint: 0x6d5748, slab: [0.4, 0x5f4c40], flats: { rail: 'wall', iron: 0x6a5446, cloth: false }, bays: { 0: [['roll', 3.2, { frame: 0x4a3a30 }], ['door', 2.4, { col: 0xb8974f }], ['win', 2.6, { leaf: 0xb8974f }]], 1: [['win', 2.6, { leaf: 0xb8974f }], ['roll', 3.4, { frame: 0x4a3a30 }], ['roll', 3.4, { frame: 0x4a3a30 }]] }, lie: { 0: [0.3, 0], 1: [0.6, 0.3] } }],
  '32_26/15001': ['white-bands', [3533, -186], [[0.3, 0, 1], [15.1, 18.7, 0], [1.7, 27.9, 2], [-1.4, 24.1, 2], [-4, 25.5, 2], [-25.7, 17.3, 2], [-13.1, 8.2, 0]], { levels: 6, back: 1, paint: 0xe9e6de, slab: [0.5, 0xf2f0ea], flats: { rail: 'wall', iron: 0xf2f0ea, cloth: false }, garden: { 0: [3.1, 0x24282b, 'hedge'] }, bays: { 0: [['open', 5.6], ['open', 5.6], ['door', 2.6, { col: 0x8d8a80 }], ['open', 5.4], ['open', 4.6]] }, lie: { 0: [0.9, 0.4] } }],
  '32_26/1169': ['garden-wall', [3570, -204], [[0.5, 0.5, 1], [-18.3, 16.1, 1], [-31.3, 0.5, 1], [-18.1, -10.4, 2], [-11.8, -2.9, 2], [-6.2, -7.6, 0]], { levels: 6, back: 1, paint: 0xe6d9b4, slab: [0.35, 0xe9e4d4], flats: { rail: 'bars', iron: 0xe4e0d2, cloth: 0x5c9c86, stripes: true }, garden: { 1: [2.6, 0x3b3f40, 'hedge'] }, bays: { 1: [['win', 2.6, { leaf: 0x55606c }], ['win', 2.6, { leaf: 0x55606c }], ['door', 2.6, { col: 0x55606c }], ['win', 2.6, { leaf: 0x55606c }], ['win', 2.6, { leaf: 0x55606c }]], 0: [['win', 2.6, { leaf: 0x55606c }], ['win', 2.6, { leaf: 0x55606c }], ['door', 2.6], ['win', 2.6, { leaf: 0x55606c }], ['roll', 3], ['win', 2.6, { leaf: 0x55606c }]] }, lie: { 0: [-0.3, 0.7], 1: [-0.8, -0.3], 2: [-0.1, -0.8] } }],
  '32_26/16231': ['aganippis-corner', [3579, -191], [[-0.3, 0, 2], [-7.1, 5.3, 2], [-4.5, 8.7, 0], [-14, 16.4, 1], [-21.6, 7.1, 1], [-4.9, -5.8, 0]], { levels: 6, back: 0, paint: 0xcdbd9c, slab: [0.35, 0xdcd4c0], flats: { rail: 'bars', iron: 0xe9e6dc, cloth: 0xd9cfb4, stripes: false }, garden: { 3: [3, 0x3b3f40, 'hedge'] }, bays: { 3: [['wall', 1.4, { col: 0x2f4a44 }], ['win', 2.8], ['door', 2.4], ['win', 2.8], ['wall', 1.4, { col: 0x2f4a44 }]] }, lie: { 3: [-0.7, -0.3], 4: [0.2, -0.7] } }],
  '32_26/14997': ['seven-ribbons', [3568, -127], [[-0.1, 0.4, 2], [4.2, 2.4, 2], [5.6, 0.9, 2], [4.2, -0.9, 2], [6.2, -4.6, 1], [14.7, 4.6, 1], [10.6, 10.4, 1], [-2, 5.7, 0]], { levels: 7, back: 0, gf: 4.4, paint: 0xe9e8e4, slab: [0.55, 0xf4f3f0], flats: { rail: 'wall', iron: 0xf4f3f0, cloth: 0xd6d4cc, stripes: false }, bays: { 4: [['glass', 4, { frame: 0x3a4a50 }], ['glass', 4, { frame: 0x3a4a50 }], ['door', 2.6]], 5: [['glass', 4, { frame: 0x3a4a50 }]], 6: [['glass', 4, { frame: 0x3a4a50 }], ['glass', 4, { frame: 0x3a4a50 }], ['glass', 4, { frame: 0x3a4a50 }]] }, lie: { 4: [0.5, 0.1], 5: [0.3, 0.5], 6: [-0.4, 0.3] } }],
  '32_26/14551': ['green-awnings', [3601, -139], [[-0.2, 0.3, 0], [4.2, -2.8, 2], [13.3, 7.9, 2], [12.1, 8.8, 2], [14.7, 12.1, 2], [19.2, 8.6, 0], [26.1, 17.7, 1], [10.6, 29.7, 1], [1.9, 18.5, 1], [4.8, 16.2, 1], [-4.9, 4, 0]], { levels: 6, back: 0, paint: 0xefe0b4, slab: [0.4, 0xf0ebdc], flats: { rail: 'glass', iron: 0xdfe3da, cloth: 0x2f7d58, stripes: false }, bays: { 6: [['glass', 6.4, { frame: 0x26282a, room: CAFE, cloth: 0x2b2c2e }], ['glass', 4.6, { frame: 0xd8d2c0, cloth: 0xe6decb }], ['glass', 5.4, { frame: 0xe9ece6, sign: ['pharmacy', 3.8], room: PHARMACY }], ['door', 2.6]], 7: [['glass', 4.6, { frame: 0x26282a, room: CAFE, cloth: 0x2b2c2e }], ['glass', 4.6, { frame: 0x26282a, room: CAFE, cloth: 0x2b2c2e }], ['glass', 4.6, { frame: 0x26282a, room: CAFE }]], 9: [['win', 2.6], ['door', 2.4], ['win', 2.6], ['win', 2.6]] }, lie: { 6: [-0.1, 1], 7: [-0.5, -0.1], 8: [-0.3, -0.5], 9: [-0.8, -0.3] } }],
  '32_26/2265': ['trio-green-shop', [3594, -81], [[0.1, 0, 1], [13.9, 4.6, 0], [8.6, 20.3, 2], [6.3, 19.5, 2], [4.4, 24.9, 2], [-2.4, 22.6, 2], [-1.1, 18.5, 2], [-5.7, 16.9, 0]], { levels: 5, paint: 0xe9ddbc, slab: [0.25, 0xe6dfcc], flats: { rail: 'bars', iron: 0x6f7472, cloth: false }, worn: 0.2, bays: { 0: [['win', 2.4, { leaf: 0x6a3f30 }], ['win', 2.4, { leaf: 0x6a3f30 }], ['door', 2.4, { col: 0x5a4334 }], ['glass', 5, { frame: 0x3f8f4c }]] }, lie: { 0: [0.2, -0.6] } }],
  '32_26/2264': ['trio-middle', [3608, -76], [[-0.1, -0.4, 1], [14, 5.6, 0], [9.3, 13.4, 2], [7.2, 12.4, 2], [4.1, 20.8, 2], [-6.3, 16.9, 2], [-5.4, 15.3, 0]], { levels: 5, paint: 0xefe2ba, slab: [0.25, 0xe9e2ce], flats: { rail: 'bars', iron: 0x6f7472, cloth: false }, garden: { 0: [1.6, 0x3b3f40] }, bays: { 0: [['win', 2.6, { leaf: 0x6a3f30 }], ['win', 2.6, { leaf: 0x6a3f30 }], ['door', 2.6, { col: 0x2c2d2c }], ['win', 2.6, { leaf: 0x6a3f30 }]] }, lie: { 0: [0.4, -0.5] } }],
  '32_26/2263': ['trio-ochre', [3622, -70], [[0, -0.4, 1], [9, 11.6, 0], [-3.7, 20.7, 2], [-9.9, 14.8, 0], [-8.3, 10.7, 2], [-6.9, 11.3, 2], [-4.7, 7.4, 0]], { levels: 5, paint: 0xefe2bc, slab: [0.25, 0xe9e2ce], flats: { rail: 'bars', iron: 0x6f7472, cloth: 0xd9a43c, stripes: false }, bays: { 0: [['glass', 5, { frame: 0x3a302a, room: CAFE, cloth: 0xe9e2d0 }], ['glass', 5, { frame: 0x3a302a, room: CAFE, cloth: 0xe9e2d0 }], ['door', 2.4]] }, lie: { 0: [0.6, -0.1] } }],
  '32_26/3184': ['veranda', [3671, -42], [[0.3, 0.1, 1], [-2.9, 0.6, 1], [-10.1, -7.9, 1], [-13.1, -4.7, 1], [-20.5, -13.1, 1], [-17.9, -20.7, 1], [4.7, -12.7, 0]], { levels: 4, paint: 0xeceae4, slab: [0.35, 0xf2f1ed], flats: { rail: 'bars', iron: 0x33363a, cloth: false }, upper: { 5: [[0.2, 'flats'], [0.78, 'blind'], [1, 'flats']] }, holes: [4.6, 7.6, 10.6].flatMap((y) => [[5, 7.2, 1.3, y - 0.2, 1.7], [5, 11.6, 1.5, y, 1.3], [5, 15.8, 1.5, y, 1.3]]), bays: { 5: [['glass', 5.4, { frame: 0x2c2b29, room: CAFE }], ['glass', 5.4, { frame: 0x2c2b29, room: CAFE }], ['door', 2.6], ['win', 2.6], ['win', 2.6], ['win', 2.6]], 4: [['glass', 4, { frame: 0x2c2b29, room: CAFE }], ['win', 2.6]], 3: [['win', 2.6], ['door', 2.4], ['win', 2.6]] }, lie: { 0: [0.4, 0.6], 1: [-0.1, 0.4], 3: [-0.8, -0.2], 4: [-0.6, -0.8], 5: [0.7, -0.6] } }],
  '33_29/24082': ['kritis-corner', [4009, 562], [[0.1, -0.4, 0], [-14.4, 11.3, 0], [-22.5, 1.4, 1], [-8, -10.3, 1]], { levels: 7, back: 1, paint: 0xe9e0c4, slab: [0.5, 0xf0eee8], flats: { rail: 'wall', iron: 0xf0eee8, cloth: 0xd9a86a, stripes: false }, upper: { 2: [[0.36, 'blind'], [1, 'flats']] }, holes: [4.4, 7.4, 10.4, 13.4].map((y) => [2, 3.4, 2.8, y, 1.4]), bays: { 2: [['roll', 3.2, { frame: 0xb9ad90 }], ['wall', 1.6], ['door', 3, { col: 0x5f86b0 }], ['open', 4.8], ['open', 4.8]] }, lie: { 2: [-0.7, -0.5], 3: [0.4, -0.7] } }],
  '34_29/4993': ['long-ochre', [4022, 553], [[-0.4, 0.1, 1], [22.5, -18.3, 2], [23.3, -17.2, 1], [26.8, -19.8, 0], [37.5, -6.6, 2], [11, 14.2, 1]], { levels: 7, back: 1, paint: 0xcfc3a8, slab: [0.4, 0xe0dacb], flats: { rail: 'bars', iron: 0xd9d3c4, cloth: 0xb98a3c, stripes: false }, bays: { 0: [['open', 5], ['win', 2.6], ['win', 2.6], ['door', 3, { col: 0xd9b26a }], ['win', 2.6], ['win', 2.6], ['open', 5], ['open', 5]] }, lie: { 0: [-1, 0.6], 2: [-1.1, -0.9], 5: [0.6, 2.2] } }],
  '34_28/11622': ['rites', [4066, 480], [[0.3, 0.3, 1], [7.8, 9, 1], [-7.6, 22.1, 2], [-15.1, 13.4, 0]], { levels: 2, back: 0, first: 9, paint: 0xe6e4dd, slab: [0.25, 0xe9e7e0], flats: { rail: 'none', cloth: false }, upper: { 0: [[1, 'blind']], 1: [[1, 'blind']] }, bays: { 0: [['glass', 5.4, { frame: 0x8a4a34, sign: ['rites', 5] }], ['glass', 5.4, { frame: 0xe0ded6 }]], 1: [['wall', 1.4], ['glass', 5, { frame: 0xe0ded6 }], ['door', 2.4], ['glass', 6, { frame: 0xe0ded6, sign: ['rites', 5] }], ['wall', 3]] }, lie: { 0: [-0.5, -1.1], 1: [1.2, -0.5] } }],
  '31_31/7462': ['kaisariani-cafe', [3328, 1089], [[-0.1, -0.1, 1], [7.2, 8.7, 1], [-2.9, 14.2, 2], [-4.4, 12, 1], [-6.7, 13.1, 2], [-9.1, 9.6, 2], [-6.7, 8.1, 2], [-8.1, 6, 0]], { levels: 4, paint: 0xa2927a, slab: [0.35, 0xc9c2b2], flats: { rail: 'bars', iron: 0x8a8578, cloth: 0xcdbf9f, stripes: false }, upper: { 0: [[1, 'blind', { worn: 0.6 }]] }, holes: [[0, 8.6, 1.1, 10.2, 1.1]], bays: { 0: [['glass', 5.4, { frame: 0xd9d8d2, room: CAFE }], ['glass', 5.4, { frame: 0xd9d8d2, room: CAFE }]], 1: [['glass', 4, { frame: 0xd9d8d2, room: CAFE }], ['door', 2.4], ['win', 2.6]] }, lie: { 0: [-0.2, -1], 1: [0.6, -0.2], 3: [0.5, 0.3] } }],
  '31_31/7460': ['kaisariani-cream', [3319, 1096], [[0.3, -0.5, 2], [-1.9, -3.2, 2], [-3, -2.5, 2], [-5.6, -5.9, 2], [-4, -7.1, 2], [-5.5, -9.1, 2], [2.7, -14.8, 1], [8.9, -7.1, 0]], { levels: 5, paint: 0xd6cbb2, slab: [0.3, 0xdcd4c2], flats: { rail: 'none', cloth: false }, upper: { 6: [[1, 'blind', { worn: 0.35 }]] }, holes: [[6, 3, 1.8, 13.4, 1.1]], bays: { 6: [['wall', 1]] }, lie: { 6: [-0.2, -0.9] } }],
};
const PORTRAITS = {};
for (const [key, row] of Object.entries(ROWS)) {
  const [piece, seed] = key.split('/'), p = ((PORTRAITS[piece] ??= {})[seed] = house(key, row));
  for (const [, , , , , , pic] of p.boards) p.pictures[pic] ??= PICTURES[pic];
}

// ---- the office at the corner of Κρήτης has large windows upstairs behind a balcony, and a flat roof far out over them
const rites = PORTRAITS['34_28'][11622];
for (const [f, long] of [['W0', 11.5], ['W1', 20.2]]) {
  rites.panes.push([f, 0.5, long - 0.5, 4.3, 6.3, 0.05, BIG, 0, Math.round(long / 2.2), 1]);
  rites.boxes.push([f, 0, long, 3.6, 3.8, 0, 1.3, 0xe9e7e0], [f, -0.6, long + 0.6, 6.7, 6.95, 0, 1.6, 0xe9e7e0]);
  rites.rails.push([f, 0, long, 3.8, 0.95, 1.25, 'bars', 0xe3e1da]);
}
// ---- the café of Καισαριανή sits under a white canopy before the blind wall, behind a willow
const cafe = PORTRAITS['31_31'][7462];
cafe.cloths.push(['W0', 0.4, 11, 3.3, 4.2, 0.7, 0xf0efea]);
for (const u of [0.6, 3.9, 7.4, 10.8]) cafe.boxes.push(['W0', u - 0.06, u + 0.06, -1.6, 2.6, 4, 4.12, 0xd9d8d2]);
cafe.hedges.push(['W0', 0.4, 11, 5, 0.2]);
cafe.street = [['clear', 'W0', 5, 6.5, 3, 'tree'], ['plane', 'W0', 7.5, 6.6, 0.8]];
// ---- the café at the corner of Χερσικράτους has a dark veranda of glass all round
const veranda = PORTRAITS['32_26'][3184];
veranda.boxes.push(['W5', 0.3, 11, 2.95, 3.15, 0, 2.6, 0x2c2b29]);
for (let u = 0.4; u < 11.2; u += 2.1) veranda.boxes.push(['W5', u - 0.06, u + 0.06, -0.8, 2.95, 2.45, 2.57, 0x2c2b29]);
veranda.rails.push(['W5', 0.4, 10.9, 0.1, 1.1, 2.5, 'glass', 0x9fb0b0]);
export { PORTRAITS };
