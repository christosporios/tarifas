// Μοσχάτο: shapes for tools/more.mjs. The outlines are the map's.
// The station of line 1 was a yellow warehouse of two floors with shutters. Its platforms, canopies and colours are from photographs taken on them; heights were judged against people and trains.
// The side of the hall towards the square is from photographs that the papers took there: the steps, the terrace under glass, the low building with the ochre band, the red frame. Its side towards Θεσσαλονίκης is a guess.
import { GLASS, LOUVRE, OFFICE, circle, grow, range } from './site.mjs';
import { light, mid } from './more.mjs';

const RED = 0x86202a, WOOD = 0x93704c, SKY = 0x4d96c6, BLUE = 0x2c5a9e, CEMENT = 0xadada9, PALE = 0xc3c4c2, SHEET = 0x8d9296, ALU = 0xc3c7ca, TILE = 0x65686c, EDGE = 0xd8b766, LINE = 0xd9a637, BENCH = 0xd08a24, HEDGE = 0x4a6138, DARK = 0x24282c, IVORY = 0xf3f0e6;
const PANE = 0x8db9c8, RUST = 0x77685a, NAVY = 0x26416e, SKYBLUE = 0x2f6fc0, SHUTTER = 0x8d9296, SAND = 0xb0ad9f, OCHRE = 0xc3955a;

/** u runs along the tracks from the hall towards Κηφισιά, v from the street on the north side (0) to the square on the south (-26). */
function station(S, [{ rings: [R] }]) {
  const F = S.face(R[3], R[4], R[11]), LONG = F.L, HIGH = 1, ROOF = 4.6;
  S.flood = 0.35;

  // two tracks with the third rails between them
  F.box(-24, LONG + 3, -14.5, -8.1, -1, 0.14, 0x6f675c);
  for (const v of [-12.95, -9.65]) for (const s of [-1, 1]) F.box(-24, LONG + 3, v + s * 0.72 - 0.05, v + s * 0.72 + 0.05, 0.1, 0.3, 0x8b837a);
  for (const v of [-11.55, -11.05]) F.box(-24, LONG + 3, v - 0.1, v + 0.1, 0.3, 0.52, 0xb48f3c);

  /** A platform with its canopy. edge: where the tracks begin, w: which way its back is, 1 for the north. from: where it begins */
  const platform = (edge, w, from, to) => {
    const at = (d) => edge + w * d, band = (u0, u1, d0, d1, y0, y1, col, o) => F.box(u0, u1, Math.min(at(d0), at(d1)), Math.max(at(d0), at(d1)), y0, y1, col, o);
    band(from, LONG, 0, 8, -1, HIGH, 0xa39f94, { roof: TILE }), band(from, LONG, -0.06, 0.02, HIGH - 0.45, HIGH + 0.01, EDGE), band(from, LONG, 0.75, 1.1, HIGH - 0.1, HIGH + 0.02, LINE);
    const posts = range(10.5, LONG - 3, 15), start = 8, end = LONG - 0.5;
    band(start, end, 0.1, 7.6, ROOF, ROOF + 0.24, WOOD, { roof: SHEET, flood: 0.5 });
    for (const d of [0.05, 7.6]) band(start, end, d, d + 0.08, ROOF + 0.02, ROOF + 0.6, SKY);
    for (const d of [0.3, 2.6, 6.9]) band(start, end, d, d + 0.16, ROOF - 0.22, ROOF, RED);
    band(start, end, 0.75, 1.1, ROOF - 0.5, ROOF - 0.22, ALU);
    posts.forEach((u, k) => {
      // two posts that go on through the roof, and the bars that hold it from their heads
      for (const d of [4.75, 5.3]) band(u - 0.15, u + 0.15, d, d + 0.24, HIGH, ROOF + 2.3, RED);
      band(u - 0.12, u + 0.12, 4.9, 5.4, ROOF + 1.7, ROOF + 1.95, RED), band(u - 0.25, u + 0.25, 4.6, 5.7, HIGH, HIGH + 0.12, RED);
      band(u - 0.11, u + 0.11, 0.1, 7.6, ROOF - 0.42, ROOF - 0.02, RED);
      if (k) { const h = posts[k - 1], m = (h + u) / 2, v = at(5.15); F.beam(h, ROOF + 1.75, m, ROOF + 0.3, 0.08, v - 0.05, v + 0.05, RED), F.beam(m, ROOF + 0.3, u, ROOF + 1.75, 0.08, v - 0.05, v + 0.05, RED); }
      // the arm that points up over the tracks
      const A = S.face(F.at(u, at(1.2)), F.at(u, at(-1.1)), F.at(u - 9, edge));
      A.beam(0, ROOF - 0.35, A.L, ROOF + 0.35, 0.3, -0.12, 0.12, RED);
      // a globe on a bracket, on the side of the tracks
      const g = F.at(u, at(4.2));
      band(u - 0.05, u + 0.05, 4.2, 4.8, 3.2, 3.32, RED), S.prism(circle(...g, 0.19, 10), 3.32, 3.72, IVORY, { flood: 0.9, shape: 5, rh: 0.22 });
      if (k % 2) band(u + 1.6, u + 4.6, 5.6, 6.1, HIGH + 0.38, HIGH + 0.46, BENCH), band(u + 1.6, u + 4.6, 6.1, 6.18, HIGH + 0.46, HIGH + 0.95, BENCH), band(u + 2.1, u + 4.1, 5.75, 5.95, HIGH, HIGH + 0.38, ALU);
    });
    const front = S.face(F.at(from, at(7)), F.at(LONG, at(7)), F.at(LONG / 2, at(12))), length = (u) => (front.d[0] * F.d[0] + front.d[1] * F.d[1] > 0 ? u - from : LONG - u);
    for (const u of range(26, LONG - 14, 4)) band(u - 0.8, u + 0.8, 6.92, 7, HIGH + 1.1, HIGH + 1.75, IVORY), front.sign('Μοσχάτο', length(u), 0.02, HIGH + 1.4, 0.28, DARK);
    for (const u of range(20, LONG - 20, 3)) for (const s of [-1, 1]) { // across the platform, to be read as one walks along it
      const B = S.face(F.at(u + s * 0.05, at(1.6)), F.at(u + s * 0.05, at(4)), F.at(u - s, at(2.8)));
      if (s > 0) band(u - 0.05, u + 0.05, 1.6, 4, 3.3, 3.8, IVORY);
      B.sign(w > 0 ? 'Προς Πειραιά' : 'Προς Κηφισιά', B.L / 2, 0.01, 3.54, 0.26, DARK);
    }
    return band;
  };
  const north = platform(-8.05, 1, 0.5, 118), south = platform(-14.55, -1, 5, 118);
  // behind the one a low wall and a hedge along the parked cars, behind the other a parapet towards the square
  north(0.5, LONG, 7.8, 8.05, -1, HIGH + 0.55, PALE), north(4, LONG - 1, 7.15, 7.8, HIGH, HIGH + 1.55, HEDGE);
  south(20, LONG, 7.8, 8.1, -1, HIGH + 1.2, PALE), south(20, LONG, 7.86, 8, HIGH + 1.75, HIGH + 1.83, BLUE);
  for (const u of range(20.5, LONG - 0.5, 14)) south(u - 0.04, u + 0.04, 7.88, 7.98, HIGH + 1.2, HIGH + 1.8, BLUE);

  // ---- the hall, as one sees it from the square: a terrace a few steps up behind a beam of concrete, under a roof of glass on blue posts
  const FLOOR = 1.4, FRONT = -25.9, W = -13, E = 4.9, GLASSED = 4.75;
  F.box(W, E, -25.3, -14.6, 1.1, FLOOR, 0x8b877c, { roof: TILE }), F.box(W, E, -24.9, -14.7, -1, 1.1, 0x5d564d);
  F.box(W, E, FRONT - 0.25, FRONT + 0.15, 0.85, 2.35, PALE), F.box(W, E, FRONT - 0.12, FRONT - 0.02, 2.62, 2.72, BLUE), F.fins(W + 0.1, E - 0.1, 9, 0.06, FRONT - 0.1, FRONT - 0.04, 2.35, 2.66, BLUE);
  F.box(W, E, FRONT - 0.3, FRONT + 0.1, -1, 0.22, IVORY);
  F.box(W - 0.3, E + 0.2, -26.1, -17.3, GLASSED, GLASSED + 0.07, PANE, { roof: 0x8fa3a3, flood: 0.6 }), F.box(W - 0.3, E + 0.2, -26.3, -26.05, GLASSED - 0.05, GLASSED + 0.4, RUST);
  for (const u of range(W, E, 5)) {
    F.box(u - 0.09, u + 0.09, -26.1, -17.3, GLASSED - 0.3, GLASSED, NAVY);
    for (const v of [-25.5, -20.6]) F.box(u - 0.11, u + 0.11, v - 0.11, v + 0.11, FLOOR, GLASSED - 0.25, NAVY);
    const g = F.at(u + (u > 0 ? -0.55 : 0.55), -25.5);
    F.box(Math.min(u, u + (u > 0 ? -0.55 : 0.55)), Math.max(u, u + (u > 0 ? -0.55 : 0.55)), -25.53, -25.47, 3.5, 3.58, NAVY), S.prism(circle(...g, 0.17, 10), 3.58, 3.94, IVORY, { flood: 0.9, shape: 5, rh: 0.2 });
  }
  for (const v of range(-25, -18.2, 7)) F.box(W - 0.3, E + 0.2, v - 0.04, v + 0.04, GLASSED - 0.12, GLASSED, NAVY);
  // the tickets, and the boards that hang before the platforms
  F.box(W, -8.6, -21.6, -17, FLOOR, 4.7, CEMENT), F.box(-12.4, -9.4, -21.68, -21.58, FLOOR, 3.7, SHUTTER, { pat: [LOUVRE, 1, 0.3] });
  const boards = S.face(F.at(-6, -19.5), F.at(3, -19.5), F.at(-1, -15));
  F.box(-6, 3, -19.5, -19.4, 3.75, 4.3, IVORY), boards.sign('Προς Πειραιά', 2.3, 0.01, 4.02, 0.3, DARK), boards.sign('Προς Κηφισιά', 6.7, 0.01, 4.02, 0.3, DARK);

  // eight steps up to it along the front, between a wall and a parapet that climbs with them under a blue rail
  for (let k = 0; k < 8; k++) F.box(-17.2 + k * 0.42, W, -25.6, -23.1, k * 0.175 - (k ? 0 : 1), (k + 1) * 0.175, 0x8f897e, { roof: 0x77736a });
  F.box(-17.3, W, -23.1, -22.7, -1, 5.2, CEMENT);
  F.slope(-17.3, W, FRONT - 0.05, FRONT + 0.25, -1, 0.95, 2.35, CEMENT), F.beam(-17.4, 0.95, W, 2.35, 0.14, FRONT - 0.1, FRONT + 0.3, SKYBLUE);
  for (const v of [FRONT + 0.4, -23.25]) F.beam(-17.2, 0.95, W, 2.3, 0.07, v - 0.04, v + 0.04, SKYBLUE);

  // the low building to the right of it, with a band of ochre and slits for windows; before it the ramp to the platform behind a slanting wall
  const block = [F.at(E, -23.6), F.at(16.5, -22.9), F.at(19.6, -22.3), F.at(19.6, -20.7), F.at(E, -20.7)];
  S.prism(block, -1, 4.55, SAND, { roof: SHEET }), S.prism(grow(block, 0.07), 4.55, 4.75, CEMENT, { roof: SHEET });
  const wall = S.face(block[0], block[1], block[4]), ramp = S.face(R[11], R[10], F.at(10, -15));
  wall.box(0.5, wall.L, 0, 0.05, 3.65, 4.2, OCHRE);
  for (const u of range(4.6, wall.L - 0.8, 5)) wall.box(u - 0.13, u + 0.13, 0, 0.03, 1.5, 3.6, DARK);
  F.box(9, 10.4, -22.4, -21.4, 4.75, 5.4, ALU);
  ramp.slope(0, ramp.L, -0.25, 0, -1, 2.45, 1.6, SAND), ramp.beam(0.3, 0.95, 4.4, 0.95, 0.06, 0.08, 0.14, BLUE);
  ramp.box(0.7, 3.7, 0, 0.04, 1.62, 2.08, IVORY), ramp.sign('Προς Κηφισιά', 2.2, 0.03, 1.85, 0.27, DARK);
  // lantana in flower on the pavement beyond
  F.box(20.6, 44, -23.75, -22.85, -0.5, 1.35, 0x56643a, { roof: 0x8d7040 });

  // ---- over the tracks: a deck between parapets of concrete, with the way across, and its roof
  F.box(-17.5, 0.5, -8, -0.1, -1, 5.4, CEMENT), F.box(-23.8, -17.3, -22.7, -14.6, -1, 5.4, CEMENT), F.box(-17.3, W, -22.7, -14.6, -1, 5.4, CEMENT);
  F.box(-20, -4.5, -22.6, -0.1, 5.4, 5.9, PALE);
  for (const u of [-20.3, -4.5]) F.box(u, u + 0.3, -22.7, 0, 4.9, 7, PALE), F.box(u + 0.1, u + 0.2, -22.7, 0, 7.25, 7.33, BLUE);
  for (const v of [-22.7, -0.3]) F.box(-20.3, -4.2, v, v + 0.3, 4.9, 7, PALE);
  F.box(-16.5, -7.5, -20, -3, 5.9, 8.9, CEMENT, { pat: [GLASS, 2.4, 3], lit: 0.7 });
  F.box(-21, -5.5, -22.9, 0.3, 8.9, 9.7, PALE, { roof: SHEET }), F.box(-15, -10.5, -19, -14, 9.7, 12, CEMENT);
  for (const u of [-14.6, -11.4]) F.box(u - 0.35, u + 0.35, -22.95, -20.6, 7, 11.3, PALE);
  for (const v of [-14.4, -8.2, -1.4]) for (const u of [-19, -5.4]) { const low = v < -14 || v > -8.1; S.prism(circle(...F.at(u, v), 0.2, 10), low ? 5.9 : 0.1, low ? 8.9 : 4.9, BLUE); }
  // stairs down to the platforms
  for (const [v, u0, u1] of [[-6.4, 8, -4.3], [-17, 5, -4.3]]) F.beam(u0, HIGH - 0.35, u1, 5.5, 0.4, v, v + 2.2, CEMENT), F.beam(u0, HIGH + 0.9, u1, 6.75, 0.08, v, v + 0.08, BLUE), F.beam(u0, HIGH + 0.9, u1, 6.75, 0.08, v + 2.12, v + 2.2, BLUE);

  // the red frame that carries a roof over stairs and tracks, higher towards the platforms
  const [a, z] = [-5.2, 5.6], top = (u) => 7.7 + ((u - a) / (z - a)) * 2.1, DEEP = 1.35, spans = range(a, z, 6);
  F.beam(a - 0.4, top(a - 0.4) + 0.14, z + 0.4, top(z + 0.4) + 0.14, 0.16, -20.6, -3.4, 0xb7a78c, { roof: SHEET });
  for (const v of range(-20.2, -3.8, 5)) {
    F.beam(a, top(a), z, top(z), 0.16, v - 0.08, v + 0.08, RED), F.beam(a, top(a) - DEEP, z, top(z) - DEEP, 0.16, v - 0.08, v + 0.08, RED);
    spans.forEach((u, k) => { F.box(u - 0.06, u + 0.06, v - 0.06, v + 0.06, top(u) - DEEP, top(u), RED); if (k) F.beam(spans[k - 1], top(spans[k - 1]) - (k % 2 ? DEEP : 0), u, top(u) - (k % 2 ? 0 : DEEP), 0.1, v - 0.05, v + 0.05, RED); });
  }
  for (const u of spans) for (const y of [top(u), top(u) - DEEP]) F.box(u - 0.07, u + 0.07, -20.2, -3.8, y, y + 0.14, RED);
  for (const v of [-20.2, -15.1, -7.7, -3.8]) for (const u of [z - 0.7, z]) F.box(u - 0.1, u + 0.1, v - 0.1, v + 0.1, HIGH, top(u), RED);

  // the way in from the street on the north side: of this there is no photograph
  const street = S.face(F.at(-17.5, -0.1), F.at(0.5, -0.1), F.at(-8, -5)), m = street.L / 2;
  street.box(m - 3, m + 3, -0.1, 0.03, 0, 3, DARK), street.box(m - 3.6, m + 3.6, 0, 1.3, 3.1, 3.3, BLUE, { roof: SHEET });
  street.sign('ΜΟΣΧΑΤΟ', m, 0.12, 4.4, 0.7, BLUE, { glow: 0.5 });
  S.face(F.at(-20.3, -22.7), F.at(-4.2, -22.7), F.at(-10, -10)).sign('ΜΟΣΧΑΤΟ', 11.6, 0.02, 6, 0.75, BLUE, { glow: 0.5 });
}

// ---------------------------------------------------------------- the church
const CREAM = 0xeee4cc, CHALK = 0xf5f1e6, BRICK = 0xb57f68, TILE_RED = 0xa9563f, PLINTH = 0xaaa9a4, PORTAL = 0x7a221d, LATTICE = 0x77725f, PANES = 0x39444c, NIGHT = 0x1b1c1e;

/** Along a face: a wall from y0 to y1 with round arches cut out of it, [middle, radius, where it springs] each, `foot` being how high the openings begin. One skin, so that the arches are round. */
function arched(S, F, u0, u1, v0, v1, y1, foot, arches, col, o) {
  const at = [[u0, foot]];
  for (const [m, r, spring] of arches) {
    at.push([m - r - 0.001, foot]);
    for (let k = 0; k <= 10; k++) { const a = (Math.PI * k) / 10; at.push([m - r * Math.cos(a), spring + r * Math.sin(a)]); }
    at.push([m + r + 0.001, foot]);
  }
  at.push([u1, foot]);
  S.skin(at.map(([u, y]) => { const a = F.at(u, v0), b = F.at(u, v1); return [[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]]; }), col, o);
}
/** Part of a circle round (u, y) on a face, from the angle a on one side to the same on the other, t thick. */
function band(S, F, u, y, r, t, a, v0, v1, col, n = 14) {
  S.skin(Array.from({ length: n + 1 }, (_, k) => { const w = -a + (2 * a * k) / n, p = (q, v) => { const [x, z] = F.at(u + q * Math.sin(w), v); return [x, y + q * Math.cos(w), z]; }; return [p(r, v0), p(r, v1), p(r + t, v1), p(r + t, v0)]; }), col);
}
/** A vault over a wall, seen from the face at its end: half as wide as `half`, rising from `spring` to `crown`; from v0 back to v1. The end is plaster under a line of brick and a white rim, with a wide window. */
function vault(S, F, u, half, y0, spring, crown, v0, v1, glass) {
  const rise = crown - spring, r = (half * half + rise * rise) / (2 * rise), a = Math.asin(half / r), y = crown - r;
  const ring = (q, v) => [[u - half * (q / r), y0], ...Array.from({ length: 15 }, (_, k) => { const w = -a + (2 * a * k) / 14; return [u + q * Math.sin(w), y + q * Math.cos(w)]; }), [u + half * (q / r), y0]].map(([m, h]) => { const [x, z] = F.at(m, v); return [x, h, z]; });
  S.skin([ring(r - 0.3, v0), ring(r - 0.3, v1)], CREAM), S.skin([ring(r, v0 - 0.12), ring(r, v1)].map((q) => q.map(([x, h, z]) => [x, Math.max(h, spring - 0.25), z])), TILE_RED, { smooth: true });
  band(S, F, u, y, r - 0.35, 0.4, a, v0 - 0.3, v0 + 0.28, CHALK), band(S, F, u, y, r - 0.95, 0.6, a, v0 - 0.2, v0 + 0.1, BRICK);
  if (!glass) return;
  const [base, w] = glass;
  F.box(u - w, u + w, v0 - 0.1, v0 + 0.06, base, base + w, PANES, { shape: 4, rh: w, dir: F.along(), pat: [GLASS, 0.55, 0.6], from: base, lit: 0.6 });
  band(S, F, u, base, w - 0.05, 0.45, Math.PI / 2, v0 - 0.1, v0 + 0.16, CHALK), F.box(u - w - 0.4, u + w + 0.4, v0 - 0.1, v0 + 0.2, base - 0.3, base, CHALK);
  for (let k = 1; k < 7; k++) { const e = -w + (2 * w * k) / 7; F.box(u + e - 0.13, u + e + 0.13, v0, v0 + 0.14, base, base + Math.sqrt(w * w - e * e), CHALK); }
}
/** A cross of marble that looks the way the face does. */
function cross(F, u, v, y, h = 1.2) {
  F.box(u - 0.1, u + 0.1, v - 0.1, v + 0.1, y, y + h, CHALK), F.box(u - h * 0.34, u + h * 0.34, v - 0.08, v + 0.08, y + h * 0.55, y + h * 0.75, CHALK);
}
/** Windows side by side with round heads, behind a lattice. */
const row = (F, u, n, step, w, y0, y1, o = {}) => { for (let k = 0; k < n; k++) light(F, u + (k - (n - 1) / 2) * step, w, y0, y1, { frame: CHALK, rim: 0.1, glass: LATTICE, bars: [0.22, 0.22], lit: 0.3, ...o }); };

/** Μεταμόρφωση του Σωτήρος: a cross of four vaults under a wide dome, two bell towers before it, a porch of three arches up a flight of marble. From nine photographs, two of them from the air; heights were measured on them against the width of the front.
    u runs along the front from south to north, v out towards Μακρυγιάννη; the back of the church is at -34.8. */
function sotiros(S, [{ rings: [R] }]) {
  const c = mid([R[0], R[1], R[2], R[3]]), F = S.face(R[1], R[2], c), L = F.L, m = L / 2, D = S.face(R[2], R[3], c).L, WALL = 8.7, FLOOR = 1.9, T = 4.7, MID = -19;
  const north = S.face(F.at(L, 0), F.at(L, -D), c), south = S.face(F.at(0, -D), F.at(0, 0), c), east = S.face(R[3], R[0], c);
  S.flood = 0.55;

  // the walls all round, with a grey base, and a line of brick under the white edge of the roof
  F.box(0, L, -D, -5, -1, WALL, CREAM, { roof: 0xd8d3c6 }), F.box(-0.08, L + 0.08, -D - 0.08, -4.9, -1, 1.45, CREAM), F.box(-0.12, L + 0.12, -D - 0.12, -4.9, 1.45, FLOOR, PLINTH);
  F.box(-0.1, L + 0.1, -D - 0.1, -4.9, WALL - 0.75, WALL - 0.3, BRICK), F.box(-0.22, L + 0.22, -D - 0.22, -4.9, WALL - 0.3, WALL + 0.1, CHALK, { roof: 0xd8d3c6 });
  for (const E of [north, south]) {
    const at = (v) => (E === north ? -v : D + v); // how far along the wall a place at v is
    for (const v of [-8.2, -12.2, -25.8, -30.6]) row(E, at(v), 3, 0.72, 0.46, 6, 7.4), row(E, at(v), 1, 1, 0.85, 2.9, 4.7);
    for (const v of [-16, -22]) row(E, at(v), 3, 0.72, 0.46, 6, 7.4);
    for (const v of [-8.2, -12.2, -25.8, -30.6]) light(E, at(v), 0.8, 0.4, 1.1, { frame: null, flat: true, glass: NIGHT });
    // the door on this side, under a small roof of tiles
    const u = at(MID);
    E.box(u - 1.9, u + 1.9, 0, 1.7, -1, FLOOR, PLINTH), E.box(u - 1.7, u + 1.7, 0, 0.5, FLOOR, 5, CREAM), light(E, u, 1.7, FLOOR, 4.7, { v: 0.5, frame: CHALK, glass: PORTAL, door: true });
    for (const s of [-1.45, 1.45]) E.box(u + s - 0.16, u + s + 0.16, 1.25, 1.57, FLOOR, 4.6, CHALK);
    E.box(u - 2.1, u + 2.1, 0, 1.9, 4.6, 6, TILE_RED, { shape: 4, rh: 1.2, dir: E.along() });
    for (let k = 0; k < 6; k++) E.box(u - 1.6, u + 1.6, 1.7 + k * 0.36, 2.06 + k * 0.36, -1, FLOOR - 0.3 * (k + 1), k % 2 ? 0xe2ddd0 : 0xebe7dc);
    S.block(E.quad(u - 1.9, u + 1.9, 0, 3.7));
  }

  // the front: a wall between the towers, with the porch cut out of it
  const a = T, z = L - T, P = 1.62, STEP = 3.42, open = [m - STEP, m, m + STEP], p0 = m - 1.5 * STEP - 0.1, p1 = m + 1.5 * STEP + 0.1, OUT = -0.3, TOP = 6, back = -3.9;
  F.box(a, p0, -5, OUT, -1, WALL, CREAM), F.box(p1, z, -5, OUT, -1, WALL, CREAM), F.box(p0, p1, -5, OUT, TOP, WALL, CREAM), F.box(p0, p1, -5, OUT, -1, FLOOR, CHALK), F.box(p0, p1, -5, back, FLOOR, TOP, 0xe8dcc0);
  arched(S, F, p0, p1, OUT - 0.5, OUT, TOP + 0.02, 4.1, open.map((u) => [u, P, 4.1]), CREAM);
  for (const u of [m - 1.5 * STEP, m - 0.5 * STEP, m + 0.5 * STEP, m + 1.5 * STEP]) S.prism(circle(...F.at(u, OUT - 0.26), 0.2, 10), FLOOR, 3.75, CHALK), F.box(u - 0.33, u + 0.33, OUT - 0.55, OUT + 0.03, 3.75, 4.12, CHALK), F.box(u - 0.3, u + 0.3, OUT - 0.55, OUT + 0.02, FLOOR, FLOOR + 0.2, CHALK);
  for (const u of [m - 4.2, m - 1.4, m + 1.4, m + 4.2]) light(F, u, 1.35, FLOOR, 4.9, { v: back, frame: CHALK, glass: NIGHT }), F.box(u - 0.66, u + 0.66, back, back + 0.13, FLOOR, 4.1, PORTAL);
  for (const u of [m - 6.75, m + 6.75]) row(F, u, 1, 1, 0.9, 2.9, 4.9, { v: OUT });
  row(F, m, 19, (z - a - 1.7) / 18, 0.46, 6.25, 7.5, { v: OUT });
  F.box(a, z, -5, OUT + 0.08, WALL - 0.75, WALL - 0.3, BRICK), F.box(a, z, -5, OUT + 0.25, WALL - 0.3, WALL + 0.12, CHALK, { roof: 0x8f887c });
  F.box(a, p0, -5, OUT + 0.06, 1.45, FLOOR, PLINTH), F.box(p1, z, -5, OUT + 0.06, 1.45, FLOOR, PLINTH);

  // the flight of steps, its rails, the hut for candles and the two flags
  const S0 = p0 + 0.35, S1 = p1 - 0.35, N = 11;
  for (let k = 0; k < N; k++) F.box(S0, S1, OUT + (k ? 0.5 + k * 0.38 : 0), OUT + 0.88 + k * 0.38, -1, FLOOR - (k * FLOOR) / N, k % 2 ? 0xe1dcd0 : 0xece8de);
  for (const u of [S0 - 0.35, S1]) F.box(u, u + 0.35, OUT, 1.6, -1, FLOOR + 0.1, CREAM);
  for (const u of [S0 + 0.1, S1 - 0.1]) S.face(F.at(u, 0.4), F.at(u, 4.3), F.at(m, 2)).beam(0, FLOOR + 0.95, 3.9, 0.95, 0.06, -0.03, 0.03, NIGHT);
  F.box(S1 + 0.5, S1 + 2.7, 0.7, 3.3, -1, 2.3, CREAM), F.box(S1 + 0.3, S1 + 2.9, 0.5, 3.5, 2.3, 3.1, CHALK, { shape: 1, rh: 0.7, dir: F.along() }), light(F, S1 + 1.6, 0.8, 0.1, 1.9, { v: 3.3, frame: CHALK, glass: NIGHT, door: true });
  S.block(F.quad(S0 - 0.35, S1 + 2.9, 0, 4.6));
  for (const [u, cols] of [[S1 + 0.2, [0x2a62b0, 0xf4f4f0, 0x2a62b0, 0xf4f4f0]], [S0 - 0.2, [0xe8b820]]]) { F.box(u - 0.04, u + 0.04, 1.7, 1.78, FLOOR, 7.2, 0xc9c9c4); cols.forEach((col, k) => F.box(u + 0.05, u + 1.3, 1.72, 1.76, 7.1 - ((k + 1) * 0.9) / cols.length, 7.1 - (k * 0.9) / cols.length, col)); }

  // the bell towers
  for (const [u0, u1] of [[0, T], [L - T, L]]) {
    const q = F.quad(u0, u1, -4.9, 0), o = mid(q), HIGH = 12.3, EAVE = 15.7;
    S.prism(q, -1, HIGH, CREAM), S.prism(grow(q, 0.1), 1.45, FLOOR, PLINTH), S.prism(grow(q, 0.14), HIGH - 0.75, HIGH - 0.4, CHALK), S.prism(grow(q, 0.3), HIGH - 0.4, HIGH, CHALK);
    for (const E of S.faces(q)) { for (let k = 0; k < 9; k++) E.box(((k + 0.5) * E.L) / 9 - 0.12, ((k + 0.5) * E.L) / 9 + 0.12, 0, 0.13, HIGH - 1.1, HIGH - 0.75, CHALK); row(E, E.L / 2, 3, 0.78, 0.5, 9.4, 10.9), row(E, E.L / 2, 1, 1, 0.6, 5.6, 7.1), row(E, E.L / 2, 1, 1, 0.6, 2.7, 4.2); }
    const bell = grow(q, -0.35), W = S.faces(bell);
    for (const E of W) {
      arched(S, E, 0, E.L, -0.55, 0, EAVE, HIGH, [[E.L / 2, 1.12, 14]], BRICK), band(S, E, E.L / 2, 14, 1.12, 0.3, Math.PI / 2, -0.2, 0.06, 0xa06a55, 10);
      for (const u of [0.22, E.L - 0.22]) E.box(u - 0.2, u + 0.2, -0.2, 0.08, HIGH, 13.9, CHALK), E.box(u - 0.28, u + 0.28, -0.3, 0.14, 13.9, 14.15, CHALK);
    }
    S.prism(circle(...o, 0.62, 10), 13.5, 14.4, 0x3b362c), F.box((u0 + u1) / 2 - 1.8, (u0 + u1) / 2 + 1.8, -2.5, -2.4, 14.4, 14.5, NIGHT), S.prism(grow(bell, -0.1), EAVE - 0.15, EAVE, 0x6b4a3c);
    S.prism(grow(bell, 0.32), EAVE, EAVE + 0.14, TILE_RED), S.prism(circle(...o, 2.62, 16), EAVE + 0.1, EAVE + 1.75, TILE_RED, { shape: 5, rh: 1.65 }), cross(F, (u0 + u1) / 2, -2.45, EAVE + 1.7, 1.15);
  }

  // four vaults that meet under the dome, each with its window
  vault(S, F, m, 7.1, WALL, 11.6, 15.4, -5, MID, [9.7, 4.15]), cross(F, m, -5, 15.4);
  for (const E of [north, south]) { const u = E === north ? -MID : D + MID; vault(S, E, u, 6.2, WALL, 11.4, 14.9, -1.4, -L / 2, [9.4, 3.8]); }
  vault(S, east, m, 6.6, WALL, 11, 14.2, -0.6, -(D + MID), [10, 3]);
  // walls that lean on them, with tiles on top
  for (const v of [MID + 6.9, MID - 6.9]) for (const s of [0, 1]) {
    const u0 = s ? L - 6 : 0.1, u1 = s ? L - 0.1 : 6;
    F.box(u0, u1, v - 0.3, v + 0.3, WALL, 10.6, CREAM), F.box(u0 - 0.05, u1 + 0.05, v - 0.45, v + 0.45, 10.6, 11, TILE_RED, { shape: 1, rh: 0.3, dir: (F.along() + 90) % 360 });
  }
  for (const u of [1.1, L - 1.1]) { const t = circle(...F.at(u, MID - 8), 0.62, 8); S.prism(t, WALL, 11.4, CREAM), S.prism(t, 11.4, 12.5, BRICK), S.prism(grow(t, 0.2), 12.5, 13.2, TILE_RED, { shape: 5, rh: 0.65 }); }

  // the dome, on a drum of sixteen windows under a waving edge of tiles
  const o = F.at(m, MID), around = (r, n = 16) => { const w = Math.atan2(F.n[1], F.n[0]) + Math.PI / n; return Array.from({ length: n }, (_, k) => [o[0] + Math.cos(w + (k / n) * 2 * Math.PI) * r, o[1] + Math.sin(w + (k / n) * 2 * Math.PI) * r]); };
  S.prism(around(8.4, 8), WALL, 13.9, CREAM), S.prism(grow(around(8.4, 8), 0.25), 13.9, 15.1, TILE_RED, { shape: 6, rh: 1.1 }), S.prism(around(7.2), 14, 16.2, CREAM), S.prism(around(7.5), 16.1, 16.4, CHALK);
  const drum = around(6.75);
  S.prism(drum, 16.4, 19.1, BRICK);
  for (const E of S.faces(drum)) {
    const u = E.L / 2;
    light(E, u, 0.95, 16.7, 18.2, { frame: CHALK, rim: 0.12, glass: PANES, bars: [0.32, 0.4], lit: 0.7 });
    band(S, E, u, 17.95, 0.78, 0.22, Math.PI / 2, -0.1, 0.1, 0xa06a55, 8), band(S, E, u, 17.95, 1.0, 0.34, Math.PI / 2, -0.3, 0.34, TILE_RED, 8), E.box(-0.14, 0.14, -0.2, 0.12, 16.4, 17.95, CHALK);
  }
  S.prism(circle(...o, 7, 32), 18.95, 23.1, TILE_RED, { shape: 5, rh: 4.05 }), S.prism(circle(...o, 0.35, 8), 22.9, 23.4, CHALK), cross(F, m, MID, 23.3, 1.5);

  // the apse
  const E = [R[4], R[5], R[6], R[7], R[8], R[9]], e = mid([R[4], R[9]]);
  S.prism([...E, F.at(m - 4, -D + 1), F.at(m + 4, -D + 1)], -1, 7.6, CREAM), S.prism(circle(...e, 4.75, 20), 7.6, 10.4, TILE_RED, { shape: 5, rh: 2.6 }), S.prism(circle(...e, 4.65, 20), 7.2, 7.65, CHALK);
}

/** A dish on a roof: its middle, which way it looks (from the north by the east, in degrees) and how far up, and its radius. drum: one of those that stand on masts, with a deep rim. */
function dish(S, [x, z], y, way, up, r, drum) {
  const w = (way * Math.PI) / 180, e = (up * Math.PI) / 180, a = [Math.sin(w) * Math.cos(e), Math.sin(e), -Math.cos(w) * Math.cos(e)], u = [Math.cos(w), 0, Math.sin(w)], v = [a[1] * u[2], a[2] * u[0] - a[0] * u[2], -a[1] * u[0]];
  const ring = (q, d) => Array.from({ length: 12 }, (_, k) => { const c = Math.cos((k * Math.PI) / 6) * q, s = Math.sin((k * Math.PI) / 6) * q; return [x + u[0] * c + v[0] * s + a[0] * d, y + v[1] * s + a[1] * d, z + u[2] * c + v[2] * s + a[2] * d]; });
  S.skin(drum ? [ring(r, r * 0.45), ring(r, 0), ring(r * 0.35, -r * 0.3)] : [ring(r, r * 0.05), ring(r, 0), ring(r * 0.65, -r * 0.2), ring(r * 0.12, -r * 0.32)], 0xe9e7e1);
}
/** ΣΚΑΪ, on the corner of Εθνάρχου Μακαρίου and Φαληρέως: a box of blue glass between white piers, two floors higher in the middle. From photographs of its two sides towards the streets; the side towards the Kifisos is a guess, and so is the back.
    u runs along Μακαρίου from Φαληρέως to the Kifisos, v from the wall towards the street. What stands round it is src/cities/athens/skai.js. */
function skai(S, [{ rings: [R] }]) {
  const c = mid(R), F = S.face(R[13], R[8], c), L = F.L, W = S.face(R[0], R[13], c), E = S.face(R[7], R[8], c), A = 15.2, B = 41.25, OUT = 1.2, BACK = -9.8, PANEL = 0xf6faff, GLAZED = 0x1f4680, ROOF = 0xa9a59b;
  const FOOT = 4.1, FLOOR = 3.25, TOP = FOOT + 5 * FLOOR, EDGE = TOP + 1.75, HIGH = 29;
  S.flood = 0.2;

  // the block, its wing towards the north a little lower, and what stands forward in the middle
  S.prism([R[2], ...R.slice(4, 10), R[12], R[13], W.at(10.8, 0)], -1, EDGE, PANEL, { roof: ROOF }), S.prism([R[0], R[1], R[2], W.at(10.8, 0)], -1, EDGE - 0.9, PANEL, { roof: ROOF });
  F.box(A, B, -1, OUT, -1, TOP + 0.6, PANEL);
  for (const [G, u0, u1, y] of [[F, 0.1, A, EDGE], [F, B, L - 0.1, EDGE], [W, 11, W.L - 0.1, EDGE], [W, 0.1, 10.8, EDGE - 0.9], [E, 0.1, E.L - 0.1, EDGE]]) G.box(u0, u1, -0.4, 0.12, y, y + 0.35, PANEL);

  /** Glass on a wall from u0 to u1 in n parts, a line of windows that light up in each floor, and the piers between them. */
  const glazed = (G, u0, u1, n, v, high = EDGE) => {
    const w = (u1 - u0) / n;
    G.box(u0, u1, v - 0.2, v + 0.05, FOOT, TOP, GLAZED, { pat: [GLASS, w / 4, FLOOR / 2], from: FOOT, lit: 0 });
    for (let k = 0; k < 5; k++) G.box(u0, u1, v - 0.2, v + 0.09, FOOT + k * FLOOR + FLOOR / 2, FOOT + (k + 1) * FLOOR, 0x24508f, { pat: [GLASS, w / 4, FLOOR / 2], from: FOOT + k * FLOOR + FLOOR / 2, lit: 0.5 });
    G.box(u0, u1, v - 0.2, v + 0.06, 2.8, FOOT - 0.1, 0x4a4c4c, { pat: [LOUVRE, 1.3, 0.16], from: 2.8 });
    for (let k = 0; k <= n; k++) for (const s of [-0.21, 0.21]) G.box(u0 + w * k + s - 0.16, u0 + w * k + s + 0.16, v - 0.1, v + 0.42, -1, high, PANEL);
    // a ledge over the ground floor
    G.box(u0, u1, v, v + 1, 1.8, 2.75, PANEL);
  };
  glazed(F, 0.4, A - 0.35, 3, 0), glazed(F, B + 0.35, L - 0.4, 3, 0), glazed(F, A + 0.35, B - 0.35, 5, OUT, TOP);
  glazed(W, 10.9, W.L - 0.4, 4, 0), glazed(W, 0.4, 10.7, 2, 0, EDGE - 0.9), glazed(E, 0.4, E.L - 0.4, 3, 0);
  // the back has windows in rows
  for (const [a, b] of [[4, 5], [6, 7], [0, 1], [1, 2]]) { const G = S.face(R[a], R[b], a < 2 ? mid([R[0], R[1], R[2]]) : c); G.box(0.8, G.L - 0.8, 0, 0.06, 7.4, TOP, PANEL, { pat: [OFFICE, 3.2, FLOOR], from: 7.4, lit: 0.3 }); }

  // the two floors on top: deep frames, and under them a ledge before every part
  const w = (B - A - 0.7) / 5, deep = OUT - 0.95, BEAM = 25, SMALL = 25.9, HEAD = 27.9;
  S.prism(F.quad(A, B, BACK, deep), EDGE - 2, HIGH, PANEL, { roof: ROOF });
  F.box(A + 0.2, B - 0.2, deep, deep + 0.06, TOP + 0.6, BEAM, GLAZED, { pat: [GLASS, w / 4, 1.15], from: TOP + 0.6, lit: 0.45 }), F.box(A + 0.2, B - 0.2, deep, deep + 0.06, SMALL, HEAD, GLAZED, { pat: [GLASS, w / 4, 2], from: SMALL, lit: 0.4 });
  F.box(A, B, deep - 0.1, OUT + 0.05, BEAM, SMALL, PANEL), F.box(A, B, deep - 0.1, OUT + 0.05, HEAD, HIGH, PANEL, { roof: ROOF });
  for (let k = 0; k <= 5; k++) {
    const u = A + 0.35 + w * k;
    for (const s of [-0.21, 0.21]) F.box(u + s - 0.16, u + s + 0.16, deep - 0.1, OUT + 0.4, TOP, HIGH + 0.12, PANEL);
    for (const s of [-1, 1]) if (k + s >= 0 && k + s <= 5) F.box(Math.min(u, u + s * 1.15), Math.max(u, u + s * 1.15), deep - 0.1, OUT, SMALL, HEAD, PANEL), F.box(Math.min(u, u + s * 0.7), Math.max(u, u + s * 0.7), deep - 0.1, OUT, TOP + 0.6, BEAM, PANEL);
    if (k < 5) F.box(u + 0.12, u + w - 0.12, OUT, OUT + 1.15, TOP - 0.35, TOP + 0.6, PANEL);
  }
  // louvres on its side, the stairs behind it with a round one beside them, and tanks and fans
  const T = S.face(F.at(A, BACK), F.at(A, deep), F.at(A + 5, -4));
  for (const [y0, y1, u0] of [[EDGE + 0.4, 24.6, 5], [25.4, 28.2, 4]]) T.box(u0 - 0.1, u0 + 4.1, 0, 0.2, y0 - 0.1, y1 + 0.1, PANEL), T.box(u0, u0 + 4, 0.1, 0.26, y0, y1, 0xd5d3cb, { pat: [LOUVRE, 4, 0.3], from: y0 });
  F.box(A + 1.5, A + 8, BACK - 5, BACK, EDGE - 1, 26.4, PANEL, { roof: ROOF });
  const o = F.at(A - 0.6, BACK - 2.6);
  S.prism(circle(...o, 0.35, 8), EDGE - 1, 26.2, PANEL);
  for (const y of [EDGE + 1.2, EDGE + 3.2]) S.prism(circle(...o, 1.75, 14), y, y + 0.16, PANEL), S.prism(circle(...o, 1.75, 14), y + 0.35, y + 1.05, PANEL, { holes: [circle(...o, 1.68, 14)] });
  for (const [u, v, a, b, h] of [[28, -6, 5, 2.6, 1.7], [35, -6.5, 3, 3, 2.1]]) F.box(u, u + a, v - b, v, HIGH - 0.1, HIGH + h, 0xc9c6bd);
  for (const [u, v, a, b, h] of [[46, -9, 4, 3, 1.9], [52, -6, 2.5, 2.5, 1.5], [4, -9, 3.4, 2.4, 1.6]]) F.box(u, u + a, v - b, v, EDGE - 0.1, EDGE + h, 0xc9c6bd);

  // the mast: four legs with bars across them, two floors, and dishes for the links
  const M = F.quad(A + 2.4, A + 6, BACK - 4.3, BACK - 0.7), STEEL = 0x9da1a3, FEET = 26.3;
  for (const [x, z] of M) S.prism(circle(x, z, 0.1, 6), FEET, 34.6, STEEL);
  for (const G of S.faces(M)) for (const y of [FEET + 0.2, 30.2]) G.beam(0, y, G.L, y + 3.5, 0.1, -0.05, 0.05, STEEL), G.beam(G.L, y, 0, y + 3.5, 0.1, -0.05, 0.05, STEEL), G.box(0, G.L, -0.06, 0.06, y + 3.55, y + 3.68, STEEL);
  S.prism(M, 30, 30.1, 0x8a8e90), S.prism(M, 33.8, 33.9, 0x8a8e90);
  dish(S, F.at(A + 1.4, BACK - 3.4), 32.2, 285, 0, 1.25, true), dish(S, F.at(A + 7, BACK - 2), 33.4, 120, 0, 0.95, true), dish(S, F.at(A + 3.6, BACK - 0.2), 35, 190, 5, 0.75, true);
  for (const u of [A + 3, A + 5.6]) S.prism(circle(...F.at(u, BACK - 2), 0.05, 5), 33.8, 38.5, STEEL);
  // those that look at the satellites
  for (const [u, v, y, r] of [[A + 14, -3, HIGH, 1.5], [A + 7, -6, HIGH, 1.1], [A + 21, -7, HIGH, 1]]) S.prism(circle(...F.at(u, v), 0.12, 6), y - 0.1, y + r * 0.9, STEEL), dish(S, F.at(u, v), y + r * 1.05, 165, 42, r);
  S.block(F.quad(4.8, 12.6, 0, 3.4));
  for (const u of [6, 11.4]) S.prism(circle(...F.at(u, 2.6), 0.14, 6), -1, 2.6, STEEL), dish(S, F.at(u, 2.6), 3.1, 165, 40, 1.35);
}

export const MOSCHATO = [
  ['Σταθμός Μοσχάτου', [-4794, 2250], ['w217199180'], station, 900],
  ['Μεταμόρφωση του Σωτήρος Μοσχάτου', [-4855, 2597], ['w82139872'], sotiros, 1500],
  ['ΣΚΑΪ', [-5545, 3380], ['w377391534'], skai, 1500],
];
