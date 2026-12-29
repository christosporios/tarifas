// Εγνατία from Πλατεία Δημοκρατίας to Σιντριβάνι, what the map cannot say: the upright signs of its hotels and upper floors, the steel posts at its corners, and the marble fountain that gave
// Σιντριβάνι its name. Where the signs and the posts are: tools/egnatia.mjs. Goes into the props, the signs and the walls of a piece, as ../athens/seafront.js does.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { type } from '../../world/letters.js';
import { POSTS, SIGNS } from './egnatia-map.js';
import { HOTELS, TRADES } from './egnatia-words.js';
import { measured } from './portraits/sold.js';

const KERB = 0.14, PLAIN = 0, STEEL = 0x4a4f53, MARBLE = 0xe9e7e0, WORN = 0xcfccc2, WATER = 0x7fa9b3, FOAM = 0xe6f1f3;
const LOW = 5.4, IN = 1.3, WIDE = 1.05; // metres: the lower end of a sign, how far from the wall it begins (past the balconies), and how wide it is
export const FOUNTAIN = [1067.3, 176.4], POOL = 3.15; // as the map has it

const mine = (list) => { const at = new Map(); for (const o of list) { const key = `${Math.floor((o[0] - X0) / CHUNK)} ${Math.floor((o[1] - Z0) / CHUNK)}`; at.has(key) ? at.get(key).push(o) : at.set(key, [o]); } return (i, j) => at.get(`${i} ${j}`) || []; };
const signs = mine(SIGNS), posts = mine(POSTS), fountain = mine([FOUNTAIN]);
/** The hotels are real ones, the other words are made up: none of those on a front that the photographs show. */
const hung = (i, j) => signs(i, j).filter(([x, z, , , n]) => n < 100 || !measured(x, z));

// ------------------------------------------------------------------ its trees
/** The middle of the street, and how far from it the trees of its pavements stand, in metres. */
const MIDDLE = [[-488, -899], [-309, -788], [-172, -692], [-39, -602], [108, -500], [312, -363], [527, -214], [725, -81], [913, 44], [1070, 158]], PAVEMENT = 19;
const PRIVET = 8, SMALL_ONES = [0, 1, PRIVET]; // kinds of trees: props.js. The map calls most of them mulberries
export const along = (x, z) => MIDDLE.slice(1).some(([bx, bz], k) => { const [ax, az] = MIDDLE[k], u = bx - ax, v = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * u + (z - az) * v) / (u * u + v * v))); return Math.hypot(ax + t * u - x, az + t * v - z) < PAVEMENT; });
/** The photographs show old evergreens all along it, dense and dark, that close over the pavement and leave the shops free below: the largest privets there are, not the light mulberries and bitter oranges of other streets. */
export function tend(c) {
  const T = c.s.trees;
  for (let k = 0; k < (T?.length || 0); k += 4) if (SMALL_ONES.includes(T[k + 2]) && along(c.ox + T[k] / 50, c.oz + T[k + 1] / 50)) (T[k + 2] = PRIVET), (T[k + 3] = 118 + ((T[k] + T[k + 1]) & 15) * 2);
}

// ------------------------------------------------------------------ the signs
/** back, letters, and how strongly it glows: pale plastic less than letters on a dark one. */
const NEON = [['#14182a', '#ff5a4a'], ['#101f3d', '#ffffff'], ['#5b1524', '#ffe2b0'], ['#0f2f2c', '#8ff0c8'], ['#1a1a1d', '#7cc4ff'], ['#8c1c22', '#ffffff']];
const BOXES = [['#f4f3ee', '#b3202a'], ['#1c3f8f', '#ffffff'], ['#f1c21b', '#20242a'], ['#f4f3ee', '#1c3f8f'], ['#0b7f45', '#ffffff'], ['#b3202a', '#ffffff'], ['#20242a', '#e6c26c'], ['#cf5f1a', '#ffffff'], ['#f1ead8', '#5a3a1e'], ['#0d5f66', '#ffffff']];
const FACES = ['tight', 'plain', 'slab', 'round', 'soft'];
const said = (n) => (n < 100 ? [HOTELS[n][0], true] : [TRADES[Math.floor(n / 100) - 1][2][n % 100], false]);

/** One of them, w by h: the letters one below the other, or a long name turned on its side. */
function paint(g, w, h, n) {
  const [word, hotel] = said(n), [back, ink] = hotel ? NEON[n % NEON.length] : BOXES[(n * 7) % BOXES.length], face = hotel ? ['tight', 'didot', 'slab'][n % 3] : FACES[n % FACES.length];
  (g.fillStyle = back), g.fillRect(0, 0, w, h), (g.strokeStyle = g.fillStyle = ink), (g.lineWidth = 2.5), g.strokeRect(4, 4, w - 8, h - 8);
  (g.textAlign = 'center'), (g.textBaseline = 'middle');
  let top = 12;
  if (hotel) {
    // what it is, over a line, with the name below
    const what = /[Α-Ω]/.test(word) ? ['ΞΕΝΟ-', 'ΔΟΧΕΙΟ'] : ['HOTEL'];
    g.font = type('plain', 15);
    what.forEach((s, k) => g.fillText(s, w / 2, 20 + k * 16, w - 14)), (top += what.length * 16 + 4), g.fillRect(10, top - 1, w - 20, 2.5), (top += 6);
  }
  const room = h - top - 10, letters = [...word];
  if (letters.length * 24 > room || word.includes(' ')) {
    g.save(), g.translate(w / 2, top + room / 2), g.rotate(-Math.PI / 2), (g.font = type(face, 42)), g.fillText(word, 0, 3, room - 8), g.restore();
  } else {
    const step = Math.min(room / letters.length, 48);
    g.font = type(face, Math.min(step * 0.98, 44));
    letters.forEach((c, k) => g.fillText(c, w / 2, top + room / 2 + (k - (letters.length - 1) / 2) * step + 2, w - 18));
  }
  g.textBaseline = 'alphabetic';
}

export function boards(i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  return hung(i, j).map(([x, z, a, high, n]) => {
    const f = [Math.cos(a), Math.sin(a)], out = IN + WIDE / 2, h = Math.round((64 * high) / WIDE), hotel = n < 100, pale = !hotel && parseInt(BOXES[(n * 7) % BOXES.length][0].slice(3, 5), 16) > 175;
    return { key: `upright${n} ${h}`, w: 64, h, draw: (g) => paint(g, 64, h, n), x: x - ox + f[0] * out, y: H(x, z) + KERB + LOW + high / 2, z: z - oz + f[1] * out, r: f, hw: WIDE / 2, hh: high / 2, lit: hotel ? 1.5 : pale ? 0.45 : 1.05, gap: 0.1 };
  });
}

// ------------------------------------------------------------------ what is built
export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, glows = [], spots = [];
  for (const [x, z, a, high, n] of hung(i, j)) {
    // a flat case, its two arms to the wall
    const f = [Math.cos(a), Math.sin(a)], r = [-f[1], f[0]], y = H(x, z) + KERB + LOW, at = (u, up) => [x - ox + f[0] * u, y + up, z - oz + f[1] * u];
    P.box(at(IN + WIDE / 2, -0.04), f, r, WIDE / 2 + 0.03, 0.085, high + 0.08, PLAIN, STEEL);
    for (const up of [0.35, high - 0.4]) P.box(at(IN / 2, up), f, r, IN / 2, 0.025, 0.05, PLAIN, STEEL);
    if (n < 100) { const [gx, , gz] = at(IN + WIDE / 2, 0); glows.push(gx, y - 1.6, gz, 6, ...[[2.6, 0.9, 0.7], [1.6, 1.8, 2.2], [2.2, 1.6, 1], [0.9, 2.2, 1.7], [1, 1.7, 2.6], [2.4, 1.2, 1.1]][n % 6]); }
  }
  if (fine) for (const [x, z] of posts(i, j)) P.box([x - ox, H(x, z) + KERB - 0.05, z - oz], [1, 0], [0, 1], 0.045, 0.045, 0.86, PLAIN, 0x6f767b), P.box([x - ox, H(x, z) + KERB + 0.7, z - oz], [1, 0], [0, 1], 0.05, 0.05, 0.06, PLAIN, 0xdfe2e3);
  for (const [x, z] of fountain(i, j)) flow(P, x - ox, H(x, z) + KERB, z - oz, fine), spots.push(x, z, POOL + 0.3), glows.push(x - ox + 2.2, H(x, z) + 0.6, z - oz + 1.2, 5, 2, 2.2, 2.3, x - ox - 2.2, H(x, z) + 0.6, z - oz - 1.2, 5, 2, 2.2, 2.3);
  return { glows, spots };
}

/** The Hamidiye fountain of 1889, put up again in 1977: in a round pool three half-round troughs of white marble with scrolls between them, lions' heads that pour, and over them an obelisk. */
function flow(P, x, y, z, fine) {
  const face = (a, b, c, d, n, col) => {
    // corners that run round the wrong way are turned
    const u = b.map((v, k) => v - a[k]), v = c.map((q, k) => q - a[k]), side = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2];
    side < 0 ? P.quad(d, c, b, a, n, PLAIN, col) : P.quad(a, b, c, d, n, PLAIN, col);
  };
  /** Turned round an upright line: [radius, height] from the foot to the top. from, to: how far round. */
  const turned = (cx, cz, line, n, col, from = 0, to = Math.PI * 2) => {
    for (let k = 0; k < n; k++) {
      const [a, b] = [k, k + 1].map((q) => from + ((to - from) * q) / n), m = (a + b) / 2;
      for (let q = 1; q < line.length; q++) {
        const [[r0, h0], [r1, h1]] = [line[q - 1], line[q]], l = Math.hypot(r1 - r0, h1 - h0) || 1, out = (h1 - h0) / l, up = (r0 - r1) / l, p = (t, r, h) => [cx + Math.cos(t) * r, y + h, cz + Math.sin(t) * r];
        face(p(a, r0, h0), p(b, r0, h0), p(b, r1, h1), p(a, r1, h1), [Math.cos(m) * out, up, Math.sin(m) * out], col);
      }
    }
  };
  const N = fine ? 28 : 16, third = (Math.PI * 2) / 3, turn = 0.6;
  turned(x, z, [[POOL, -0.2], [POOL, 0.42], [POOL + 0.06, 0.46], [POOL + 0.06, 0.56], [POOL - 0.34, 0.56], [POOL - 0.34, 0.3]], N, MARBLE), turned(x, z, [[POOL - 0.3, 0.38], [0, 0.38]], N, WATER);
  turned(x, z, [[1.3, 0.3], [1.3, 0.62], [1.18, 0.7], [0, 0.7]], fine ? 24 : 12, WORN);
  for (let k = 0; k < 3; k++) {
    const a = turn + k * third, c = [Math.cos(a), Math.sin(a)], cx = x + c[0] * 0.62, cz = z + c[1] * 0.62, half = Math.PI / 2 + 0.25, m = fine ? 12 : 7;
    turned(cx, cz, [[0.3, 0.7], [0.42, 0.95], [0.84, 1.3], [0.92, 1.42], [0.92, 1.56], [0.8, 1.56], [0.8, 1.48]], m, MARBLE, a - half, a + half), turned(cx, cz, [[0.82, 1.5], [0, 1.5]], m, WATER, a - half, a + half);
    // the lion pours into the trough, and the trough into the pool
    const r = [-c[1], c[0]], p = (u, v, h) => [x + c[0] * u + r[0] * v, y + h, z + c[1] * u + r[1] * v];
    P.box(p(0.66, 0, 1.98), r, c, 0.13, 0.1, 0.26, PLAIN, WORN);
    for (const [u0, h0, u1, h1, u2, h2, w] of [[0.76, 2.06, 0.98, 1.92, 1.06, 1.5, 0.035], [1.54, 1.55, 1.74, 1.3, 1.8, 0.4, 0.13]]) for (const s of [1, -1]) face(p(u0, -w, h0), p(u0, w, h0), p(u1, w, h1), p(u1, -w, h1), [c[0] * 0.5 * s, 0.86 * s, c[1] * 0.5 * s], FOAM), face(p(u1, -w, h1), p(u1, w, h1), p(u2, w, h2), p(u2, -w, h2), [c[0] * s, 0, c[1] * s], FOAM);
    // a scroll between two troughs, wide below and rolled in at the top
    const b = a + third / 2, d = [Math.cos(b), Math.sin(b)], e = [-d[1], d[0]], q = (u, h) => [x + d[0] * u, y + h, z + d[1] * u];
    P.box(q(0.82, 0.7), e, d, 0.17, 0.36, 0.42, PLAIN, MARBLE), P.box(q(0.74, 1.12), e, d, 0.14, 0.24, 0.5, PLAIN, MARBLE), P.box(q(0.7, 1.62), e, d, 0.13, 0.17, 0.42, PLAIN, MARBLE), P.box(q(0.76, 2.04), e, d, 0.15, 0.24, 0.3, PLAIN, WORN);
  }
  turned(x, z, [[0.6, 0.7], [0.6, 2.36], [0.78, 2.5], [0.78, 2.62], [0.56, 2.7], [0.5, 3.0], [0.6, 3.08], [0.6, 3.2], [0, 3.2]], fine ? 18 : 9, MARBLE);
  // the wreath with its ribbon
  if (fine) turned(x, z, [[0.53, 2.78], [0.6, 2.84], [0.6, 2.9], [0.53, 2.96]], 18, WORN);
  const side = [[0.33, 3.2], [0.33, 3.42], [0.27, 3.42], [0.17, 5.85], [0, 6.15]].map(([r, h]) => [r * Math.SQRT2, h]);
  turned(x, z, side, 4, MARBLE, turn + Math.PI / 4, turn + Math.PI / 4 + Math.PI * 2);
}

/** Nobody drives through the fountain. */
export const walls = (i, j) => fountain(i, j).flatMap(([x, z]) => Array.from({ length: 8 }, (_, k) => [k, k + 1].flatMap((q) => [x + Math.cos((q * Math.PI) / 4) * POOL, z + Math.sin((q * Math.PI) / 4) * POOL])));
