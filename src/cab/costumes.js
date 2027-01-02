// What the rare passengers of Athens wear and carry: a tin of feta, a turban, a foil blanket, a raincoat with its hood up, a coat with a cigar. Who wears what is in LOOKS (guests.js). Those of London have theirs in costumes-london.js.
// Numbers count from between the eyes: x forward, y up, z right. In the mirror they are seen from the front, down to about a hand's width under the chin.
import * as THREE from 'three';
import { SMALL } from '../level.js';
import { C, GLOW, METAL, MIDDLE, PROP, V, dirIn, glassIn, inHand, ink, lathe, lerp, paint, pipe, place, skinAt, slab, sm, through, write } from './shapes.js';

const CUFF = 9, TAU = Math.PI * 2;
const GOLD = METAL(0xe0a83c), STEEL = METAL(0xc9ccd0), WHITE = C(0xf3f1ea), BLACK = C(0x0b0b0d);
export const at0 = new THREE.Matrix4(), move = (m, x, y, z) => m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)), roll = (m, a) => m.clone().multiply(new THREE.Matrix4().makeRotationZ(a));
/** A wrinkle in something, the same for the same place. */
const crease = ({ x, y, z }) => { const s = Math.sin(Math.round(x * 2e3) * 12.9898 + Math.round(y * 2e3) * 78.233 + Math.round(z * 2e3) * 37.719) * 43758.5453; return s - Math.floor(s); };
/** A tin or a box: rows of [height, half its width, half its depth, colour, dull], with round corners. */
export function box(out, m, rows, round = 6, n = 36, o = {}) {
  const e = 2 / round, k = (c) => Math.sign(c) * Math.abs(c) ** e;
  out.grid(out.smooth(rows.map(([h, a, b, c, dull = 0.4]) => Array.from({ length: n + 1 }, (_, i) => { const w = (i / n) * TAU + 0.01; return { p: V(k(Math.cos(w)) * a, h, k(Math.sin(w)) * b).applyMatrix4(m).toArray(), part: [PROP + dull * 0.9, ...paint(c)] }; }))), false, o.along ?? 0, o.lift ?? 1);
}

// ---------------------------------------------------------------- in the left hand
export const THINGS = {
  /** What a reporter says everything into. */
  mic(out, G) {
    const m = roll(glassIn(G), -0.16), foam = C(0xc21f24);
    lathe(out, m, [[-0.055, 0.001, BLACK, 0.4], [-0.055, 0.0095, BLACK, 0.4], [0.03, 0.0115, BLACK, 0.4], [0.098, 0.0135, BLACK, 0.4], [0.150, 0.0135, BLACK, 0.4]], 14);
    box(out, m, [[0.098, 0.010, 0.010, WHITE], [0.098, 0.0235, 0.0235, WHITE], [0.108, 0.0245, 0.0245, WHITE], [0.1085, 0.0245, 0.0245, foam], [0.120, 0.0245, 0.0245, foam], [0.1205, 0.0245, 0.0245, WHITE], [0.133, 0.0235, 0.0235, WHITE], [0.133, 0.010, 0.010, WHITE]], 7, 28);
    const mid = 0.170, R = 0.037, N = 14;
    lathe(out, m, Array.from({ length: N + 1 }, (_, i) => { const a = lerp(-1.25, 1.57, i / N), k = i % 2 ? 1 : 0.985; return [mid + Math.sin(a) * R * k, Math.max(0.0005, Math.cos(a) * R * k * 0.94), foam, 1]; }), 24);
  },
  /** For the last kilometres. */
  banana(out, G) {
    const m = roll(glassIn(G), -0.10), skin = C(0xf0b90f), flesh = C(0xf6e7bd), inside = C(0xe9d594), bend = (t) => [0.075 * (t - 0.35) ** 2 - 0.008, lerp(-0.040, 0.212, t), 0];
    pipe(out, m, Array.from({ length: 12 }, (_, i) => bend(i / 17)), (i) => 0.0175 * Math.min(1, 0.42 + i * 0.22), (i) => (i ? skin : C(0x4a3a12)), 6, 0.45);
    pipe(out, m, Array.from({ length: 12 }, (_, i) => bend(lerp(0.58, 1, i / 11))), (i) => (i === 11 ? 0.0008 : i > 8 ? [0.0155, 0.0128, 0.011][i - 9] : 0.0158), (i) => (i > 9 ? inside : flesh), 12, 0.7);
    for (let k = 0; k < 4; k++) { // the peel hangs down over the hand
      const w = 0.5 + (k / 4) * TAU, [x0, y0] = bend(0.66), o = V(Math.cos(w), 0, Math.sin(w)), s = V(-Math.sin(w), 0, Math.cos(w));
      for (const [c, d] of [[skin, 0], [inside, -0.0012]]) out.grid(out.smooth(Array.from({ length: 9 }, (_, i) => { const t = i / 8, far = 0.0165 + 0.046 * Math.sin(t * 1.75) + d * Math.cos(t * 2.6), p = V(x0, y0 + 0.018 * Math.sin(t * 2.2) - 0.078 * t * t + d * Math.sin(t * 2.6), 0).addScaledVector(o, far), h = 0.0150 * (1 - t ** 3) + 0.0008; return [-1, -0.4, 0.4, 1].map((e) => ({ p: p.clone().addScaledVector(s, (d ? 1 : -1) * e * h).addScaledVector(o, -0.0075 * e * e * (1 - 0.6 * t)).add(V(0, -0.006 * e * e * t, 0)).applyMatrix4(m).toArray(), part: [PROP + 0.45, ...paint(c)] })); })), false, 0, 1);
    }
  },
  /** Blue card with an elastic band, and nothing in it yet but one sheet. */
  folder(out, G) {
    const m = roll(place(inHand(G, [0.082, 0.072, 0.0165]), dirIn(G, [1, 0, 0]), dirIn(G, [0, 1, 0])), 0.10), page = move(m, -0.058, 0.066, 0), blue = C(0x2458a6), dark = C(0x15366b), white = C(0xf4f2ec);
    slab(out, page, [0.108, 0.150, 0.006], 0.006, blue, blue, [0.35, 0.35]);
    slab(out, move(page, 0.004, 0.006, 0), [0.104, 0.147, 0.003], 0.003, white, white, [0.6, 0.6]);
    slab(out, move(page, 0.086, 0, 0), [0.0035, 0.1505, 0.0085], 0.002, dark, dark, [0.5, 0.5]);
    slab(out, move(page, -0.012, 0.070, 0), [0.050, 0.022, 0.0075], 0.003, white, white, [0.7, 0.7]);
  },
  /** Halloumi, folded over as it comes out of the whey, in a clear wrapping. The label is on the side that the driver sees in the mirror. */
  halloumi(out, G) {
    const m = roll(place(inHand(G, [0.082, 0.072, 0.0165]), dirIn(G, [1, 0, 0]), dirIn(G, [0, 1, 0])), 0.08), T = move(m, 0.016, 0.030, -0.006), cheese = C(0xefe3c2), green = C(0x1f6b3a), o = { lift: 1 };
    for (const [y, z, tall] of [[0, 0.0100, 0.046], [-0.003, -0.0080, 0.043]]) slab(out, move(T, 0, y, z), [0.0400, tall, 0.0175], 0.017, cheese, cheese, [0.16, 0.16]);
    slab(out, move(T, 0, -0.002, -0.0167), [0.0400, 0.0150, 0.0024], 0.002, green, green, [0.3, 0.3]);
    const front = (u, v, k = 0) => [V(-u, v, -0.0183 - k * 0.0005).applyMatrix4(T), V(0, 0, -1).transformDirection(T)];
    write(out, 'ΧΑΛΛΟΥΜΙ', [-0.0325, -0.0080], [0.0064, 0.0120, 0.0019], 0.00095, front, WHITE, 0.5, o);
  },
  /** The son's life so far, in a plastic sleeve. There is room on the page. */
  cv(out, G) {
    const m = roll(place(inHand(G, [0.082, 0.072, 0.0165]), dirIn(G, [1, 0, 0]), dirIn(G, [0, 1, 0])), 0.10), page = move(m, -0.058, 0.066, 0), pen = C(0x23252b), grey = C(0x8d9097), o = { lift: 1 };
    slab(out, page, [0.090, 0.124, 0.0032], 0.004, WHITE, WHITE, [0.12, 0.12]);
    const front = (u, v, k = 0) => [V(-u, v, -0.0022 - k * 0.0005).applyMatrix4(page), V(0, 0, -1).transformDirection(page)], on = (pts, half, c, k = 0) => ink(out, pts, half, (u, v) => front(u, v, k), c, 0.5, o); // u to the right for whoever reads it
    on([[-0.078, 0.078], [-0.030, 0.078]], 0.030, C(0x9fb8cf)); // his picture, from when he had hair
    on([[-0.067, 0.0555], [-0.041, 0.0555]], 0.0065, C(0x2b3550), 1), on([[-0.0605, 0.076], [-0.0475, 0.076]], 0.0125, C(0xd9a27c), 2), on([[-0.0625, 0.0895], [-0.0455, 0.0895]], 0.0045, C(0x2a1a10), 3);
    write(out, 'ΒΙΟΓΡΑΦΙΚΟ', [-0.018, 0.090], [0.0066, 0.0125, 0.0024], 0.00085, front, pen, 0.5, o);
    for (const [y, a, b, h, c] of [[0.080, -0.018, 0.048, 0.0026, grey], [0.070, -0.018, 0.056, 0.0026, grey], [0.034, -0.078, -0.020, 0.0036, C(0x1f5fae)], [0.020, -0.078, 0.066, 0.0024, grey], [-0.014, -0.078, 0.004, 0.0036, C(0x1f5fae)], [-0.028, -0.078, 0.020, 0.0024, grey]]) on([[a, y], [b, y]], h, c);
  },
  /** Everything that will happen, on one screen. */
  chart(out, G) {
    const m = roll(place(inHand(G, [0.082, 0.072, 0.0165]), dirIn(G, [1, 0, 0]), dirIn(G, [0, 1, 0])), 0.06), T = move(m, -0.046, 0.050, 0), o = { lift: 1 };
    slab(out, T, [0.086, 0.110, 0.008], 0.010, BLACK, GOLD, [0.3, 0.2]);
    slab(out, move(T, 0, 0, -0.0045), [0.079, 0.103, 0.0016], 0.006, C(0x0d0a2a), C(0x140d3f), [0.1, 0.1], [PROP, GLOW]);
    const front = (u, v) => [V(-u, v, -0.0062).applyMatrix4(T), V(0, 0, -1).transformDirection(T)], y0 = 0.018, on = (pts, half, c) => ink(out, pts, half, front, c, 0.1, { ...o, slot: GLOW });
    const round = (r, n = 40) => Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * TAU) * r, y0 + Math.sin((i / n) * TAU) * r]), gold = C(0xffc65a), ray = (a, r) => [Math.cos(a) * r, y0 + Math.sin(a) * r];
    on(round(0.070), 0.0017, gold), on(round(0.053), 0.0012, gold), on(round(0.021, 20), 0.0012, gold);
    for (let i = 0; i < 12; i++) on([ray((i / 12) * TAU, 0.053), ray((i / 12) * TAU, 0.070)], 0.0010, gold);
    const stars = [0.3, 1.5, 2.2, 3.4, 4.1, 5.4].map((a) => ray(a, 0.052));
    for (const [a, b, c] of [[0, 2, 0xff5a7a], [2, 4, 0xff5a7a], [4, 0, 0xff5a7a], [1, 3, 0x56c8ff], [3, 5, 0x56c8ff], [1, 5, 0x56c8ff], [0, 3, 0x7dffa0]]) on([stars[a], stars[b]], 0.0011, C(c));
    stars.forEach(([u, v], i) => on([[u - 0.0045, v], [u + 0.0045, v]], 0.0045, C([0xfff2c0, 0xff8a3a, 0xf7e04a, 0xb69cff, 0x7fe0ff, 0xff6a6a][i])));
    on([[-0.055, -0.072], [0.055, -0.072]], 0.0034, C(0xffffff)), on([[-0.038, -0.085], [0.038, -0.085]], 0.0022, C(0xb9b2e6));
  },
  /** The price of everything, face down since this morning. */
  mobile(out, G) {
    const m = place(inHand(G, [0.082, 0.072, 0.0165]), dirIn(G, [1, 0, 0]), dirIn(G, [0, 1, 0])), back = C(0x1b1c20), flat = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
    slab(out, m, [0.0365, 0.077, 0.0085], 0.010, BLACK, back, [0.05, 0.4]);
    for (const y of [0.060, 0.042]) lathe(out, move(m, 0.022, y, -0.005).multiply(flat), [[0, 0.0075, back, 0.2], [0.0022, 0.0072, back, 0.2], [0.0023, 0.0056, BLACK, 0.03], [0.0018, 0.0001, BLACK, 0.03]], 14);
  },
  /** One for the players, one for the referees' committee. */
  phones(out, G) {
    const m = place(inHand(G, [0.082, 0.072, 0.0165]), dirIn(G, [1, 0, 0]), dirIn(G, [0, 1, 0]));
    [[-0.16, -0.008, 0, METAL(0xd9a94e), BLACK], [0.30, 0.014, 0.012, C(0xb5121b), BLACK]].forEach(([turn, x, z, back, ring]) => {
      const P = roll(move(m, x, 0.004, z), turn), flat = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
      slab(out, P, [0.0385, 0.081, 0.0095], 0.010, BLACK, back, [0.05, 0.22]);
      slab(out, move(P, 0.017, 0.054, -0.0055), [0.0175, 0.0195, 0.004], 0.007, back, back);
      for (const [u, v] of [[0.0095, 0.062], [0.0095, 0.046], [0.0245, 0.054]]) lathe(out, move(P, u, v, -0.0072).multiply(flat), [[0, 0.0070, ring, 0.15], [0.0025, 0.0068, ring, 0.15], [0.0026, 0.0054, BLACK, 0.03], [0.0022, 0.0001, BLACK, 0.03]], 14);
    });
  },
};

// ---------------------------------------------------------------- on the head
/** A place on the head, so far round from the front, as high as el says, and h above the skin. */
export const onHead = (reach, a, el, h) => { const d = V(Math.cos(el) * Math.cos(a), Math.sin(el), Math.cos(el) * Math.sin(a)); return d.multiplyScalar(reach(d) + h).add(MIDDLE); };
/** How high up the head is so high. */
export function upTo(reach, a, y, h = 0) { let lo = -1.3, hi = 1.5; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (onHead(reach, a, m, h).y < y) lo = m; else hi = m; } return (lo + hi) / 2; }
/** A net over the head: from row 0, at the height that edge gives for each direction, up to the top. cell: (t, a) gives how high it stands above the skin, and what it is made of. */
export function cover(out, reach, edge, rows, cols, cell, o = {}) {
  const el0 = Array.from({ length: cols + 1 }, (_, c) => upTo(reach, (c / cols) * TAU, edge((c / cols) * TAU)));
  out.grid(out.smooth(Array.from({ length: rows + 1 }, (_, r) => el0.map((e, c) => { const a = (c / cols) * TAU, t = r / rows, [h, part, by] = cell(t, a); return { p: onHead(reach, a, lerp(e, 1.5707, t), h).add(by || V()).toArray(), part }; }))), false, o.along ?? 1);
}
export const front = (a) => Math.cos(a) * 0.5 + 0.5; // 1 before the face, 0 at the back of the head
/** The cap one takes off before a minister. */
function cap(out, reach, colour) {
  const wool = (k, w) => [CUFF, k, 2, w];
  cover(out, reach, (a) => lerp(0.018, 0.058, front(a)), 12, 40, (t, a) => {
    const full = sm(0, 0.28, t), seam = 0.0016 * Math.abs(Math.sin(a * 4)) * full;
    return [t < 0.02 ? 0.006 : 0.014 + 0.016 * full * (0.6 + 0.4 * front(a)) - seam, wool(0.75 + 0.25 * full, 0), V(0.012 * full * sm(1, 0.4, t), -0.010 * sm(0.55, 1, t), 0)];
  });
  const rim = Array.from({ length: 25 }, (_, i) => lerp(-1.02, 1.02, i / 24)), rows = [[0, 0.004], [0.4, 0.003], [0.8, 0.002], [1, 0], [1, -0.004], [0.8, -0.003], [0.4, -0.002], [0, 0]];
  out.grid(out.smooth(rows.map(([k, up]) => rim.map((a) => { const p = onHead(reach, a, upTo(reach, a, lerp(0.018, 0.058, front(a))), 0.010), far = 0.050 * k * Math.cos(a * 1.35) ** 0.7; return { p: p.add(V(far, up - 0.018 * k * k, 0)).toArray(), part: wool(up < -0.001 ? 0.5 : 1, 0) }; }))), false, 1);
}
/** How low a turban comes, by how far round from the front. */
export const BRIM = (a) => lerp(-0.012, 0.046, front(a) ** 0.7);
/** Four metres of cloth, a stone in front, and under it all that is going to happen. */
function turban(out, reach) {
  const edge = BRIM, winds = 5.6, shift = (a) => { const s = a > Math.PI ? -1 : 1, side = s > 0 ? a : TAU - a; return s * 0.25 - (1 - side / Math.PI) * (s > 0 ? 1.9 : 1.6); };
  const high = (t, a) => 0.012 + 0.036 * sm(0, 0.35, t) + 0.004 * sm(0.45, 1, t) - 0.004 * front(a) * sm(0.4, 0, t);
  cover(out, reach, edge, 34, 76, (t, a) => { const fold = Math.abs(Math.sin((t * winds + shift(a)) * Math.PI)) ** 0.55; return [t === 0 ? 0.003 : high(t, a) + 0.010 * fold, [CUFF, 0.35 + 0.65 * fold, 2, 0]]; });
  for (const k of [-1, 1, 3]) for (const s of [-1, 1]) { // between two turns, gold
    const pts = [];
    for (let i = 1; i < 34; i++) { const a = s > 0 ? (i / 34) * Math.PI : TAU - (i / 34) * Math.PI, t = (k - shift(a)) / winds; if (t > 0.03 && t < 0.93) pts.push(onHead(reach, a, lerp(upTo(reach, a, edge(a)), 1.5707, t), high(t, a) + 0.004).toArray()); }
    if (pts.length > 3) pipe(out, at0, pts, 0.0027, GOLD, 6, 0.15, PROP, { lift: 0, along: 1 });
  }
  const p = onHead(reach, 0, upTo(reach, 0, 0.078), 0.050), m = place(p, V(0, 0, -1), V(1, 0.25, 0)), o = { lift: 0, along: 1 };
  lathe(out, m, [[-0.004, 0.021, GOLD, 0.2], [0.004, 0.021, GOLD, 0.2], [0.006, 0.018, GOLD, 0.2], [0.005, 0.0155, GOLD, 0.2]], 22, PROP, o);
  lathe(out, m, [[0.004, 0.0155, C(0x0a7a4a), 0.02], [0.009, 0.0135, C(0x0f9a5e), 0.02], [0.0125, 0.0075, C(0x16b871), 0.02], [0.013, 0.0003, C(0x16b871), 0.02]], 10, PROP, o);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; lathe(out, move(m, Math.cos(a) * 0.024, 0.001, Math.sin(a) * 0.024), [[-0.002, 0.0036, WHITE, 0.15], [0.002, 0.0034, WHITE, 0.15], [0.004, 0.0003, WHITE, 0.15]], 8, PROP, o); }
}
/** Rings that a parrot could sit in. */
function hoops(out, r) {
  for (const s of [-1, 1]) pipe(out, place(V(-0.080, -0.043 - r, s * 0.0855), V(1, 0, s * 0.35), V(0, 1, 0)), Array.from({ length: 31 }, (_, i) => [Math.sin((i / 30) * TAU) * r, Math.cos((i / 30) * TAU) * r, 0]), 0.0028, GOLD, 7, 0.15, PROP, { lift: 0, along: 1 });
}
/** Against the sweat of the way from the door to the taxi. */
function band(out, reach) {
  const blue = C(0x1657b8), rows = [[0, 0.010], [0.001, 0.0165], [0.25, 0.0175], [0.26, 0.0175], [0.5, 0.0178], [0.74, 0.0175], [0.75, 0.0175], [0.999, 0.0165], [1, 0.010]];
  out.grid(out.smooth(rows.map(([t, h], r) => Array.from({ length: 49 }, (_, c) => { const a = (c / 48) * TAU, y = lerp(0.006, 0.048, front(a)) + t * 0.030; return { p: onHead(reach, a, upTo(reach, a, y), h - 0.006 * front(a)).toArray(), part: [PROP + 0.88, ...paint(r > 2 && r < 6 ? blue : WHITE)] }; }))), false, 1);
}
/** Up, in the cab too. The studio had promised rain. */
function hood(out) {
  const N = 46, R = 16, y0 = -0.012, wall = (v, u, thick = 0) => { // v: from the rim to the back of the head, u: from one cheek over the top to the other
    const w = lerp(-2.62, 2.62, u), low = sm(1.5, 2.6, Math.abs(w)), back = (1 - v ** 2.5) ** (1 / 2.5), k = lerp(1, back, 1 - 0.55 * low), pull = 0.0045 * Math.sin(w * 5 + v * 7) * sm(0, 0.3, v) + 0.003 * Math.sin(w * 11 - v * 5) * sm(0.1, 0.4, v);
    const wide = lerp(0.106, 0.119, sm(0, 0.35, v)) - 0.012 * low, high = lerp(0.129, 0.153, sm(0, 0.4, v)) + 0.018 * low;
    return V(lerp(0.042 - 0.030 * low, -0.215, v), y0 + Math.cos(w) * (high * k + pull - thick), Math.sin(w) * (wide * k + pull - thick));
  };
  const coat = (shade) => [CUFF, shade, 0, 0];
  out.grid(out.smooth(Array.from({ length: R + 1 }, (_, r) => Array.from({ length: N + 1 }, (_, c) => { const p = wall(r / R, c / N), low = Math.abs(c / N - 0.5) * 2; return { p: p.toArray(), part: coat(1), along: 1 - 0.75 * sm(-0.09, -0.15, p.y) * sm(0.7, 1, low) }; }))), false, 1);
  out.grid(out.smooth(Array.from({ length: 7 }, (_, r) => Array.from({ length: N + 1 }, (_, c) => ({ p: wall(0.5 - r / 12, c / N, 0.006).toArray(), part: coat(0.35) })))), false, 1); // what one sees of it from the front is its inside
  pipe(out, at0, Array.from({ length: N + 1 }, (_, c) => wall(0, c / N, 0.003).toArray()), 0.0052, out.coat, 8, 0.32, PROP, { lift: 0, along: 1 });
  for (const s of [-1, 1]) { // the strings
    const a = wall(0, s < 0 ? 0.04 : 0.96), c = through([a, a.clone().add(V(0.030, -0.030, -s * 0.012)), a.clone().add(V(0.034, -0.085, -s * 0.010))]);
    pipe(out, at0, Array.from({ length: 9 }, (_, i) => c.getPoint(i / 8).toArray()), 0.0024, WHITE, 6, 0.8, PROP, { lift: 0, along: 0.4 });
    lathe(out, move(at0, ...a.clone().add(V(0.034, -0.096, -s * 0.010)).toArray()), [[-0.006, 0.0005, BLACK, 0.3], [-0.005, 0.0045, BLACK, 0.3], [0.010, 0.0040, BLACK, 0.3], [0.012, 0.0005, BLACK, 0.3]], 8, PROP, { lift: 0, along: 0.4 });
  }
}
/** From the effort. */
function sweat(out, skin, tone) {
  for (const [z, y, k] of [[-0.044, 0.036, 1], [-0.021, 0.041, 0.8], [0.014, 0.038, 1], [0.047, 0.031, 1.1], [0.033, 0.043, 0.7], [-0.061, 0.012, 1.1], [0.060, 0.002, 1.2], [-0.057, -0.026, 1.3], [0.051, -0.036, 1.1], [-0.034, -0.079, 1], [0.022, -0.084, 0.9], [0.004, -0.018, 0.8]]) {
    const w = 0.0016 * k, long = 0.0046 * k, { near } = skin(z, y, 0.008), rows = Array.from({ length: 7 }, (_, i) => { const t = i / 6, half = w * Math.sqrt(Math.sin(Math.PI * t ** 1.6)) + 0.0001, h = y + lerp(long, -long, t), at = skin(z, h, 0.008).x; return [-1, -0.5, 0, 0.5, 1].map((e) => ({ p: [at - Math.abs(z) * 0.4 * e * Math.sign(z) * half * 8 + 0.0010 * k * (1 - e * e) * Math.sin(Math.PI * t) + 0.0002, h, z + e * half], part: [PROP, ...paint(tone)], from: near })); });
    if (near >= 0) out.grid(out.smooth(rows.map((r) => r.reverse())), false, 1);
  }
}
/** Not lit. The doctor, and the insurance of the coat. */
function cigar(out, skin) {
  const s = -1, { x, near } = skin(s * 0.017, -0.0655, 0.008), from = V(x - 0.004, -0.0655, s * 0.017), way = V(0.86, 0.10, s * 0.50).normalize(), m = place(from, V(0, 1, 0).cross(way), way), leaf = C(0x4a2812), o = { lift: 0, along: 1, from: near };
  lathe(out, m, [[0, 0.0060, leaf, 0.7], [0.008, 0.0080, leaf, 0.7], [0.030, 0.0088, leaf, 0.7], [0.0301, 0.0092, C(0xb01822), 0.3], [0.034, 0.0092, C(0xb01822), 0.3], [0.0341, 0.0093, GOLD, 0.2], [0.041, 0.0093, GOLD, 0.2], [0.0411, 0.0092, C(0xb01822), 0.3], [0.045, 0.0092, C(0xb01822), 0.3], [0.0451, 0.0090, leaf, 0.7], [0.075, 0.0090, C(0x54301a), 0.7], [0.112, 0.0086, leaf, 0.7], [0.115, 0.0078, C(0x3a1e0c), 0.8], [0.114, 0.0002, C(0x6a4526), 0.9]], 14, PROP, o);
}

// ---------------------------------------------------------------- on the body
/** The front of the clothes: the place at (u, v), u to the right for whoever looks at it, so far off them, and outwards there. */
export const chestOf = (chest, off) => (u, v) => { const f = (z, y) => chest(z, y, 0.016).x, z = -u, x = f(z, v), n = V(1, -(f(z, v + 0.012) - f(z, v - 0.012)) / 0.024, -(f(z + 0.012, v) - f(z - 0.012, v)) / 0.024).normalize(); return [V(x, v, z).addScaledVector(n, off), n]; };
/** It was in fashion at the wedding. */
function tie(out, chest) {
  const red = C(0x6d1622), gold = C(0xb98f3a), L = 34, wide = (t) => (t < 0.10 ? lerp(0.016, 0.0125, t / 0.10) : lerp(0.0115, 0.040, sm(0.10, 0.95, t)) * (t > 0.95 ? 1 - ((t - 0.95) / 0.05) * 0.98 : 1));
  const on = chestOf(chest, 0), rows = [];
  for (let i = 0; i <= L; i++) { const t = i / L, y = lerp(-0.146, -0.52, t), knot = sm(0.13, 0.05, t); rows.push([-1, -0.5, 0, 0.5, 1].map((e) => { const u = e * wide(t), [p, n] = on(u, y); return { p: p.addScaledVector(n, 0.006 + 0.011 * knot + 0.004 * (1 - e * e)).toArray(), part: [PROP + 0.55, ...paint((i + (e > 0 ? 1 : 0)) % 4 === 0 ? gold : red)] }; })); }
  out.grid(out.smooth(rows.map((r) => r.reverse())), false, 0);
}
/** Seventeen kilos, from the village, for somebody who does not know yet. */
function tin(out) {
  const m = place(V(0.235, -0.585, -0.035), V(1, 0, 0.10), V(0, 1, 0)), blue = C(0x1450a8), a = 0.112, b = 0.118, top = 0.325, label = C(0xf4f3ee);
  box(out, m, [[0, 0.001, 0.001, STEEL], [0, a, b, STEEL, 0.25], [0.004, a + 0.003, b + 0.003, STEEL, 0.25], [0.010, a, b, STEEL, 0.25], [0.030, a, b, STEEL, 0.25], [0.0302, a, b, blue, 0.3], [0.060, a, b, blue, 0.3], [0.0602, a, b, label, 0.3], [0.235, a, b, label, 0.3], [0.2352, a, b, blue, 0.3], [0.262, a, b, blue, 0.3], [0.2622, a, b, label, 0.3], [0.274, a, b, label, 0.3], [0.2742, a, b, blue, 0.3], [0.288, a, b, blue, 0.3], [0.2882, a, b, STEEL, 0.2], [top - 0.012, a, b, STEEL, 0.2], [top - 0.006, a + 0.004, b + 0.004, STEEL, 0.2], [top, a + 0.002, b + 0.002, STEEL, 0.2], [top - 0.003, a - 0.004, b - 0.004, STEEL, 0.2], [top - 0.008, a - 0.006, b - 0.006, STEEL, 0.25], [top - 0.008, 0.001, 0.001, STEEL, 0.25]], 14, 44, { lift: 0 });
  lathe(out, move(m, 0, top - 0.008, 0), [[0, 0.066, STEEL, 0.2], [0.006, 0.064, STEEL, 0.2], [0.006, 0.058, STEEL, 0.2], [0.003, 0.055, STEEL, 0.25], [0.003, 0.0005, STEEL, 0.25]], 26, PROP, { lift: 0 });
  pipe(out, move(m, 0, top - 0.004, 0), Array.from({ length: 15 }, (_, i) => { const w = (i / 14) * Math.PI; return [0.012 * Math.sin(w), 0.044 * Math.sin(w) ** 0.6, Math.cos(w) * 0.080]; }), 0.0028, STEEL, 7, 0.2, PROP, { lift: 0 });
  const face = (u, v) => [V(a + 0.0012, v, -u).applyMatrix4(m), V(1, 0, 0).transformDirection(m)];
  write(out, 'ΦΕΤΑ', [-0.092, 0.150], [0.040, 0.066, 0.008], 0.0062, face, blue, 0.4);
  // a sheep, as satisfied as those on tins are
  const S = [0.0, 0.103], dot = (u, v, r, c) => ink(out, [[S[0] + u - r, S[1] + v], [S[0] + u - r * 0.55, S[1] + v], [S[0] + u + r * 0.55, S[1] + v], [S[0] + u + r, S[1] + v]], r * 0.8, face, c, 0.4), wool = C(0xc9d6ea), dark = C(0x14264a);
  for (const u of [-0.016, -0.008, 0.012, 0.019]) ink(out, [[S[0] + u, S[1] - 0.012], [S[0] + u, S[1] - 0.031]], 0.0022, face, dark, 0.4);
  const up = (u, v) => { const [p, n] = face(u, v); return [p.addScaledVector(n, 0.0006), n]; };
  for (const [u, v, r] of [[-0.016, 0, 0.014], [0, 0.005, 0.016], [0.016, 0.001, 0.014], [0.002, -0.006, 0.016]]) ink(out, Array.from({ length: 9 }, (_, i) => { const w = lerp(-1.45, 1.45, i / 8); return [S[0] + u + Math.sin(w) * r, S[1] + v]; }), 1, (x, y) => { const k = Math.sqrt(Math.max(0, 1 - ((x - S[0] - u) / r) ** 2)) * r; return up(x, S[1] + v + Math.sign(y - S[1] - v) * k); }, wool, 0.4);
  dot(0.034, 0.008, 0.0088, dark), dot(0.026, 0.0145, 0.0042, dark);
}
/** Whoever has one of these has run, or will. */
function bib(out, chest) {
  const top = -0.180, W = 0.108, H = 0.158, U = 8, R = 9, on = chestOf(chest, 0.0085), red = C(0xd3202b), net = Array.from({ length: R + 1 }, (_, r) => Array.from({ length: U + 1 }, (_, c) => on(lerp(-W, W, c / U), top - (r / R) * H)));
  const over = (u, v) => { // on the paper, where that is flat between its corners
    const c = Math.min(U - 1e-6, Math.max(0, ((u + W) / (2 * W)) * U)), r = Math.min(R - 1e-6, Math.max(0, ((top - v) / H) * R)), i = Math.floor(r), j = Math.floor(c), mix = (k) => net[i][j][k].clone().lerp(net[i][j + 1][k], c - j).lerp(net[i + 1][j][k].clone().lerp(net[i + 1][j + 1][k], c - j), r - i), n = mix(1).normalize();
    return [mix(0).addScaledVector(n, 0.0014), n];
  };
  out.grid(net.map((row) => row.map(([p, n]) => ({ p: p.toArray(), n: n.toArray(), part: [PROP + 0.6, ...paint(WHITE)] })).reverse()), false, 0);
  const o = { step: 0.012 };
  for (const [v, h, c] of [[top - 0.016, 0.0145, C(0x1a5fc0)], [top - H + 0.009, 0.0075, red]]) ink(out, [[-W * 0.995, v], [W * 0.995, v]], h, over, c, 0.6, o);
  write(out, '8412', [-0.096, top - 0.122], [0.036, 0.076, 0.013], 0.0062, over, C(0x101218), 0.6, o);
  for (const e of [-1, 1]) for (const v of [top - 0.007, top - H + 0.006]) lathe(out, place(over(e * (W - 0.008), v)[0], V(0, 0, -1), V(1, 0, 0)), [[0, 0.0045, STEEL, 0.2], [0.002, 0.0040, STEEL, 0.2], [0.003, 0.0003, STEEL, 0.2]], 8, PROP, { lift: 0 });
}
/** It keeps the warmth in, and makes a noise like crisps. */
function foil(out, P, N, tris, left, above, colour) {
  const keep = (i) => { const [x, y, z] = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; return y > -0.52 && x > -0.19 && (left.get(i) ?? 1) > 0.32 && above([x, y, z]) < 0.012 && (x < -0.075 || Math.abs(z) > 0.082 + 0.07 * sm(-0.18, -0.42, y)); };
  const point = (q) => { const p = V(), n = V(); for (const [i, w] of q) p.addScaledVector(V().fromArray(P, i * 3), w), n.addScaledVector(V().fromArray(N, i * 3), w); return p.addScaledVector(n.normalize(), 0.020 + 0.011 * Math.sin(p.z * 38 + p.y * 21) * Math.sin(p.y * 17 - p.x * 30) + 0.013 * crease(p)); };
  for (const [a, b, c] of tris) if ([a, b, c].every(keep)) {
    const flat = [a, b, c].map((i) => V().fromArray(P, i * 3)), small = Math.max(flat[0].distanceTo(flat[1]), flat[1].distanceTo(flat[2]), flat[2].distanceTo(flat[0])) < (SMALL ? 0.06 : 0.024), ab = [[a, 0.5], [b, 0.5]], bc = [[b, 0.5], [c, 0.5]], ca = [[c, 0.5], [a, 0.5]], A = [[a, 1]], B = [[b, 1]], D = [[c, 1]];
    for (const t of small ? [[A, B, D]] : [[A, ab, ca], [ab, B, bc], [ca, bc, D], [ab, bc, ca]]) { // each with a side of its own to the light
      const [p, q, r] = t.map(point), n = q.clone().sub(p).cross(r.clone().sub(p)).normalize(), k = 0.82 + 0.3 * crease(p), base = out.along.length;
      for (const v of [p, q, r]) out.p.push(...v), out.n.push(...n), out.part.push(PROP + 0.17, ...paint(colour, k)), out.along.push(0), out.from.push(-1);
      out.idx.push(base, base + 1, base + 2);
    }
  }
}
/** It says that he has run a kilometre in two minutes. */
function watch(out, { wrist }) {
  const W = V(0.171, -0.530, -0.1354), rest = W.clone().sub(V(-0.045, -0.455, -0.212)).normalize(), m = place(wrist.clone().addScaledVector(rest, -0.052), V(0, 1, 0).cross(rest), rest), strap = C(0xff5a1f);
  lathe(out, m, [[-0.012, 0.0405, strap, 0.6], [-0.011, 0.0445, strap, 0.6], [0.011, 0.0440, strap, 0.6], [0.012, 0.0400, strap, 0.6]], 24);
  for (const s of [1]) { const f = move(m.clone().multiply(new THREE.Matrix4().makeRotationY(0)), 0, 0, s * 0.047); slab(out, f, [0.021, 0.021, 0.010], 0.009, C(0x0c0d10), C(0x0c0d10), [0.1, 0.1]); slab(out, move(f, 0, 0, s * 0.0055), [0.016, 0.016, 0.0014], 0.005, C(0x37ff8a), C(0x37ff8a), [0.1, 0.1], [GLOW, GLOW]); }
}
/** Stars, sewn on by hand. */
function stars(out, P, N, tris, left, thick, above, r) {
  const area = [];
  let all = 0;
  for (const [a, b, c] of tris) { const A = V().fromArray(P, a * 3), k = V().fromArray(P, b * 3).sub(A).cross(V().fromArray(P, c * 3).sub(A)).length(), y = P[a * 3 + 1]; area.push((all += P[a * 3] > -0.14 && y > -0.5 && above([P[a * 3], y]) < -0.012 ? k : 0)); }
  const done = [];
  for (let i = 0; i < 700 && done.length < 58; i++) {
    const at = r() * all, T = tris[area.findIndex((v) => v >= at)], u = Math.sqrt(r()), v = r(), p = V(), n = V();
    T.forEach((q, k) => { const w = [1 - u, u * (1 - v), u * v][k]; p.addScaledVector(V().fromArray(P, q * 3), w), n.addScaledVector(V().fromArray(N, q * 3), w); });
    if (done.some((d) => d.distanceTo(p) < 0.034)) continue;
    done.push(p.clone());
    const big = lerp(0.0055, 0.0125, r() ** 1.6), g = left.get(T[0]), m = place(p.addScaledVector(n.normalize(), thick + 0.0022), V(0, 1, 0).cross(n).normalize(), n), turn = r() * 6, ring = Array.from({ length: 11 }, (_, k) => { const w = turn - (k / 10) * TAU, R = k % 2 ? big * 0.42 : big; return { p: V(Math.cos(w) * R, 0, Math.sin(w) * R).applyMatrix4(m).toArray(), n: n.toArray(), part: [PROP + 0.3, ...paint(C(0xf0bb3c))] }; });
    out.grid([ring.map((q) => ({ ...q, p: p.toArray() })), ring], false, 0, g === undefined ? 0 : sm(0.29, 0.15, g));
  }
}
/** Against the evil eye: she has seen it coming. And beads, against everything else. */
function amulet(out, chest) {
  const on = chestOf(chest, 0.011), path = (deep, wide, n) => Array.from({ length: n + 1 }, (_, i) => { const w = lerp(-1, 1, i / n); return on(w * wide * (1 - 0.12 * w * w), -0.128 - deep * (1 - w * w) ** 0.8); });
  for (const [deep, wide, n, k, c] of [[0.155, 0.086, 44, 0.0056, C(0x1b8f8a)], [0.100, 0.080, 40, 0.0048, GOLD]]) path(deep, wide, n).forEach(([p, o]) => lathe(out, place(p, V(0, 1, 0).cross(o), o), [[-k * 0.8, k * 0.6, c, 0.15], [0, k, c, 0.15], [k * 0.8, k * 0.6, c, 0.15], [k, 0.0002, c, 0.15]], 6, PROP, { lift: 0 }));
  const [p, o] = on(0, -0.312), m = place(p, V(0, 0, -1), o), eye = [[0.029, 0x0b2fa8], [0.0195, 0xf4f6f8], [0.0135, 0x58b7ec], [0.0068, 0x07080c]].map(([r, c]) => [r, C(c)]);
  eye.forEach(([r, c], i) => lathe(out, m, [[i * 0.0016, r, c, 0.03], [0.004 + i * 0.0016, r * 0.97, c, 0.03], [0.006 + i * 0.0016, r * 0.6, c, 0.03], [0.0066 + i * 0.0016, 0.0002, c, 0.03]], 24, PROP, { lift: 0 }));
}
/** One for each planet, and Pluto is on the thumb of the other hand. */
function rings(out, { close }) {
  [[0.106, 0.001, 0.002, 0.0088, 0xc01838], [0.107, 0.022, -0.0055, 0.0100, 0x15a37a], [0.107, 0.047, -0.0090, 0.0108, 0x6a34d8], [0.106, 0.081, -0.0110, 0.0112, 0x1f7fe0]].forEach(([x, y, z, r, stone], i) => {
    const at = (w, R, dx) => close(V(x + dx, y + Math.cos(w) * R, z + Math.sin(w) * R)), n = 18, o = { lift: 1 };
    out.grid(out.smooth(Array.from({ length: 7 }, (_, k) => { const q = (k / 6) * TAU; return Array.from({ length: n + 1 }, (_, c) => ({ p: at((c / n) * TAU, r + 0.0012 + Math.cos(q) * 0.0017, Math.sin(q) * 0.0026).toArray(), part: [PROP + 0.13, ...paint(GOLD)] })); })), false, 0, 1);
    const back = at(-1.45, r + 0.002, 0), up = at(-1.45, r + 0.010, 0).sub(back), m = place(back, at(-1.45, r + 0.002, 0.004).sub(back), up), k = i === 1 ? 0.0078 : 0.0062;
    lathe(out, m, [[-0.001, k + 0.0014, GOLD, 0.15], [0.0022, k + 0.0014, GOLD, 0.15], [0.0030, k, GOLD, 0.15]], 14, PROP, o);
    lathe(out, m, [[0.0026, k, C(stone), 0.02], [0.0052, k * 0.8, C(stone), 0.02], [0.0070, k * 0.4, C(stone), 0.02], [0.0074, 0.0002, C(stone), 0.02]], 12, PROP, o);
  });
}
/** Printed on a T-shirt: the mark of opencouncil.gr, a line that is drawn once, and once more turned half round. In widths of the whole, from its middle. */
const MARK = [[-0.357, -0.062], [-0.408, -0.123], [-0.453, -0.193], [-0.47, -0.273], [-0.444, -0.35], [-0.372, -0.386], [-0.289, -0.381], [-0.214, -0.349], [-0.146, -0.303], [-0.089, -0.245], [-0.047, -0.176], [-0.018, -0.099], [-0.001, -0.02], [-0.008, 0.06], [-0.032, 0.139], [-0.066, 0.213], [-0.115, 0.277], [-0.179, 0.328], [-0.251, 0.369], [-0.329, 0.39], [-0.411, 0.376], [-0.465, 0.317], [-0.469, 0.235], [-0.44, 0.159], [-0.395, 0.091], [-0.339, 0.033], [-0.274, -0.017], [-0.203, -0.057], [-0.127, -0.085], [-0.047, -0.1], [0.034, -0.101], [0.115, -0.088], [0.191, -0.061], [0.261, -0.019]];
function print(out, chest) {
  const f = (z, y) => [-1, 0, 1].reduce((sum, a) => sum + [-1, 0, 1].reduce((x, b) => x + chest(z + a * 0.012, y + b * 0.012, 0.016).x, 0), 0) / 9, on = (u, v) => [V(f(-u, v) + 0.006, v, -u), V(1, 0.15, -u * 3).normalize()], wide = 0.112, y = -0.275;
  for (const s of [1, -1]) ink(out, through(MARK.map(([u, v]) => V(u * s * wide, y + v * s * wide, 0))).getPoints(60).map((p) => [p.x, p.y]), 0.0272 * wide, on, BLACK, 0.85);
}
/** The same place on the chest without the small hollows of the net under it. */
export const even = (chest, off) => { const W = [-2, -1, 0, 1, 2], f = (z, y) => W.reduce((sum, a) => sum + W.reduce((x, b) => x + chest(z + a * 0.011, y + b * 0.011, 0.016).x, 0), 0) / 25; return chestOf((z, y) => ({ x: f(z, y) }), off); };
/** How far to each side a half zip stands open, at this height: as in the shader in passenger.js. */
export const gape = (y) => 0.0535 * Math.min(1, Math.max(0, (y + 0.252) * 10)) ** 2.6;
/** What one pulls the zips by, and the edges of the one that is open. The rest of them is painted (passenger.js), and the cloth is bound in something dark wherever it ends. */
function zipper(out, chest, P, N, cloth, thick, { under, zip: { pocket: [z, y] } }) {
  const o = { lift: 0 }, on = even(chest, 0.0035), pull = (u, v, long) => {
    const [p, n] = on(u, v), m = place(p, V(0, 0, -1), V(0, 1, -0.10).addScaledVector(n, -n.y));
    slab(out, m, [0.0042, long, 0.0026], 0.0016, STEEL, STEEL, [0.3, 0.3], [PROP, PROP], o), slab(out, move(m, 0, -0.15 * long, 0.0012), [0.0025, long * 0.62, 0.0012], 0.001, under, under, [0.6, 0.6], [PROP, PROP], o);
  };
  pull(-z, y - 0.011, 0.0095), pull(0, -0.262, 0.0115);
  for (const s of [-1, 1]) pipe(out, at0, Array.from({ length: 16 }, (_, i) => { const v = lerp(-0.256, -0.156, i / 15); return on(s * gape(v), v)[0].toArray(); }), 0.0022, under, 6, 0.8, PROP, o); // the zip, where it is open
  const sides = new Map();
  for (const t of cloth) for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], key = a < b ? `${a} ${b}` : `${b} ${a}`; sides.set(key, sides.has(key) ? null : [a, b]); }
  const next = new Map([...sides.values()].filter(Boolean));
  while (next.size) {
    const loop = [];
    for (let i = next.keys().next().value; next.has(i); ) { const to = next.get(i); next.delete(i), loop.push(i), (i = to); }
    const at = loop.map((i) => V(P[i * 3] + N[i * 3] * thick, P[i * 3 + 1] + N[i * 3 + 1] * thick, P[i * 3 + 2] + N[i * 3 + 2] * thick)), mid = at.reduce((sum, q) => sum.add(q), V(0, 0, 0)).divideScalar(at.length);
    if (loop.length < 8 || mid.y > -0.3 || mid.z < -0.1) continue; // the neck has a collar, and the left sleeve a cuff of its own: cuff() in guests.js
    const line = through([...at, at[0]]), L = at.length * 3;
    pipe(out, at0, Array.from({ length: L + 1 }, (_, i) => line.getPoint(i / L).toArray()), 0.0048, under, 7, 0.9, PROP, o);
    if (mid.z > 0.1) out.grid([1, 0.02].map((k) => at.concat([at[0]]).map((q) => ({ p: mid.clone().lerp(q, k).toArray(), n: [0, -1, 0], part: [PROP + 0.9, ...paint(under, 0.25)] }))), false, 0, 0); // one does not look into the sleeve
  }
}
/** Something that stands round the neck. at: what is round it, rows: [up, out], shade by row. */
export function round(out, collar, above, rows, part) {
  const n = collar[0].length, ring = Array.from({ length: n + 1 }, (_, c) => { const q = collar.map((row) => row[c % n]).find((q) => above(q.p) < 0) || collar.at(-1)[c % n]; return [V(...q.p), V(...q.n).setY(0).normalize()]; });
  out.grid(out.smooth(rows.map(([up, far], r) => ring.map(([p, o], c) => ({ p: p.clone().addScaledVector(o, typeof far === 'function' ? far(c / n) : far).add(V(0, up, 0)).toArray(), part: part(r, c / n) })))), false, 0.15);
}
/** From the first cup they nearly won. */
function chain(out, chest) {
  const on = chestOf(chest, 0.006), n = 60;
  pipe(out, at0, Array.from({ length: n + 1 }, (_, i) => { const w = lerp(-1, 1, i / n); return on(w * 0.050, -0.118 - 0.098 * (1 - w * w) ** 0.75)[0].toArray(); }), (i) => (i % 2 ? 0.0036 : 0.0021), GOLD, 7, 0.15, PROP, { lift: 0 });
}

/** For whoever sits in front: over the right shoulder and down to the buckle between the seats. */
function belt(out, chest) {
  const web = C(0x191a1d), L = 30, on = even(chest, 0.004), o = { lift: 0 };
  const rows = Array.from({ length: L + 1 }, (_, i) => { const t = i / L, y = lerp(-0.165, -0.565, t), u = lerp(-0.125, 0.150, t); return [-1, -0.5, 0, 0.5, 1].map((e) => ({ p: on(u + e * 0.019, y + e * 0.013)[0].toArray(), part: [PROP + 0.7, ...paint(web)] })); });
  // over the shoulder, as measured on the coat, for `chest` knows only what is in front. It ends in his back: the pillar stays where it is when he leans forward, and a strap from there would hang in the air
  const over = [[[-0.165, -0.220, 0.148], [-0.15, 0, -0.98]], [[-0.192, -0.182, 0.148], [-0.15, 0, -0.98]], [[-0.181, -0.150, 0.147], [-0.2, 0, -0.98]], [[-0.158, -0.134, 0.145], [-0.25, 0, -0.96]], [[-0.122, -0.121, 0.139], [-0.3, 0.05, -0.95]], [[-0.088, -0.135, 0.128], [-0.25, 0.35, -0.90]]]
    .map(([at, w]) => rows[0].map(({ part }, i) => ({ p: at.map((v, k) => v + w[k] * (i / 2 - 1) * 0.023), part })));
  out.grid(out.smooth([...over, ...rows].map((r) => r.reverse())), false, 0);
  slab(out, place(on(0.158, -0.575)[0], V(0, 0, 1), V(0, 1, 0)), [0.024, 0.030, 0.012], 0.005, C(0x0c0c0e), C(0x0c0c0e), [0.5, 0.5], [PROP, PROP], o);
}

/** Puts on what this one wears besides. front: the points of the face. cloth: the triangles of the clothes, thick: how thick those are. left: how far up the left sleeve. reach: how far it is to the skin of the head. above: how far above the neckline. */
export function* costume(out, who, { P, N, front: face, cloth, thick, fit, left, r, reach, collar, above, arm, dress, sleeve }) {
  const has = who.wears;
  if (!has) return;
  const near = skinAt(P, [...new Set(cloth.flat())].filter((i) => P[i * 3] > -0.12)), chest = (z, y, w) => { const q = near(z, y, w); return { x: q.near < 0 ? -0.05 : q.x + thick * fit(q.x, y) }; }, skin = skinAt(P, face);
  const DO = {
    cap: () => cap(out, reach), turban: () => turban(out, reach), band: () => band(out, reach), hood: () => ((out.coat = who.coat), hood(out)), hoops: () => hoops(out, 0.030), sweat: () => sweat(out, skin, who.drop), cigar: () => cigar(out, skin),
    tie: () => tie(out, chest), tin: () => tin(out), bib: () => bib(out, chest), foil: () => foil(out, P, N, cloth, left, above, METAL(who.foil)), watch: () => watch(out, arm), stars: () => stars(out, P, N, cloth, left, thick, above, r), amulet: () => amulet(out, chest), chain: () => chain(out, chest), print: () => print(out, chest), zipper: () => zipper(out, chest, P, N, cloth, thick, who), rings: () => rings(out, arm),
    belt: () => belt(out, chest),
    neck: () => round(out, collar, above, [[-0.030, 0.014], [-0.012, 0.021], [0.008, 0.025], [0.030, 0.027], [0.038, 0.026], [0.040, 0.023], [0.036, 0.020], [0.010, 0.016]], (r) => [CUFF, r > 5 ? 0.4 : 1, 0, 0]),
    roll: () => round(out, collar, above, [[-0.030, 0.004], [-0.004, 0.006], [0.004, 0.011], [0.020, 0.012], [0.034, 0.010], [0.037, 0.006], [0.030, 0.003]], (r) => [CUFF, 0.7 + 0.3 * (r % 2), 1, 0]),
  };
  const arms = new Set([-1, 1].flatMap((side) => [...sleeve(P, cloth, side)].filter(([, g]) => g < 0.44).map(([i]) => i))), body = skinAt(P, [...new Set(cloth.flat())].filter((i) => P[i * 3] > -0.12 && !arms.has(i))); // without the arms, which lie in front of it
  const more = dress(out, who, { chest: (z, y, w) => { const q = body(z, y, w); return { x: q.near < 0 ? -0.05 : q.x + thick * fit(q.x, y) }; }, skin, reach, collar, above, arm, r });
  for (const k of has) { yield; (DO[k] || more[k])(); }
}
