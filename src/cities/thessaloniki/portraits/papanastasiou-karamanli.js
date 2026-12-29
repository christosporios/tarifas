// Παπαναστασίου and Καραμανλή, measured on panoramas of Thursday 22 October 2026 (mapillary 1540240114816602, 971310912703929, 1100262562779546, 1435608797975034) and, for the signs behind the trees, 9 August 2026 (1793469171622433, 3902593046702603).
import { BIG, CAFE, OFFICE, PHARMACY, SMALL, entrance, ground, plate, says } from './draw.js';

const up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat(), all = (...ps) => { const o = {}; for (const p of ps) for (const [k, v] of Object.entries(p)) o[k] = [...(o[k] || []), ...v]; return o; };
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Storeys of flats from u0 to u1, each with a balcony out before it. at: the middles of the doors, blind: colour of the roller shutters, that hang at different heights. The game's own flats would throw dice for brick or stone. */
const flats = (f, u0, u1, n, y, fh, { out = 1.2, slab, rail = 'bars', iron, high = 0.9, at, blind = 0xd8d4c8, wide = 1.5, tall = 2.2, seed = 7, thick = 0.22 }) => { const r = dice(seed), F = (k) => y + fh * k; return {
  boxes: up(n, (k) => [[f, u0, u1, F(k) - thick, F(k), 0, out, slab], ...(rail === 'wall' ? [[f, u0, u1, F(k), F(k) + high, out - 0.12, out, iron], [f, u0, u0 + 0.1, F(k), F(k) + high, 0, out - 0.12, iron], [f, u1 - 0.1, u1, F(k), F(k) + high, 0, out - 0.12, iron]] : [[f, u0, u1, F(k) + high, F(k) + high + 0.05, out - 0.08, out - 0.02, iron], [f, u0, u0 + 0.04, F(k), F(k) + high, 0, out - 0.05, iron], [f, u1 - 0.04, u1, F(k), F(k) + high, 0, out - 0.05, iron]]),
    ...at.map((u) => [f, u - wide / 2, u + wide / 2, F(k) + tall - tall * (0.12 + 0.75 * r() ** 2), F(k) + tall + 0.05, 0.05, 0.1, blind])]),
  rails: rail === 'wall' ? [] : up(n, (k) => [[f, u0, u1, F(k), high, out - 0.05, rail, iron]]), panes: up(n, (k) => at.map((u) => [f, u - wide / 2, u + wide / 2, F(k) + 0.05, F(k) + tall, 0.04, BIG, 0, 1, k + 1])) }; };
/** A shop window with its frame, open and lit. */
const shop = (f, a, z, room, { n = 2, h = 2.9, low = 0.12, frame = 0x2b2c2e, o = 0.05, warm = [2.3, 2, 1.6] } = {}) => ({
  panes: [[f, a, z, low, h, o, BIG, room, n]], boxes: [[f, a - 0.08, a, -0.3, h + 0.08, o, o + 0.1, frame], [f, z, z + 0.08, -0.3, h + 0.08, o, o + 0.1, frame], [f, a, z, h, h + 0.08, o, o + 0.1, frame], [f, a, z, -0.3, low, o, o + 0.1, frame], ...up(n - 1, (k) => [[f, a + ((z - a) * (k + 1)) / n - 0.04, a + ((z - a) * (k + 1)) / n + 0.04, low, h, o, o + 0.08, frame]])],
  glows: [[f, (a + z) / 2, 1.2, 2.6, ...warm]] });
const AT = [1885, 1992], WHITE = 0xe9e7e4;

// ---- the narrow brown house and the white one of ZeniΘ
const G1 = 6.4, F1 = 3.1, wb = (k) => G1 + F1 * k;
const zenith = {
  name: 'papanastasiou-karamanli zenith', at: AT, seed: 10476, levels: 5, gf: G1, fh: F1, back: 1, first: 9, paint: WHITE,
  ring: [[23.9, -40.6, 0], [32.2, -41.1, 2], [36.1, -31, 0], [25.9, -22, 1]], frames: { W: { wall: 3 } }, storeys: { 3: [[18.71, 'blind']] },
  plain: [['W', 0, 5.4, -0.8, 3.1, 0, 0x6d4d40], ['W', 5.4, null, -0.8, G1, 0, WHITE], ['W', 0, 5.4, 3.1, G1, 0, WHITE]],
  ...all(entrance('W', 2.7, 4.7, 2.75, { wood: 0xb42f2e, jamb: null, glass: 0.35, light: 0.5 }), shop('W', 6.1, 8.3, OFFICE, { n: 2, h: 2.75, frame: 0xd9d9d6 }), shop('W', 9.4, 13, OFFICE, { n: 2, h: 2.75 }), {
    panes: [['W', 14.6, 17.4, 0.9, 1.7, 0.05, BIG, OFFICE, 2], ...up(3, (k) => [['W', 6.2, 9, wb(k) + 0.95, wb(k) + 2.4, 0.05, BIG, OFFICE, 2, k + 1], ['W', 9.7, 13.2, wb(k) + 0.95, wb(k) + 2.4, 0.05, BIG, OFFICE, 3, k + 1], ['W', 13.9, 17.8, wb(k) + 0.95, wb(k) + 2.4, 0.05, BIG, OFFICE, 3, k + 1]]), ['W', 0.9, 4.7, 16.9, 18.1, 0.06, BIG, OFFICE, 3, 4]],
    boxes: [
      ['W', 0, 5.4, 2.95, 3.2, 0, 1, 0xb5645f], ['W', 0.3, 0.75, -0.6, 2.95, 0, 0.2, 0x5b3f35], ['W', 1.2, 2.2, 2.05, 2.5, 0, 0.05, 0xd8d5cc], ['W', 0, 0.5, 3.2, 15.5, 0, 0.16, WHITE], ['W', 5.2, 5.6, 3.2, 15.5, 0, 0.16, WHITE],
      // its top storey stands a little out over the brown glass
      ['W', 0, 5.6, 15.5, 18.9, -3, 0.04, WHITE], ['W', -0.1, 6.2, 15.5, 16.3, 0, 1, WHITE], ['W', 0, 6, 18.7, 18.95, 0, 1.1, WHITE],
      ...up(3, (k) => [['W', 5.8, 18.5, wb(k) - 0.25, wb(k), 0, 1.25, WHITE], ['W', 5.8, 18.5, wb(k), wb(k) + 0.7, 1.1, 1.25, WHITE], ['W', 5.8, 5.95, wb(k), wb(k) + 0.7, 0, 1.1, WHITE], ['W', 18.35, 18.5, wb(k), wb(k) + 0.7, 0, 1.1, WHITE], ['W', 5.8, 18.5, wb(k) + 0.88, wb(k) + 0.93, 1.14, 1.2, 0xa04048]]),
      ['W', 5.6, 18.71, 15.6, 16.5, 0, 1.25, WHITE], ['W', 5.6, 18.71, 16.66, 16.71, 1.1, 1.16, 0xa04048], ['W', 18.4, 18.71, -0.6, 15.6, 0, 0.12, 0xdad7d2],
      ['W', 6.1, 8.4, 3.55, 5.5, 0.02, 0.1, 0x8d8b88], ['W', 14.5, 17.5, 3.55, 5.5, 0.02, 0.1, 0x9b9996], ['W', 14.5, 17.5, 1.75, 2.8, 0.02, 0.12, 0xa3a19d], ...up(4, (k) => [['W', 14.5, 17.5, 3.9 + 0.4 * k, 3.93 + 0.4 * k, 0.1, 0.115, 0x7d7b78], ['W', 6.1, 8.4, 3.9 + 0.4 * k, 3.93 + 0.4 * k, 0.1, 0.115, 0x737170]]), ['W', 9.3, 13.1, 2.85, 3.5, 0, 0.12, WHITE], ['W', 14.5, 17.5, -0.4, 0.85, 0, 0.1, 0xdedbd6],
      ['W', 3.2, 4, 3.25, 3.85, 0.1, 0.5, 0xd9d6ce], ['W', 4.1, 4.9, 3.25, 3.8, 0.1, 0.5, 0xd9d6ce],
    ],
    rounds: [['W', 9.4, 1, 0.26, G1, 15.6, 0xc58a90]], cloths: [['W', 6, 11.6, 15.5, 1.7, 0.75, 0xcbbfa9], ['W', 11.8, 18.2, 15.5, 1.7, 0.75, 0xcbbfa9]],
    boards: [['W', 0.5, 5.2, 3.2, 15.5, 0.05, 'brown'], ['W', 9.3, 13.1, 3.5, 5.6, 0.09, 'zenith', 0.35], ['W', 9.5, 12.9, 0.25, 1.35, 0.16, 'offer', 0.2], ['W', 11, 14.4, wb(1) - 0.15, wb(1) + 0.95, 1.28, 'art', 0.1]],
  }),
  pictures: {
    brown: [190, 500, (g, w, h) => { ground(g, w, h, '#54402f'); const r = dice(31); for (let y = 0; y < 8; y++) for (let x = 0; x < 3; x++) { const q = 0.8 + 0.35 * r(); (g.fillStyle = y % 2 ? `rgb(${[134, 104, 74].map((c) => Math.round(c * q))})` : `rgb(${[60, 51, 44].map((c) => Math.round(c * q))})`), g.fillRect(4 + x * 62, 4 + y * 62, 58, 58); if (!(y % 2)) (g.fillStyle = '#8b6d50'), g.fillRect(4 + x * 62, 42 + y * 62, 58, 20), (g.fillStyle = '#c9c3b6'), g.fillRect(32 + x * 62, 6 + y * 62, 3, 34); } }],
    zenith: [380, 210, (g, w, h) => { ground(g, w, h, '#4b4746'), (g.fillStyle = '#5d5855'); for (let y = 6; y < h; y += 14) g.fillRect(0, y, w, 7); says(g, 'ZéniΘ', w / 2 + 3, h * 0.5 + 4, w * 0.93, 'round', 132, '#7d1218'), says(g, 'ZéniΘ', w / 2, h * 0.5, w * 0.93, 'round', 132, '#d7262b'); }],
    offer: [260, 90, (g, w, h) => { ground(g, w, h, '#e9e5e2'), (g.fillStyle = '#c2242b'), g.beginPath(), g.moveTo(w * 0.42, 0), g.lineTo(w, 0), g.lineTo(w, h), g.lineTo(w * 0.7, h), g.fill(), (g.fillStyle = '#c2242b'), g.fillRect(12, 20, 60, 8), g.fillRect(12, 38, 84, 6); }],
    art: [300, 98, (g, w, h) => { ground(g, w, h, '#17181c'), (g.fillStyle = '#d9dade'), g.fillRect(28, 20, 180, 5), g.fillRect(222, 20, 52, 5), says(g, 'ART', w * 0.58, h * 0.64, 110, 'plain', 44, '#eceef2', 800), g.beginPath(), g.arc(w * 0.28, h * 0.62, 17, 0, 7), g.fill(); }],
  },
  street: [['bush', 'W', 11, 3.6, 0.8], ['bush', 'W', 8.6, 3.8, 0.7]],
};

// ---- INTERAMERICAN over the motorcycle shops
const CON = 0xc9c3b1, G2 = 6.2, F2 = 3.35, cb = (k) => G2 + F2 * k, dark = { n: 1, h: 5.3, frame: 0x202224, low: 0.2 };
const moto = {
  name: 'papanastasiou-karamanli moto', at: AT, seed: 32490, levels: 5, gf: G2, fh: F2, back: 0, first: 9, paint: 0xc6c1b2, worn: 0.25,
  ring: [[41, -19, 2], [41.8, -14.1, 2], [44.9, -9.5, 2], [40.2, -5.7, 0], [32, -1.4, 1], [25.9, -22, 0], [32.7, -27.9, 0]], frames: { W: { wall: 4 } }, storeys: { 4: [[21.48, 'blind']] },
  plain: [['W', 0, null, -0.8, G2, 0, 0xe2e0dc]],
  ...all(shop('W', 0.5, 3.6, SMALL, { ...dark, h: 3.1 }), shop('W', 4.6, 9.7, SMALL, { ...dark, n: 3 }), shop('W', 14.2, 15.7, SMALL, dark), shop('W', 16.4, 21.2, SMALL, { ...dark, n: 2 }), entrance('W', 10.4, 13.7, 3, { wood: 0x3b3d40, jamb: null, glass: 0.05, leaves: 3 }), {
    panes: [...up(4, (k) => [['W', 1.1, 5.2, cb(k) + 0.1, cb(k) + 2.3, 0.05, BIG, OFFICE, 3, k + 1], ['W', 5.8, 9.4, cb(k) + 0.1, cb(k) + 2.3, 0.05, BIG, OFFICE, 2, k + 1], ['W', 11, 15.4, cb(k) + 0.1, cb(k) + 2.3, 0.05, BIG, OFFICE, 3, k + 1], ['W', 16.2, 20.6, cb(k) + 0.1, cb(k) + 2.3, 0.05, BIG, OFFICE, 3, k + 1]]), ['W', 10.4, 13.7, 3.6, 5.4, 0.05, BIG, OFFICE, 2]],
    boxes: [
      ...[[-0.05, 0.42], [3.75, 4.5], [9.85, 10.3], [13.8, 14.1], [15.85, 16.3], [21.25, 21.5]].map(([a, z]) => ['W', a, z, -0.8, 5.7, 0, 0.5, 0xe9e7e4]), ['W', 0, 21.48, 5.45, G2, 0, 0.55, 0xdedbd4], ['W', 10.3, 13.8, 3.05, 3.5, 0, 0.6, 0xe4e2de], ...up(5, (k) => [['W', 0.5, 3.6, 3.25 + 0.42 * k, 3.5 + 0.42 * k, 0.05, 0.14, 0x6c6e70]]),
      ...up(4, (k) => [[0.5, 9.7], [10.6, 21.2]].flatMap(([a, z], j) => { const o = j ? 1.35 : 1.6, y = cb(k) - 0.1; return [['W', a, z, y - 0.25, y, 0, o, CON], ['W', a, z, y - 0.25, y + 0.55, o - 0.14, o, CON], ['W', a, a + 0.14, y, y + 0.55, 0, o - 0.14, CON], ['W', z - 0.14, z, y, y + 0.55, 0, o - 0.14, CON], ['W', a, z, y + 0.95, y + 1, o - 0.1, o - 0.04, 0x37393b]]; })),
      ['W', 0, 0.4, G2, 19.6, 0, 0.5, CON], ['W', 9.85, 10.45, G2, 19.6, 0, 0.5, CON], ['W', 0.3, 21.48, 19.35, 19.7, -0.5, 1.5, CON], ['W', 3.9, 6, cb(1) + 0.95, cb(1) + 1.05, 1.4, 1.5, 0x8f8f8b],
      ...[[7.4, 0], [8.4, 2], [9.2, 1], [14.9, 3], [19.7, 1]].map(([u, k]) => ['W', u, u + 0.8, cb(k) + 2.4, cb(k) + 2.95, 0.1, 0.45, 0xdedcd4]),
    ],
    rails: up(4, (k) => [['W', 0.5, 9.7, cb(k) + 0.45, 0.45, 1.53, 'bars', 0x37393b], ['W', 10.6, 21.2, cb(k) + 0.45, 0.45, 1.28, 'bars', 0x37393b]]),
    cloths: [['W', 1.3, 4.8, cb(2) - 0.35, 1.55, 1.2, 0x9b968c], ['W', 5.2, 8.6, cb(2) - 0.35, 1.55, 1.2, 0xb0aba0], ['W', 14.4, 18.4, cb(1) - 0.35, 1.3, 0.8, 0x9b968c]],
    boards: [['W', 1.6, 20.6, 18.05, 19.4, 1.66, 'inter', 0.5], ['W', 1.5, 9.6, 3.05, 3.75, 0.62, 'riders', 0.6], ['W', 16.6, 20.8, 3, 3.75, 0.2, 'nik', 0.6], ['W', 11, 18.2, cb(1) - 0.35, cb(1) + 1, 1.42, 'orange', 0.35], ['W', 18.6, 20.8, cb(1) - 0.35, cb(1) + 0.85, 1.42, 'ae', 0.2]],
  }),
  pictures: {
    inter: [760, 54, (g, w, h) => { ground(g, w, h, '#eceae8'), (g.fillStyle = '#c8475a'), g.fillRect(24, 26, 74, 3), g.fillRect(w - 98, 26, 74, 3); for (const x of [150, 164]) g.save(), g.translate(x, h / 2), g.rotate(Math.PI / 4), (g.strokeStyle = '#c22a44'), (g.lineWidth = 6), g.strokeRect(-9, -9, 18, 18), g.restore(); says(g, 'INTERAMERICAN', w * 0.54, h * 0.54, w * 0.58, 'plain', 42, '#c22a44', 600); }],
    riders: [560, 50, (g, w, h) => { ground(g, w, h, '#1f2326'), g.save(), g.transform(1, 0, -0.35, 1, 14, 0), says(g, "RIDER'S", w * 0.27, h * 0.54, w * 0.44, 'wide', 40, '#f1f3f4', 800), says(g, 'MARKET', w * 0.72, h * 0.54, w * 0.44, 'wide', 40, '#f1f3f4', 800), g.restore(); }],
    nik: plate(330, 60, '#1c1f21', [['Νικητάκης', 0.5, 'soft', 50, '#eef0f0']]),
    // most of the name is behind a tree in every photograph, so it stays strokes
    orange: [480, 90, (g, w, h) => { ground(g, w, h, '#6f7367'), (g.fillStyle = '#7e8276'); for (let x = 0; x < w; x += 12) g.fillRect(x, 0, 5, h); const r = dice(8); (g.fillStyle = '#ee5a1e'); for (let x = 14; x < w - 30; x += 30) g.beginPath(), g.ellipse(x + 10, 46, 8 + 5 * r(), 11 + 13 * r(), 0.6 * r(), 0, 7), g.fill(); }],
    ae: plate(150, 80, '#eceae6', [['Α.Ε.', 0.52, 'plain', 52, '#e4532a']]),
  },
  street: [['clear', 'W', 1.2, 4.6, 2, 'tree'], ['palm', 'W', 0.6, 4.4, 0.8], ...[4.6, 5.6, 6.6, 7.7, 8.8, 15, 16.2, 17.3, 18.4, 19.6, 20.6].map((u, k) => ['scooter', 'W', u, 3 + 0.3 * (k % 2), 80 + 9 * (k % 3)])],
};

// ---- the glass house at the tip
const FAIR = 0xe6e2d6, GLASS = '#5d93c4';
const mirror = (w, h, nx, ny, s, more) => [w, h, (g) => {
  const f = g.createLinearGradient(0, 0, w * 0.4, h), r = dice(s); f.addColorStop(0, '#a9c9e4'), f.addColorStop(0.35, GLASS), f.addColorStop(0.7, '#3f6d94'), f.addColorStop(1, '#2d4a5c'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) (g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.16 * r()})` : `rgba(10,30,50,${0.2 * r()})`), g.fillRect((x * w) / nx, (y * h) / ny, w / nx, h / ny);
  (g.fillStyle = 'rgba(16,32,52,.8)'); for (let x = 0; x <= nx; x++) g.fillRect((x * w) / nx - 1, 0, 2, h); for (let y = 0; y <= ny; y++) g.fillRect(0, (y * h) / ny - 1, w, 2);
  more?.(g);
}];
const care = {
  name: 'papanastasiou-karamanli care', at: AT, seed: 10480, levels: 5, gf: 5.2, fh: 3.65, back: 0, first: 9, paint: FAIR,
  ring: [[32, -1.4, 0], [40.2, -5.7, 2], [43.9, -1.8, 2], [52.3, -10.2, 1], [60.4, 0.3, 2], [52.6, 9.2, 2], [41.8, 16.7, 1], [36, 13.7, 1]], frames: { W: { wall: 7 }, S: { wall: 6 }, E: { wall: 5 } }, storeys: { 5: [[13.15, 'blind']], 6: [[6.53, 'blind']], 7: [[15.62, 'blind']] },
  plain: [['W', 0, null, -0.8, 5.2, 0, FAIR], ['S', 0, null, -0.8, 5.2, 0, 0xb9c4c2], ['E', 0, null, -0.8, 5.2, 0, FAIR]],
  ...all(shop('W', 2.3, 7.3, SMALL, { n: 3, h: 4.6, frame: 0x55595c }), shop('E', 1.5, 6.5, OFFICE, { n: 3, h: 3.2 }), entrance('W', 9.6, 10.9, 2.7, { wood: 0xc9d0cf, jamb: null, leaves: 1, glass: 0.05, light: 0 }), entrance('S', 2.4, 4.3, 2.8, { wood: 0xc9d0cf, jamb: null, glass: 0.05, light: 0 }), {
    panes: [...up(2, (k) => [['E', 1.2, 12, 6.2 + 3.65 * k, 8 + 3.65 * k, 0.05, BIG, OFFICE, 5, k + 1]]), ['W', 8.4, 9.4, 0.3, 2.7, 0.06, BIG, OFFICE], ['W', 11.1, 14.9, 0.3, 2.7, 0.06, BIG, OFFICE, 2], ['W', 0.6, 15, 16.8, 18.5, 0.04, BIG, OFFICE, 6, 4], ['S', 0.3, 6.2, 16.8, 18.5, 0.04, BIG, OFFICE, 2, 4]],
    boxes: [
      ['W', 7.5, 8.05, -0.8, 15.6, 0, 0.4, 0xeeebe2], ['W', 0, 2.1, -0.8, 5.2, 0, 0.3, 0xe9e7e2], ['W', 0, 1.5, 5.2, 15.6, 0, 0.3, FAIR],
      ['W', 0, 15.7, 15.5, 16.7, 0, 1.3, FAIR], ['S', -0.1, 6.6, 15.5, 16.7, 0, 1.3, FAIR], ['W', 0, 15.7, 18.75, 19.75, 0, 1.3, FAIR], ['S', -0.1, 6.6, 18.75, 19.75, 0, 1.3, FAIR], ['E', -0.1, 1.2, 15.5, 19.75, 0, 1.3, FAIR],
      ...[0, 6.2, 15].map((u) => ['W', u, u + 0.55, 16.7, 18.75, 0.7, 1.3, FAIR]), ['S', 6.1, 6.6, 16.7, 18.75, 0.7, 1.3, FAIR],
      ['W', 11, 11.35, 5.15, 5.3, 0.05, 0.12, 0x3b4a55], ['W', 8.1, 8.9, 1.35, 1.95, 0.1, 0.45, 0xdad8d2], ['W', 8.1, 8.9, 2.1, 2.7, 0.1, 0.45, 0xdad8d2],
    ],
    rounds: [['W', 15.55, 0.35, 0.42, -0.8, 15.6, 0xe7e6e2], ['S', 6.35, 0.3, 0.42, -0.8, 15.6, 0xe7e6e2]],
    rails: [['W', 0.5, 15, 16.7, 0.8, 1.2, 'bars', 0x4a4c4e], ['S', 0.1, 6.2, 16.7, 0.8, 1.2, 'bars', 0x4a4c4e]],
    boards: [['W', 1.5, 7.5, 5.3, 15.5, 0.06, 'left', 0.05], ['W', 8.05, 15.15, 5.3, 15.5, 0.06, 'right', 0.12], ['S', 0.35, 5.95, 5.3, 15.5, 0.06, 'tip', 0.12], ['W', 8.1, 15.1, 2.85, 4.9, 0.08, 'poly', 0.35], ['S', 0.4, 5.9, 3, 5, 0.08, 'bank', 0.2]],
  }),
  pictures: {
    left: mirror(210, 340, 5, 10, 5),
    right: mirror(420, 600, 7, 11, 9, (g) => { says(g, 'GENERAL', 212, 262, 380, 'plain', 74, '#f6f8fa', 800), says(g, 'HEALTH CARE', 212, 336, 350, 'plain', 50, '#f6f8fa', 800); }),
    tip: mirror(230, 420, 5, 11, 21, (g) => { (g.fillStyle = 'rgba(14,34,44,.55)'), g.fillRect(0, 0, 230, 420), (g.fillStyle = '#57b083'); for (const [x, y] of [[115, 262], [98, 280], [132, 280], [115, 296]]) g.beginPath(), g.arc(x, y, 13, 0, 7), g.fill(); says(g, 'GHC', 115, 336, 130, 'plain', 48, '#f2f5f6', 800); }),
    poly: [440, 128, (g, w, h) => { ground(g, w, h, '#33434c'), (g.fillStyle = 'rgba(180,205,220,.25)'); for (let x = 0; x < w; x += 63) g.fillRect(x, 0, 2, h); says(g, 'ΔΙΑΓΝΩΣΤΙΚΟ', w * 0.52, 34, 250, 'plain', 34, '#eef2f4', 600), says(g, 'ΠΟΛΥΪΑΤΡΕΙΟ', w * 0.52, 76, 250, 'plain', 34, '#eef2f4', 600), (g.fillStyle = '#2b4f9e'), g.fillRect(w * 0.62, 100, w * 0.36, 20), (g.fillStyle = '#dfe6f4'), g.fillRect(w * 0.65, 107, 60, 5), g.fillRect(w * 0.82, 107, 56, 5); }],
    bank: [330, 120, (g, w, h) => { ground(g, w, h, '#e9ecec'), (g.strokeStyle = '#e07a3a'), (g.lineWidth = 6); for (const x of [140, 156, 172, 188]) g.beginPath(), g.moveTo(x, 36), g.lineTo(x, 66), g.stroke(); g.beginPath(), g.moveTo(130, 30), g.lineTo(164, 14), g.lineTo(198, 30), g.stroke(), (g.fillStyle = '#2b4f9e'), g.fillRect(0, 92, w, 28); }],
  },
  street: [2.8, 3.9, 5, 6.1, 7.2].map((u, k) => ['scooter', 'W', u, 2.8 + 0.3 * (k % 2), 84 + 8 * (k % 3)]),
};

// ---- the block of THE ESPRESSONIST: smooth beige balconies round the corner
const SANDY = 0xd9ceb4, TEAL = 0x83b5b2, G4 = 6.1, F4 = 2.95;
const cafe = {
  name: 'papanastasiou-karamanli cafe', at: AT, seed: 32488, levels: 6, gf: G4, fh: F4, back: 0, first: 9, paint: 0xd3c8ae, worn: 0.2,
  ring: [[-34.7, -31, 1], [-29.5, -25.5, 1], [-41.7, -14.5, 1], [-47.1, -20, 0], [-44.2, -23.3, 2]], frames: { N: { wall: 0 }, S: { wall: 1 }, b: { wall: 1, from: [15.6, 0], to: [16.43, -0.9] } }, storeys: { 0: [[7.57, 'blind']], 1: [[16.43, 'blind']] },
  plain: [['N', 0, null, -0.8, G4, 0, 0x4b4a46], ['S', 0, 6.2, -0.8, G4, 0, 0xcfc4ab, 0.3], ['S', 6.2, null, -0.8, G4, 0, 0x3a3936]],
  ...all(shop('S', 6.9, 10.6, CAFE, { h: 3, n: 2 }), shop('S', 11, 15.6, CAFE, { h: 3, n: 2 }), shop('N', 0.8, 5.5, CAFE, { h: 3, n: 3 }), {
    panes: [...up(5, (k) => [['S', 8.2, 10, G4 + F4 * k + 0.1, G4 + F4 * k + 2.2, 0.05, BIG, 0, 1, k + 1], ['S', 11.2, 14.4, G4 + F4 * k + 0.1, G4 + F4 * k + 2.2, 0.05, BIG, 0, 2, k + 1], ['N', 1.4, 3.6, G4 + F4 * k + 0.1, G4 + F4 * k + 2.2, 0.05, BIG, 0, 2, k + 1], ['N', 4.6, 6.4, G4 + F4 * k + 0.1, G4 + F4 * k + 2.2, 0.05, BIG, 0, 1, k + 1], ['S', 5.7, 6.7, G4 + F4 * k + 0.9, G4 + F4 * k + 2.1, 0.05, BIG, 0, 1, k + 1]]), ['N', 5.9, 7.4, 3.5, 5.3, 0.05, BIG, OFFICE, 2]],
    boxes: [
      ['S', 6.2, 16.5, 3.35, 5.75, 0, 0.35, TEAL], ['N', -0.05, 5.6, 3.35, 5.75, 0, 0.35, TEAL], ['S', 15.9, 16.6, -0.8, 3.4, 0, 0.42, TEAL], ['N', -0.1, 0.5, -0.8, 3.4, 0, 0.42, TEAL], ['S', 6.2, 6.7, -0.8, 3.4, 0, 0.35, TEAL], ['S', 6.8, 8.6, 3.6, 5.5, 0.35, 0.42, 0x7d5336], ['S', 7.67, 7.72, 3.6, 5.5, 0.42, 0.45, 0x51341f], ['N', 5.6, 7.57, 3.1, 3.5, 0, 0.3, 0x8d8a80],
      ['S', 6.6, 16.6, G4 - 0.3, G4, 0, 1.2, SANDY], ...up(5, (k) => [['S', 7.6, 7.72, G4 + F4 * k - 0.1, G4 + F4 * k + 2.75, 0, 1, SANDY]]), ...[[1.2, 0], [1.2, 2], [1.2, 4]].map(([u, k]) => ['S', u, 5, G4 + F4 * k + 0.2, G4 + F4 * k + 5.5 > 21 ? 20.6 : G4 + F4 * k + 5.5, 0, 0.035, 0xc9bda2]), ['S', 0, 7.6, 20.7, 21.6, -0.3, 0.1, SANDY], ...up(4, (k) => [['S', 5.4, 6.9, G4 + F4 * k + 2.2, G4 + F4 * k + 2.32, 0, 0.5, SANDY]]),
    ],
    sweeps: up(6, (k) => [{ path: [['S', 7.7], ['S', 15.2], ['N', 1], ['N', 7.5]], col: SANDY, profile: [[0, G4 + F4 * k - 0.24], [1.3, G4 + F4 * k - 0.24], [1.3, G4 + F4 * k + 0.55], [1.18, G4 + F4 * k + 0.55], [1.18, G4 + F4 * k], [0, G4 + F4 * k]] }]),
    rails: up(5, (k) => [['S', 7.7, 15.6, G4 + F4 * k + 0.55, 0.4, 1.24, 'bars', 0xb9b3a2], ['N', 0.6, 7.5, G4 + F4 * k + 0.55, 0.4, 1.24, 'bars', 0xb9b3a2]]),
    cloths: [['S', 6.9, 15.7, 3.4, 1.7, 0.5, 0x2a2927], ['N', 0.6, 5.5, 3.4, 1.5, 0.5, 0x2a2927], ['S', 9, 14.8, G4 + F4 * 3 - 0.3, 1.6, 0.8, 0xc4bba8], ['N', 1.4, 6.4, G4 + F4 * 3 - 0.3, 1.6, 0.8, 0xc4bba8], ['S', 8, 14.8, G4 + F4 * 4 - 0.3, 1.6, 0.7, 0xb9ae98]],
    boards: [['S', 9.1, 15.5, 3.55, 5.55, 0.38, 'name', 0.45], ['N', 0.3, 5.4, 3.55, 5.55, 0.38, 'name', 0.45]],
  }),
  pictures: { name: [520, 180, (g, w, h) => {
    const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#7ba59e'), f.addColorStop(0.5, '#5f8c85'), f.addColorStop(1, '#7fa8a0'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
    (g.fillStyle = '#2f8fd0'), g.beginPath(), g.arc(66, 104, 30, 0, 7), g.fill(), (g.fillStyle = '#17181a'), g.beginPath(), g.ellipse(84, 78, 26, 17, 0.7, 0, 7), g.fill(), g.beginPath(), g.moveTo(80, 84), g.lineTo(116, 124), g.lineTo(92, 124), g.fill();
    says(g, 'THE', 152, 104, 60, 'tight', 42, '#f4f7f6'), says(g, 'ESPRESSO', 262, 104, 140, 'tight', 42, '#124f86'), says(g, 'NIST', 372, 104, 72, 'tight', 42, '#f4f7f6');
  }] },
};

// ---- the nursery on the corner of the park: a low hall with a white canopy and plants
const plants = (s) => [300, 116, (g, w, h) => {
  ground(g, w, h, '#1d221c'); const r = dice(s);
  for (let k = 0; k < 150; k++) { const x = w * r(), y = h * (0.2 + 0.8 * r()), q = r(); (g.fillStyle = ['#3f6b35', '#5b8a45', '#2f5230', '#7aa352'][Math.floor(4 * r())]), g.beginPath(), g.ellipse(x, y, 5 + 11 * q, 4 + 8 * q, r() * 3, 0, 7), g.fill(); }
  for (let k = 0; k < 60; k++) (g.fillStyle = ['#e2516a', '#f1c84b', '#f3f0ea', '#c23a8b', '#ee7e36'][Math.floor(5 * r())]), g.beginPath(), g.arc(w * r(), h * (0.45 + 0.5 * r()), 3.5, 0, 7), g.fill();
  (g.fillStyle = '#6a4a30'); for (const y of [0.5, 0.78, 0.98]) g.fillRect(0, h * y, w, 4);
}];
const TREL = 0x54402e, posts = (f, a, z, n, h, col) => up(n, (k) => { const u = a + ((z - a) * k) / (n - 1); return [[f, u - 0.07, u + 0.07, -0.6, h, 0.6, 0.74, col]]; });
const nursery = {
  name: 'papanastasiou-karamanli nursery', at: AT, seed: 2793, levels: 1, gf: 3.5, fh: 3, back: 0, first: 9, paint: 0x6e6a5e,
  ring: [[-24.2, -18.3, 1], [-18.1, -8.8, 1], [-27.2, -2.8, 0], [-28.4, -4.8, 0], [-35.4, 1, 1], [-42.3, -7.4, 2]], frames: { E: { wall: 0 }, S: { wall: 1 }, N: { wall: 5 }, W: { wall: 4 } }, storeys: { 0: [[11.29, 'blind']], 1: [[10.9, 'blind']], 5: [[21.13, 'blind']], 4: [[10.87, 'blind']] },
  plain: [['E', 0, null, -0.8, 3.5, 0, 0x34382f], ['S', 0, null, -0.8, 3.5, 0, 0x34382f], ['N', 0, null, -0.8, 3.5, 0, 0x3d4038], ['W', 0, null, -0.8, 3.5, 0, 0x5a584e]],
  ...all(shop('E', 4.4, 7.4, SMALL, { h: 2.5, n: 2, frame: 0x3f6b4c }), {
    boxes: [...posts('E', 0.2, 11, 5, 2.8, 0x3f6b4c), ...posts('S', 0.3, 10.6, 6, 2.6, TREL), ...posts('N', 0.3, 20.8, 8, 2.6, TREL), ['E', 3.4, 11.2, 3.05, 3.85, 0.3, 0.9, 0xe6e6e0], ['E', 0, 3.4, 2.75, 2.9, 0, 1.2, TREL], ['S', 0, 10.9, 2.6, 2.75, 0, 1.2, TREL], ['N', 0, 21.1, 2.6, 2.75, 0, 1.2, TREL], ['S', 0, 10.9, 0.9, 0.98, 0.62, 0.72, TREL], ['N', 0, 21.1, 0.9, 0.98, 0.62, 0.72, TREL]],
    cloths: [['E', 3.4, 11.2, 3.1, 2.1, 0.45, 0xdcdcd6, 0.9], ['S', 0.4, 10.4, 2.7, 1.6, 0.3, 0x4a5147, 1.2]], rounds: [['N', 3.2, -1.6, 1.9, 3.4, 4.1, 0x8a918b]],
    boards: [['E', 4, 10.8, 3.12, 3.78, 0.94, 'name', 0.35], ['E', 0.3, 4.2, 0.1, 2.5, 0.06, 'plants', 0.15], ['E', 7.6, 11, 0.1, 2.5, 0.06, 'plants', 0.15], ['S', 0.2, 5.4, 0.1, 2.5, 0.06, 'plants', 0.1], ['S', 5.5, 10.7, 0.1, 2.5, 0.06, 'more', 0.1], ['N', 0.3, 6, 0.1, 2.5, 0.06, 'more', 0.1], ['N', 6.1, 12, 0.1, 2.5, 0.06, 'plants', 0.05]],
    glows: [['E', 6, 1.4, 3, 1.9, 2, 1.4]],
  }),
  pictures: { name: [540, 54, (g, w, h) => { ground(g, w, h, '#eceee9'), says(g, 'V', 36, h * 0.52, 40, 'plain', 50, '#2f7a3c', 800), says(g, 'HORTIS', 142, h * 0.56, 160, 'plain', 38, '#3a4a3c', 800), says(g, 'CULTURE', 316, h * 0.56, 176, 'plain', 38, '#7a867a', 400), (g.fillStyle = '#2f7a3c'), g.beginPath(), g.ellipse(462, 18, 22, 9, -0.4, 0, 7), g.fill(), g.beginPath(), g.ellipse(478, 37, 20, 8, 0.5, 0, 7), g.fill(); }], plants: plants(11), more: plants(47) },
  street: [['planter', 'E', 1.2, 1.7], ['planter', 'E', 3, 1.7], ['planter', 'E', 9.8, 1.8], ['bush', 'S', 2, 1.8, 0.7], ['bush', 'S', 5, 1.8, 0.8], ['bush', 'S', 8.4, 1.7, 0.6]],
};
const garden = {
  name: 'papanastasiou-karamanli garden', at: AT, seed: 2792, levels: 1, gf: 2.7, fh: 3, back: 0, first: 9, paint: 0x57513f,
  ring: [[-35.4, 1, 0], [-28.4, -4.8, 1], [-24.2, 2, 2], [-24.2, 4.7, 1], [-33.1, 5, 1]], frames: { E: { wall: 1 }, F: { wall: 2 }, S: { wall: 3 }, W: { wall: 4 } }, storeys: { 1: [[7.99, 'blind']], 2: [[2.7, 'blind']], 3: [[8.91, 'blind']], 4: [[4.61, 'blind']] },
  plain: ['E', 'F', 'S', 'W'].map((f) => [f, 0, null, -0.8, 2.7, 0, 0x3a3c2f]),
  boxes: [...posts('E', 0.2, 7.8, 5, 2.7, TREL), ...posts('S', 0.2, 8.7, 6, 2.7, TREL), ['E', 0, 8, 2.65, 2.8, 0, 1.1, TREL], ['S', 0, 8.9, 2.65, 2.8, 0, 1.1, TREL], ['F', 0, 2.7, 2.65, 2.8, 0, 0.8, TREL]],
  boards: [['E', 0.2, 7.8, 0, 2.5, 0.06, 'green'], ['S', 0.2, 8.7, 0, 2.5, 0.06, 'green'], ['F', 0.1, 2.6, 0, 2.5, 0.06, 'green']],
  pictures: { green: plants(91) },
  street: [['privet', 'S', 10.5, 5, 1.9], ['bush', 'S', 6, 2, 0.9], ['bush', 'S', 2.4, 2, 0.8]],
};

// ---- the pointed house with the chemist's on its nose
const CREAM = 0xdcc096, G5 = 5.5, F5 = 3, wrap = [['W', 4], ['W'], ['S'], ['E', 24.8]];
const nose = {
  name: 'papanastasiou-karamanli nose', at: AT, seed: 2791, levels: 5, gf: G5, fh: F5, back: 0, first: 9, paint: 0xd9c6a4,
  ring: [[-29, -57.2, 0], [-17.6, -67.5, 2], [-15.5, -69, 0], [-13.5, -69.1, 1], [-11.9, -43.9, 1], [-17.1, -43.6, 1]], frames: { E: { wall: 3 }, S: { wall: 4 }, W: { wall: 5 } }, storeys: { 3: [[25.25, 'blind']], 4: [[5.21, 'blind']], 5: [[18.08, 'blind']] },
  plain: [['S', 0, null, -0.8, G5, 0, 0x4b4c50], ['W', 0, null, -0.8, G5, 0, 0x4b4c50], ['E', 0, null, -0.8, G5, 0, 0x4b4c50]],
  ...all(shop('W', 10.6, 13.6, PHARMACY, { h: 2.9 }), shop('W', 14.2, 17, PHARMACY, { h: 2.9 }), shop('W', 1.2, 4.6, SMALL, { h: 2.9 }), shop('W', 5.4, 9.6, SMALL, { h: 2.9 }), shop('E', 1.2, 4.2, PHARMACY, { h: 2.9 }), shop('E', 12, 16, SMALL, { h: 2.9 }), shop('E', 17, 23, SMALL, { h: 2.9, n: 3 }), entrance('E', 8.4, 10.4, 2.9, { wood: 0x5a5046 }), {
    panes: up(4, (k) => [['S', 0.7, 2.4, G5 + F5 * k + 0.05, G5 + F5 * k + 2.2, 0.05, BIG, 0, 1, k + 1], ['S', 3, 4.6, G5 + F5 * k + 0.05, G5 + F5 * k + 2.2, 0.05, BIG, 0, 1, k + 1], ...[6, 9.4, 12.8, 16].map((u) => ['W', u - 0.9, u + 0.9, G5 + F5 * k + 0.05, G5 + F5 * k + 2.2, 0.05, BIG, 0, 1, k + 1]), ...[2.4, 6, 9.6, 13.2, 16.8, 20.4].map((u) => ['E', u - 0.9, u + 0.9, G5 + F5 * k + 0.05, G5 + F5 * k + 2.2, 0.05, BIG, 0, 1, k + 1])]),
    boxes: [['S', 0.6, 4.7, 0.5, 2.75, 0, 0.1, 0xb9babb], ['W', 9.9, 10.3, -0.8, 3, 0, 0.12, 0x8a7a62], ['W', 0, 9.9, 3.1, 4.3, 0, 0.2, 0x5b5751], ['E', 5, 25.2, 3.1, 4.3, 0, 0.2, 0x5b5751], ['S', 0, 5.2, 17.4, 18.2, -2, 0, 0xd9c6a4]],
    sweeps: [...up(5, (k) => [{ path: wrap, col: CREAM, profile: [[0, G5 + F5 * k - 0.32], [1.4, G5 + F5 * k - 0.32], [1.4, G5 + F5 * k + 0.1], [0, G5 + F5 * k + 0.1]] }]), { path: [['W', 10.4], ['W'], ['S'], ['E', 4.8]], col: 0xf0f0f0, profile: [[0, 3.05], [0.55, 3.05], [0.6, 3.2], [0.6, 5.1], [0, 5.15]] }],
    rails: up(5, (k) => [['W', 4, 18.6, G5 + F5 * k + 0.1, 0.9, 1.33, 'bars', 0xe3dfd6], ['S', -0.7, 6, G5 + F5 * k + 0.1, 0.9, 1.33, 'bars', 0xe3dfd6], ['E', -0.7, 24.8, G5 + F5 * k + 0.1, 0.9, 1.33, 'bars', 0xe3dfd6]]),
    cloths: [['S', 0.2, 5, G5 + F5 * 2 - 0.35, 1.7, 0.7, 0xc99a68], ['S', 0.2, 5, G5 + F5 * 3 - 0.35, 1.7, 0.7, 0xcfa06c], ['W', 6, 17.6, G5 + F5 * 3 - 0.35, 1.7, 0.6, 0xcfa06c], ['W', 9, 17.6, G5 + F5 * 2 - 0.35, 1.7, 0.7, 0xc99a68], ['E', 0.6, 9, G5 + F5 * 4 - 0.35, 1.7, 0.6, 0xc99a68], ['E', 4, 14, G5 + F5 * 2 - 0.35, 1.7, 0.7, 0xcfa06c]],
    boards: [['S', 0.35, 4.9, 3.75, 4.75, 0.64, 'name', 0.7], ['S', 1.1, 2.1, 0.75, 2.5, 0.12, 'ad', 0.15], ['S', 3, 3.9, 0.75, 2.5, 0.12, 'ad2', 0.15], ['E', 0.9, 2.1, 3.3, 4.5, 1.6, 'cross', 0.8]],
  }),
  pictures: {
    name: [430, 94, (g, w, h) => { ground(g, w, h, '#f0f0f0'), says(g, 'ΦΑΡΜΑΚΕΙΟ', w / 2 + 2, h * 0.52 + 2, w * 0.92, 'plain', 66, '#0f5c37', 700), says(g, 'ΦΑΡΜΑΚΕΙΟ', w / 2, h * 0.52, w * 0.92, 'plain', 66, '#22a35a', 700); }],
    ad: [90, 158, (g, w, h) => { ground(g, w, h, '#1f6b4c'), (g.fillStyle = '#d8e6da'), g.fillRect(0, 0, w, 52), (g.fillStyle = '#f0f4ee'), g.fillRect(12, 72, 54, 7), g.fillRect(12, 88, 40, 5), g.beginPath(), g.ellipse(w * 0.55, 126, 12, 22, 0, 0, 7), g.fill(); }],
    ad2: [80, 158, (g, w, h) => { ground(g, w, h, '#f1f1ee'), (g.fillStyle = '#e9b44c'), g.beginPath(), g.arc(26, 76, 13, 0, 7), g.fill(), (g.fillStyle = '#6fa8c9'), g.beginPath(), g.arc(50, 80, 14, 0, 7), g.fill(), (g.fillStyle = '#9a9c9c'), g.fillRect(14, 18, 52, 4), g.fillRect(14, 120, 50, 4), g.fillRect(20, 130, 38, 4); }],
    cross: [90, 90, (g, w, h) => { ground(g, w, h, '#123322'), (g.fillStyle = '#2bd46e'), g.fillRect(32, 6, 26, 78), g.fillRect(6, 32, 78, 26), (g.fillStyle = '#123322'), g.fillRect(41, 15, 8, 60), g.fillRect(15, 41, 60, 8); }],
  },
};
export const PORTRAITS = { '28_34': { 10476: zenith, 32490: moto, 10480: care, 32488: cafe, 2793: nursery, 2792: garden, 2791: nose } };
