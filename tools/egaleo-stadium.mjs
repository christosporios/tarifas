// The stadium of Αιγάλεω, «Σταύρος Μαυροθαλασσίτης»: a shape for tools/more.mjs. The map calls its stands buildings and nothing more, so they were four blocks of offices round a pitch.
// The outlines are the map's. panosapoegaleo.blogspot.com says what stands where: the main stand on Θηβών and the newer one on Μάκρης with gates 1 to 4, both under a roof, and a small one behind each goal.
// We have no photograph of it: heights, colours (those of the club, blue and white), the doors on Θηβών and the masts are guesses.
import { GLASS, LOUVRE, SLABS } from './site.mjs';
import { board, flags, roof } from './stadiums.mjs';

const BLUE = 0x1f58a8, WHITE = 0xf2f1ec, WALL = 0xd9d5ca, CEMENT = 0xa8a196, STEEL = 0x8b95a0, SHEET = 0xdfe5ea;
const HEART = [-5168.8, -1294.6];
/** Each stand by its outer wall, seen from the street: from, to, how deep it is, how high its last row, and in how many rows. */
const THIVON = [[-5255, -1262.3], [-5199.5, -1381.1], 21.2, 8.6, 12], MAKRIS = [[-5082.6, -1326.9], [-5138.1, -1208.1], 21.8, 7.8, 12], KORAI = [[-5172.4, -1368.2], [-5109.3, -1338.9], 9.8, 4.4, 6], THESSALONIKIS = [[-5162.6, -1219.5], [-5228.6, -1250.1], 5.8, 3.4, 4];

/** Rows of seats in blocks, every fourth of them in another colour, and the wall behind them with a band at its foot and its top. Its face is that wall. */
export function stand(S, [a, b, deep, top, rows], heart, { seat, other, wall = WALL, band, foot = -2.6 }) {
  const F = S.face(a, b, heart), n = Math.round(F.L / 11), w = F.L / n;
  for (let k = 0; k < rows; k++) {
    const y = 1.3 + ((top - 1.3) * k) / (rows - 1), v = -deep + ((deep - 1.4) * k) / rows;
    for (let i = 0; i < n; i++) S.prism(F.quad(i * w, (i + 1) * w, v, -0.4), k ? y - 0.9 : foot, y, CEMENT, { roof: i % 4 === 1 ? other : seat });
  }
  F.box(0, F.L, -0.5, 0, foot, top + 1.1, wall, { pat: [SLABS, 5.5, 2.4] }), F.box(0, F.L, -0.55, 0.06, foot, 0.9, band), F.box(0, F.L, -0.6, 0.12, top + 0.3, top + 1.2, band);
  for (const [u, s] of [[0, 1], [F.L, -1]]) F.box(Math.min(u, u + s * 0.4), Math.max(u, u + s * 0.4), -deep * 0.45, 0, foot, top * 0.8, wall); // the ends
  return F;
}
/** Steel doors under a small canopy, with their number over them. */
export function gate(F, u, half, name, col) {
  F.box(u - half, u + half, -0.1, 0.1, -0.5, 3.3, WHITE), F.box(u - half - 0.4, u + half + 0.4, 0, 1.5, 3.3, 3.6, col, { flood: 0.6 });
  for (const s of [-1, 1]) F.box(u + s * half * 0.48 - half * 0.42, u + s * half * 0.48 + half * 0.42, 0.05, 0.16, 0, 2.6, col, { pat: [LOUVRE, 1.2, 2.6], lit: 0 });
  if (name) F.sign(name, u, 0.18, 4.15, 0.62, col, { glow: 0.8 });
}

export function stadium(S) {
  S.flood = 0.4;
  const club = { seat: BLUE, other: WHITE, band: BLUE };

  // the pitch, mown in stripes, with its lines
  const G = S.face(THIVON[1], THIVON[0], [-5306, -1350]), long = 105, wide = 68, c = [0, 1].map((k) => (THIVON[0][k] + THIVON[1][k]) / 2), e = [0, 1].map((k) => (THIVON[0][k] - THIVON[1][k]) / G.L);
  const along = (HEART[0] - THIVON[1][0]) * e[0] + (HEART[1] - THIVON[1][1]) * e[1], across = Math.abs((HEART[0] - c[0]) * e[1] - (HEART[1] - c[1]) * e[0]), u0 = along - long / 2, v0 = across - wide / 2, green = 0.42;
  for (let k = 0; k < 10; k++) G.box(u0 + (long * k) / 10, u0 + (long * (k + 1)) / 10, v0, v0 + wide, -2.6, green, k % 2 ? 0x5a8a3c : 0x4d7c34, { flood: 0.3 });
  const line = (a, b, p, q) => G.box(u0 + a - 0.07, u0 + b + 0.07, v0 + p - 0.07, v0 + q + 0.07, green - 0.1, green + 0.03, WHITE);
  for (const v of [1, wide - 1]) line(1, long - 1, v, v);
  for (const u of [1, long / 2, long - 1]) line(u, u, 1, wide - 1);
  for (const [u, s] of [[1, 1], [long - 1, -1]]) {
    const f = u + s * 16.5, m = wide / 2, a = Math.min(u, f), b = Math.max(u, f);
    line(f, f, m - 20.2, m + 20.2), line(a, b, m - 20.2, m - 20.2), line(a, b, m + 20.2, m + 20.2);
    for (const v of [m - 3.7, m + 3.7]) G.box(u0 + u - 0.06, u0 + u + 0.06, v0 + v - 0.06, v0 + v + 0.06, green, green + 2.44, WHITE);
    G.box(u0 + u - 0.06, u0 + u + 0.06, v0 + m - 3.7, v0 + m + 3.7, green + 2.38, green + 2.5, WHITE);
  }

  // Θηβών: what the players and everybody with a seat under the roof go in by, and the name over it
  const T = stand(S, THIVON, HEART, club), m = T.L / 2;
  for (let u = 6; u < T.L - 4; u += 6) if (Math.abs(u - m) > 13) T.box(u - 1.6, u + 1.6, -0.1, 0.05, 4.6, 6.4, 0x55606a, { pat: [GLASS, 1.07, 1.8], lit: 0.3, from: 4.6 });
  T.fins(0.4, T.L - 0.4, Math.round(T.L / 6), 0.5, 0, 0.35, -2.6, 8.9, WHITE);
  T.box(m - 9, m + 9, 0, 0.5, -2.6, 7.2, WHITE), T.box(m - 9.6, m + 9.6, 0, 2.6, 3.7, 4.1, BLUE, { flood: 0.7 });
  for (const d of [-6, -2, 2, 6]) T.box(m + d - 1.6, m + d + 1.6, 0.4, 0.58, 0, 3.1, 0x2b3a4c, { pat: [GLASS, 1.6, 3.1], lit: 0.6 });
  T.sign('ΣΤΑΥΡΟΣ ΜΑΥΡΟΘΑΛΑΣΣΙΤΗΣ', m, 0.56, 5.5, 0.95, BLUE, { glow: 0.9 });
  board(T, 'ΓΗΠΕΔΟ ΑΙΓΑΛΕΩ', m, 30, 7.4, 10.6, BLUE, WHITE, 0.75);
  gate(T, 14, 2.6, 'ΘΥΡΑ 7', BLUE), gate(T, T.L - 14, 2.6, 'ΘΥΡΑ 8', BLUE);
  roof(S, T, -18.5, 0.9, 12.6, 14.6, STEEL, SHEET, { n: 14, foot: -2.6 });

  // Μάκρης: gates 1 to 4
  const M = stand(S, MAKRIS, HEART, club);
  M.fins(0.4, M.L - 0.4, Math.round(M.L / 6), 0.5, 0, 0.35, -2.6, 8.1, WHITE);
  for (let k = 0; k < 4; k++) gate(M, (M.L * (k + 0.5)) / 4, 2.6, `ΘΥΡΑ ${k + 1}`, BLUE);
  board(M, 'ΑΙΓΑΛΕΩ', M.L / 2, 17, 6.4, 9.4, BLUE, WHITE, 0.7);
  roof(S, M, -18.5, 0.9, 11.8, 13.6, STEEL, SHEET, { n: 14, foot: -2.6 });

  // behind the goals
  for (const [s, text] of [[KORAI, 'ΑΙΓΑΛΕΩ'], [THESSALONIKIS, 'ΑΙΓΑΛΕΩ']]) {
    const F = stand(S, s, HEART, club), top = s[3] + 1.2;
    F.sign(text, F.L / 2, 0.1, top * 0.52, 1.3, BLUE, { glow: 0.5 }), flags(S, [F.at(1, -0.3), F.at(F.L - 1, -0.3)], top, 12, [BLUE, WHITE], () => true, false);
  }

  // between the stands a wall with a gate for the cars of the club, and in each corner a mast with its lamps on the middle of the pitch
  for (const [a, b] of [[THIVON[1], KORAI[0]], [KORAI[1], MAKRIS[0]], [MAKRIS[1], THESSALONIKIS[0]], [THESSALONIKIS[1], THIVON[0]]]) {
    const F = S.face(a, b, HEART);
    S.block(F.quad(0, F.L, -0.4, 0)); // so nobody drives onto the pitch
    F.box(0, F.L, -0.35, 0, -2.6, 3, WALL), F.box(0, F.L, -0.4, 0.06, 2.5, 3.1, BLUE), F.box(F.L / 2 - 2.4, F.L / 2 + 2.4, -0.1, 0.1, -0.5, 2.5, BLUE, { pat: [LOUVRE, 2.4, 2.6], lit: 0 });
    const p = F.at(F.L / 2, -4.5), d = Math.hypot(HEART[0] - p[0], HEART[1] - p[1]), t = [(HEART[0] - p[0]) / d, (HEART[1] - p[1]) / d], P = S.face(p, [p[0] - t[1], p[1] + t[0]], [p[0] - t[0], p[1] - t[1]]), high = 27;
    for (const [r, y0, y1] of [[0.5, -2.6, 10], [0.38, 10, 19], [0.28, 19, high]]) S.prism(P.quad(-r, r, -r, r), y0, y1, STEEL);
    P.box(-2.3, 2.3, 0.1, 0.35, high - 2.6, high + 0.6, 0x6d757d), P.box(-2.15, 2.15, 0.35, 0.5, high - 2.45, high + 0.45, 0xdfe6ea, { pat: [GLASS, 0.72, 0.72], lit: 1, from: high - 2.45 });
  }
}

export const STADIUM = [['Γήπεδο Αιγάλεω', [-5169, -1295], ['w24220698', 'w677511139', 'w677511140', 'w677511141'], stadium, 1800]];
