// Μοσχάτο: shapes for tools/more.mjs. The outlines are the map's.
// The station of line 1 was a yellow warehouse of two floors with shutters. Its platforms, canopies and colours are from photographs taken on them; heights were judged against people and trains.
// The side of the hall towards the square is from photographs that the papers took there: the steps, the terrace under glass, the low building with the ochre band, the red frame. Its side towards Θεσσαλονίκης is a guess.
import { GLASS, LOUVRE, circle, grow, range } from './site.mjs';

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

export const MOSCHATO = [['Σταθμός Μοσχάτου', [-4794, 2250], ['w217199180'], station, 900]];
