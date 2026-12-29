// Παπαναστασίου and 25ης Μαρτίου, measured on panoramas of Thursday 22 October 2026 (mapillary 28763064866686497, 1251188753884449, 1149223577683338, 1770610464172608, 1847647789926132, 1729014662560885).
import { BAKERY, BIG, CAFE, CLOTHES, PHARMACY, SMALL, entrance, ground, says } from './draw.js';

const AT = [2392, 3219];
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
/** A balcony of its own with a wall for a railing. */
const tub = (f, a, z, y, deep, col, slab = col, high = 0.95) => [[f, a, z, y - 0.2, y, 0, deep, slab], [f, a, z, y, y + high, deep - 0.12, deep, col], [f, a, a + 0.12, y, y + high, 0, deep - 0.12, col], [f, z - 0.12, z, y, y + high, 0, deep - 0.12, col]];
/** Doors and windows of a storey, some with their shutters half down. */
const windows = (f, us, y, wide, high, shut, storey, r) => ({ panes: us.map((u) => [f, u - wide / 2, u + wide / 2, y, y + high, 0.05, BIG, 0, 2, storey]), boxes: us.flatMap((u) => { const q = r(); return [[f, u - wide / 2 - 0.08, u + wide / 2 + 0.08, y + high, y + high + 0.1, 0, 0.1, shut], ...(q < 0.6 ? [[f, u - wide / 2, u + wide / 2, y + high * (0.2 + q), y + high, 0.05, 0.09, shut]] : [])]; }) });
const r = dice(91);

// ---- white and ochre, with awnings the colour of sand and a yellow one on the pavement
const Y0 = [[-15.4, -19, 1], [-11.7, -8.5, 1], [-24.7, -3.8, 0], [-28.5, -14.4, 2]], WHITE = 0xd9d7cf, OCHRE = 0xada37c;
const ochre = house(
  { name: 'papanastasiou-martiou ochre', seed: 19275, levels: 5, gf: 3.9, fh: 3.05, back: 0, first: 9, paint: WHITE, worn: 0.2, ring: Y0, fronts: { E: 0, S: 1 }, base: 0x8d8a83 },
  {
    boxes: [
      ...up(4, (k) => { const y = 4 + 3.05 * k; return [...tub('E', 2.4, 9.3, y, 1.3, OCHRE, OCHRE, 0.6), ...tub('S', 7.4, 11.4, y, 1.3, OCHRE, OCHRE, k === 1 || k === 2 ? 1 : 0.6), ...tub('S', 1, 5.8, y, 1.3, OCHRE, OCHRE, 0.6), ['E', 0, 2.3, y - 0.05, y + 2.75, 0, 0.3, 0xe2e0d9], ['E', 9.4, 11.1, y - 0.05, y + 2.75, 0, 0.2, 0xe2e0d9], ['S', 11.6, 13.8, y - 0.05, y + 2.75, 0, 0.3, 0xe2e0d9]]; }), ['S', 7.5, 11.3, 7.7, 8.6, 1.3, 1.33, 0x9a5a3a], ['S', 7.5, 11.3, 10.7, 11.6, 1.3, 1.33, 0x9a5a3a],
      ['E', 0, 11.1, 3.4, 3.65, 0, 0.7, 0xc9c7bf], ['S', 0, 13.8, 3.4, 3.65, 0, 0.7, 0xc9c7bf], ['E', 0, 0.6, -0.6, 3.4, 0, 0.2, WHITE], ['E', 5, 5.4, -0.6, 3.4, 0, 0.2, WHITE], ['S', 12.8, 13.8, -0.6, 3.4, 0, 0.2, WHITE], ['S', 9.2, 9.8, -0.6, 3.4, 0, 0.2, WHITE], ['S', 5, 5.6, -0.6, 3.4, 0, 0.2, WHITE],
    ],
    rails: up(4, (k) => [['E', 2.5, 9.2, 4.6 + 3.05 * k, 0.4, 1.25, 'bars', 0x3a3733], ['S', 1.1, 5.7, 4.6 + 3.05 * k, 0.4, 1.25, 'bars', 0x3a3733]]).concat([['E', 0, 11.1, 16.1, 0.9, 0.3, 'bars', 0xc9c7bf]]),
    cloths: [[1, 'E', 2.6, 6.4], [1, 'E', 6.5, 9.1], [2, 'E', 2.6, 5.4], [2, 'E', 5.5, 9.1], [2, 'S', 1.2, 5.6], [0, 'E', 5.6, 9.1]].map(([k, f, a, z]) => [f, a, z, 6.75 + 3.05 * k, 1.35, 1.1, k ? 0xb98a55 : 0xcfcbbd]),
    boards: [['E', 3, 5, 2.75, 3.3, 0.24, 'red', 0.4]], pictures: { red: [200, 56, (g, w, h) => { ground(g, w, h, '#c4472a'), lines(g, 34, 24, 130, 1, 1, '#f0ddd4', 10); }] },
  },
  ...up(4, (k) => [windows('E', [3.8, 6, 8], 4.1 + 3.05 * k, 1.5, 2.2, 0xcfccc0, k + 1, r), windows('S', [2.4, 4.4, 9.4], 4.1 + 3.05 * k, 1.5, 2.2, 0xcfccc0, k + 1, r)]),
  shop('E', 0.8, 2.7, { n: 1 }), shop('E', 3.1, 4.8, { top: 2.7, n: 1 }), shop('E', 5.7, 10.7, { room: CAFE, n: 3 }), awn('E', 5.4, 11, 3.4, 2.4, 0.9, 0xdaa92c), shop('S', 10, 12.6, { n: 2 }), shop('S', 5.9, 9, { n: 2 }), shop('S', 1.4, 4.6, { n: 2 }),
);

// ---- the white flats at the north corner, a shop under sand-coloured awnings and a yellow one behind it
const W0 = [[23.5, -31.6, 0], [27.8, -17, 1], [12.9, -12.7, 1], [8.7, -27.4, 0]], SANDY = 0xc9b594;
const corner = house(
  { name: 'papanastasiou-martiou corner', seed: 19270, levels: 5, gf: 4, fh: 3.1, back: 0, first: 9, paint: 0xcfcbc1, worn: 0.25, ring: W0, fronts: { S: 1, W: 2 }, base: 0xa39c8f },
  decks(W0, [['W', 2], ['S', 1]], { y0: 4.3, fh: 3.1, n: 4, deep: 1.35, slab: 0xd6cfc0, thick: 0.45, iron: 0xa3c6cb, shut: 0xcfccc2, cloth: [0xd3cebf, 0xc9c0aa], odds: 0.25, seed: 47 }),
  {
    street: [['clear', 'W', 15.6, 9.2, 1.5, 'tree'], ['clear', 'W', 7.1, 9.4, 1.5, 'tree']], sweeps: [{ path: [['W', 0], ['W'], ['S']], col: 0xd6cfc0, profile: [[0, 16.4], [1.4, 16.4], [1.4, 16.9], [0, 16.92]] }], rails: [['W', 0, 16.6, 16.9, 0.95, 1.32, 'bars', 0x7fb5a4], ['S', -1.3, 15.5, 16.9, 0.95, 1.32, 'bars', 0x7fb5a4], ['W', 9.5, 16.3, 16.9, 0.8, 1.28, 'plant', 0x7d936c]],
    boxes: [...[[1.25, 1.55], [4.05, 4.35], [6.9, 7.3]].map(([a, z], k) => ['W', a, z, -0.6, 3.6, 0, 0.25, k < 2 ? 0x6b4a72 : 0x8d9094]), ['W', 7.6, 15.3, -0.6, 3.4, 0, 0.06, 0x4d4540], ['S', 0, 6, -0.6, 3.4, 0, 0.06, 0x4d4540], ['S', 6.1, 6.5, -0.6, 3.4, 0, 0.2, 0xd6cfc0], ['S', 9.9, 10.3, -0.6, 3.4, 0, 0.2, 0xa04a3a]],
    boards: [['W', 4.3, 7, 2.75, 3.6, 0.28, 'home', 0.3], ['W', 12.6, 15.2, 4.6, 5.2, 1.36, 'let', 0], ['W', 0.1, 1.2, 0, 2.5, 0.06, 'teal', 0]],
    pictures: {
      home: [260, 82, (g, w, h) => { ground(g, w, h, '#23231f'), lines(g, 40, 20, 180, 1, 1, '#d9d2bf', 20), lines(g, 80, 54, 90, 1, 1, '#b9b09a', 11); }], let: [240, 58, (g, w, h) => { ground(g, w, h, '#e2e0da'), lines(g, 20, 14, 180, 2, 18, '#8a8d90', 6); }],
      teal: [110, 250, (g, w, h) => { ground(g, w, h, '#3f9aa0'), (g.strokeStyle = '#2f7c84'), (g.lineWidth = 4), g.strokeRect(16, 16, w - 32, 88), g.strokeRect(16, 124, w - 32, 108), (g.fillStyle = '#c9d8d6'), g.fillRect(26, 26, w - 52, 66); }],
    },
  },
  awn('W', 7.4, 15.5, 3.9, 1.7, 1, SANDY), awn('S', -0.2, 6, 3.9, 1.7, 1, SANDY), awn('S', 6.3, 14.2, 3.8, 1.8, 0.8, 0xd3a02c), awn('W', 1.2, 4.5, 3.9, 1, 0.5, 0xd3cebf), shop('W', 8.2, 10.8, { top: 2.7, n: 2, o: 0.1 }), shop('W', 11.6, 14.4, { top: 2.7, n: 2, o: 0.1 }), shop('S', 0.8, 5.4, { top: 2.7, n: 3, o: 0.1 }), shop('W', 1.65, 3.9, { room: CLOTHES, n: 1 }), shop('W', 4.6, 6.8, { top: 2.7, n: 1 }), shop('S', 6.7, 9.7, { room: BAKERY, n: 2 }), shop('S', 10.5, 13.8, { room: CAFE, n: 2 }),
);

// ---- vodafone and Ozze, under white flats with a garden on the roof
const V0 = [[29.8, -4.3, 0], [32.7, 5.6, 2], [30.6, 6.2, 2], [31.5, 9.3, 0], [19.5, 12.8, 1], [15.7, -0.1, 1]], PLATE = 0x9b9ea2, SCARLET = 0xd3392f;
const phones = house(
  { name: 'papanastasiou-martiou phones', seed: 1228, levels: 5, gf: 4.2, fh: 3.1, back: 0, first: 9, paint: 0xd6d3cb, worn: 0.15, ring: V0, fronts: { W: 4, N: 5 }, base: PLATE },
  decks(V0, [['N', 5], ['W', 4]], { y0: 4.5, fh: 3.1, n: 4, deep: 1.35, slab: 0xe2e1dc, thick: 0.45, iron: 0x9fbcb0, shut: 0xd0cdc4, cloth: [0xcdbfae, 0xd6cfc0], odds: 0.45, seed: 53 }),
  {
    sweeps: [{ path: [['N', 0], ['N'], ['W']], col: 0xe2e1dc, profile: [[0, 16.6], [1.4, 16.6], [1.4, 17.1], [0, 17.12]] }], rails: [['N', 0, 16, 17.1, 0.9, 1.32, 'bars', 0x9fbcb0], ['W', -1.3, 13.4, 17.1, 0.9, 1.32, 'bars', 0x9fbcb0], ['W', -1, 5, 17.3, 1.4, 1, 'plant', 0x7d936c], ['W', 8, 13, 17.3, 1.3, 1, 'plant', 0x8fa57c], ['N', 8, 15, 17.3, 1.3, 1, 'plant', 0x7d936c]],
    boxes: [['W', 0, 9, 2.85, 4, 0, 0.32, SCARLET], ['N', 6.6, 14.7, 2.85, 4, 0, 0.32, SCARLET], ['W', 0, 1.1, -0.6, 2.85, 0, 0.12, PLATE], ['W', 4.4, 5.4, -0.6, 2.85, 0, 0.12, PLATE], ['W', 8.6, 9.1, -0.6, 4, 0, 0.12, PLATE], ['N', 13.7, 14.7, -0.6, 2.85, 0, 0.12, PLATE], ['N', 9.9, 10.7, -0.6, 2.85, 0, 0.12, PLATE], ['W', 9.15, 9.35, -0.6, 4.05, 0, 0.36, 0x49b4cf], ['W', 9.15, 13.2, 3.95, 4.1, 0, 0.36, 0x49b4cf]],
    boards: [['W', 0, 9, 2.85, 4, 0.35, 'vodafone', 0.7], ['N', 6.6, 14.7, 2.85, 4, 0.35, 'vodafone', 0.7], ['W', 9.4, 13.3, 2.8, 3.95, 0.3, 'ozze', 0.6], ['W', 6.6, 8, 0.3, 0.9, 0.2, 'gift', 0.4], ['N', 7, 9.7, 0.2, 2.8, 0.2, 'sky', 0.4], ['N', 5.2, 6.2, 0.1, 2.2, 0.3, 'pink', 0.3]],
    pictures: {
      vodafone: [700, 90, (g, w, h) => { ground(g, w, h, '#d8392f'), disc(g, 70, h / 2, 32, '#f4f1ef'), disc(g, 70, h / 2 + 4, 17, '#d8392f'), path(g, '#d8392f', 9, [60, h / 2], [62, 26, 84, 18]), says(g, 'vodafone', 236, h * 0.52, 230, 'plain', 56, '#f4f1ef'), (g.fillStyle = '#f0c9c4'), g.fillRect(396, 18, 3, 54), lines(g, 420, 38, 190, 1, 1, '#ecb4ae', 12); }],
      ozze: [390, 115, (g, w, h) => { ground(g, w, h, '#dfe1e1'), says(g, 'ozze', w * 0.47, h * 0.5, 170, 'round', 80, '#1d1e21'), disc(g, w * 0.72, h * 0.3, 8, '#49b4cf'); }],
      gift: [150, 64, (g, w, h) => { ground(g, w, h, '#d8392f'), disc(g, 30, 32, 17, '#f4f1ef'), lines(g, 60, 22, 70, 2, 16, '#f4f1ef', 7); }], pink: [100, 210, (g, w, h) => { ground(g, w, h, '#c43f7a'), disc(g, 50, 60, 26, '#e9d3dd'), lines(g, 20, 110, 60, 4, 22, '#f0dbe5', 8); }],
      sky: [270, 260, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#16233c'), f.addColorStop(0.7, '#3f5f7a'), f.addColorStop(1, '#1a1c22'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.strokeStyle = '#c8402f'), (g.lineWidth = 7), g.beginPath(), g.arc(w / 2, h * 0.52, 58, 0, 7), g.stroke(); }],
    },
  },
  shop('W', 1.3, 4.2, { top: 2.75, n: 2, col: 0x5a5d61 }), shop('W', 5.6, 8.4, { top: 2.75, n: 2, col: 0x5a5d61 }), shop('N', 10.9, 13.5, { top: 2.75, n: 1, col: 0x5a5d61 }), shop('W', 9.6, 13, { top: 2.65, room: PHARMACY, n: 2, col: 0xd0d3d3 }), door('N', 3.2, 4.8, 2.9, { wood: 0x3f4244, glass: 0.05 }), shop('N', 0.3, 2.6, { n: 1 }),
);
const G0 = [[19.5, 12.8, 0], [31.5, 9.3, 2], [32.5, 12.7, 2], [35.6, 11.8, 0], [37.5, 18.5, 1], [22.5, 22.9, 1]], RUST = 0x8f8076;
const gold = house(
  { name: 'papanastasiou-martiou gold', seed: 1229, levels: 5, gf: 4.1, fh: 3, back: 1, first: 9, paint: 0xc9bfb3, worn: 0.35, ring: G0, fronts: { S: 4, W: 5 }, base: { W: 0x8f8d89, S: 0xb4aca0 } },
  decks(G0, [['W', 5], ['S', 4]], { y0: 4.4, fh: 3, n: 3, deep: 1.3, slab: RUST, thick: 0.28, iron: 0xb9b6ae, shut: 0x6f5a4c, cloth: [0xb9a898, 0xc9c0b0], odds: 0.35, seed: 59 }),
  {
    boards: [['W', 0.2, 1.8, 2.7, 3.4, 0.16, 'sport', 0.4], ['W', 0.4, 1.6, 0, 2.6, 0.06, 'tagsA', 0], ['W', 2.1, 3.7, 0, 2.7, 0.06, 'tagsB', 0], ['W', 2.1, 3.7, 3.1, 3.9, 0.06, 'vent', 0], ['W', 4.1, 7.2, 3, 3.8, 0.2, 'brown', 0.2], ['W', 7.7, 10.4, 2.55, 3.1, 0.22, 'led', 0.9], ['W', 7.8, 10.3, 3.35, 4, 0.22, 'led2', 0.9], ['W', 7.7, 10.3, 0.4, 2.5, 0.19, 'panel', 0.3], ['S', 0.3, 2.4, 0.4, 3.6, 0.1, 'panel2', 0.3]],
    boxes: [['W', 1.85, 2.05, -0.6, 3.9, 0, 0.16, 0x2a2b2d], ['W', 0, 0.2, -0.6, 3.9, 0, 0.16, 0x2a2b2d], ['W', 3.8, 4, -0.6, 3.9, 0, 0.12, 0x9fa1a1]],
    pictures: {
      sport: [160, 70, (g, w, h) => { ground(g, w, h, '#4a2430'), path(g, '#e6dcdc', 5, [44, 20], [14, 18, 26, 32], [44, 44, 18, 48]), path(g, '#e6dcdc', 4, [50, 54], [56, 30, 66, 32], [74, 42, 56, 44]), path(g, '#e6dcdc', 4, [78, 38], [90, 24, 92, 40], [104, 26, 110, 40], [122, 28, 128, 34]), lines(g, 74, 54, 60, 1, 1, '#c9b4b8', 5); }],
      tagsA: [120, 260, (g, w, h) => { ground(g, w, h, '#a9aaa8'); for (let k = 0; k < 6; k++) path(g, k % 2 ? '#a8402f' : '#2a2a2c', 4, [14, 40 + k * 34], [40, 10 + k * 34, 56, 44 + k * 34], [80, 66 + k * 34, 104, 30 + k * 34]); }], tagsB: [160, 270, (g, w, h) => { ground(g, w, h, '#d3d3cf'), path(g, '#26262a', 8, [14, 60], [36, 20, 50, 66], [76, 30, 90, 70], [116, 26, 146, 64]); for (let k = 0; k < 5; k++) path(g, '#3a3a3e', 3, [24, 110 + k * 28], [54, 92 + k * 28, 76, 116 + k * 28], [100, 96 + k * 28, 130, 112 + k * 28]); }],
      vent: [160, 80, (g, w, h) => { ground(g, w, h, '#c9c6c0'), (g.fillStyle = '#26272a'); for (let k = 0; k < 6; k++) g.fillRect(12 + k * 24, 10, 16, 60); }], brown: [310, 80, (g, w, h) => { ground(g, w, h, '#4a3630'), (g.fillStyle = '#c9a99a'), g.beginPath(), g.moveTo(44, 12), g.lineTo(70, 40), g.lineTo(44, 68), g.lineTo(18, 40), g.fill(), lines(g, 100, 34, 160, 1, 1, '#a88f80', 14); }],
      led: [270, 56, (g, w, h) => { ground(g, w, h, '#170808'), says(g, 'ΑΓΟΡΑ ΧΡΥΣΟΥ', w / 2, h * 0.54, w * 0.92, 'tech', 34, '#ff3b2a'); }], led2: [250, 66, (g, w, h) => { ground(g, w, h, '#170808'), lines(g, 24, 16, 190, 2, 24, '#ff3b2a', 12); }],
      panel: [260, 210, (g, w, h) => { ground(g, w, h, '#1f2220'), says(g, 'ΑΓΟΡΑ ΧΡΥΣΟΥ', w / 2, 30, 200, 'didot', 28, '#d9c58a'), says(g, 'Gold & Silver', w / 2, 60, 160, 'didot', 26, '#d9c58a'), lines(g, 50, 92, 160, 5, 22, '#a99a70', 7); }], panel2: [200, 300, (g, w, h) => { ground(g, w, h, '#5a1f22'), says(g, 'ΑΓΟΡΑ', w / 2, 60, 170, 'didot', 46, '#e2cf96'), says(g, 'ΧΡΥΣΟΥ', w / 2, 116, 170, 'didot', 44, '#e2cf96'), lines(g, 40, 170, 120, 5, 24, '#c9a99a', 7); }],
    },
  },
  shop('W', 4.2, 7.1, { top: 2.9, n: 2, col: 0xb9bcbc }), shop('W', 7.7, 10.3, { top: 2.5, n: 1 }), shop('S', 3, 5.6, { n: 2 }), door('S', 6.6, 8.2, 2.9), shop('S', 9.4, 14, { n: 3 }),
);

// ---- Rookie: a low white house, red neon, glass all round under a striped awning
const K0 = [[-6, 14.8, 1], [-1.5, 29.4, 0], [-13.5, 33.2, 2], [-18.5, 19.2, 1]], CHALK = 0xdfe1e2;
// Its handwriting is its own, no letters of ours come near it.
const ROOKIE = [[[40, 132], [50, 84, 62, 34]], [[40, 52], [80, 10, 104, 38], [112, 66, 58, 84]], [[70, 82], [88, 112, 114, 130]], [[152, 88], [122, 82, 122, 112], [128, 140, 148, 126], [166, 106, 152, 88]], [[200, 88], [170, 82, 170, 112], [176, 140, 196, 126], [214, 106, 200, 88]], [[216, 130], [226, 80, 240, 32]], [[264, 82], [244, 90, 230, 104], [246, 110, 266, 130]], [[284, 88], [274, 112, 278, 126], [286, 136, 298, 120]], [[291, 60], [292, 58, 293, 58]], [[302, 112], [342, 104, 332, 88], [312, 78, 302, 108], [304, 142, 350, 116]]];
const script = (w, ground0) => [w, Math.round(w * 0.43), (g, wide, h) => { ground(g, wide, h, ground0), g.save(), g.scale(wide / 390, wide / 390), g.translate(0, 34), g.rotate(-0.1), (g.lineCap = 'round'), (g.lineJoin = 'round'); for (const [col, thick] of [['#f3e9e6', 25], ['#b3202c', 17], ['#ff4a50', 9]]) for (const line of ROOKIE) path(g, col, thick, ...line); g.restore(); }];
const stripes = [400, 60, (g, w, h) => { ground(g, w, h, '#e9e6e2'), (g.fillStyle = '#b8322f'); for (let x = 0; x < w; x += 25) g.fillRect(x, 0, 12.5, h); g.fillRect(0, h - 8, w, 8); }];
const rookie = house(
  { name: 'papanastasiou-martiou rookie', seed: 19278, levels: 3, gf: 4.1, fh: 3.1, back: 0, first: 9, paint: CHALK, worn: 0.05, ring: K0, fronts: { E: 0, N: 3 } },
  decks(K0, [['E', 0], ['N', 3]], { y0: 4.4, fh: 3.1, n: 2, deep: 1.4, slab: 0xe6e8e8, thick: 0.6, iron: 0xb9bfc2, shut: 0xd3d6d7, cloth: 0xc9c9c4, odds: 0, seed: 61, every: 4 }),
  {
    street: [['clear', 'E', 10.7, 2.5, 1.5, 'tree']], sweeps: [{ path: [['E', 0], ['E'], ['N']], col: 0xe6e8e8, profile: [[0, 10.2], [1.45, 10.2], [1.45, 10.6], [0, 10.62]] }], rails: [['E', 0, 16.7, 10.6, 0.9, 1.38, 'bars', 0xb9bfc2], ['N', -1.4, 13.2, 10.6, 0.9, 1.38, 'bars', 0xb9bfc2]],
    boxes: [
      ['E', 0, 15.3, 3.1, 3.8, 0, 1.5, CHALK], ['N', -1.4, 13.2, 3.1, 3.8, 0, 1.5, CHALK], ...[0, 5, 10, 14.9].map((u) => ['E', u, u + 0.4, -0.6, 3.1, 1.2, 1.55, 0xe6e8e8]), ...[4.2, 8.6, 12.8].map((u) => ['N', u, u + 0.4, -0.6, 3.1, 1.2, 1.55, 0xe6e8e8]), ['E', 0, 15.3, -0.4, 0.35, 1.2, 1.5, 0xc9cbcc], ['N', 0, 13.2, -0.4, 0.35, 1.2, 1.5, 0xc9cbcc],
      // the steel frame round the chimney on the roof
      ['E', 9.8, 10.2, 10.3, 15, -4.2, -3.8, 0xc2c7ca], ...up(4, (k) => { const q = 1.5 - 0.32 * k, y = 10.3 + 1.1 * k; return [...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([s, t]) => ['E', 10 + s * q - 0.04, 10 + s * q + 0.04, y, y + 1.1, -4 + t * q - 0.04, -4 + t * q + 0.04, 0x8d9498]), ['E', 10 - q, 10 + q, y + 1.04, y + 1.12, -4 + q - 0.04, -4 + q + 0.04, 0x8d9498], ['E', 10 - q, 10 + q, y + 1.04, y + 1.12, -4 - q - 0.04, -4 - q + 0.04, 0x8d9498]]; }),
    ],
    panes: [['E', 0.4, 14.9, 0.35, 3.1, 1.3, BIG, CAFE, 9], ['N', 0, 12.8, 0.35, 3.1, 1.3, BIG, CAFE, 8]],
    cloths: [['E', 0, 15.3, 3.4, 1.1, 0.55, 0xc9c0bc, 1.52], ['N', -1.4, 13.2, 3.4, 1.1, 0.55, 0xc9c0bc, 1.52]],
    boards: [...up(3, (k) => [['E', 0.05 + 5.07 * k, 5.1 + 5.07 * k, 2.87, 3.39, 0, 'stripes', 0.2, 'cloth']]), ...up(3, (k) => [['N', -1.35 + 4.84 * k, 3.45 + 4.84 * k, 2.87, 3.39, 0, 'stripes', 0.2, 'cloth']]), ['E', 6.8, 11.2, 5.1, 7, 1.5, 'neon', 0.9], ['N', 5, 8.2, 5.4, 6.78, 1.5, 'neon', 0.9], ['E', 0.4, 1.7, 3.42, 3.98, 1.55, 'small', 0.6], ['N', 2.4, 3.7, 3.42, 3.98, 1.55, 'small', 0.6], ['E', 0.4, 3.4, 0.4, 3, 1.34, 'slats', 0.1]],
    pictures: { stripes, neon: script(420, '#b9bdc0'), small: script(110, '#b8322f'), slats: [260, 220, (g, w, h) => { ground(g, w, h, '#2a1a1a'), (g.fillStyle = '#9c2f2c'); for (let y = 4; y < h; y += 16) g.fillRect(0, y, w, 9); }] },
    glows: [['E', 4, 2.6, 3, 2.4, 2, 1.2], ['E', 11, 2.6, 3, 2.4, 2, 1.2], ['N', 6, 2.6, 3, 2.4, 2, 1.2]],
  },
);
const behind = house(
  { name: 'papanastasiou-martiou behind', seed: 17496, levels: 6, gf: 4, fh: 3, back: 1, first: 1, paint: 0xb9b3a6, worn: 0.2, slab: [0.3, 0xa9b3be], flats: { rail: 'wall', iron: 0xa3afbc, cloth: 0xc4c6c4 }, ring: [[-29.4, 38.2, 0], [-34.1, 24.8, 1], [-19.6, 19.7, 2], [-14.9, 33.2, 2]], fronts: { N: 1 }, skin: { N: (l) => [[l, 'flats', { deep: 1.4 }]] }, base: 0x8d8f92 },
  awn('N', 0.2, 9, 3.7, 1.9, 0.6, 0xc9c7c2), shop('N', 0.5, 4.4, { room: CAFE, n: 2 }), shop('N', 5, 8.8, { room: CAFE, n: 2 }), door('N', 9.6, 11.2, 2.9), shop('N', 11.8, 15, { n: 2 }),
);

// ---- the grill with the cockerel, black from the pavement to the first storey
const grill = house(
  { name: 'papanastasiou-martiou grill', seed: 19272, levels: 6, gf: 5.4, fh: 3, back: 0, first: 9, paint: 0xcfcfca, worn: 0.2, ring: [[8.7, -27.4, 1], [6, -36.7, 2], [33.1, -44.5, 1], [35.8, -35.2, 0]], fronts: { W: 0 }, base: 0x1f2021 },
  decks([[8.7, -27.4, 1], [6, -36.7, 2], [33.1, -44.5, 1], [35.8, -35.2, 0]], [['W', 0]], { y0: 5.6, fh: 3, n: 5, deep: 1.3, slab: 0xdadbd8, thick: 0.4, iron: 0xb4bfb9, shut: 0xd3d2cb, cloth: [0x7c9a78, 0xc9c7bf], odds: 0.6, seed: 67 }),
  {
    boxes: [['W', 0, 9.7, 2.75, 2.95, 0, 1.9, 0x1b1b1c], ...[0.1, 3.4, 9.3].map((u) => ['W', u, u + 0.16, -0.4, 2.8, 1.7, 1.86, 0x1b1b1c]), ['W', 9.1, 9.5, 4.2, 20.5, 1.35, 1.72, 0xb9bfc2], ['W', 7, 9.5, 4.3, 4.7, 0.6, 1, 0xb9bfc2], ...[3.6, 5.2, 6.4].map((u) => ['W', u, u + 0.95, 4.3, 5, 0.1, 0.5, 0xd6d6d0]), ['W', 0.2, 3.4, 0, 2.7, 1.72, 1.78, 0xb4b7ba]],
    boards: [['W', 0.2, 6.6, 3.05, 4.25, 0.62, 'name', 0.7], ['W', 2.6, 6.4, 7.75, 8.25, 0.06, 'upstairs', 0.1]],
    pictures: { name: [640, 120, (g, w, h) => { ground(g, w, h, '#1b1b1c'), disc(g, 62, 60, 54, '#b98a4a'), disc(g, 62, 60, 48, '#1f1f1e'), (g.fillStyle = '#e2e0d8'), g.beginPath(), g.ellipse(62, 64, 19, 13, -0.3, 0, 7), g.fill(), path(g, '#e2e0d8', 9, [76, 58], [82, 44]), path(g, '#e2e0d8', 8, [46, 60], [38, 46]), path(g, '#e2e0d8', 3, [58, 76], [58, 92]), path(g, '#e2e0d8', 3, [66, 76], [68, 92]), says(g, 'ΚΟΤΟΠΟΥΛΑ', w * 0.52, 26, 230, 'plain', 34, '#e9e8e4'), says(g, 'ΘΑΝΑΣΗΣ', w * 0.58, 80, 430, 'plain', 72, '#e9e8e4'); }], upstairs: [360, 50, (g, w, h) => { ground(g, w, h, '#cfcfca'), says(g, 'Red', w * 0.5, h * 0.5, 80, 'plain', 38, '#2c2c30'), lines(g, 16, 22, 100, 1, 1, '#8d8f94', 6), lines(g, 240, 22, 100, 1, 1, '#8d8f94', 6); }] },
  },
  shop('W', 0.4, 3.4, { top: 2.6, room: CAFE, n: 1 }), shop('W', 3.8, 9.1, { top: 2.6, room: CAFE, n: 3 }),
);

export const PORTRAITS = { '30_39': { 19275: ochre, 19270: corner, 1228: phones, 1229: gold, 19278: rookie, 17496: behind, 19272: grill } };
