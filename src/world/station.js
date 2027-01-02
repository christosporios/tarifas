// The petrol stations: a roof on two posts over a row of pumps, a shop behind them or a hut beside them, and at the end of the plot the post with the prices (totem.js). In the middle of the city there is no
// room for that: two pumps on the pavement, that post, and the rest on the ground floor of the house (garage.js), as there. Real places (tools/fuel.mjs), but nobody's brand.
// Like grounds.js it is laid over the pieces of the map as they come in and needs nothing of its own to be drawn: what one sees from afar goes into the mesh of the houses, the rest into the props and the signs.
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { BRAND, plan } from '../game/stations.js';
import { NAMES, word } from './written.js';
import { bound, here, lay, meets } from './grounds.js';
import { PICTURES } from './houses.js';
import { coins, type } from './letters.js';
import { shapes } from './sites.js';
import { BRANDS } from './brands.js';
import { CREAM, MAST, paintBand, paintMast, paintTotem, TEAL, TOTEM } from './totem.js';

const KERB = 0.14, PLAIN = 0, GLOBE = 14, UP = [0, 1, 0];
const ISLAND = [4.7, 0.6], PUMP = [0.42, 0.27, 1.72], POST = 4.15; // half as long and wide as the island is; half as wide and deep as a pump is, and how high; where the posts of the roof stand
const ROOF = [7.6, 4.5, 4.55, 0.82]; // half as long and wide, how high it is, and how thick
const HALT = [5, 6]; // the signs that forbid to park and to stop, as in tools/signs.mjs: before the pumps one may
const STEEL = 0xb9bdbf, WHITE = 0xefece4, DARK = 0x24272a, STONE = 0xc9c5ba, GLASS = 0x2b3a42;

/** Whether a place is on the ground of one of them, or m metres from it. */
export const within = (s, x, z, m = 0) => { const [u, v] = s.of(x, z); return Math.abs(u) < s.long / 2 + m && v > -s.kerb - m && v < s.back + m; };
/** Those whose ground reaches into the piece of the map that starts at ox, oz. */
export const near = (all, ox, oz) => all.filter((s) => meets(bound(s.clear), ox, oz));
/** Nothing stands or grows on it, nor is a car parked before it, or forbidden to be. The garages (mechanic.js) want the same. */
export function free(c, s) {
  for (const [kind, m] of [['trees', s.front ? 2.5 : 1.6], ['stuff', s.front ? 0.3 : 0.8], ['lamps', 0], ['cars', 2.6]]) {
    const S = c.s[kind];
    if (S) c.s[kind] = S.filter((_, k) => { const q = k - (k % 4); return (kind === 'lamps' && S[q + 3] === 2) || !within(s, c.ox + S[q] / 50, c.oz + S[q + 1] / 50, m); });
  }
  c.traffic = c.traffic?.flatMap((p) => { const [x, z, a, on] = p, stay = on.filter(([kind]) => !HALT.includes(kind)); return stay.length === on.length || !within(s, c.ox + x / 50, c.oz + z / 50, 1.5) ? [p] : stay.length ? [[x, z, a, stay]] : []; });
}
/** What plan() says of each row, and its corners: `plot`, and `clear`, a little larger. */
export const planned = (list = []) => list.map((row) => { const s = plan(row), o = s.long / 2, e = 2.6, k = -s.kerb; return Object.assign(s, { plot: [[-o, k], [o, k], [o, s.back], [-o, s.back]].flatMap(([u, v]) => s.at(u, v)), clear: [[-o - 1, k - e], [o + 1, k - e], [o + 1, s.back + 0.6], [-o - 1, s.back + 0.6]].flatMap(([u, v]) => s.at(u, v)) }); });

/** One of the `sites` of a city, see src/cities/<id>/ground.js. */
export function stations(list = []) {
  const all = planned(list), own = (i, j) => all.filter((s) => here(s.x, s.z, X0 + i * CHUNK, Z0 + j * CHUNK));

  /** Asphalt from the kerb to the back, and nothing that stands or grows on it, nor a car parked before it. Those on the pavement leave it as it is. */
  function tend(c) {
    for (const s of near(all, c.ox, c.oz)) {
      if (!s.front) lay(c, c.ox, c.oz, 'lot', ['walk', 'ped', 'grass', 'forest', 'ground', 'rock', 'pitch'], s.plot);
      free(c, s);
      c.shops = c.shops?.filter(([x, z, , , name]) => !BRANDS.test(name) || !within(s, c.ox + x / 50, c.oz + z / 50, 45)); // the shop of the real one, in the house next door
    }
  }
  /** What stops a cab. */
  const box = (s, [u0, u1, v0, v1]) => { const p = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => s.at(u, v)); return p.map((a, k) => [...a, ...p[(k + 1) % 4]]); };
  const islands = (s) => (s.front ? s.pumps.map((u) => [u - PUMP[0] - 0.12, u + PUMP[0] + 0.12, -PUMP[1] - 0.1, PUMP[1] + 0.1]) : [[-ISLAND[0], ISLAND[0], -ISLAND[1], ISLAND[1]]]);
  const walls = (i, j) => own(i, j).filter((s) => !s.there).flatMap((s) => { const [u, v] = s.post, o = s.long / 2; return [...islands(s).flatMap((q) => box(s, q)), ...box(s, [u - 0.2, u + 0.2, v - TOTEM.hw, v + TOTEM.hw]), ...(s.front ? [] : [...box(s, s.shop), [...s.at(-o, s.back), ...s.at(o, s.back)]])]; });

  function draw(i, j, H, fine, quad) {
    for (const s of own(i, j).filter((q) => !q.there)) {
      const y = H(s.x, s.z) + KERB, { at, turn, box } = shapes(s.x, y, s.z, s.a, quad), col = BRAND.paint, [L, W, high, thick] = ROOF, low = (u, v) => H(...s.at(u, v)) + KERB - y;
      const [u0, u1, v0, v1] = s.shop, g = Math.min(low(u0, v0), low(u1, v0), low(u0, v1), low(u1, v1)) - 0.2, top = Math.max(low(u0, v0), low(u1, v0)) + 3.15;
      for (const [a, b, d, e] of islands(s)) box(a, b, d, e, -0.5, 0.16, STONE);
      for (const u of s.pumps) box(u - PUMP[0], u + PUMP[0], -PUMP[1], PUMP[1], 0.16, 0.16 + PUMP[2], WHITE), box(u - PUMP[0] - 0.02, u + PUMP[0] + 0.02, -PUMP[1] - 0.02, PUMP[1] + 0.02, 0.16 + PUMP[2], 0.4 + PUMP[2], col);
      const [tu, tv] = s.post, ty = low(tu, tv), { hw, hh, y: up, thick: t } = TOTEM;
      box(tu - t, tu + t, tv - hw, tv + hw, ty - 0.3, ty + up - hh, col), box(tu - t, tu + t, tv - hw, tv + hw, ty + up - hh, ty + up + hh, col);
      if (!s.front) box(tu - 0.09, tu + 0.09, tv - 0.09, tv + 0.09, ty + up + hh, ty + MAST.y - MAST.hh, STEEL), box(tu - MAST.thick, tu + MAST.thick, tv - MAST.hw, tv + MAST.hw, ty + MAST.y - MAST.hh, ty + MAST.y + MAST.hh, col);
      if (s.front) continue; // the house behind has the rest: garage.js
      for (const u of [-POST, POST]) box(u - 0.16, u + 0.16, -0.16, 0.16, 0, high, WHITE);
      box(-L, L, -W, W, high, high + thick, col, 0xd8d5cc);
      quad(at(-L, -W, high), at(L, -W, high), at(L, W, high), at(-L, W, high), [0, -1, 0], WHITE); // from below
      box(u0, u1, v0, v1, g, top, WHITE, 0xbdb9ae), box(u0 - 0.12, u1 + 0.12, v0 - 0.5, v1, top, top + 0.42, col, 0xbdb9ae);
      // a low wall along the back
      const o = s.long / 2, wall = (a, b) => { const [ya, yb] = [low(a, s.back), low(b, s.back)]; for (const [v, n] of [[s.back - 0.1, -1], [s.back + 0.1, 1]]) quad(at(n < 0 ? b : a, v, (n < 0 ? yb : ya) - 0.4), at(n < 0 ? a : b, v, (n < 0 ? ya : yb) - 0.4), at(n < 0 ? a : b, v, (n < 0 ? ya : yb) + 1.1), at(n < 0 ? b : a, v, (n < 0 ? yb : ya) + 1.1), turn(0, n), 0xdedacf); quad(at(a, s.back + 0.1, ya + 1.1), at(b, s.back + 0.1, yb + 1.1), at(b, s.back - 0.1, yb + 1.1), at(a, s.back - 0.1, ya + 1.1), UP, STONE); };
      wall(-o, Math.max(-o, u0)), wall(Math.min(o, u1), o);
    }
  }

  function build(P, i, j, H, fine) {
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, glows = [], spots = [];
    for (const s of own(i, j).filter((q) => !q.there)) {
      const y0 = H(s.x, s.z) + KERB, c = Math.cos(s.a), n = Math.sin(s.a), R = [c, n], F = [-n, c]; // along the street, and away from it
      const at = (u, v, up) => { const [x, z] = s.at(u, v); return [x - ox, y0 + up, z - oz]; }, on = (u, v) => H(...s.at(u, v)) + KERB - y0, col = BRAND.paint;
      const box = (u, v, up, hu, hv, h, col, layer = PLAIN) => P.box(at(u, v, up), R, F, hu, hv, h, layer, col);
      // under the roof: two rows of lamps, and the light they throw on the ground
      const [L, W, high] = ROOF;
      if (!s.front) for (const u of [-5.4, -1.8, 1.8, 5.4]) for (const v of [-2.6, 2.6]) P.quad(at(u - 0.6, v - 0.3, high - 0.03), at(u + 0.6, v - 0.3, high - 0.03), at(u + 0.6, v + 0.3, high - 0.03), at(u - 0.6, v + 0.3, high - 0.03), [0, -1, 0], GLOBE, 0xffffff);
      if (!s.front) for (const u of [-4.2, 0, 4.2]) for (const v of [-2.7, 2.7]) glows.push(...at(u, v, -KERB + on(u, v)), 4.4, 4.3, 4.5, 4.4);
      for (const u of s.pumps) for (const k of [-1, 1]) {
        const v = k * (PUMP[1] + 0.012), N = [F[0] * k, 0, F[1] * k], face = (a, b, y1, y2, layer, col) => P.quad(at(u - k * a, v, y1), at(u - k * b, v, y1), at(u - k * b, v, y2), at(u - k * a, v, y2), N, layer, col);
        face(0.34, -0.34, 1.22, 1.68, PLAIN, 0x101417); // the display: its digits are in `boards`
        face(0.4, -0.4, 0.3, 0.52, PLAIN, col);
        // the two nozzles in their holders, black for the plain one and green for the finer, with their hoses
        for (const [a, hue] of [[-0.2, 0x1b1d1f], [0.2, 0x2f7d46]]) {
          box(u - k * a, v + k * 0.05, 0.78, 0.055, 0.05, 0.3, hue);
          if (!fine) continue;
          const hose = [[0.03, 0.8], [0.13, 0.5], [0.2, 0.3], [0.16, 0.24], [0.05, 0.34]];
          for (let q = 1; q < hose.length; q++) P.thin(at(u - k * a, v + k * hose[q - 1][0], hose[q - 1][1]), at(u - k * a, v + k * hose[q][0], hose[q][1]), 0.018, [R[0], 0, R[1]], [F[0], 0, F[1]], 0x17181a);
        }
      }
      const [tu, tv] = s.post;
      spots.push(...s.at(tu, tv), 0.95), glows.push(...at(tu - 0.9, tv, on(tu, tv) - KERB), 2.4, 1.6, 1.4, 1.1);
      if (s.front) { // a bucket and the fire extinguisher beside the pumps, and whoever walks along the pavement goes round them
        box(0.75, 0.1, 0, 0.14, 0.14, 0.27, 0x2f6db0), box(-0.72, 0.12, 0, 0.08, 0.08, 0.52, 0xb3261e);
        for (const u of s.pumps) spots.push(...s.at(u, 0), 0.6);
        continue;
      }
      // on the island: a bin, a bucket with what one cleans windscreens with, a fire extinguisher
      box(0, 0, 0.16, 0.2, 0.17, 0.75, 0x3f5a48), box(0.62, 0.05, 0.16, 0.14, 0.14, 0.27, 0x2f6db0), box(-0.62, 0, 0.16, 0.08, 0.08, 0.52, 0xb3261e);
      if (fine) P.thin(at(0.62, 0.05, 0.3), at(0.7, 0.09, 0.98), 0.012, [F[0], 0, F[1]], [R[0], 0, R[1]], 0xd8d4c8);
      // the front of the shop, or of the hut: glass from side to side, and a door
      const [u0, u1, v0, v1] = s.shop, g = Math.max(on(u0, v0), on(u1, v0)), wide = u1 - u0, N = [-F[0], 0, -F[1]], v = v0 - 0.02, { hut } = s;
      const pane = (a, b, y1, y2, layer, col, rep = 1) => P.quad(at(b, v, g + y1), at(a, v, g + y1), at(a, v, g + y2), at(b, v, g + y2), N, layer, col, rep, 1);
      pane(u0 + 0.25, u1 - 0.25, hut ? 1 : 0.35, 2.55, fine ? PICTURES.glazing : PLAIN, fine ? 0xffffff : GLASS, Math.max(1, Math.round(wide / 2.2)));
      const d = (u0 + u1) / 2;
      P.quad(at(d + 0.5, v - 0.03, g + 0.02), at(d - 0.5, v - 0.03, g + 0.02), at(d - 0.5, v - 0.03, g + 2.2), at(d + 0.5, v - 0.03, g + 2.2), N, PLAIN, GLASS), P.quad(at(d + 0.42, v - 0.04, g + 0.1), at(d + 0.36, v - 0.04, g + 0.1), at(d + 0.36, v - 0.04, g + 2.1), at(d + 0.42, v - 0.04, g + 2.1), N, PLAIN, STEEL);
      glows.push(...at(d, v0 - 1.3, on(d, v0 - 1.3) - KERB), 3.6, 3.8, 3.2, 2.2);
      if (!hut) {
        // before the shop: canisters in a rack, the one who works here has a chair, and gas bottles in a cage
        for (const [k, q] of [0xb3261e, 0x1f6b4a, 0x2f6db0, 0xb3261e].entries()) box(u0 + 0.7 + k * 0.34, v0 - 0.3, g, 0.14, 0.12, 0.38, q), box(u0 + 0.7 + k * 0.34, v0 - 0.3, g + 0.38, 0.05, 0.05, 0.06, DARK);
        chair(P, at, R, F, d + 1.5, v0 - 0.75, g), spots.push(...s.at(d + 1.5, v0 - 0.75), 0.4);
        spots.push(...s.at(u0 + 1.2, v0 - 0.3), 0.7);
      }
      // whoever walks along the pavement goes round the pumps
      for (const u of [-3.6, -1.2, 1.2, 3.6]) spots.push(...s.at(u, 0), 1);
    }
    return { glows, spots };
  }
  /** A white plastic chair. */
  function chair(P, at, R, F, u, v, g) {
    const box = (a, b, up, hu, hv, h) => P.box(at(u + a, v + b, g + up), R, F, hu, hv, h, PLAIN, 0xf4f2ec);
    for (const a of [-0.2, 0.2]) for (const b of [-0.2, 0.2]) box(a, b, 0, 0.022, 0.022, 0.42);
    box(0, 0, 0.42, 0.24, 0.24, 0.03), box(0, 0.23, 0.45, 0.23, 0.018, 0.44);
    for (const a of [-0.24, 0.24]) box(a, 0, 0.62, 0.02, 0.22, 0.025), box(a, -0.2, 0.43, 0.02, 0.02, 0.2);
  }

  /** The bands of the roof, the name over the shop, the displays of the pumps, and the board with the prices without its digits. */
  function boards(i, j, H) {
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [];
    for (const s of own(i, j).filter((q) => !q.there)) {
      const y = H(s.x, s.z) + KERB, c = Math.cos(s.a), n = Math.sin(s.a), R = [c, n], [L, W, high, thick] = ROOF;
      /** r: the right hand of whoever reads it; e: along the street or against it. */
      const put = (key, w, h, draw, u, v, up, r, hw, hh, lit, gap) => { const [x, z] = s.at(u, v); out.push({ key: `fuel ${key}`, w, h, draw, x: x - ox, y: y + up, z: z - oz, r, hw, hh, lit, gap }); };
      const [tu, tv] = s.post, ty = H(...s.at(tu, tv)) + KERB - y;
      put('post', 224, 448, (g) => paintTotem(g, 224, 448, TEAL, CREAM), tu, tv, ty + TOTEM.y, [-n, c], TOTEM.hw, TOTEM.hh, 0.45, TOTEM.thick + 0.012);
      if (!s.front) put('mast', 256, 118, (g) => paintMast(g, 256, 118), tu, tv, ty + MAST.y, [-n, c], MAST.hw, MAST.hh, 0.9, MAST.thick + 0.012);
      for (const e of [-1, 1]) for (const u of s.pumps) put('pump', 96, 64, (g) => { g.fillStyle = '#0d1512', g.fillRect(0, 0, 96, 64), g.fillStyle = '#8fd0a0', g.textAlign = 'right', g.font = type('tech', 20), coins(g, word('0,00 €', '0.00 €'), 90, 25), g.fillText(word('0,00 ΛΙΤ', '0.00 LTR'), 90, 53); }, u, e * (PUMP[1] + 0.02), 1.45, [e * R[0], e * R[1]], 0.31, 0.2, 0.7);
      if (s.front) continue;
      for (const e of [-1, 1]) {
        put('band', 1024, 56, (g) => paintBand(g, 1024, 56, NAMES.promise), 0, e * (W + 0.012), high + thick / 2, [e * R[0], e * R[1]], L, thick / 2, 0.42);
        put('side', 512, 48, (g) => paintBand(g, 512, 48), e * (L + 0.012), 0, high + thick / 2, [-e * -n, -e * c], W, thick / 2, 0.42);
      }
      const [u0, u1, v0] = s.shop, g = Math.max(H(...s.at(u0, v0)), H(...s.at(u1, v0))) + KERB - y;
      put(s.hut ? 'hut' : 'shop', 512, 40, (g) => { g.fillStyle = CREAM, g.fillRect(0, 0, 512, 40), g.fillStyle = '#22262a', g.textAlign = 'center', g.font = type('plain', 25), g.fillText(s.hut ? word('ΤΑΜΕΙΟ', 'PAY HERE') : word('ΛΑΔΙΑ · ΠΑΓΟΣ · ΚΑΦΕΣ · ΑΕΡΑΣ ΔΩΡΕΑΝ', 'OIL · ICE · COFFEE · FREE AIR'), 256, 29, 492); }, (u0 + u1) / 2, v0 - 0.515, g + 3.36, [-R[0], -R[1]], Math.min(2.75, (u1 - u0) / 2), s.hut ? 0.09 : 0.17, 0.3);
    }
    return out;
  }
  return { tend, walls, draw, build, boards };
}
