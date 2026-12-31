// Μοσχάτο: shapes for tools/more.mjs. The outlines are the map's.
// The station of line 1 was a yellow warehouse of two floors with shutters. Its platforms, canopies and colours are from photographs taken on them; heights were judged against people and trains.
// Of the hall at the west end, which bridges the tracks, they show little more than the deck, its concrete and its blue columns: how it is divided is a guess.
import { GLASS, circle, range } from './site.mjs';

const RED = 0x86202a, WOOD = 0x93704c, SKY = 0x4d96c6, BLUE = 0x2c5a9e, CEMENT = 0xb9b5a9, PALE = 0xcac6ba, SHEET = 0x8d9296, ALU = 0xc3c7ca, TILE = 0x65686c, EDGE = 0xd8b766, LINE = 0xd9a637, BENCH = 0xd08a24, HEDGE = 0x4a6138, DARK = 0x24282c, IVORY = 0xf3f0e6;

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

  // the hall: a block on each side, and over the tracks a deck between concrete parapets with a roof of its own
  F.box(-17.5, 0.5, -8, -0.1, -1, 5.4, CEMENT), F.box(-23.8, -17.3, -22.7, -14.6, -1, 5.4, CEMENT), F.box(-17.3, 4.9, -25.8, -14.6, -1, 5.4, CEMENT);
  F.box(-20, -2, -25.8, -0.1, 5.4, 5.9, PALE);
  for (const u of [-20.3, -2]) F.box(u, u + 0.3, -25.9, 0, 4.9, 7, PALE), F.box(u + 0.1, u + 0.2, -25.9, 0, 7.25, 7.33, BLUE);
  for (const v of [-25.9, -0.3]) F.box(-20.3, -1.7, v, v + 0.3, 4.9, 7, PALE);
  F.box(-16.5, -5.5, -23, -3, 5.9, 8.9, CEMENT, { pat: [GLASS, 2.4, 3], lit: 0.7 });
  F.box(-21, -1, -26.2, 0.3, 8.9, 9.9, PALE, { roof: SHEET }), F.box(-14, -9, -21, -16, 9.9, 12.4, CEMENT);
  for (const u of [-19, -3.2]) for (const v of [-24.6, -14.4, -8.2, -1.4]) S.prism(circle(...F.at(u, v), 0.2, 10), v < -14 || v > -8.1 ? 5.9 : 0.1, v < -14 || v > -8.1 ? 8.9 : 4.9, BLUE);
  for (const v of [-24.6, -1.4]) for (const u of [-14, -8]) S.prism(circle(...F.at(u, v), 0.2, 10), 5.9, 8.9, BLUE);
  // stairs down to the platforms
  for (const v of [-6.4, -19]) F.beam(8, HIGH - 0.35, -2, 5.5, 0.4, v, v + 2.6, CEMENT), F.beam(8, HIGH + 0.9, -2, 6.75, 0.08, v, v + 0.08, BLUE), F.beam(8, HIGH + 0.9, -2, 6.75, 0.08, v + 2.52, v + 2.6, BLUE);
  // the ways in, with the name over them
  const square = S.face(F.at(-17.3, -25.8), F.at(4.9, -25.8), F.at(-6, -15)), street = S.face(F.at(-17.5, -0.1), F.at(0.5, -0.1), F.at(-8, -5));
  for (const E of [square, street]) {
    const m = E.L / 2;
    E.box(m - 3, m + 3, -0.1, 0.03, 0, 3, DARK), E.box(m - 3.6, m + 3.6, 0, 1.3, 3.1, 3.3, BLUE, { roof: SHEET });
    E.sign('ΜΟΣΧΑΤΟ', m, 0.32, 5.65, 0.75, BLUE, { glow: 0.5 });
  }
}

export const MOSCHATO = [['Σταθμός Μοσχάτου', [-4794, 2250], ['w217199180'], station, 900]];
