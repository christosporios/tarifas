// Παπαναστασίου and Μάρκου Μπότσαρη, measured on panoramas of Thursday 22 October 2026 and Saturday 23 May 2026 (mapillary 1710464607076909, 1440652621366601, 4183777865253380, 991254490691102, 2012372576136176, 1668205124975674, 957249747124001, 27444237788535519, 921888577552145, 1880724349289613, 1020511347071238).
import { BIG, CAFE, CLOTHES, MARKET, OFFICE, PHARMACY, SMALL, entrance, ground, says } from './draw.js';

const AT = [2152, 2687];
const up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const long = (ring, k) => { const a = ring[k], b = ring[(k + 1) % ring.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); };
const LISTS = ['panes', 'boxes', 'boards', 'cloths', 'rails', 'rounds', 'sweeps', 'plain', 'glows', 'street', 'hedges'];
/** A house out of its parts. fronts: which wall each is; skin: 'flats', or the parts of its storeys, where they are not plain wall; base: colour of the ground floor. */
const house = ({ fronts, skin = {}, base, more = {}, ...p }, ...parts) => {
  const all = { ...p, at: AT, frames: { ...Object.fromEntries(Object.entries(fronts).map(([f, wall]) => [f, { wall }])), ...more }, storeys: Object.fromEntries(Object.entries(fronts).map(([f, k]) => [k, typeof skin[f] === 'function' ? skin[f](long(p.ring, k)) : [[long(p.ring, k), skin[f] ?? 'blind']]])), pictures: { ...p.pictures } };
  all.plain = [...Object.keys(fronts).map((f) => [f, 0, null, -0.8, p.gf, 0, base?.[f] ?? base ?? p.paint]), ...(p.plain ?? [])];
  for (const part of parts) { for (const l of LISTS) if (part[l]) all[l] = [...(all[l] ?? []), ...part[l]]; Object.assign(all.pictures, part.pictures); }
  // all pictures of a corner have to stay under 1.2 million pixels together
  for (const [k, [w, h, draw]] of Object.entries(all.pictures)) all.pictures[k] = [Math.round(w * 0.88), Math.round(h * 0.88), (g) => { g.scale(0.88, 0.88), draw(g, w, h); }];
  return all;
};
/** Balconies that go on round the corners, storey over storey, with the doors and shutters behind them. walls: from left to right as seen from the street. */
const decks = (ring, walls, { y0, fh, n, deep = 1.3, slab = 0xd8d4ca, thick = 0.22, rail = 'bars', iron = 0x55524c, high = 0.95, lip = 0, shut = 0xcfcabd, cloth = null, odds = 0.35, seed = 7, skip = [], every = 3.1 }) => {
  const r = dice(seed), out = { sweeps: [], rails: [], panes: [], boxes: [], cloths: [] }, turn = walls.slice(1).map(([, k]) => { const a = ring[k], b = ring[(k + 1) % ring.length], c = ring[(k + 2) % ring.length], t = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); return deep * Math.tan(Math.atan2(Math.sin(t), Math.cos(t)) / 2); });
  for (let s = 0; s < n; s++) {
    const y = y0 + fh * s;
    out.sweeps.push({ path: [[walls[0][0], 0], ...walls.map(([f]) => [f])], col: slab, profile: [[0, y - thick], [deep, y - thick], [deep, y + 0.06 + lip], [deep - 0.1, y + 0.06 + lip], [deep - 0.1, y + 0.05], [0, y + 0.05]] });
    walls.forEach(([f, k], w) => {
      const len = long(ring, k), a = w ? -turn[w - 1] : 0, z = w < walls.length - 1 ? len + turn[w] : len;
      if (rail) out.rails.push([f, a, z, y + 0.06 + lip, high - lip, deep - 0.05, rail, iron]);
      const m = Math.max(1, Math.round(len / every)), b = len / m;
      for (let q = 0; q < m; q++) {
        const mid = b * (q + 0.5), wide = Math.min(b * 0.62, 2.2) / 2, what = r(), top = y + Math.min(2.35, fh - 0.55);
        if (what < 0.22) out.boxes.push([f, mid - wide, mid + wide, y + 0.06, top, 0, 0.05, shut]);
        else { out.panes.push([f, mid - wide, mid + wide, y + 0.06, top, 0.05, BIG, 0, 2, s + 1]); if (what < 0.6) out.boxes.push([f, mid - wide, mid + wide, y + 1.2 + r() * 0.7, top, 0.05, 0.09, shut]); }
        if (cloth !== null && r() < odds && !skip.includes(s)) out.cloths.push([f, b * q + 0.1, b * (q + 1) - 0.1, y + fh - thick - 0.05, deep * 0.95, 0.75, Array.isArray(cloth) ? cloth[Math.floor(r() * cloth.length)] : cloth]);
      }
    });
  }
  return out;
};
/** A shop's glass between posts, with its light on the pavement. */
const shop = (f, a, z, { top = 3, room = SMALL, n = 2, foot = 0.12, col = 0x2c2d2f, o = 0.05, post = 0.12 } = {}) => ({
  panes: [[f, a, z, foot, top, o, BIG, room, n]],
  boxes: [[f, a - post, a, -0.4, top + 0.1, 0, o + 0.12, col], [f, z, z + post, -0.4, top + 0.1, 0, o + 0.12, col], [f, a, z, top, top + 0.12, 0, o + 0.12, col], [f, a, z, -0.4, foot, 0, o + 0.1, col]],
  glows: [[f, (a + z) / 2, 1.2, 3, 2.2, 1.9, 1.5]],
});
const awn = (f, a, z, top, out, drop, col) => ({ cloths: [[f, a, z, top, out, drop, col]] });
const door = (f, a, z, high, more) => entrance(f, a, z, high, more);
const path = (g, col, wide, ...pts) => { (g.strokeStyle = col), (g.lineWidth = wide), (g.lineCap = 'round'), g.beginPath(), pts.forEach((p, k) => (k ? (p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p)) : g.moveTo(...p))), g.stroke(); };
const disc = (g, x, y, r, col) => { (g.fillStyle = col), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(); };
/** Lines of a notice that nobody can read from the road. */
const lines = (g, x, y, wide, n, step, col, thick = 4) => { g.fillStyle = col; for (let k = 0; k < n; k++) g.fillRect(x, y + k * step, wide * (0.65 + 0.35 * ((k * 7 + 3) % 5) / 4), thick); };
const cross = (g, x, y, r, col) => { (g.fillStyle = col), g.fillRect(x - r / 3, y - r, (r * 2) / 3, r * 2), g.fillRect(x - r, y - r / 3, r * 2, (r * 2) / 3); };
const CREAM = 0xcbc1b0, RED = 0x6f382d, DARK = 0x2e3032, METAL = 0x9ba1a6;

// ---- the tower of the bus authority. The map has one outline for it and for the two storeys at its foot: the ring here is the tower alone, and the foot stands out of it, on a front of its own along the street (P).
const T0 = [[21.07, 59.33, 1], [1.9, 89.8, 2], [-14, 79.9, 2], [-6, 63, 2], [13.95, 49.06, 1]];
const band = (y0, y1, pic, z) => ({ boxes: [['N', 5.2, z, y0, y1, 0, 0.5, CREAM]], boards: [['N', 5.4, 5.4 + (pic === 'l2' ? 7 : 4.8), y0 + 0.25, y1 - 0.25, 0.53, pic, 0.15]] });
const letters = (wide, text) => [wide, 88, (g, w, h) => { ground(g, w, h, '#cbc1b0'), says(g, text, w / 2, h * 0.53, w * 0.97, 'plain', 80, '#141c30', 800); }];
const SMOKE = [240, 120, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#5b7890'), f.addColorStop(0.5, '#2f3d49'), f.addColorStop(1, '#48617a'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#22282d'); for (let k = 0; k <= 5; k++) g.fillRect((w * k) / 5 - 2, 0, 4, h); }];
const tower = house(
  { name: 'papanastasiou-botsari tower', seed: 1798, levels: 6, gf: 4.8, fh: 3, back: 0, first: 9, paint: CREAM, worn: 0.15, ring: T0, fronts: { E: 0, W: 3, N: 4 }, more: { P: { wall: 4, from: [-0.5, 2], to: [26.16, 2] }, Q: { wall: 4, from: [-1.65, -1.2], to: [1.55, 2] } }, base: 0x77706a },
  // the foot: red beams and pillars, glass behind them
  {
    boxes: [
      ['P', 0.8, 17, -0.8, 8.4, -9, -0.5, DARK], ['P', 17, 26.6, -0.8, 8.38, -8, -0.5, 0x8c8880], ['P', 6.4, 26.66, 4.8, 6, -0.5, 0.15, RED], ['P', 17, 26.9, 8.4, 9.7, -8, 0.5, RED], ['P', 0.7, 6.4, 4.4, 6, -0.6, 0.5, 0xa79f93], ['P', 0, 17, 8.36, 10.3, -4, 0.9, CREAM],
      ...[[6.4, 7.3], [14.8, 15.8], [24.6, 26.66]].map(([a, z]) => ['P', a, z, -0.8, 8.4, -0.6, 0.1, RED]), ['P', 0.7, 3.2, -0.8, 2.75, -0.5, -0.2, 0x8c8880], ['P', 0.8, 6.4, 2.75, 3, -0.5, 0.6, 0x1c1d1e], ['P', 16, 24.4, 2.95, 3.15, -0.5, 0.5, 0x1c1d1e],
      ['E', 0, 36, -0.8, 4.4, 0, 1.1, 0x8c8880], ['E', 0, 36, 4.4, 6, 0, 1.3, 0xa79f93], ['E', 0, 36, 6, 8.4, 0, 1, DARK], ['E', 0, 36, 8.4, 10.3, 0, 1.8, CREAM],
      ...[14.2, 18.4, 19.6].map((u) => ['P', u, u + 0.09, 9.7, 16.4, -1, -0.91, 0xd9dcdd]),
    ],
    rounds: [['P', 3, -3, 2.9, -0.8, 8.4, 0x77706a, -90, 0], ['P', 0, -1.6, 2.5, 8.36, 10.3, CREAM, -90, 0], ['P', 17, -1.6, 2.5, 8.36, 10.32, CREAM, 0, 90], ['P', 3.2, -3.2, 3.2, 10.3, 19.8, CREAM, -90, 0]],
    panes: [['P', 0.8, 6.3, 6.1, 8.35, -0.45, BIG, OFFICE, 4, 1], ['P', 7.3, 14.8, 6.1, 8.35, -0.45, BIG, OFFICE, 5, 1], ['P', 15.8, 24.6, 6.1, 8.35, -0.45, BIG, OFFICE, 6, 1], ['P', 3.3, 6.3, 0, 2.7, -0.45, BIG, SMALL, 2], ['P', 7.3, 14.8, 0, 4.7, -0.45, BIG, PHARMACY, 4], ['P', 16, 24.4, 0, 2.95, -0.45, BIG, MARKET, 4], ['E', 2, 34, 6.2, 8.2, 1.04, BIG, OFFICE, 12, 1]],
    glows: [['P', 4.8, 1.2, 3, 2, 1.8, 1.3], ['P', 11, 1.2, 3.4, 2.8, 2, 1.5], ['P', 20, 1.2, 3.2, 3, 2, 1.6]],
    boards: [
      ['P', 0.8, 5.7, 4.6, 5.95, 0.56, 'vakalis', 0.4], ['P', 0.9, 6.3, 3.05, 4.35, -0.1, 'today', 0.7], ['P', 7.6, 14.5, 3.3, 4.5, -0.4, 'pharmacy', 0.5], ['P', 7.7, 10.6, 0.1, 2.3, -0.41, 'notes', 0.2], ['P', 15.95, 24.5, 3.2, 4.75, -0.35, 'espresso', 0.6], ['P', 14.75, 15.85, 4.35, 5.45, 0.5, 'cross', 0.8],
      ['P', 13.0, 14.2, 13.8, 16.2, -0.95, 'eu', 0], ['P', 17.2, 18.4, 13.8, 16.2, -0.95, 'greek', 0],
    ],
  },
  { street: [['clear', 'N', 1.3, 3.2, 1.5, 'tree'], ['clear', 'N', 9.8, 4, 1.5, 'tree']] },
  band(11.1, 12.8, 'l3', 10.4), band(13.9, 15.6, 'l2', 12.6), band(16.7, 18.5, 'l1', 10.4),
  {
    boxes: [['N', 4.1, 5.3, 10.3, 19.8, 0, 0.55, CREAM], ['N', 2.6, 4.1, 12.2, 16.2, 0, 0.9, 0x34383c], ['N', 5.3, 12.4, 18.6, 19.8, -0.4, 0.06, 0x6f8ba3], ...up(3, (k) => [['W', 0, 24.3, 11 + 3 * k, 12.7 + 3 * k, 0, 0.35, METAL]]), ['W', 0, 24.3, 9.6, 10.2, 0, 0.35, METAL], ['N', 11, 12.5, 10.3, 19.8, 0, 0.1, RED]],
    boards: [['N', 5.3, 11, 10.3, 11.1, 0.06, 'smoke', 0], ['N', 5.3, 11, 12.8, 13.9, 0.06, 'smoke', 0], ['N', 5.3, 11, 15.6, 16.7, 0.06, 'smoke', 0], ...up(3, (k) => up(4, (q) => [['W', 0.1 + 6.05 * q, 6.1 + 6.05 * q, 12.7 + 3 * k, 14 + 3 * k, 0.06, 'smoke', 0]])), ...up(4, (q) => [['W', 0.1 + 6.05 * q, 6.1 + 6.05 * q, 18.7, 19.8, 0.36, 'smoke', 0]]), ['Q', 0.1, 4.5, 17.4, 19, 0.35, 'civitas', 0.15]],
    panes: [['N', 6.4, 8.6, 12.85, 13.85, 0.09, BIG, OFFICE, 2, 3], ['W', 14, 18.4, 12.8, 13.9, 0.09, BIG, OFFICE, 4, 3], ['W', 20, 23, 15.8, 16.9, 0.09, BIG, OFFICE, 3, 4]],
    pictures: {
      smoke: SMOKE, l1: letters(420, 'ΟΡΓΑΝΙΣΜΟΣ'), l2: letters(610, 'ΑΣΤΙΚΩΝ ΣΥΓΚΟΙΝΩΝΙΩΝ'), l3: letters(420, 'ΘΕΣΣΑΛΟΝΙΚΗΣ'),
      civitas: [340, 120, (g, w, h) => { ground(g, w, h, '#cbc1b0'), says(g, 'CIVITAS', w * 0.37, h * 0.55, w * 0.68, 'didot', 58, '#2c3a58'), disc(g, w * 0.86, h / 2, 42, '#2c3a58'), disc(g, w * 0.86, h / 2, 34, '#cbc1b0'), path(g, '#2c3a58', 7, [w * 0.8, h * 0.7], [w * 0.86, h * 0.2], [w * 0.92, h * 0.7]); }],
      vakalis: [470, 130, (g, w, h) => { ground(g, w, h, '#23357c'), (g.strokeStyle = '#e8ebf2'), (g.lineWidth = 5), g.strokeRect(3, 3, w - 6, h - 6), says(g, 'ΒΑΚΑΛΗΣ', w / 2, h * 0.38, w * 0.86, 'fat', 66, '#f4f5f8'), says(g, 'ΦΡΟΝΤΙΣΤΗΡΙΑ', w / 2, h * 0.78, w * 0.8, 'plain', 34, '#e4e8f2', 400); }],
      today: [500, 120, (g, w, h) => { ground(g, w, h, '#1c4527'), says(g, 'today', w * 0.47, h * 0.5, 230, 'fat', 88, '#e8452c'); }],
      pharmacy: [560, 98, (g, w, h) => { ground(g, w, h, '#3b4540'), says(g, 'ΦΑΡΜΑΚΕΙΟ', w / 2, h * 0.5, w * 0.92, 'plain', 66, '#2fa883'); }],
      notes: [220, 166, (g, w, h) => { ground(g, w, h, '#4b524f'), (g.fillStyle = '#e8e6df'); for (const [x, y, a, b] of [[20, 30, 30, 40], [70, 18, 26, 34], [120, 44, 40, 50], [30, 96, 44, 56], [96, 112, 30, 40], [160, 100, 42, 60]]) g.fillRect(x, y, a, b); (g.fillStyle = '#e0a4a0'), g.fillRect(36, 102, 32, 44); }],
      espresso: [690, 124, (g, w, h) => {
        ground(g, w, h, '#57a7c0'), disc(g, 78, h * 0.55, 38, '#2d87c4'), (g.fillStyle = '#16242f'), g.beginPath(), g.moveTo(58, h * 0.9), g.quadraticCurveTo(66, h * 0.4, 86, h * 0.12), g.quadraticCurveTo(112, h * 0.3, 96, h * 0.5), g.lineTo(120, h * 0.9), g.fill();
        says(g, 'THE', 172, h * 0.56, 66, 'tight', 54, '#f2f5f6'), says(g, 'ESPRESSO', 298, h * 0.56, 178, 'tight', 60, '#f2f5f6'), says(g, 'NIST', 432, h * 0.56, 84, 'tight', 54, '#16242f'), disc(g, 560, h / 2, 46, '#e9f3f6'), disc(g, 622, h / 2, 46, '#2d87c4'), says(g, 'G', 556, h * 0.53, 60, 'fat', 70, '#2d87c4'), says(g, 'O', 622, h * 0.53, 60, 'fat', 66, '#f2f5f6');
      }],
      cross: [110, 110, (g, w, h) => { ground(g, w, h, '#24302a'), cross(g, w / 2, h / 2, 50, '#33c25a'); }],
      eu: [70, 140, (g, w, h) => { ground(g, w, h, '#22387e'); for (let k = 0; k < 8; k++) disc(g, w / 2 + 20 * Math.cos(k * 0.785), h * 0.45 + 28 * Math.sin(k * 0.785), 4, '#e6c84a'); }],
      greek: [70, 140, (g, w, h) => { ground(g, w, h, '#e9ecf0'), (g.fillStyle = '#2b5ca6'); for (let k = 0; k < 5; k++) g.fillRect(k * 15.6, 0, 7.8, h); g.fillRect(0, 0, 38, 56), (g.fillStyle = '#e9ecf0'), g.fillRect(15, 0, 8, 56), g.fillRect(0, 24, 38, 8); }],
    },
  },
);

// ---- the round house next to it, with the boards of its schools
const R0 = [[-41.8, 66, 1], [-37.2, 57.8, 1], [-36.6, 51.5, 1], [-21.8, 30.7, 1], [-12.1, 28.4, 1], [-4.5, 38, 1], [-5.5, 42.9, 2], [-0.5, 46.1, 2], [-19.3, 79.3, 2]];
const all = [['D', 0], ['D'], ['N'], ['W'], ['V'], ['X']], ribbon = (y0, y1, o) => ({ path: all, col: CREAM, profile: [[0, y0], [o, y0], [o, y1], [o - 0.12, y1], [0, y1 + 0.02]] });
const glass = (y0, y1, k) => [['D', 4], ['N', 4], ['W', 9], ['V', 2], ['X', 3]].map(([f, n], q) => [f, 0.15, [12.1, 9.8, 25.3, 6.2, 9.2][q], y0, y1, 0.05, BIG, OFFICE, n, k]);
const schools = house(
  { name: 'papanastasiou-botsari schools', seed: 28748, levels: 7, gf: 4.9, fh: 2.85, back: 0, first: 9, paint: CREAM, worn: 0.2, ring: R0, fronts: { X: 0, V: 1, W: 2, N: 3, D: 4, C: 5 }, base: RED },
  {
    sweeps: [ribbon(4.9, 6.3, 0.9), ribbon(8.1, 9.8, 1), ribbon(11.4, 13, 0.4), ribbon(14.4, 16, 0.4), ribbon(17.4, 18.6, 0.5)],
    panes: [...glass(6.3, 8.1, 1), ...glass(9.8, 11.4, 2), ...glass(13, 14.4, 3), ...glass(16, 17.4, 4), ...glass(18.6, 21.9, 5), ['D', 7, 11.8, 0.9, 4.3, 0.05, BIG, OFFICE, 3], ['D', 0.3, 3.2, 0.4, 4.4, 0.05, BIG, CAFE, 2], ['N', 1.2, 9, 0.5, 3, 0.05, BIG, CAFE, 4], ['W', 13, 18.4, 0.3, 4.7, 0.05, BIG, OFFICE, 3], ['W', 19.6, 24.6, 0.3, 4.7, 0.05, BIG, OFFICE, 2]],
    rails: [['N', 0, 10, 9.8, 0.5, 0.95, 'bars', 0x3f78b4], ['W', 0, 25.5, 9.8, 0.5, 0.95, 'bars', 0x3f78b4]],
    boxes: [
      // the gate of concrete slabs before the stairs
      ['D', 3.4, 4.1, -0.5, 8.8, 1.2, 2.2, 0xa29d94], ['D', 5.9, 6.6, -0.5, 8.8, 1.2, 2.2, 0xa29d94], ['D', 3.2, 6.8, 8.3, 9, 1.1, 2.3, 0xb3ada2], ['D', 4.1, 5.9, 0, 8.3, 1.5, 1.7, 0x35383a],
      ['D', 6.8, 12, -0.4, 0.3, 0, 2.4, 0xb0a99c], ['D', 6.8, 12, 0.3, 0.6, 0, 1.7, 0xb0a99c], ['D', 6.8, 12, 0.6, 0.9, 0, 1, 0xb0a99c], ['W', 18.5, 19.4, -0.6, 4.9, 0, 0.35, CREAM], ['W', 11.7, 12.7, -0.6, 4.9, 0, 0.3, RED], ['N', 0, 1, -0.6, 8.1, 0, 0.35, RED],
    ],
    boards: [
      ['N', 0.3, 7.6, 8.15, 10.2, 1.04, 'bach', 0.4], ['D', 9.4, 12.1, 8.15, 9.7, 1.04, 'letters', 0.3], ['N', 1.6, 9.8, 6.9, 8.05, 0.95, 'tsik', 0.4], ['N', 0.4, 5.6, 5, 6.7, 0.94, 'online', 0.4], ['N', 5.6, 9.9, 5.1, 6.5, 0.94, 'orange', 0.2], ['D', 9, 12.1, 5.1, 6.5, 0.94, 'orange', 0.2], ['N', 1.1, 9.2, 3.2, 4.7, 0.3, 'green', 0.3],
      ['W', 9.6, 13.4, 8.2, 9.75, 1.04, 'bach', 0.4], ['W', 0.7, 6.9, 0.1, 4.75, 0.06, 'dark', 0.35], ['W', 7.2, 11.6, 0.1, 4.75, 0.06, 'time', 0.35], ['D', 4.3, 5.7, 1.2, 3.6, 1.73, 'plates', 0.1],
    ],
    glows: [['W', 4, 1.2, 3, 2.6, 1.6, 1.1], ['N', 5, 1.2, 3, 2.8, 1.8, 1.3], ['W', 16, 1.2, 3, 2.2, 1.9, 1.7]],
    street: [['clear', 'D', 0.3, 15.2, 1.5, 'tree'], ['cypress', 'W', 3.2, 6, 1.25], ['bush', 'N', 6, 4.5, 1.3], ['bush', 'N', 1.5, 5, 1.4]],
    pictures: {
      bach: [560, 158, (g, w, h) => { ground(g, w, h, '#1d2238'), (g.fillStyle = '#c9cfd4'), g.fillRect(0, 0, w, h * 0.42), says(g, 'φροντιστήρια', w * 0.42, h * 0.22, w * 0.56, 'didot', 42, '#2c3350'), path(g, '#2f7fb8', 9, [w * 0.74, h * 0.12], [w * 0.8, h * 0.38, w * 0.94, h * 0.1]), says(g, 'Μπαχαράκη', w * 0.55, h * 0.71, w * 0.72, 'round', 74, '#f0f2f5'); }],
      letters: [220, 126, (g, w, h) => { ground(g, w, h, '#1d2238'), lines(g, 24, 24, 150, 4, 24, '#aab6cc', 9); }],
      tsik: [620, 88, (g, w, h) => { ground(g, w, h, '#4b2150'), says(g, 'TSIKRIKIS', w * 0.52, h * 0.3, 250, 'plain', 42, '#efe6f0'), says(g, 'Education', w * 0.53, h * 0.74, 210, 'plain', 34, '#e2d5e4'); }],
      online: [420, 138, (g, w, h) => { ground(g, w, h, '#eceae6'), disc(g, 62, 78, 32, '#e27a3a'), disc(g, 62, 78, 19, '#eceae6'), disc(g, 122, 78, 32, '#e27a3a'), disc(g, 122, 78, 19, '#eceae6'), path(g, '#e27a3a', 11, [30, 44], [62, 22, 92, 44], [122, 22, 152, 44]), says(g, 'OnLine', w * 0.62, h * 0.33, 190, 'plain', 50, '#2b2a33'), says(g, 'Education', w * 0.69, h * 0.7, 230, 'plain', 48, '#2b2a33'); }],
      orange: [300, 98, (g, w, h) => { ground(g, w, h, '#3a2430'), (g.fillStyle = '#d9672c'), g.fillRect(0, h * 0.62, w, h * 0.38), lines(g, 24, 16, w * 0.75, 3, 16, '#d8a27e', 6); }],
      green: [560, 104, (g, w, h) => { ground(g, w, h, '#cfd2cd'), path(g, '#3f9a4c', 10, [210, 78], [216, 22], [250, 30, 220, 56]), path(g, '#3f9a4c', 8, [250, 74], [262, 40, 274, 74], [292, 34, 300, 74], [318, 40, 330, 70]), path(g, '#3f9a4c', 4, [200, 88], [300, 92, 370, 60]); }],
      dark: [430, 320, (g, w, h) => {
        const f = g.createLinearGradient(0, 0, w, h * 0.45); f.addColorStop(0, '#a63a1c'), f.addColorStop(0.6, '#d9602c'), f.addColorStop(1, '#3a1c14'), ground(g, w, h, '#17181a'), (g.fillStyle = f), g.fillRect(0, 0, w, h * 0.36), (g.fillStyle = 'rgba(30,16,12,.6)'); for (let k = 0; k < 7; k++) g.fillRect(k * 64, 18 + (k % 3) * 24, 40, 22);
        (g.fillStyle = '#e4e4e6'), g.fillRect(200, 40, 150, 48), g.fillRect(240, 88, 74, 46), says(g, 'big time', 275, 65, 130, 'round', 32, '#22212a'), (g.fillStyle = '#2b3134'), g.fillRect(24, h * 0.5, 74, h * 0.5), (g.fillStyle = '#5a56d8'), g.fillRect(170, h * 0.55, 90, 6), (g.fillStyle = '#d9b04a'), g.fillRect(300, h * 0.8, 58, 26);
      }],
      time: [320, 340, (g, w, h) => { ground(g, w, h, '#4a2f86'), (g.fillStyle = '#e2b23c'), g.fillRect(w - 44, 0, 44, 40), g.save(), g.translate(w / 2, h * 0.27), g.rotate(-0.07), says(g, 'big time', 0, 0, 220, 'round', 62, '#efc9a0'), g.restore(), (g.fillStyle = '#17181a'), g.fillRect(0, h * 0.54, w, 12), g.fillRect(w * 0.18, h * 0.54, 6, h), g.fillRect(w * 0.7, h * 0.54, 8, h), lines(g, 74, 220, 130, 4, 26, '#d9cfe8', 8); }],
      plates: [130, 220, (g, w, h) => { ground(g, w, h, '#8b8d8c'); for (let k = 0; k < 12; k++) (g.fillStyle = ['#2f3f74', '#e6e6e2', '#c9cdd0', '#8fbf4a'][(k * 5) % 4]), g.fillRect(8 + (k % 2) * 60, 10 + Math.floor(k / 2) * 34, 52, 24); }],
    },
  },
);

// ---- flats with long balconies edged in red, over a shop in black with blue bubbles
const F0 = [[57.3, -49.3, 0], [62.4, -33.6, 1], [22.5, -20.8, 1], [17.4, -36.5, 2]], INK = 0x2b2e33;
const bubbles = house(
  { name: 'papanastasiou-botsari bubbles', seed: 20509, levels: 7, gf: 4.3, fh: 3, back: 1, first: 9, paint: 0xd9cdb6, worn: 0.25, ring: F0, fronts: { S: 1, W: 2 }, base: { W: INK, S: 0x6d6a66 } },
  decks(F0, [['W', 2], ['S', 1]], { y0: 7.3, fh: 3, n: 4, deep: 1.4, slab: 0xa58c78, thick: 0.3, iron: 0x4d4a44, cloth: [0xcfc3a8, 0xc9b48e, 0xb9a98c], odds: 0.5, seed: 31 }),
  { sweeps: [{ path: [['W', 0], ['W'], ['S']], col: 0xa58c78, profile: [[0, 4.1], [1.2, 4.1], [1.2, 4.4], [0, 4.45]] }, { path: [['W', 0], ['W'], ['S']], col: 0xe0d6c0, profile: [[0, 4.45], [1.1, 4.45], [1.1, 5.3], [0, 5.32]] }], panes: [['W', 0.6, 16, 5.35, 6.7, 0.06, BIG, OFFICE, 7, 1], ['S', 0.5, 20, 5.35, 6.7, 0.06, BIG, OFFICE, 9, 1], ['S', 21, 41, 5.35, 6.7, 0.06, BIG, 0, 9, 1]] },
  shop('W', 0.5, 2, { top: 2.7, n: 1 }), shop('S', 1.6, 7.6, { top: 2.7, room: MARKET, n: 4, col: INK }), awn('S', 0.6, 9, 3.6, 1.5, 0.7, 0xd9d6cc), shop('S', 10.5, 15.5, { n: 3 }), shop('S', 17, 22, { room: CLOTHES, n: 3 }), shop('S', 27, 33, { n: 3 }), shop('S', 34.5, 40, { room: OFFICE, n: 3 }), door('S', 23.6, 25.6, 3, { wood: 0x55504a, glass: 0.1 }),
  {
    boxes: [['S', 0, 9.4, -0.6, 4.1, 0, 0.04, INK]],
    boards: [['W', 2.8, 6.6, 0.4, 2.8, 0.06, 'dots', 0.4], ['W', 7.2, 11, 0.4, 2.8, 0.06, 'dots', 0.4], ['W', 11.6, 15.4, 0.4, 2.8, 0.06, 'dots', 0.4], ['W', 6.4, 10.4, 2.95, 4, 0.1, 'blob', 0.6], ['S', 10.3, 15.7, 3.2, 3.85, 0.18, 'grey', 0.2], ['S', 16.8, 22.2, 3.2, 3.85, 0.18, 'grey2', 0.2]],
    pictures: {
      dots: [300, 190, (g, w, h) => { ground(g, w, h, '#e4eef2'), (g.fillStyle = '#2b2e33'), g.fillRect(0, 40, w, 7); for (const [x, y, r] of [[60, 22, 10], [120, 18, 12], [180, 24, 9], [250, 18, 12], [48, 92, 15], [250, 84, 34], [138, 104, 20], [40, 158, 26], [196, 148, 12], [110, 164, 9], [270, 160, 14]]) disc(g, x, y, r, '#2d8fdc'); disc(g, 178, 100, 18, '#e2a24a'), (g.fillStyle = '#2b2e33'), g.fillRect(w / 2 - 2, 47, 4, h); }],
      blob: [360, 94, (g, w, h) => { ground(g, w, h, '#2b2e33'), path(g, '#e8c23a', 13, [66, 30], [58, 70, 98, 60]), path(g, '#2d8fdc', 15, [92, 60], [130, 74, 150, 54]); for (const x of [178, 214, 250]) path(g, '#2d8fdc', 15, [x, 24], [x, 66, x + 16, 70]); path(g, '#2d8fdc', 15, [292, 30], [294, 86, 262, 82]); }],
      grey: [430, 52, (g, w, h) => { ground(g, w, h, '#d5d2c8'), lines(g, 60, 14, 260, 2, 16, '#6d6a66', 7); }], grey2: [430, 52, (g, w, h) => { ground(g, w, h, '#3c5a6c'), lines(g, 90, 14, 240, 2, 16, '#d8dee2', 7); }],
    },
  },
);

// ---- the grey house where the streets part: OMGadget.gr below, two storeys, and those above stand back
const G0 = [[-42, -22.4, 2], [-27.4, -31.3, 1], [-22.3, -23, 1], [-26, -17.4, 1], [-40.2, -12.9, 1], [-45.7, -16.2, 2]], GREY = 0xb7bdc4, BLUE = 0x4fa3c4;
const gadget = house(
  { name: 'papanastasiou-botsari gadget', seed: 28495, levels: 5, gf: 3.7, fh: 3, back: 2, first: 9, paint: GREY, worn: 0.3, ring: G0, fronts: { B: 0, N: 1, E: 2, S: 3 } },
  decks(G0, [['S', 3], ['E', 2], ['N', 1]], { y0: 3.8, fh: 3, n: 2, deep: 1.3, slab: 0xd6d6d3, iron: 0xaeb6bb, shut: 0xdcdcd6, cloth: 0xb4ab9c, odds: 0.55, seed: 11 }),
  { sweeps: [{ path: [['S', 0], ['S'], ['E'], ['N']], col: 0xe2e0d8, profile: [[0, 9.6], [1.4, 9.6], [1.4, 10], [0, 10.02]] }] },
  shop('E', 1.2, 5, { top: 2.6, n: 3, col: 0x4fa3c4 }), shop('N', 5.6, 9.2, { top: 2.6, room: CAFE, n: 2 }), door('S', 5.4, 6.8, 2.7, { wood: 0x8a5128, leaves: 1, glass: 0.6, light: 0, jamb: null }),
  {
    boxes: [['E', 0, 1.05, -0.6, 2.75, 0, 0.22, BLUE], ['E', 5.2, 6.7, -0.6, 2.75, 0, 0.22, BLUE], ['N', 3.6, 5.3, -0.6, 2.75, 0, 0.2, BLUE], ['N', 0.1, 3.5, 0, 2.1, 0.04, 0.6, 0x7db63a], ['S', 11.6, 14.6, -0.6, 2.75, 0, 0.1, 0xd9dcdc], ['S', 3.6, 10.6, 0, 1, 1.5, 1.56, 0xb9bec2]],
    panes: [['S', 1.2, 2.6, 1, 2.5, 0.05, BIG, 0, 2], ['S', 8, 9.8, 1, 2.5, 0.05, BIG, 0, 2]],
    boards: [['E', 0.1, 6.6, 2.8, 3.55, 0.3, 'omg', 0.6], ['N', 0.1, 3.5, 2.8, 3.55, 0.3, 'white', 0.3], ['N', 5.4, 9.4, 2.8, 3.55, 0.3, 'amber', 0.4], ['N', 0.1, 3.5, 0.05, 2.1, 0.62, 'lockers', 0.1], ['S', 4, 6.2, 0.2, 0.9, 1.6, 'physio', 0], ['S', 12.4, 13.8, 0.6, 2.4, 0.13, 'sheet', 0]],
    pictures: {
      omg: [690, 80, (g, w, h) => { ground(g, w, h, '#dfe3e2'), says(g, 'OMG', w * 0.36, h * 0.52, 150, 'fat', 54, '#1f7a4c'), says(g, 'adget.gr', w * 0.63, h * 0.52, 230, 'fat', 54, '#2a6fc0'); }],
      white: [340, 76, (g, w, h) => { ground(g, w, h, '#dfe3e2'), lines(g, 60, 26, 200, 2, 20, '#4a7fb4', 8); }], amber: [380, 72, (g, w, h) => { ground(g, w, h, '#d99a2c'), path(g, '#5a2c14', 8, [70, 46], [110, 14, 140, 44], [190, 60, 220, 26], [260, 20, 300, 48]); }],
      lockers: [260, 158, (g, w, h) => { ground(g, w, h, '#5d8f2a'); for (let x = 0; x < 6; x++) for (let y = 0; y < 5; y++) (g.fillStyle = x === 2 && y > 0 && y < 4 ? '#22262a' : (x + y) % 4 ? '#86c440' : '#94cf50'), g.fillRect(x * 43 + 3, y * 31 + 3, 39, 27); }],
      physio: [230, 72, (g, w, h) => { ground(g, w, h, '#2c6fb8'), says(g, 'ΦΥΣΙΚΟΘΕΡΑΠΕΙΑ', w / 2, h * 0.32, w * 0.9, 'plain', 28, '#f2f5f8'), lines(g, 40, 46, 150, 1, 10, '#cfe0f0', 6); }], sheet: [130, 170, (g, w, h) => { ground(g, w, h, '#e2e4e4'), (g.fillStyle = '#3f86c0'), g.fillRect(30, 40, 72, 44), lines(g, 24, 104, 80, 4, 14, '#8a8f92'); }],
    },
  },
);

// ---- white flats behind the trees: a cafe with a green roof looks on the garden, a tavern in red wood on Μπότσαρη
const H0 = [[72.8, -9.3, 0], [76.4, 2.1, 2], [75.6, 2.6, 2], [77.8, 10.1, 2], [68.8, 12.8, 2], [68.1, 10.5, 2], [58.3, 13.4, 2], [57.4, 10.4, 2], [53.8, 11.5, 2], [53.1, 9.3, 2], [35.1, 14.7, 1], [31.5, 3.1, 1]], WOOD = 0x6e2a22, FIR = 0x2f6b52;
const garden = house(
  { name: 'papanastasiou-botsari garden', seed: 27779, levels: 6, gf: 4, fh: 3, back: 0, first: 9, paint: 0xe6e6e2, worn: 0.15, ring: H0, fronts: { W: 10, N: 11 }, base: { W: 0xb9b98a, N: 0x4a4744 } },
  decks(H0, [['N', 11], ['W', 10]], { y0: 4.1, fh: 3, n: 5, deep: 1.5, slab: 0xebebe7, thick: 0.35, iron: 0x3b3a38, shut: 0xdad8d0, cloth: 0xb7b3a9, odds: 0.5, seed: 5 }),
  { sweeps: [{ path: [['N', 0], ['N'], ['W']], col: 0xebebe7, profile: [[0, 18.8], [1.5, 18.8], [1.5, 19.3], [0, 19.32]] }] },
  shop('W', 0.8, 5.6, { top: 2.7, foot: 1, room: CAFE, n: 3, col: 0xc3c58c }), shop('W', 6.4, 11, { top: 2.7, foot: 1, room: CAFE, n: 3, col: 0xc3c58c }), awn('W', 0.3, 11.6, 3.7, 1.7, 0.7, FIR),
  shop('N', 32, 36.4, { top: 2.7, foot: 0.9, room: CAFE, n: 3, col: WOOD }), shop('N', 38.8, 42.4, { top: 2.7, foot: 0.9, room: CAFE, n: 3, col: WOOD }), door('N', 36.7, 38.5, 2.8, { wood: WOOD, glass: 0.4, jamb: 0x6e2a22 }), awn('N', 31.6, 42.9, 3.8, 1.8, 0.7, FIR),
  shop('N', 2, 7, { n: 3 }), shop('N', 9, 14, { n: 3, room: OFFICE }), shop('N', 19, 24, { n: 3 }), shop('N', 25.5, 30, { n: 2, room: OFFICE }), door('N', 15.6, 17.6, 2.9, { wood: 0x3a3a3a, glass: 0.05 }),
  { boxes: [['N', 31.6, 36.6, -0.4, 0.95, 0.05, 0.3, WOOD], ['N', 38.6, 43, -0.4, 0.95, 0.05, 0.3, WOOD], ['W', 0.3, 11.6, -0.4, 0.95, 0.05, 0.2, 0xb6b87c]], street: [['mulberry', 'W', 1, 5, 0.75], ['bush', 'W', 4.5, 6, 1.6], ['mulberry', 'W', 8.5, 6.5, 0.85], ['bush', 'W', 11, 5, 1.7]], hedges: [['N', 32, 36, 0.6, 1.2], ['N', 39, 42.6, 0.6, 1.2]] },
);

export const PORTRAITS = { '29_37': { 1798: tower, 28748: schools, 20509: bubbles, 28495: gadget, 27779: garden } };
