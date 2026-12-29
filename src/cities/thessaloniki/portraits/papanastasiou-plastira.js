// Παπαναστασίου and Πλαστήρα, measured on panoramas of Thursday 22 October 2026 (mapillary 1106472199108514, 1830857477909044, 1972329840113042, 29068601059491274, 1853591202742781).
import { BIG, CAFE, CLOTHES, OFFICE, PHARMACY, SMALL, entrance, ground, says } from './draw.js';

const AT = [2449, 3411];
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
/** A balcony of its own with a wall for a railing. */
const tub = (f, a, z, y, deep, col, slab = col, high = 0.95) => [[f, a, z, y - 0.2, y, 0, deep, slab], [f, a, z, y, y + high, deep - 0.12, deep, col], [f, a, a + 0.12, y, y + high, 0, deep - 0.12, col], [f, z - 0.12, z, y, y + high, 0, deep - 0.12, col]];
/** Doors and windows of a storey, some with their shutters half down. */
const windows = (f, us, y, wide, high, shut, storey, r) => ({ panes: us.map((u) => [f, u - wide / 2, u + wide / 2, y, y + high, 0.05, BIG, 0, 2, storey]), boxes: us.flatMap((u) => { const q = r(); return [[f, u - wide / 2 - 0.08, u + wide / 2 + 0.08, y + high, y + high + 0.1, 0, 0.1, shut], ...(q < 0.6 ? [[f, u - wide / 2, u + wide / 2, y + high * (0.2 + q), y + high, 0.05, 0.09, shut]] : [])]; }) });
const r = dice(123);

// ---- a row of three: allwyn, the flower shop, Brands for All
const lucky = house(
  { name: 'papanastasiou-plastira lucky', seed: 714, levels: 4, gf: 4.1, fh: 3.1, back: 0, first: 9, paint: 0xc6c0b4, worn: 0.35, ring: [[6.6, -21.9, 1], [3.8, -31.6, 1], [29.7, -39.9, 2], [31.6, -33.2, 2], [18.2, -29.3, 2], [19.3, -25.5, 0]], fronts: { W: 0 }, base: 0x8b8984 },
  decks([[6.6, -21.9, 1], [3.8, -31.6, 1], [29.7, -39.9, 2], [31.6, -33.2, 2], [18.2, -29.3, 2], [19.3, -25.5, 0]], [['W', 0]], { y0: 4.4, fh: 3.1, n: 3, deep: 1.35, slab: 0xd4d2ca, thick: 0.45, iron: 0xb9b9b4, shut: 0xc9c2b2, cloth: [0xb9b3a4, 0xa98c5c], odds: 0.7, seed: 71 }),
  {
    boards: [['W', 0.2, 3.5, 2.75, 3.85, 0, 'radu', 0.2, 'cloth'], ['W', 3.7, 8.5, 2.85, 3.9, 0, 'allwyn', 0.6, 'cloth'], ['W', 0.6, 1.7, 0.4, 1.6, 0.2, 'white', 0.1]],
    boxes: [['W', 8.5, 10, 3, 3.3, 0, 0.7, 0xd4d2ca], ['W', 8.4, 8.7, -0.6, 3.3, 0, 0.2, 0xd4d2ca], ['W', 5.4, 6.2, 0.55, 0.62, 1.6, 2.4, 0x2a2a2c], ['W', 7, 7.8, 0.55, 0.62, 1.6, 2.4, 0x2a2a2c], ['W', 5.75, 5.85, -0.2, 0.55, 1.95, 2.05, 0x2a2a2c], ['W', 7.35, 7.45, -0.2, 0.55, 1.95, 2.05, 0x2a2a2c], ['W', 6.4, 6.8, -0.2, 0.45, 1.7, 2.1, 0x2f57b0]],
    pictures: {
      radu: [330, 130, (g, w, h) => { ground(g, w, h, '#9d958a'), says(g, 'Radu', w * 0.45, h * 0.42, 220, 'soft', 70, '#d3cfc6'); }],
      allwyn: [480, 130, (g, w, h) => { ground(g, w, h, '#1f9ade'), (g.strokeStyle = '#f2f6f8'), (g.lineWidth = 9), g.beginPath(), g.arc(150, h * 0.48, 17, 0, 7), g.stroke(), says(g, 'allwyn', w * 0.57, h * 0.47, 190, 'round', 56, '#f2f6f8'); }], white: [110, 120, (g, w, h) => { ground(g, w, h, '#cfd2d0'), lines(g, 14, 20, 80, 4, 24, '#6d7072', 7); }],
    },
  },
  awn('W', 0.1, 3.6, 3.95, 1.4, 1.25, 0x9d958a), awn('W', 3.65, 8.6, 4, 1.7, 1.2, 0x1f9ade), shop('W', 0.4, 3.3, { room: OFFICE, n: 2, col: 0x5f5d5a }), shop('W', 3.9, 8.1, { room: SMALL, n: 3, col: 0x33373a }), door('W', 8.8, 9.9, 2.7, { wood: 0x2c2d2f, leaves: 1, glass: 0.05, light: 0, jamb: null }),
);
const F0 = [[10, -10.1, 1], [6.6, -21.9, 0], [19.3, -25.5, 2], [20.4, -21.6, 2], [22.9, -22.3, 2], [25.1, -14.5, 0]];
const flower = house(
  { name: 'papanastasiou-plastira flower', seed: 713, levels: 4, gf: 4.1, fh: 3.1, back: 0, first: 9, paint: 0xd0bf9c, worn: 0.35, ring: F0, fronts: { W: 0 }, base: 0x7d7a74 },
  decks(F0, [['W', 0]], { y0: 4.4, fh: 3.1, n: 3, deep: 1.35, slab: 0xd6d0c2, thick: 0.45, iron: 0x9d9a92, shut: 0xc6c0b2, cloth: [0xb8694a, 0xb9705a], odds: 0.95, seed: 73 }),
  {
    boxes: [['W', 11.2, 12.28, 4.1, 13.4, 0, 0.5, 0xd6d6d2], ['W', 0, 0.7, -0.6, 4, 0, 0.2, 0xc9c6be], ['W', 11.4, 12.28, -0.6, 4, 0, 0.2, 0xc9c6be]], rails: [['W', 1.4, 4, 0, 1.3, 0.9, 'plant', 0x9ab088], ['W', 7.6, 11.2, 0, 1.6, 0.9, 'plant', 0x7d936c], ['W', 1, 11, 0, 0.6, 1.3, 'plant', 0x8fa57c]],
    boards: [['W', 1.2, 11, 2.55, 3.85, 0, 'flower', 0.3, 'cloth'], ['W', 1.6, 6, 0.35, 0.95, 1.05, 'blooms', 0.3]],
    pictures: { flower: [660, 140, (g, w, h) => { ground(g, w, h, '#cbc6ba'), says(g, 'FLOWER', w * 0.44, h * 0.44, 260, 'didot', 56, '#a08a62', 400), says(g, 'FLOWER SHOP', w * 0.2, h * 0.88, 190, 'didot', 24, '#8a7650', 400); }], blooms: [380, 56, (g, w, h) => { ground(g, w, h, '#3c4a34'); const q = dice(9); for (let k = 0; k < 90; k++) disc(g, w * q(), h * q(), 5 + 4 * q(), ['#e0b040', '#c23a4a', '#e6e2da', '#d97a9a', '#e07a3a', '#5a7a44'][k % 6]); }] },
    street: [['planter', 'W', 1, 1.8], ['planter', 'W', 10.6, 1.8]],
  },
  awn('W', 1, 11.2, 4, 1.8, 1.5, 0xcbc6ba), shop('W', 1, 5.8, { top: 2.9, n: 2 }), shop('W', 6.2, 11, { top: 2.9, n: 2 }),
);
const B0 = [[35.5, 1.3, 1], [15, 7.2, 1], [10, -10.1, 0], [25.1, -14.5, 2], [26.5, -9.7, 2], [31.9, -11.2, 0]], POST = 0xd3d4d2;
const post = (f, u) => ({ boxes: [[f, u, u + 0.75, -0.6, 3.6, 0, 0.3, POST]], boards: [[f, u + 0.06, u + 0.69, 0.35, 3.5, 0.33, 'post', 0.1]] });
const brands = house(
  { name: 'papanastasiou-plastira brands', seed: 712, levels: 5, gf: 4.5, fh: 3.1, back: 0, first: 9, paint: 0xb4b2ac, worn: 0.3, ring: B0, fronts: { S: 0, W: 1 }, base: 0x9b9994 },
  decks(B0, [['W', 1], ['S', 0]], { y0: 4.8, fh: 3.1, n: 4, deep: 1.45, slab: 0xcac8c0, thick: 0.45, rail: 'bars', iron: 0xd3d5d4, shut: 0xc2c0b8, cloth: [0xbdb7a9, 0xa9a598], odds: 0.4, seed: 79 }),
  { sweeps: [{ path: [['W', 0], ['W'], ['S']], col: 0xb3a88e, profile: [[0, 17], [1.7, 17], [1.7, 17.35], [0, 17.37]] }], boxes: [['W', 0, 18, 3.7, 4.4, 0, 0.35, 0xc6c3ba]], boards: [['W', 7.5, 12.3, 3.75, 4.35, 0.38, 'brands', 0.4], ['W', 1, 2.6, 0.9, 2.4, 0.24, 'offer', 0.3], ['W', 4.8, 6.4, 0.9, 2.4, 0.24, 'offer', 0.3], ['W', 14, 15.4, 0.9, 2.4, 0.24, 'offer', 0.3]],
    pictures: {
      brands: [440, 58, (g, w, h) => { ground(g, w, h, '#c6c3ba'), says(g, 'BRANDS', w * 0.24, h * 0.54, 160, 'wide', 36, '#a8893f'), disc(g, w * 0.5, h / 2, 17, '#a8893f'), disc(g, w * 0.5, h / 2, 12, '#c6c3ba'), says(g, 'FOR ALL', w * 0.76, h * 0.54, 160, 'wide', 36, '#a8893f'); }],
      post: [66, 320, (g, w, h) => { ground(g, w, h, '#d3d4d2'), (g.fillStyle = '#b03a34'), g.fillRect(12, 180, 4, 70); [...'BRANDS'].forEach((c, k) => says(g, c, w / 2, 20 + k * 21, 30, 'plain', 20, '#33353a')), [...'FOR ALL'].forEach((c, k) => says(g, c, w / 2, 186 + k * 20, 30, 'plain', 20, '#33353a')), (g.strokeStyle = '#33353a'), (g.lineWidth = 3), g.beginPath(), g.arc(w / 2, 156, 11, 0, 7), g.stroke(); }],
      // a round red notice on the glass, without its price
      offer: [160, 150, (g, w, h) => { ground(g, w, h, '#2f3436'), says(g, 'New', w / 2, 24, 70, 'brush', 34, '#e9e9e6'), says(g, 'PREMIUM', w / 2, 52, 110, 'plain', 20, '#e9e9e6'), says(g, 'QUALITY', w / 2, 72, 90, 'plain', 16, '#e9e9e6'), (g.fillStyle = '#b8322f'), g.beginPath(), g.ellipse(w / 2, 114, 62, 30, 0, 0, 7), g.fill(), lines(g, 48, 108, 64, 1, 1, '#f0dcd8', 13); }],
    } },
  post('W', 7), post('W', 11.4), post('W', 17.1), shop('W', 0.3, 3.4, { top: 3.5, room: CLOTHES, n: 1 }), shop('W', 3.7, 6.8, { top: 3.5, room: CLOTHES, n: 1 }), shop('W', 8, 11.2, { top: 3.4, room: CLOTHES, n: 2 }), shop('W', 12.4, 16.8, { top: 3.5, room: CLOTHES, n: 2 }),
  shop('S', 0.8, 5.4, { top: 3.4, room: CLOTHES, n: 2 }), shop('S', 6.4, 10, { n: 2 }), door('S', 10.8, 12.4, 2.9), shop('S', 13.4, 17, { n: 2 }), { boards: [['S', 6.4, 10, 3.2, 3.8, 0.15, 'maroon', 0.2]], pictures: { maroon: [320, 54, (g, w, h) => { ground(g, w, h, '#6b2a2e'), lines(g, 40, 20, 230, 1, 1, '#d9c9c0', 14); }] } },
);

// ---- over the road: parapets of pale yellow with brown rails in their openings, black shop below, and an outlet
const O0 = [[-30.6, -10.9, 2], [-31.3, -13, 2], [-17.7, -17.4, 1], [-11.9, 0.3, 1], [-46, 11.4, 1], [-51.1, -4.2, 2]], STRAW = 0xc8bea2, COAL = 0x222325;
const slots = (f, spans, k) => spans.flatMap(([a, z]) => [[f, a, z, 5.55 + 3 * k, 5.95 + 3 * k, 1.42, 'slots', 0]]);
const outlet = house(
  { name: 'papanastasiou-plastira outlet', seed: 32485, levels: 5, gf: 5, fh: 3, back: 0, first: 9, paint: 0xcfc2a4, worn: 0.25, ring: O0, fronts: { E: 2, S: 3 }, base: { E: 0x4b4845, S: 0x77726a } },
  {
    boxes: [
      ...up(4, (k) => { const y = 5.1 + 3 * k; return [...tub('S', 19, 35.8, y, 1.4, STRAW), ...tub('S', 4, 11.5, y, 1.4, STRAW), ...tub('E', -1.4, 7.6, y, 1.4, STRAW), ...tub('E', 9.2, 17.6, y, 1.4, STRAW)]; }),
      ['E', 0, 4.2, -0.6, 4.9, 0, 0.12, COAL], ['S', 21, 35.8, -0.6, 4.9, 0, 0.12, COAL], ['E', 4.3, 10.6, -0.6, 4.9, 0, 0.1, 0xd0d0cc], ['E', 10.7, 18.6, 3.3, 4.9, 0, 0.3, 0x5a5650],
      ...up(4, (k) => [13, 14.6, 16.6].map((u) => ['S', u - 0.5, u + 0.5, 7.2 + 3 * k, 7.35 + 3 * k, 0, 0.3, 0xa9a08c])),
    ],
    boards: [...up(4, (k) => [...slots('S', [[19.6, 24.4], [25, 29.8], [30.4, 35.2]], k), ...slots('S', [[4.6, 10.8]], k), ...slots('E', [[-0.8, 3.2], [3.6, 7.2]], k), ...slots('E', [[9.8, 13.2], [13.6, 17.2]], k), ...[13, 14.6, 16.6].map((u) => ['S', u - 0.4, u + 0.4, 5.9 + 3 * k, 7.2 + 3 * k, 0.05, 'arch', 0])]), ['E', 5, 8, 2.75, 3.6, 0.14, 'outlet', 0.5], ['E', 1.2, 2.2, 3, 4.6, 0.16, 'mark', 0.4], ['S', 33.2, 34.2, 3, 4.6, 0.16, 'mark', 0.4], ['E', 8.4, 10.4, 3.7, 4.6, 0.14, 'let', 0]],
    rails: [['E', 0, 18.6, 17, 0.9, 0.2, 'bars', 0x4a4844], ['S', 0, 35.8, 17, 0.9, 0.2, 'bars', 0x4a4844]],
    cloths: [[1, 'S', 26, 34], [2, 'E', 0, 6], [1, 'E', 0, 7], [2, 'S', 5, 11], [3, 'S', 20, 27]].map(([k, f, a, z]) => [f, a, z, 7.85 + 3 * k, 1.3, 0.8, 0xa9a08a]),
    pictures: {
      slots: [220, 28, (g, w, h) => { ground(g, w, h, '#3a2a20'), (g.fillStyle = '#6b4630'), g.fillRect(0, 9, w, 5), g.fillRect(0, 20, w, 4); for (let k = 0; k <= 4; k++) g.fillRect((w * k) / 4 - 3, 0, 6, h); }], arch: [60, 96, (g, w, h) => { ground(g, w, h, '#cfc2a4'), (g.fillStyle = '#3b332b'), g.beginPath(), g.arc(w / 2, 30, 22, Math.PI, 0), g.lineTo(52, h - 6), g.lineTo(8, h - 6), g.fill(); }],
      outlet: [320, 90, (g, w, h) => { ground(g, w, h, '#7a2430'), says(g, 'OUTLET', w / 2, h * 0.42, 240, 'plain', 48, '#f0e6e2'), lines(g, 70, 70, 180, 1, 1, '#d9b9b4', 9); }], mark: [100, 160, (g, w, h) => { ground(g, w, h, '#222325'), (g.fillStyle = '#dcdcda'); for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) if ((x * 2 + y * 3) % 4) g.fillRect(14 + x * 26, 18 + y * 32, 18, 22); (g.fillStyle = '#c23a30'), g.fillRect(40, 82, 18, 22); }],
      let: [180, 80, (g, w, h) => { ground(g, w, h, '#dcdcd8'), (g.fillStyle = '#a8443a'), g.fillRect(0, 0, w, 20), lines(g, 16, 34, 140, 3, 15, '#6d6f72', 6); }],
    },
  },
  ...up(4, (k) => [windows('S', [20.6, 23.4, 26.8, 30, 33.4], 5.12 + 3 * k, 1.7, 2.2, 0x7a5a42, k + 1, r), windows('S', [5.6, 8, 10.2], 5.12 + 3 * k, 1.5, 2.2, 0x7a5a42, k + 1, r), windows('E', [1.4, 4.2, 6.6, 10.8, 13.6, 16.2], 5.12 + 3 * k, 1.6, 2.2, 0x7a5a42, k + 1, r)]),
  shop('E', 0.7, 3.8, { top: 3, room: CLOTHES, n: 2, o: 0.14, col: COAL }), shop('E', 5.1, 7.7, { top: 2.65, room: CLOTHES, n: 2, o: 0.12, col: 0xb9b9b4 }), shop('E', 8.5, 10.4, { top: 2.65, room: CLOTHES, n: 1, o: 0.12, col: 0xb9b9b4 }), awn('E', 10.8, 18.2, 3.4, 1.8, 0.6, 0x4c4946), shop('E', 11.2, 14.4, { room: CAFE, n: 2 }), shop('E', 15, 18, { room: CAFE, n: 2 }),
  shop('S', 30, 35, { top: 3, room: CLOTHES, n: 3, o: 0.14, col: COAL }), shop('S', 23, 28.6, { top: 3, room: CLOTHES, n: 3, o: 0.14, col: COAL }), shop('S', 13, 18, { n: 3 }), door('S', 9.6, 11.4, 2.9), shop('S', 2, 7.4, { room: OFFICE, n: 3 }),
);
const M0 = [[-23.5, -39.8, 1], [-17.7, -21.3, 2], [-33.3, -16.5, 2], [-39, -35, 2]];
const marble = house(
  { name: 'papanastasiou-plastira marble', seed: 8463, levels: 7, gf: 4.4, fh: 3, back: 0, first: 9, paint: 0xd3d1ca, worn: 0.25, ring: M0, fronts: { E: 0, S: 1 }, base: 0x54514d },
  {
    boxes: [...up(6, (k) => [['E', 3.4, 16, 4.3 + 3 * k, 4.6 + 3 * k, 0, 1.5, 0xdddbd4], ...[3.4, 7.8, 11.4, 15.75].map((u) => ['E', u, u + 0.25, 4.6 + 3 * k, 5.55 + 3 * k, 1.2, 1.5, 0xdddbd4]), ['E', 8.05, 11.4, 4.6 + 3 * k, 5.35 + 3 * k, 1.35, 1.48, 0xdddbd4], ['E', 3.4, 16, 5.5 + 3 * k, 5.62 + 3 * k, 1.2, 1.52, 0xe4e2dc]]), ['E', 3.2, 16.2, 22.4, 22.8, -0.3, 1.6, 0xdddbd4]],
    rails: up(6, (k) => [['E', 3.65, 7.8, 4.6 + 3 * k, 0.9, 1.4, 'ornate', 0xe9e7e1], ['E', 11.65, 15.75, 4.6 + 3 * k, 0.9, 1.4, 'ornate', 0xe9e7e1]]),
    cloths: up(6, (k) => (k % 2 ? [['E', 0.8, 2.8, 7 + 3 * k, 0.6, 0.6, 0x5a5f55]] : [['E', 16.8, 18.8, 7 + 3 * k, 0.6, 0.6, 0x5a5f55]])),
  },
  ...up(6, (k) => [windows('E', [5.2, 8.4, 11, 14.2], 4.65 + 3 * k, 1.7, 2.2, 0xc4c1b8, k + 1, r), windows('E', [1.8, 17.8], 5.4 + 3 * k, 1.3, 1.3, 0xc4c1b8, k + 1, r), windows('S', [3, 7.5, 12.5], 5.4 + 3 * k, 1.3, 1.3, 0xc4c1b8, k + 1, r)]),
  shop('E', 1, 5.4, { room: CAFE, n: 2 }), door('E', 6.2, 8, 2.9, { wood: 0x3f3a35, glass: 0.1 }), shop('E', 9, 13.4, { n: 2, col: 0xb9b5a8 }), shop('E', 14.2, 18.4, { room: OFFICE, n: 2, col: 0xb9b5a8 }), awn('E', 0.8, 8.4, 3.8, 1.6, 0.6, 0x4a4744), awn('E', 8.8, 18.6, 3.8, 1.4, 0.5, 0xb7b09c),
);

// ---- the green hall of the school behind its wall, hedge and trees
const hall = house(
  { name: 'papanastasiou-plastira hall', seed: 8031, levels: 2, gf: 4, fh: 3, back: 0, first: 9, paint: 0x68765e, worn: 0.2, ring: [[-45, 31.7, 1], [-10.2, 19.8, 1], [-6.6, 30.3, 2], [-41.4, 42.2, 0]], fronts: { N: 0, E: 1 }, base: 0x626f58 },
  {
    boxes: [['N', -0.9, 36.8, 6, 7.3, 0, 0.9, 0xc3c6bf], ['E', 0, 12, 6, 7.3, 0, 0.9, 0xc3c6bf], ['N', -0.9, 36.8, 5.9, 6, 0, 0.7, 0x5f6460], ['E', 0, 12, 5.9, 6, 0, 0.7, 0x5f6460], ...up(7, (k) => [['N', 2.4 + 5 * k, 2.7 + 5 * k, 0, 5.9, 0, 0.2, 0x56634f]])],
    panes: [['N', 3, 34, 4.7, 5.7, 0.06, BIG, OFFICE, 14, 1], ['E', 1.5, 9.8, 4.7, 5.7, 0.06, BIG, OFFICE, 4, 1]], hedges: [['N', 1, 36, 1.6, 1.7], ['E', 0, 11, 1.6, 1.7]],
    boards: [['E', 0.5, 5.2, 0, 1, 2.42, 'tags', 0]], pictures: { tags: [420, 90, (g, w, h) => { ground(g, w, h, '#8d8a82'), path(g, '#2a2a2c', 5, [20, 60], [50, 20, 70, 60], [90, 80, 120, 30], [150, 20, 160, 66]), path(g, '#5a4a7a', 5, [230, 30], [260, 80, 290, 36], [330, 20, 350, 60], [370, 76, 396, 30]); }] },
  },
  { boxes: [['N', 0, 36.8, -0.5, 1.05, 2.1, 2.4, 0x8d8a82], ['E', 0, 11.1, -0.5, 1.05, 2.1, 2.4, 0x8d8a82]] },
);

// ---- the cafe devido, in the street and in a glass room of its own on the pavement
const D0 = [[26.4, 37.4, 1], [22.4, 22.5, 1], [45.9, 16.2, 2], [48.6, 25.9, 2], [41.5, 27.7, 2], [42.9, 33, 0]], TAN = 0xb99a7c, SLATE = 0x4f5558;
const DEVIDO = [[[96, 74], [66, 56, 58, 88], [66, 116, 96, 84]], [[108, 18], [98, 60, 100, 106]], [[128, 90], [168, 80, 156, 64], [132, 58, 130, 88], [134, 116, 176, 98]], [[190, 64], [200, 88, 206, 106], [222, 84, 228, 62]], [[250, 64], [242, 88, 248, 104], [256, 110, 264, 98]], [[256, 42], [257, 40, 258, 40]], [[316, 74], [286, 56, 278, 88], [286, 116, 316, 84]], [[328, 18], [318, 60, 320, 106]], [[372, 64], [344, 60, 346, 86], [354, 114, 372, 100], [388, 76, 372, 64]]];
const hand = (wide, high, back, halo) => [wide, high, (g, w, h) => { ground(g, w, h, back), g.save(), g.scale(w / 440, w / 440), (g.lineCap = 'round'), (g.lineJoin = 'round'); for (const [col, thick] of [[halo, 24], ['#d8322f', 13]]) for (const line of DEVIDO) path(g, col, thick, ...line); g.restore(); }];
const devido = house(
  { name: 'papanastasiou-plastira devido', seed: 10165, levels: 4, gf: 4.3, fh: 3.1, back: 0, first: 9, paint: 0xc9b49a, worn: 0.2, ring: D0, fronts: { W: 0, N: 1 }, base: 0x6a6660 },
  decks(D0, [['N', 1], ['W', 0]], { y0: 4.6, fh: 3.1, n: 3, deep: 1.4, slab: 0xd3cec2, thick: 0.4, iron: 0xb4b2ab, shut: 0xe0ded6, cloth: [0x7f9a78, 0xc4b498], odds: 0.45, seed: 83 }),
  {
    sweeps: [{ path: [['N', 0], ['N'], ['W']], col: 0xd3cec2, profile: [[0, 13.5], [1.45, 13.5], [1.45, 13.9], [0, 13.92]] }], rails: [['N', 0, 25.8, 13.9, 0.95, 1.38, 'bars', 0xdcdcd8], ['W', -1.4, 15.4, 13.9, 0.95, 1.38, 'bars', 0xdcdcd8], ['W', 0.8, 13.4, 0.35, 0.45, 3.35, 'plant', 0xffa070]],
    boxes: [
      ...[0.4, 4.7, 9, 13.4].map((u) => ['W', u, u + 0.2, -0.4, 3.1, 3, 3.2, SLATE]), ['W', 0.4, 13.6, 3, 3.2, 0, 3.2, SLATE], ['W', 0.4, 13.6, 1.75, 1.87, 3, 3.18, SLATE], ['W', 0.4, 13.6, -0.4, 0.4, 3, 3.18, SLATE], ['W', 0.4, 0.5, 0.4, 3, 0, 3, 0x59656a], ['W', 13.5, 13.6, 0.4, 3, 0, 3, 0x59656a], ['W', 13.7, 15.4, 2.8, 4.1, 0, 0.3, 0xcfd0cc],
      ...up(4, (k) => [['N', 13.6 + 2.9 * k, 14.4 + 2.9 * k, 0.66, 0.72, 2.1, 2.9, 0x8a5a34], ['N', 13.95 + 2.9 * k, 14.05 + 2.9 * k, -0.2, 0.66, 2.45, 2.55, 0x33363a], ['N', 12.8 + 2.9 * k, 13.2 + 2.9 * k, 0.05, 0.45, 2.3, 2.7, 0xcfd2d2], ['N', 12.8 + 2.9 * k, 12.86 + 2.9 * k, 0.45, 0.85, 2.3, 2.7, 0xcfd2d2], ['N', 14.8 + 2.9 * k, 15.2 + 2.9 * k, 0.05, 0.45, 2.3, 2.7, 0xcfd2d2], ['N', 15.14 + 2.9 * k, 15.2 + 2.9 * k, 0.45, 0.85, 2.3, 2.7, 0xcfd2d2]]),
      ...up(2, (k) => [3.6, 7.6, 11.6].map((u) => ['W', u - 0.7, u + 0.7, 4.75 + 3.1 * k, 7.2 + 3.1 * k, 0, 0.04, TAN])),
    ],
    panes: [['W', 0.6, 13.4, 0.4, 3, 2.95, BIG, CAFE, 6]], cloths: [['W', 0.2, 13.8, 3.75, 1.1, 0.55, 0x8d8e8c, 2.3]],
    boards: [...up(3, (k) => [['W', 0.25 + 4.5 * k, 4.75 + 4.5 * k, 3.22, 3.74, 0, 'stripes', 0.1, 'cloth'], ['N', 11.4 + 4.3 * k, 15.6 + 4.3 * k, 2.95, 3.95, 0, 'stripes', 0.1, 'cloth']]), ['W', 2.2, 6.4, 4.35, 5.55, 1.5, 'devido', 0.9], ['N', 20.6, 23.4, 2.45, 3.05, 0.3, 'devido2', 0.7], ['W', 13.8, 14.9, 4.4, 5.5, 1.5, 'cross', 0.8]],
    pictures: {
      stripes: [380, 60, (g, w, h) => { ground(g, w, h, '#8d8e8c'), (g.fillStyle = '#26282a'); for (let x = 0; x < w; x += 38) g.fillRect(x, 0, 19, h); }],
      devido: hand(460, 130, '#c9c4b9', '#f3ece6'), devido2: hand(220, 62, '#2a2828', '#2a2828'),
      cross: [100, 100, (g, w, h) => { ground(g, w, h, '#24402e'), cross(g, 50, 50, 46, '#33cc5c'); }],
    },
    glows: [['W', 4, 4.4, 3, 2.4, 2, 1.2], ['W', 10, 4.4, 3, 2.4, 2, 1.2]],
  },
  awn('N', 11.2, 24.5, 4, 2.2, 1.1, 0x5a5c5c), shop('N', 12, 15.4, { room: CAFE, n: 2, col: 0xb9b7b0 }), shop('N', 16.2, 19.6, { room: CAFE, n: 2, col: 0xb9b7b0 }), shop('N', 20.4, 23.8, { top: 2.4, room: CAFE, n: 2, col: 0xb9b7b0 }), door('N', 8.6, 10.2, 2.9), shop('N', 2, 6.6, { n: 2 }), shop('W', 13.9, 15.2, { top: 2.7, room: PHARMACY, n: 1 }),
);

export const PORTRAITS = { '30_40': { 714: lucky, 713: flower, 712: brands, 32485: outlet, 8463: marble, 8031: hall, 10165: devido } };
