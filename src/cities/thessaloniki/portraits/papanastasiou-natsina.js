// Παπαναστασίου and Νάτσινα, measured on panoramas of Thursday 22 October 2026 (mapillary 1779926773270941, 1635265927998639, 1864811818027949, 27962941353379023, 28658818713800633, 1659433795806636).
import { BIG, CAFE, CLOTHES, arcade, OFFICE, PHARMACY, SMALL, entrance, ground, says } from './draw.js';

const AT = [2361, 3115];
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
const r = dice(41);

// ---- the yellow flats
const Y0 = [[-18.2, -0.4, 0], [-21.4, -11.3, 2], [-19.4, -11.9, 2], [-20.3, -14.9, 0], [-10, -17.8, 1], [-6, -4.6, 1]], YELLOW = 0xd8c48a, EDGE = 0xddc66e, NIGHT = 0x2c2c2f;
const yellow = house(
  { name: 'papanastasiou-natsina yellow', seed: 597, levels: 4, gf: 3.9, fh: 3.2, back: 0, first: 9, paint: YELLOW, worn: 0.15, ring: Y0, fronts: { E: 4, S: 5 }, base: { E: 0x6a5a4c, S: 0x4c4742 } },
  decks(Y0, [['S', 5], ['E', 4]], { y0: 4, fh: 3.2, n: 3, deep: 1.4, slab: 0xd9c98f, thick: 0.35, iron: 0xb3ac94, shut: 0x5a3f2a, cloth: 0xc8b590, odds: 0.6, seed: 3, every: 3.6 }),
  {
    sweeps: [{ path: [['S', 0], ['S'], ['E']], col: 0xd9c98f, profile: [[0, 13.2], [1.45, 13.2], [1.45, 13.65], [0, 13.67]] }],
    rails: [['S', 0, 14.2, 13.65, 0.85, 1.38, 'bars', 0xc2bca6], ['E', -1.3, 13.8, 13.65, 0.85, 1.38, 'bars', 0xc2bca6]],
    boxes: [['E', -1.42, -1.24, 4, 13.3, 1.24, 1.42, EDGE], ['E', 13.6, 13.86, 3.6, 13.3, 1.2, 1.42, EDGE], ['S', 0, 0.2, 4, 13.3, 1.22, 1.42, EDGE], ['E', 8.5, 8.8, -0.6, 3.4, 0, 0.25, 0xc4517f], ['E', 11.2, 11.5, -0.6, 3.4, 0, 0.25, 0xc4517f], ['E', 8.5, 11.5, 3, 3.4, 0, 0.25, 0x3a3436]],
    boards: [['E', 3.6, 4.4, 0.2, 2.9, 0.16, 'niche', 0.4], ['S', 5.4, 8.6, 1, 2.8, 0.1, 'spray', 0]],
    pictures: { niche: [90, 260, (g, w, h) => { ground(g, w, h, '#2a2420'), (g.fillStyle = '#c9a25a'), g.beginPath(), g.arc(w / 2, 60, 28, Math.PI, 0), g.lineTo(w / 2 + 28, 200), g.lineTo(w / 2 - 28, 200), g.fill(); }], spray: [300, 170, (g, w, h) => { ground(g, w, h, '#77716a'), path(g, '#1f1f22', 8, [30, 120], [60, 20, 90, 100], [130, 150, 150, 50], [190, 20, 180, 120], [230, 130, 262, 40]), path(g, '#d9d6d0', 4, [34, 130], [70, 40, 100, 110], [140, 150, 160, 70]); }] },
  },
  shop('E', 0.6, 3.4, { top: 2.9, room: CAFE, n: 2 }), shop('E', 4.6, 8, { top: 2.9, room: CAFE, n: 2 }), shop('E', 8.9, 11.1, { top: 2.9, n: 1 }), door('E', 11.9, 13.5, 2.9, { wood: 0x6a5236, glass: 0.3 }), awn('E', 0, 8.3, 3.7, 1.9, 0.8, NIGHT), awn('S', 3, 12.9, 3.7, 2.1, 0.9, 0x8b8880), shop('S', 9.2, 12.4, { top: 2.9, room: CAFE, n: 2 }), shop('S', 1, 4.6, { top: 2.9, n: 2 }),
);
const belle = house(
  { name: 'papanastasiou-natsina belle', seed: 4137, levels: 4, gf: 3.8, fh: 3, back: 0, first: 1, paint: 0xb9b6b0, worn: 0.35, slab: [0.25, 0xc6c4be], flats: { rail: 'bars', iron: 0x45423f, cloth: 0xa89a90 }, ring: [[-20.3, -14.9, 2], [-27, -17.6, 2], [-28.1, -20.9, 0], [-12.5, -26, 1], [-10, -17.8, 0]], fronts: { E: 3 }, skin: { E: 'flats' }, base: 0x6b6865 },
  { boxes: [['E', 3.1, 3.5, -0.6, 3.6, 0, 0.25, 0xd4568f], ['E', 7.9, 8.4, -0.6, 3.6, 0, 0.25, 0xd4568f], ['E', 5.7, 6, -0.6, 2.8, 0, 0.2, 0xd4568f]], boards: [['E', 3.5, 7.9, 2.75, 3.55, 0.22, 'belle', 0.5]], pictures: { belle: [440, 80, (g, w, h) => { ground(g, w, h, '#ecc9d6'), says(g, 'Belle', w * 0.33, h * 0.5, 150, 'comic', 54, '#d02f5c'), says(g, 'Coiffure', w * 0.7, h * 0.56, 170, 'comic', 36, '#3a2a30'); }] } },
  shop('E', 3.6, 5.6, { top: 2.7, n: 1, col: 0xd4568f }), shop('E', 6.1, 7.8, { top: 2.7, n: 1, col: 0xd4568f }), door('E', 0.8, 2.4, 2.8, { wood: 0x3f3a36, glass: 0.1 }), awn('E', 3.2, 8.3, 3.75, 0.8, 0.25, 0xb9a9a4),
);

// ---- the chemist's in green under a cream awning. The walls of its balconies are rows of holes
const C0 = [[8.5, -24, 0], [20.7, -27.1, 2], [24.9, -11, 1], [12.8, -7.5, 1]], LEAF = 0x5a7058, MILK = 0xdadad4;
const holes = (f, from, len, n) => up(4, (k) => up(n, (q) => [[f, from + (len / n) * q, from + (len / n) * (q + 1), 4.45 + 3 * k, 5.2 + 3 * k, 1.42, 'holes', 0]]));
const chemist = house(
  { name: 'papanastasiou-natsina chemist', seed: 15592, levels: 5, gf: 4, fh: 3, back: 0, first: 9, paint: 0xc6c4bc, worn: 0.15, ring: C0, fronts: { S: 2, W: 3 }, base: LEAF },
  decks(C0, [['W', 3], ['S', 2]], { y0: 4.2, fh: 3, n: 4, deep: 1.4, slab: MILK, thick: 0.25, rail: null, lip: 1, shut: 0xc9c7be, cloth: [0xc9c4b4, 0x7f9a78], odds: 0.5, seed: 17 }),
  {
    sweeps: [{ path: [['W', 0], ['W'], ['S']], col: MILK, profile: [[0, 16], [1.4, 16], [1.4, 16.4], [0, 16.42]] }], rails: [['W', 0, 18.4, 5.26, 0.1, 1.36, 'bars', 0x4f8fc0], ['S', -1.4, 12.6, 5.26, 0.1, 1.36, 'bars', 0x4f8fc0]],
    boxes: [['W', 0, 6.4, -0.6, 3.9, 0, 0.12, 0x232426], ['W', 11.4, 12.2, -0.6, 3, 0, 0.25, LEAF], ['W', 16.2, 17.1, -0.6, 3, 0, 0.25, LEAF]],
    boards: [...holes('W', 0, 17, 5), ...holes('S', 0, 12.6, 4), ['W', 7, 16.7, 2.9, 3.75, 0, 'word', 0.3, 'cloth'], ['S', 1.2, 2.8, 0.6, 2.6, 0.06, 'poster', 0.2], ['S', 0.1, 1.2, 3.4, 4.5, 1.6, 'cross', 0.8], ['W', 15.8, 16.9, 3.7, 4.8, 1.6, 'cross', 0.8], ['W', 3, 3.8, 0.4, 2.7, 0.26, 'column', 0.3]],
    pictures: {
      holes: [240, 54, (g, w, h) => { ground(g, w, h, '#dadad4'), (g.fillStyle = '#6d7076'); for (let k = 0; k < 4; k++) g.fillRect(k * 60 + 9, 11, 42, 30); (g.fillStyle = '#55585d'); for (let k = 0; k < 4; k++) g.fillRect(k * 60 + 9, 11, 42, 7); }],
      word: [680, 60, (g, w, h) => { ground(g, w, h, '#d3cdb9'), says(g, 'φαρμακειο', w * 0.8, h * 0.54, 230, 'round', 50, '#1f7a3c'); }], cross: [100, 100, (g, w, h) => { ground(g, w, h, '#24402e'), cross(g, 50, 50, 46, '#33cc5c'); }],
      poster: [160, 200, (g, w, h) => { ground(g, w, h, '#d3bfae'), (g.fillStyle = '#a97a62'), g.beginPath(), g.ellipse(82, 84, 40, 54, 0, 0, 7), g.fill(), (g.fillStyle = '#e8e2dc'), g.fillRect(0, 150, w, 50); }], column: [80, 230, (g, w, h) => { ground(g, w, h, '#232426'), (g.fillStyle = '#c9ccd0'); for (let k = 0; k < 7; k++) g.fillRect(26, 14 + k * 30, 26, 5), g.fillRect(26, 14 + k * 30, 5, 18); }],
    },
  },
  awn('W', 6.7, 16.9, 3.85, 1.6, 1, 0xd3cdb9), shop('W', 7.2, 11.2, { room: PHARMACY, n: 2, col: LEAF }), shop('W', 12.4, 16, { room: PHARMACY, n: 2, col: LEAF }), shop('W', 0.3, 2.8, { room: CLOTHES, n: 1, o: 0.14 }), shop('W', 4, 6.2, { room: CLOTHES, n: 1, o: 0.14 }), shop('S', 6, 9, { n: 2, col: 0x8a8d8c }), door('S', 9.8, 11.6, 2.9, { wood: 0x6a6d6c, glass: 0.1 }),
);
const pets = house(
  { name: 'papanastasiou-natsina pets', seed: 15593, levels: 5, gf: 4, fh: 3, back: 1, first: 9, paint: 0xc9ccc4, worn: 0.25, ring: [[20.7, -27.1, 0], [8.5, -24, 1], [4.8, -38.5, 0], [17, -41.6, 0]], fronts: { W: 1 }, base: 0x3c3a39 },
  decks([[20.7, -27.1, 0], [8.5, -24, 1], [4.8, -38.5, 0], [17, -41.6, 0]], [['W', 1]], { y0: 4.2, fh: 3, n: 3, deep: 1.4, slab: 0xb9ccc6, thick: 0.35, iron: 0xe4e4de, shut: 0x4fa08c, cloth: [0xc47a52, 0xc9c4b4], odds: 0.7, seed: 23 }),
  { sweeps: [{ path: [['W', 0], ['W']], col: 0xb9ccc6, profile: [[0, 12.8], [1.4, 12.8], [1.4, 13.2], [0, 13.22]] }], rails: [['W', 0, 14.9, 13.2, 0.95, 1.35, 'bars', 0xe4e4de]], boxes: [['W', 14, 14.9, 4, 13, 0, 0.1, 0x9fd4c8], ['W', 5.1, 5.35, -0.4, 3, 0, 0.3, 0xb8452f], ['W', 5.6, 8.9, 0, 0.35, 0.1, 0.5, 0xc23a2c]],
    boards: [['W', 0.3, 5, 3, 3.85, 0, 'purina', 0.3, 'cloth'], ['W', 5.4, 9, 3, 3.85, 0, 'josera', 0.4, 'cloth'], ['W', 9.3, 13.2, 3, 3.85, 0, 'copies', 0.2, 'cloth'], ['W', 0.4, 2.8, 0.3, 2.6, 0.19, 'aqua', 0.3], ['W', 5.4, 5.95, 0.4, 2.6, 0.2, 'dogs', 0.3]],
    pictures: {
      purina: [460, 104, (g, w, h) => { ground(g, w, h, '#232226'), (g.fillStyle = '#8f2a2c'), g.fillRect(0, h * 0.8, w, h * 0.2); for (const x of [118, 342]) says(g, 'PURINA', x + 6, 28, 88, 'plain', 20, '#e6e4e0'), (g.fillStyle = '#c23a2c'), g.fillRect(x - 54, 20, 14, 14), says(g, 'PRO PLAN', x, 58, 170, 'didot', 36, '#e6e4e0'), path(g, '#e6e4e0', 2, [x - 70, 16], [x, 4], [x + 70, 16]); }],
      josera: [360, 104, (g, w, h) => { ground(g, w, h, '#e2b53a'), says(g, 'Josera', w / 2, h * 0.4, 230, 'brush', 66, '#c9442a'), lines(g, 100, 76, 160, 1, 1, '#c9442a', 7); }],
      copies: [400, 104, (g, w, h) => { ground(g, w, h, '#c4bca9'), says(g, 'ΦΩΤΟΤΥΠΙΚΟ ΚΕΝΤΡΟ', w / 2, 26, 340, 'plain', 32, '#6f6a5e'), says(g, 'ΧΑΡΙΛΑΟΥ', w / 2, 58, 190, 'plain', 32, '#6f6a5e'), path(g, '#26262a', 6, [120, 98], [140, 78, 156, 96], [180, 80, 196, 98], [230, 74, 250, 96], [270, 82, 296, 92]); }],
      aqua: [230, 220, (g, w, h) => { ground(g, w, h, '#1d2c44'), (g.fillStyle = '#5f8fb0'), g.fillRect(0, 0, w, 70), disc(g, 130, 90, 46, '#c9d2da'), disc(g, 70, 150, 30, '#8a93a4'), lines(g, 20, 186, 150, 1, 1, '#dfe6ec', 14); }], dogs: [54, 214, (g, w, h) => { ground(g, w, h, '#d98a7a'), disc(g, 28, 50, 20, '#e6d6b8'), disc(g, 28, 130, 22, '#c9853a'), (g.fillStyle = '#b8452f'), g.fillRect(0, 176, w, 38); }],
    } },
  awn('W', 0.2, 5.1, 3.95, 1.5, 1, 0x232226), awn('W', 5.35, 9.05, 3.95, 1.5, 1, 0xe2b53a), awn('W', 9.25, 13.25, 3.95, 1.4, 1, 0xc4bca9), shop('W', 0.4, 4.9, { top: 2.9, n: 3 }), shop('W', 6, 8.8, { top: 2.9, n: 2 }), shop('W', 9.5, 12, { top: 2.9, room: OFFICE, n: 2 }), door('W', 13.3, 14.7, 2.9, { wood: 0x2c2d2f, glass: 0.05 }),
);

// ---- Αργυριάδης, across the little street
const A0 = [[41.9, -5.2, 1], [45.7, 7.6, 2], [19, 15.5, 1], [15.4, 3.1, 1]], CLAY = 0xb3a68c;
const argyriadis = house(
  { name: 'papanastasiou-natsina argyriadis', seed: 8458, levels: 5, gf: 4.4, fh: 3, back: 0, first: 9, paint: 0xc4b597, worn: 0.25, ring: A0, fronts: { S: 1, W: 2, N: 3 }, base: 0xc9bfac },
  decks(A0, [['N', 3], ['W', 2], ['S', 1]], { y0: 4.6, fh: 3, n: 4, deep: 1.4, slab: CLAY, thick: 0.3, iron: 0xc9ccca, high: 1, lip: 0.45, shut: 0xc9bda4, cloth: [0xc9c4b4, 0xa89a80], odds: 0.4, seed: 29 }),
  {
    sweeps: [{ path: [['N', 0], ['N'], ['W'], ['S']], col: CLAY, profile: [[0, 16.3], [1.45, 16.3], [1.45, 17.1], [0, 17.12]] }],
    boxes: [['W', 0, 0.9, -0.6, 3.4, 0, 0.3, 0xd6cdbb], ['W', 4.4, 5.1, -0.6, 3.4, 0, 0.3, 0x4a4643], ['W', 11.7, 12.9, -0.6, 3.4, 0, 0.3, 0xcfc4ae]],
    boards: [['W', 0.5, 5.2, 2.85, 4, 0, 'name', 0.4, 'cloth'], ['W', 9.6, 10.8, 1.6, 2.4, 0.2, 'forty', 0.4]],
    pictures: { name: [500, 150, (g, w, h) => { ground(g, w, h, '#d6d3cb'), path(g, '#5a5753', 5, [60, 40], [80, 10, 96, 30], [110, 50, 130, 26], [150, 20, 166, 36], [190, 44, 214, 22]), says(g, 'ΑΡΓΥΡΙΑΔΗΣ', w * 0.52, h * 0.5, 420, 'tight', 70, '#2b2a2c'), says(g, 'ΓΥΝΑΙΚΕΙΑ ΕΝΔΥΜΑΤΑ', w * 0.52, h * 0.84, 360, 'tight', 32, '#b03a34'); }], forty: [120, 80, (g, w, h) => { ground(g, w, h, '#26272a'), says(g, '40', w / 2, h * 0.54, 90, 'thin', 70, '#d9d9d6'); }] },
  },
  awn('W', 0.3, 5.3, 4.15, 1.4, 1.4, 0xd6d3cb), awn('W', 5.4, 12.2, 4.15, 1.5, 1.3, 0x37373a), awn('S', 0.6, 5, 4.15, 1.2, 1.2, 0x6f6d69), awn('N', 20.5, 26.6, 4.2, 1.1, 0.5, 0xc9c4b4),
  shop('W', 1.1, 4.2, { room: CLOTHES, n: 2 }), shop('W', 5.3, 8.2, { room: CLOTHES, n: 2 }), shop('W', 8.7, 11.5, { room: CLOTHES, n: 1 }), shop('N', 21.4, 24, { room: CLOTHES, n: 1, col: 0xbfc2c0 }), shop('N', 24.4, 27, { room: CLOTHES, n: 1, col: 0xbfc2c0 }), shop('N', 17, 20.6, { n: 2, col: 0xbfc2c0 }), shop('N', 3, 9, { n: 3 }), door('N', 11, 12.8, 2.9), shop('S', 1.2, 4.6, { room: CLOTHES, n: 2 }),
);
const D0 = [[-7.2, 8.9, 1], [-2.9, 22.4, 1], [-15.8, 26.5, 2], [-20.2, 13.1, 1]];
const cafe = house(
  { name: 'papanastasiou-natsina cafe', seed: 8459, levels: 5, gf: 4, fh: 3, back: 0, first: 9, paint: 0xa49b8a, worn: 0.35, ring: D0, fronts: { E: 0, S: 1, N: 3 }, base: 0x4a4541 },
  decks(D0, [['E', 0], ['N', 3]], { y0: 4.1, fh: 3, n: 4, deep: 1.3, slab: 0xb3ab9b, thick: 0.3, iron: 0x8d8b85, shut: 0x7a6a56, cloth: [0x8f8a7e, 0xb7ae9c], odds: 0.5, seed: 37 }),
  { sweeps: [{ path: [['E', 0], ['E'], ['N']], col: 0xb3ab9b, profile: [[0, 15.8], [1.3, 15.8], [1.3, 16.2], [0, 16.22]] }], boxes: [['N', 0.4, 5, 2.75, 2.9, 0.1, 3.2, 0xc9c4b6], ['N', 0.4, 0.55, -0.2, 2.8, 3, 3.15, 0x8a8d8c], ['N', 4.85, 5, -0.2, 2.8, 3, 3.15, 0x8a8d8c], ['S', 1, 12, -0.6, 3.8, 0, 0.1, 0x8d8576]] },
  awn('E', 1, 10.2, 3.7, 1.9, 0.8, 0x4e3432), awn('E', 10.4, 14, 3.7, 1.9, 0.8, 0x8f897c), shop('E', 1, 4.8, { room: CAFE, n: 2 }), shop('E', 5.4, 9.4, { room: CAFE, n: 2 }), shop('E', 10.2, 13.6, { room: CAFE, n: 2 }), shop('N', 0.8, 4.6, { top: 2.6, room: CAFE, n: 2 }), shop('N', 6, 9, { n: 2 }), door('N', 10, 11.6, 2.9),
);

// ---- the church, back from the road behind marble stairs: cream and white, trimmed with red brick
const WAX = 0xefdfa8, BRICK = 0x94503a, SNOW = 0xe9e7e0;
/** A wall with a round top, in steps as a box is the only thing here that has depth, and the bricks along it. */
const round = (u0, u1, y0, spring, rise, o0, o1, col) => { const n = 14, w = (u1 - u0) / n; return up(n, (k) => { const t = ((k + 0.5) / n) * 2 - 1, y = spring + rise * Math.sqrt(1 - t * t); return [['F', u0 + w * k, u0 + w * (k + 1), y0, y, o0, o1, col], ['F', u0 + w * k, u0 + w * (k + 1), y, y + 0.24, o0 - 0.05, o1 + 0.14, BRICK]]; }); };
const arched = (g, x, w, top, h, col, hood) => { const q = w / 2; if (hood) (g.strokeStyle = '#a9583f'), (g.lineWidth = 9), (g.setLineDash([7, 3])), g.beginPath(), g.arc(x, top + q, q + 9, Math.PI, 0), g.stroke(), g.setLineDash([]); (g.fillStyle = col), g.beginPath(), g.arc(x, top + q, q, Math.PI, 0), g.lineTo(x + q, top + h), g.lineTo(x - q, top + h), g.fill(); };
const porch = arcade('F', 4.4, 8.7, 3.7, [[4.9, 8.2]], SNOW, 0.05, 2.3, 3.6);
const church = house(
  { name: 'papanastasiou-natsina church', seed: 10178, levels: 1, gf: 8.2, fh: 3, back: 0, first: 9, paint: WAX, worn: 0.05, ring: [[51, 13.1, 2], [53.6, 15.8, 2], [54.5, 18.1, 1], [55, 20.9, 1], [54.4, 23.8, 1], [52.9, 26.4, 2], [25.5, 28.8, 1], [24.8, 15.1, 2]], fronts: { S: 5, F: 6, N: 7 } },
  { boxes: porch.boxes },
  {
    boxes: [
      ...round(3.3, 10.1, 6.8, 8.2, 2.3, -1, 0.25, WAX), ['F', 3.2, 3.6, -0.4, 8.2, 0, 0.35, SNOW], ['F', 9.8, 10.2, -0.4, 8.2, 0, 0.35, SNOW], ['F', 13.2, 13.7, -0.4, 8.3, 0, 0.35, SNOW], ['F', 10.1, 13.7, 8.2, 8.45, -0.4, 0.4, BRICK], ['F', 0.2, 13.7, 6.3, 6.5, 0, 0.3, SNOW], ['F', 0, 3.3, 8.2, 8.4, -1.6, 0.4, BRICK],
      // the belfry
      ['F', 0.3, 0.9, 8.4, 11.1, -1.4, 0.2, WAX], ['F', 2.3, 2.9, 8.4, 11.1, -1.4, 0.2, WAX], ...round(0.3, 2.9, 10.7, 11.1, 1, -1.4, 0.2, WAX), ['F', 1.55, 1.65, 12.1, 13.1, -0.6, -0.5, 0x8a7a5a], ['F', 1.3, 1.9, 12.65, 12.75, -0.6, -0.5, 0x8a7a5a], ['F', 1.25, 1.95, 9.3, 10.1, -0.9, -0.3, 0x6a5a34], ['F', 0, 0.35, -0.4, 8.2, 0, 0.35, SNOW], ['F', 0.9, 2.3, 8.35, 8.5, -1.4, 0.2, SNOW],
      // the floor before the door and its stairs
      ['F', 4, 10.6, -0.5, 0.95, 0, 2.9, 0xd6d4ce], ...up(5, (k) => [['F', 4, 10.6, -0.5, 0.78 - 0.17 * k, 2.9 + 0.36 * k, 3.26 + 0.36 * k, k % 2 ? 0xcfcdc7 : 0xdedcd6]]), ['F', 10.6, 10.9, -0.5, 1.7, 0.3, 4.8, 0xd6d4ce], ['F', 6.35, 6.75, 5.9, 6.6, 2.32, 2.4, 0x9a7a3a], ['F', 6.5, 6.6, 5.7, 6.9, 2.32, 2.41, 0x9a7a3a],
      // the little house for the candles, and the wall with the red crosses
      ['F', 11, 13.6, -0.4, 2.3, 3.2, 5.4, 0xd9c8a0], ...up(6, (k) => [['F', 10.8 + 0.22 * k, 13.8 - 0.22 * k, 2.3 + 0.13 * k, 2.45 + 0.13 * k, 3, 5.6, 0xb0563a]]), ['F', -3, 3.8, -0.5, 1, 5.2, 5.5, 0xd9c8a0], ['F', 14, 18, -0.5, 1, 5.2, 5.5, 0xd9c8a0],
    ],
    rounds: [['F', 4.7, 2, 0.14, 0.9, 3.7, SNOW], ['F', 8.4, 2, 0.14, 0.9, 3.7, SNOW]],
    boards: [['F', 5.1, 8, 0.95, 5.3, 0.06, 'door', 0.2], ['F', 4.9, 8.5, 6.6, 9.4, 0.29, 'three', 0.1], ['F', 3.7, 4.8, 6.55, 8, 0.29, 'one', 0], ['F', 8.6, 9.7, 6.55, 8, 0.29, 'one', 0], ['F', 10.8, 12.9, 3.2, 6.2, 0.06, 'lattice', 0.05], ['F', 0.9, 2.5, 4, 6, 0.06, 'one', 0], ['F', 11.8, 12.8, 0, 2, 5.43, 'gate', 0.1], ['F', -2.6, -1.8, 0.1, 0.95, 5.53, 'red', 0], ['F', 0.2, 1, 0.1, 0.95, 5.53, 'red', 0], ['F', 2.6, 3.4, 0.1, 0.95, 5.53, 'red', 0], ['F', 15.6, 16.4, 0.1, 0.95, 5.53, 'red', 0], ...[4, 10, 16, 22].flatMap((u) => [['S', u, u + 1.3, 4, 6.4, 0.06, 'one', 0], ['N', u, u + 1.3, 4, 6.4, 0.06, 'one', 0]])],
    rails: [['F', -3, 3.6, 0.4, 1.9, 4.8, 'plant', 0x6d835c], ['F', 2.4, 4.1, 2.2, 2.3, 3.4, 'plant', 0xff6a90]],
    pictures: {
      door: [260, 390, (g, w, h) => { ground(g, w, h, '#e9e2cc'), arched(g, w / 2, 176, 30, 360, '#8f5a28'), arched(g, w / 2, 150, 44, 346, '#a66c32'), (g.fillStyle = '#6a3f1a'), g.fillRect(w / 2 - 2, 60, 4, 330), (g.strokeStyle = '#7a4a20'), (g.lineWidth = 4); for (const x of [66, 136]) for (const y of [150, 230, 310]) g.strokeRect(x, y, 56, 64); (g.fillStyle = '#d9c04a'), g.fillRect(82, 196, 30, 22), (g.fillStyle = '#b0483a'), g.fillRect(10, 190, 26, 40), (g.fillStyle = '#6a7f9a'), g.fillRect(226, 190, 26, 40); }],
      three: [300, 232, (g, w, h) => { ground(g, w, h, '#efdfa8'), arched(g, 60, 52, 66, 150, '#4a3a30', true), arched(g, 150, 60, 26, 190, '#4a3a30', true), arched(g, 240, 52, 66, 150, '#4a3a30', true); }], one: [92, 122, (g, w, h) => { ground(g, w, h, '#efdfa8'), arched(g, w / 2, 44, 24, 90, '#4a3a30', true); }],
      lattice: [180, 256, (g, w, h) => { ground(g, w, h, '#efdfa8'), arched(g, w / 2, 104, 24, 224, '#3f3a36', true), (g.strokeStyle = '#d6d2c4'), (g.lineWidth = 3), g.beginPath(); for (let k = 0; k < 6; k++) g.moveTo(42 + k * 19, 40), g.lineTo(42 + k * 19, 246); for (let y = 56; y < 246; y += 20) g.moveTo(38, y), g.lineTo(142, y); g.stroke(); }],
      gate: [90, 180, (g, w, h) => { ground(g, w, h, '#d9c8a0'), arched(g, w / 2, 62, 10, 170, '#26221e'); }], red: [70, 74, (g, w, h) => { ground(g, w, h, '#d9c8a0'), (g.fillStyle = '#a8432f'), g.fillRect(29, 6, 12, 62), g.fillRect(12, 24, 46, 12); }],
    },
    glows: [['F', 6.6, 3, 3, 2, 2, 1.2]], street: [['cypress', 'F', 1.6, 3.6, 0.55], ['clear', 'F', 5.2, 11.8, 1.5, 'tree']],
  },
);

export const PORTRAITS = { '30_39': { 597: yellow, 4137: belle, 15592: chemist, 15593: pets, 8458: argyriadis, 8459: cafe, 10178: church } };
