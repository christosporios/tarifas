// Παπαναστασίου and Αλεξάνδρου Σταύρου, measured on panoramas of Thursday 22 October 2026 (mapillary 1680649523403809, 2643387629416915, 1098417366280213, 2102791327013983, 2122480271725682, 1483495633594562).
import { BIG, CAFE, CLOTHES, MARKET, OFFICE, PHARMACY, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [2263, 2882];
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
  for (const [k, [w, h, draw]] of Object.entries(all.pictures)) all.pictures[k] = [Math.round(w * 0.82), Math.round(h * 0.82), (g) => { g.scale(0.82, 0.82), draw(g, w, h); }];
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
/** A balcony of its own with a wall for a railing. */
const tub = (f, a, z, y, deep, col, slab = col, high = 0.95) => [[f, a, z, y - 0.2, y, 0, deep, slab], [f, a, z, y, y + high, deep - 0.12, deep, col], [f, a, a + 0.12, y, y + high, 0, deep - 0.12, col], [f, z - 0.12, z, y, y + high, 0, deep - 0.12, col]];
/** Doors and windows of a storey, some with their shutters half down. */
const windows = (f, us, y, wide, high, shut, storey, r) => ({ panes: us.map((u) => [f, u - wide / 2, u + wide / 2, y, y + high, 0.05, BIG, 0, 2, storey]), boxes: us.flatMap((u) => { const q = r(); return [[f, u - wide / 2 - 0.08, u + wide / 2 + 0.08, y + high, y + high + 0.1, 0, 0.1, shut], ...(q < 0.6 ? [[f, u - wide / 2, u + wide / 2, y + high * (0.2 + q), y + high, 0.05, 0.09, shut]] : [])]; }) });
const r = dice(77);

// ---- Lidl at the corner, under flats whose balconies go right round
const L0 = [[-41, -17.7, 2], [-38.5, -9, 2], [-30.4, -11.4, 2], [-29.3, -12.4, 0], [-19.4, -19.2, 1], [-13.8, -10.9, 1], [-15.5, -3.9, 1], [-56.9, 7.9, 0], [-62.7, -12, 2]], PALE = 0xd6d4ce, STEEL = 0xa9adb1;
const around = [['S', 0], ['S'], ['C'], ['N']];
const lidl = house(
  { name: 'papanastasiou-stavrou lidl', seed: 5836, levels: 6, gf: 5.7, fh: 3, back: 1, first: 9, paint: 0xc9c4b8, worn: 0.2, ring: L0, fronts: { N: 4, C: 5, S: 6 }, base: PALE },
  decks(L0, [['S', 6], ['C', 5], ['N', 4]], { y0: 5.8, fh: 3, n: 4, deep: 1.5, slab: 0xd2cec4, thick: 0.35, iron: 0x3a3733, shut: 0xa79f8f, cloth: [0xc2ac86, 0xb39a78, 0xcabb9d], odds: 0.75, seed: 9 }),
  {
    sweeps: [{ path: around, col: STEEL, profile: [[0, 3.3], [0.65, 3.3], [0.65, 4.6], [0, 4.62]] }, { path: around, col: 0xd2cec4, profile: [[0, 17.4], [1.5, 17.4], [1.5, 17.9], [0, 17.92]] }],
    rails: [['S', 0, 43, 17.9, 0.7, 1.4, 'bars', 0x3a3733], ['C', 0, 7.2, 17.9, 0.7, 1.4, 'bars', 0x3a3733], ['N', 0, 10, 17.9, 0.7, 1.4, 'bars', 0x3a3733], ['C', 2.6, 7.6, 5.9, 1.3, 1.5, 'plant', 0x7d936c], ['N', 0, 9.6, 5.9, 1.4, 1.5, 'plant', 0x7d936c], ['N', 4, 9.6, 8.9, 1, 1.5, 'plant', 0x8fa57c]],
    panes: [['C', 0.4, 6.8, 4.75, 5.35, 0.06, BIG, OFFICE, 5, 1], ['N', 0.4, 9.6, 4.75, 5.35, 0.06, BIG, OFFICE, 7, 1], ['S', 24, 42.6, 4.75, 5.35, 0.06, BIG, OFFICE, 12, 1]],
    boxes: [['C', 0, 0.9, -0.6, 3.3, 0, 0.4, PALE], ['C', 6.2, 7.2, -0.6, 3.3, 0, 0.4, PALE], ['N', 0, 0.6, -0.6, 3.3, 0, 0.4, PALE], ['N', 9.2, 10, -0.6, 3.3, 0, 0.4, PALE], ['S', 41.9, 43, -0.6, 3.3, 0, 0.4, PALE], ['S', 33, 33.8, -0.6, 3.3, 0, 0.4, PALE], ['C', 2.5, 5, 3.2, 5.75, 0.65, 0.82, 0x1f4c9c]],
    boards: [['C', 2.5, 5, 3.2, 5.75, 0.85, 'lidl', 0.8], ['S', 34.2, 37.6, 0.2, 2.9, 0.09, 'offers', 0.4], ['S', 38, 38.9, 1.9, 2.8, 0.1, 'parking', 0.3]],
    pictures: {
      lidl: [250, 255, (g, w, h) => {
        ground(g, w, h, '#1f4c9c'), disc(g, w / 2, h / 2, 116, '#d8372c'), disc(g, w / 2, h / 2, 107, '#f0cd2e');
        says(g, 'L', 58, h * 0.5, 40, 'fat', 66, '#1f4c9c'), says(g, 'D', 148, h * 0.5, 46, 'fat', 66, '#1f4c9c'), says(g, 'L', 196, h * 0.5, 36, 'fat', 66, '#1f4c9c');
        g.save(), g.translate(98, h * 0.53), g.rotate(0.25), (g.fillStyle = '#d8372c'), g.fillRect(-7, -16, 14, 38), g.restore(), disc(g, 104, h * 0.37, 9, '#d8372c');
      }],
      offers: [280, 220, (g, w, h) => { ground(g, w, h, '#22497f'); [['#d8372c', 0, 0], ['#f0cd2e', 1, 0], ['#4f9a4a', 2, 0], ['#f0cd2e', 0, 1], ['#e7e4da', 1, 1], ['#d8372c', 2, 1]].forEach(([c, x, y]) => { (g.fillStyle = c), g.fillRect(8 + x * 91, 8 + y * 104, 84, 98), disc(g, 50 + x * 91, 52 + y * 104, 24, ['#e8b04a', '#6b3a22', '#e7e4da'][(x + y) % 3]); }); }],
      parking: [90, 90, (g, w, h) => { ground(g, w, h, '#2c62b0'), says(g, 'P', w / 2, h * 0.53, 60, 'plain', 72, '#f2f4f6'); }],
    },
  },
  shop('C', 1, 6.1, { top: 3, room: MARKET, n: 3, col: 0x34373a }), shop('N', 0.8, 9, { top: 3, room: MARKET, n: 5, col: 0x34373a }), shop('S', 39.2, 41.7, { top: 3, room: MARKET, n: 1, col: 0x34373a }), shop('S', 25, 32.6, { top: 3, room: MARKET, n: 4, col: 0x34373a }), shop('S', 16.6, 23, { top: 3, n: 3 }), shop('S', 9, 14, { top: 3, room: OFFICE, n: 3 }), shop('S', 1, 6, { top: 3, n: 3 }), door('S', 14.6, 16.2, 2.9, { wood: 0x55504a, glass: 0.05 }),
);
const next = house(
  { name: 'papanastasiou-stavrou next', seed: 5837, levels: 7, gf: 4.4, fh: 3, back: 1, first: 1, paint: 0xb7afa0, worn: 0.3, slab: [0.35, 0xc9c5bb], flats: { rail: 'bars', iron: 0x3a3733, cloth: 0xa8967a }, ring: [[-31.9, -40.2, 1], [-19.4, -19.2, 0], [-29.3, -12.4, 2], [-30.3, -14.1, 2], [-34, -11.9, 2], [-35.3, -14.1, 2], [-36.4, -13.4, 2], [-47.2, -31.6, 0]], fronts: { N: 0 }, skin: { N: (l) => [[1, 'blind'], [12, 'flats', { deep: 1.5 }], [12.8, 'blind'], [l - 0.4, 'flats', { deep: 1.5 }], [l, 'blind']] }, base: 0x8a857b },
  { boxes: [['N', 0, 24.4, 3.3, 4.3, 0, 0.5, 0xb9b5ac]], rails: [['N', 13, 20, 4.5, 1.1, 1.52, 'plant', 0x7d936c], ['N', 2, 8, 7.5, 0.9, 1.52, 'plant', 0x8fa57c]] },
  shop('N', 1, 6, { room: CLOTHES, n: 3 }), shop('N', 7, 11.4, { n: 2 }), door('N', 11.9, 13.4, 2.9, { wood: 0x4a4540, glass: 0.05 }), shop('N', 14, 18.6, { room: OFFICE, n: 3 }), shop('N', 19.4, 23.6, { n: 2 }),
);

// ---- the chemist's: beige stone, balconies like boxes, ochre from the second storey up
const M0 = [[7.3, -20.1, 1], [9.4, -22.9, 2], [11.3, -22.5, 2], [11.5, -21.2, 0], [13.6, -14, 1], [4.4, -11.4, 1], [0.4, -18.2, 1], [3.2, -23.1, 2]], SAND = 0xd8cdb9, OCHRE = 0xbcab66, F1 = 5.2;
const seams = (f, len) => up(6, (k) => [[f, 0, len, 0.7 + k * 0.72, 0.73 + k * 0.72, 0, 0.02, 0xb3a894]]);
const chemist = house(
  { name: 'papanastasiou-stavrou chemist', seed: 16841, levels: 5, gf: F1, fh: 3, back: 0, first: 9, paint: SAND, worn: 0.1, ring: M0, fronts: { S: 4, W: 5, V: 6 } },
  {
    boxes: [
      ...seams('S', 9.55), ...seams('W', 7.9), ...seams('V', 5.6),
      ...up(4, (k) => [...tub('S', 0.5, 4.6, F1 + 0.1 + 3 * k, 1.5, k ? OCHRE : SAND, SAND), ...tub('S', 5.6, 9.4, F1 + 0.1 + 3 * k, 1.2, k ? OCHRE : SAND, SAND), ...tub('W', 2.4, 7.4, F1 + 0.1 + 3 * k, 1.4, k ? OCHRE : SAND, SAND), ...tub('V', 0.4, 4.4, F1 + 0.1 + 3 * k, 1.2, k ? OCHRE : SAND, SAND)]),
      ['S', 0, 9.55, 16.9, 17.3, -0.3, 1, SAND], ['W', 0, 7.9, 16.9, 17.3, -0.3, 1, SAND], ['V', 0, 5.6, 16.9, 17.3, -0.3, 1, SAND], ['S', 0, 9.5, 2.75, 2.95, 0, 0.3, 0xa39a86], ['W', 0, 7.9, 2.75, 2.95, 0, 0.3, 0xa39a86], ['S', 3.9, 4.9, 2.4, 3.1, 0.05, 0.4, 0xdcdcd8],
    ],
    panes: [['S', 1.2, 4, 3.95, 5, 0.05, BIG, OFFICE, 2, 1], ['W', 3, 7, 3.95, 5, 0.05, BIG, OFFICE, 3, 1]],
    boards: [['S', 0.5, 3.8, 3, 3.75, 0.24, 'word', 0.7], ['W', 1.2, 7.5, 3, 3.75, 0.24, 'word2', 0.7], ['S', 0.7, 2.1, 0.2, 2.65, 0.19, 'poster', 0.3], ['S', 5.4, 8.9, 0.2, 2.7, 0.19, 'tiles', 0.4], ['S', 5.4, 8.9, 3.1, 4.6, 0.1, 'dark', 0.1], ['W', 0.2, 1.2, 3.8, 5.1, 0.1, 'face', 0.2], ['W', 1.3, 4.9, 0.3, 2.6, 0.19, 'film', 0.4], ['S', 0.05, 0.95, 3.9, 4.8, 0.9, 'cross', 0.8], ['W', 1.4, 2.3, 4.1, 5, 0.9, 'cross', 0.8]],
    pictures: {
      word: [410, 94, (g, w, h) => { ground(g, w, h, '#e6e1d3'), says(g, 'ΦΑΡΜΑΚΕΙΟ', w / 2, h * 0.54, w * 0.94, 'fat', 68, '#1f8c3c'); }], word2: [690, 82, (g, w, h) => { ground(g, w, h, '#e6e1d3'), says(g, 'ΦΑΡΜΑΚΕΙΟ', w * 0.36, h * 0.54, w * 0.56, 'fat', 66, '#1f8c3c'); }],
      poster: [140, 230, (g, w, h) => { ground(g, w, h, '#e4e6e6'), lines(g, 30, 14, 80, 1, 10, '#5a5f66', 9); for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) (g.fillStyle = ['#e07a3a', '#4a8fc8', '#d9b43a', '#c2456a', '#6aa84f'][(x * 2 + y * 3) % 5]), g.fillRect(14 + x * 40, 38 + y * 38, 32, 24); }],
      tiles: [300, 210, (g, w, h) => { ground(g, w, h, '#e6b9c4'); [['#e27aa0', 0, 0], ['#6ab8c8', 1, 0], ['#e0c04a', 2, 0], ['#7ac0a4', 0, 1], ['#e8a070', 1, 1], ['#d24a7a', 2, 1]].forEach(([c, x, y]) => { (g.fillStyle = c), g.fillRect(6 + x * 98, 6 + y * 102, 92, 96), disc(g, 52 + x * 98, 54 + y * 102, 22, '#f2e8dc'); }); }],
      dark: [300, 128, (g, w, h) => { ground(g, w, h, '#3a3d3c'), lines(g, 60, 34, 170, 1, 10, '#c9ccca', 16), lines(g, 60, 76, 120, 1, 10, '#8a8f8c', 12); }], face: [100, 130, (g, w, h) => { ground(g, w, h, '#b5d3dc'), (g.fillStyle = '#d9ad92'), g.beginPath(), g.ellipse(52, 62, 27, 36, 0.2, 0, 7), g.fill(), (g.fillStyle = '#5a3a28'), g.beginPath(), g.ellipse(52, 34, 32, 18, 0.1, 0, 7), g.fill(); }],
      film: [340, 220, (g, w, h) => { ground(g, w, h, '#a9bdb4'), (g.fillStyle = '#6a4a9c'), g.fillRect(0, 0, w, 26), g.fillRect(0, 0, 10, h), g.fillRect(w - 10, 0, 10, h), (g.fillStyle = '#23262a'), g.fillRect(70, 46, 170, 62), lines(g, 88, 60, 130, 2, 22, '#e6e8e8', 11), path(g, '#2c4a40', 5, [40, 190], [40, 150], [64, 150], [64, 126], [88, 126], [88, 150], [112, 150]), lines(g, 130, 140, 170, 2, 24, '#dfe8e4', 10); }],
      cross: [90, 90, (g, w, h) => { ground(g, w, h, '#2f4a3a'), cross(g, 45, 45, 41, '#35c860'); }],
    },
  },
  ...up(4, (k) => [windows('S', [1.8, 3.4, 6.7, 8.3], F1 + 0.12 + 3 * k, 1.2, 2.2, 0xd6cfbf, k + 1, r), windows('W', [3.6, 5.8], F1 + 0.12 + 3 * k, 1.5, 2.2, 0xd6cfbf, k + 1, r), windows('V', [2.4], F1 + 0.12 + 3 * k, 1.8, 2.2, 0xd6cfbf, k + 1, r)]),
  shop('S', 0.6, 3.7, { top: 2.65, room: PHARMACY, n: 2, col: 0x4a4640 }), shop('S', 5.3, 9, { top: 2.65, room: PHARMACY, n: 2, col: 0x8a5a9c }), shop('W', 1.2, 5, { top: 2.65, room: PHARMACY, n: 1, col: 0x6a4a9c }), shop('W', 5.4, 7.4, { top: 2.65, room: PHARMACY, n: 1, col: 0x4a4640 }), shop('V', 0.8, 4.6, { top: 2.65, n: 2, col: 0x4a4640 }),
);
const white = house(
  { name: 'papanastasiou-stavrou white', seed: 16840, levels: 5, gf: 4, fh: 3, back: 0, first: 9, paint: 0xdcdedf, worn: 0.1, ring: [[22.3, -23.9, 2], [24, -16.9, 1], [13.6, -14, 0], [11.5, -21.2, 2]], fronts: { S: 1 }, base: 0x9a9a98 },
  { boxes: up(4, (k) => tub('S', 0.3, 10.4, 4.1 + 3 * k, 1.6, 0xe4e6e7)), rails: [['S', 0.4, 10.3, 5, 0.6, 1.62, 'plant', 0x7d936c], ['S', 5, 10.3, 8, 0.5, 1.62, 'plant', 0x8fa57c]], boards: [['S', 1, 2.7, 4.2, 5, 1.66, 'peach', 0.1]], pictures: { peach: [170, 80, (g, w, h) => { ground(g, w, h, '#d98a5e'), lines(g, 34, 26, 100, 2, 20, '#f2ded0', 8); }] }, street: [['planter', 'S', 0.6, 1.4], ['planter', 'S', 10, 1.4]] },
  ...up(4, (k) => [windows('S', [1.8, 5.2, 8.6], 4.12 + 3 * k, 2, 2.25, 0xd8dadb, k + 1, r)]), awn('S', 0.4, 10.3, 3.7, 1.3, 0.5, 0x4c4a48), door('S', 0.5, 1.9, 2.7, { wood: 0xc9cccd, glass: 0.05, light: 0 }), shop('S', 2.3, 5.8, { top: 2.8, n: 2 }), shop('S', 6.4, 10.2, { top: 2.8, room: CAFE, n: 2 }),
);

// ---- the surgery and the driving school across the road from it
const W0 = [[15.6, 2.6, 1], [33.7, -2.7, 2], [36, -2, 2], [39.5, 6.5, 2], [39.7, 7.9, 2], [23.6, 15, 1], [18.6, 15.5, 1], [14.3, 8, 1]], NAVY = 0x23294a;
const school = house(
  { name: 'papanastasiou-stavrou school', seed: 22644, levels: 6, gf: 4.1, fh: 3, back: 0, first: 9, paint: 0xd9d5cc, worn: 0.25, ring: W0, fronts: { N: 0, S: 6, W: 7 }, base: { N: 0xc9c1ae, W: 0xcfc5b0, S: 0x8d867a } },
  decks(W0, [['N', 0], ['W', 7], ['S', 6]], { y0: 4.2, fh: 3, n: 5, deep: 1.3, slab: 0xdedbd2, thick: 0.3, iron: 0x3c4a44, shut: 0xc2bcae, cloth: [0xb8a98c, 0x8a4a3a, 0xc9c2b2], odds: 0.45, seed: 21 }),
  {
    boxes: [['W', 0.05, 5.5, 3, 3.9, 0, 0.2, NAVY], ['W', 0, 5.5, 3.9, 4, 0, 0.6, 0x9c3a26], ['S', 0, 1, -0.6, 3.9, 0, 0.15, 0xd6ccb6], ['S', 3, 3.3, -0.6, 3.9, 0, 0.2, 0x8f9191], ['S', 8.3, 8.65, -0.6, 3.9, 0, 0.2, 0x8f9191], ['S', 5.75, 6.15, -0.6, 3, 0, 0.18, 0xb9bbbb], ...up(2, (k) => [['W', 3.4 + k, 4.2 + k, 3.35, 3.95, 0.2, 0.55, 0xd6d6d0]])],
    boards: [['W', 0.1, 5.4, 3, 3.9, 0.23, 'doctor', 0.4], ['W', 0.5, 4.9, 0.2, 2.8, 0.2, 'frost', 0.35], ['W', 0, 0.45, 1.2, 2.9, 0.2, 'plate', 0.2], ['S', 0.1, 0.95, 0.3, 2.6, 0.18, 'staff', 0.1], ['S', 1.1, 2.95, 0, 3.8, 0.06, 'grille', 0], ['S', 3.3, 8.3, 3, 3.95, 0.24, 'drive', 0.5], ['S', 3.4, 8.2, 1.7, 2.35, 0.2, 'road', 0.2]],
    pictures: {
      doctor: [560, 94, (g, w, h) => { ground(g, w, h, '#23294a'), path(g, '#e2703a', 13, [84, 20], [30, 22, 30, 52], [34, 84, 84, 74]), disc(g, 62, 40, 9, '#e2703a'), says(g, 'ΧΕΙΡΟΥΡΓΟΣ', w * 0.36, h * 0.42, 180, 'plain', 34, '#e2885a'), says(g, 'ΠΑΘΟΛΟΓΟΣ', w * 0.72, h * 0.52, 180, 'plain', 34, '#e2885a'); }],
      frost: [420, 248, (g, w, h) => { ground(g, w, h, '#a5beb8'), (g.fillStyle = '#c0d3cd'); for (let y = 8; y < h; y += 17) g.fillRect(0, y, w, 8); (g.fillStyle = '#5f706c'), g.fillRect(w * 0.55, 0, 5, h), says(g, 'ΠΑΘΟΛΟΓΟΣ', w * 0.27, h * 0.54, 200, 'plain', 34, '#d8602c'), says(g, 'ΧΕΙΡΟΥΡΓΟΣ', w * 0.78, h * 0.54, 176, 'plain', 34, '#d8602c'), lines(g, 40, 164, 150, 2, 22, '#d8602c', 8), lines(g, 256, 164, 130, 2, 22, '#d8602c', 8); }],
      plate: [50, 190, (g, w, h) => { ground(g, w, h, '#2b4fa0'), (g.fillStyle = '#e2703a'), g.fillRect(0, 60, w, 34), lines(g, 6, 14, 36, 3, 14, '#dfe6f2', 5), lines(g, 6, 110, 36, 5, 14, '#dfe6f2', 5); }],
      staff: [90, 240, (g, w, h) => { ground(g, w, h, '#dcdbd6'), (g.fillStyle = '#b06a5a'), g.fillRect(42, 28, 6, 86), path(g, '#b06a5a', 5, [30, 44], [70, 56, 32, 72], [66, 86, 40, 104]), path(g, '#b06a5a', 7, [16, 34], [44, 20], [74, 34]), lines(g, 16, 140, 58, 5, 18, '#9a9a96', 6); }],
      grille: [190, 380, (g, w, h) => { ground(g, w, h, '#8a8172'), (g.fillStyle = '#4b463e'); for (let y = 12; y < 130; y += 9) g.fillRect(20, y, 70, 4), g.fillRect(100, y, 70, 4); (g.fillStyle = '#978d7c'), g.fillRect(14, 150, 78, 220), g.fillRect(98, 150, 78, 220), path(g, '#2a2826', 4, [20, 290], [40, 250, 58, 292], [80, 330, 100, 280], [130, 250, 166, 300]), path(g, '#3fa092', 4, [40, 240], [70, 226, 96, 246]); }],
      drive: [520, 98, (g, w, h) => { ground(g, w, h, '#26282b'), says(g, 'ΣΧΟΛΗ', w * 0.21, h * 0.54, 180, 'tight', 66, '#eceef0'), says(g, 'ΟΔΗΓΩΝ', w * 0.79, h * 0.54, 186, 'tight', 66, '#eceef0'), (g.fillStyle = '#d9b83a'), g.beginPath(), g.moveTo(222, 6), g.lineTo(298, 6), g.lineTo(292, 62), g.lineTo(260, 94), g.lineTo(228, 62), g.fill(), (g.fillStyle = '#26282b'), g.beginPath(), g.moveTo(229, 12), g.lineTo(291, 12), g.lineTo(286, 60), g.lineTo(260, 86), g.lineTo(234, 60), g.fill(), says(g, 'ROAD', 260, 32, 52, 'fat', 24, '#eceef0'), says(g, 'School', 260, 56, 44, 'plain', 18, '#d9b83a'); }],
      road: [460, 62, (g, w, h) => { ground(g, w, h, '#9fb8ba'); for (const [c, t] of [['#c9b04a', 34], ['#5a6063', 27]]) path(g, c, t, [0, 14], [70, 52, 150, 40], [230, 26, 270, 40], [360, 62, w, 16]); path(g, '#dfe3e3', 3, [30, 30], [80, 46, 150, 40], [230, 28, 270, 40], [360, 54, 430, 26]); }],
    },
  },
  shop('S', 3.4, 5.7, { top: 2.9, room: OFFICE, n: 1, col: 0x5a5d60 }), shop('S', 6.2, 8.2, { top: 2.9, room: OFFICE, n: 1, col: 0x5a5d60 }), shop('W', 0.5, 4.9, { top: 2.9, room: OFFICE, n: 2, col: 0xcfc5b0 }), shop('N', 1.5, 6, { n: 3 }), door('N', 7.4, 9.2, 2.9, { wood: 0x4a4540 }), shop('N', 10.6, 16, { room: OFFICE, n: 3 }),
);
const linen = house(
  { name: 'papanastasiou-stavrou linen', seed: 22643, levels: 7, gf: 5.2, fh: 3, back: 1, first: 1, paint: 0xd5d1c8, worn: 0.25, slab: [0.3, 0xdad7cf], flats: { rail: 'bars', iron: 0x35322f, cloth: 0xc4beb0 }, ring: [[23.2, 18.7, 1], [22.8, 17.7, 2], [31.7, 12.4, 2], [39, 24.5, 0], [28.4, 30.2, 1], [22.3, 19.7, 2]], fronts: { S: 4 }, skin: { S: (l) => [[0.5, 'blind'], [l - 1.6, 'flats', { deep: 1.4 }], [l, 'blind']] }, base: 0x9b958a },
  {
    boxes: [['S', 0, 10.2, 2.9, 3.15, 0, 1.1, 0xdcdad3], ['S', 10.4, 12.1, -0.6, 5.1, 0, 0.12, 0xa58f74], ['S', 4.9, 9.9, 0, 0.75, 0.1, 0.9, 0x4a4540]],
    boards: [['S', 0.2, 4.4, 3.3, 5, 0.2, 'escape', 0.4], ['S', 4.7, 10, 3.2, 5.1, 0.24, 'linen', 0.3], ['S', 0.3, 4.4, 2.5, 2.9, 0.3, 'brands', 0.3], ['S', 0.5, 2.6, 0.2, 2.4, 0.19, 'glass', 0.35], ['S', 4.9, 9.9, 0.76, 2.85, 0.5, 'wares', 0.3], ['S', 10.5, 12, 3.2, 5, 0.14, 'stone', 0]],
    pictures: {
      escape: [440, 178, (g, w, h) => { ground(g, w, h, '#5f6e6c'), (g.fillStyle = '#4a5654'), g.fillRect(0, 118, w, 6), g.fillRect(0, 132, w, 40), (g.fillStyle = '#c9d2d0'), g.fillRect(64, 8, 116, 122), (g.fillStyle = '#2b3336'), g.beginPath(), g.moveTo(78, 78), g.lineTo(120, 28), g.lineTo(166, 78), g.fill(), disc(g, 122, 34, 13, '#e2703a'), says(g, 'ESCAPE', 122, 94, 92, 'plain', 20, '#3a7a5a'), says(g, 'OUTDOORS', 122, 114, 98, 'plain', 18, '#3a7a5a'), says(g, 'ΑΛΙΕΙΑΣ  CAMPING', w * 0.62, 152, 270, 'plain', 26, '#dfe5e3'); }],
      linen: [540, 194, (g, w, h) => { ground(g, w, h, '#eae5da'), says(g, 'Ο ΔΗΜΗΤΡΑΚΗΣ', w * 0.4, 34, 380, 'plain', 44, '#cc4a36'), says(g, 'ΧΟΝΔΡΙΚΗ', w * 0.6, 74, 210, 'plain', 34, '#cc4a36'); [[14, 84, '#c9b07a'], [104, 104, '#8a6a4a'], [194, 104, '#d99a5a'], [284, 104, '#b9c48a'], [374, 100, '#8fb0c4']].forEach(([x, y, c]) => { (g.fillStyle = c), g.fillRect(x, y, 80, 70), (g.fillStyle = 'rgba(255,255,255,.35)'), g.fillRect(x + 12, y + 16, 40, 24); }); }],
      brands: [420, 42, (g, w, h) => { ground(g, w, h, '#d6d8d8'), lines(g, 16, 14, 60, 1, 1, '#3a3d40', 13); (g.fillStyle = '#3a3d40'), g.fillRect(110, 14, 34, 13), g.fillRect(170, 14, 70, 13), (g.fillStyle = '#c23a30'), g.fillRect(262, 12, 62, 17), g.fillRect(346, 12, 54, 17); }],
      glass: [210, 220, (g, w, h) => { ground(g, w, h, '#a9c6bd'), (g.fillStyle = '#23356e'), g.fillRect(0, 0, w, 30), says(g, 'ΨΑΡΕΜΑ - CAMPING', w / 2, 16, 190, 'plain', 20, '#e8d24a'), (g.fillStyle = '#2b3336'), g.beginPath(), g.moveTo(48, 120), g.lineTo(100, 62), g.lineTo(160, 120), g.fill(), disc(g, 104, 68, 15, '#e2703a'), says(g, 'ESCAPE', 104, 144, 100, 'plain', 22, '#3a7a5a'), says(g, 'OUTDOORS', 104, 168, 120, 'plain', 20, '#3a7a5a'); }],
      wares: [440, 184, (g, w, h) => { ground(g, w, h, '#1f2122'); for (let y = 0; y < 3; y++) for (let x = 0; x < 11; x++) (g.fillStyle = ['#3f7ab8', '#c9793a', '#d9cfa4', '#7a2f3a', '#e6e2d8', '#5a7a5a'][(x * 5 + y * 2) % 6]), g.fillRect(6 + x * 39, 106 + y * 25, 35, 20); (g.fillStyle = '#6e1f30'), g.fillRect(60, 24, 62, 72), (g.fillStyle = '#d8372c'), g.fillRect(10, 40, 36, 56), (g.fillStyle = '#dba9b4'), g.fillRect(150, 4, 100, 52), (g.fillStyle = '#ece8ee'), g.fillRect(270, 26, 76, 40), (g.fillStyle = '#c9d86a'), g.fillRect(364, 14, 36, 66); }],
      stone: [150, 180, (g, w, h) => { ground(g, w, h, '#b09a7c'), (g.strokeStyle = '#d6c8ae'), (g.lineWidth = 3); const q = dice(3); for (let k = 0; k < 16; k++) g.beginPath(), g.ellipse(w * q(), h * q(), 24, 16, q() * 3, 0, 7), g.stroke(); }],
    },
  },
  shop('S', 0.5, 2.6, { top: 2.45, n: 1, col: 0xc9cccd }), shop('S', 2.8, 4.3, { top: 2.45, n: 1, col: 0xc9cccd }), shop('S', 4.9, 9.9, { top: 2.8, n: 3 }), door('S', 10.6, 11.8, 2.6, { wood: 0x2c2d2f, leaves: 1, glass: 0.05, light: 0, jamb: null }),
);

// ---- the lot of the old factory. On the map it is one house as large as the lot: here it is no higher than its hoarding of corrugated iron, whose top nobody sees from the road, and the factory stands in it
const Y0 = [[-71.3, 32.6, 1], [-7, 13, 1], [4.3, 32.4, 1], [15, 49.2, 1], [-61.5, 64.3, 1], [-75.7, 65.2, 0], [-78.4, 59.6, 0], [-74.2, 57.9, 0], [-80.3, 43.6, 1], [-68.6, 41, 2]];
const tag = (g, x, y, s, col, wide, seed) => { const q = dice(seed); for (let k = 0; k < 5; k++) path(g, col, wide, [x + k * s, y + s * q()], [x + (k + 0.2 + q()) * s, y - s * q(), x + (k + 0.9) * s, y + s * (0.4 + q())], [x + (k + 0.3) * s, y + s * (1 + q()), x + (k + 0.6 + 0.5 * q()) * s, y + s * q()]); };
const iron = (seed, ...tags) => [560, 128, (g, w, h) => { ground(g, w, h, '#8f979a'), (g.fillStyle = 'rgba(40,48,52,.5)'); for (let y = 3; y < h; y += 7) g.fillRect(0, y, w, 3); (g.fillStyle = 'rgba(120,90,60,.25)'), g.fillRect(w * 0.3, 0, 60, h), (g.fillStyle = '#5a6063'), g.fillRect(w * 0.5, 0, 3, h), g.fillRect(0, 0, 3, h), tags.forEach(([x, y, s, col, wide], k) => tag(g, x, y, s, col, wide, seed + k * 13)); }];
const mill = (seed, brick) => [600, 230, (g, w, h) => {
  const q = dice(seed); ground(g, w, h, brick ? '#54443b' : '#857b6b'), (g.fillStyle = '#80776a'), g.fillRect(0, h * 0.3, w, h * 0.32), (g.fillStyle = '#b4b4ae'), g.fillRect(0, h * 0.6, w, h * 0.4), (g.fillStyle = '#6a6052'), g.fillRect(0, 0, w, 7);
  for (let k = 0; k < 22; k++) (g.fillStyle = ['rgba(60,52,44,.22)', 'rgba(210,205,192,.25)', 'rgba(70,60,52,.25)'][k % 3]), g.beginPath(), g.ellipse(w * q(), h * q(), 16 + 40 * q(), 8 + 22 * q(), 0, 0, 7), g.fill();
  (g.fillStyle = '#1d1e1f'); for (const x of [60, 250, 440]) g.fillRect(x, h * 0.42, 66, 15), g.fillRect(x + 6, h * 0.76, 62, 17); if (!brick) g.fillRect(150, h * 0.1, 78, 56), (g.fillStyle = '#7d8488'), g.fillRect(330, h * 0.06, 150, 84), (g.fillStyle = '#1d1e1f'), g.fillRect(376, h * 0.12, 60, 15);
  if (brick) (g.fillStyle = '#1d1e1f'), [90, 280, 470].forEach((x) => g.fillRect(x, h * 0.1, 50, 14));
}];
const fence = (f, len, first) => { const m = Math.ceil(len / 11.4), b = len / m; return Array.from({ length: m }, (_, k) => [f, b * k + 0.02, b * (k + 1) - 0.02, 0, 2.75, 0.06, ['ironA', 'ironB', 'ironC'][(k + first) % 3], 0]); };
const lot = house(
  { name: 'papanastasiou-stavrou lot', seed: 32301, levels: 1, gf: 2.8, fh: 3, back: 0, first: 9, paint: 0x868d90, ring: Y0, fronts: { N: 0, E: 1, F: 2, S: 3, W: 8 }, more: { G: { wall: 1, from: [5.5, -2.5], to: [5.5, -18] } } },
  {
    boxes: [['F', -0.1, 19.86, 0, 7.4, -18, -2.5, 0x5c4c42], ['E', -0.4, 5.5, 0, 7.1, -18, -2.5, 0x54443b], ['F', 14, 18.5, 7.4, 7.75, -12, -4, 0x786e60], ...[['N', 67.2], ['E', 22.5], ['F', 19.9]].flatMap(([f, l]) => [[f, 0, l, 2.75, 2.84, 0, 0.09, 0x5a6063]])],
    boards: [...fence('N', 67.2, 0), ...fence('E', 22.5, 1), ...fence('F', 19.9, 2), ['F', 0, 9.9, 0, 7.4, -2.45, 'millA', 0], ['F', 9.95, 19.8, 0, 7.4, -2.45, 'millA', 0], ['E', 0, 5.5, 0, 7.1, -2.45, 'millB', 0], ['G', 0, 15.5, 0, 7.1, 0.05, 'millB', 0]],
    pictures: { ironA: iron(5, [40, 34, 50, '#25282a', 9], [330, 60, 34, '#6a3a7a', 5], [180, 90, 20, '#2f3438', 4], [420, 30, 26, '#7a3040', 4], [30, 100, 18, '#4a3a6a', 4], [250, 24, 22, '#25282a', 4]), ironB: iron(19, [30, 50, 30, '#2c2a55', 5], [230, 30, 56, '#1f2224', 10], [120, 90, 22, '#5a5f8a', 4]), ironC: iron(43, [60, 66, 24, '#7a3040', 4], [260, 44, 40, '#dfe2e2', 7], [262, 46, 40, '#2a2c2e', 2]), millA: mill(8, false), millB: mill(15, true) },
  },
);

// ---- the greengrocer at the next corner
const B0 = [[-0.8, -78.8, 2], [0.3, -78.2, 0], [13.6, -69.4, 1], [-10.1, -33.2, 1], [-20.5, -51.1, 2], [-10.8, -56.6, 2], [-5.4, -65, 2], [-3.3, -63.7, 2], [0, -68.7, 2], [-5.2, -72.1, 2]];
const grocer = house(
  { name: 'papanastasiou-stavrou grocer', seed: 12142, levels: 7, gf: 4.3, fh: 3, back: 1, first: 9, paint: 0xcdbd9c, worn: 0.2, ring: B0, fronts: { E: 2, W: 3 }, base: 0xc2bfb6 },
  decks(B0, [['W', 3], ['E', 2]], { y0: 4.4, fh: 3, n: 5, deep: 1.4, slab: 0xb9ad94, thick: 0.35, iron: 0xb9b5a8, shut: 0xd6d0c0, cloth: [0xc4b18c, 0xb7a27c], odds: 0.5, seed: 13 }),
  shop('E', 1.4, 5.4, { top: 3, room: MARKET, n: 2 }), shop('E', 6, 10, { top: 3, room: MARKET, n: 2 }), shop('E', 13, 18, { n: 3 }), shop('E', 23, 28, { n: 3 }), shop('E', 33, 38, { room: OFFICE, n: 3 }), door('E', 19.6, 21.4, 2.9), awn('E', 0.8, 10.6, 3.9, 1.7, 0.8, 0xa3937c),
  shop('W', 15.6, 19, { room: OFFICE, n: 2, col: 0xb9c4bc }), shop('W', 9.6, 14, { room: CLOTHES, n: 2 }), shop('W', 1, 7, { n: 3 }), door('W', 7.7, 9.1, 2.9),
  {
    boxes: [['E', 1.2, 10.2, 0, 0.7, 0.2, 1.3, 0xb9b6ac], ['W', 19.3, 20.7, -0.6, 4.1, 0, 0.12, 0xc9c6bd]],
    boards: [['E', 1.2, 5.7, 0.72, 1.7, 0.75, 'crates', 0.3], ['E', 5.75, 10.2, 0.72, 1.7, 0.75, 'crates', 0.3], ['W', 9.5, 14.1, 3.15, 4.05, 0.2, 'blue', 0.3]],
    pictures: { crates: [420, 92, (g, w, h) => { ground(g, w, h, '#4a3c2c'); const q = dice(6); for (let y = 0; y < 2; y++) for (let x = 0; x < 9; x++) { const c = ['#d9862c', '#5f9a3a', '#c23a2c', '#e0c04a', '#7a3a5a', '#a8c46a'][Math.floor(q() * 6)]; (g.fillStyle = '#b59a6a'), g.fillRect(x * 46 + 3, y * 46 + 4, 41, 38); for (let k = 0; k < 8; k++) disc(g, x * 46 + 10 + (k % 4) * 9, y * 46 + 14 + Math.floor(k / 4) * 14, 6, c); } }], blue: [430, 86, (g, w, h) => { ground(g, w, h, '#2f7fb0'), lines(g, 24, 18, 200, 3, 20, '#dfeaf0', 9), (g.fillStyle = '#c98a6a'), g.fillRect(270, 16, 34, 50), (g.fillStyle = '#23262a'), g.fillRect(350, 4, 40, 80); }] },
  },
);

export const PORTRAITS = { '29_38': { 5836: lidl, 5837: next, 32301: lot }, '30_38': { 16841: chemist, 16840: white, 22644: school, 22643: linen, 12142: grocer } };
