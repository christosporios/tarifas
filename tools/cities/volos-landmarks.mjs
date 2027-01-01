// The famous buildings of Volos. Written like those of Larissa and Thessaloniki: metres along (u) and out of (v) a wall, and the words of ../site.mjs.
// The outlines are the map's. Heights and colours are read off photographs, against doors, storeys and people: each recipe says which, and of what year.
import { GLASS, ROUGH, SLABS, circle, grow, range } from '../site.mjs';
import { across, light, out } from '../more.mjs';
import { arch, gabled, lerp, mid, pace, ring, row } from './shapes.mjs';

const IRON = 0x2f3133, TILE = 0xa9583c;
const cross = (S, [x, z], y, h = 1.4, col = 0xd9d2b4) => (S.prism(circle(x, z, 0.09, 4), y, y + h, col), S.prism([[x - h * 0.3, z - 0.07], [x + h * 0.3, z - 0.07], [x + h * 0.3, z + 0.07], [x - h * 0.3, z + 0.07]], y + h * 0.58, y + h * 0.58 + 0.16, col));
/** Plain windows with frames, evenly along a wall, floor over floor. */
const grid = (F, n, ys, w, h, o = {}) => { for (const y of ys) row(F, n, w, y, y + h, { flat: true, bars: [w / 2, h / 2], ...o }); };
/** Whether a wall looks the same way as another. */
const same = (F, G) => F.n[0] * G.n[0] + F.n[1] * G.n[1];
/** Two slopes that stand out over the gable on all sides, so that one sees the wall under them. F: the wall with the gable; the roof goes back from it as deep as `deep` says. */
function pitched(S, F, h, rise, over, tiles, under, deep) {
  const m = F.L / 2, low = h - (rise * over) / m, side = (v, u) => [[u, low + 0.18], [m, h + rise + 0.18], [m, h + rise], [u, low]].map(([u, y]) => { const [x, z] = F.at(u, v); return [x, y, z]; });
  for (const u of [-over, F.L + over]) S.skin([side(over, u), side(-deep - over, u)], [tiles, under, under, under]);
}
/** An arch on two piers through a wall of thickness d, as wide as the wall. */
const gate = (F, r, d, y0, spring, top, col, o) => { const m = F.L / 2; F.box(0, m - r, -d, 0, y0, top, col, o), F.box(m + r, F.L, -d, 0, y0, top, col, o), arch(F, m, r, -d, 0, spring, top, col, { n: 10 }); };

// ---------------------------------------------------------------- the middle of the town
/** Άγιος Νικόλαος, by Ζάχος, 1934, from photographs of 2017 and older ones (Wikimedia Commons): courses of pale stone between brick, a tower with a low dome at each end of the front, a round bay over the door, and the big dome of sixteen windows. Its back was not to be seen. */
function nikolaos(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([-11, -10.8], [-3.9, 15.5], c), L = F.L, D = 29, STONE = 0xd9b48c, TRIM = 0xe0d6c2, BRICK = 0xb5613f, o = { pat: [ROUGH, 0.85, 0.4] }, deep = across(F, 90), q = (u0, u1, v0, v1) => F.quad(u0, u1, v0, v1);
  S.settle(R, 0.7), (S.flood = 0.95);
  S.prism(grow(R, 0.15), 0, 0.75, 0xc9c2b4, { pat: [SLABS, 1.6, 0.4] });
  F.box(5, L - 5, 0, 1.8, 0, 0.35, 0xd3cdc0), F.box(5.6, L - 5.6, 0, 1.2, 0.35, 0.7, 0xd3cdc0);
  S.prism(q(0, L, -D, -3.4), 0.7, 9.1, STONE, { ...o, roof: TILE }), S.prism(q(-0.25, L + 0.25, -D - 0.25, -3.2), 9.1, 9.35, TRIM, { roof: TILE });
  // nave and arms, one over the other
  S.prism(q(5.2, L - 5.2, -D + 2, -5.5), 9, 12.2, STONE, o), S.prism(q(4.9, L - 4.9, -D + 1.7, -5.2), 12.2, 13.1, TILE, { shape: 2, rh: 0.8 });
  const m = L / 2, M = -14.2, P = F.at(m, M);
  S.prism(q(m - 5.8, m + 5.8, M - 5.8, M + 5.8), 12, 15.3, STONE, o), S.prism(q(m - 6.1, m + 6.1, M - 6.1, M + 6.1), 15.3, 16, TILE, { shape: 2, rh: 0.6 });
  const drum = circle(...P, 5, 16);
  S.prism(drum, 15.3, 19.9, STONE, o), S.prism(circle(...P, 5.35, 24), 19.5, 19.9, TRIM), S.prism(circle(...P, 5.3, 28), 19.9, 23.1, TILE, { shape: 5, rh: 3.2 }), cross(S, P, 23, 1.8);
  for (const G of S.around(drum)) light(G, G.L / 2, 0.85, 16.1, 18.9, { frame: TRIM, rim: 0.24, bars: [0.42, 0.7] }), G.box(-0.14, 0.14, -0.1, 0.2, 15.6, 19.6, TRIM);
  // the bay in the middle of the front
  const B = F.at(m, -4), bay = circle(...B, 2.5, 12);
  S.prism(bay, 9, 14.1, STONE, o), S.prism(circle(...B, 2.75, 12), 14, 14.25, TRIM), S.prism(circle(...B, 2.8, 16), 14.25, 15.5, TILE, { shape: 5, rh: 1.2 });
  for (const G of S.around(bay)) if (same(G, F) > -0.3) light(G, G.L / 2, 0.5, 11.7, 13.4, { frame: TRIM, rim: 0.16, bars: [0.25, 0.6] });
  for (const u of [m - 5.9, m + 5.9]) light(S.face(F.at(0, -5.5), F.at(L, -5.5), c), u, 0.5, 10.2, 11.2, { frame: TRIM, rim: 0.3 });
  // the wall of the front: arcades below, rows of five above
  S.prism(q(4.9, L - 4.9, -3.45, -3.3), 0.7, 5, 0x5b1f22);
  for (const s of [0, 1]) {
    const u0 = s ? m + 2.8 : 5.2, w = 5.7, k = w / 3;
    F.box(u0, u0 + w, -3.4, 0, 5, 9.1, STONE, { ...o, roof: TILE }), F.box(u0 - 0.1, u0 + w + 0.1, -0.1, 0.14, 5, 5.25, TRIM), F.box(u0 - 0.2, u0 + w + 0.2, -3.4, 0.35, 9.05, 9.4, TILE);
    for (let i = 0; i < 3; i++) arch(F, u0 + (i + 0.5) * k, k / 2 - 0.12, -0.5, 0, 3.6, 5, STONE, { n: 10 }), ring(F, u0 + (i + 0.5) * k, k / 2 - 0.16, 0.24, -0.4, 0.06, 3.6, TRIM);
    F.columns([u0 + k, u0 + 2 * k], -0.25, 0.2, 0.7, 3.65, TRIM, 8);
    for (const u of [u0 - 0.1, u0 + w + 0.1]) F.box(u - 0.14, u + 0.14, -0.5, 0, 0.7, 5, STONE, o);
    for (let i = 0; i < 5; i++) light(F, u0 + 0.57 + i * 1.14, 0.74, 6, 8, { frame: TRIM, rim: 0.16, bars: [0.37, 0.5] });
  }
  F.box(m - 2.75, m + 2.75, -3.4, 0.3, 0.7, 8.4, STONE, o), S.prism(q(m - 2.75, m + 2.75, -3.4, 0.3), 8.4, 10.2, STONE, { ...o, shape: 4, rh: 1.7, dir: F.along(), roof: TILE });
  const N = S.face(F.at(0, 0.3), F.at(L, 0.3), c);
  ring(N, m, 1.5, 0.75, -0.05, 0.1, 7.3, TRIM, { n: 14 }), N.box(m - 1.5, m + 1.5, 0, 0.05, 0.75, 5.3, 0xc4c2bb), light(N, m, 2.8, 5.45, 8.65, { v: 0.02, frame: 0x7b4d35, rim: 0.12, glass: 0xc89a45, door: true, bars: [3, 3] });
  N.S.prism(N.quad(m - 0.55, m + 0.55, 0.1, 0.14), 5.6, 8, 0x5a4a58, { shape: 4, rh: 0.55, dir: N.along() });
  light(N, m, 2, 0.75, 4.2, { v: 0.05, frame: TRIM, rim: 0.3, glass: 0x8a5a30, door: true });
  // the towers at the ends
  for (const [u0, u1] of [[-0.1, 5], [L - 5, L + 0.1]]) {
    const t = q(u0, u1, -5.1, 0.35), G = S.face(F.at(u0, 0.35), F.at(u1, 0.35), c), w = G.L / 2;
    S.prism(t, 0.7, 10, STONE, o), S.prism(grow(t, 0.2), 9.95, 10.2, TRIM), S.prism(grow(t, 0.3), 10.2, 10.9, TILE, { shape: 2, rh: 0.6 });
    S.prism(circle(...mid(t), 2.35, 16), 10.2, 11.1, TRIM), S.prism(circle(...mid(t), 2.55, 20), 11.1, 12.4, TILE, { shape: 5, rh: 1.2 });
    for (const E of S.faces(t)) {
      if (E !== G && same(E, F) < -0.5) continue;
      ring(E, E.L / 2, 1.2, 0.35, -0.05, 0.1, 7.7, TRIM), ring(E, E.L / 2, 0.85, 0.3, -0.05, 0.07, 7.7, BRICK);
      for (const d of [-0.78, 0, 0.78]) light(E, E.L / 2 + d, 0.5, 6, d ? 7.8 : 8.4, { frame: TRIM, rim: 0.12, bars: [0.25, 0.5] });
      for (const d of [-0.42, 0.42]) light(E, w + d, 0.55, 1.9, 4.2, { frame: TRIM, rim: 0.13, glass: 0xcfc9b4, door: true });
    }
  }
  // along the sides: blind arcades, and smaller windows over them
  for (const G of [S.face(F.at(0, -5.4), F.at(0, -D), c), S.face(F.at(L, -5.4), F.at(L, -D), c)]) row(G, 7, 1.6, 1.4, 4.6, { frame: TRIM, rim: 0.26, glass: 0x3a2f2c, bars: [0.8, 0.8] }), row(G, 9, 0.8, 6, 8, { frame: TRIM, rim: 0.18, bars: [0.4, 0.5] }), G.box(0, G.L, -0.1, 0.12, 5.1, 5.35, TRIM);
}

/** Its bell tower, 1886-1890, older than the church, from photographs of 2017 (Wikimedia Commons): grey stone below, three open storeys of marble that get narrower, a clock on each side. The outline is that of the steps round it. */
function belfry(S, [b]) {
  const R = b.rings[0], c = mid(R), MARBLE = 0xe6dac4, SHADE = 0xd8c9ae, base = S.faces(R), F = base[0], q = (r) => F.quad(F.L / 2 - r, F.L / 2 + r, -base[1].L / 2 - r, -base[1].L / 2 + r);
  S.settle(R, 0.6), (S.flood = 1);
  S.prism(R, 0, 0.22, 0xe4e0d6), S.prism(grow(R, -0.45), 0.2, 0.42, 0xe4e0d6);
  S.prism(q(2.6), 0.4, 1.8, 0x9f9783, { pat: [SLABS, 1.4, 0.7] }), S.prism(q(2.5), 1.8, 3.1, 0xa8a08c, { pat: [SLABS, 1.4, 0.65] });
  S.prism(q(2.3), 3.1, 8.8, MARBLE, { pat: [SLABS, 3, 0.42] }), S.prism(q(2.5), 8.6, 9, MARBLE), S.prism(q(2.75), 9, 9.35, MARBLE);
  for (const E of S.faces(q(2.3))) S.prism(E.quad(E.L / 2 - 0.85, E.L / 2 + 0.85, -0.05, 0.05), 3.1, 7.9, SHADE, { shape: 4, rh: 0.85, dir: E.along() }), ring(E, E.L / 2, 0.85, 0.42, -0.05, 0.09, 7.05, MARBLE);
  for (const E of S.faces(q(2.55))) E.fins(0.15, E.L - 0.15, 12, 0.13, -0.18, -0.04, 9.35, 9.95, MARBLE), E.box(0, E.L, -0.24, 0, 9.95, 10.1, MARBLE);
  for (const [r, y0, spring, top, w] of [[1.85, 9.35, 12.3, 13.9, 0.95], [1.62, 14.4, 17, 18.5, 0.8]]) {
    for (const E of S.faces(q(r))) {
      gate(E, w, 0.45, y0, spring, top, MARBLE), ring(E, r, w, 0.16, -0.05, 0.05, spring, SHADE);
      for (const u of [0.18, E.L - 0.18]) E.box(u - 0.18, u + 0.18, 0, 0.12, y0, top - 0.3, MARBLE), E.box(u - 0.26, u + 0.26, 0, 0.2, top - 0.75, top - 0.4, SHADE);
      E.box(0, E.L, -0.2, -0.1, y0, y0 + 0.7, MARBLE);
    }
    S.prism(q(r - 0.05), top, top + 0.2, SHADE), S.prism(q(r + 0.28), top + 0.15, top + 0.45, MARBLE);
  }
  for (const d of [-0.5, 0.5]) S.prism(circle(...F.at(F.L / 2 + d, -base[1].L / 2 + d * 0.3), 0.36, 8), 10.6, 11.6, 0x5a5a4c, { shape: 6, rh: 0.75 });
  S.prism(q(1.4), 18.9, 22.1, MARBLE), S.prism(q(1.5), 18.9, 19.5, MARBLE), S.prism(q(1.72), 22.1, 22.5, MARBLE);
  for (const E of S.faces(q(1.4))) {
    const m = E.L / 2, dial = (r) => Array.from({ length: 16 }, (_, k) => [m + Math.cos((k / 16) * 6.2832) * r, 21 + Math.sin((k / 16) * 6.2832) * r]);
    for (const [r, v, col] of [[0.86, 0.05, 0x22211f], [0.76, 0.08, 0xf4f1e6]]) S.skin([-0.05, v].map((t) => dial(r).map(([u, y]) => { const [x, z] = E.at(u, t); return [x, y, z]; })), col, { flood: 1 });
    E.box(m - 0.04, m + 0.04, 0.08, 0.11, 20.95, 21.6, 0x1c1b19), E.box(m - 0.02, m + 0.46, 0.08, 0.11, 20.96, 21.04, 0x1c1b19), light(E, m, 0.5, 19.2, 19.95, { frame: SHADE, rim: 0.08 });
    S.prism(E.quad(-0.3, E.L + 0.3, -1, 0.32), 22.5, 23.2, MARBLE, { shape: 1, rh: 0.65, dir: across(E) });
  }
  S.prism(circle(...c, 0.75, 8), 22.9, 24.4, MARBLE, { shape: 6, rh: 0.9 }), cross(S, c, 24.2, 1.3, 0xe9e2d2);
}

/** The Αχίλλειον, a cinema since 1925, from photographs of 2010 and 2013 (Wikimedia Commons): two corner blocks with round tops, between them three arches before a dark red porch. */
function achilleion(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([-82.8, 235.9], [-68.7, 244.9], c), L = F.L, WALL = 0xe9d59a, TRIM = 0xf5f1e6, k = 2.25, m = L / 2;
  S.settle([F.at(1, 1), F.at(L - 1, 1), ...R], 0.4), (S.flood = 1);
  S.prism(F.quad(0, L, -43.6, -4), 0, 8.2, 0xe2d2a4, { roof: 0xa89f90 }), S.prism(F.quad(0.5, L - 0.5, -43, -10), 8.2, 10, TILE, { shape: 1, rh: 1.7, dir: across(F, 90) });
  const porch = 5.05;
  for (const [u0, u1] of [[0, porch - 0.1], [L - porch + 0.1, L]]) {
    const u = (u0 + u1) / 2;
    F.box(u0, u1, -4.2, 0.12, 0, 7.4, WALL), F.box(u0 - 0.15, u1 + 0.15, -4.2, 0.35, 7.25, 7.6, TRIM), F.box(u0, u1, -0.6, 0.12, 7.6, 8.5, WALL), S.prism(F.quad(u0 + 0.5, u1 - 0.5, -0.6, 0.12), 8.3, 9.6, WALL, { shape: 4, rh: 1.2, dir: F.along(), roof: TRIM }), S.prism(F.quad(u0 + 0.4, u1 - 0.4, -0.7, 0), 8.3, 9.8, TRIM, { shape: 4, rh: 1.35, dir: F.along() });
    for (const t of [u0 + 0.28, u1 - 0.28]) F.box(t - 0.27, t + 0.27, 0, 0.24, 0.3, 7.3, TRIM), F.box(t - 0.33, t + 0.33, -0.6, 0.3, 7.6, 8.75, TRIM);
    light(F, u, 1.75, 1.7, 5.55, { v: 0.1, frame: TRIM, rim: 0.05, glass: 0xf5f1e6, door: true }), light(F, u, 1.15, 1.95, 4.1, { v: 0.2, frame: 0x8a8f90, rim: 0.05, lit: 0.6, bars: [0.38, 0.36] }), F.box(u - 0.6, u + 0.6, 0.15, 0.25, 4.75, 5.15, 0x5a6266, { shape: 0 });
    F.box(u - 1, u + 1, 0.1, 0.2, 8.25, 8.4, TRIM);
  }
  F.box(porch - 0.1, L - porch + 0.1, -4.2, -3.9, 0, 6, 0x4a1118), F.box(porch - 0.1, L - porch + 0.1, -4, -0.4, 5.6, 5.8, 0x6a2a2a), F.box(porch - 0.1, L - porch + 0.1, -4.2, 0, 6.9, 7.15, 0xb9b0a0);
  F.box(porch - 0.1, L - porch + 0.1, -0.45, 0, 5.5, 8.3, WALL), F.box(porch - 0.1, L - porch + 0.1, -0.5, 0.25, 6.95, 7.25, TRIM), F.box(porch - 0.1, L - porch + 0.1, -0.5, 0.15, 8.2, 8.45, TRIM);
  for (const i of [-1, 0, 1]) arch(F, m + i * k, k / 2 - 0.22, -0.45, 0, 4.15, 5.5, WALL, { n: 12 }), ring(F, m + i * k, k / 2 - 0.22, 0.2, -0.45, 0.08, 4.15, TRIM, { n: 12 }), light(F, m + i * k, 1.3, 0.3, 3.7, { v: -3.85, frame: 0x8a9294, rim: 0.12, lit: 0.9, bars: [0.33, 0.8] });
  for (const i of [-1.5, -0.5, 0.5, 1.5]) F.box(m + i * k - 0.22, m + i * k + 0.22, -0.45, 0.05, 0, 4.2, TRIM);
  F.S.prism(F.quad(m - 1.4, m + 1.4, -0.3, 0), 8.4, 9.2, TRIM, { shape: 1, rh: 0.7, dir: across(F) }), S.prism(circle(...F.at(m, -0.3), 0.05, 5), 9, 11.4, 0xd9dbd9);
  F.sign('ΑΧΙΛΛΕΙΟΝ', m, 0.1, 7.72, 0.5, 0xa88a4a, { glow: 0.5 });
  for (const G of [S.face(R[0], R[1], c), S.face(R[2], R[3], c)]) grid(G, 7, [2.4], 1.1, 1.8, { frame: TRIM });
}

/** The bank of Greece, 1930s, from a photograph of the last years (Wikimedia Commons): a white front on steps, four round columns before tall dark glass. */
function bank(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([-127.9, 202.6], [-108.7, 214.5], c), L = F.L, WALL = 0xe9e2d2, m = L / 2;
  S.settle(R, 0.5), (S.flood = 0.95);
  S.prism(grow(R, 0.1), 0, 1.5, 0xc9c5bb, { pat: [SLABS, 1.5, 0.5] });
  S.prism(F.quad(0, L, -23.6, -3), 1.5, 10.1, WALL, { roof: 0xb9b3a6 });
  for (const [u0, u1] of [[0, 6.6], [L - 6.6, L]]) F.box(u0, u1, -3.2, 0, 1.5, 9, WALL);
  F.box(0, L, -3.2, 0, 8.2, 10.1, WALL), F.box(-0.3, L + 0.3, -3.2, 0.4, 9.9, 10.3, WALL), F.box(0.2, L - 0.2, -1, 0.05, 10.3, 11, WALL), S.prism(grow(R, 0.25), 9.95, 10.3, WALL, { roof: 0xb9b3a6 });
  F.box(6.6, L - 6.6, -3.05, -2.9, 1.5, 8.2, 0x2b3338, { pat: [GLASS, 2.35, 2.6], from: 1.5, lit: 0.5 });
  const cols = range(8, L - 8, 4);
  F.columns(cols, -0.55, 0.42, 1.5, 8.25, WALL, 14);
  for (const u of range(7.3, L - 7.3, 5)) F.box(u - 0.25, u + 0.25, -3, -2.7, 1.5, 8.2, WALL);
  F.box(m - 0.9, m + 0.9, -2.9, -2.75, 1.5, 4.6, 0x22303a), F.box(m - 1.1, m + 1.1, -2.9, -2.65, 4.6, 5, WALL);
  for (const u of [3.3, L - 3.3]) light(F, u, 1.45, 2.4, 5.4, { frame: 0xd8cfba, flat: true, bars: [0.24, 0.24], glass: 0x4a4f50 }), light(F, u, 1.35, 7, 7.8, { frame: 0xd8cfba, flat: true });
  for (let i = 0; i < 5; i++) F.box(3.4 - i * 0.1, L - 3.4 + i * 0.1, 0, 0.35 * (5 - i), 0.3 * i, 0.3 * (i + 1), 0xd9d5ca);
  for (const G of S.around(R)) if (same(G, F) < 0.5) grid(G, 5, [2.6, 6.6], 1.3, 1.9, { frame: 0xd8cfba });
  F.sign('ΤΡΑΠΕΖΑ ΤΗΣ ΕΛΛΑΔΟΣ', m, 0.05, 9.25, 0.62, 0x4b4637), S.prism(circle(...F.at(m, -1.2), 0.06, 5), 11, 16, 0xe4e4e0);
}

/** The court house, 1930s, from a photograph of its garden side (Wikimedia Commons, 2017): pale yellow, two tall floors, the middle a step forward with a balcony on brackets over the door. */
function courts(S, [b]) {
  const R = b.rings[0], c = mid(R), WALL = 0xeee2b4, TRIM = 0xf3ecd2, F = S.face([-172.7, -347.2], [-165.5, -356.9], c), L = F.L, m = L / 2, H = 13;
  S.settle(R, 0.5), (S.flood = 0.55);
  S.prism(grow(R, 0.1), 0, 1.1, 0xc8c0a6), S.prism(R, 1.1, H, WALL, { roof: 0xb0a78f }), S.prism(grow(R, 0.35), H - 0.5, H - 0.15, TRIM), S.prism(grow(R, 0.05), H - 0.15, H + 0.5, WALL, { holes: [grow(R, -0.4)], roof: TRIM }), S.prism(grow(R, 0.08), 6.1, 6.4, TRIM);
  for (const G of S.around(R)) {
    if (G.L < 5 || Math.hypot(G.a[0] - F.a[0], G.a[1] - F.a[1]) < 0.3 || Math.hypot(G.at(G.L, 0)[0] - F.a[0], G.at(G.L, 0)[1] - F.a[1]) < 0.3) continue;
    const n = Math.max(1, Math.round(G.L / 3.2));
    grid(G, n, [1.9], 1.35, 2.9, { frame: TRIM, bars: [0.45, 0.48], glass: 0x4b555a }), grid(G, n, [7.4], 1.35, 3, { frame: TRIM, bars: [0.68, 0.75] });
  }
  F.box(0.02, L - 0.02, -0.5, 0.1, H, H + 0.9, WALL, { roof: TRIM }), F.box(m - 2.4, m + 2.4, 0, 0.12, 6.6, H - 2.4, TRIM);
  light(F, m, 1.9, 7.3, 10.3, { v: 0.12, frame: WALL, flat: true, bars: [0.48, 0.75], lit: 0.7 });
  F.box(m - 3.2, m + 3.2, 0, 1.4, 6.1, 7.2, TRIM);
  for (const u of [m - 2.6, m - 1.9, m + 1.9, m + 2.6]) F.box(u - 0.14, u + 0.14, 0, 1.1, 5.2, 6.1, WALL);
  light(F, m, 2.1, 0.7, 4.6, { frame: TRIM, rim: 0.4, flat: true, glass: 0x2b3238, door: true }), F.box(m - 2.4, m + 2.4, 0, 1.6, 0, 0.35, 0xd9d4c6), F.box(m - 2, m + 2, 0, 1, 0.35, 0.7, 0xd9d4c6);
  F.sign('ΔΙΚΑΣΤΙΚΟΝ', m, 0.1, 11.9, 0.62, 0x9a7a3c, { serif: true }), F.sign('ΜΕΓΑΡΟΝ', m, 0.1, 11.1, 0.62, 0x9a7a3c, { serif: true });
}

// ---------------------------------------------------------------- along the sea
/** The storehouse of tobacco of the brothers Παπαστράτος, 1935, now the university, from photographs taken over the water in the last years and on the quay (Wikimedia Commons): four floors of yellow plaster with a white band painted across, a round tower with a lead dome at each corner to the sea. The two newer houses round the same court are drawn plainer, as less of them was to be seen. */
function papastratos(S, [old, north, east]) {
  const R = old.rings[0], a = [94.5, 347.1], e = [124, 365.4], c = [115, 349], F = S.face(a, e, c), L = F.L, WALL = 0xe5c987, TRIM = 0xe9dcb4, ys = [2.7, 6.9, 11.1, 15.3], q = grow(R, 0), r = 3.3;
  S.settle(R, 0.5), (S.flood = 0.7);
  const cut = R.flatMap((p) => (Math.hypot(p[0] - a[0], p[1] - a[1]) < 1 || Math.hypot(p[0] - e[0], p[1] - e[1]) < 1 ? [] : [p]));
  const tops = [F.at(r, -r), F.at(L - r, -r)], ends = [[F.at(0, -r), F.at(r, 0)], [F.at(L - r, 0), F.at(L, -r)]];
  const body = R.flatMap((p) => (Math.hypot(p[0] - a[0], p[1] - a[1]) < 1 ? ends[0] : Math.hypot(p[0] - e[0], p[1] - e[1]) < 1 ? ends[1] : [p])), turned = body.length === R.length + 2 && order(body) ? body : [...ends[0], ...ends[1], ...cut.sort((p, t) => Math.atan2(t[1] - c[1], t[0] - c[0]) - Math.atan2(p[1] - c[1], p[0] - c[0]))];
  S.prism(grow(turned, 0.1), 0, 1.9, 0xa9acab), S.prism(turned, 1.9, 19.3, WALL, { roof: 0xb0a48c }), S.prism(grow(turned, 0.3), 18.9, 19.3, TRIM), S.prism(turned, 19.3, 20, WALL, { holes: [grow(turned, -0.4)], roof: TRIM });
  S.prism(F.quad(7, L - 7, -17, -5), 19.3, 20.9, 0xcbb583), S.prism(F.quad(6, L - 6, -18, -4), 20.9, 23.2, 0x8a3a2c, { shape: 2, rh: 2.2 });
  const window = (G, u, y, w = 1.15, h = 2.35) => light(G, u, w, y, y + h, { flat: true, frame: TRIM, rim: 0.12, bars: [w / 2, h * 0.72], lit: 0.45 });
  for (const y of ys) for (let k = 0; k < 6; k++) window(F, r + 2.9 + ((L - 2 * r - 5.8) * k) / 5, y);
  // the white band goes up across the wall between the third and the sixth window
  S.skin([[8.2, 13.4, 1.9], [L - 8.8, L - 4.4, 18.9]].map(([u0, u1, y]) => [[u0, 0.03], [u1, 0.03], [u1, -0.05], [u0, -0.05]].map(([u, v]) => { const [x, z] = F.at(u, v); return [x, y, z]; })), 0xeee9d8);
  for (const p of tops) {
    const t = circle(...p, r, 20);
    S.prism(t, 0, 1.95, 0xa9acab), S.prism(t, 1.9, 23, WALL), S.prism(circle(...p, r + 0.25, 20), 19.1, 19.5, TRIM), S.prism(circle(...p, r + 0.4, 20), 22.8, 23.2, TRIM), S.prism(circle(...p, r + 0.05, 24), 23.2, 26.2, 0x9b9d98, { shape: 5, rh: 2.9 }), S.prism(circle(...p, 0.35, 8), 26.1, 26.7, 0x9b9d98), S.prism(circle(...p, 0.05, 4), 26.7, 29.6, IRON);
    const from = Math.atan2(p[1] - mid(tops)[1], p[0] - mid(tops)[0]);
    for (const turn of [-0.95, -0.2, 0.55, 1.3]) { // seen from the quay: towards the sea and round the corner
      const s = p === tops[0] ? -1 : 1, t0 = from + s * (0.2 + turn), P = [p[0] + Math.cos(t0) * r, p[1] + Math.sin(t0) * r], d = [-Math.sin(t0), Math.cos(t0)], G = S.face([P[0] - d[0], P[1] - d[1]], [P[0] + d[0], P[1] + d[1]], p);
      for (const y of ys) if (!(y === ys[0] && turn === 0.55)) window(G, 1, y, 1.05);
      light(G, 1, 0.9, 20.3, 21.9, { flat: true, frame: TRIM, rim: 0.1 });
      if (turn === 0.55) light(G, 1, 1.7, 0.3, 4.9, { v: 0.08, flat: true, frame: 0xf1ede0, rim: 0.4, glass: 0x26342f, door: true });
    }
  }
  for (const G of S.around(R)) if (G.L > 12 && Math.abs(same(G, F)) < 0.5) for (const y of ys) for (let k = 0; k < Math.floor((G.L - 5) / 3.6); k++) { const from = Math.min(...[a, e].map((p) => Math.hypot(G.a[0] - p[0], G.a[1] - p[1]))) < 1; window(G, (from ? 5.4 : 1.8) + k * 3.6, y); }
  F.sign('ΠΑΝΕΠΙΣΤΗΜΙΟ ΘΕΣΣΑΛΙΑΣ', L * 0.44, 0.06, 10.4, 0.42, 0x5a4a34);
  for (const [w, h] of [[north, 17.4], [east, 18.6]]) if (w) {
    const Q = w.rings[0], n = Math.round((h - 1) / 4);
    S.prism(Q, 0, h, 0xe4e4e0, { roof: 0xb5b5b0 }), S.prism(grow(Q, 0.12), h, h + 0.5, 0xeeeeea, { holes: [grow(Q, -0.3)] });
    for (const G of S.around(Q)) if (G.L > 5) for (let f = 0; f < n; f++) G.box(0.8, G.L - 0.8, -0.05, 0.06, 1 + f * 4, 3.4 + f * 4, 0x33434d, { pat: [GLASS, 1.6, 2.4], from: 1 + f * 4, lit: 0.6 });
  }
}
/** Whether a ring still goes round without crossing itself. */
const order = (r) => { const X = (a, b, p, q) => { const s = (u, v, w) => Math.sign((v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0])); return s(a, b, p) !== s(a, b, q) && s(p, q, a) !== s(p, q, b); }; return !r.some((a, i) => r.some((p, j) => Math.abs(i - j) > 1 && Math.abs(i - j) < r.length - 1 && X(a, r[(i + 1) % r.length], p, r[(j + 1) % r.length]))); };

/** Άγιος Κωνσταντίνος, 1936 by Ζάχος, on the quay, from photographs of 2017 and older ones (Wikimedia Commons): grey rubble, a porch of five arches between two walls, a mosaic in the gable, and the tall square bell tower with a clock drawn in numbers. */
function konstantinos(S, [b]) {
  const R = b.rings[0], c = [580, 643], F = S.face([571.5, 627.4], [560.8, 644.5], c), L = F.L, STONE = 0xc8bba5, TRIM = 0xddd6c8, BRICK = 0xb3563c, o = { pat: [ROUGH, 0.55, 0.32] }, D = 28.9, m = L / 2, all = across(F), q = (u0, u1, v0, v1) => F.quad(u0, u1, v0, v1);
  S.settle(R, 0.5), (S.flood = 0.95);
  S.prism(q(-0.1, L + 0.1, -D, 0.15), 0, 0.5, 0xcac4b6), F.box(4, L - 4, 0, 1.2, 0, 0.25, 0xe3dfd5);
  S.prism(q(0, L, -D, -7.6), 0.4, 8, STONE, o), S.prism(q(-0.4, L + 0.4, -D - 0.4, -7.2), 8, 10, TILE, { shape: 2, rh: 1.9 });
  // nave with its gable, and the lower rooms on both sides of it over the porch
  gabled(S, q(m - 5.6, m + 5.6, -D, -3.4), 0.4, 11.2, 3, STONE, TILE, all, o);
  S.prism(q(3.4, L - 0.2, -7.6, -3.6), 0.4, 7.4, STONE, o), S.prism(q(3, L + 0.1, -7.6, -3.2), 7.4, 8.6, TILE, { shape: 3, rh: 1.1, dir: out(F) });
  S.prism(q(0, 3.6, -7.6, -3.8), 0.4, 6.3, STONE, o), S.prism(q(-0.3, 3.6, -7.6, -3.4), 6.3, 7, TILE, { shape: 3, rh: 0.6, dir: out(F) });
  F.box(m - 5.6, m + 5.6, -3.5, -3.02, 7.4, 11.2, STONE, o);
  const N = S.face(F.at(0, -3.02), F.at(L, -3.02), c), W = S.face(F.at(0, -3.6), F.at(L, -3.6), c);
  S.prism(N.quad(m - 4.7, m + 4.7, 0, 0.06), 11.3, 13.7, 0x33604a, { shape: 1, rh: 2.4, dir: all }), S.prism(N.quad(m - 3.2, m + 3.2, 0.05, 0.1), 11.45, 13, 0xc79a3e, { shape: 1, rh: 1.5, dir: all }), N.box(m - 0.35, m + 0.35, 0.08, 0.13, 11.5, 12.8, 0x3a5f95), N.box(m - 5.5, m + 5.5, 0, 0.1, 10.95, 11.2, TRIM);
  ring(N, m, 2.45, 0.5, -0.05, 0.12, 7.9, TRIM, { n: 16 }), ring(N, m, 1.75, 0.62, -0.05, 0.08, 7.9, BRICK, { n: 14 });
  for (const d of [-1.5, 0, 1.5]) light(N, m + d, d ? 0.95 : 1.25, 5.6, d ? 8.3 : 9.4, { v: 0.05, frame: TRIM, rim: 0.2, bars: [0.4, 0.6] });
  for (const u of [m - 7, m + 7]) for (const d of [-0.75, 0, 0.75]) light(W, u + d, 0.46, 5.6, 6.9, { frame: TRIM, rim: 0.13 });
  light(W, L - 0.9, 0.5, 5.6, 6.8, { frame: TRIM, rim: 0.13 });
  cross(S, F.at(m, -3.5), 14.3, 1);
  // the porch
  F.box(0, L, -3.6, -3.45, 0.4, 4.6, 0x5d1f22), F.box(0, L, -3.6, 0, 4.35, 4.7, STONE), S.prism(q(-0.35, L + 0.35, -3.7, 0.4), 4.7, 5.6, TILE, { shape: 3, rh: 0.85, dir: out(F) });
  const w = 2.45, u0 = m - 2.5 * w;
  for (let k = 0; k < 5; k++) arch(F, u0 + (k + 0.5) * w, w / 2 - 0.14, -0.5, 0, 2.95, 4.7, STONE, { n: 10, ...o }), ring(F, u0 + (k + 0.5) * w, w / 2 - 0.14, 0.26, -0.45, 0.07, 2.95, TRIM), light(F, u0 + (k + 0.5) * w, 1.4, 0.5, 3, { v: -3.4, frame: null, flat: true, glass: k % 2 ? 0x33251f : 0x7a4a28, door: true });
  F.columns(range(u0 + w, u0 + 4 * w, 4), -0.25, 0.21, 0.5, 3, 0xf0ece2, 8);
  for (const [a, e] of [[0, u0], [u0 + 5 * w, L]]) {
    const u = (a + e) / 2, r = 0.95;
    F.box(a, u - r, -0.55, 0, 0.4, 4.7, STONE, o), F.box(u + r, e, -0.55, 0, 0.4, 4.7, STONE, o), arch(F, u, r, -0.55, 0, 2.9, 4.7, STONE, o), ring(F, u, r, 0.28, -0.4, 0.07, 2.9, TRIM), F.box(u - r, u + r, -0.35, -0.2, 0.4, 1.3, 0xd9d3c6);
  }
  for (const G of [S.face(F.at(0, -7.6), F.at(0, -D), c), S.face(F.at(L, -7.6), F.at(L, -D), c)]) for (let k = 0; k < 4; k++) for (const d of [-0.65, 0.65]) light(G, G.L * (k + 0.5) / 4 + d, 0.85, 3.4, 6.2, { frame: TRIM, rim: 0.18 });
  for (const s of [-1, 1]) { const G = S.face(F.at(m + s * 5.6, -9), F.at(m + s * 5.6, -D), c); row(G, 9, 0.9, 10, 10.9, { flat: true, frame: TRIM }); }
  const A = F.at(m, -D), apse = circle(...A, 3.7, 12);
  S.prism(apse, 0.4, 8.6, STONE, o), S.prism(circle(...A, 4, 16), 8.6, 10.6, TILE, { shape: 5, rh: 1.9 });
  for (const G of S.around(apse)) if (same(G, F) < -0.4) light(G, G.L / 2, 0.7, 4, 6.6, { frame: TRIM, rim: 0.16 });
  // the bell tower
  const t = [[562, 645.3], [558.8, 650.5], [564.4, 653.9], [567.6, 648.7]], H = 23.2, low = 17.6;
  S.prism(t, 0, low, STONE, o), S.prism(grow(t, 0.12), low, low + 0.25, TRIM), S.prism(grow(t, 0.45), H, H + 1.9, TILE, { shape: 2, rh: 1.8 }), cross(S, mid(t), H + 1.7, 1.4);
  for (const G of S.faces(t)) {
    const u = G.L / 2, r = 0.48;
    G.box(0, u - 1.7, -0.6, 0, low, H, STONE, o), G.box(u + 1.7, G.L, -0.6, 0, low, H, STONE, o);
    for (const d of [-1.14, 0, 1.14]) arch(G, u + d, r, -0.6, 0, 21.4, H, STONE, { ...o, n: 8 }), ring(G, u + d, r, 0.18, -0.4, 0.06, 21.4, TRIM, { n: 8 });
    for (const d of [-0.57, 0.57]) G.box(u + d - 0.09, u + d + 0.09, -0.5, -0.1, low, 21.4, TRIM);
    for (const d of [-1.7, 1.7]) G.box(u + d - 0.09, u + d + 0.09, -0.5, 0.03, low, 21.4, TRIM);
    G.box(u - 1.65, u + 1.65, -0.5, -0.35, low, low + 0.9, 0x55585a);
    G.box(u - 1.6, u + 1.6, 0, 0.1, 13.9, 17.2, TRIM), G.box(u - 1.45, u + 1.45, 0.02, 0.14, 14.05, 17.05, 0x33507e, { pat: [GLASS, 0.72, 0.75], from: 14.05, lit: 0.9 });
    G.beam(u, 15.5, u + 0.95, 16.2, 0.12, 0.14, 0.18, 0x15181c), G.beam(u, 15.5, u - 0.7, 14.6, 0.14, 0.14, 0.18, 0x15181c);
    light(G, u, 0.75, 2.8, 11, { frame: TRIM, rim: 0.18, bars: [0.75, 1.1] });
  }
}

// ---------------------------------------------------------------- the west: rails, tobacco, bricks
/** The railway station by Evaristo de Chirico, father of the painter, 1884, from photographs of 2017 of both sides (Wikimedia Commons): yellow plaster with brown corner stones, white patterns under eaves of carved boards, a taller house in the middle with a gable to each side, and an iron roof over the platform. */
function station(S, [b]) {
  const F = S.face([-1070.2, -419.7], [-1058.6, -385.5], [-1050, -405]), L = F.L, WALL = 0xe0a336, BROWN = 0x6b4f43, BOARD = 0x6f8a82, WHITE = 0xf2efe6, D = 15.3, front = -4.6, all = across(F), deep = across(F, 90);
  S.settle(b.rings[0], 0.5), (S.flood = 0.85);
  /** Boards along the edge of a roof with teeth hanging from them. */
  const eave = (G, u0, y0, u1, y1, v) => {
    const n = Math.max(2, Math.round(Math.abs(u1 - u0) / 0.62));
    G.beam(u0, y0 - 0.28, u1, y1 - 0.28, 0.3, v - 0.07, v, BOARD);
    for (let k = 0; k < n; k++) { const u = u0 + ((u1 - u0) * (k + 0.5)) / n, y = y0 + ((y1 - y0) * (k + 0.5)) / n; G.box(u - 0.13, u + 0.13, v - 0.05, v - 0.01, y - 0.62, y - 0.2, BOARD); }
  };
  const house = (u0, u1, v0, v1, y0, h, rise, dir, over, gap) => {
    const q = F.quad(u0, u1, v0, v1), c = mid(q);
    S.prism(q, y0, h + rise, WALL, { shape: 1, rh: rise, dir }), pitched(S, S.faces(q).find((G) => Math.abs(Math.cos(((G.along() - dir) * Math.PI) / 180)) > 0.9), h, rise, over, TILE, 0x5c4a3e, Math.abs(Math.cos(((S.faces(q)[0].along() - dir) * Math.PI) / 180)) > 0.9 ? S.faces(q)[1].L : S.faces(q)[0].L);
    for (const G of S.faces(q)) {
      const end = Math.abs(Math.cos(((G.along() - dir) * Math.PI) / 180)) > 0.9;
      for (const u of [0.32, G.L - 0.32]) G.box(u - 0.32, u + 0.32, -0.3, 0.07, y0 || 0.4, h - 0.1, BROWN, { pat: [SLABS, 0.7, 0.42] });
      const E = S.face(G.at(-over, 0), G.at(G.L + over, 0), c), m = E.L / 2, y = h - (end ? (rise * over) / (G.L / 2) : 0.35) + 0.2;
      if (end) {
        eave(E, 0, y, m, h + rise + 0.15, over + 0.06), eave(E, m, h + rise + 0.15, E.L, y, over + 0.06), S.prism(circle(...E.at(m, over), 0.09, 5), h + rise, h + rise + 1.1, BOARD);
        G.beam(0.7, h - 0.75, G.L / 2, h + rise - 1.05, 0.35, 0, 0.05, WHITE), G.beam(G.L / 2, h + rise - 1.05, G.L - 0.7, h - 0.75, 0.35, 0, 0.05, WHITE);
        for (let k = 1; k < 8; k++) if (k !== 4) { const u = (G.L * k) / 8, t = h - 0.75 + (rise - 0.3) * (1 - Math.abs(k / 4 - 1)); G.box(u - 0.13, u + 0.13, 0, 0.05, t - (k % 2 ? 0.9 : 0.5), t + 0.1, WHITE); }
      } else { for (const [a, e] of gap ? [[0, gap], [E.L - gap, E.L]] : [[0, E.L]]) eave(E, a, y, e, y, over + 0.06); } if (!end) G.box(0.6, G.L - 0.6, 0, 0.05, h - 0.75, h - 0.35, WHITE);
      if (!y0) G.box(-0.08, G.L + 0.08, -0.2, 0.1, 0, 0.55, 0x9a9488, { pat: [ROUGH, 0.6, 0.3] });
    }
    return { q, sides: S.faces(q) };
  };
  const u0 = 12, u1 = 24, low = house(0, L, -D, front, 0, 4.7, 2.9, deep, 0.95), tall = house(u0, u1, -D + 0.2, front - 0.2, 4, 8.6, 2.9, deep, 1, 2.4), over = house(u0 + 2.4, u1 - 2.4, -D - 0.05, front + 0.05, 4, 8.7, 2.7, all, 0.9);
  const shut = (G, u, y, w, h, door) => { light(G, u, w + 0.3, y, y + h + 0.1, { flat: true, frame: BROWN, rim: 0.1, glass: WHITE, door: true }), light(G, u, w, y, y + h, { v: 0.05, frame: null, flat: true, glass: door ? 0x50695f : 0x39454a, bars: [w / 2, h / 3], lit: 0.7 }); };
  for (const G of low.sides) if (G.L > 20) for (let k = 0; k < 11; k++) { const u = 1.9 + ((G.L - 3.8) * k) / 10; k % 3 === 1 || same(G, F) > 0.5 ? shut(G, u, 0.5, 1.2, 2.9, true) : shut(G, u, 1.35, 1.1, 2); }
  for (const G of tall.sides) if (Math.abs(same(G, F)) < 0.5) for (const d of [-1.5, 1.5]) shut(G, G.L / 2 + d, 6, 1, 1.7);
  for (const G of over.sides) if (Math.abs(same(G, F)) > 0.5) for (const d of [-2.4, 0, 2.4]) shut(G, G.L / 2 + d, 6, 1, 1.7);
  for (const G of over.sides) if (Math.abs(same(G, F)) > 0.9) G.box(G.L / 2 - 1.5, G.L / 2 + 1.5, 0, 0.12, 8.75, 9.3, WHITE), G.sign('ΒΟΛΟΣ - VOLOS', G.L / 2, 0.12, 9.02, 0.36, 0x1f2224), S.prism(G.quad(G.L / 2 - 0.4, G.L / 2 + 0.4, 0, 0.08), 9.5, 10.25, 0x39454a);
  // the roof of the platform on iron posts
  const at = (u, v, y) => { const [x, z] = F.at(u, v); return [x, y, z]; };
  S.skin([[front, 4.35], [0.3, 3.75]].map(([v, y]) => [at(-0.6, v, y + 0.12), at(L + 0.6, v, y + 0.12), at(L + 0.6, v, y), at(-0.6, v, y)]), [0x7e8f8a, BOARD, 0x5c4a3e, BOARD]);
  const P = S.face(F.at(-0.6, 0.3), F.at(L + 0.6, 0.3), [-1050, -405]);
  eave(P, 0, 3.95, P.L, 3.95, 0.06), F.box(0, L, front, 0, 0, 0.35, 0xb5b0a4);
  for (let k = 0; k <= 8; k++) { const u = 0.5 + ((L - 1) * k) / 8; F.box(u - 0.09, u + 0.09, -0.75, -0.57, 0.35, 3.9, 0x4a3230); for (const s of [-1, 1]) if (u + s * 1.3 > 0 && u + s * 1.3 < L) F.beam(u, 2.9, u + s * 1.3, 3.75, 0.1, -0.71, -0.61, 0x4a3230); }
}

/** The Κίτρινη Αποθήκη, a storehouse of tobacco of 1926, from a photograph of 2017 (Wikimedia Commons), before it was mended: five floors of worn yellow plaster on a white one, narrow windows, eaves all round. */
function kitrini(S, [b]) {
  const R = b.rings[0], WALL = 0xcdb98a, ys = [5.2, 9, 12.8, 16.6];
  S.settle(R, 0.5), (S.flood = 0.35);
  S.prism(R, 0, 4.2, 0xd9d4c6), S.prism(grow(R, 0.08), 4.1, 4.4, 0xb8a987), S.prism(R, 4.2, 19.8, WALL, { roof: 0x8d6a55 });
  for (const y of [8, 11.8, 15.6]) S.prism(grow(R, 0.05), y, y + 0.22, 0xbfae84);
  S.prism(grow(R, 0.9), 19.8, 20.15, 0xa39272, { roof: TILE }), S.prism(grow(R, -0.5), 20.1, 21.4, TILE, { shape: 0 });
  for (const G of S.around(R)) {
    if (G.L < 5) continue;
    const n = Math.max(1, Math.round(G.L / 3.9));
    grid(G, n, ys, 1.05, 2.2, { frame: 0xb8a987, glass: 0x5b2f28, lit: 0.08 }), grid(G, n, [1.1], 1.1, 1.9, { frame: 0xc9c4b5, glass: 0x3b2c28, lit: 0.08 });
    for (const u of [0.3, G.L - 0.3]) G.box(u - 0.3, u + 0.3, -0.3, 0.06, 4.4, 19.8, 0xc2ae80);
  }
}

/** The storehouses of the Austrian Herman Spierer, now of the municipality, from photographs of 2017 (Wikimedia Commons): grey rubble with white corners round a court that opens to the west, a round gable to the street, and at the other side of the gate the small office with a balustrade. */
function spierer(S, [b]) {
  const R = b.rings[0], STONE = 0xb8a994, TRIM = 0xe9e2cf, o = { pat: [ROUGH, 0.6, 0.35] }, P = [[-761.3, -478.9], [-751.1, -459.9], [-731.6, -470.2], [-724.4, -456.8], [-737.4, -450.3], [-731.7, -439.3], [-700.2, -455], [-723.6, -498.9]], H = 12.2;
  S.settle(R, 0.5), (S.flood = 0.75);
  const c1 = [-742, -479], A = S.face(P[0], P[1], c1), dir = across(A, 90), B = S.face(P[7], P[6], c1);
  const wing = (q, d) => { S.prism(q, 0, H, STONE, o), S.prism(grow(q, 0.1), 0, 0.9, 0xcfc7b4), S.prism(grow(q, 0.45), H, H + 2.7, TILE, { shape: 1, rh: 2.6, dir: d }); for (const y of [3.9, 7.7]) S.prism(grow(q, 0.05), y, y + 0.2, TRIM); };
  const long = A.quad(0, A.L, -42.6, 0), depth = 13.6, back = B.quad(A.L - 0.5, B.L, -depth, 0);
  wing(long, dir), wing(back, across(B, 90));
  const K = S.face(P[4], P[5], [-722, -450]), office = K.quad(0, K.L, -13.5, 0);
  S.prism(K.quad(0, K.L, -36, -13), 0, 6, STONE, { ...o, roof: 0xa8a091 });
  S.prism(office, 0, 8.6, STONE, o), S.prism(grow(office, 0.12), 4.3, 4.55, TRIM), S.prism(grow(office, 0.45), 8.5, 8.95, TRIM);
  for (const G of S.faces(office)) {
    G.box(0, G.L, -0.2, 0, 8.95, 9.2, TRIM), G.box(0, G.L, -0.2, 0, 9.75, 9.95, TRIM), G.fins(0.3, G.L - 0.3, Math.round(G.L / 2.4), 0.6, -0.2, 0.02, 8.95, 9.95, TRIM), G.fins(0.3, G.L - 0.3, Math.round(G.L / 0.6), 0.16, -0.16, -0.04, 9.2, 9.75, TRIM);
    for (const u of [0.35, G.L - 0.35]) G.box(u - 0.35, u + 0.35, -0.3, 0.1, 0, 8.6, TRIM, { pat: [SLABS, 0.7, 0.5] });
    grid(G, 3, [1.4], 1.2, 2, { frame: TRIM, rim: 0.28, glass: 0x5a2b27 }), grid(G, 3, [5.3], 1.2, 2.2, { frame: TRIM, rim: 0.28, glass: 0x5a2b27 });
  }
  light(K, K.L / 2, 1.4, 0.3, 3.4, { v: 0.1, flat: true, frame: TRIM, rim: 0.3, glass: 0x2c2422, door: true }), light(K, K.L / 2, 1.3, 4.6, 7.4, { v: 0.1, flat: true, frame: TRIM, rim: 0.28, glass: 0x5a2b27 }), K.box(K.L / 2 - 1.8, K.L / 2 + 1.8, 0, 1.2, 4.35, 4.55, TRIM), K.fins(K.L / 2 - 1.75, K.L / 2 + 1.75, 14, 0.04, 1.12, 1.16, 4.55, 5.5, IRON), K.box(K.L / 2 - 1.8, K.L / 2 + 1.8, 1.1, 1.18, 5.45, 5.52, IRON);
  for (const q of [long, back]) for (const G of S.faces(q)) {
    const n = Math.round(G.L / 4.4);
    for (let k = 0; k < n; k++) for (const [y, h] of [[1.2, 1.5], [4.7, 1.3], [8.5, 2.1]]) { const u = (G.L * (k + 0.5)) / n; light(G, u, h > 2 ? 1.25 : 1.15, y, y + h, { flat: true, frame: TRIM, rim: 0.28, glass: h > 2 ? 0x6b2c27 : 0x2a2e30 }); }
    for (const u of [0.35, G.L - 0.35]) G.box(u - 0.35, u + 0.35, -0.3, 0.1, 0, H, TRIM, { pat: [SLABS, 0.7, 0.5] });
  }
  // the round gable to the street, with shoulders
  S.prism(A.quad(-0.2, A.L + 0.2, -0.5, 0.12), H - 0.1, H + 1.2, STONE, { ...o, roof: TRIM }), S.prism(A.quad(1.4, A.L - 1.4, -0.5, 0.12), H + 1.1, H + 3.9, STONE, { ...o, shape: 4, rh: 2.7, dir: A.along(), roof: TRIM }), S.prism(A.quad(1.1, A.L - 1.1, -0.55, 0.05), H + 1.1, H + 4.2, TRIM, { shape: 4, rh: 3, dir: A.along() });
  for (const d of [-5, 0, 5]) light(A, A.L / 2 + d, 1.3, H + 0.5, H + 2.2, { v: 0.12, flat: true, frame: TRIM, rim: 0.28, glass: 0x6b2c27 });
}

/** The brickworks of Τσαλαπάτα, 1926, now a museum, from photographs of 2017 to 2023 (Wikimedia Commons, travel.gr, volosinfo.gr): the great shed with its name on the brick gable, and the kiln with eight tapering chimneys of black boards over its low roof. The other sheds stay the map's houses. */
function tsalapata(S, [kiln, hall, strip]) {
  const K = kiln.rings[0], c = mid(K), BRICK = 0x9c5f48, ROOF = 0xa9533c, TAR = 0x25262a, o = { pat: [ROUGH, 0.5, 0.2] };
  S.settle([...K, ...hall.rings[0], ...strip.rings[0]], 0.5), (S.flood = 0.5);
  const F = S.face([-1534.2, -485.7], [-1547.5, -521.8], c), L = F.L;
  S.prism(K, 0, 4.4, 0xb39a80, { ...o, roof: ROOF });
  const body = F.quad(-0.2, L + 0.2, -23.5, 0), deep = across(F, 90);
  S.prism(grow(body, 0.5), 4.4, 8.6, ROOF, { shape: 1, rh: 4.1, dir: deep }), S.prism(F.quad(-14, 0, -20, -1), 4.4, 6.8, ROOF, { shape: 1, rh: 2.3, dir: deep });
  // four and four, along both sides of the ridge
  for (let k = 0; k < 8; k++) {
    const u = 2.4 + k * 4.7, v = k % 2 ? -14.4 : -9.2, at = (r, y) => F.quad(u - r, u + r, v - r, v + r).map(([x, z]) => [x, y, z]);
    S.skin([at(1.25, 6.4), at(0.72, 14.6)], TAR), S.skin([at(1.15, 14.7), at(0.12, 15.5)], TAR), S.prism(F.quad(u - 1.15, u + 1.15, v - 1.15, v + 1.15), 14.55, 14.72, TAR);
  }
  // the low front with its panes between pillars of brick
  const Q = strip.rings[0], P = S.face([-1563.9, -516.2], [-1549.8, -478.8], c), n = 10;
  S.prism(Q, 0, 3.7, 0x8e9aa0, { roof: 0x7a4a3c }), S.prism(P.quad(-0.4, P.L + 0.4, -6.4, 0.7), 3.7, 5, ROOF, { shape: 3, rh: 1.2, dir: out(P) });
  for (let k = 0; k <= n; k++) { const u = (P.L * k) / n; P.box(u - 0.3, u + 0.3, -0.3, 0.12, 0, 3.7, BRICK, o); }
  for (let k = 0; k < n; k++) P.box((P.L * (k + 0.2)) / n, (P.L * (k + 0.8)) / n, 0, 0.08, 0.9, 3.1, 0x5e7079, { pat: [GLASS, 1.1, 0.74], from: 0.9, lit: 0.6 }), P.box((P.L * k) / n + 0.3, (P.L * (k + 1)) / n - 0.3, 0, 0.1, 0, 0.8, BRICK, o);
  // the great shed
  const G = S.face([-1464.1, -542.6], [-1454, -517.1], mid(hall.rings[0])), g = G.L / 2, D = 57;
  S.prism(G.quad(0, G.L, -D, 0), 0, 10.6, BRICK, { ...o, shape: 1, rh: 5.6, dir: across(G) }), pitched(S, G, 5, 5.6, 0.5, ROOF, 0x6b4a3c, D);
  for (const d of [-9.6, -5.4, 5.4, 9.6]) light(G, g + d, 1.3, 1.4, 3.4, { frame: null, glass: 0x2c2f31, bars: [0.65, 0.5] });
  light(G, g, 2.6, 0.1, 3, { flat: true, frame: 0x6d4433, glass: 0x4a3a30, door: true }), G.box(g - 1.7, g + 1.7, 0, 0.08, 7.4, 8.7, 0x3a4a50, { pat: [GLASS, 0.85, 0.65], from: 7.4 });
  for (const d of [-4.6, 0, 4.6]) light(G, g + d, 1, 5.5, 6.9, { frame: null, glass: 0x2c2f31 });
  G.sign('ΠΛΙΝΘΟΚΕΡΑΜΟΠΟΙΕΙΑ Ν & Σ ΤΣΑΛΑΠΑΤΑ', g, 0.05, 4.45, 0.62, 0xf2ece0);
  for (const s of [0, G.L]) { const W = S.face(G.at(s, 0), G.at(s, -D), mid(hall.rings[0])); row(W, 12, 1.2, 1.4, 3.3, { frame: null, glass: 0x2c2f31 }); }
}

/** The city museum, a storehouse of tobacco of the twenties, from photographs of the last years (travel.gr): yellow plaster with flat pillars, three doors on steps with a balcony high over each, small windows between the floors. */
function citymuseum(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([-1173.2, -391], [-1164.6, -367.9], c), L = F.L, WALL = 0xf0d98c, TRIM = 0xf6f0dc, H = 12.6, n = 9, step = L / n;
  S.settle(R, 0.5), (S.flood = 0.6);
  S.prism(grow(R, 0.08), 0, 0.7, 0xdcc682), S.prism(R, 0.7, H, WALL, { roof: 0x9b5a42 }), S.prism(grow(R, 0.18), H - 0.5, H - 0.2, TRIM), S.prism(grow(R, 0.75), H, H + 0.22, TRIM, { roof: TILE }), S.prism(grow(R, 0.7), H + 0.2, H + 2.2, TILE, { shape: 2, rh: 1.9 });
  const pane = (G, u, y, h, w = 1.05) => light(G, u, w, y, y + h, { flat: true, frame: TRIM, rim: 0.17, glass: 0x4a4c4c, bars: [w / 2, h / 2] });
  for (let k = 0; k < n; k++) {
    const u = step * (k + 0.5), door = k % 3 === 1;
    if (door) {
      light(F, u, 1.25, 1.1, 4.6, { flat: true, frame: 0xe2c872, rim: 0.2, glass: 0x34312e, door: true }), pane(F, u, 5.7, 1.35);
      for (let s = 0; s < 3; s++) F.box(u - 1, u + 1, 0, 1.1 - s * 0.35, s * 0.36, (s + 1) * 0.36, 0xd8d4c8);
      pane(F, u, 8.4, 2.7), F.box(u - 1, u + 1, 0, 0.95, 8.15, 8.35, TRIM);
      F.fins(u - 0.95, u + 0.95, 9, 0.04, 0.87, 0.91, 8.35, 9.3, IRON), F.box(u - 1, u + 1, 0.86, 0.92, 9.26, 9.32, IRON);
      for (const s of [-1, 1]) F.box(u + s * 0.97 - 0.03, u + s * 0.97 + 0.03, 0, 0.9, 9.26, 9.32, IRON);
    } else pane(F, u, 0.95, 0.75), pane(F, u, 3, 1.75), pane(F, u, 5.7, 1.35), pane(F, u, 8.6, 2.2);
    if (k && k % 3 !== 1) F.box(step * k - 0.12, step * k + 0.12, 0, 0.1, 0.7, H - 0.5, 0xe9d07e);
  }
  for (const u of [0.25, L - 0.25]) F.box(u - 0.25, u + 0.25, -0.2, 0.12, 0.7, H - 0.5, 0xe9d07e);
  for (const G of S.around(R)) if (G.L > 7 && same(G, F) < 0.9) for (let k = 0; k < Math.floor(G.L / 2.8); k++) { const u = (G.L * (k + 0.5)) / Math.floor(G.L / 2.8); pane(G, u, 3, 1.75), pane(G, u, 5.7, 1.35), pane(G, u, 8.6, 2.2); }
}

/** The old electric works, a theatre since the nineties, from a photograph of its front (travel.gr): a plain gable of pale plaster, two tall pairs of windows and a grey door. That the front is the one to Χατζηαργύρη was judged by the width of the pavement. */
function electric(S, [b]) {
  const c = mid(b.rings[0]), F = S.face([-124.4, -547.5], [-115.1, -560.9], c), m = F.L / 2, D = 45.9, WALL = 0xe6d49a;
  S.settle(b.rings[0], 0.5), (S.flood = 0.5);
  S.prism(F.quad(0, F.L, -D, 0), 0, 10.4, WALL, { shape: 1, rh: 3, dir: across(F) }), pitched(S, F, 7.4, 3, 0.3, TILE, 0xefe0ae, D);
  for (const G of [F, S.face([-86.6, -521.5], [-77.4, -534.9], c)]) for (const s of [-1, 1]) G.box(m + s * 4 - 1.15, m + s * 4 + 1.15, -0.05, 0.05, 1.9, 5.7, 0x3b3f3e), G.box(m + s * 4 - 1.1, m + s * 4 - 0.12, 0, 0.09, 2, 5.6, 0x62686a, { pat: [GLASS, 0.33, 0.45], from: 2 }), G.box(m + s * 4 + 0.12, m + s * 4 + 1.1, 0, 0.09, 2, 5.6, 0x62686a, { pat: [GLASS, 0.33, 0.45], from: 2 });
  F.box(m - 1.15, m + 1.15, -0.05, 0.08, 4.6, 5.8, 0x4a4f4f, { pat: [GLASS, 1.1, 0.6], from: 4.6 }), light(F, m, 2.2, 0.3, 2.9, { flat: true, frame: 0x7d7f78, rim: 0.06, glass: 0x6d6f68, door: true }), F.box(m - 1.3, m + 1.3, 0, 0.8, 0, 0.28, 0xd8d4c8);
  F.sign('ΘΕΑΤΡΟ', m, 0.08, 3.95, 0.3, 0x6f6a5c), F.sign('ΠΑΛΙΑΣ ΗΛΕΚΤΡΙΚΗΣ ΕΤΑΙΡΕΙΑΣ', m, 0.08, 3.5, 0.26, 0x6f6a5c);
  for (const G of [S.face(F.at(0, 0), F.at(0, -D), c), S.face(F.at(F.L, 0), F.at(F.L, -D), c)]) grid(G, 9, [3.6], 1.6, 2, { frame: null });
}

/** The third house of the tobacco works of Ματσάγγος, 1930s, now the economists' of the university, from photographs of the last years (Wikimedia Commons): dark grey plaster, white bands that run under and over broad steel windows, an oriel of glass at the corner over the door. */
function matsangos(S, [b]) {
  const R = b.rings[0], c = [-335, -408], F = S.face([-337.6, -419.4], [-314.2, -403.4], c), L = F.L, WALL = 0x6f6a6a, TRIM = 0xe9e7e2, H = 13.2, d0 = L * 0.52, ys = [2.7, 6.3, 9.9];
  S.settle(R, 0.5), (S.flood = 0.4);
  S.prism(R, 0, H, WALL, { roof: 0x8d8a86 }), S.prism(grow(R, 0.05), H, H + 0.35, 0x625d5d, { holes: [grow(R, -0.35)] });
  const pane = (G, u, w, y) => (G.box(u - w / 2, u + w / 2, -0.05, 0.05, y, y + 1.75, 0x56676c, { pat: [GLASS, 0.52, 0.44], from: y, lit: 0.6 }), G.box(u - w / 2, u - w / 2 + 0.06, 0, 0.09, y, y + 1.75, 0x26282a), G.box(u + w / 2 - 0.06, u + w / 2, 0, 0.09, y, y + 1.75, 0x26282a));
  for (const G of S.around(R)) {
    if (G.L < 6 || same(G, F) < -0.9) continue;
    const front = same(G, F) > 0.9 && G.L > 20, n = Math.round(G.L / 3.6);
    for (const y of ys) for (const t of [y - 0.24, y + 1.76]) G.box(0, G.L, -0.05, 0.1, t, t + 0.2, TRIM);
    for (let k = 0; k < n; k++) { const u = (G.L * (k + 0.5)) / n; if (front && Math.abs(u - (G.at(0, 0)[0] === F.a[0] ? d0 : L - d0)) < 3.1) continue; for (const y of ys) pane(G, u, 2.4, y); G.box(u - 0.7, u + 0.7, -0.05, 0.05, 0.4, 1.2, 0x1e2021); }
  }
  // the bay over the door
  F.box(d0 - 2.6, d0 + 2.6, 0, 1.05, 5.5, 14.6, WALL), F.box(d0 - 2.6, d0 + 2.6, -1.4, 0.02, H, 14.6, WALL), F.box(d0 - 2.7, d0 + 2.7, 0, 1.15, 5.35, 5.55, TRIM);
  for (const y of [6.3, 10.3]) {
    F.box(d0 - 2.68, d0 + 2.68, 0.1, 1.13, y - 0.2, y + 2.15, TRIM), F.box(d0 - 2.72, d0 - 0.35, 0.3, 1.17, y, y + 1.95, 0x56676c, { pat: [GLASS, 0.52, 0.48], from: y, lit: 0.7 }), F.box(d0 + 0.35, d0 + 2.72, 0.3, 1.17, y, y + 1.95, 0x56676c, { pat: [GLASS, 0.52, 0.48], from: y, lit: 0.7 }), F.box(d0 - 0.35, d0 + 0.35, 0.2, 1.17, y - 0.2, y + 2.15, WALL);
  }
  F.box(d0 - 2.9, d0 + 2.9, 0, 1.3, 4.3, 4.5, TRIM), F.box(d0 - 1.6, d0 + 1.6, -0.1, 0.35, 0, 3.9, TRIM), light(F, d0, 1.9, 0.35, 3.2, { v: 0.33, flat: true, frame: null, glass: 0x24272a, door: true }), F.box(d0 - 1.5, d0 + 1.5, 0.3, 0.8, 0, 0.3, 0xd8d5cc);
  F.sign('ΠΑΝΕΠΙΣΤΗΜΙΟ ΘΕΣΣΑΛΙΑΣ', d0, 0.36, 3.55, 0.19, 0x3a3a38);
}

/** The town hall by Δημήτρης Πικιώνης, opened in 1970, from photographs of 2025 (volosinfo.gr): a long low house after those of Πήλιο, rubble below, white above, a gallery of dark wood over a porch of square pillars, and wide eaves under a very flat roof. */
function townhall(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([-731.9, -258.6], [-751.8, -216.1], c), L = F.L, WHITE = 0xe9e6de, STONE = 0xc3bdb0, WOOD = 0x6b4a35, u0 = 9.5, u1 = L - 6.5, back = 2.7, o = { pat: [ROUGH, 0.7, 0.3] }, cut = R.map((p) => (Math.hypot(p[0] - F.a[0], p[1] - F.a[1]) < 0.5 ? F.at(0, -back) : Math.hypot(p[0] - F.at(L, 0)[0], p[1] - F.at(L, 0)[1]) < 0.5 ? F.at(L, -back) : p));
  S.settle(R, 0.5), (S.flood = 0.6);
  S.prism(cut, 0, 4.1, STONE, o), S.prism(grow(cut, 0.02), 4.1, 8.1, WHITE);
  for (const [a, e] of [[0, u0], [u1, L]]) F.box(a, e, -back - 0.3, 0, 0, 4.1, STONE, o), F.box(a, e, -back - 0.3, 0.55, 4.1, 8.1, WHITE);
  F.box(u0, u1, -back, 0.55, 3.9, 4.25, 0xd3cfc4), F.box(u0, u1, -back, 1, 0, 0.45, 0xd9d5ca), F.box(u0 + 3, u1 - 3, 0.9, 1.6, 0, 0.25, 0xd9d5ca);
  const n = 9, step = (u1 - u0) / n;
  for (let k = 0; k <= n; k++) { const u = Math.min(u1 - 0.2, Math.max(u0 + 0.2, u0 + k * step)); F.box(u - 0.2, u + 0.2, 0, 0.4, 0.45, 3.9, WHITE), F.box(u - 0.08, u + 0.08, 0.35, 0.52, 4.25, 8.1, WOOD); }
  F.box(u0, u1, 0.38, 0.5, 5.15, 5.27, WOOD), F.box(u0, u1, 0.38, 0.5, 4.4, 4.5, WOOD), F.fins(u0 + 0.3, u1 - 0.3, 60, 0.05, 0.42, 0.47, 4.5, 5.15, WOOD), F.box(u0, u1, 0.35, 0.53, 7.75, 8.1, WOOD);
  const B = S.face(F.at(0, -back), F.at(L, -back), c), pane = (G, u, w, y, h, v = 0) => light(G, u, w, y, y + h, { v, flat: true, frame: WOOD, rim: 0.09, glass: 0x36414a, bars: [w / 2, h / 2] });
  for (let k = 0; k < n; k++) { const u = u0 + (k + 0.5) * step; k === 4 ? light(B, u, 2.2, 0.5, 3.2, { flat: true, frame: WOOD, glass: 0x2a2f33, door: true }) : pane(B, u, 1.9, 1.5, 1.7); pane(B, u - 0.8, 0.9, 5.1, 1.9), pane(B, u + 0.8, 0.9, 5.1, 1.9); }
  for (const u of [2.2, 6.6, L - 3.2]) pane(F, u, 1.8, 1.5, 1.6), pane(F, u, 0.9, 5, 1.7, 0.55), pane(F, u, 0.5, 7.1, 0.45, 0.55);
  // the back, seen over the water of the fountain: the same gallery, wall behind
  for (const G of S.around(R)) {
    if (G.L < 6 || same(G, F) > 0.9) continue;
    const m = Math.round(G.L / 4);
    if (same(G, F) < -0.9) { G.box(4, G.L - 4, 0, 1.1, 3.95, 4.2, 0xd3cfc4), G.fins(4.1, G.L - 4.1, m - 2, 0.16, 0.9, 1.06, 4.2, 8.1, WOOD), G.box(4, G.L - 4, 0.92, 1.04, 5.1, 5.22, WOOD), G.fins(4.2, G.L - 4.2, 44, 0.05, 0.95, 1, 4.4, 5.1, WOOD), G.fins(4.2, G.L - 4.2, m - 2, 0.4, 0.6, 1, 0, 3.95, WHITE); }
    for (let k = 0; k < m; k++) pane(G, (G.L * (k + 0.5)) / m, 1.9, 1.5, 1.6), pane(G, (G.L * (k + 0.5)) / m, 1.5, 5.1, 1.7);
  }
  S.prism(grow(R, 1.7), 8.1, 8.35, WOOD), S.prism(grow(R, 1.75), 8.35, 10.7, 0x8c7d6c, { shape: 2, rh: 2.3 });
  F.sign('ΔΗΜΑΡΧΕΙΟ', (u0 + u1) / 2, 0.56, 4.08, 0.26, 0x4a4038);
}

/** The villa of Σαραφόπουλος, now of the Εξωραϊστική, 1927, from a photograph taken at dusk in 2020 (Wikimedia Commons): two floors of yellowish plaster with corner stones, a door drawn back over stairs, a lower wing with a terrace and beams over it. The older one of three floors with a high roof is gone. The door is put at the side of the garden cinema, since the other side in the photograph stands on a street, as this house does on Καρτάλη. */
function sarafopoulos(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([273.6, 283.3], [251.1, 269.2], c), L = F.L, WALL = 0xe3d3a4, TRIM = 0xf0e8d2, w = 12, H = 10.4;
  S.settle(R, 0.5), (S.flood = 0.8);
  const main = F.quad(0, w, -25, 0), wing = F.quad(w - 0.2, L, -25, -0.6);
  S.prism(R, 0, 1.2, 0xc9bb93), S.prism(main, 1.2, H, WALL, { roof: 0xb5a98c }), S.prism(wing, 1.2, 5.6, WALL, { roof: 0xb9ad92 });
  S.prism(grow(main, 0.3), H - 0.35, H, TRIM, { roof: 0xb5a98c }), S.prism(grow(main, 0.05), H, H + 0.7, WALL, { holes: [grow(main, -0.35)], roof: TRIM }), S.prism(grow(main, 0.1), 5.7, 6, TRIM), S.prism(grow(wing, 0.15), 5.5, 5.75, TRIM, { roof: 0xb9ad92 });
  for (const G of S.faces(main)) {
    for (const u of [0.35, G.L - 0.35]) G.box(u - 0.35, u + 0.35, -0.3, 0.08, 1.2, H - 0.4, TRIM, { pat: [SLABS, 0.7, 0.4] });
    G.box(0, G.L, -0.12, -0.08, H + 1.5, H + 1.56, IRON), G.fins(0.1, G.L - 0.1, Math.round(G.L / 1.4), 0.05, -0.13, -0.08, H + 0.7, H + 1.5, IRON);
    const n = Math.round(G.L / 3.9), door = same(G, F) > 0.9;
    for (let k = 0; k < n; k++) { const u = (G.L * (k + 0.5)) / n; for (const y of [2.3, 6.9]) if (!(door && k === n - 1 && y < 3)) light(G, u, 1.15, y, y + 2.3, { flat: true, frame: TRIM, rim: 0.2, glass: 0x66594a, bars: [0.57, 0.3], lit: 0.4 }); }
  }
  // the door in its niche, with stairs between two low walls
  F.box(7, 11, 0, 0.5, 1.2, 5.5, TRIM), F.box(7.7, 10.3, 0.45, 0.55, 1.3, 5, 0xfff0d0, { flood: 1 }), light(F, 9, 1.5, 1.3, 4.4, { v: 0.55, flat: true, frame: null, glass: 0x3a2c22, door: true });
  for (let k = 0; k < 5; k++) F.box(7.6, 10.4, 0.4, 0.9 + (4 - k) * 0.35, k * 0.24, (k + 1) * 0.24, 0xded9cc);
  for (const u of [7.3, 10.7]) F.box(u - 0.15, u + 0.15, 0.4, 2.4, 0, 1.4, TRIM);
  const T = S.faces(wing);
  for (const G of T) if (Math.hypot(mid([G.a, G.at(G.L, 0)])[0] - F.at(w, -12)[0], mid([G.a, G.at(G.L, 0)])[1] - F.at(w, -12)[1]) > 2) { G.box(0, G.L, -0.2, 0, 6.5, 6.65, TRIM), G.fins(0.15, G.L - 0.15, Math.round(G.L / 0.5), 0.14, -0.17, -0.03, 5.75, 6.5, TRIM), row(G, Math.round(G.L / 3.4), 1.05, 2.3, 4.5, { flat: true, frame: TRIM, glass: 0x66594a }); }
  S.face(F.at(0, 0), F.at(0, -25), c).box(3, 6.4, 0, 0.12, 1.4, 2.1, 0x5a2c24), S.face(F.at(0, 0), F.at(0, -25), c).sign('ΕΞΩΡΑΪΣΤΙΚΗ', 4.7, 0.12, 1.75, 0.34, 0xf0e6d0, { glow: 0.8 });
  F.fins(w + 0.6, L - 0.3, 3, 0.18, -1.4, -1.22, 5.75, 8.4, 0x6a5a48), F.fins(w + 0.6, L - 0.3, 3, 0.18, -8, -7.82, 5.75, 8.4, 0x6a5a48), F.fins(w + 0.6, L - 0.3, 12, 0.09, -8.6, -0.7, 8.4, 8.55, 0x6a5a48);
}

/** The archaeological museum of 1909, from photographs of the last years (volosinfo.gr, Wikimedia Commons): yellow walls between white pillars, a white porch on steps with two columns before a dark red wall, low wings that end in gables. */
function museum(S, [b]) {
  const R = b.rings[0].filter((p) => Math.hypot(p[0] - 1026.1, p[1] - 975.5) > 1), c = [1030, 955], F = S.face([1041, 988.6], [1008.1, 958.9], c), L = F.L, m = L / 2, WALL = 0xe8c876, TRIM = 0xf2eee2, RED = 0x8f1f26, H = 6.2, all = across(F);
  S.settle(R, 0.5), (S.flood = 0.85);
  S.prism(grow(R, 0.1), 0, 1.2, 0xbdb5a4, { pat: [ROUGH, 0.7, 0.35] }), S.prism(R, 1.2, H, WALL, { roof: 0xa8a08e });
  const long = F.quad(0, L, -11.6, 0);
  S.prism(grow(long, 0.3), H - 0.5, H, TRIM), S.prism(grow(long, 0.45), H, H + 2.1, TILE, { shape: 2, rh: 2 });
  for (const [a, e] of [[0, 7.6], [L - 7.6, L]]) {
    F.box(a, e, -3, 0.25, 1.2, H, WALL), F.box(a - 0.25, e + 0.25, -3, 0.5, H - 0.4, H, TRIM), S.prism(F.quad(a - 0.25, e + 0.25, -8, 0.5), H, H + 1.8, TRIM, { shape: 1, rh: 1.7, dir: all, roof: TILE }), S.prism(F.quad(a + 0.6, e - 0.6, 0.48, 0.53), H + 0.18, H + 1.4, WALL, { shape: 1, rh: 1.2, dir: all });
    for (const u of [a + 0.35, e - 0.35]) F.box(u - 0.35, u + 0.35, 0, 0.36, 1.2, H - 0.4, TRIM);
  }
  const pane = (G, u, v = 0) => light(G, u, 0.95, 2.4, 4.7, { v, flat: true, frame: TRIM, rim: 0.12, glass: 0x4d5550, bars: [0.24, 0.29] });
  for (const s of [-1, 1]) { for (const u of [m + s * 18.9, m + s * 17.7]) pane(F, u, 0.25); for (const u of [7.2, 8.5, 11.6, 12.9]) pane(F, m + s * u); F.box(m + s * 14.3 - 0.3, m + s * 14.3 + 0.3, 0, 0.12, 1.2, H - 0.4, TRIM); }
  // the porch
  const p0 = m - 5.3, p1 = m + 5.3, out1 = 3;
  F.box(p0, p1, -0.1, out1, 0, 1.4, 0xd9d5c9), F.box(p0, p1, 0, 0.12, 1.4, 6.6, RED);
  for (let k = 0; k < 6; k++) F.box(p0 + 0.9, p1 - 0.9, out1 - 0.1, out1 + (6 - k) * 0.32, k * 0.23, (k + 1) * 0.23, 0xe4e0d5);
  for (const u of [p0 + 0.45, p1 - 0.45]) F.box(u - 0.45, u + 0.45, 0, out1, 1.4, 6.6, TRIM);
  F.columns([m - 1.75, m + 1.75], out1 - 0.55, 0.36, 1.4, 6.6, TRIM, 14);
  F.box(p0 - 0.15, p1 + 0.15, 0, out1 + 0.15, 6.6, 7.7, TRIM), F.box(p0 - 0.45, p1 + 0.45, 0, out1 + 0.5, 7.7, 8, TRIM, { roof: TILE }), F.box(p0 + 0.1, p1 - 0.1, 0.6, out1 - 0.1, 8, 9.1, TRIM), F.box(p0 - 0.1, p1 + 0.1, 0.5, out1 + 0.1, 9.1, 9.3, TRIM);
  light(F, m, 1.7, 1.4, 4.9, { v: 0.13, flat: true, frame: TRIM, rim: 0.3, glass: 0x24408a, door: true });
  for (const d of [-3.2, 3.2]) light(F, m + d, 1, 2, 4.9, { v: 0.1, frame: TRIM, rim: 0.12, glass: 0x7a1820, lit: 0, door: true }), F.box(m + d - 0.18, m + d + 0.18, 0.2, 0.5, 2, 3.4, TRIM);
  F.sign('ΑΘΑΝΑΣΑΚΕΙΟΝ ΜΟΥΣΕΙΟΝ', m, out1 + 0.16, 7.15, 0.46, 0x8a7440, { serif: true }), F.sign('1909', m, out1 - 0.09, 8.55, 0.5, 0x8a7440, { serif: true });
  for (const G of S.around(R)) if (G.L > 8 && same(G, F) < 0.9) for (let k = 0; k < Math.floor(G.L / 3.4); k++) pane(G, (G.L * (k + 0.5)) / Math.floor(G.L / 3.4));
}

// ---------------------------------------------------------------- churches
/** A drum with windows round it under a cap of tiles, and what frames them. */
function drum(S, p, r, y0, y1, rh, wall, trim, n, over = 0.25) {
  const t = circle(...p, r, n);
  S.prism(t, y0, y1, wall), S.prism(circle(...p, r + over * 0.6, 24), y1 - 0.2, y1, wall), S.prism(circle(...p, r + over, 24), y1, y1 + rh + 0.1, TILE, { shape: 5, rh });
  for (const G of S.around(t)) light(G, G.L / 2, G.L * 0.36, lerp(y0, y1, 0.3), lerp(y0, y1, 0.86), { frame: trim, rim: 0.12, bars: [G.L * 0.18, 0.5] });
}
/** Three windows under one round head, the middle one taller. */
const three = (F, u, w, y0, y1, o) => { for (const d of [-1, 0, 1]) light(F, u + d * (w + 0.35), w, y0, y1 - (d ? w * 0.9 : 0), o); };

/** Μεταμόρφωση, from photographs of 2010 to 2021 (Wikimedia Commons): white, with arches as wide as the arms of the cross on every side, dark red behind the windows, a wide dome with four smaller ones round it. The bell tower stands apart to the south. */
function metamorfosi(S, [b, bell]) {
  const R = b.rings[0], c = mid(R), F = S.face([-505.2, -393.7], [-515.6, -371.9], c), L = F.L, m = L / 2, D = 31.6, WALL = 0xf3efe6, RED = 0x8e2b33, BAND = 0xe3d9c6, H = 7.8, q = (u0, u1, v0, v1) => F.quad(u0, u1, v0, v1), M = -15.8;
  S.settle(R, 0.6), (S.flood = 0.95);
  S.prism(grow(R, 0.4), 0, 0.5, 0xd5d2ca), S.prism(R, 0.5, H, WALL, { roof: TILE }), S.prism(grow(R, 0.25), H - 0.1, H + 0.15, WALL, { roof: TILE }), S.prism(grow(R, 0.05), 0.5, 2.1, 0xd9d8d4, { pat: [SLABS, 1.4, 0.8] });
  const r = 4.7, spring = 7.9;
  S.prism(q(m - r, m + r, -D, 0.35), 0.5, spring + r, WALL, { shape: 4, rh: r, dir: F.along(), roof: TILE }), S.prism(q(-0.35, L + 0.35, M - r, M + r), 0.5, spring + r, WALL, { shape: 4, rh: r, dir: out(F), roof: TILE });
  const P = F.at(m, M);
  S.prism(q(m - 5, m + 5, M - 5, M + 5), H, 12.3, WALL, { roof: TILE }), drum(S, P, 4.75, 12, 15, 2, WALL, BAND, 14, 0.35), cross(S, P, 16.9, 1.7, 0xe9e6dc);
  for (const u of [4.1, L - 4.1]) for (const v of [-5.4, -D + 5.4]) S.prism(circle(...F.at(u, v), 3.3, 12), H, 8.6, WALL), drum(S, F.at(u, v), 3, 8.4, 11.6, 1, WALL, BAND, 10);
  // the four big arches
  for (const [a, e] of [[F.at(m - r, 0.35), F.at(m + r, 0.35)], [F.at(-0.35, M - r), F.at(-0.35, M + r)], [F.at(L + 0.35, M - r), F.at(L + 0.35, M + r)]]) {
    const G = S.face(a, e, c), g = G.L / 2, side = Math.abs(same(G, F)) < 0.5;
    S.prism(G.quad(g - 2.9, g + 2.9, -0.05, 0.04), side ? 2.6 : 5.6, 10.8, RED, { shape: 4, rh: 2.9, dir: G.along() }), ring(G, g, 2.9, 0.6, -0.05, 0.12, 7.9, BAND, { n: 16 });
    three(G, g, 1.25, side ? 6.2 : 5.9, 10.2, { v: 0.05, frame: WALL, rim: 0.16, bars: [0.4, 0.55] }), G.box(g - 2.9, g + 2.9, 0, 0.14, side ? 5.4 : 5.1, side ? 5.8 : 5.5, BAND);
    if (side) light(G, g, 1.3, 0.8, 3.2, { v: 0.1, frame: BAND, rim: 0.4, glass: 0x5a3222, door: true });
  }
  // the porch of three arches, and what stands to both sides of it
  const N = S.face(F.at(0, 0.35), F.at(L, 0.35), c);
  for (const d of [-2, 0, 2]) S.prism(N.quad(m + d - 0.8, m + d + 0.8, 0, 0.05), 0.55, d ? 4.2 : 4.6, d ? 0x5b1d22 : 0x2e2320, { shape: 4, rh: 0.8, dir: N.along() }), ring(N, m + d, 0.8, 0.28, -0.05, 0.1, d ? 3.4 : 3.8, BAND, { n: 10 });
  N.columns([m - 1, m + 1], 0.1, 0.17, 0.5, 3.4, 0xd6d3cb, 8), light(N, m, 1.1, 0.55, 3, { v: 0.05, flat: true, frame: null, glass: 0x7a4a2c, door: true });
  for (const u of [2.9, L - 2.9]) { for (const d of [-1.3, 0, 1.3]) light(F, u + d, 0.8, 4.3, 6.4, { frame: BAND, rim: 0.2, glass: 0x5b2329, bars: [0.4, 0.5] }); F.box(u - 2.3, u + 2.3, 0, 0.12, 3.9, 4.15, BAND), S.prism(F.quad(u - 2.6, u + 2.6, -0.2, 0.7), 6.9, 7.5, TILE, { shape: 3, rh: 0.5, dir: out(F) }), light(F, u, 1, 0.55, 2.7, { flat: true, frame: BAND, rim: 0.18, glass: 0x7a4a2c, door: true }); }
  for (let k = 0; k < 3; k++) F.box(3.5 - k * 0.3, L - 3.5 + k * 0.3, 0.3, 1.1 + (2 - k) * 0.35, k * 0.17, (k + 1) * 0.17, 0xd9d6cd);
  for (const s of [-0.02, L + 0.02]) { const G = S.face(F.at(s, 0), F.at(s, -D), c); for (const u of [4.6, D - 4.6]) for (const d of [-0.65, 0.65]) light(G, u + d, 0.85, 4.3, 6.3, { frame: BAND, rim: 0.2, bars: [0.42, 0.5] }); light(G, 5, 1.1, 1.4, 3.1, { flat: true, frame: BAND, rim: 0.12 }); }
  if (!bell) return;
  const t = bell.rings[0], p = mid(t);
  S.prism(grow(t, 0.3), 0, 0.9, 0xd9d8d4), S.prism(t, 0.9, 13.4, WALL), S.prism(grow(t, 0.15), 8.7, 8.95, WALL);
  for (const G of S.faces(t)) {
    const g = G.L / 2, dial = Array.from({ length: 14 }, (_, k) => [g + Math.cos(k * 0.4488) * 0.62, 11.3 + Math.sin(k * 0.4488) * 0.62]);
    for (const d of [-0.55, 0.55]) light(G, g + d, 0.72, 5.6, 8.2, { frame: BAND, rim: 0.16, bars: [0.36, 0.5] });
    ring(G, g, 1.25, 0.22, -0.05, 0.1, 11.4, BAND), S.skin([-0.05, 0.08].map((v) => dial.map(([u, y]) => { const [x, z] = G.at(u, v); return [x, y, z]; })), 0xfaf8f0, { flood: 1 }), G.box(g - 0.03, g + 0.03, 0.08, 0.1, 11.3, 11.75, IRON), G.box(g - 0.02, g + 0.36, 0.08, 0.1, 11.27, 11.33, IRON);
    S.prism(G.quad(-0.25, G.L + 0.25, -1.4, 0.25), 13.3, 14, WALL, { shape: 1, rh: 0.6, dir: across(G), roof: TILE });
  }
  const o = circle(...p, 1.75, 8);
  S.prism(o, 13.4, 14.6, WALL), S.prism(circle(...p, 2, 16), 17.1, 17.4, WALL), S.prism(circle(...p, 2.05, 20), 17.4, 18.7, TILE, { shape: 5, rh: 1.2 }), cross(S, p, 18.5, 1.1, 0xe9e6dc);
  for (const G of S.around(o)) arch(G, G.L / 2, 0.42, -0.35, 0, 16.2, 17.15, WALL, { n: 8 }), G.box(0, G.L / 2 - 0.42, -0.35, 0, 14.6, 17.15, WALL), G.box(G.L / 2 + 0.42, G.L, -0.35, 0, 14.6, 17.15, WALL), ring(G, G.L / 2, 0.42, 0.14, -0.05, 0.05, 16.2, RED, { n: 8 });
}

/** Ευαγγελίστρια of Νέα Ιωνία, from a photograph of 2011 of its long side (Wikimedia Commons): grey squared stone, tiled roofs in three steps, a row of glazed arches with mosaics over them, and the square tower with a clock. Its front and its back were not to be seen. */
function evangelistria(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([-1366.2, -1415.9], [-1336.5, -1431.5], c), L = F.L, W = 22.8, STONE = 0xb7b2a6, TRIM = 0xddd9cd, o = { pat: [SLABS, 0.75, 0.36] }, q = (u0, u1, v0, v1) => F.quad(u0, u1, v0, v1), front = S.face(F.at(0, 0), F.at(0, -W), c);
  S.settle(R, 0.5), (S.flood = 0.8);
  S.prism(grow(R, 0.25), 0, 0.5, 0xcfcbc0), S.prism(R, 0.5, 5.2, STONE, o);
  for (const [v0, v1, s] of [[-4.2, 0.35, 0], [-W - 0.35, -W + 4.2, 1]]) S.prism(q(-0.3, L + 0.3, v0, v1), 5.2, 6.3, TILE, { shape: 3, rh: 1, dir: (out(F) + 180 * s) % 360 });
  S.prism(q(0, L, -W + 3.8, -3.8), 5.2, 9.1, STONE, o);
  for (const [v0, v1, s] of [[-8, -3.4, 0], [-W + 3.4, -W + 8, 1]]) S.prism(q(-0.3, L + 0.3, v0, v1), 9.1, 10.1, TILE, { shape: 3, rh: 0.95, dir: (out(F) + 180 * s) % 360 });
  S.prism(q(0, L, -W + 7.6, -7.6), 9.1, 14, STONE, { ...o, shape: 1, rh: 2.3, dir: across(front) }), S.prism(q(-0.35, L + 0.35, -W + 7.25, -7.25), 11.65, 14.1, TILE, { shape: 1, rh: 2.35, dir: across(front) });
  for (const [v, s] of [[0, 1], [-W, -1]]) {
    const G = S.face(F.at(0, v), F.at(L, v), c), up = S.face(F.at(0, v - s * 3.8), F.at(L, v - s * 3.8), c), n = 7;
    for (let k = 0; k < n; k++) {
      const u = 6.9 + ((L - 8.6) * k) / (n - 1), tall = k !== 0 && k !== n - 1, r = tall ? 1.55 : 1.05;
      S.prism(G.quad(u - r, u + r, 0, 0.05), 0.6, 2.5 + r, 0x59666b, { shape: 4, rh: r, dir: G.along(), pat: [GLASS, 0.5, 0.6], from: 0.6, lit: 0.7 }), ring(G, u, r, 0.3, -0.05, 0.1, 2.5, TRIM), G.box(u - r, u + r, 0, 0.1, 2.35, 2.6, TRIM);
      if (tall && k < n - 1) S.prism(circle(...G.at(u + (L - 8.6) / (n - 1) / 2, 0.04), 0.36, 10), 4.1, 4.8, 0xc79a3e);
      for (const d of [-0.62, 0, 0.62]) light(up, u + d, 0.46, 6.9, 8.3, { frame: TRIM, rim: 0.12, bars: [0.23, 0.5] });
    }
  }
  const g = W / 2;
  light(front, g, 1.9, 0.5, 3.4, { frame: TRIM, rim: 0.35, glass: 0x5a3a26, door: true }), three(front, g, 0.9, 6.2, 9.4, { frame: TRIM, rim: 0.2 }), cross(S, front.at(g, 0), 14, 1.2);
  const A = S.face(F.at(L, 0), F.at(L, -W), c), a = circle(...A.at(W / 2, 0), 3.2, 12);
  S.prism(a, 0.5, 7.4, STONE, o), S.prism(circle(...A.at(W / 2, 0), 3.5, 16), 7.4, 8.8, TILE, { shape: 5, rh: 1.4 });
  // the tower at the corner by the front
  const t = q(-0.2, 4.9, -4.9, 0.25), H = 19;
  S.prism(t, 0, 16.2, STONE, o), S.prism(grow(t, 0.4), H, H + 1.3, TILE, { shape: 2, rh: 1.2 }), cross(S, mid(t), H + 1.2, 1);
  for (const G of S.faces(t)) {
    const u = G.L / 2, dial = (r) => Array.from({ length: 14 }, (_, k) => [u + Math.cos(k * 0.4488) * r, 14.5 + Math.sin(k * 0.4488) * r]);
    for (const [x, w] of [[0, u - 1.6], [u + 1.6, G.L]]) G.box(x, w, -0.5, 0, 16.2, H, STONE, o);
    for (const d of [-1.07, 0, 1.07]) arch(G, u + d, 0.42, -0.5, 0, 17.8, H, STONE, { ...o, n: 8 }), ring(G, u + d, 0.42, 0.14, -0.05, 0.05, 17.8, TRIM, { n: 8 });
    for (const d of [-1.6, -0.535, 0.535, 1.6]) G.box(u + d - 0.12, u + d + 0.12, -0.45, 0.02, 16.2, 17.85, TRIM);
    for (const [r, v, col] of [[1, 0.06, 0x3b4650], [0.86, 0.09, 0xf1eee2]]) S.skin([-0.05, v].map((w) => dial(r).map(([x, y]) => { const [p, z] = G.at(x, w); return [p, y, z]; })), col, { flood: 1 });
    G.box(u - 0.04, u + 0.04, 0.09, 0.12, 14.5, 15.2, IRON), G.box(u - 0.5, u + 0.03, 0.09, 0.12, 14.46, 14.54, IRON), light(G, u, 0.6, 7.2, 11.6, { frame: TRIM, rim: 0.14, bars: [0.6, 0.9] });
  }
}

/** Άγιοι Θεόδωροι, from a photograph of 2010 (Wikimedia Commons): white plaster with dark red over the windows, two gables one behind the other, a lean-to of tiles over the door, a plain square tower at the left. */
function theodoroi(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([-1238.5, -434.6], [-1232.8, -423.7], c), L = F.L, D = 25.2, WALL = 0xf3efe8, RED = 0x9a2f33, all = across(F), t0 = 3.7, m = (t0 + L) / 2;
  S.settle(R, 0.5), (S.flood = 0.8);
  S.prism(grow(R, 0.1), 0, 0.5, 0xcac6bc), S.prism(R, 0.5, 5.6, WALL, { roof: TILE });
  S.prism(F.quad(t0 - 0.2, L + 0.3, -3, 0.35), 4.1, 5.6, TILE, { shape: 3, rh: 1.4, dir: out(F) });
  const back = S.face(F.at(0, -2.8), F.at(L, -2.8), c), over = (u0, u1, v0, v1, h, rh, dir) => (S.prism(F.quad(u0, u1, v0, v1), 0.5, h + rh, WALL, { shape: 1, rh, dir }), S.prism(F.quad(u0 - 0.25, u1 + 0.25, v0 - 0.25, v1 + 0.25), h, h + rh + 0.15, TILE, { shape: 1, rh: rh + 0.1, dir }));
  over(t0 - 1, L, -D, -3.1, 7.4, 2.2, all), S.prism(back.quad(t0 - 0.9, L - 0.1, 0, 0.05), 7.2, 9.5, WALL, { shape: 1, rh: 2.1, dir: all }), over(0.4, L + 0.4, -18.2, -11.4, 7.6, 1.9, across(F, 90));
  const P = F.at(m - 0.4, -14.8);
  drum(S, P, 2.7, 8.6, 11.3, 1.6, WALL, RED, 10), cross(S, P, 12.8, 1.1);
  const arcs = (G, u, w, y, h) => light(G, u, w, y, y + h, { frame: RED, rim: 0.16, bars: [w / 2, 0.45] });
  S.prism(back.quad(m - 1.9, m + 1.9, 0.02, 0.1), 7.2, 8.9, RED, { shape: 4, rh: 1.7, dir: all }), three(back, m, 0.8, 5.5, 8.2, { v: 0.08, frame: WALL, rim: 0.12 });
  light(F, m, 1.5, 0.5, 2.9, { flat: true, frame: 0xe6e0d2, rim: 0.12, glass: 0x4a3024, door: true }), S.prism(F.quad(m - 0.95, m + 0.95, 0, 0.08), 3.05, 4, RED, { shape: 4, rh: 0.95, dir: all }), S.prism(F.quad(m - 0.72, m + 0.72, 0.05, 0.11), 3.05, 3.8, 0xc79a3e, { shape: 4, rh: 0.72, dir: all });
  for (const s of [-1, 1]) arcs(F, m + s * 3.6, 0.7, 1.6, 1.5), arcs(F, m + s * 1.9, 0.55, 1.6, 1.5), arcs(F, m + s * 2.6, 0.55, 1.6, 1.5);
  for (const G of [S.face(F.at(0, -4.5), F.at(0, -D), c), S.face(F.at(L, 0), F.at(L, -D), c)]) row(G, 7, 0.75, 1.9, 3.5, { frame: RED, rim: 0.16 });
  const t = F.quad(-0.1, t0, -3.8, 0.2), H = 15.6;
  S.prism(t, 0, 12.8, WALL), S.prism(grow(t, 0.12), 12.7, 12.95, WALL), S.prism(grow(t, 0.35), H, H + 1.2, TILE, { shape: 2, rh: 1.1 }), cross(S, mid(t), H + 1, 1);
  for (const G of S.faces(t)) {
    const u = G.L / 2;
    G.box(0, u - 1.1, -0.4, 0, 12.8, H, WALL), G.box(u + 1.1, G.L, -0.4, 0, 12.8, H, WALL);
    for (const d of [-0.55, 0.55]) arch(G, u + d, 0.42, -0.4, 0, 14.3, H, WALL, { n: 8 }), ring(G, u + d, 0.42, 0.2, -0.05, 0.05, 14.3, RED, { n: 8 });
    G.box(u - 0.13, u + 0.13, -0.4, 0, 12.8, 14.35, WALL), G.box(0, G.L, -0.2, -0.1, 12.8, 13.5, WALL), arcs(G, u, 0.6, 5.6, 3);
  }
}

// ---------------------------------------------------------------- the plain, the port
/** The Πανθεσσαλικό, 2004, from photographs of that year from outside and of 2008 from the seats (Wikipedia, Wikimedia Commons): an oval of white concrete, a flat ring held by slanting ribs over the walk behind the seats, a roof of green glass and steel over the western stand, four masts, a white board in the north. */
function panthessaliko(S) {
  const P = [[-1593.1, -3027.3], [-1527.1, -3027.9], [-1526.1, -2920.8], [-1592.1, -2920.2]], c = [-1562.5, -2973], WHITE = 0xe6e4dd, GREEN = 0x3f8f7a, GREY = 0xb9b7b0;
  S.settle([c, ...P], 0.6), (S.flood = 0.5);
  const oval = (r, half, n = 36) => Array.from({ length: n }, (_, k) => { const a = ((k + 0.5) / n) * 2 * Math.PI, z = Math.sin(a); return [c[0] + Math.cos(a) * r, c[1] + z * r + Math.sign(z) * half]; });
  const track = oval(48, 41), wide = (g) => oval(48 + g, 41 + (g > 30 ? -8 : 0)), at = ([x, z], y) => [x, y, z], N = 36;
  S.prism(track, 0, 0.42, 0x9c4f42), S.prism(P, 0, 0.5, 0x5f8f42, { flood: 0.9 });
  const a = oval(50, 41), e = oval(76, 34), rim1 = oval(79, 34), rim2 = oval(97, 26), tiers = [[a, 1.8, e, 10.4]];
  for (const [I, y0, O, y1] of tiers) for (let k = 0; k < N; k++) { const n = (k + 1) % N; S.skin([[I, y0], [O, y1]].map(([r, y]) => [at(r[k], y), at(r[n], y), at(r[n], y - 1), at(r[k], y - 1)]), [k % 2 ? GREEN : GREY, 0x9c968a, 0x9c968a, 0x9c968a]); }
  S.prism(a, 0, 1.9, 0xd8d5cc, { holes: [grow(a, -0.4)] });
  // the walk behind them, on its wall, and the ring above
  S.prism(oval(90, 29), 0, 6.4, 0xcdcac1, { holes: [e], pat: [SLABS, 6, 3.2] }), S.prism(oval(90.1, 29), 6.4, 7.5, WHITE, { holes: [oval(89.7, 29)] }), S.prism(e, 6.4, 10.4, 0xcdcac1, { holes: [grow(e, -0.5)] });
  S.prism(rim2, 13.6, 14.7, WHITE, { holes: [rim1], roof: 0xd6d4cc }), S.prism(oval(84, 32), 10.2, 13.7, GREY, { holes: [oval(83.4, 32)], pat: [SLABS, 5, 3.5] });
  const outer = oval(96, 26, 72), foot = oval(88.5, 29.5, 72);
  for (let k = 0; k < 72; k++) { const p = outer[k], f = foot[k], l = Math.hypot(p[0] - f[0], p[1] - f[1]), t = [(-(p[1] - f[1]) / l) * 0.3, ((p[0] - f[0]) / l) * 0.3], cut = (q, y) => [[q[0] - t[0], y, q[1] - t[1]], [q[0] + t[0], y, q[1] + t[1]]]; S.skin([[cut(f, 0), cut([lerp(f[0], p[0], 0.2), lerp(f[1], p[1], 0.2)], 0)], [cut(f, 13.6), cut(p, 13.6)]].map(([i, o]) => [i[0], i[1], o[1], o[0]]), WHITE); }
  // the western roof, of the map's own outline, rising over the pitch
  const inner = [[-1610.8, -2908.5], [-1618.3, -2924.6], [-1622.2, -2933.5], [-1625.4, -2943.4], [-1626.7, -2951.9], [-1628.1, -2963.1], [-1628.2, -2974.1], [-1627.4, -2986.5], [-1625.7, -2998.2], [-1623.5, -3007.8], [-1616.6, -3023.4]], back = pace([[-1635.1, -2891.8], [-1647, -2910.5], [-1655.9, -2934.1], [-1660.3, -2959.5], [-1659.8, -2988.3], [-1653.8, -3015.3], [-1640.1, -3044.4]], 16), front = pace(inner, 11.8), n = Math.min(back.length, front.length) - 1, pick = (l, k) => l[Math.round((k * (l.length - 1)) / n)];
  for (let k = 0; k < n; k++) S.skin([[back, 17], [front, 25]].map(([l, y]) => [at(pick(l, k), y + 0.5), at(pick(l, k + 1), y + 0.5), at(pick(l, k + 1), y), at(pick(l, k), y)]), [0x5fa898, 0x3f7f74, 0xb9d0c8, 0x3f7f74]);
  for (let k = 0; k <= n; k++) { const p = pick(back, k), f = pick(front, k), w = 0.28, bar = (p0, y0, p1, y1) => S.skin([[p0, y0], [p1, y1]].map(([q, y]) => [[q[0], y, q[1] - w], [q[0], y, q[1] + w], [q[0], y - 0.6, q[1] + w], [q[0], y - 0.6, q[1] - w]]), 0x3f7f74); bar(p, 18.4, f, 26.4), bar([lerp(p[0], f[0], 0.15), lerp(p[1], f[1], 0.15)], 10.5, p, 18.2), bar([lerp(p[0], f[0], 0.18), lerp(p[1], f[1], 0.18)], 10.5, [lerp(p[0], f[0], 0.45), lerp(p[1], f[1], 0.45)], 20.6); }
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const p = [c[0] + sx * 68, c[1] + sz * 90], l = Math.hypot(sx * 68, sz * 90), d = [(-sx * 68) / l, (-sz * 90) / l], M = S.face([p[0] - d[1] * 3.2, p[1] + d[0] * 3.2], [p[0] + d[1] * 3.2, p[1] - d[0] * 3.2], [p[0] - d[0], p[1] - d[1]]);
    S.skin([[0, 0.75], [44, 0.35]].map(([y, r]) => circle(...p, r, 8).map(([x, z]) => [x, y, z])), 0x8f9496, { smooth: true }), M.box(0, M.L, -0.3, 0, 40, 47.5, 0x9aa0a2, { flood: 0.6 });
    for (let k = 0; k < 5; k++) M.box(0.2, M.L - 0.2, 0, 0.3, 40.4 + k * 1.45, 41.3 + k * 1.45, 0xf4f3ea, { flood: 1.6 });
  }
  const B = S.face([c[0] - 9, c[1] - 112], [c[0] + 9, c[1] - 112], [c[0], c[1] - 118]);
  for (const u of [4, 14]) B.box(u - 0.3, u + 0.3, -0.6, 0, 13, 18, WHITE);
  B.box(0, B.L, -1.2, 0, 17.8, 26, WHITE), B.box(0.6, B.L - 0.6, 0, 0.1, 18.4, 25.4, 0x23282b, { flood: 0.3 });
  S.block(oval(90, 29));
}

/** The silo of the port, from photographs of 2017 and 2023 taken over the water (efsyn.gr, Wikimedia Commons): a windowless box of raw concrete and a tower at its northern end with small windows up its corner. The map's outline has the same shape, though it calls it the custom house. */
function silo(S, [b]) {
  const R = b.rings[0], c = mid(R), GREY = 0xb5b3ab, T = [[-903, 63.2], [-871.4, 55.3], [-867.4, 71.2], [-899, 79.1]], box = [[-899, 79.1], [-876.9, 73.6], [-867.7, 110.1], [-889.8, 115.6]];
  S.settle(R, 0.5), (S.flood = 0.3);
  S.prism(box, 0, 27, GREY, { pat: [SLABS, 5.5, 9], roof: 0x97958d }), S.prism(grow(box, 0.3), 26.2, 27, 0xc3c1b9, { roof: 0x97958d }), S.prism(T, 0, 43, 0xbdbbb3, { pat: [SLABS, 8, 7], roof: 0x97958d }), S.prism(grow(T, 0.4), 42.2, 43.2, 0xcbc9c1, { roof: 0x97958d }), S.prism(grow(T, -4), 43, 45.6, GREY);
  for (const G of S.faces(T)) for (let k = 0; k < 9; k++) for (const u of G.L > 20 ? [2.5, 7.5, G.L - 7.5, G.L - 2.5] : [3, G.L - 3]) if (!(G.L > 20 && same(G, S.faces(T)[0]) < -0.9 && k < 6)) G.box(u - 0.6, u + 0.6, -0.05, 0.06, 4 + k * 4.3, 5.5 + k * 4.3, 0x3c4246, { lit: 0.3 });
  for (const G of S.faces(box)) G.fins(0.6, G.L - 0.6, Math.max(2, Math.round(G.L / 5.6)), 0.5, -0.1, 0.25, 0, 26.2, 0xc3c1b9);
}

/** Two cranes on the eastern quay, from photographs of 2017 (Wikimedia Commons, efsyn.gr): four legs on rails, a house that turns, a jib of lattice held by a triangle behind it. Where along the quay they stand is anybody's guess, since they roll. */
function cranes(S, [b]) {
  const R = b.rings[0];
  S.settle(R, 0.5), (S.flood = 0.35);
  for (const [x, z, turn, BLUE, LIGHT] of [[-840, 158, 0.5, 0x3a5a86, 0xd9d6cc], [-831, 209, -0.35, 0x4a5148, 0x7d8270]]) {
    const d = [Math.cos(turn), Math.sin(turn)], at = (u, v, y) => [x + d[0] * u - d[1] * v, y, z + d[1] * u + d[0] * v], bar = (p, q, r, col) => S.skin([p, q].map(([u, v, y]) => [at(u - r, v - r, y), at(u + r, v - r, y), at(u + r, v + r, y), at(u - r, v + r, y)]), col);
    for (const u of [-4, 4]) for (const v of [-4, 4]) bar([u, v, 0], [u * 0.55, v * 0.55, 11], 0.45, BLUE);
    for (const s of [-1, 1]) bar([-4.4, s * 4, 1], [4.4, s * 4, 1.01], 0.4, BLUE), bar([-3, s * 3, 5.5], [3, s * 3, 5.51], 0.25, BLUE);
    const q = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => { const p = at(u, v, 0); return [p[0], p[2]]; });
    S.prism(q(-3, 3, -3, 3), 10.8, 12, BLUE), S.prism(circle(x, z, 1.8, 10), 12, 13, IRON), S.prism(q(-6, 2.5, -2.2, 2.2), 13, 17.5, LIGHT), S.prism(q(2.5, 4.2, -1.6, 0.4), 14, 16.6, 0x37464e), S.prism(q(-7.8, -5, -2, 2), 12.6, 15.2, IRON);
    // mast, jib, stays
    for (const v of [-1.5, 1.5]) bar([-3.5, v, 17], [-1.5, v * 0.4, 28], 0.28, BLUE), bar([1.8, v, 17], [-1.5, v * 0.4, 28], 0.28, BLUE), bar([2.4, v, 15.5], [15, v * 0.35, 38], 0.3, LIGHT), bar([-1.5, v * 0.4, 28], [15, v * 0.35, 38], 0.12, IRON);
    for (let k = 1; k < 7; k++) { const t = k / 7, u = 2.4 + 12.6 * t, w = 1.5 - 0.97 * t, y = 15.5 + 22.5 * t, s = k % 2 ? 1 : -1; bar([u, -w * s, y], [u + 1.7, w * s * 0.88, y + 3], 0.12, LIGHT); }
    bar([15, 0, 38], [17, 0, 37], 0.35, LIGHT), bar([17, 0, 37], [17, 0, 12], 0.05, IRON), bar([17, 0, 12], [17, 0, 10.6], 0.4, 0xd0a02a);
  }
  S.block(R);
}

/** The architects' hall on the campus of Πεδίον του Άρεως, from a photograph of 2017 (Wikimedia Commons): two wide gables of black boards on lattice of blue steel, a wall drawn back under them. The paintings on it are left out. Of its four sides that to the square was to be seen. */
function architects(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([-1630.3, 105.2], [-1560.8, 75.2], c), L = F.L, D = 40.4, BLUE = 0x2f6a86, DARK = 0x2c3234, all = across(F), w = L / 2;
  S.settle(R, 0.5), (S.flood = 0.5);
  S.prism(F.quad(0, L, -D, -4), 0, 5.4, 0xc9c6bd), F.box(0, L, -4, 0, 0, 0.35, 0xa8604c);
  for (const u0 of [0, w]) {
    const m = u0 + w / 2;
    for (const v of [-0.4, -D + 0.2]) S.prism(F.quad(u0 + 0.2, u0 + w - 0.2, v - 0.1, v + 0.1), 4.6, 9.2, DARK, { shape: 1, rh: 3.6, dir: all, pat: [SLABS, 40, 0.35] });
    S.prism(F.quad(u0, u0 + w, -D, 0.6), 5.4, 9.4, 0x8d9294, { shape: 1, rh: 3.7, dir: all }), pitched(S, S.face(F.at(u0, 0.6), F.at(u0 + w, 0.6), c), 5.75, 3.6, 0.3, 0x9aa0a2, 0xe6e4de, D + 0.6);
    const G = S.face(F.at(0, 0.62), F.at(L, 0.62), c);
    S.prism(G.quad(u0 + 1, u0 + w - 1, 0, 0.05), 5.75, 9, DARK, { shape: 1, rh: 3.1, dir: all, pat: [SLABS, 40, 0.3] });
    G.box(u0, u0 + w, 0, 0.3, 5.35, 5.65, BLUE), G.beam(u0, 5.65, m, 9.2, 0.25, 0.05, 0.3, BLUE), G.beam(m, 9.2, u0 + w, 5.65, 0.25, 0.05, 0.3, BLUE), G.box(m - 0.12, m + 0.12, 0.05, 0.3, 5.6, 9.2, BLUE);
    for (const s of [-1, 1]) for (let k = 1; k < 4; k++) { const u = m + (s * w * k) / 8, y = 9.2 - (3.55 * k) / 4; G.box(u - 0.09, u + 0.09, 0.05, 0.25, 5.6, y, BLUE), G.beam(u, 5.6, m + (s * w * (k - 1)) / 8, y + 0.85, 0.16, 0.08, 0.24, BLUE); }
    for (const u of [u0 + 0.4, m, u0 + w - 0.4]) S.prism(circle(...F.at(u, 0), 0.18, 8), 0, 5.4, BLUE);
    for (const d of [-0.5, 0.5]) S.prism(circle(...F.at(m + d * 1.3, 0.95), 0.42, 8), 7.4, 8.2, 0xf1f0ea, { shape: 5, rh: 0.4, flood: 1 });
  }
  const N = S.face(F.at(0, -4), F.at(L, -4), c);
  for (const [a, e] of [[1, 24], [48, 72]]) N.box(a, e, 0, 0.06, 1, 4.9, 0xdad7ce);
  N.box(25, 47, 0, 0.08, 0.35, 4.9, 0x33404a, { pat: [GLASS, 2, 2.2], from: 0.35, lit: 0.8 });
  for (let k = 0; k < 3; k++) F.box(26, 48, -0.1, 0.5 + (2 - k) * 0.4, k * 0.12, (k + 1) * 0.12, 0xb0654f);
  for (const G of S.around(R)) if (same(G, F) < 0.5) for (const y of [1, 3.4]) G.box(1, G.L - 1, -0.05, 0.06, y, y + 1.4, 0x3a454b, { pat: [GLASS, 1.9, 1.4], from: y, lit: 0.6 });
}

// ---------------------------------------------------------------- along the little railway and up the mountain
/** The stop of the little train in Αγριά, 1890s, from photographs of 2008 to 2021 (Wikimedia Commons) and of 2026 (Mapillary): a pink house of two floors with brick at its corners, carved boards under the gable, and a tiled roof on posts to each side. */
function agria(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([5529.7, 2402.8], [5549.7, 2417], c), L = F.L, D = 9, PINK = 0xd99aa2, BRICK = 0xa24e3c, RED = 0x7a2328, all = across(F), h0 = L / 2 - 4.6, h1 = L / 2 + 4.6, m = L / 2, H = 7.6;
  S.settle(R, 0.5), (S.flood = 0.7);
  S.prism(R, 0, 0.35, 0xbdb7ab, { pat: [SLABS, 1.2, 0.35] });
  const q = F.quad(h0, h1, -D + 0.4, -0.4);
  S.prism(q, 0.3, H + 2.6, PINK, { shape: 1, rh: 2.6, dir: all }), pitched(S, S.faces(q).find((G) => same(G, F) > 0.9), H, 2.6, 0.75, TILE, 0x8a5a44, D - 0.8);
  for (const G of S.faces(q)) {
    const end = Math.abs(same(G, F)) > 0.9;
    for (const u of [0.28, G.L - 0.28]) G.box(u - 0.28, u + 0.28, -0.3, 0.06, 0.9, H - 0.1, BRICK, { pat: [SLABS, 0.56, 0.3] });
    G.box(0, G.L, -0.1, 0.09, 0.3, 0.9, 0xe5dfd3), G.box(0, G.L, -0.1, 0.08, 4.05, 4.3, RED), G.box(0, G.L, -0.1, 0.06, 6.9, 7.05, RED);
    for (const d of [-2.2, 2.2]) {
      if (end) light(G, m - h0 + d, 1.35, 0.35, 3.05, { flat: true, frame: BRICK, rim: 0.2, glass: RED, door: true }), G.box(m - h0 + d - 0.95, m - h0 + d + 0.95, 0, 0.12, 3.05, 3.4, 0xe9e2d4);
      light(G, G.L / 2 + d * (end ? 1 : 0.8), 1.05, 4.75, 6.3, { flat: true, frame: BRICK, rim: 0.2, glass: 0x8a4a3c, bars: [0.52, 0.5] }), G.box(G.L / 2 + d * (end ? 1 : 0.8) - 0.85, G.L / 2 + d * (end ? 1 : 0.8) + 0.85, 0, 0.14, 4.5, 4.68, 0xe9e2d4);
    }
    if (end) {
      const E = S.face(G.at(-0.75, 0), G.at(G.L + 0.75, 0), c), M = E.L / 2, y = H - (2.6 * 0.75) / (G.L / 2) + 0.15;
      for (const [a, ya, e, ye] of [[0, y, M, H + 2.75], [M, H + 2.75, E.L, y]]) { E.beam(a, ya - 0.3, e, ye - 0.3, 0.32, 0.74, 0.82, RED); for (let k = 0; k < 8; k++) { const t = (k + 0.5) / 8, u = lerp(a, e, t), v = lerp(ya, ye, t); E.box(u - 0.14, u + 0.14, 0.76, 0.8, v - 0.6, v - 0.25, RED); } }
      S.prism(circle(...E.at(M, 0.78), 0.08, 5), H + 2.5, H + 3.5, RED), G.box(G.L / 2 - 1.1, G.L / 2 + 1.1, 0, 0.12, 7.2, 7.7, 0xf2ede2), G.sign('ΑΓΡΙΑ', G.L / 2, 0.12, 7.45, 0.36, 0x1f2224), S.prism(G.quad(G.L / 2 - 0.4, G.L / 2 + 0.4, 0, 0.06), 8.4, 9.2, RED);
    }
  }
  for (const u of [h0 + 0.7, h1 - 0.7]) S.prism(F.quad(u - 0.3, u + 0.3, -D / 2 - 0.3, -D / 2 + 0.3), H, H + 3, BRICK);
  // the two roofs on posts
  for (const [u0, u1, s] of [[0, h0, -1], [h1, L, 1]]) {
    const r = F.quad(u0, u1, -D, 0), end = S.face(F.at(s < 0 ? u0 : u1, 0), F.at(s < 0 ? u0 : u1, -D), c);
    pitched(S, end, 3.5, 1.2, 0.35, TILE, 0x9a7a52, h0);
    for (const G of S.faces(r)) if (Math.abs(same(G, F)) > 0.9) { G.box(-0.3, G.L + 0.3, -0.05, 0.05, 3.1, 3.5, 0x9a7a52), G.box(-0.3, G.L + 0.3, 0.3, 0.37, 3, 3.3, RED); for (const u of range(0.4, G.L - 0.4, 3)) G.box(u - 0.09, u + 0.09, -0.2, -0.02, 0.9, 3.2, 0x9a7a52), G.box(u - 0.16, u + 0.16, -0.27, 0.05, 0.35, 0.95, 0xe5dfd3); }
    end.box(0, end.L, -0.1, 0, 3.2, 3.5, 0x9a7a52), end.box(D / 2 - 0.1, D / 2 + 0.1, -0.15, 0, 0.35, 4.4, 0x9a7a52);
    const E = S.face(end.at(-0.35, 0.3), end.at(D + 0.35, 0.3), c); E.beam(0, 3.1, E.L / 2, 4.55, 0.3, 0, 0.07, RED), E.beam(E.L / 2, 4.55, E.L, 3.1, 0.3, 0, 0.07, RED);
  }
}

/** Ζωοδόχος Πηγή on the hill of Γορίτσα, from a photograph of 2011 (Wikimedia Commons): a long plain chapel of rubble under tiles with a cross on the gable, whitewashed below, a lean-to of tiles on posts along its side. */
function goritsa(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([2348.9, 601.5], [2354.9, 615.9], c), L = F.L, D = 26.5, STONE = 0xc9b48e, WASH = 0xefece4, o = { pat: [ROUGH, 0.6, 0.32] }, w = 11.8;
  S.settle(R, 0.6), (S.flood = 0.7);
  gabled(S, F.quad(0, w, -D, 0), 0, 5, 2.4, STONE, TILE, across(F), o), cross(S, F.at(w / 2, 0), 7.5, 1.3, 0x4a4a48);
  F.box(w / 2 + 0.6, w / 2 + 1.5, -0.2, 0.35, 0, 6.2, STONE, o), F.box(0, w, -0.1, 0.05, 0, 1.9, WASH);
  light(F, w / 2 - 1.6, 1.3, 0.1, 2.5, { v: 0.05, frame: WASH, rim: 0.25, glass: 0x22302c, door: true }), light(F, w / 2 + 3.4, 1, 0.9, 2.4, { v: 0.05, frame: WASH, rim: 0.2 }), light(F, w / 2 - 0.6, 0.8, 4.4, 5.5, { frame: 0xb5653f, rim: 0.2 });
  // the room and the porch along the southern side
  F.box(w, L, -14, -2.5, 0, 2.7, WASH), S.prism(F.quad(w - 0.1, L + 0.3, -D + 0.5, -2.2), 2.7, 4.3, TILE, { shape: 3, rh: 1.5, dir: across(F) });
  const G = S.face(F.at(L, 0), F.at(L, -D), c);
  for (const u of range(15, D - 1.2, 4)) G.box(u - 0.09, u + 0.09, -0.25, -0.07, 0, 2.75, 0x6a4c38);
  G.box(14, D - 0.6, -0.25, -0.05, 0, 0.7, WASH), row(S.face(F.at(L, -2.5), F.at(L, -14), c), 3, 0.8, 1, 2, { flat: true, frame: WASH, glass: 0x3a3f42 });
  const N = S.face(F.at(w, 0), F.at(w, -D), c), M = S.face(F.at(0, 0), F.at(0, -D), c);
  row(M, 5, 0.9, 3, 4.3, { frame: WASH }), row(N, 4, 0.8, 4.35, 4.9, { frame: 0xb5653f, rim: 0.12 });
}

const SLATE = 0x7f7d76, FIELD = 0xc4bcaa;
/** Two flat slopes of slate, or four, with a pale edge as thick as the slabs. */
const slates = (S, q, y, rh, dir) => (S.prism(q, y - 0.05, y + 0.14, 0x9a968c), S.prism(q, y + 0.12, y + rh + 0.12, SLATE, { shape: dir === undefined ? 2 : 1, rh, dir: dir ?? -1, pat: [ROUGH, 0.55, 0.3] }));

/** Άγιος Ιωάννης ο Πρόδρομος on the big square of Μακρινίτσα, 1806, and the fountain before it, from photographs of 2008 to 2021 (Wikimedia Commons): courses of pale stone with dark joints under slate, an apse of marble with nine sides, a porch of arches along the side to the plane tree. */
function prodromos(S, [b]) {
  const c = mid(b.rings[0]), F = S.face([3172.3, -4595.4], [3169.2, -4603.2], c), L = F.L, D = 13.2, MARBLE = 0xdcd7c8, STONE = 0xc9c3b3, p = 2.3, o = { pat: [SLABS, 0.8, 0.27] }, m = (p + L) / 2, H = 5.3;
  S.settle(b.rings[0], 0.6), (S.flood = 0.85);
  S.prism(F.quad(p, L, -D, 0), 0, H + 1.8, STONE, { ...o, shape: 1, rh: 1.8, dir: across(F) }), slates(S, F.quad(p - 0.35, L + 0.35, -D - 0.35, 0.35), H - 0.05, 1.95, across(F));
  const N = S.face(F.at(0, 0.36), F.at(L, 0.36), c);
  S.prism(N.quad(p + 0.15, L - 0.15, -0.34, 0), H - 0.3, H + 1.7, STONE, { ...o, shape: 1, rh: 1.75, dir: across(F) }), S.prism(circle(...F.at(m, 0.36), 0.03, 4), H, H + 0.1, STONE);
  const dial = (r, v) => Array.from({ length: 12 }, (_, k) => { const [x, z] = N.at(m + Math.cos(k * 0.5236) * r, v); return [x, H + 0.75 + Math.sin(k * 0.5236) * r, z]; });
  S.skin([dial(0.55, -0.1), dial(0.55, 0.05)], MARBLE), S.skin([dial(0.38, -0.1), dial(0.38, 0.08)], 0x23282a);
  const a = circle(...F.at(m, 0), 1.35, 12);
  S.prism(a, 0, 4.4, MARBLE);
  for (const y of [1.4, 2.7, 4.2]) S.prism(circle(...F.at(m, 0), 1.44, 12), y, y + 0.14, 0xeeeade);
  for (const G of S.around(a)) if (same(G, F) > -0.2) G.box(-0.05, 0.05, -0.05, 0.06, 0, 4.2, 0xeeeade);
  S.prism(circle(...F.at(m, 0), 1.75, 14), 4.4, 5, SLATE, { shape: 6, rh: 0.55 }), F.box(m - 0.1, m + 0.1, 1.2, 1.42, 1.7, 2.6, 0x202426);
  // the porch
  const P = S.face(F.at(0, 0), F.at(0, -D), c), n = 6, w = D / n;
  for (let k = 0; k < n; k++) arch(P, (k + 0.5) * w, w / 2 - 0.16, -0.4, 0, 2.05, 3.2, STONE, { n: 8, ...o });
  P.columns(range(0.2, D - 0.2, n + 1), -0.2, 0.15, 0, 2.1, MARBLE, 8);
  arch(F, p / 2 + 0.1, 0.85, -0.4, 0, 2.05, 3.4, STONE, { n: 8, ...o }), S.prism(F.quad(-0.35, p, -D - 0.3, 0.3), 3.2, 4.2, SLATE, { shape: 3, rh: 0.95, dir: out(P), pat: [ROUGH, 0.55, 0.3] });
  const W = S.face(F.at(p, 0), F.at(p, -D), c), Z = S.face(F.at(L, 0), F.at(L, -D), c);
  light(W, D / 2, 1.1, 0.1, 2.2, { flat: true, frame: MARBLE, glass: 0x4a3324, door: true });
  for (const G of [W, Z]) row(G, 4, 0.55, 4.25, 5, { flat: true, frame: null, glass: 0x2b2f30 });
  // the fountain in its round basin
  const f = [3177.4, -4600.2], basin = circle(...f, 2.9, 14), post = circle(...f, 1.15, 8);
  S.prism(basin, 0, 0.42, MARBLE, { holes: [circle(...f, 2.6, 14)] }), S.prism(circle(...f, 2.62, 14), 0, 0.2, 0x3f5a50);
  S.prism(post, 0, 2.5, 0xe6e1d3), S.prism(circle(...f, 1.25, 8), 1.45, 1.58, MARBLE), S.prism(circle(...f, 1.35, 8), 2.5, 2.8, MARBLE), S.prism(circle(...f, 1.75, 8), 2.8, 2.9, 0x6b4a34), S.prism(circle(...f, 1.75, 8), 2.9, 3.75, SLATE, { shape: 6, rh: 0.85, pat: [ROUGH, 0.5, 0.3] });
  for (const G of S.around(basin)) G.fins(0.1, G.L - 0.1, 4, 0.04, -0.2, -0.15, 0.42, 1.2, 0x24463c), G.box(0, G.L, -0.2, -0.14, 1.14, 1.2, 0x24463c);
  S.block(basin);
}

/** Κοίμηση της Θεοτόκου in Μακρινίτσα, from photographs of 2021 (Wikimedia Commons): a long church of squared stone under one low roof of slate, a porch of thin posts across its front. */
function koimisi(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([3364.5, -4674.5], [3370.6, -4658.9], c), L = F.L, D = 34.7, o = { pat: [SLABS, 0.85, 0.3] }, STONE = 0xcabd9f, WOOD = 0x4a3a2c, H = 6.3, p = 4;
  S.settle([F.at(0, 0), F.at(0, -8)], 0), (S.flood = 0.6); // the terrace before it is cut into the slope: from the upper corner, or half of the porch is under ground
  S.prism(F.quad(0, L, -D, -p), 0, H + 2.4, STONE, { ...o, shape: 1, rh: 2.4, dir: across(F) }), slates(S, F.quad(-0.4, L + 0.4, -D - 0.4, -p + 0.3), H - 0.1, 2.55, across(F));
  const N = S.face(F.at(0, -p), F.at(L, -p), c), m = L / 2;
  S.prism(N.quad(0.15, L - 0.15, 0, 0.32), H - 0.6, H + 2.25, STONE, { ...o, shape: 1, rh: 2.3, dir: across(F) });
  const E = S.face(F.at(0, -p + 0.32), F.at(L, -p + 0.32), c);
  light(E, m, 0.8, 6.4, 7.6, { flat: true, frame: 0xd8cfb8, glass: 0x262a2c, bars: [0.27, 0.3] });
  for (const d of [-4.6, 4.6]) light(E, m + d, 0.7, 4.7, 5.6, { flat: true, frame: 0xd8cfb8, glass: 0x262a2c });
  S.prism(F.quad(-0.4, L + 0.4, -p, 0.3), 3, 4.5, SLATE, { shape: 3, rh: 1.4, dir: out(F), pat: [ROUGH, 0.55, 0.3] }), F.box(-0.3, L + 0.3, -0.1, 0.2, 2.8, 3, WOOD), F.box(0, L, -p, 0, 0, 0.2, 0xb5afa0);
  for (const u of range(0.2, L - 0.2, 8)) F.box(u - 0.08, u + 0.08, -0.05, 0.11, 0.2, 2.85, WOOD);
  light(N, m, 1.4, 0.2, 2.5, { flat: true, frame: 0xd8cfb8, glass: 0x3a2a20, door: true });
  for (const d of [-4, 4]) light(N, m + d, 0.8, 1.1, 2.2, { flat: true, frame: 0xd8cfb8, glass: 0x262a2c });
  for (const s of [0, L]) { const G = S.face(F.at(s, -p), F.at(s, -D), c); row(G, 8, 0.7, 4.4, 5.3, { flat: true, frame: 0xd8cfb8, glass: 0x262a2c }), row(G, 4, 0.7, 1.8, 2.9, { flat: true, frame: 0xd8cfb8, glass: 0x262a2c }); }
}

/** Παναγία Πορταρέα, 1273, which gave the village its name, from photographs of 2013 to 2026 (Wikimedia Commons): a small room of worn plaster under a hipped roof of slate that reaches out over leaning posts all round. */
function portarea(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([4307.9, -3163.9], [4305.4, -3175.2], c), L = F.L, D = 10.8, WOOD = 0x6e6152, WALL = 0xd6b99a, m = L / 2, H = 3;
  S.settle(R, 0.6), (S.flood = 0.9);
  S.prism(R, 0, 0.3, 0xa9a699), S.prism(F.quad(1.9, L - 1.9, -D, -2.6), 0.2, H, WALL);
  slates(S, grow(R, 0.3), H, 1.7), S.prism(grow(R, 0.1), H - 0.22, H - 0.02, WOOD);
  const N = S.face(F.at(0, -2.6), F.at(L, -2.6), c);
  for (const [a, e] of [[0.3, 3.9], [L - 3.9, L - 0.3]]) F.box(a, e, -0.6, 0, 0.2, 0.8, 0xa09c8d, { pat: [ROUGH, 0.5, 0.25] });
  for (const u of [0.6, 3.6, L - 3.6, L - 0.6]) F.box(u - 0.11, u + 0.11, -0.4, -0.18, 0.8, H - 0.2, WOOD);
  for (const s of [0.5, L - 0.5]) for (const v of range(-D + 0.6, -3, 3)) F.box(s - 0.1, s + 0.1, v - 0.1, v + 0.1, 0.2, H - 0.2, WOOD);
  light(N, m, 0.95, 0.25, 2.05, { flat: true, frame: 0xc9a98a, glass: 0x1f2426, door: true }), light(N, m, 0.45, 2.2, 2.75, { frame: 0xa8604c, rim: 0.12, glass: 0x4a3328, lit: 0 });
}

/** Name, outlines it replaces, recipe, from how far it is seen. */
export const LANDMARKS = [
  ['Άγιος Νικόλαος Βόλου', ['w43337568'], nikolaos, 1200],
  ['Καμπαναριό του Αγίου Νικολάου', ['w344003842'], belfry, 1200],
  ['Κινηματογράφος Αχίλλειον', ['w43343840'], achilleion, 700],
  ['Τράπεζα της Ελλάδος Βόλου', ['w36863724'], bank, 700],
  ['Δικαστικό Μέγαρο Βόλου', ['w36836243'], courts, 700],
  ['Κτήριο Παπαστράτου', ['w372445426', 'w372445424', 'w372445425'], papastratos, 2500],
  ['Άγιος Κωνσταντίνος και Ελένη Βόλου', ['w36945851'], konstantinos, 2500],
  ['Σιδηροδρομικός Σταθμός Βόλου', ['w386642456'], station, 900],
  ['Κίτρινη Αποθήκη', ['w44174498'], kitrini, 1200],
  ['Κτήριο Σπίρερ', ['w48091553'], spierer, 900],
  ['Πλινθοκεραμοποιείο Τσαλαπάτα', ['w210357306', 'w1311548075', 'w1311548080'], tsalapata, 1200],
  ['Μουσείο της Πόλης του Βόλου', ['w553461977'], citymuseum, 700],
  ['Θέατρο Παλιάς Ηλεκτρικής', ['w36919165'], electric, 600],
  ['Καπνοβιομηχανία Ματσάγγου', ['w43545469'], matsangos, 600],
  ['Δημαρχείο Βόλου', ['w43346056'], townhall, 900],
  ['Μέγαρο Σαραφόπουλου', ['w43342275'], sarafopoulos, 700],
  ['Αθανασάκειο Αρχαιολογικό Μουσείο', ['w265388411'], museum, 700],
  ['Μεταμόρφωση του Σωτήρος Βόλου', ['w580641451', 'w580641449'], metamorfosi, 1200],
  ['Ευαγγελίστρια Νέας Ιωνίας', ['w43710720'], evangelistria, 1200],
  ['Άγιοι Θεόδωροι Βόλου', ['w217801972'], theodoroi, 700],
  ['Πανθεσσαλικό Στάδιο', ['w243195321', 'r2821121'], panthessaliko, 3000], // the roof, and the seats, which would be flats
  ['Σιλό του λιμανιού του Βόλου', ['w37050707'], silo, 2500],
  ['Γερανοί του λιμανιού του Βόλου', [[-846, 151], [-833, 149], [-824, 215], [-838, 217]], cranes, 2500],
  ['Τμήμα Αρχιτεκτόνων Μηχανικών', ['w36920538'], architects, 700],
  ['Σταθμός του τρένου στην Αγριά', ['w1044769754'], agria, 700],
  ['Ζωοδόχος Πηγή Γορίτσας', ['w412810507'], goritsa, 2000],
  ['Άγιος Ιωάννης Πρόδρομος Μακρινίτσας', ['w586470658'], prodromos, 600],
  ['Κοίμηση της Θεοτόκου Μακρινίτσας', ['w586470668'], koimisi, 600],
  ['Παναγία Πορταρέα', ['w874836198'], portarea, 500],
];
