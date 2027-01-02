// Πατησίων with Κεφαλληνίας, measured on panoramas of June 2023 (Mapillary 1064996111554103, 1101620874143547, 1434092214013375, 161090766948658, 249272107747965, 273726925155339, 619681460112532, 729972065545799
// 787723396057943, 1319596122238364 and 945828319868871) and of July 2022 (365595015599377, 611473910333081, 1108133156498809: what trees and shade hid later) that tools/fronts-flat.py straightened. See src/world/portrait.js for what the numbers are. The places that come with these photos are up to 4 m off: each front was found again from its own corner.
// The posters of the cinema and of the clinic changed with the season or showed faces: only their colours are here.
import { BAKERY, BIG, CAFE, CLOTHES, DOOR, MARKET, OFFICE, PHARMACY, SHOP, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [-147, -2624];
const up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Windows in a wall without balconies: one bay of them on each storey. */
const bays = (f, us, n, gf, fh, half = 1.4) => us.flatMap((u) => up(n, (k) => [[f, u - half, u + half, gf + fh * k, gf + fh * (k + 1) - 0.02, 0.04, WINDOW, 0, 1, k + 1]]));
/** An awning over the balcony of storey k. */
const cloth = (f, a, z, k, gf, fh, col, out = 1.45, drop = 1) => [f, a, z, gf + fh * k - 0.3, out, drop, col];
const strokes = (g, x, y, wide, high, col, seed) => { const r = dice(seed); (g.strokeStyle = col), (g.lineWidth = high * 0.16), (g.lineCap = 'round'); for (let q = x; q < x + wide; q += high * 0.7) g.beginPath(), g.moveTo(q, y + high * (0.2 + 0.6 * r())), g.quadraticCurveTo(q + high * 0.3, y + high * r(), q + high * 0.45, y + high * (0.1 + 0.8 * r())), g.stroke(); };
const scrawl = (back, inks, seed, slats = 0) => (g, w, h) => {
  ground(g, w, h, back); const r = dice(seed); g.lineJoin = g.lineCap = 'round';
  for (let k = 0; k < 6; k++) { g.strokeStyle = inks[k % inks.length], g.lineWidth = 2 + 3 * r(); let x = w * (0.04 + 0.15 * k), y = h * (0.4 + 0.3 * r()); g.beginPath(), g.moveTo(x, y); for (let q = 0; q < 5; q++) { const X = x + w * (0.12 * r() - 0.02), Y = h * (0.35 + 0.5 * r()); g.quadraticCurveTo(x + 10, Y, X, Y), (x = X); } g.stroke(); }
  if (slats) { (g.fillStyle = 'rgba(0,0,0,.28)'); for (let y = 0; y < h; y += slats) g.fillRect(0, y, w, 2); }
};
/** A shop window with dressed dummies; `lit` are the thin white tubes round them. */
const dummies = (back, cols, lit) => (g, w, h) => {
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, back[0]), f.addColorStop(1, back[1]), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  cols.forEach((col, k) => {
    const x = (w * (k + 0.5)) / cols.length, s = h * 0.17; (g.fillStyle = col), g.beginPath(), g.moveTo(x - s * 0.42, h * 0.36), g.lineTo(x + s * 0.42, h * 0.36), g.lineTo(x + s * 0.24, h * 0.54), g.lineTo(x + s * 0.55, h * 0.84), g.lineTo(x - s * 0.55, h * 0.84), g.lineTo(x - s * 0.24, h * 0.54), g.fill();
    (g.fillStyle = '#c9c5bd'), g.fillRect(x - 2, h * 0.31, 4, h * 0.05), g.fillRect(x - s * 0.2, h * 0.84, 3, h * 0.1), g.fillRect(x + s * 0.12, h * 0.84, 3, h * 0.1);
    if (lit && k % 2 === 0) (g.strokeStyle = '#fff3e2'), (g.lineWidth = 3), g.strokeRect(x - s * 0.7, h * 0.26, s * 1.4, h * 0.66);
  });
  (g.fillStyle = 'rgba(255,255,255,.09)'), g.beginPath(), g.moveTo(w * 0.1, h), g.lineTo(w * 0.3, 0), g.lineTo(w * 0.42, 0), g.lineTo(w * 0.22, h), g.fill(), (g.fillStyle = 'rgba(255,255,255,.35)'), g.fillRect(0, h * 0.95, w, h * 0.05);
};

/* Zara */
const STONE = 0xc3b5a4, SLATE = 0x3f423f, JOINT = 0x9d9080, GREEN = 0x1d7a5f;
const zaraSign = (g, w, h) => { ground(g, w, h, '#454843'), says(g, 'ZARA', w / 2, h * 0.54, w * 0.9, 'didot', h * 0.86, '#f3f2ee'); };
/** Pale windows with a dummy and a black rack of tubes. */
const zaraWindow = (g, w, h) => {
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#8d9894'), f.addColorStop(1, '#6f7976'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  (g.strokeStyle = '#1f2221'), (g.lineWidth = 3), g.strokeRect(w * 0.36, h * 0.3, w * 0.5, h * 0.6), g.beginPath(), g.moveTo(w * 0.55, 0), g.lineTo(w * 0.55, h * 0.3), g.stroke();
  for (const [x, a, b] of [[0.55, '#7d9cb4', '#6f8dac'], [0.78, '#eceae4', '#c9b79c']]) (g.fillStyle = a), g.fillRect(w * x - w * 0.05, h * 0.3, w * 0.1, h * 0.24), (g.fillStyle = b), g.fillRect(w * x - w * 0.045, h * 0.54, w * 0.09, h * 0.26);
  (g.fillStyle = '#d9d8d2'), g.fillRect(0, h * 0.93, w, h * 0.07);
};
const niche = (g, w, h) => { ground(g, w, h, '#4a4c49'); const f = g.createLinearGradient(0, 0, w * 0.6, 0); f.addColorStop(0, '#9c7446'), f.addColorStop(1, '#d9b684'), (g.fillStyle = f), g.fillRect(4, 5, w * 0.6, h - 10); (g.fillStyle = '#2b2320'), g.fillRect(w * 0.1, h * 0.7, w * 0.05, h * 0.14), g.fillRect(w * 0.17, h * 0.68, w * 0.05, h * 0.16), says(g, 'ZARA', w * 0.81, h * 0.55, w * 0.34, 'didot', h * 0.8, '#f3f2ee'); };
const G1 = 8.9, F1 = 3.15;
const zara = {
  name: 'patision-kefallinias zara', at: AT,
  street: [['clear', 'W', 4.9, 4.3, 1.5, 'tree'], ['clear', 'W', 14.4, 4.7, 1.5, 'tree'], ['mulberry', 'W', 5.1, 4.2, 0.75], ['bollard', 'W', 6.6, 4.6], ['bollard', 'W', 8, 4.6]], seed: 29182, levels: 5, gf: G1, fh: F1, back: 0, first: 1, sun: true, paint: 0xa99a86, slab: [0.28, 0xb7b0a2], worn: 0.35,
  flats: { rail: 'bars', iron: 0xa8a9a4, cloth: false },
  ring: [[27.4, -20.4, 2], [27.2, -18.7, 2], [29.9, -18.3, 2], [30.1, -19.9, 0], [38, -18.6, 2], [37.3, -13.1, 2], [44.8, -11.9, 2], [44.3, -9.9, 2], [52.4, -8.8, 0], [50.8, 0.7, 1], [17.1, -6.4, 1], [19.4, -21.8, 0]],
  frames: { S: { wall: 9 }, W: { wall: 10 } },
  storeys: { 9: [[0.9, 'blind', { tint: 0xc9bfae }], [13, 'flats'], [14.9, 'blind'], [17.4, 'flats', { deep: 1 }], [19.3, 'blind'], [21.8, 'flats', { deep: 1 }], [23.4, 'blind'], [25.9, 'flats', { deep: 1 }], [27.5, 'blind'], [34.45, 'flats']], 10: [[0.6, 'blind', { tint: 0xc9bfae }], [14.7, 'flats'], [15.57, 'blind', { tint: 0xc9bfae }]] },
  plain: [['S', 0, null, -0.8, 5.6, 0, STONE, 0.1], ['W', 0, null, -0.8, 5.6, 0, STONE, 0.1], ['S', 0, null, 5.6, G1, 0, 0xc4bcaf, 0.35], ['W', 0, null, 5.6, G1, 0, 0xc4bcaf, 0.35]],
  panes: [
    ...[[0.95, 4.6], [5.9, 9.1], [12.2, 14.95]].map(([a, z]) => ['W', a, z, 0.4, 3.45, 0.04, BIG, CLOTHES]), ['W', 9.2, 10.9, 0.05, 3.45, 0.04, DOOR, CLOTHES], ['S', 0.4, 3.5, 0.3, 3.5, 0.04, BIG, CLOTHES], ['S', 3.6, 6.4, 0.05, 3.5, 0.04, DOOR, CLOTHES],
    ...[[1.1, 4.6], [5.9, 10.9], [12.2, 14.9]].map(([a, z]) => ['W', a, z, 6.35, 8.25, 0.04, BIG, OFFICE]), ...[0.5, 5.2, 9.9, 14.6, 19.3, 24, 28.9].map((a) => ['S', a, a + 3.9, 6.35, 8.25, 0.04, BIG, OFFICE]),
    ['S', 25.2, 28.2, 0, 3.4, 0.04, DOOR], ['S', 29.7, 34.1, 0.4, 2.9, 0.04, BIG, CLOTHES],
  ],
  boxes: [
    ['W', 0.9, 4.6, 4.2, 5.4, 0, 0.05, 0x5c5f59], ['W', 5.9, 10.9, 4.2, 5.4, 0, 0.05, 0x23283a], ['W', 12.2, 15, 4.2, 5.4, 0, 0.05, 0x5c5f59], ['S', 0.4, 6.4, 4.3, 5.4, 0, 0.05, 0x5c5f59],
    ...[[0.9, 4.6], [5.9, 10.9], [12.2, 15]].map(([a, z]) => ['W', a, z, 3.48, 4.2, 0, 0.12, SLATE]), ['S', 0.4, 6.4, 3.52, 4.3, 0, 0.12, SLATE],
    // courses of the travertine
    ...[0.75, 1.6, 2.45, 3.3, 4.15, 5].map((y) => ['S', 6.45, 23.6, y, y + 0.035, 0, 0.012, JOINT]),
    ['S', 0, 34.45, 5.6, 5.85, 0, 0.14, 0xd0c8ba], ['W', 0, 15.57, 5.6, 5.85, 0, 0.14, 0xd0c8ba], ['S', 0, 34.45, 8.45, 8.8, 0, 0.3, 0x8c8376], ['W', 0, 15.57, 8.45, 8.8, 0, 0.3, 0x8c8376],
    ...[4.65, 9.35, 14.05, 18.75, 23.45, 28.2].map((u) => ['S', u, u + 0.4, 5.85, 8.45, 0, 0.1, 0xb1a899]),
    ['S', 14.2, 22.6, 3.7, 5.1, 0, 0.05, 0x3d2a22], ...[16.3, 18.4, 20.5].map((u) => ['S', u - 0.12, u + 0.12, 3.7, 5.1, 0, 0.08, 0x6d4531]),
    ['S', 24.2, 29.2, 3.55, 3.75, 0, 1.4, 0xd8d5cc], ['S', 29.4, 34.3, 3, 4.4, 0, 0.1, 0xb9d2c8],
  ],
  cloths: [cloth('W', 8.5, 14.6, 1, G1, F1, GREEN, 1.6, 1.3), cloth('W', 0.8, 7.5, 3, G1, F1, GREEN), cloth('W', 0.8, 7.5, 4, G1, F1, 0x2c5b4c), cloth('W', 8, 14.6, 4, G1, F1, 0x2c5b4c), cloth('W', 1, 7.6, 2, G1, F1, 0x2c5b4c, 0.8, 0.3), cloth('S', 1.2, 7, 1, G1, F1, GREEN, 1.6, 1.3), cloth('S', 7.2, 12.6, 1, G1, F1, GREEN), cloth('S', 1.2, 12.6, 3, G1, F1, 0x2c5b4c, 1.2, 0.6), cloth('S', 14.9, 17.4, 1, G1, F1, GREEN, 0.9, 0.5), cloth('S', 19.3, 21.8, 2, G1, F1, GREEN), cloth('S', 23.4, 25.9, 2, G1, F1, 0x2c5b4c)],
  boards: [...[2.75, 8.4, 13.6].map((u) => ['W', u - 0.95, u + 0.95, 3.52, 4.16, 0.14, 'sign', 0.5]), ['S', 2.4, 4.4, 3.56, 4.22, 0.14, 'sign', 0.5], ['W', 0.97, 4.58, 0.42, 3.44, 0.06, 'window', 0.35], ['W', 12.22, 14.93, 0.42, 3.44, 0.06, 'window', 0.35], ['W', 5.92, 9.08, 0.42, 3.44, 0.06, 'window', 0.35], ['S', 8.4, 16.7, 0.75, 1.8, 0.04, 'niche', 0.3], ['S', 30.4, 33.4, 3.2, 4.2, 0.12, 'silhouette', 0.2]],
  pictures: { sign: [220, 74, zaraSign], window: [200, 168, zaraWindow], niche: [560, 71, niche], silhouette: plate(240, 80, '#b9d2c8', [['Silhouette', 0.52, 'brush', 54, '#c23a56']]) },
  glows: [['W', 3, 1.3, 3, 2.2, 2.1, 1.9], ['W', 9.8, 1.3, 3.2, 2.8, 2.2, 1.5], ['S', 4.5, 1.3, 3, 2.8, 2.2, 1.5]],
};

/* The cinema next to it */
const CREAM = 0xd0c3a8;
const cinemaTop = (g, w, h) => { ground(g, w, h, '#e4e1da'), says(g, 'cinemax', w * 0.14, h * 0.5, w * 0.2, 'slab', h * 0.62, '#7e7b7d', 400), says(g, 'ΑΕΛΛΩ', w * 0.54, h * 0.54, w * 0.26, 'didot', h * 0.98, '#a5352f'), says(g, 'cinemax', w * 0.9, h * 0.5, w * 0.18, 'slab', h * 0.62, '#7e7b7d', 400); };
const pierced = (g, w, h) => { ground(g, w, h, '#cfc3a9'), (g.fillStyle = '#3a342b'); const s = h / 5; for (let y = 0, k = 0; y < h - 2; y += s, k++) for (let x = (k % 2) * s * 0.6; x < w; x += s * 1.35) g.fillRect(x + 2, y + 2, s, s - 5); };
const deep = (a, b, ray) => (g, w, h) => {
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, a), f.addColorStop(1, b), (g.fillStyle = f), g.fillRect(0, 0, w, h); (g.fillStyle = ray);
  for (let k = 0; k < 7; k++) g.beginPath(), g.moveTo(w * 0.45, -h * 0.1), g.lineTo(w * (0.02 + 0.15 * k), h), g.lineTo(w * (0.07 + 0.15 * k), h), g.fill();
};
const upright = (g, w, h) => { ground(g, w, h, '#16181b'), [...'ΑΕΛΛΩ'].forEach((c, k) => says(g, c, w / 2, h * (0.11 + 0.195 * k), w * 0.8, 'plain', w * 0.82, '#e9edf2')); };
const cinema = {
  name: 'patision-kefallinias cinema', at: AT, seed: 31856, levels: 2, gf: 8, fh: 7.6, back: 0, first: 9, paint: CREAM, worn: 0.45,
  ring: [[49.7, -36.2, 2], [49.1, -32.4, 2], [50.9, -32.1, 2], [50.5, -29.7, 2], [53.2, -29.3, 2], [51.6, -20.6, 2], [49, -21, 2], [48.7, -19.6, 2], [46.9, -19.9, 2], [46.4, -17.1, 0], [19.4, -21.8, 1], [22.8, -40.8, 2]],
  frames: { W: { wall: 10 } }, storeys: { 10: [[19.3, 'blind']] },
  plain: [['W', 0, null, -0.8, 8, 0, CREAM]],
  panes: [['W', 6, 14.2, 0.1, 3.4, 0.05, BIG, SMALL, 3], ['W', 6, 14.2, 3.5, 4.7, 0.05, BIG, SMALL, 3], ['W', 0.5, 1.6, 0, 2.5, 0.04, DOOR], ['W', 0.2, 18.4, 9.6, 13.2, 0.04, BIG, OFFICE, 12]],
  boxes: [
    ['W', 5.7, 6, -0.6, 4.8, 0, 0.16, 0xb8aa8e], ['W', 14.2, 14.5, -0.6, 4.8, 0, 0.16, 0xb8aa8e], ['W', 6, 14.2, 2.42, 2.5, 0.05, 0.09, 0xb5321f],
    ['W', 5.4, 15, 5.1, 5.3, 0, 1.5, 0xc8bba0], ['W', 5.6, 14.6, 5.3, 6, 0, 0.12, 0x4a3b34], ['W', 5.4, 15, 6, 6.15, 0, 0.5, 0xc8bba0], ['W', 0, 19.3, 9.35, 9.6, 0, 0.16, 0xb9ad93], ['W', 0, 19.3, 13.2, 13.45, 0, 0.14, 0xb9ad93], ['W', 0, 19.3, 14.3, 15.75, 0, 0.22, 0xe4e1da], ['W', 0, 19.3, 15.75, 15.9, 0, 0.3, 0x2f2d2a],
    ['W', 10.35, 10.6, 8.6, 14.9, 0, 1.15, 0x16181b], ...[1.5, 4, 6.5, 9, 13, 16].map((u) => ['W', u, u + 0.09, 7.4, 7.5, 0, 0.9, 0x2f2d2a]),
  ],
  boards: [['W', 0, 19.3, 14.32, 15.72, 0.24, 'top', 0.25], ['W', 1.5, 9.3, 9.45, 13.3, 0.2, 'blue', 0.35], ['W', 11.5, 18.4, 9.45, 13.3, 0.2, 'dark', 0.2], ['W', 7.4, 12.8, 6.18, 7.15, 0.3, 'word', 0.7], ['W', 2.3, 5.1, 4.95, 6.1, 0.03, 'pierced'], ['W', 15.4, 18.2, 4.95, 6.1, 0.03, 'pierced'], ['W', 2.3, 5.1, 3.6, 4.85, 0.08, 'blue', 0.4], ['W', 2.3, 5.1, 2.4, 3.5, 0.08, 'dark', 0.4], ['W', 0.2, 1.5, 5, 7.2, 0.08, 'sheet', 0.2]],
  pictures: { top: [660, 48, cinemaTop], blue: [210, 104, deep('#1c4d9c', '#0c1f4c', 'rgba(140,190,240,.22)')], sheet: [60, 100, deep('#34302e', '#121215', 'rgba(190,140,90,.14)')], dark: [180, 100, deep('#34302e', '#121215', 'rgba(190,140,90,.14)')], pierced: [170, 70, pierced], word: [260, 47, (g, w, h) => { ground(g, w, h, '#3b2f2c'), says(g, 'cinemax', w / 2, h * 0.46, w * 0.94, 'slab', h * 0.92, '#e8e5df', 400); }], upright: [54, 300, upright] },
  glows: [['W', 10, 2, 4.5, 2.8, 2.1, 1.3]],
};
// the upright sign looks up and down the avenue
cinema.frames.up = { wall: 10, from: [10.33, 1.15], to: [10.33, 0] }, cinema.frames.down = { wall: 10, from: [10.62, 0], to: [10.62, 1.15] };
cinema.boards.push(['up', 0.08, 1.07, 8.7, 14.2, 0.02, 'upright', 0.5], ['down', 0.08, 1.07, 8.7, 14.2, 0.02, 'upright', 0.5]);

/* The flats across from it, with the shop of the power company */
const EARTH = 0x877a6c, PALE = 0xb9ab97, G3 = 4.7, F3 = 3.05;
const power = (g, w, h) => {
  ground(g, w, h, '#dedddb'), (g.fillStyle = '#77777a'), g.beginPath(), g.moveTo(0, h * 0.1), g.bezierCurveTo(w * 0.3, h * 0.36, w * 0.5, -h * 0.02, w, h * 0.22), g.lineTo(w, h * 0.42), g.bezierCurveTo(w * 0.6, h * 0.26, w * 0.3, h * 0.66, 0, h * 0.42), g.fill();
  says(g, 'elpe', w * 0.4, h * 0.56, w * 0.2, 'round', h * 0.36, '#1f3c8c'), says(g, 'dison', w * 0.612, h * 0.53, w * 0.24, 'round', h * 0.36, '#4aa52f'), says(g, 'Store', w * 0.66, h * 0.84, w * 0.16, 'round', h * 0.2, '#8b8d92');
};
const waves = (back) => (g, w, h) => { ground(g, w, h, back); for (const [col, y, d] of [['#24407f', 0.5, -0.5], ['#5aa53a', 0.62, 0.35], ['#c5ccd4', 0.4, 0.4]]) (g.fillStyle = col), g.beginPath(), g.moveTo(0, h * y), g.quadraticCurveTo(w * 0.5, h * (y + d), w, h * (y - 0.12)), g.quadraticCurveTo(w * 0.5, h * (y + d + 0.09), 0, h * y), g.fill(); };
const office = (g, w, h) => { waves('#22282b')(g, w, h), (g.fillStyle = '#d6d8d6'), g.fillRect(w * 0.12, h * 0.66, w * 0.26, h * 0.24), g.fillRect(w * 0.6, h * 0.7, w * 0.24, h * 0.2); for (const [x, y] of [[0.14, 0.2], [0.66, 0.16]]) (g.fillStyle = '#2459c9'), g.fillRect(w * x, h * y, w * 0.2, h * 0.26), (g.fillStyle = '#69b63f'), g.fillRect(w * (x + 0.11), h * (y + 0.05), w * 0.06, h * 0.13); };
const apple = (g, w, h) => { ground(g, w, h, '#c9c5be'); (g.fillStyle = '#1b6f8e'), g.beginPath(), g.arc(w * 0.42, h * 0.46, h * 0.3, 0.75 * Math.PI, 2.05 * Math.PI), g.lineTo(w * 0.42, h * 0.52), g.fill(), g.beginPath(), g.ellipse(w * 0.45, h * 0.11, h * 0.1, h * 0.05, -0.7, 0, 7), g.fill(); says(g, 'iAndroid', w * 0.58, h * 0.8, w * 0.7, 'soft', h * 0.27, '#1c5f7c'); };
const store = {
  name: 'patision-kefallinias store', at: AT,
  street: [['mulberry', 'W', 4, 4.1, 0.5], ['mulberry', 'W', 9.8, 4.1, 1.1], ['mulberry', 'N', 8.3, 1.9, 0.8], ...[0.3, 1.6, 2.9, 5.5, 7.6, 12.4].map((u) => ['bollard', 'W', u, 4.6])], seed: 26251, levels: 7, gf: G3, fh: F3, back: 1, first: 1, sun: true, paint: EARTH, slab: [0.2, 0x9b9184], worn: 0.6,
  flats: { rail: 'bars', iron: 0xb4b2aa, cloth: false },
  ring: [[26.9, 6.3, 2], [26.7, 7.5, 1], [33.6, 8.6, 0], [31.4, 20.4, 2], [24.8, 19.2, 2], [24.4, 21.7, 2], [26.6, 22.1, 2], [25.8, 26.2, 0], [10.1, 23.5, 1], [13.3, 4, 1]],
  frames: { W: { wall: 8 }, N: { wall: 9 }, E: { wall: 1 } },
  storeys: { 8: [[1.3, 'blind', { tint: PALE }], [4, 'flats', { deep: 0.9 }], [7.2, 'blind'], [12.7, 'flats', { deep: 1.3 }], [16, 'blind'], [19.76, 'flats', { deep: 1 }]], 9: [[2.4, 'blind'], [6.4, 'flats', { deep: 1.2 }], [9.5, 'blind'], [12.4, 'flats', { deep: 0.9 }], [13.79, 'blind', { tint: PALE }]], 1: [[6.99, 'flats']] },
  plain: [['W', 0, null, -0.8, G3, 0, 0xb0a48f], ['N', 0, null, -0.8, G3, 0, 0xbdb8ae], ['E', 0, null, -0.8, G3, 0, 0x6d675e]],
  panes: [
    ...bays('W', [5.6, 14.4], 5, G3, F3), ...bays('N', [8, 1.2], 5, G3, F3, 1.15),
    ['W', 0.85, 3.9, 0.15, 2.65, 0.04, BIG, OFFICE], ['W', 4.2, 6.9, 0.05, 2.65, 0.04, SHOP, OFFICE], ['W', 7.6, 9.6, 0, 2.7, 0.04, DOOR], ['W', 12.9, 15.6, 0.1, 2.9, 0.04, SHOP, CAFE], ['W', 16.2, 19.6, 0.15, 3.1, 0.04, BIG, CLOTHES],
    ['N', 9.9, 13.1, 0.15, 2.65, 0.04, BIG, OFFICE], ['N', 0.5, 3, 0.1, 2.7, 0.04, BIG, SMALL], ['N', 3.7, 6.9, 0.2, 2.8, 0.04, BIG, CLOTHES],
  ],
  boxes: [
    ...[[0, 0.8], [6.95, 7.45]].map(([a, z]) => ['W', a, z, -0.8, 2.7, 0, 0.08, 0xd9d4ca]), ['N', 13.15, 13.79, -0.8, 2.7, 0, 0.08, 0xd9d4ca], ['W', 3.9, 4.2, 0, 2.7, 0, 0.08, 0xd9d4ca], ['N', 9.6, 9.9, -0.6, 2.7, 0, 0.08, 0xd9d4ca],
    ['W', 10.2, 12.2, 0, 3.6, 0, 0.05, 0x8c5a30], ['W', 10.45, 11.95, 0, 2.5, 0.05, 0.1, 0xa8672c], ['W', 12.4, 15.9, 2.95, 4.2, 0, 0.1, 0x2d2624], ['W', 15.95, 16.15, -0.6, 4.2, 0, 0.12, 0x5d5a57], ['W', 14.2, 15.4, 3.7, 4.4, 0.1, 0.6, 0xc9c6bd],
    ['N', 6.95, 7.5, 1.9, 3.6, 0, 0.55, 0xc9c6bd], ['N', 3.1, 3.6, -0.6, 4.2, 0, 0.08, 0xa8a39a], ['E', 1, 5.6, 0, 2.7, 0, 0.05, 0x57524b],
  ],
  sweeps: [{ path: [['N', 0], ['N'], ['W', null]], col: 0x77736d, profile: [[0, 4.3], [1.5, 4.42], [1.55, 4.72], [0, 4.76]] }],
  cloths: [cloth('W', 1.3, 6, 6, G3, F3, 0x8f8069, 1.5, 0.5), cloth('W', 6.4, 12.6, 6, G3, F3, 0x8f8069, 1.5, 0.5)],
  rails: [['W', 1.3, 19.7, G3 + 5 * F3, 1, 0.5, 'bars', 0xb4b2aa], ['N', 0.3, 13, G3 + 5 * F3, 1, 0.5, 'bars', 0xb4b2aa]],
  boards: [['W', 0.05, 7.4, 2.7, 4.3, 0.1, 'power', 0.45], ['N', 7.55, 13.75, 2.7, 4.3, 0.1, 'power', 0.45], ['W', 0.87, 3.88, 0.17, 2.64, 0.06, 'office', 0.35], ['W', 4.22, 6.88, 0.17, 2.64, 0.06, 'office', 0.35], ['N', 9.92, 13.08, 0.17, 2.64, 0.06, 'office', 0.35], ['N', 6.9, 9.58, 0.3, 1.88, 0.05, 'waves', 0.05],
    ['N', 0.4, 3.05, 2.85, 4.25, 0.05, 'apple', 0.25], ['W', 16.2, 19.7, 3.25, 4.05, 0.08, 'minerva', 0.5], ['W', 12.6, 15.6, 2.98, 3.68, 0.15, 'revoir', 0.7], ['W', 10.75, 11.65, 2.62, 3.4, 0.12, 'plaque', 0.3]],
  pictures: { power: [520, 114, power], office: [260, 200, office], waves: [220, 130, waves('#a9adad')], apple: [230, 122, apple], revoir: [300, 70, (g, w, h) => { ground(g, w, h, '#2d2624'), says(g, 'Au revoir', w * 0.5, h * 0.52, w * 0.9, 'brush', h * 0.8, '#e2392c'); }], plaque: [90, 78, (g, w, h) => { ground(g, w, h, '#8c5a30'), (g.fillStyle = '#18181a'), g.beginPath(), g.ellipse(w / 2, h / 2, w * 0.48, h * 0.46, 0, 0, 7), g.fill(), (g.strokeStyle = '#e9e7e2'), (g.lineWidth = 2.5), g.beginPath(), g.moveTo(w * 0.2, h * 0.58), g.bezierCurveTo(w * 0.35, h * 0.2, w * 0.4, h * 0.8, w * 0.52, h * 0.48), g.bezierCurveTo(w * 0.62, h * 0.25, w * 0.66, h * 0.72, w * 0.8, h * 0.42), g.stroke(); }], minerva: plate(300, 68, '#c02a2c', [['M  MINERVA', 0.54, 'slab', 40, '#f4efe9']]) },
  glows: [['W', 4, 1.2, 3.2, 2, 2.2, 2.3], ['N', 11.4, 1.2, 2.8, 2, 2.2, 2.3], ['W', 17.8, 1.2, 2.6, 2.3, 2, 1.7]],
};

/* The clinic's house, with the children's clothes under it */
const CREMA = 0xcbbfa4, RED = 0x9c2228, G4 = 5.4, F4 = 3;
const lapin = (back, col) => (g, w, h) => { ground(g, w, h, back), says(g, 'LAPIN HOUSE', w / 2, h * 0.54, w * 0.86, 'slab', h * 0.7, col); };
const kids = (n) => (g, w, h) => {
  ground(g, w, h, '#55504c'), (g.fillStyle = '#7d736a'), g.fillRect(w * 0.55, h * 0.2, w * 0.4, h * 0.55); const r = dice(9);
  for (let k = 0; k < n; k++) { const x = (w * (k + 0.52)) / n, s = h * 0.13; (g.fillStyle = ['#e7d25a', '#46587c', '#d98ba6', '#e3dfd6', '#7fb0d2', '#d6a0b4'][k]), g.fillRect(x - s * 0.5, h * 0.52, s, h * 0.16), (g.fillStyle = ['#46587c', '#c9c2b4', '#d98ba6', '#e7d25a', '#e3dfd6', '#8a6f8d'][k]), g.beginPath(), g.moveTo(x - s * 0.4, h * 0.68), g.lineTo(x + s * 0.4, h * 0.68), g.lineTo(x + s * 0.7, h * 0.84), g.lineTo(x - s * 0.7, h * 0.84), g.fill(), (g.fillStyle = '#d9c7ae'), g.beginPath(), g.arc(x, h * 0.46, s * 0.3, 0, 7), g.fill(); if (r() > 0.4) (g.fillStyle = '#d7b9b4'), g.fillRect(x - s, h * (0.1 + 0.12 * r()), s * 1.4, s * 0.9); }
  (g.fillStyle = '#b07a45'), g.fillRect(0, h * 0.94, w, h * 0.06);
};
/** The wall of small pictures: dogs, cars, balls and badges. */
const collage = (g, w, h) => {
  ground(g, w, h, '#4c4a52'); const r = dice(31), n = 4, m = 6;
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const X = (x * w) / n, Y = (y * h) / m, a = w / n - 3, b = h / m - 3; (g.fillStyle = ['#6c6a70', '#8d7560', '#a4322e', '#b9b2a6', '#37435a', '#574338'][Math.floor(6 * r())]), g.fillRect(X, Y, a, b); const q = Math.floor(3 * r()); g.fillStyle = ['#d8d2c8', '#2a2624', '#c98d6d'][Math.floor(3 * r())]; if (q === 0) { g.beginPath(), g.ellipse(X + a / 2, Y + b * 0.55, a * 0.28, b * 0.34, 0, 0, 7), g.fill(), (g.fillStyle = '#2a2624'), g.beginPath(), g.ellipse(X + a * 0.2, Y + b * 0.5, a * 0.09, b * 0.3, 0.3, 0, 7), g.ellipse(X + a * 0.8, Y + b * 0.5, a * 0.09, b * 0.3, -0.3, 0, 7), g.fill(); } else if (q === 1) g.beginPath(), g.arc(X + a / 2, Y + b / 2, b * 0.36, 0, 7), g.fill(), (g.strokeStyle = '#a4322e'), (g.lineWidth = 2), g.stroke(); else g.fillRect(X + a * 0.15, Y + b * 0.45, a * 0.7, b * 0.3); }
  (g.fillStyle = '#a02a2c'), g.fillRect(0, h * 0.24, w * 0.92, h * 0.065), says(g, 'LAPIN HOUSE', w * 0.46, h * 0.275, w * 0.8, 'slab', h * 0.05, '#efe9e2');
};
const clinic = (g, w, h) => {
  const f = g.createLinearGradient(0, 0, w, 0); f.addColorStop(0, '#5a5c62'), f.addColorStop(1, '#a6a7a9'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  says(g, 'dna', w * 0.12, h * 0.48, w * 0.2, 'round', h * 0.95, '#eceaea'), says(g, 'Διάγνωση - Σώμα - Πρόσωπο - Αποτρίχωση', w * 0.61, h * 0.52, w * 0.7, 'plain', h * 0.34, '#f0efee', 500);
};
/** The great poster on the balconies, without the face that is on it. */
const veil = (g, w, h) => {
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#dcdcdc'), f.addColorStop(1, '#c6c7c9'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  g.lineCap = 'round'; for (let k = 0; k < 9; k++) (g.strokeStyle = `rgba(110,112,118,${0.12 + 0.05 * (k % 3)})`), (g.lineWidth = 5 + 3 * (k % 4)), g.beginPath(), g.moveTo(w * (0.24 + 0.05 * k), h * 1.02), g.bezierCurveTo(w * (0.1 + 0.05 * k), h * 0.6, w * (0.75 - 0.03 * k), h * 0.5, w * (0.38 + 0.03 * k), h * 0.08), g.stroke();
  says(g, 'dna', w * 0.8, h * 0.88, w * 0.3, 'round', h * 0.14, '#7a7c82');
};
const dnaHouse = {
  name: 'patision-kefallinias clinic', at: AT,
  street: [...[1.9, 9.4, 16.9].map((u) => ['clear', 'S', u, 2.3, 1.2, 'tree']), ['mulberry', 'S', 2.2, 2.2, 0.95], ['mulberry', 'S', 6.6, 2.2, 0.65], ['mulberry', 'E', 12.4, 4, 1.1], ['mulberry', 'E', 18, 4, 1.05], ['mulberry', 'E', 22.4, 4, 0.5], ['bollard', 'E', 1.2, 4.6], ['bollard', 'E', 2.7, 4.6]], seed: 18524, levels: 7, gf: G4, fh: F4, back: 0, first: 1, sun: true, paint: CREMA, slab: [0.12, 0xb9ae95], worn: 0.2,
  flats: { rail: 'wall', iron: 0xd3c8ad, cloth: false },
  ring: [[-39.1, -29.7, 2], [-28.2, -27.6, 2], [-26.7, -35.4, 0], [-8.7, -32, 1], [-13.5, -7.6, 1], [-30.1, -10.8, 0], [-28, -21.5, 0], [-40.2, -23.9, 2]],
  frames: { E: { wall: 3 }, S: { wall: 4 } },
  storeys: { 3: [[23.4, 'flats', { deep: 1.35 }], [24.87, 'blind']], 4: [[7.9, 'flats', { deep: 1.35 }], [16.9, 'blind']] },
  plain: [['E', 0, 3.6, -0.8, G4, 0, 0x4a4744], ['E', 3.6, 15.6, -0.8, G4, 0, 0x2e2c2c], ['E', 15.6, null, -0.8, G4, 0, 0xb3ada2], ['S', 0, 4.2, -0.8, G4, 0, 0xc9c6c0], ['S', 4.2, null, -0.8, G4, 0, 0x5e5d5a]],
  panes: [
    ['E', 0.7, 3.5, 0.3, 3.4, 0.04, BIG, CLOTHES], ['E', 3.9, 8.9, 0.15, 3.1, 0.04, BIG, CLOTHES, 2], ['E', 9.7, 14, 0.4, 2.9, 0.04, BIG, BAKERY, 2], ['E', 15.8, 18.9, 0.2, 2.7, 0.04, BIG, CLOTHES], ['E', 19.4, 21.9, 0.1, 2.7, 0.04, SHOP, PHARMACY], ['E', 22.4, 24.7, 0.2, 2.8, 0.04, BIG, SMALL],
    ['S', 9.9, 15.9, 0.35, 3.4, 0.04, BIG, CLOTHES, 2], ['S', 4.4, 9.4, 0.2, 4.4, 0.04, BIG, CLOTHES],
  ],
  boxes: [
    ['E', 0, 0.65, -0.8, 5.2, 0, 0.18, 0xd3d1cc], ['S', 16.05, 16.9, -0.8, 5.2, 0, 0.18, 0xd3d1cc], ['S', 2.4, 4.2, -0.8, 5.2, 0, 0.12, 0xdedbd4], ['S', 9.45, 9.85, -0.8, 5.2, 0, 0.1, 0x4b4a49],
    ['E', 3.55, 3.85, -0.6, 5.2, 0, 0.12, 0x2b2a2a], ['E', 9, 9.6, -0.6, 5.2, 0, 0.12, 0x8d8a84], ['E', 14.3, 15.6, -0.6, 5.2, 0, 0.12, 0xb5b0a6], ['E', 19, 19.35, -0.6, 5.2, 0, 0.12, 0xb5b0a6], ['E', 22, 22.35, -0.6, 4.2, 0, 0.14, 0xb0667a],
    ['E', 0, 3.6, 3.5, 4.05, 0, 0.24, 0x9e2f27], ['S', 9.9, 16.9, 3.5, 4.05, 0, 0.24, 0x9e2f27], ['E', 19.35, 22, 2.8, 3.55, 0, 0.3, 0x2f7d50], ['E', 15.65, 18.95, 2.8, 3.5, 0, 0.3, 0x18181a],
    // the small walls that part the balconies
    ...up(6, (k) => [0.1, 4.6, 8.7, 12.8, 17, 21.2, 23.1].map((u) => ['E', u, u + 0.25, G4 + F4 * k + 0.02, G4 + F4 * k + 1.3, 1.3, 1.5, 0xd8cdb3])),
    // the parapet of the roof goes out as far as the balconies
    ['E', 0.05, 23.4, 23.1, 24.4, 0, 1.4, 0xcfc4a9], ['S', 0.05, 7.9, 23.1, 24.4, 0, 1.4, 0xcfc4a9], ['S', 7.9, 16.9, 23.1, 24.4, 0, 0.05, CREMA], ['E', 23.4, 24.87, 23.1, 24.4, 0, 0.05, CREMA],
  ],
  rails: [['E', 12.6, 22, -0.1, 0.95, 4.7, 'bars', 0x26282a], ...[2, 3, 5].flatMap((k) => [['E', 0.45, 4.5, G4 + F4 * (k - 1) + 0.25, 0.9, 1.4, 'glass', 0x7b7a78], ['E', 4.9, 8.6, G4 + F4 * (k - 1) + 0.25, 0.9, 1.4, 'glass', 0x7b7a78]]), ['E', 17.3, 21.1, G4 + F4 * 2 + 0.25, 0.9, 1.4, 'glass', 0x7b7a78], ['S', 0.4, 7.6, G4 + F4 * 3 + 0.25, 0.9, 1.4, 'glass', 0x8f9aa2], ['S', 0.4, 7.6, G4 + F4 * 5 + 0.25, 0.9, 1.4, 'glass', 0x8f9aa2], ['E', 0.4, 23, 24.45, 1, 1.2, 'bars', 0x5b6063]],
  cloths: [['E', 0.1, 3.5, 5.25, 1.7, 1.3, RED], ['S', 9.2, 16.8, 5.25, 1.7, 1.3, RED], ['E', 3.9, 8.9, 5.2, 1.8, 1.7, 0x9b9893], ['E', 9.6, 14.3, 5.2, 1.7, 1.6, 0x1d1c1d], ['E', 22.2, 24.8, 4.9, 1.6, 1.4, 0x968f88]],
  boards: [['E', 0.7, 3.5, 3.53, 4.02, 0.26, 'red', 0.45], ['S', 11, 14.7, 3.5, 4.05, 0.26, 'red', 0.45], ...[0.4, 2].map((u) => ['E', u, u + 1.3, 3.98, 4.24, 0, 'valance', 0, 'cloth']), ...[9.8, 11.7, 13.6, 15.3].map((u) => ['S', u, u + 1.3, 3.98, 4.24, 0, 'valance', 0, 'cloth']),
    ['E', 0.72, 3.48, 0.32, 3.4, 0.06, 'kidsE', 0.4], ['S', 9.92, 15.88, 0.37, 3.4, 0.06, 'kids', 0.4], ['S', 0.02, 2.36, 0.1, 4.9, 0.05, 'collage', 0.08], ['S', 4.42, 9.38, 0.22, 2.6, 0.06, 'tags'],
    ['E', 3.92, 8.88, 0.17, 3.1, 0.06, 'tubes', 0.6], ['E', 10.6, 13.4, 4.1, 5, 0, 'dust', 0.3, 'cloth'], ['E', 15.7, 18.9, 2.83, 3.47, 0.32, 'isabelle', 0.4], ['E', 19.4, 21.95, 2.83, 3.52, 0.32, 'chemist', 0.7],
    ['E', 0.45, 8.5, 14.65, 15.75, 1.52, 'clinic'], ['E', 8.7, 16.95, 14.4, 20.5, 1.54, 'veil'], ['E', 2.5, 8.5, 20.65, 21.75, 1.52, 'school'], ['E', 17.3, 21.15, 17.65, 18.75, 1.52, 'medical']],
  pictures: { red: [400, 62, lapin('#a8322a', '#efe9e2')], valance: [150, 30, lapin('#9c2228', '#eeddd8')], kids: [290, 147, kids(6)], kidsE: [150, 168, kids(3)], collage: [150, 305, collage], tags: [250, 120, scrawl('#3c4340', ['rgba(20,20,22,.85)', 'rgba(150,152,150,.5)'], 77)], tubes: [330, 195, dummies(['#1a191b', '#29262a'], ['#cfc8bd', '#b9b0a6', '#d6cdc4', '#a89c92', '#8d9299'], true)],
    dust: plate(250, 116, '#1d1c1d', [['Dust', 0.3, 'comic', 50, '#efece6'], ['+ Cream', 0.72, 'comic', 50, '#efece6']]), isabelle: plate(300, 60, '#18181a', [['Isabelle', 0.52, 'didot', 44, '#e6e2da']]), chemist: [270, 72, (g, w, h) => { ground(g, w, h, '#2f7d50'), (g.fillStyle = '#e9efe9'), g.fillRect(w * 0.08, h * 0.1, h * 0.24, h * 0.8), g.fillRect(w * 0.08 - h * 0.28, h * 0.38, h * 0.8, h * 0.24), says(g, 'ΦΑΡΜΑΚΕΙΟ', w * 0.62, h * 0.52, w * 0.64, 'plain', h * 0.44, '#7fdc8e'); }],
    clinic: [560, 76, clinic], veil: [240, 177, veil], school: plate(400, 73, '#bcc6cb', [['ΚΕΝΤΡΟ ΕΠΙΜΟΡΦΩΣΗΣ', 0.3, 'plain', 25, '#2f4650'], ['ΚΑΙ ΔΙΑ ΒΙΟΥ ΜΑΘΗΣΗΣ', 0.7, 'plain', 25, '#2f4650']]), medical: plate(260, 74, '#6d7076', [['MEDICAL', 0.3, 'plain', 26, '#eceded'], ['ANTI - AGING', 0.7, 'plain', 22, '#eceded']]) },
  glows: [['E', 2, 1.4, 2.6, 2.4, 1.9, 1.5], ['S', 13, 1.4, 3, 2.4, 1.9, 1.5], ['E', 6.4, 1.4, 3, 2.4, 2.2, 1.9], ['E', 20.6, 1.4, 2.8, 1, 2.6, 1.4]],
};

/* The flats with the bakery on their corner */
const DUST = 0xa79b8e, BLACK = 0x1f1d1c, G5 = 5, F5 = 3.1;
/** Dark beams, boards of light wood between them, the F in its ring and the three words. at: where the ring and the words are, from the left. */
const beams = (ring, words, stripes) => (g, w, h) => {
  ground(g, w, h, '#3a3834'); (g.fillStyle = '#9a6a30'), g.fillRect(ring * w - h * 0.42, h * 0.3, h * 0.9, h * 0.5); for (const x of stripes) for (let k = 0; k < 5; k++) (g.fillStyle = k % 2 ? '#e0d2bd' : '#9a4a2c'), g.fillRect(x * w + k * h * 0.07, h * 0.28, h * 0.07, h * 0.54);
  (g.fillStyle = '#12100f'); for (let k = 0; k <= 8; k++) g.fillRect((w * k) / 8 - 4, 0, 8, h); g.fillRect(0, 0, w, 9), g.fillRect(0, h * 0.22, w, 7), g.fillRect(0, h - 12, w, 12);
  (g.fillStyle = '#2c2b2a'), g.fillRect(words * w - h * 0.62, h * 0.25, h * 1.24, h * 0.66), ['Bakery', 'Pastry', 'Coffee'].forEach((t, k) => says(g, t, words * w + (k - 1) * h * 0.12, h * (0.37 + 0.2 * k), h * 0.9, 'brush', h * 0.24, '#e9e5dc'));
  (g.fillStyle = '#1a1918'), g.beginPath(), g.arc(ring * w, h * 0.55, h * 0.27, 0, 7), g.fill(), (g.strokeStyle = '#d8d2c6'), (g.lineWidth = 3), g.stroke(), says(g, 'F', ring * w, h * 0.56, h * 0.4, 'didot', h * 0.36, '#efebe2');
};
const emblem = (g, w, h) => { ground(g, w, h, '#181614'), (g.fillStyle = '#c79a3c'), g.beginPath(), g.moveTo(w * 0.5, h * 0.06), g.bezierCurveTo(w * 0.58, h * 0.24, w * 0.88, h * 0.3, w * 0.86, h * 0.52), g.bezierCurveTo(w * 0.84, h * 0.8, w * 0.6, h * 0.9, w * 0.5, h * 0.97), g.bezierCurveTo(w * 0.4, h * 0.9, w * 0.16, h * 0.8, w * 0.14, h * 0.52), g.bezierCurveTo(w * 0.12, h * 0.3, w * 0.42, h * 0.24, w * 0.5, h * 0.06), g.fill(); (g.fillStyle = '#3a2a12'), g.fillRect(w * 0.1, h * 0.47, w * 0.8, h * 0.18), strokes(g, w * 0.2, h * 0.49, w * 0.6, h * 0.13, '#e8c877', 5); };
const crete = (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#a9c3c9'), f.addColorStop(1, '#7fa9ae'), (g.fillStyle = f), g.fillRect(0, 0, w, h), says(g, 'ΟΠΩΡΟΠΑΝΤΟΠΩΛΕΙΟ', w * 0.5, h * 0.17, w * 0.8, 'plain', h * 0.17, '#20353a'), says(g, 'Η ΚΡΗΤΗ', w * 0.48, h * 0.42, w * 0.6, 'slab', h * 0.27, '#22323c'), (g.fillStyle = '#5b8b57'), g.beginPath(), g.ellipse(w * 0.4, h * 0.7, w * 0.27, h * 0.07, -0.06, 0, 7), g.fill(), strokes(g, w * 0.2, h * 0.82, w * 0.6, h * 0.1, '#2b4a52', 8); };
const barber = (g, w, h) => { ground(g, w, h, '#1a1a1b'), says(g, 'BarberShop', w / 2, h * 0.5, w * 0.86, 'slab', h * 0.6, '#d8d5cd'); };
const barberGlass = (g, w, h) => { ground(g, w, h, '#1c1a1a'), (g.strokeStyle = '#e6e3dd'), (g.lineWidth = 3), g.strokeRect(w * 0.2, h * 0.14, w * 0.6, h * 0.76), g.beginPath(), g.arc(w * 0.5, h * 0.5, w * 0.17, 0, 7), g.stroke(), g.beginPath(), g.moveTo(w * 0.36, h * 0.6), g.lineTo(w * 0.64, h * 0.4), g.moveTo(w * 0.36, h * 0.4), g.lineTo(w * 0.64, h * 0.6), g.stroke(); };
const bakery = {
  name: 'patision-kefallinias bakery', at: AT,
  street: [...[6.3, 21.3].map((u) => ['clear', 'N', u, 2.9, 1.3, 'tree']), ...[2.8, 12.3, 31.3].map((u) => ['clear', 'E', u, 5, 1.5, 'tree']), ['mulberry', 'N', 8.2, 2.3, 1], ['mulberry', 'N', 14.4, 2.3, 0.7], ['bush', 'E', 10.3, 4, 1.1], ['mulberry', 'E', 13.4, 4, 1.05], ['mulberry', 'E', 17, 4, 1], ['mulberry', 'E', 20.6, 4, 0.8], ['mulberry', 'E', 25.2, 4, 0.55], ...[22.8, 24, 26.6, 28].map((u) => ['bollard', 'E', u, 4.6])], seed: 22758, levels: 6, gf: G5, fh: F5, back: 0, first: 1, sun: true, paint: DUST, slab: [0.3, 0xc0b9ad], worn: 0.3,
  flats: { rail: 'bars', iron: 0x9da3a5, cloth: false },
  ring: [[-42.1, -0.4, 1], [-16.9, 4.4, 1], [-23.4, 37.9, 0], [-41.6, 34.5, 2], [-38.3, 17.5, 2], [-36.7, 17.8, 2], [-35.9, 13.3, 2], [-44.4, 11.7, 0]],
  frames: { N: { wall: 0 }, E: { wall: 1 } },
  storeys: { 1: [[4.3, 'flats'], [8.2, 'blind'], [26.3, 'flats', { deep: 1.4 }], [30.3, 'blind'], [33.7, 'flats'], [34.12, 'blind']], 0: [[6.7, 'blind'], [22.3, 'flats', { deep: 1.4 }], [25.65, 'blind']] },
  plain: [['E', 0, 22.4, -0.8, G5, 0, 0x4c4845], ['E', 22.4, 25.9, -0.8, G5, 0, 0xc6c7c2], ['E', 25.9, null, -0.8, G5, 0, BLACK], ['N', 0, 10.9, -0.8, G5, 0, BLACK], ['N', 10.9, 16.9, -0.8, G5, 0, 0x8f8a82], ['N', 16.9, null, -0.8, G5, 0, 0xb9b9b4]],
  panes: [
    ...bays('E', [6.3, 28.3], 5, G5, F5, 1.7), ...bays('N', [5.1, 23.9], 5, G5, F5, 1.35),
    ['E', 0.3, 4.4, 0.2, 2.9, 0.04, BIG, CLOTHES], ['E', 5, 7.8, 0.2, 2.8, 0.04, BIG, CLOTHES], ['E', 8.5, 11.4, 0.1, 2.9, 0.04, SHOP, BAKERY], ['E', 12.4, 15.1, 0.3, 3, 0.04, BIG, SMALL], ['E', 16, 18.4, 0, 2.8, 0.04, DOOR], ['E', 19.4, 21.9, 0.4, 2.9, 0.04, BIG, OFFICE], ['E', 22.8, 25.6, 0.1, 2.9, 0.04, BIG, PHARMACY, 2], ['E', 26.3, 29, 0.2, 2.7, 0.04, BIG, CLOTHES], ['E', 29.7, 33.7, 0.3, 2.8, 0.04, BIG, BAKERY, 2],
    ['N', 0.4, 4.2, 0.3, 2.8, 0.04, BIG, BAKERY], ['N', 4.5, 7.3, 0.3, 2.8, 0.04, BIG, BAKERY], ['N', 7.9, 10.6, 0, 3, 0.04, DOOR], ['N', 14.4, 16.6, 0.2, 2.9, 0.04, SHOP, SMALL], ['N', 21, 23.3, 0.1, 2.8, 0.04, SHOP, MARKET], ['N', 23.6, 25.5, 0.1, 2.8, 0.04, SHOP, MARKET],
  ],
  boxes: [
    ...[0, 4.55, 8.05, 11.65, 15.3, 18.7, 22.1].map((u) => ['E', u, u + 0.32, -0.7, 4.75, 0, 0.12, 0x6f6a64]), ['E', 22.5, 25.8, 3.2, 3.6, 0, 0.35, 0xe2e2de], ['E', 25.75, 26, -0.6, 4.75, 0, 0.12, 0xd2d2cd], ...[26.5, 28.4].map((u) => ['E', u, u + 0.6, 3.5, 4.6, 0, 0.09, 0x6d7170]),
    ...[29.35, 33.75].map((u) => ['E', u, u + 0.35, -0.7, 4.75, 0, 0.14, 0x151312]), ...[0, 4.25, 7.4].map((u) => ['N', u, u + 0.3, -0.7, 4.75, 0, 0.14, 0x151312]), ...[10.8, 14, 16.8, 20.7, 23.35].map((u) => ['N', u, u + 0.22, -0.7, 4.75, 0, 0.12, 0x6f6a64]),
    ['N', 7.8, 10.6, 4.05, 4.7, 0, 0.6, 0xc9c8c2], ['N', 17.1, 20.6, 0, 2.9, 0, 0.06, 0x26394e], ['N', 20.95, 23.3, 3.4, 4.6, 0, 0.08, 0x2f5c8c],
    // the pergola and the plants of the terrace
    ...[5, 11.5, 18.3].map((u) => ['E', u, u + 0.12, 20.6, 22.4, -2, -1.9, 0xc9c8c2]), ['E', 5, 18.4, 22.3, 22.45, -2.6, -0.2, 0x4d4b47],
  ],
  sweeps: [{ path: [['E', 0], ['E'], ['N', null]], col: 0xbdb6aa, profile: [[0, 20.35], [0.7, 20.42], [0.75, 20.75], [0, 20.8]] }],
  cloths: [cloth('E', 8.4, 17.2, 3, G5, F5, 0xb9b0a2, 1.6, 1.2), cloth('E', 17.4, 26.1, 3, G5, F5, 0xa98f7a, 1.6, 1.2), cloth('E', 8.4, 14, 2, G5, F5, 0xb9b0a2, 0.8, 0.3), ['E', 0.4, 4.4, 4.75, 1.5, 1.2, 0x9d9a94], ['E', 4.9, 7.9, 4.75, 1.6, 1.6, 0x8c2322], ['E', 8.4, 11.6, 3.05, 1.2, 0.35, 0x1b1a19], ['N', 0.05, 7.5, 3.25, 2.2, 0.7, 0x161617], ['E', 29.4, 34, 3.15, 1.6, 0.55, 0x161617]],
  rails: [['E', 0.3, 33.8, 20.8, 1, 0.3, 'bars', 0x9da3a5], ['N', 0.3, 25.3, 20.8, 1, 0.3, 'bars', 0x9da3a5]],
  boards: [['E', 1, 3.9, 3.62, 4.1, 0, 'calzedonia', 0, 'cloth'], ['E', 0.5, 4.3, 2.95, 3.4, 0.14, 'calzedonia2', 0.3], ['E', 8.9, 11.2, 3.15, 4.75, 0.06, 'emblem', 0.3], ['E', 12.1, 15.2, 3.3, 4, 0.06, 'grey'], ['E', 26.2, 29.3, 2.85, 3.5, 0.08, 'apopsis', 0.4],
    ['E', 29.4, 34.1, 3.2, 4.95, 0.1, 'beamsE', 0.2], ['N', 0, 7.7, 3.28, 4.95, 0.1, 'beamsN', 0.2], ['N', 10.95, 13.95, 3.55, 4.2, 0.08, 'barber', 0.4], ['N', 11.2, 13.8, 0.2, 3.3, 0.06, 'barberGlass', 0.2], ['N', 14.05, 16.75, 3.5, 4.15, 0.08, 'mend', 0.2], ['N', 17.1, 20.6, 3, 4.3, 0.35, 'crete', 0.15], ['N', 23.5, 25.6, 3.2, 4.5, 0.4, 'blank', 0.1]],
  pictures: { calzedonia: plate(300, 50, '#9d9a94', [['CALZEDONIA', 0.52, 'plain', 40, '#2d2f38']]), calzedonia2: plate(300, 36, '#24262e', [['CALZEDONIA', 0.54, 'plain', 28, '#e9e8e4']]), emblem: [170, 118, emblem], grey: [250, 56, (g, w, h) => { ground(g, w, h, '#77736e'), strokes(g, w * 0.14, h * 0.24, w * 0.7, h * 0.5, '#a9a6a0', 12); }], apopsis: plate(290, 60, '#1c1b1c', [['Apopsis', 0.5, 'brush', 48, '#efece6']]),
    beamsE: [470, 175, beams(0.62, 0.27, [0.8])], beamsN: [580, 126, beams(0.17, 0.4, [0.6, 0.72, 0.85])], barber: [280, 60, barber], barberGlass: [150, 178, barberGlass], mend: plate(260, 62, '#232325', [['ΕΠΙΔΙΟΡΘΩΣΕΙΣ ΕΝΔΥΜΑΤΩΝ', 0.34, 'plain', 20, '#dcd9d2'], ['& styling', 0.74, 'plain', 18, '#dcd9d2']]), crete: [290, 108, crete], blank: [150, 92, (g, w, h) => { ground(g, w, h, '#c4d3d8'), strokes(g, w * 0.1, h * 0.35, w * 0.8, h * 0.3, '#54707c', 21); }] },
  glows: [['N', 3.5, 1.8, 3.4, 2.8, 1.9, 1], ['E', 31.6, 1.8, 3.2, 2.8, 1.9, 1], ['E', 24.2, 1.3, 2.8, 1.9, 2.2, 2.2], ['E', 2.4, 1.3, 2.8, 2.4, 2, 1.6]],
};

/* The office block with Bershka under it */
const CONCRETE = 0x7c7a75, G6 = 7.5, F6 = 2.9;
const letters = (word, from) => (g, w, h) => { ground(g, w, h, '#8d9a86'); (g.fillStyle = 'rgba(60,75,60,.12)'); for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2); [...word].forEach((c, k) => says(g, c, w * (from + (0.93 - from) * (k / (word.length - 1 || 1))), h * 0.54, w * 0.2, 'plain', h * 0.8, '#eef0ea', 500)); };
const poster = (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#d8cfb6'), f.addColorStop(1, '#c4b898'), (g.fillStyle = f), g.fillRect(0, 0, w, h); (g.strokeStyle = '#f1ece0'), (g.lineWidth = 4), g.beginPath(), g.arc(w * 0.42, h * 0.48, h * 0.2, 0, 7), g.stroke(), says(g, 'M', w * 0.42, h * 0.5, h * 0.3, 'didot', h * 0.26, '#f1ece0'); };
const fashion = {
  name: 'patision-kefallinias bershka', at: AT, seed: 26246, levels: 7, gf: G6, fh: F6, back: 0, first: 9, paint: CONCRETE, worn: 0.4,
  ring: [[32.2, 27.3, 2], [29.4, 43.3, 2], [25.4, 42.6, 2], [25.7, 41.1, 0], [7.8, 37.9, 1], [10.1, 23.5, 0]],
  frames: { W: { wall: 4 } }, storeys: { 4: [[14.6, 'blind']] },
  plain: [['W', 0, null, -0.8, 5.5, 0, 0xcfccc2], ['W', 0, null, 5.5, G6, 0, CONCRETE]],
  panes: [
    ['W', 0.35, 4.95, 0.2, 2.45, 0.04, BIG, CLOTHES, 2], ['W', 5.45, 8.7, 0.05, 2.45, 0.04, BIG, CLOTHES, 2], ['W', 8.8, 10.35, 0.2, 2.45, 0.04, SHOP, CLOTHES],
    ...up(6, (k) => [[0.55, 4.85], [5.55, 10.25], [10.95, 14.2]].map(([a, z]) => ['W', a, z, G6 + F6 * k + 1.1, G6 + F6 * k + 2.55, 0.04, BIG, OFFICE, z - a > 4 ? 3 : 2])),
  ],
  boxes: [
    ...[[0, 0.35], [5, 5.4], [10.4, 10.8], [14.35, 14.6]].flatMap(([a, z]) => [['W', a, z, -0.8, 5.5, 0, 0.16, 0x5d5852], ['W', a, z, G6, 25.1, 0, 0.45, 0x8a8780]]),
    ...[1.95, 3.4, 7.1, 8.7, 12.55].map((u) => ['W', u - 0.07, u + 0.07, G6, 24.7, 0, 0.2, 0x6b6964]),
    ...up(6, (k) => [['W', 0.35, 14.35, G6 + F6 * k + 0.1, G6 + F6 * k + 1, 0, 0.14, 0x85827b]]),
    ['W', 0, 14.6, 5.5, 5.8, 0, 2.2, 0xdedcd4], ['W', 0, 8, 5.8, 6.45, 1.9, 2.1, 0xdad8d2], ['W', 8, 14.6, 5.8, 6.45, 1.9, 2.1, 0xa93a34],
    ['W', 10.85, 14.3, 0, 2.6, 0, 0.05, 0x201f1f],
    // the bus stop, which hides the left half of the shop from the avenue
    ['W', 1.4, 6, 2.45, 2.57, 2.3, 3.9, 0xb9bdb6], ['W', 1.6, 4.2, 0.35, 2.2, 2.35, 2.42, 0x1f4a35], ['W', 1.45, 1.55, 0, 2.45, 2.35, 2.45, 0x26282a], ['W', 5.85, 5.95, 0, 2.45, 2.35, 2.45, 0x26282a], ['W', 1.45, 1.55, 0, 2.45, 3.65, 3.75, 0x26282a], ['W', 5.85, 5.95, 0, 2.45, 3.65, 3.75, 0x26282a],
    ['W', 6.6, 6.75, 0, 3.4, 3.6, 3.75, 0x2467b4], ['W', 6.75, 8, 2.85, 3.3, 3.62, 3.73, 0x1d1c1b],
  ],
  boards: [['W', 0.4, 4.95, 3.1, 4.5, 0.06, 'ber', 0.25], ['W', 5.45, 10.35, 3.1, 4.5, 0.06, 'shka', 0.25], ['W', 9.1, 10.3, 2.6, 2.95, 0.12, 'small', 0.3], ['W', 11, 14.2, 0.1, 2.5, 0.07, 'shut'], ['W', 4.2, 9.6, 8.7, 12.6, 0.6, 'poster']],
  pictures: { ber: [400, 124, letters('Ber', 0.36)], shka: [430, 123, letters('shka', 0.1)], small: plate(130, 38, '#d9d8d2', [['Bershka', 0.54, 'plain', 27, '#4a4a48']]), shut: [220, 165, scrawl('#262524', ['rgba(150,150,146,.55)', 'rgba(90,92,90,.6)'], 41, 9)], poster: [250, 180, poster] },
  glows: [['W', 7.6, 1.3, 3, 2.8, 2, 1.6]],
  street: [['clear', 'W', 8.6, 4.2, 2.5, 'tree'], ['mulberry', 'W', 8.7, 4.2, 1.15], ['mulberry', 'W', 13.8, 4.2, 1]],
  rails: [['W', 9.6, 14.3, -0.1, 0.95, 4.7, 'bars', 0x26282a]],
};

/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '17_16': { 29182: zara, 31856: cinema, 26251: store, 26246: fashion, 18524: dnaHouse, 22758: bakery } };
