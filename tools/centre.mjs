// The buildings a taxi passes all day in the middle of town, on Panepistimiou, Stadiou, Vasilissis Sofias and round
// Kotzia square. Same table and same words as in famous.mjs, which adds these to its own.
import { ARCADE, ARCHED, ARCHES, DARK, GLASS, LOUVRE, MARBLE, NEO, OFFICE, PUNCHED, ROUGH, SHUTTERS, SLABS, SLOTS, STONE, WHITE, circle, every, grow, portico, range } from './site.mjs';
import { warMuseum } from './war-museum.mjs';

const BRONZE = 0x3d3b33, IRON = 0x55544f, BLUE = 0x2f62ae;

// ---------------------------------------------------------------- what the old houses share
/** The top of a classical house: teeth, cornice, and a parapet of little columns between posts (or a plain one). */
function crown(S, ring, h, { col = WHITE, out = 0.9, teeth = true, rail = 'balusters', post = 4.5, roof = 0xb4aca0, flood = 0.45 } = {}) {
  if (teeth) S.prism(grow(ring, out * 0.5), h - 0.95, h - 0.5, col, { pat: [SLOTS, 0.55, 0.45], from: h - 0.95, lit: 0, flood });
  S.prism(grow(ring, out), h - 0.5, h, col, { roof, flood });
  if (!rail) return;
  const holes = [grow(ring, -0.45)];
  if (rail === 'plain') return S.prism(grow(ring, 0.05), h, h + 1, col, { holes, flood });
  S.prism(grow(ring, -0.05), h, h + 1, col, { pat: [ARCHES, 0.42, 1.05], from: h + 0.05, lit: 0, holes, flood });
  S.prism(grow(ring, 0.05), h + 1, h + 1.18, col, { holes, flood });
  for (const F of S.around(ring)) if (F.L > 2.5) F.fins(0.3, F.L - 0.3, Math.max(1, Math.round(F.L / post)), 0.7, -0.5, 0.1, h, h + 1.3, col, { flood });
}
/** A small gable over a window or a door. */
function gable(F, u0, u1, v0, v1, y, h, col = WHITE) {
  F.S.prism(F.quad(u0, u1, v0, v1), y, y + h, col, { shape: 1, rh: h - 0.12, dir: ((Math.atan2(F.d[0], -F.d[1]) * 180) / Math.PI + 360) % 360, roof: col });
}
/** Lintels, or gables, over the windows that NEO draws on a storey H high from y. */
function hoods(F, bay, y, H, { peak = false, col = WHITE, from = 0, to = 99, out = 0.32, shelf } = {}) {
  const n = Math.max(1, Math.round(F.L / bay)), w = F.L / n;
  for (let k = from; k < Math.min(n, to); k++) {
    const [a, b] = [w * (k + 0.21), w * (k + 0.79)];
    F.box(a, b, -0.1, out, y + H * 0.885, y + H * 0.885 + 0.17, col);
    if (peak === true || (peak === 'turns' && k % 2)) gable(F, a, b, -0.1, out, y + H * 0.885 + 0.17, 0.5, col);
    if (shelf) balcony(F, a - 0.15, b + 0.15, y + H * 0.05, { out: shelf });
  }
}
/** A slab with an open rail round it, of iron bars or little stone columns. */
function balcony(F, u0, u1, y, { out = 0.9, stone = false, col = MARBLE } = {}) {
  F.box(u0, u1, -0.1, out, y - 0.1, y + 0.12, col);
  F.S.prism(F.quad(u0 + 0.05, u1 - 0.05, -0.1, out - 0.05), y + 0.12, y + 1.05, stone ? col : IRON, { pat: stone ? [ARCHES, 0.4, 0.95] : [SLOTS, 0.17, 1], from: y + 0.12, lit: 0, holes: [F.quad(u0 + 0.15, u1 - 0.15, 0, out - (stone ? 0.2 : 0.09))] });
}
/** One window on a wall of its own thickness, drawn by the pattern that suits it. */
function pane(F, u, w, y0, y1, kind, col, o = {}) {
  F.box(u - w / 2, u + w / 2, (o.v ?? 0) - 0.05, (o.v ?? 0) + 0.03, y0, y1, col, { pat: [kind, w, y1 - y0], ...o });
}
/** Flags hang in the still air: Greece ('gr') or Europe ('eu'). */
function flag(F, u, v, y, land = 'gr', h = 3.6) {
  F.box(u - 0.04, u + 0.04, v - 0.04, v + 0.04, y, y + h, 0xd8d8d4);
  const t = y + h - 0.1, o = { flood: 0.7 };
  F.box(u + 0.04, u + 1.05, v - 0.03, v + 0.03, t - 1.5, t, land === 'gr' ? BLUE : 0x1d3c91, o);
  if (land === 'gr') for (const k of [0.3, 0.62, 0.94]) F.box(u + 0.04, u + 1.05, v - 0.04, v + 0.04, t - k - 0.16, t - k, 0xf4f4f0, o);
  else for (const [a, b] of [[0.3, 0.4], [0.75, 0.4], [0.3, 0.95], [0.75, 0.95]]) F.box(u + a - 0.05, u + a + 0.05, v - 0.04, v + 0.04, t - b - 0.05, t - b + 0.05, 0xf2c938, o);
}
/** A real arch to look through: slanting stones round the opening and level ones above, up to `top`. */
function archway(F, u, r, v0, v1, spring, top, col, { n = 12, ring = 0.5, trim, o } = {}) {
  const at = (k) => [-r * Math.cos((Math.PI * k) / n), Math.max(0, r * Math.sin((Math.PI * k) / n))];
  for (let k = 0; k < n; k++) {
    const [[a, p], [b, q]] = [at(k), at(k + 1)], t = Math.abs(q - p) + ring;
    F.beam(u + a, spring + p, u + b, spring + q, t, v0, v1, col, o);
    F.box(u + a, u + b, v0, v1, spring + Math.max(p, q) + 0.02, top, col, o);
    if (trim) F.beam(u + a * 1.02, spring + p, u + b * 1.02, spring + q, t, v1, v1 + 0.12, trim);
  }
}

export { archway, balcony, crown, flag, gable, hoods };

// ---------------------------------------------------------------- Syntagma
/** The Athens Plaza: rows of concrete tubs in front of drawn curtains, and a blind white stair tower on the corner. */
export function plaza(S, ring) {
  const c = [-12, -108], tub = 0xc4beb2, white = 0xf2efe6, low = 5.4, H = 3.05, N = 8, top = low + N * H, A = S.face([-2.1, -83.5], [-20.6, -86.5], c), B = S.face([-24.8, -91.8], [-19.4, -125.6], c);
  S.prism(grow(ring, -0.35), 0, low, 0x2a2826, { pat: [GLASS, 1.6, 2.6], from: 0, lit: 0.95 });
  S.prism(ring, low - 0.6, top, white, { pat: [SLABS, 40, H], from: low, roof: 0xb4aca0, flood: 0.4 });
  S.prism(grow(ring, 0.1), top, top + 1.5, white, { roof: 0xb4aca0, flood: 0.5 });
  S.prism(grow(ring, -3.4), top + 1.5, top + 4.6, white, { pat: [PUNCHED, 3.7, 3.1], from: top + 1.5, roof: 0xb4aca0, lit: 0.6 });
  for (const [F, n] of [[A, 5], [B, 9]]) {
    const w = F.L / n;
    F.fins(0, F.L, n, 0.5, -0.1, 0.5, 0, top, white, { flood: 0.4 });
    for (let f = 0; f < N; f++) {
      const y = low + f * H;
      F.box(0.2, F.L - 0.2, -0.1, 0.06, y + 0.2, y + H - 0.45, 0xc08a35, { flood: 0.9 }); // curtains
      for (let k = 0; k < n; k++) {
        F.box(w * k + 0.32, w * (k + 1) - 0.32, 0, 1.25, y - 0.12, y + 0.95, tub, { flood: 0.35 });
        F.box(w * (k + 0.18), w * (k + 0.42), 0, 0.1, y + 0.9, y + H - 0.45, 0x2c3338); // a door stands open
      }
    }
  }
  for (const q of [S.face([-20.6, -86.5], [-19.7, -91], c), S.face([-19.7, -91], [-24.8, -91.8], c)]) q.box(-0.6, q.L + 0.4, -3, 0.5, 0, top + 1.5, white, { pat: [LOUVRE, 4, 0.45], flood: 0.45 });
  A.sign('ATHENS PLAZA', A.L / 2, 0.1, top + 0.75, 1.1, 0x6a675f, { serif: 1, glow: 0.8 });
}
/** The Ministry of Finance on the low side of the square: eight white bands, dark rooms between them. */
function finance(S, own) {
  const ring = own[0].rings[0], c = [-112, 8], F = S.face(ring[0], ring[1], c), L = F.L, low = 5, H = 3.32, N = 8, top = low + N * H, W = 0xf5f3ec, dark = 0x3a312b;
  S.prism(grow(ring, -0.45), 0, low, 0x232427, { pat: [GLASS, 2.2, low], from: 0, lit: 0.95 });
  S.prism(grow(ring, -1.5), low - 0.4, top, dark, { pat: [GLASS, 1.55, H], from: low + 0.9, lit: 0.35 });
  S.prism(grow(ring, 0.1), low - 0.5, low + 0.9, W, { flood: 0.4 });
  for (let f = 1; f < N; f++) {
    const y = low + f * H;
    S.prism(ring, y - 0.15, y + 0.5, W, { flood: 0.35 });
    S.prism(grow(ring, 0.12), y + 0.68, y + 0.95, W, { flood: 0.35, holes: [grow(ring, -0.3)] });
  }
  S.prism(grow(ring, 0.1), top - 0.3, top + 1.1, W, { roof: 0xb4aca0, flood: 0.4 });
  S.prism(grow(ring, -8), top + 1.1, top + 4, 0xd8d4ca, { roof: 0xb4aca0 });
  for (const E of S.around(ring)) if (E.L > 9) {
    const n = Math.round(E.L / 6.1);
    E.fins(0.6, E.L - 0.6, n, 0.95, -1.6, -0.5, low, top, 0xbdb7aa), E.fins(0.6, E.L - 0.6, n, 1.1, -0.6, 0.05, 0, low, 0xcfc9bc);
    if (E.n[0] > 0 || E.L > 15 && E.n[1] < 0) for (let f = 1; f < N; f++) E.fins(1.5, E.L - 1.5, Math.round(E.L / 4), 0.4, -0.3, 0.05, low + f * H + 0.45, low + f * H + 0.75, W);
  }
  // the blind end by Ermou street
  const E = S.face(ring[9], ring[0], c);
  E.box(0, E.L + 0.15, -4, 0.15, low - 0.5, top + 1.1, W, { pat: [SLABS, 40, 0.83], roof: 0xb4aca0, flood: 0.4 });
  F.box(-0.15, 0.7, -4, 0.15, 0, top + 1.1, W, { flood: 0.4 });
  F.box(L / 2 - 9, L / 2 + 9, 0, 0.14, low + 5 * H - 0.15, low + 5 * H + 0.95, W, { flood: 0.4 });
  F.sign('ΥΠΟΥΡΓΕΙΟ ΟΙΚΟΝΟΜΙΚΩΝ', L / 2, 0.14, low + 5 * H + 0.4, 0.85, 0x4d4a44, { glow: 0.6 });
  for (const [u, land] of [[8, 'gr'], [12.5, 'eu']]) flag(F, u, -1, top + 1.1, land, 5);
}
/** The corner of Stadiou and Karageorgi Servias: blue ribbons of glass under thin bronze shades, a blind white end. */
function corner(S, own) {
  const ring = own[0].rings[0], c = [-55, -104], W = 0xf6f4ee, low = 5.6, H = 3.35, N = 6, top = low + N * H, E = S.face(ring[3], ring[4], c);
  S.prism(grow(ring, -0.35), 0, low, 0x2a2c2e, { pat: [GLASS, 1.8, 2.7], from: 0, lit: 0.95 });
  S.prism(grow(ring, -0.35), low - 0.4, top, 0x2c4250, { pat: [GLASS, 1.5, H], from: low + 0.2, lit: 0.5 });
  for (let f = 0; f <= N; f++) {
    const y = low + f * H;
    S.prism(ring, y - 0.45, y + (f === N ? 1.2 : 0.35), W, { roof: 0xb4aca0 });
    if (f) S.prism(grow(ring, 0.95), y - 0.62, y - 0.42, 0x6b6a5f);
  }
  S.prism(grow(ring, 1.6), low - 0.7, low - 0.4, 0x5a5a52);
  S.prism(grow(ring, -4), top + 1.2, top + 4.2, W, { pat: [GLASS, 1.8, 3], roof: 0xb4aca0 });
  for (const G of S.around(ring)) if (G.L > 15 && Math.abs(G.L - E.L) > 0.2) G.fins(0.3, G.L - 0.3, Math.round(G.L / 6), 0.35, -0.5, 0.05, 0, top, W);
  E.box(0.9, E.L - 0.9, -2, 1.05, low - 0.45, top + 1.2, W, { pat: [SLABS, 2.3, 1.1], flood: 0.4, roof: 0xb4aca0 });
}

/** The Pallis mansion by Metaxas, 1911, a bookshop now: three rich floors between pilasters, and a high balustrade. */
function pallis(S, own) {
  const ring = own[0].rings[0], c = [-100, -75], F = S.face(ring[3], ring[2], c), N = S.face(ring[2], ring[1], c), W = 0xf5f0e6, A = 5.6, B = 10.9, C = 16, D = 20.4, top = 22;
  S.flood = 0.55;
  S.prism(ring, 0, A, 0xe9e3d6, { pat: [SLABS, 40, 0.7] });
  S.prism(ring, A, D, W, { roof: 0xb4aca0 });
  for (const y of [A, B]) S.prism(grow(ring, 0.3), y - 0.35, y + 0.1, WHITE);
  S.prism(grow(ring, 0.15), D, top - 0.6, WHITE);
  S.prism(grow(ring, 0.45), top - 1, top - 0.6, WHITE, { pat: [SLOTS, 0.55, 0.45], from: top - 1, lit: 0 });
  S.prism(grow(ring, 0.95), top - 0.6, top, WHITE, { roof: 0xb4aca0 });
  S.prism(grow(ring, -0.1), top, top + 2.6, WHITE, { pat: [SLOTS, 0.62, 2.6], from: top, lit: 0, holes: [grow(ring, -0.6)] });
  S.prism(grow(ring, 0.05), top + 2.4, top + 2.8, WHITE, { holes: [grow(ring, -0.65)] });
  S.prism(grow(ring, -4), top, top + 4.4, 0x2b3a40, { pat: [GLASS, 1.8, 4.4], from: top, lit: 1, roof: 0x3a3d40 });
  S.prism(grow(ring, -3), top + 4.4, top + 4.7, 0x3a3d40);
  for (const E of [F, N]) {
    // singles and pairs of windows; the middle is open, with columns
    const s = E.L / 23.9, at = [[1.95, 1], [3.95, 1], [7.4, 1], [15.4, 1], [18.9, 1], [20.9, 1]].map(([u]) => u * s), m = (11.4 * E.L) / 23.9;
    for (const u of at) {
      pane(E, u, 2.9, A + 0.3, B - 0.4, ARCHED, W), pane(E, u, 2.8, B + 0.1, C - 0.2, NEO, W), pane(E, u, 2.8, C, D, NEO, W);
      E.box(u - 0.75, u + 0.75, 0, 0.3, C - 0.65, C - 0.5, WHITE), E.box(u - 0.75, u + 0.75, 0, 0.3, D - 0.6, D - 0.45, WHITE);
      E.box(u - 0.35, u + 0.35, 0, 0.35, B - 1, B - 0.4, WHITE);
    }
    for (const [a, b] of [[at[0] - 1, at[1] + 1], [at[2] - 1.1, at[2] + 1.1], [at[3] - 1.1, at[3] + 1.1], [at[4] - 1, at[5] + 1]]) balcony(E, a, b, A + 0.5, { stone: true, out: 0.7, col: WHITE }), balcony(E, a, b, B + 0.3, { out: 0.8 }), balcony(E, a, b, C + 0.2, { out: 0.6 });
    for (const u of [0.35, 5.75, 9.05, 13.75, 17.1, 23.55].map((q) => q * s)) E.box(u - 0.42, u + 0.42, -0.1, 0.28, B + 0.1, D, WHITE), E.box(u - 0.55, u + 0.55, -0.1, 0.45, D - 0.8, D, WHITE), E.box(u - 0.5, u + 0.5, 0, 0.35, A + 0.1, B - 0.4, WHITE), E.box(u - 0.5, u + 0.5, -0.6, 0.12, top, top + 3.2, WHITE);
    E.box(m - 1.95, m + 1.95, 0, 0.05, A + 0.3, B - 0.4, W, { pat: [ARCADE, 3.9, B - A - 0.7], from: A + 0.3 });
    E.box(m - 1.35, m + 1.35, 0, 0.09, A + 0.5, B - 1.5, 0x3b3936, { pat: [GLASS, 0.9, 1.9], from: A + 0.5, lit: 1 });
    E.box(m - 1.95, m + 1.95, 0, 0.06, B + 0.1, D - 0.3, 0x3b3936, { pat: [GLASS, 1.3, 2.5], from: B + 0.1, lit: 0.8 });
    for (const [y0, y1] of [[B + 0.2, C - 0.1], [C + 0.1, D - 0.2]]) E.columns([m - 0.85, m + 0.85], 0.3, 0.17, y0, y1, WHITE, 8), E.box(m - 2.1, m + 2.1, 0, 0.5, y1 - 0.1, y1 + 0.25, WHITE);
    balcony(E, m - 2.4, m + 2.4, A + 0.5, { stone: true, out: 1.2, col: WHITE }), balcony(E, m - 2, m + 2, B + 0.3, { out: 1 }), balcony(E, m - 2, m + 2, C + 0.2, { out: 0.7 });
    E.fins(0.6, E.L - 0.6, 5, 1.1, -0.1, 0.25, 0, A - 0.3, 0xe9e3d6);
    for (let k = 0; k < 5; k++) { // shop windows
      const w = (E.L - 1.2) / 5, u = 0.6 + w * (k + 0.5);
      E.box(u - w / 2 + 0.65, u + w / 2 - 0.65, 0, 0.12, 0.2, 3.6, 0x24282b, { pat: [GLASS, 1.6, 3.4], from: 0.2, lit: 1 });
      if (k % 2 === 0) E.box(u - w / 2 + 0.65, u + w / 2 - 0.65, 0, 0.3, 3.6, 4.8, 0xe8562a, { flood: 1 });
    }
  }
  const w = (F.L - 1.2) / 5;
  for (const k of [2, 4]) F.sign('Public', 0.6 + w * (k + 0.5), 0.3, 4.2, 0.75, 0xffffff, { glow: 1 });
  const m = (11.4 * F.L) / 23.9;
  F.box(m - 2.6, m + 2.6, -0.6, 0.06, top, top + 2.8, WHITE);
  F.sign('Public', m, 0.07, top + 1.4, 1.3, 0xe8562a, { glow: 1 });
}
/** Its neighbour on the corner of Ermou: white bands of windows behind thin black lines. */
function ermou(S, own) {
  const ring = own[0].rings[0], c = [-103, -50], W = 0xf4f2ec, low = 7.6, H = 2.95, N = 7, top = low + N * H, F = S.face(ring[1], ring[0], c), G = S.face(ring[1], ring[2], c);
  S.prism(grow(ring, -0.3), 0, low, 0x26282a, { pat: [GLASS, 1.9, 3.7], from: 0, lit: 1 });
  S.prism(grow(ring, 0.5), 3.5, 4.1, 0xb8b2a6, { flood: 0.7 });
  S.prism(ring, low - 0.7, top + 0.8, W, { pat: [SLABS, 3.9, H], from: low, roof: 0xb4aca0 });
  S.prism(grow(ring, -5), top + 0.8, top + 3.6, W, { pat: [GLASS, 1.8, 2.8], from: top + 0.8, roof: 0xb4aca0 });
  for (const E of [F, G]) {
    const n = Math.round(E.L / 1.95);
    for (let f = 0; f < N; f++) E.box(0.4, E.L - 0.4, -0.2, 0.04, low + f * H + 0.95, low + f * H + 2.35, 0x33444e, { pat: [GLASS, 1.95, 1.4], from: low + f * H + 0.95, lit: 0.4 });
    E.fins(0.4, E.L - 0.4, n, 0.09, 0, 0.22, low - 0.7, top + 0.8, 0x2a2c2e);
  }
}

// ---------------------------------------------------------------- Panepistimiou and Stadiou
/** 1938: five even storeys of cream ashlar, a rusticated ground floor, and the white marble porch on Panepistimiou. */
function bankOfGreece(S, own) {
  const [ring, ...holes] = own[0].rings, F = S.face([-54.5, -349.3], [-96.4, -410.8], [-110, -350]), L = F.L, m = L / 2, bay = L / 15, wall = 0xdfd0b1;
  S.settle(range(4, L - 4, 9).map((u) => F.at(u, 1)), 0.5);
  S.prism(grow(ring, 0.3), 0, 2.5, 0xdedbd3, { pat: [PUNCHED, bay, 2.7], from: 0.1, holes, lit: 0.1 });
  S.prism(grow(ring, 0.12), 2.5, 9.4, 0xc9b592, { pat: [PUNCHED, bay, 6.9], holes, lit: 0.25 });
  S.prism(grow(ring, 0.35), 9.4, 9.85, STONE, { holes });
  S.prism(ring, 9.85, 14.6, wall, { pat: [PUNCHED, bay, 4.75], holes, lit: 0.25 });
  S.prism(ring, 14.6, 22.4, wall, { pat: [PUNCHED, bay, 3.9], holes, lit: 0.3 });
  crown(S, ring, 23.5, { col: 0xd6c39e, out: 1.4, rail: null });
  S.prism(grow(ring, -3), 23.5, 24.6, wall, { roof: 0xb4aca0, holes });
  // the porch: broad piers, two Doric columns, three bronze doors
  const M = { pat: [SLABS, 2.1, 1.05], flood: 0.5 };
  for (const s of [-1, 1]) {
    const e = (a, b) => (s < 0 ? [m - b, m - a] : [m + a, m + b]);
    F.box(...e(7, 13), -0.2, 2.5, 0, 9.2, MARBLE, M);
    F.box(...e(6.3, 8), -0.2, 2.8, 0, 9.2, MARBLE, M);
    F.box(...e(12, 13.3), -0.2, 2.8, 0, 9.2, MARBLE, M);
  }
  F.box(m - 6.4, m + 6.4, 0.1, 0.5, 0.7, 9.2, 0x8f713f, { flood: 0.6 });
  for (const u of [m - 4.4, m, m + 4.4]) {
    F.box(u - 1.25, u + 1.25, 0.45, 0.62, 0.7, 6.9, MARBLE);
    F.box(u - 0.95, u + 0.95, 0.5, 0.68, 0.7, 5.1, 0x6b4c22, { pat: [SLABS, 0.95, 0.75] });
    F.box(u - 0.95, u + 0.95, 0.5, 0.67, 5.2, 6.6, 0x2b2a26, { pat: [GLASS, 0.32, 0.35], lit: 1 });
  }
  F.columns([m - 2.25, m + 2.25], 1.95, 0.62, 0.7, 9.2, MARBLE, 16);
  F.box(m - 6.6, m + 6.6, 0, 2.9, 0, 0.7, MARBLE);
  F.steps(m - 6.6, m + 6.6, 2.9, 3, MARBLE, 0.18, 0.4);
  F.box(m - 13.5, m + 13.5, -0.2, 2.95, 9.2, 11.2, MARBLE, { flood: 0.6 });
  F.box(m - 13.9, m + 13.9, -0.2, 3.4, 11.2, 11.7, MARBLE, { flood: 0.6 });
  F.sign('ΤΡΑΠΕΖΑ ΤΗΣ ΕΛΛΑΔΟΣ', m, 2.95, 10.2, 1, 0x4f4636, { glow: 0.4 });
  flag(F, m + 4.4, 2.2, 11.7, 'eu');
  flag(F, m - 4.4, 2.2, 11.7);
  S.block(F.quad(m - 13.3, m + 13.3, -1, 3));
}

/** Boulanger, 1875: low brown wings round a yellow hall that rises in steps behind the porch; the General rides in front. */
function oldParliament(S, own) {
  S.flood = 0.45;
  const ring = own[0].rings[0].filter((p) => p[0] < -175 || p[0] > -164 || p[1] > -250), F = S.face([-144.9, -257.6], [-192.4, -265.7], [-170, -235]), L = F.L, m = 23.7, brown = 0x9a836c, ochre = 0xe2b25c, stone = 0xb5a488;
  S.settle(range(0, L, 9).map((u) => F.at(u, 2)), 0.5);
  S.prism(grow(ring, 0.18), 0, 2.9, 0xc2bcb0, { pat: [PUNCHED, 3.6, 3.2], lit: 0 });
  S.prism(grow(ring, 0.3), 2.9, 3.2, stone);
  S.prism(ring, 3.2, 8.6, brown, { pat: [SLABS, 1.7, 0.6] });
  S.prism(grow(ring, 0.5), 8.5, 9.1, stone, { roof: 0xa99c88 });
  S.prism(ring, 9.1, 10.3, ochre);
  S.prism(grow(ring, 0.12), 10.3, 10.5, stone, { roof: 0xa99c88 });
  for (const E of S.around(ring)) if (E.L > 6) {
    const n = Math.max(1, Math.round(E.L / 3.7)), w = E.L / n;
    for (let k = 0; k < n; k++) pane(E, w * (k + 0.5), 2.7, 3.9, 7.4, NEO, brown, { lit: 0.3 });
  }
  // the hall, one block behind the other
  const step = (u, v0, v1, top, col, rail = true) => {
    F.box(m - u, m + u, v0, v1, 9.4, top, col, { flood: 0.5 });
    F.box(m - u - 0.45, m + u + 0.45, v0 - 0.45, v1 + 0.45, top, top + 0.45, STONE, { roof: 0xa99c88 });
    for (const s of [m - u - 0.12, m + u - 0.65]) F.box(s, s + 0.77, v1 - 0.6, v1 + 0.14, 9.4, top, STONE);
    if (rail) F.box(m - u, m + u, v0, v1, top + 0.45, top + 1.45, 0xc99a56, { pat: [ARCHES, 0.62, 1], from: top + 0.45, lit: 0, roof: 0xa99c88 });
  };
  step(13.4, -36, -10.2, 14.4, ochre);
  step(8.9, -30, -9.3, 15.6, ochre);
  step(4.3, -16, -8.9, 16.2, 0xc98e74);
  step(11, -36, -13.5, 18.6, ochre, false);
  F.box(m - 11, m + 11, -36, -13.5, 19, 20.4, ochre, { roof: 0xa99c88 });
  F.fins(m - 10.6, m + 10.6, 7, 0.9, -13.9, -13.3, 19, 20.9, STONE);
  F.box(m - 10.4, m + 10.4, -13.6, -13.4, 16.9, 18, DARK, { pat: [GLASS, 2, 1.2] });
  for (const s of [-1, 1]) {
    pane(F, m + s * 11.2, 2.7, 10.4, 13.9, NEO, ochre, { v: -10.1 });
    pane(F, m + s * 6.6, 3, 10.6, 14.6, NEO, ochre, { v: -9.2 });
    F.box(m + s * 6.6 - 1, m + s * 6.6 + 1, -9.4, -8.9, 14.2, 14.4, STONE);
    F.box(m + s * 11.2 - 0.9, m + s * 11.2 + 0.9, -10.3, -9.8, 13.6, 13.8, STONE);
  }
  // porch and stairs
  const P = S.face(F.at(m - 10, -8.8), F.at(m + 10, -8.8), F.at(m, -20)), c = 10;
  P.box(c - 4.2, c + 4.2, 0, 0.3, 3.2, 9.6, 0x9c2323);
  P.box(c - 1.6, c + 1.6, 0.2, 0.55, 3.4, 8.2, MARBLE);
  P.box(c - 1, c + 1, 0.4, 0.62, 3.4, 7.3, 0x2a231c, { pat: [GLASS, 1, 1.3], lit: 1 });
  portico(P, c - 4.1, c + 4.1, 4, { v: 3, r: 0.43, y0: 3.4, y1: 9.4, gable: 1.9, steps: 0, inner: 0x9c2323 });
  P.box(c - 3.3, c + 3.3, 3.7, 5, 0, 3.4, MARBLE);
  P.steps(c - 3.3, c + 3.3, 5, 12, MARBLE, 0.28, 0.42);
  for (const s of [c - 4.4, c + 3.3]) {
    P.slope(s, s + 1.1, 4.9, 9.9, 0, 1.4, 1.4, MARBLE);
    P.box(s, s + 1.1, 3.6, 6.3, 0, 3.7, MARBLE);
    P.box(s, s + 1.1, 6.2, 8.2, 0, 2.5, MARBLE);
  }
  S.block(P.quad(c - 4.5, c + 4.5, 0, 10));
  flag(F, m, -9.5, 17.6);
  flag(F, 4.6, -2, 10.5);
  kolokotronis(S, S.face([-150, -275], [-158.8, -276.4], [-154, -260]));
}
/** Theodoros Kolokotronis on his horse, showing the way (Sochos, 1904). */
function kolokotronis(S, F) {
  const c = F.L / 2, box = (u0, u1, w, y0, y1, o) => F.box(c + u0, c + u1, -w, w, y0, y1, BRONZE, o), bar = (u0, y0, u1, y1, t, v0, v1) => F.beam(c + u0, y0, c + u1, y1, t, v0, v1, BRONZE);
  S.settle([F.at(c, 0), F.at(c - 2, 0), F.at(c + 2, 0)], 0.5);
  for (const [w, d, y0, y1] of [[3.1, 2.3, 0, 0.45], [2.6, 1.8, 0.45, 0.95], [2, 1.2, 0.95, 1.4], [1.75, 0.95, 1.4, 4.1], [2, 1.2, 4.1, 4.5]]) F.box(c - w, c + w, -d, d, y0, y1, MARBLE, { flood: 0.7 });
  for (const s of [-1, 1]) F.box(c - 1.15, c + 1.15, s * 0.96 - 0.03, s * 0.96 + 0.03, 1.9, 3.6, BRONZE);
  S.block(F.quad(c - 3.1, c + 3.1, -2.3, 2.3));
  const y = 4.5;
  box(-1.7, 1.7, 0.75, y, y + 0.12);
  for (const [u, r] of [[-0.75, 0.43], [0.75, 0.46]]) for (const [q, a, b] of [[r, 1.35, 2.3], [r * 0.7, 1.2, 1.4]]) S.prism(circle(...F.at(c + u, 0), q, 10), y + a, y + b, BRONZE);
  box(-0.8, 0.8, 0.4, y + 1.35, y + 2.2);
  for (const [u, v, up, w] of [[-1, 0.2, 0.7, -0.35], [-0.9, -0.24, 0.1, 0.05], [0.85, 0.24, 0.1, 0.18], [1.05, -0.24, 0.1, 0.1]]) { // legs, the near fore one lifted
    F.beam(c + u, y + 1.45, c + u + w, y + 0.7, 0.42, v - 0.15, v + 0.15, BRONZE);
    F.box(c + u + w - 0.1, c + u + w + 0.12, v - 0.11, v + 0.11, y + up, y + 0.9, BRONZE);
  }
  bar(-0.65, y + 1.6, -1.45, y + 2.55, 0.8, -0.22, 0.22);
  bar(-1.2, y + 2.85, -1.95, y + 2.2, 0.42, -0.15, 0.15);
  bar(1.1, y + 1.95, 1.6, y + 0.9, 0.3, -0.12, 0.12);
  S.prism(circle(...F.at(c + 0.05, 0), 0.42, 10), y + 2, y + 2.6, BRONZE); // the pleated kilt
  S.prism(circle(...F.at(c + 0.05, 0), 0.3, 10), y + 2.5, y + 3.35, BRONZE);
  S.prism(circle(...F.at(c + 0.02, 0), 0.17, 8), y + 3.35, y + 3.8, BRONZE);
  S.prism(circle(...F.at(c + 0.05, 0), 0.21, 8), y + 3.65, y + 3.95, BRONZE);
  box(-0.2, 0.36, 0.05, y + 3.9, y + 4.15); // crest of the helmet
  bar(-0.1, y + 3, -1.1, y + 3.3, 0.17, 0.2, 0.36);
  for (const s of [-1, 1]) F.beam(c + 0.1, y + 1.95, c - 0.25, y + 1.05, 0.34, s * 0.42 - 0.1, s * 0.42 + 0.1, BRONZE);
}

/** Schliemann's house by Ziller, 1880: two loggias of five arches one above the other, on a grey rusticated base. */
function iliou(S, own) {
  S.flood = 0.45;
  const ring = own[0].rings[0], F = S.face([54.3, -245.2], [40.4, -265.9], [57, -262]), L = F.L, m = L / 2, wall = 0xe9d8a0, w = 5.75, base = 4.2, two = 10.1, top = 15.9;
  S.settle([F.at(0, 1), F.at(m, 1), F.at(L, 1)], 0.5);
  S.prism(grow(ring, 0.3), 0, 1.3, 0xe4e1da);
  S.prism(grow(ring, 0.2), 1.3, base - 0.3, 0x96938e, { pat: [SLABS, 1.3, 0.56] });
  S.prism(grow(ring, 0.4), base - 0.3, base, WHITE);
  S.prism([F.at(0, -L), F.at(L, -L), F.at(L, -3), F.at(0, -3)], base, 14.4, wall, { pat: [NEO, 4.1, 5.1], from: base });
  for (const [y0, y1, kind] of [[base, two - 1.1, 0], [two, 14.4, 1]]) {
    for (const [a, b] of [[0, m - w], [m + w, L]]) {
      F.box(a, b, -3.2, 0, y0, y1, wall, { pat: [SLABS, 40, 0.55] });
      const u = (a + b) / 2;
      if (kind) {
        pane(F, u, 3.4, y0 + 0.1, y1, NEO, wall);
        F.box(u - 1.1, u + 1.1, 0, 0.42, y1 - 0.62, y1 - 0.44, WHITE);
        gable(F, u - 1.15, u + 1.15, 0, 0.45, y1 - 0.44, 0.44);
        balcony(F, u - 1.45, u + 1.45, y0 + 0.1, { out: 1.05 });
      } else pane(F, u, 3.6, y0 + 0.1, y1, ARCHED, wall);
      for (const p of a ? [a + 0.75, b - 1.55, b - 0.45] : [a + 0.45, a + 1.55, b - 0.75]) {
        F.box(p - 0.32, p + 0.32, -0.1, 0.16, y0, y1, WHITE);
        F.box(p - 0.42, p + 0.42, -0.1, 0.26, y1 - 0.4, y1, WHITE);
      }
    }
    // the loggia: five true arches on slender columns
    const r = w / 5 - 0.14, spring = y1 - r - 0.55, us = range(m - w, m + w, 6);
    F.box(m - w, m + w, -3.15, -3, y0, y1, 0xc98f5c, { pat: [NEO, w * 0.4, y1 - y0], flood: 0.7, lit: 1 });
    F.box(m - w, m + w, -3.1, 0, y1 - 0.12, y1, 0xefe3c4);
    for (let k = 0; k < 5; k++) archway(F, (us[k] + us[k + 1]) / 2, r, -0.45, -0.05, spring, y1, WHITE, { n: 8, ring: 0.22 });
    F.columns(us, -0.25, 0.19, y0, spring + 0.1, WHITE, 8);
    for (const u of us) F.box(u - 0.16, u + 0.16, -0.45, -0.05, spring, y1, WHITE);
    F.box(m - w, m + w, -0.22, -0.16, y0, y0 + 0.95, IRON, { pat: [SLOTS, 0.17, 1], lit: 0 });
  }
  S.prism(grow(ring, 0.18), two - 1.1, two - 0.35, 0xe8dfcc);
  S.prism(grow(ring, 0.42), two - 0.35, two, WHITE);
  S.prism(grow(ring, 0.15), 14.4, 15, 0xe6d9bd);
  crown(S, ring, top, { out: 0.95, post: 5 });
  F.fins(1.4, L - 1.4, 7, 1.05, 0, 0.24, 1.9, 3.5, 0x2a2826, { pat: [GLASS, 0.17, 2] });
  const wing = own[1]?.rings[0];
  if (wing) {
    S.prism(grow(wing, 0.2), 0, 1.3, 0xe4e1da);
    S.prism(wing, 1.3, 7.4, wall, { pat: [NEO, 3.6, 6.1] });
    S.prism(grow(wing, 0.35), 7.4, 7.9, WHITE, { roof: 0xb4aca0 });
  }
  S.block(own[0].rings[0]);
}

/** The Arsakeion by Kaftantzoglou, 1852: a plain peach school, pilasters upstairs, gabled wings, one marble doorway. */
function arsakeion(S, own) {
  const ring = own[0].rings[0], c = [-300, -665], F = S.face([-271.6, -662.3], [-295.8, -699], c), L = F.L, C = S.face(F.at(9.3, -2.9), F.at(L - 8.9, -2.9), c), W = C.L, m = W / 2, bay = W / 7, wall = 0xf7dab2, A = 1.6, B = 7.8, eaves = 14.2;
  S.flood = 0.5;
  S.settle([...range(2, L - 2, 5).map((u) => F.at(u, 1)), C.at(m, 1)], 0.5);
  S.prism(grow(ring, 0.15), 0, A, 0xe2ddd2, { pat: [PUNCHED, bay, 1.9], from: 0, lit: 0 });
  S.prism(ring, A, eaves, wall);
  S.prism(grow(ring, 0.02), 2.7, 7, wall, { pat: [NEO, bay, 4.3], lit: 0.25 }), S.prism(grow(ring, 0.02), 9, 13.2, wall, { pat: [NEO, bay, 4.2], lit: 0.35 });
  S.prism(grow(ring, 0.16), B - 0.25, B + 0.15, WHITE);
  S.prism(grow(ring, 0.1), eaves - 0.1, eaves + 0.7, 0xeeddc0);
  S.prism(grow(ring, 0.6), eaves + 0.7, eaves + 1.15, WHITE, { roof: 0xb5674a });
  S.prism(grow(ring, 0.5), eaves + 1.15, eaves + 1.4, 0xb5583a, { roof: 0xb5674a });
  for (const [a, b] of [[0, 9.3], [L - 8.9, L]]) {
    F.box(a - 0.05, b + 0.05, -0.5, 0.06, A, eaves + 0.9, wall);
    const u = (a + b) / 2;
    pane(F, u, 3.6, 2.7, 7, NEO, wall, { v: 0.06 }), pane(F, u, 3.6, 9, 13.2, NEO, wall, { v: 0.06 });
    F.box(a - 0.2, b + 0.2, -9.2, 0.22, B - 0.25, B + 0.15, WHITE);
    for (const q of [a, b - 0.7]) F.box(q, q + 0.7, -0.1, 0.16, B + 0.1, eaves + 0.5, WHITE);
    F.box(a - 0.1, b + 0.1, -9, 0.2, eaves + 0.5, eaves + 1.1, 0xeeddc0);
    F.box(a - 0.6, b + 0.6, -9.5, 0.75, eaves + 1.1, eaves + 1.45, WHITE);
    F.pediment(a - 0.6, b + 0.6, -9.5, 0.7, eaves + 1.45, 1.6, WHITE, wall);
  }
  for (let k = 0; k <= 7; k++) { // fluted pilasters between the upper windows
    const u = Math.min(W - 0.35, Math.max(0.35, bay * k));
    C.box(u - 0.31, u + 0.31, -0.1, 0.24, B + 0.15, eaves - 0.45, WHITE, { pat: [SLABS, 0.155, 20] }), C.box(u - 0.42, u + 0.42, -0.1, 0.32, eaves - 0.5, eaves - 0.1, WHITE);
  }
  // the doorway
  C.box(m - 1.95, m + 1.95, -0.1, 0.3, 0, 7, wall);
  C.box(m - 1.35, m + 1.35, 0.2, 0.55, A, 5.4, MARBLE), C.box(m - 0.95, m + 0.95, 0.3, 0.6, A, 4.9, 0x2d2822, { pat: [GLASS, 0.95, 1.6], lit: 1 });
  C.columns([m - 1.65, m + 1.65], 0.65, 0.29, A, 5.6, MARBLE, 12);
  C.box(m - 2.05, m + 2.05, 0, 1, 5.6, 6.8, MARBLE), C.box(m - 2.3, m + 2.3, 0, 1.25, 6.8, 7, MARBLE), gable(C, m - 2.35, m + 2.35, 0, 1.25, 7, 0.85, MARBLE);
  S.prism(circle(...C.at(m, 0.6), 0.24, 8), 7.8, 8.6, MARBLE), S.prism(circle(...C.at(m, 0.6), 0.17, 8), 8.6, 9.1, MARBLE); // Athena
  C.sign('ΑΡΣΑΚΕΙΟΝ', m, 1, 6, 0.5, 0x4a463e, { glow: 0.6 });
  C.box(m - 2.6, m + 2.6, 0, 1.5, 0, A, MARBLE), C.steps(m - 2.2, m + 2.2, 1.5, 8, MARBLE, 0.19, 0.36);
  flag(C, m, -1, eaves + 1.4);
  // railing on the street, stone posts and iron between them
  const G = S.face(F.at(-0.2, 3.4), F.at(L + 0.2, 3.4), c);
  for (const [a, b] of [[0, L / 2 - 2.4], [L / 2 + 2.2, G.L]]) {
    G.box(a, b, -0.2, 0.1, 0, 0.75, 0xd8d3c8), G.box(a, b, -0.09, -0.03, 0.75, 2, IRON, { pat: [SLOTS, 0.17, 1.3], lit: 0 });
    G.fins(a + 0.3, b - 0.3, 5, 0.55, -0.35, 0.2, 0, 2.2, 0xe4dfd4);
    S.block([G.at(a, 0), G.at(b, 0)], false);
  }
}

/** 1937, the theatre with the towers: white marble piers from the canopy to the sky, pale green panes between them. */
function rex(S, own) {
  const ring = own[0].rings[0], F = S.face(ring[2], ring[3], ring[0]), L = F.L, m = L / 2, P = 0xffffff, D = Math.hypot(ring[1][0] - ring[2][0], ring[1][1] - ring[2][1]), low = 5.6, eaves = 27, sea = 0xc2f2ea;
  S.settle([F.at(1, 1), F.at(m, 1), F.at(L - 1, 1)], 0.5);
  S.prism(ring, 0, 29, 0xe8e4da, { roof: 0xb4aca0 });
  F.box(0.2, L - 0.2, 0, 0.12, low, 25.2, 0x35424a, { pat: [GLASS, 0.62, 1.1], from: low, lit: 0.35 });
  // floors: pale green panels between the panes, except in the high windows at the top of the middle
  for (const y of every(8.2, 3.3, 5)) for (const [a, b] of y > 20 ? [[0.3, m - 5], [m + 5, L - 0.3]] : [[0.3, L - 0.3]]) F.box(a, b, 0.05, 0.2, y, y + 1, sea);
  const strips = [[-12.1, 0.7], [-9.75, 1.5], [-7.95, 1.5], [-5.5, 0.7], [-3.44, 1.12], [-1.72, 1.12], [0, 1.12], [1.72, 1.12], [3.44, 1.12], [5.5, 0.7], [7.95, 1.5], [9.75, 1.5], [12.1, 0.7]].map(([u, w]) => [m + (u * L) / 26.2, w]);
  let u = 0;
  for (const [c, w] of [...strips, [L + 0.5, 1]]) {
    const b = Math.min(L, c - w / 2), wide = b - u;
    F.box(u, b, -0.1, 0.55, low, eaves, P, { flood: 0.6 });
    // the broad piers are ribbed, and go on above the edge of the roof
    if (wide > 1.05) for (const s of wide > 1.6 ? [0.25, 0.75] : [0.5]) F.box(u + wide * s - 0.22, u + wide * s + 0.22, 0.5, 0.85, low, 29.6, P, { flood: 0.6 });
    u = c + w / 2;
  }
  F.box(0, L, -0.1, 0.5, 25.2, 26.5, P);
  F.box(0, L, -0.1, 0.45, 28, 29.3, P);
  F.box(0.6, L - 0.6, 0, 0.3, 26.5, 28, 0x35424a, { pat: [GLASS, 0.7, 1.5], from: 26.5, lit: 0.3 });
  F.fins(0.4, L - 0.4, 9, 0.8, 0, 0.45, 26.5, 28, P);
  F.box(0.4, L - 0.4, 0, 0.4, 29.3, 30.2, P, { pat: [SLOTS, 0.5, 0.9], lit: 0 });
  // two towers, each in two steps, with thin black slits
  for (const [a, b, top] of [[m + 4.6, m + 10.4, 38.4], [m - 10.4, m - 4.6, 38.4]]) {
    F.box(a, b, -9.5, -3.2, 28.5, top, P, { flood: 0.7 });
    F.box(a + 0.7, b - 0.7, -9, -2.9, 28.5, top + 0.8, P, { flood: 0.7 });
    for (const s of [0.36, 0.64]) F.box(a + (b - a) * s - 0.14, a + (b - a) * s + 0.14, -3, -2.86, 30.6, top - 1.6, 0x23272a);
    for (const v of [-7.4, -5]) for (const q of [a, b]) F.box(q - 0.04, q + 0.04, v - 0.14, v + 0.14, 30.6, top - 1.6, 0x23272a);
    F.box(a - 1.2, b + 1.2, -12, -4.4, 28.5, 31.6, P);
  }
  F.box(m - 4.2, m + 4.2, -14, -5, 28.5, 32.4, P);
  F.box(2, L - 2, -D + 2, -13, 28.5, 33.5, 0xe8e4da, { roof: 0xb4aca0 });
  // the canopy over the whole pavement, and dark red marble under it
  F.box(-0.3, L + 0.3, 0, 3.4, 4.9, 5.35, 0xe9e7e0, { flood: 0.6 });
  F.box(0, L, 0, 0.3, 0, 4.9, 0x2a2523, { pat: [GLASS, 1.6, 4.9], from: 0, lit: 0.9 });
  F.fins(0.7, L - 0.7, 6, 1.1, 0, 0.5, 0, 4.9, 0x5a3a36);
  // "Rex" by hand, in red tubes
  const red = 0xc3202f, G = S.face(F.at(0, 0.9), F.at(L, 0.9), F.at(m, -5)), [ox, oy, z] = [m + 5.2, 10.6, 1.35], pen = (pts, t = 0.5) => pts.slice(1).forEach(([a, p], i) => {
    const [b, q] = pts[i], [u0, y0, u1, y1] = [ox - a * z, oy + p * z, ox - b * z, oy + q * z];
    if (Math.abs(a - b) < 0.12) G.box(u0 - t / 2, u0 + t / 2, 0, 0.22, Math.min(y0, y1), Math.max(y0, y1), red, { flood: 1 });
    else G.beam(u0, y0 - t / 2, u1, y1 - t / 2, t, 0, 0.22, red, { flood: 1 });
  });
  pen([[0, 0], [0.7, 0.3], [1.3, 1.5], [1.9, 3.3], [2.3, 4.6]]);
  pen([[0.1, 3.2], [0.5, 4.1], [1.4, 4.7], [2.5, 4.8], [3.1, 4.3], [3.1, 3.4], [2.5, 2.7], [1.6, 2.4], [2.3, 1.6], [3, 1.1], [3.6, 1.1], [4.3, 1.7], [4.9, 2.4], [5, 2.9], [4.6, 3], [4.2, 2.5], [4.3, 1.6], [4.8, 1.2], [5.5, 1.5], [6.1, 2.5], [6.5, 2.7]]);
  pen([[6.2, 2.7], [6.6, 2.4], [6.9, 1.5], [7.4, 1.3]]);
  pen([[7.4, 3], [6.8, 2.1], [6.1, 1.3]]);
}

/** The Serpieri mansion, later the Agricultural Bank: white, a balcony in the middle, terracotta along the eaves. */
function serpieri(S, own) {
  S.flood = 0.5;
  const ring = own[0].rings[0], c = [-115, -428], W = S.face(ring[0], ring[1], c), F = S.face(W.at(6.6, 0), W.at(W.L, 0), c), L = F.L, m = L / 2, P = 0xf4f1e8, bay = L / 5, A = 2.9, H = 5, y3 = A + 2 * H, top = 16.6;
  S.settle([W.at(0, 1), W.at(9, 1), F.at(m, 1), F.at(L, 1)], 0.5);
  S.prism(grow(ring, 0.2), 0, A, 0xe2ddd2, { pat: [PUNCHED, bay, A + 0.2], from: 0.1, lit: 0.2 });
  S.prism(grow(ring, 0.32), A - 0.2, A + 0.1, WHITE);
  S.prism([W.at(6.6, 0), ring[1], ring[2], ring[3], ring[4], W.at(6.6, -14.8)], A, y3, P, { pat: [NEO, bay, H], from: A, flood: 0.5 });
  W.box(0, 6.7, -14.8, -0.2, A, y3, P, { flood: 0.5 });
  S.prism(grow(ring, 0.16), A + H - 0.15, A + H + 0.2, WHITE);
  S.prism(grow(ring, 0.15), y3, y3 + 0.7, WHITE);
  crown(S, ring, y3 + 1.2, { out: 0.7, rail: null });
  S.prism(grow(ring, -0.1), y3 + 1.2, top, P, { pat: [PUNCHED, bay, 3.1], from: y3 + 0.7, lit: 0.3 });
  S.prism(grow(ring, 0.35), top, top + 0.25, WHITE, { roof: 0xb4aca0 });
  S.prism(grow(ring, 0.3), top + 0.25, top + 0.6, 0xb5583a, { pat: [SLOTS, 0.36, 0.5], lit: 0, holes: [grow(ring, 0)] });
  S.prism(grow(ring, -0.6), top, top + 1.2, P, { roof: 0xb4aca0 });
  for (const E of [F, S.face(ring[1], ring[2], c)]) {
    hoods(E, bay, A, H), hoods(E, bay, A + H, H);
    E.fins(0.35, E.L - 0.35, Math.round(E.L / bay), 0.62, -0.2, 0.14, A, y3, WHITE);
  }
  // the middle stands a little forward, under its own lattice
  const [a, b] = [m - 1.5 * bay, m + 1.5 * bay], M = S.face(F.at(a, 0.55), F.at(b, 0.55), c), w = M.L;
  M.box(0, w, -1, 0, A, y3, P, { pat: [NEO, bay, H], from: A, flood: 0.5 });
  hoods(M, bay, A, H), hoods(M, bay, A + H, H, { peak: true });
  M.fins(0.35, w - 0.35, 3, 0.62, -0.1, 0.16, A, y3, WHITE);
  M.box(-0.3, w + 0.3, -1, 0.6, y3, y3 + 1.25, WHITE);
  M.box(0, w, -1, -0.05, y3 + 1.25, top, P, { pat: [PUNCHED, bay, 3.1], from: y3 + 0.7 });
  M.box(-0.2, w + 0.2, -1, 0.2, top, top + 0.6, 0xb5583a, { pat: [SLOTS, 0.36, 0.5], lit: 0 });
  M.box(0.5, w - 0.5, -0.9, -0.3, top + 0.6, top + 1.9, WHITE, { pat: [ARCHES, 0.7, 1.3], from: top + 0.6, lit: 0 });
  for (const u of [0, w - 0.7]) M.box(u, u + 0.7, -1, -0.1, top + 0.6, top + 2.2, WHITE);
  balcony(M, 0.3, w - 0.3, A + H + 0.2, { out: 1.3 });
  M.box(w / 2 - 1.3, w / 2 + 1.3, -1, 0.2, 0, A + 0.1, WHITE);
  M.box(w / 2 - 0.9, w / 2 + 0.9, 0.1, 0.25, 0.3, A - 0.5, 0x2a2723, { pat: [GLASS, 0.9, 1.2], lit: 1 });
  M.sign('ΑΓΡΟΤΙΚΗ ΤΡΑΠΕΖΑ ΤΗΣ ΕΛΛΑΔΟΣ', w / 2, 0.6, y3 + 0.62, 0.62, 0x57534b, { glow: 0.4 });
  // the narrow part on the right, with its two great arches
  W.box(0.5, 6.3, -0.3, 0.1, A + 0.6, y3 - 0.1, P, { pat: [ARCHED, 2.9, y3 - A - 0.7], from: A + 0.6, lit: 0.8 });
  balcony(W, 0.4, 6.4, A + 1.4, { out: 0.8, stone: true });
}

/** The Army Share Fund building, 1938, a whole block of beige floors: Attica below, the Pallas inside. */
function cityLink(S, own) {
  const wall = 0xe0cba9, low = 6.6, H = 3.55, attic = low + 4 * H, all = own.map((b) => b.rings[0]);
  const F = S.face([52.1, -192.5], [-1.3, -272.6], [10, -215]), L = F.L, m = L / 2;
  S.settle(range(0, L, 9).map((u) => F.at(u, 1)), 0.4);
  for (const r of all) {
    S.prism(r, 0, low - 0.6, 0x34302c, { pat: [GLASS, 2, 3], from: 0, lit: 0.95 });
    S.prism(r, low - 0.6, attic, wall, { pat: [SHUTTERS, 4, H], from: low, lit: 0.35, flood: 0.35 });
    S.prism(grow(r, 0.35), attic, attic + 0.3, wall, { flood: 0.4 });
    S.prism(r, attic + 0.3, attic + 3, wall, { pat: [SHUTTERS, 4, 3.3], from: attic, lit: 0.4 });
    S.prism(grow(r, 0.6), attic + 3, attic + 3.5, wall, { roof: 0xb4aca0, flood: 0.4 });
    S.prism(grow(r, -0.1), attic + 3.5, attic + 4.3, wall, { roof: 0xb4aca0 });
  }
  const streets = [F, S.face([-31.3, -144], [-79, -215.6], [-10, -200]), S.face([52.1, -192.5], [27.6, -176.4], [10, -215]), S.face([27.6, -176.4], [-6, -154.1], [0, -200]), S.face([-6, -154.1], [-23.3, -142.7], [-30, -180]), S.face([-1.3, -272.6], [-25.8, -256.4], [0, -230]), S.face([-25.8, -256.4], [-59.4, -234.2], [-30, -230]), S.face([-59.4, -234.2], [-77.7, -222.2], [-50, -210])];
  const V = streets[2];
  for (const E of streets) {
    const n = Math.round(E.L / 4), w = E.L / n, main = E === F || E === streets[1];
    E.box(0, E.L, 0, main ? 2.4 : 1.2, low - 1.1, low - 0.7, wall, { flood: 0.7 }); // canopy over the shop windows
    E.fins(0.5, E.L - 0.5, Math.round(E.L / 8), 0.9, -0.1, 0.25, 0, low - 1.1, 0x3a4440);
    for (let k = 0; k < n; k++) {
      const u = w * (k + 0.5);
      if (main || k % 2) balcony(E, u - 1.05, u + 1.05, low + 3 * H + 0.45, { out: 0.7, stone: true, col: wall });
      if (k && (E === F || E === V)) E.box(w * k - 1.15, w * k + 1.15, 0, 0.1, attic + 0.85, attic + 2.4, 0xb8473c); // red panels between the attic windows
    }
    E.slabs(0, E.L, [low - 0.1], 0.25, -0.1, 0.25, wall);
  }
  // Panepistimiou: the middle comes forward and carries the flags
  F.box(m - 8, m + 8, -0.5, 0.6, low - 0.7, attic + 3.4, wall, { pat: [SHUTTERS, 4, H], from: low, lit: 0.35, flood: 0.45 });
  F.box(m - 8.6, m + 8.6, -0.5, 1.2, attic + 3.4, attic + 4, wall, { flood: 0.5 });
  F.fins(m - 8, m + 8, 4, 0.7, 0.5, 0.9, low, attic + 3.4, wall);
  for (const [u, land] of [[m - 4, 'gr'], [m + 4, 'eu']]) flag(F, u, 0.2, attic + 4, land, 5);
  V.box(5, V.L - 5, 1.2, 1.3, low - 1.2, low - 0.3, 0x2b2320, { flood: 0.4 });
  V.sign('ΠΑΛΛΑΣ', V.L / 2, 1.3, low - 0.75, 0.8, 0xf2d68a, { glow: 1 });
}

/** The gate between the city of Theseus and the city of Hadrian: one arch, and a screen of thin columns on top of it. */
function hadrian(S, own) {
  const ring = own[0].rings[0], F = S.face(ring[1], ring[2], ring[0]), m = F.L / 2, d = [-2.5, -0.2], col = 0xe3d2ae, o = { pat: [SLABS, 1.6, 0.62], flood: 0.95 }, plain = { flood: 0.95 }, w = 6.75, r = 3.05;
  for (const s of [-1, 1]) {
    const q = (a, b) => [m + s * a, m + s * b].sort((x, y) => x - y);
    F.box(...q(r, w), ...d, 0, 5.9, col, o);
    F.box(...q(r + 0.9, w), ...d, 5.9, 9.7, col, o);
    F.box(...q(r - 0.25, r + 1.05), d[0] - 0.12, d[1] + 0.12, 5.4, 5.95, col, plain); // where the arch starts
    for (const v of [d[0], d[1]]) { // corner pilasters
      F.box(...q(w - 1.1, w + 0.05), v - 0.12, v + 0.12, 0, 9, col, plain);
      F.box(...q(w - 1.25, w + 0.15), v - 0.22, v + 0.22, 8.7, 9.7, 0xd2bf98, plain);
    }
    // stumps of the entablature that the lost columns carried
    F.box(...q(r + 1.1, r + 2.3), d[0] - 0.5, d[1] + 0.5, 9.8, 10.8, col, plain);
  }
  archway(F, m, r, ...d, 5.9, 9.7, col, { n: 14, ring: 0.7, trim: 0xf0e2c2, o: plain });
  for (const s of [-1, 1]) F.box(...[m + s * r, m + s * (r + 0.95)].sort((a, b) => a - b), ...d, 5.9, 9.7, col, plain);
  F.box(m - w - 0.1, m + w + 0.1, d[0] - 0.15, d[1] + 0.15, 9.7, 10.3, col, plain);
  F.box(m - w - 0.45, m + w + 0.45, d[0] - 0.45, d[1] + 0.45, 10.3, 10.8, col, plain);
  // the upper storey: three openings, the middle one with its gable
  const v = [-1.9, -0.8], cv = -1.35;
  for (const u of [-6, -2.55, 2.55, 6]) {
    F.box(m + u - 0.34, m + u + 0.34, ...v, 10.8, 15.7, col, plain);
    if (Math.abs(u) < 3) for (const q of [v[0] - 0.3, v[1] + 0.3]) F.columns([m + u], q, 0.3, 10.8, 15.7, col, 10);
    F.box(m + u - 0.5, m + u + 0.5, v[0] - 0.12, v[1] + 0.12, 15.1, 15.7, 0xd2bf98, plain);
  }
  F.box(m - 6.5, m + 6.5, ...v, 15.7, 16.4, col, plain);
  F.box(m - 6.8, m + 6.8, v[0] - 0.25, v[1] + 0.25, 16.4, 16.75, col, plain);
  F.box(m - 3.1, m + 3.1, cv - 1.15, cv + 1.15, 15.7, 16.75, col, plain);
  gable(F, m - 3.4, m + 3.4, cv - 1.3, cv + 1.3, 16.75, 1.3, col);
  S.block(F.quad(m - w, m - r, ...d));
  S.block(F.quad(m + r, m + w, ...d));
}

// ---------------------------------------------------------------- Kotzia square and Athinas
/** The Melas mansion by Ziller, 1874: cream walls over a marble arcade, a turret with urns on each corner. */
function melas(S, own) {
  S.flood = 0.55;
  const ring = own[0].rings[0], wall = 0xf2e2a8, G = 6.2, H = 5, eaves = G + 2 * H, sides = S.faces(ring), P = 8.4, base = 0xd6d1c6;
  S.settle(range(0, sides[0].L, 5).map((u) => sides[0].at(u, 1)), 0.5);
  S.prism(ring, 0, G - 0.3, base, { pat: [ARCADE, 3.6, G - 0.4], from: 0 });
  S.prism(grow(ring, 0.25), G - 0.3, G, MARBLE);
  S.prism(ring, G, eaves, wall, { pat: [NEO, 3.65, H], from: G, flood: 0.55 });
  S.prism(grow(ring, 0.12), eaves - 0.2, eaves + 0.6, 0xd2ccc0);
  crown(S, ring, eaves + 1.2, { out: 0.75, post: 3.65, roof: 0xa8583a });
  for (const [i, F] of sides.entries()) {
    const mid = S.face(F.at(P, 0), F.at(F.L - P, 0), F.at(F.L / 2, -9)), n = Math.round(mid.L / 3.65), w = mid.L / n, street = i !== 1;
    mid.box(0, mid.L, -0.4, 0.06, G, eaves - 0.2, wall, { pat: [NEO, 3.65, H], from: G, flood: 0.55 });
    hoods(mid, 3.65, G, H, { peak: true }), hoods(mid, 3.65, G + H, H);
    for (let k = 0; k <= n; k++) S.prism(circle(...mid.at(w * k, -0.2), 0.36, 6), eaves + 2.5, eaves + 3.3, WHITE); // urns
    if (street) for (let k = 0; k < n; k++) if (i || Math.abs(k - (n - 1) / 2) > 1.1) balcony(mid, w * (k + 0.5) - 1.15, w * (k + 0.5) + 1.15, G + 0.15, { stone: true, out: 0.85 });
    // the turret on this side's first corner
    const q = F.quad(-0.4, P, -P, 0.4), top = eaves + 6;
    S.prism(q, 0, G - 0.3, base, { pat: [SLABS, 2.2, 0.62] });
    S.prism(grow(q, 0.3), G - 0.3, G + 0.1, MARBLE);
    S.prism(q, G, eaves, wall, { flood: 0.55 });
    S.prism(grow(q, 0.35), eaves, eaves + 1.2, 0xe2ddd0);
    S.prism(grow(q, -0.35), eaves + 1.2, top - 0.6, wall, { flood: 0.6 });
    crown(S, grow(q, -0.35), top, { out: 0.75, post: 4 });
    const back = sides[(i + 3) % 4], B = S.face(back.at(back.L - P, 0.4), back.at(back.L + 0.4, 0.4), F.at(4, -4)), A = S.face(F.at(-0.4, 0.4), F.at(P, 0.4), F.at(4, -4));
    for (const T of [A, B]) {
      const c = T.L / 2;
      T.box(c - 2.5, c + 2.5, -0.1, 0.05, 0, G - 0.4, base, { pat: [ARCADE, 5, G - 0.5], from: 0 });
      for (const u of [0.55, T.L - 0.55]) {
        T.box(u - 0.6, u + 0.6, -0.1, 0.16, G + 0.1, eaves, 0xe9e5da, { pat: [SLABS, 1.2, 0.5] });
        T.box(u - 0.2, u + 0.7 - (u > 1 ? 0.3 : 0), -0.6, -0.2, eaves + 1.2, top - 1, WHITE);
      }
      pane(T, c, 3.8, G + 0.1, G + H, NEO, wall), pane(T, c, 3.6, G + H, eaves - 0.1, NEO, wall), pane(T, c, 3.2, eaves + 1.5, top - 0.9, NEO, wall, { v: -0.34 });
      T.box(c - 1.3, c + 1.3, 0, 0.5, G + 4.5, G + 4.7, WHITE), gable(T, c - 1.35, c + 1.35, 0, 0.5, G + 4.7, 0.6);
      T.box(c - 1.1, c + 1.1, 0, 0.35, eaves - 0.7, eaves - 0.5, WHITE), gable(T, c - 1, c + 1, -0.4, 0, top - 1.2, 0.45);
      balcony(T, c - 1.9, c + 1.9, G + 0.15, { stone: true, out: 1.1 });
    }
    for (const [u, v] of [[-0.1, 0], [P - 0.5, 0], [-0.1, -P + 0.5], [P - 0.5, -P + 0.5]]) S.prism(circle(...F.at(u, v), 0.42, 6), top + 1.3, top + 2.3, WHITE);
  }
  // the gate on the square, with a balcony over it from column to column
  const F = sides[0], m = F.L / 2;
  F.box(m - 5.4, m + 5.4, 0, 0.25, 0, G - 0.3, base, { pat: [SLABS, 1.5, 0.62] });
  F.box(m - 1.95, m + 1.95, 0.2, 0.32, 0.2, G - 0.45, MARBLE, { pat: [ARCADE, 3.9, G - 0.7], from: 0.2 });
  F.box(m - 1.3, m + 1.3, 0.28, 0.36, 0.2, 4.3, 0x5d3b2c, { pat: [SLABS, 1.3, 1.3] });
  F.columns([m - 4.9, m - 2.4, m + 2.4, m + 4.9], 0.75, 0.32, 0.2, G - 0.3, MARBLE, 10);
  balcony(F, m - 5.6, m + 5.6, G + 0.15, { stone: true, out: 1.3 });
  F.sign('ΕΘΝΙΚΗ ΤΡΑΠΕΖΑ ΤΗΣ ΕΛΛΑΔΟΣ', m, 1.35, G + 0.02, 0.26, 0x5a4a30);
}

/** The National Bank, 1845 and 1900: a long yellow front over a marble base, with a gabled gateway in the middle. */
function ethniki(S, own) {
  S.flood = 0.55;
  const ring = own[0].rings[0], F = S.face([-516.5, -702.5], [-528.5, -638.5], [-500, -668]), L = F.L, m = L / 2, wall = 0xe6c564, grey = 0xd9d6cf, A = 3.7, B = 9.8, eaves = 15.4, E = 8.5, C = 4.4;
  S.settle(range(0, L, 8).map((u) => F.at(u, 1)), 0.5);
  S.prism(grow(ring, 0.2), 0, A, grey, { pat: [PUNCHED, 3.3, A + 0.4], from: 0, lit: 0.2 });
  S.prism(grow(ring, 0.3), A - 0.15, A + 0.1, WHITE);
  S.prism(ring, A, eaves, wall, { pat: [NEO, 3.3, 5.9], from: A, flood: 0.55 });
  S.prism(grow(ring, 0.15), B - 0.5, B + 0.1, 0xe4e0d6);
  S.prism(grow(ring, 0.1), eaves - 0.9, eaves, 0xddd8cc);
  S.prism(grow(ring, 0.65), eaves, eaves + 0.5, WHITE, { roof: 0xb98f6d });
  for (const [a, b] of [[E, m - C], [m + C, L - E]]) {
    const W = S.face(F.at(a, 0.1), F.at(b, 0.1), F.at(m, -9));
    W.box(0, W.L, -0.3, 0, A + 0.1, eaves - 0.9, wall, { pat: [NEO, 3.3, 5.9], from: A, flood: 0.55 });
    hoods(W, 3.3, A, 5.9), hoods(W, 3.3, A + 5.9, 5.9);
  }
  for (const [a, b] of [[0, E], [L - E, L]]) {
    const c = (a + b) / 2;
    F.box(a - 0.1, b + 0.1, -2, 0.4, A, B - 0.5, 0xdeddd9, { pat: [SLABS, 40, 0.62] });
    F.box(a - 0.2, b + 0.2, -2, 0.55, 0, A, grey, { pat: [SLABS, 1.6, 0.9] });
    F.box(a - 0.2, b + 0.2, -2, 0.55, B - 0.5, B + 0.1, 0xe4e0d6);
    F.box(a, b, -2, 0.3, B, eaves, wall, { flood: 0.55 });
    pane(F, c, 3.9, A + 0.2, B - 0.4, NEO, 0xdeddd9, { v: 0.4 }), pane(F, c, 3.9, B + 0.1, eaves - 0.8, NEO, wall, { v: 0.3 });
    F.box(c - 1.2, c + 1.2, 0.2, 0.7, eaves - 1.45, eaves - 1.25, WHITE);
    for (const u of [a + 0.5, a + 1.75, b - 1.75, b - 0.5]) F.box(u - 0.38, u + 0.38, 0.2, 0.55, B + 0.1, eaves - 0.9, WHITE, { flood: 0.6 });
    F.box(a - 0.1, b + 0.1, -2, 0.7, eaves - 0.9, eaves + 0.1, 0xe4e0d6);
    F.box(a - 0.4, b + 0.4, -2, 1.1, eaves + 0.1, eaves + 0.55, WHITE);
    F.pediment(a - 0.4, b + 0.4, -4, 1, eaves + 0.55, 1.7, WHITE, 0xe4e0d6);
    balcony(F, c - 1.9, c + 1.9, B + 0.15, { stone: true, out: 1.3 });
  }
  // the gateway
  const V = 0.9, top = eaves + 0.5;
  F.box(m - C, m + C, -2, V, 0, B - 0.4, 0xdeddd9, { pat: [SLABS, 40, 0.62] });
  F.box(m - 2.7, m + 2.7, V - 0.1, V + 0.12, 0, B - 0.4, MARBLE);
  pane(F, m, 7.8, 0, 7.6, ARCHED, MARBLE, { v: V + 0.12, pat: [ARCHED, 5.4, 8.1], lit: 1, from: 0.2 });
  F.box(m - 1.56, m + 1.56, V, V + 0.2, 0, 5, 0x9a9880, { pat: [SLABS, 1.56, 1] });
  F.box(m - C, m + C, -2, V, B - 0.4, B + 0.1, 0xe4e0d6);
  F.box(m - C + 0.4, m + C - 0.4, -2, V - 0.7, B, top, wall, { flood: 0.6 });
  pane(F, m, 4, B + 0.2, top - 0.2, NEO, wall, { v: V - 0.7 });
  F.box(m - 1.2, m + 1.2, 0, V - 0.3, top - 0.85, top - 0.65, WHITE);
  for (const s of [-1, 1]) F.box(m + s * (C - 0.75) - 0.75, m + s * (C - 0.75) + 0.75, -2, V, B + 0.1, top, WHITE, { flood: 0.6 });
  F.columns([m - 2.45, m + 2.45], V - 0.35, 0.36, B + 0.1, top, MARBLE, 12);
  balcony(F, m - 3.1, m + 3.1, B + 0.15, { stone: true, out: V + 1.4 });
  F.box(m - C - 0.1, m + C + 0.1, -2, V + 0.1, top, top + 1, MARBLE, { flood: 0.6 });
  F.box(m - C - 0.6, m + C + 0.6, -2, V + 0.6, top + 1, top + 1.4, WHITE, { flood: 0.6 });
  F.pediment(m - C - 0.6, m + C + 0.6, -5, V + 0.5, top + 1.4, 2.3, WHITE, 0xe4e0d6);
  for (const [u, h] of [[m, 1.2], [m - C - 0.2, 0.7], [m + C + 0.2, 0.7]]) F.box(u - h * 0.28, u + h * 0.28, V - 0.1, V + 0.15, top + (u === m ? 3.5 : 1.6), top + (u === m ? 3.5 : 1.6) + h, STONE); // palmettes
  F.sign('ΕΘΝΙΚΗ ΤΡΑΠΕΖΑ ΤΗΣ ΕΛΛΑΔΟΣ', m, V + 0.1, top + 0.5, 0.45, 0x4d4a42, { serif: 1, glow: 0.4 });
  for (const [u, land] of [[m - 2.6, 'gr'], [m + 2.6, 'eu']]) flag(F, u, V + 1.2, B + 1, land, 4);
  S.block(F.quad(m - C, m + C, -1, V + 0.2));
}

/** The city market, 1886: arches with shops all round, four small towers, and the high hall of the fishmongers inside. */
function varvakios(S, own) {
  S.flood = 0.5;
  const ring = own[0].rings[0], F = S.face([-660.8, -569.8], [-669.3, -526.1], [-630, -540]), L = F.L, m = L / 2, wall = 0xeee2bd, P = 8.2, D = 70.6, green = 0x2f5a4c;
  S.settle(range(0, L, 7).map((u) => F.at(u, 1)), 0.4);
  S.prism(ring, 0, 6.6, wall, { pat: [ARCADE, 2.95, 6.7], from: 0, roof: 0xb7ab94 });
  S.prism(ring, 6.6, 7.3, wall);
  S.prism(grow(ring, 0.35), 7.3, 7.7, WHITE, { roof: 0xb7ab94 });
  S.prism(ring, 7.7, 8.8, 0xf0ead8, { roof: 0xb7ab94, holes: [grow(ring, -0.5)] });
  const E = S.face(F.at(P, 0.08), F.at(L - P, 0.08), F.at(m, -9)), w = E.L / 11;
  E.box(0, E.L, -0.4, 0, 0, 6.7, wall, { pat: [ARCADE, w, 6.7], from: 0 });
  F.sign('ΔΗΜΟΤΙΚΗ ΑΓΟΡΑ ΑΘΗΝΩΝ', m, 0.02, 8.2, 0.75, 0x3f3b34, { glow: 0.5 });
  // the towers on the corners
  for (const q of [F.quad(-0.3, P, -P, 0.3), F.quad(L - P, L + 0.3, -P, 0.3), F.quad(-0.3, P, -D, -D + P), F.quad(L - P, L + 0.3, -D, -D + P)]) {
    S.prism(q, 0, 7.4, 0xeadcb4, { pat: [SLABS, 1.3, 0.55] });
    S.prism(grow(q, 0.35), 7.4, 7.9, WHITE);
    S.prism(grow(q, -0.15), 7.9, 11.7, wall, { flood: 0.5 });
    S.prism(grow(q, 0.05), 11.3, 11.9, WHITE);
    S.prism(grow(q, 0.55), 11.9, 12.3, WHITE);
    S.prism(grow(q, 0.8), 12.3, 13.7, WHITE, { shape: 2, rh: 1.3, roof: 0xb5583a });
    for (const T of S.around(q)) {
      const c = T.L / 2;
      pane(T, c, 3.3, 0, 6.8, ARCADE, 0xeadcb4);
      pane(T, c, 2.7, 8, 11.3, ARCHED, wall, { v: -0.13 });
      for (const u of [0.5, 1.9, T.L - 1.9, T.L - 0.5]) T.box(u - 0.3, u + 0.3, -0.3, 0, 7.9, 11.4, WHITE);
    }
  }
  // iron canopy with awnings and crates of fruit along Athinas, three green vaults over the gates
  const iron = { flood: 0.4 };
  F.box(-1.5, L + 1.5, 0, 3.2, 4.55, 4.7, green, iron);
  F.box(-1.5, L + 1.5, 3.1, 3.22, 4.35, 4.85, green, iron);
  F.fins(0.2, L - 0.2, 14, 0.1, 0, 1.5, 3.85, 4.6, green, iron);
  for (const k of [-1, 0, 1]) {
    const u = m + k * w;
    F.S.prism(F.quad(u - w * 0.46, u + w * 0.46, 0, 3.5), 4.7, 6.35, 0x3c7a63, { shape: 4, rh: 1.6, dir: F.along(), roof: 0x3c7a63, flood: 0.5 });
  }
  const fruit = [0xd9742b, 0xc7b13a, 0x7a9a3c, 0xb03a34, 0xe0cfa0, 0x8a5a3c];
  for (let k = 0; k < 8; k++) {
    const u = P + w * (k < 4 ? k + 0.5 : k + 3.5);
    F.box(u - 1.15, u + 1.15, 0.7, 1.9, 0, 0.85, 0x7d5f42), F.box(u - 1.1, u + 1.1, 0.8, 1.8, 0.8, 1, fruit[k % 6], { roof: fruit[(k * 5 + 2) % 6] });
    if (k % 3) F.box(u - 1.2, u + 1.2, 3.2, 3.26, 3.5, 4.4, [0xdcd4c0, 0xcfc4a8, 0x9c3a30][k % 3]);
  }
  // the hall
  const hall = F.quad(m - 11, m + 11, -D + 9, -8.5);
  S.prism(hall, 7.3, 12.6, wall, { pat: [ARCHED, 2, 3.6], from: 9, roof: 0xb0503f, flood: 0.5 });
  S.prism(grow(hall, 0.1), 12.2, 12.8, WHITE);
  S.prism(grow(hall, 0.5), 12.8, 13.1, WHITE);
  S.prism(grow(hall, 0.7), 13.1, 15.4, WHITE, { shape: 2, rh: 2.2, roof: 0xb0503f });
}

// ---------------------------------------------------------------- Vasilissis Sofias
/** The Benaki museum, the family's house until 1930: white marble and plaster, Doric porch towards the garden. */
function benaki(S, own) {
  S.flood = 0.55;
  const ring = own[0].rings[0], c = [494, -56], F = S.face([483.9, -45.5], [502.3, -43], c), L = F.L, m = L / 2, E = S.face([502.3, -43], [505.5, -66.9], c), P = 0xf7f5ef, A = 2, H = 5.9, B = A + H, eaves = 13.4, main = F.quad(0, L, -24, 0);
  S.settle([F.at(0, 1), F.at(m, 1), F.at(L, 1), E.at(E.L / 2, 1)], 0.6);
  S.prism(grow(ring, 0.15), 0, A, 0xd8d3c8);
  const wing = [...ring.slice(1, 7), F.at(0, -24)];
  S.prism(wing, A, 10.4, P, { pat: [NEO, 4.4, 4.2], from: A, roof: 0xb4aca0 });
  S.prism(grow(wing, 0.4), 10.4, 10.9, WHITE, { roof: 0xb4aca0 });
  S.prism(grow(main, 0.05), A, eaves, P, { pat: [NEO, 4.8, H], from: A, flood: 0.55 });
  S.prism(grow(main, 0.2), A, A + 0.3, WHITE);
  S.prism(grow(main, 0.18), B, B + 0.4, WHITE);
  S.prism(grow(main, 0.12), eaves - 0.7, eaves, 0xe6e2d8);
  crown(S, main, eaves + 0.9, { out: 1.05, post: 6.2 });
  // Koumbari street: five windows, the middle one with a gable above the old front door
  hoods(E, 4.8, A, H), hoods(E, 4.8, B, H);
  const w = E.L / 5;
  for (const k of [0, 1, 3, 4]) balcony(E, w * (k + 0.5) - 1.3, w * (k + 0.5) + 1.3, B + 0.5, { out: 0.75 });
  gable(E, E.L / 2 - 1.5, E.L / 2 + 1.5, 0, 0.45, A + H * 1.885 + 0.17, 0.75);
  E.box(E.L / 2 - 1.5, E.L / 2 + 1.5, 0, 0.3, 0, A + 3.9, WHITE);
  E.box(E.L / 2 - 1, E.L / 2 + 1, 0.2, 0.34, 0.2, A + 3.2, 0x2a2622, { pat: [GLASS, 1, 1.2], lit: 1 });
  // the garden front
  F.box(m - 5.2, m + 5.2, 0, 0.12, A, eaves - 0.8, P, { flood: 0.55 });
  for (const s of [-1, 1]) {
    pane(F, m + s * 6.9, 4, A + 0.3, B, NEO, P, { v: 0.12 }), pane(F, m + s * 6.9, 4.2, B + 0.4, eaves - 0.7, NEO, P, { v: 0.12 });
    F.box(m + s * 6.9 - 1.35, m + s * 6.9 + 1.35, 0, 0.5, eaves - 1.3, eaves - 1.05, WHITE);
    balcony(F, m + s * 6.9 - 1.5, m + s * 6.9 + 1.5, B + 0.5, { out: 0.85 });
    pane(F, m + s * 2.4, 2.8, A + 0.2, B - 0.4, NEO, P, { v: 0.12, lit: 1 });
    pane(F, m + s * 2, 2.4, B + 0.9, eaves - 0.8, NEO, P, { v: 0.12 });
  }
  pane(F, m, 2.8, B + 0.7, eaves - 0.6, NEO, P, { v: 0.2 });
  F.box(m - 1.3, m + 1.3, 0, 0.5, eaves - 1.35, eaves - 1.15, WHITE), gable(F, m - 1.4, m + 1.4, 0, 0.55, eaves - 1.15, 0.75);
  F.box(m - 0.95, m + 0.95, 0.1, 0.26, A, B - 1.7, 0x2a2622, { pat: [GLASS, 0.95, 1.3], lit: 1 });
  portico(F, m - 4.7, m + 4.7, 4, { v: 3.1, r: 0.42, y0: A, y1: B - 1, gable: 0, steps: 0 });
  F.box(m - 5.3, m + 5.3, 0, 4, B + 0.3, B + 0.6, WHITE, { flood: 0.7 });
  F.S.prism(F.quad(m - 4.9, m + 4.9, 0, 3.7), B + 0.6, B + 1.2, WHITE, { flood: 0.7, holes: [F.quad(m - 4.6, m + 4.6, 0.1, 3.4)] });
  F.steps(m - 4.2, m + 4.2, 3.8, 9, MARBLE, A / 9.5, 0.4);
  S.block(F.quad(m - 5.3, m + 5.3, 0, 7.4));
  for (const [u, land] of [[m - 3, 'gr'], [m + 3, 'eu']]) flag(F, u, 3.3, B + 0.6, land, 4.6);
}

/** The Stathatos mansion by Ziller, 1895: the corner is cut off by a round porch of arches, with statues above it. */
function stathatos(S, own) {
  S.flood = 0.6;
  const ring = own[0].rings[0], near = (x, z) => ring.reduce((b, p) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(b[0] - x, b[1] - z) ? p : b)), a = near(708.7, -13.6), b = near(703.5, -7.3), wall = 0xf0dfa2, A = 1, H = 5.6, eaves = A + 2 * H;
  const house = ring.filter((p) => !(p[0] > 703.4 && p[0] !== a[0] && p[0] !== b[0] && p[1] > -13.4 && p[1] < -4.9 && !(p[0] < 703.45)) || p === a || p === b), F = S.face(b, a, [698, -18]), m = F.L / 2;
  S.settle(ring, 0.45);
  S.prism(grow(house, 0.15), 0, A, 0xd9d2c0);
  S.prism(house, A, A + H, wall, { pat: [ARCHED, 3.6, H], flood: 0.6, lit: 0.6 });
  S.prism(house, A + H, eaves, wall, { pat: [NEO, 3.6, H], flood: 0.6 });
  S.prism(grow(house, 0.2), A + H - 0.25, A + H + 0.2, WHITE);
  S.prism(grow(house, 0.12), eaves - 0.5, eaves, 0xe8e1cc);
  crown(S, house, eaves + 0.9, { out: 0.8, post: 3.6 });
  for (const E of S.around(house)) if (E.L > 6 && Math.abs(E.L - F.L) > 0.1) {
    const n = Math.round(E.L / 3.6), w = E.L / n;
    hoods(E, 3.6, A + H, H, { peak: true });
    for (let k = 0; k < n; k++) balcony(E, w * (k + 0.5) - 1.2, w * (k + 0.5) + 1.2, A + H + 0.3, { out: 0.8 });
  }
  // the corner bay stands higher, with an arched niche
  F.box(m - 2.7, m + 2.7, -3, 0.35, A + H, eaves + 0.9, 0xf4f0e2, { flood: 0.7 });
  F.box(m - 3.4, m + 3.4, -3, 0.35, A, A + H, wall, { pat: [SLABS, 40, 0.5], flood: 0.7 });
  pane(F, m, 4.4, A, A + H - 0.7, ARCHED, wall, { v: 0.35, lit: 1 });
  pane(F, m, 5, A + H + 0.2, eaves + 0.4, ARCADE, 0xf4f0e2, { v: 0.35 });
  for (const s of [-1, 1]) F.box(m + s * 2.3 - 0.3, m + s * 2.3 + 0.3, 0, 0.6, A + H, eaves + 0.6, WHITE, { flood: 0.7 });
  F.box(m - 3.2, m + 3.2, -3.4, 0.9, eaves + 0.9, eaves + 1.4, WHITE, { flood: 0.7 });
  F.box(m - 2.6, m + 2.6, -3, 0.5, eaves + 1.4, eaves + 2.6, WHITE, { pat: [ARCHES, 0.45, 1.2], from: eaves + 1.4, lit: 0, flood: 0.7 });
  for (const s of [-1, 1]) {
    F.box(m + s * 2.3 - 0.4, m + s * 2.3 + 0.4, -0.3, 0.6, eaves + 1.4, eaves + 2.8, WHITE);
    const p = F.at(m + s * 2.3, 0.15);
    S.prism(circle(...p, 0.36, 8), eaves + 2.8, eaves + 3.9, WHITE, { flood: 0.8 }), S.prism(circle(...p, 0.42, 8), eaves + 3.7, eaves + 4.3, WHITE, { flood: 0.8 }), S.prism(circle(...p, 0.19, 8), eaves + 4.3, eaves + 4.75, WHITE, { flood: 0.8 });
  }
  // the porch: seven columns on a half circle, arches between them, a terrace on top
  const R = 4.7, at = (t, q = R) => F.at(m - Math.cos(t) * q, Math.sin(t) * q * 0.92 + 0.2), arc = (q, n = 24) => range(0, Math.PI, n + 1).map((t) => at(t, q)), top = A + H - 0.5, ts = range(0.12, Math.PI - 0.12, 7);
  S.prism(arc(R + 0.5), 0, A, MARBLE);
  S.prism(arc(R + 0.9), 0, A * 0.6, MARBLE), S.prism(arc(R + 1.3), 0, A * 0.3, MARBLE);
  for (const [i, t] of ts.entries()) {
    const T = S.face(at(t), at(t + 0.1), F.at(m, 0));
    T.columns([0], 0, i % 2 ? 0.27 : 0.22, A, top - 1.5, MARBLE, 10);
    if (ts[i + 1] === undefined) continue;
    const K = S.face(at(t, R + 0.22), at(ts[i + 1], R + 0.22), F.at(m, 0));
    archway(K, K.L / 2, K.L / 2 - 0.24, -0.44, 0, top - 1.5 - (K.L > 2.6 ? 0.1 : 0), top + 0.1, 0xf4f0e2, { n: 6, ring: 0.2, o: { flood: 0.8 } });
  }
  S.prism(arc(R + 0.35), top + 0.1, top + 0.55, 0xf4f0e2, { flood: 0.8 });
  S.prism(arc(R + 0.7), top + 0.55, top + 0.85, WHITE, { roof: 0xd8d2c4, flood: 0.8 });
  S.prism([...arc(R + 0.35), ...arc(R + 0.25).reverse()], top + 0.85, top + 1.8, IRON, { pat: [SLOTS, 0.17, 1], lit: 0 });
  S.block(arc(R + 1.3, 8), false);
  for (const [s, land] of [[-1, 'gr'], [1, 'eu']]) flag(F, m + s * 1.6, R * 0.8, top + 0.8, land, 5);
}

/** The French embassy, once the Merlin house (Metaxas, 1895): pale walls, white middle with a loggia over the gate. */
function frenchEmbassy(S, own) {
  S.flood = 0.5;
  const ring = own[0].rings[0], c = [274, -93], at = (i) => ring[i], F = S.face([270.2, -78.6], [278.3, -77.5], c), L = F.L, m = L / 2, wall = 0xf3e8c0, A = 0.9, y1 = 5.7, y2 = 10.7, y3 = 15, W = 0xf7f4ea;
  S.settle([F.at(0, 1), F.at(L, 1)], 0.5);
  S.prism(grow(ring, 0.15), 0, A, 0xd8d2c2);
  S.prism(ring, A, y1, wall, { pat: [NEO, 4, y1 - A], from: A });
  S.prism(ring, y1, y2, wall, { pat: [ARCHED, 4, y2 - y1], flood: 0.5, lit: 0.6 });
  S.prism(ring, y2, y3, wall, { pat: [NEO, 4, y3 - y2 - 0.2], from: y2, flood: 0.5 });
  for (const y of [y1, y2]) S.prism(grow(ring, 0.22), y - 0.3, y + 0.15, W);
  S.prism(grow(ring, 0.1), y3 - 0.4, y3 + 0.3, W);
  crown(S, ring, y3 + 1.1, { out: 0.75, post: 4 });
  for (const E of S.around(ring)) if (E.L > 6.5) {
    E.fins(0.45, E.L - 0.45, 1, 0.8, -0.2, 0.1, y1, y3, W);
    hoods(E, 4, y2, y3 - y2 - 0.2);
    if (E.L > 12) for (const k of [1, 3]) balcony(E, (E.L / 5) * (k + 0.5) - 1.2, (E.L / 5) * (k + 0.5) + 1.2, y1 + 0.3, { out: 0.8, stone: true });
  }
  // the white middle
  F.box(-0.1, L + 0.1, -2, 0.25, 0, y1, wall, { pat: [SLABS, 40, 0.55] });
  F.box(-0.1, L + 0.1, -2, 0.25, y1, y3 + 0.2, W, { flood: 0.6 });
  F.box(-0.3, L + 0.3, -2, 0.5, y1 - 0.3, y1 + 0.2, W), F.box(-0.3, L + 0.3, -2, 0.5, y2 - 0.35, y2 + 0.2, W);
  F.box(m - 2.9, m + 2.9, 0.1, 0.3, y1 + 0.3, y2 - 0.5, 0x3a3733, { pat: [GLASS, 1.45, 4.4], lit: 1 });
  F.columns([m - 1.55, m + 1.55], 0.62, 0.24, y1 + 0.2, y2 - 0.4, W, 10);
  for (const s of [-1, 1]) F.box(m + s * 3.1 - 0.35, m + s * 3.1 + 0.35, 0.1, 0.8, y1 + 0.2, y2 - 0.4, W);
  F.box(m - 3.5, m + 3.5, 0, 1, y2 - 0.45, y2 + 0.15, W);
  balcony(F, m - 3.5, m + 3.5, y1 + 0.3, { out: 1.35, stone: true });
  for (const s of [-1, 1]) pane(F, m + s * 0.95, 1.9, y2 + 0.2, y3 - 0.2, NEO, W, { v: 0.26 });
  F.box(m - 1.25, m + 1.25, 0.2, 0.4, 0, 4.3, W), F.box(m - 0.85, m + 0.85, 0.3, 0.44, 0.2, 3.8, 0x35302a, { pat: [GLASS, 0.85, 1.2], lit: 1 });
  F.box(m - 0.05, m + 0.05, 0.1, 0.2, y3 + 2, y3 + 6.6, 0xd8d8d4);
  for (const [k, col] of [[0, 0x24408e], [1, 0xf4f4f0], [2, 0xc8313a]]) F.box(m + 0.05 + k * 0.42, m + 0.47 + k * 0.42, 0.12, 0.18, y3 + 5, y3 + 6.5, col, { flood: 0.7 });
}

/** The Hellenic Research Foundation, 1968: a long wall of white marble with a row of deep slits, offices behind it. */
function researchFoundation(S, own) {
  const ring = own[0].rings[0], c = [965, 265], F = S.face([1012.8, 266.2], [966.7, 304.9], c), L = F.L, M = 0xf3f0e8, top = 8.6;
  S.settle([F.at(4, 1), F.at(L / 2, 1), F.at(L - 4, 1)], 0.6);
  S.prism(grow(ring, -0.3), 0, 7.2, M, { pat: [PUNCHED, 4, 3.6], from: 0.2, roof: 0xb4aca0 });
  const back = [F.at(3, -44), F.at(L - 3, -44), F.at(L - 3, -24), F.at(3, -24)];
  S.prism(back, 7, 22, M, { pat: [OFFICE, 3, 3.6], from: 7.4, roof: 0xb4aca0 }), S.prism(grow(back, 0.3), 21.4, 22.6, M, { roof: 0xb4aca0 });
  F.box(0, L, -18, 0, 0, top - 1.4, M, { pat: [SLABS, 1.25, 0.9], roof: 0xb4aca0, flood: 0.5 });
  F.box(0.6, L - 0.6, -18, -0.5, top - 1.4, top - 0.9, 0x2c2c2a, { lit: 1 });
  F.box(-0.1, L + 0.1, -18, 0.1, top - 0.9, top + 0.9, M, { pat: [SLABS, 2.5, 1.8], roof: 0xb4aca0, flood: 0.5 });
  const n = 20;
  for (let k = 0; k < n; k++) { // the slits: dark, with one lit cheek
    const u = 3 + ((L - 6) * k) / (n - 1);
    F.box(u - 0.28, u + 0.28, -0.1, 0.02, 1.9, 5.1, 0x24282b, { flood: 0.1 });
    F.box(u - 0.28, u - 0.17, -0.1, 0.05, 1.9, 5.1, 0xd9d6cc);
  }
  F.box(0, L, 0, 0.08, 1.35, 1.5, 0xd9d6cc);
  F.sign('ΕΘΝΙΚΟΝ ΙΔΡΥΜΑ ΕΡΕΥΝΩΝ', L / 2, 0.02, 6.2, 0.85, 0xa8873f, { serif: 1, glow: 0.8 });
}

/** The National Gallery (2021): the old concrete frame under a crown of blue glass, ramps behind a wall of glass. */
function gallery(S, own) {
  const [long, front] = own.map((b) => b.rings[0]), c = [1264, 25], N = S.face(long[1], long[0], c), Z = S.face(long[3], long[2], c), L = N.L, D = 16, grey = 0xc6c0b2, white = 0xebe7dc, sea = 0x1f4653, blue = 0x21406a, mid = 18, top = 26;
  S.settle(long, 0.4);
  S.prism(grow(long, -0.6), 0, mid, 0x2a2e30, { roof: 0xb4aca0, lit: 0.3, pat: [GLASS, 1.8, 4.5], from: 0 });
  for (let f = 0; f < 4; f++) S.prism(grow(long, -0.35), f * 4.5 + (f ? 1 : 0), f * 4.5 + 3.7, white, { pat: [SLABS, 2.4, 1.35], from: f * 4.5 + 1 });
  for (let f = 1; f <= 4; f++) S.prism(long, f * 4.5 - 0.45, f * 4.5 + 0.35, grey);
  for (const E of S.around(long)) E.fins(0.5, E.L - 0.5, Math.round(E.L / 7.3), 0.95, -0.6, 0.1, 0, mid, grey);
  S.prism(grow(long, 0.2), mid + 0.35, top, blue, { pat: [GLASS, 1.5, 2.55], from: mid + 0.35, lit: 0.5, roof: 0x8d949a });
  for (const y of every(mid + 3, 0.55, 5)) S.prism(grow(long, 0.6), y, y + 0.16, 0x33373b, { holes: [grow(long, 0.3)] });
  // towards the avenue: the ramps climb behind the glass, between two towers
  N.box(22, 76, 0, 3.4, 0, 22.6, 0x43585c, { pat: [GLASS, 2.25, 2.25], from: 0, lit: 1, roof: 0x8d949a });
  for (const [a, y, b, z] of [[23, 2.6, 75, 5.8], [75, 6.6, 23, 9.8], [23, 10.6, 75, 13.8], [75, 14.6, 23, 17.8]]) N.beam(a, y, b, z, 0.5, 3.36, 3.48, 0xe9e6d8, { flood: 0.9 });
  N.box(22, 76, -0.2, 4, 22.6, 23.2, 0x4a5257);
  N.box(76, 98, 0, 6.4, 0, 25.2, sea, { pat: [GLASS, 1.55, 2.1], from: 0, lit: 0.7, roof: 0x8d949a });
  N.box(0.5, 17, 0, 2.6, 9, 25.6, sea, { pat: [GLASS, 1.55, 2.1], from: 9, lit: 0.7, roof: 0x8d949a });
  const W = S.face(long[0], long[3], c);
  W.box(2, W.L - 2, 0, 0.16, 13, mid - 0.3, white);
  W.sign('ΕΘΝΙΚΗ ΠΙΝΑΚΟΘΗΚΗ', W.L / 2, 0.17, 15.2, 0.95, 0x3a3a38, { glow: 0.7 });
  // the pavilion on its terrace, and the round glass entrance beside it
  S.settle(front, 0.5);
  S.prism(grow(front, 0.6), 0, 1.6, grey);
  S.prism(grow(front, -4), 1.6, 8.2, 0x4a4438, { pat: [GLASS, 2, 6.6], from: 1.6, lit: 1 });
  S.prism(front, 8, 10.6, 0xf0ece2, { roof: 0xcfc8ba, flood: 0.5 });
  for (const E of S.faces(front)) E.fins(0.5, E.L - 0.5, Math.round(E.L / 9.2), 0.8, -0.9, -0.05, 1.6, 8, 0xe4dfd3);
  const P = S.face(front[1], front[0], [1280, -13]);
  P.sign('ΕΘΝΙΚΗ ΠΙΝΑΚΟΘΗΚΗ', P.L / 2, 0.02, 9.3, 1.1, 0x2f7f92, { glow: 1 });
  P.steps(P.L / 2 - 8, P.L / 2 + 8, 0.6, 8, 0xdad4c6, 0.2, 0.4);
  const q = N.at(66, 13);
  for (const [r, y0, y1] of [[5.8, 0, 2.2], [5.3, 2.2, 4.4], [4.8, 4.4, 6.6]]) S.prism(circle(...q, r, 20), y0, y1, 0x3c5a62, { pat: [GLASS, 1.8, 2.2], from: 0, lit: 1, roof: 0x8d949a });
  N.box(61.5, 66, 11, 15, 0, 9.4, 0x2b2d31, { pat: [SLABS, 1.5, 1.6] });
  S.block(circle(...q, 6, 10)), S.block(N.quad(22, 98, -1, 6.4));
}

// ---------------------------------------------------------------- Agiou Konstantinou
/** The National Theatre by Ziller, 1901: Corinthian columns on tall plinths, and red walls behind the arches. */
function nationalTheatre(S, own) {
  S.flood = 0.65;
  const ring = own[0].rings[0], c = [-832, -1034], F = S.face([-852, -1025.3], [-816, -1018.1], c), L = F.L, m = L / 2, wall = 0xeedcae, stone = 0xe3d6bd, G = 5.6, eaves = 12.8, n = 5, w = 4.05, h = (n * w) / 2;
  S.settle([F.at(1, 1), F.at(m, 1), F.at(L - 1, 1)], 0.5);
  S.prism(ring, 0, G, stone, { pat: [ROUGH, 1.3, 0.62] });
  S.prism(ring, G, eaves - 1, wall, { pat: [NEO, 3.9, 5.6], from: G + 0.6, roof: 0xb4aca0, flood: 0.6 });
  S.prism(grow(ring, 0.25), G - 0.3, G + 0.1, WHITE);
  crown(S, ring, eaves - 0.2, { out: 0.7, post: 4, col: stone, flood: 0.6 });
  S.prism(F.quad(m - h, m + h, -22, -1), eaves, eaves + 3.5, wall, { roof: 0xa8583a });
  for (const s of [-1, 1]) for (const k of [0.27, 0.73]) {
    const u = s < 0 ? (m - h) * k : L - (m - h) * k;
    pane(F, u, 3.2, 0.4, G - 0.6, PUNCHED, stone, { v: 0.05 });
    balcony(F, u - 1.2, u + 1.2, G + 0.4, { stone: true, out: 0.35, col: stone });
    gable(F, u - 1.1, u + 1.1, 0, 0.35, G + 5.5, 0.5, stone);
  }
  // the middle comes forward
  const M = S.face(F.at(m - h, 0.9), F.at(m + h, 0.9), c), W = M.L;
  M.box(0, W, -1.5, 0, 0, G, stone, { pat: [SLABS, 1.3, 0.6], flood: 0.7 });
  M.box(0, W, -1.5, -0.1, G, eaves, 0x9c3a2c, { flood: 1 });
  for (let k = 0; k < n; k++) {
    const u = w * (k + 0.5);
    M.box(u - 1.35, u + 1.35, -0.1, 0.06, 0.1, G - 1.2, 0xb98a2f, { pat: [GLASS, 0.9, 1.45], lit: 1, flood: 1 }); // gilded iron doors
    M.box(u - 1.45, u + 1.45, -0.1, 0.1, G - 1.25, G - 0.9, stone);
    archway(M, u, 1.5, -0.12, 0.12, G + 4.3, eaves - 0.9, stone, { n: 8, ring: 0.3, o: { flood: 0.7 } });
    for (const s of [-1, 1]) M.box(u + s * 1.76 - 0.27, u + s * 1.76 + 0.27, -0.12, 0.12, G, eaves - 0.9, stone, { flood: 0.7 });
    pane(M, u, 2.5, G + 0.2, G + 4.6, NEO, 0x9c3a2c, { v: -0.09, flood: 1, lit: 0.8 });
    M.box(u - 0.95, u + 0.95, -0.1, 0.14, G + 4.1, G + 4.3, stone), gable(M, u - 1, u + 1, -0.1, 0.16, G + 4.3, 0.5, stone);
    M.box(u - 1.5, u + 1.5, 0.05, 0.3, G + 0.1, G + 1.05, stone, { pat: [ARCHES, 0.4, 0.95], from: G + 0.1, lit: 0, flood: 0.7 });
  }
  for (let k = 0; k <= n; k++) {
    const u = Math.min(W - 0.5, Math.max(0.5, w * k));
    M.box(u - 0.68, u + 0.68, 0, 1.35, 0, G + 0.2, stone, { pat: [SLABS, 1.4, 0.6], flood: 0.7 });
    M.box(u - 0.55, u + 0.55, 0.1, 1.25, G + 0.2, G + 1.15, stone, { flood: 0.7 });
    M.columns([u], 0.68, 0.36, G + 1.15, eaves - 0.9, 0xeadfc8, 12);
    M.box(u - 0.62, u + 0.62, 0, 1.4, eaves - 0.9, eaves + 0.5, stone, { flood: 0.7 });
    M.box(u - 0.5, u + 0.5, 0, 1.2, eaves + 0.9, eaves + 2.3, stone, { flood: 0.7 });
  }
  M.box(0, W, -1.5, 0.35, eaves - 0.9, eaves + 0.45, stone, { flood: 0.7 });
  M.box(-0.3, W + 0.3, -1.5, 0.75, eaves + 0.45, eaves + 0.9, stone, { flood: 0.7 });
  M.box(0, W, -0.6, 0.5, eaves + 0.9, eaves + 1.95, stone, { pat: [ARCHES, 0.42, 1.05], from: eaves + 0.9, lit: 0, flood: 0.7 });
  for (let k = 1; k < n; k++) M.box(w * k - 0.13, w * k + 0.13, 1.4, 1.7, 3.2, 3.9, 0xf6e2a8, { flood: 1 }); // lanterns
  S.block(M.quad(0, W, -1, 1.4));
}

/** Name, footprints it replaces, recipe. */
export const CENTRE = [
  ['Τράπεζα της Ελλάδος', ['r2954945'], bankOfGreece],
  ['Παλαιά Βουλή', ['r19040143'], oldParliament],
  ['Ιλίου Μέλαθρον', ['w81916363', 'w222362262'], iliou],
  ['Αρσάκειο', ['r5652440'], arsakeion],
  ['Rex', ['w225608256'], rex],
  ['Μέγαρο Σερπιέρη', ['w223875934'], serpieri],
  ['City Link', ['w220948817', 'w224903031', 'w224903035', 'w224903036'], cityLink],
  ['Υπουργείο Οικονομικών', ['r1231171'], finance],
  ['Γωνία Σταδίου', ['w223178765'], corner],
  ['Μέγαρο Πάλλη', ['w176782833'], pallis],
  ['Γωνία Ερμού', ['w176782834'], ermou],
  ['Πολεμικό Μουσείο', ['r1231213'], warMuseum],
  ['Εθνική Πινακοθήκη', ['w65010940', 'w60438321'], gallery],
  ['Γαλλική Πρεσβεία', ['w23183003'], frenchEmbassy],
  ['Εθνικό Ίδρυμα Ερευνών', ['r2920467'], researchFoundation],
  ['Εθνικό Θέατρο', ['w228904505'], nationalTheatre],
  ['Μέγαρο Μελά', ['r2986437'], melas],
  ['Εθνική Τράπεζα', ['r17278926'], ethniki],
  ['Βαρβάκειος Αγορά', ['w152257802'], varvakios],
  ['Μουσείο Μπενάκη', ['w23183030'], benaki],
  ['Μέγαρο Σταθάτου', ['w220890939'], stathatos],
  ['Πύλη του Αδριανού', ['w175107932'], hadrian],
];
