// The airport of Athens: the terminal with the road to the departures before its upper floor, the railway station over the motorway, the hotel opposite and the tower.
// For tools/more.mjs, with the outlines that the map has. The tower's height (58 m) and the three floors of the terminal are OpenStreetMap's; the other heights are
// guessed against doors and storeys on photographs of 2013 to 2025 (Panoramax and Wikimedia Commons), and the colours are theirs.
import { CONCRETE, GLASS, LOUVRE, PUNCHED, WHITE, circle, grow, range } from './site.mjs';

const PANEL = 0xe3e5e4, STEEL = 0xd4d7d8, PANE = 0x2f5568, ROOF = 0xb7bab9, BLUE = 0x1c4f8c;
/** The long front towards the city, and how deep the hall behind it is. */
const A = [18730.7, 4203.4], B = [18470.1, 4547.1], DEEP = 87.4, L = Math.hypot(B[0] - A[0], B[1] - A[1]), N = [(B[1] - A[1]) / L, -(B[0] - A[0]) / L];
const back = (p, d) => [p[0] + N[0] * d, p[1] + N[1] * d];
const HALL = [A, back(A, DEEP), [18558.9, 4580], [18555, 4577.1], back(B, DEEP - 4.9), B];
/** The gates on both sides of it, under lower roofs. */
const WINGS = [[[18769, 4232], [18905.5, 4050.8], [18937.5, 4075.3], [18872.5, 4161.4], [18869.8, 4159.4], [18840.9, 4197.7], [18843.4, 4199.5], back(A, DEEP)], [back(B, DEEP - 4.9), [18527.2, 4613.9], [18530.5, 4616.4], [18462.8, 4703.9], [18431.5, 4680.6], [18525.3, 4556.1]]];
/** The four entrances, metres along the front, and what is beside them, as on photographs of 2018 to 2025: a porch of beige stone on square pillars before each, three grey blocks with a blue window between them. */
const DOORS = [265.7, 199.5, 133.6, 67.6], BLOCKS = [[232, 249], [165, 182], [99, 116]], UP = 5.2, EAVES = 15.8, LOW = UP + 6.4, WING = 13, SHED = 17; // metres: UP is the pavement before the departures; the hall proper stands SHED behind the front
const STONE = 0xd8d2c4, TILE = 0xb9b6ac, GREY = 0xbcc4c8, SEAM = 0x8f989d, FRAME = 0x1f5fa8, SKY = 0x4a7396, SHOP = 0x191a1c, SLATE = 0x6e767c, YELLOW = 0xf2c11c;

function terminal(S) {
  S.flood = 0.6;
  for (const w of WINGS) {
    S.prism(w, -4, 0.5, CONCRETE), S.prism(grow(w, -0.3), 0.4, WING - 1.2, PANE, { pat: [GLASS, 1.8, 4.1], from: 0.5, lit: 0.85 }), S.prism(grow(w, 0.3), WING - 1.3, WING, PANEL, { roof: ROOF });
    for (const F of S.faces(w)) if (F.L > 60) F.slabs(0, F.L, [4.4, 8.4], 0.9, -0.2, 0.12, PANEL), F.fins(1, F.L - 1, Math.round(F.L / 9), 0.9, -0.3, 0.4, 0.3, WING - 1.3, PANEL);
  }
  const F = S.face(A, B, back([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], 20)), along = (u) => [A[0] + ((B[0] - A[0]) * u) / L, A[1] + ((B[1] - A[1]) * u) / L], front = [A, back(A, SHED + 1), back(along(404), SHED + 1), back(along(416), 15.5), B], END = 300; // u: from here on the newer hall
  S.prism(HALL, -4, 0.5, CONCRETE);
  // below, where one comes out with one's bags: glass from pillar to pillar; above, light stone with a long strip of blue windows under the roof
  S.prism(front, 0.4, UP - 0.8, PANE, { pat: [GLASS, 2, 4.6], from: 0.5, lit: 1 }), S.prism(front, UP - 0.9, LOW, 0xcdd1d1, { roof: ROOF }), S.prism(grow(front, 0.2), LOW - 0.1, LOW + 0.45, PANEL, { roof: ROOF });
  F.slabs(0, END, [UP + 4.95], 0.07, -0.1, 0.04, SEAM), F.fins(2, END - 2, 75, 0.05, -0.1, 0.03, UP + 3.4, LOW, SEAM);
  const hall = [back(A, SHED), HALL[1], HALL[2], back(along(404), SHED)];
  S.prism(hall, 0.4, EAVES, PANEL, { roof: ROOF }), S.prism(grow(hall, 0.35), EAVES - 0.5, EAVES + 0.5, 0xc9cccb, { roof: ROOF });
  for (let u = 8; u < L - 12; u += 16.5) F.box(u, u + 9, -SHED, -SHED + 0.12, LOW + 0.8, EAVES - 1, PANE, { pat: [GLASS, 1.5, 2.7], from: LOW + 0.8, lit: 0.7 }), F.fins(u + 10, u + 15.5, 5, 0.25, -SHED, -SHED + 0.5, LOW, EAVES - 0.5, 0xb9bdbe);
  for (const [k, u] of range(30, L - 30, 9).entries()) F.box(u - 9, u + 9, -DEEP + 14, -SHED - 8, EAVES + 0.3, EAVES + 1.7, k % 2 ? 0xa9adae : 0xc4c8c8, { roof: k % 2 ? 0x9a9ea0 : 0xb9c6cc, pat: [LOUVRE, 2, 1] });
  // the pavement before the departures: a floor over that of the arrivals, as far as the kerb
  for (let u = -45; u < 395; u += 44) F.box(u, u + 44, u < -1 ? 2 : 0, 18.75, UP - 0.75, UP, 0xb4b1a8, { roof: TILE });
  for (const v of [4.5, 9, 13.5]) F.box(-20, 395, v - 0.04, v + 0.04, UP - 0.05, UP + 0.012, 0x8d8a82, { roof: 0x8d8a82 });
  for (let u = -9; u < 395; u += 11) {
    F.box(u - 0.45, u + 0.45, 14.9, 15.8, -1, UP - 0.7, CONCRETE);
    for (const d of [-0.45, 0.45]) S.solid.push([back(along(u + d), -14.9), back(along(u + d), -15.8)].flat().map((v) => Math.round(v * 10) / 10)); // nobody drives through a pillar
  }
  // what is between the porches: blue windows, a canopy of glass in blue frames over the pavement, and cafés behind black fronts
  const gaps = [[2, 47], [88, 99], [116, 113 + 1.2], [154, 165], [182, 179.3], [220, 232], [249, 246.5], [286, END]].filter(([a, b]) => b - a > 3);
  for (const [a, b] of gaps) {
    F.box(a, b, -0.1, 0.12, UP + 3.5, UP + 4.8, SKY, { pat: [GLASS, 1.8, 1.3], from: UP + 3.5, lit: 0.9 }), F.fins(a, b, Math.max(2, Math.round((b - a) / 3.6)), 0.12, 0, 0.18, UP + 3.4, UP + 4.9, FRAME);
    F.slope(a, b, 0.2, 4.4, UP + 3, UP + 3.55, UP + 3.15, SKY, { roof: 0x7e9cb0 }), F.box(a, b, 4.25, 4.45, UP + 2.95, UP + 3.2, PANEL), F.fins(a + 0.2, b - 0.2, Math.max(2, Math.round((b - a) / 3.6)), 0.14, 0.2, 4.4, UP + 3.2, UP + 3.34, FRAME);
    for (const u of range(a + 1, b - 1, Math.max(2, Math.round((b - a) / 9)))) F.box(u - 0.15, u + 0.15, 4, 4.3, UP, UP + 3, STEEL);
    F.box(a + 0.6, b - 0.6, 0, 2.6, UP, UP + 2.9, SHOP), F.box(a + 1, b - 1, 2.55, 2.66, UP + 0.95, UP + 2.15, 0xe2b877, { pat: [GLASS, 2.4, 1.2], from: UP + 0.95, lit: 1 });
    F.sign('ΚΑΦΕΣ · COFFEE', (a + b) / 2, 2.68, UP + 2.5, 0.32, 0xf1ead6, { glow: 1 });
  }
  for (const [a, b] of BLOCKS) {
    const top = UP + 12.5, m = (a + b) / 2;
    F.box(a, b, -SHED, 1.2, 0.3, top, GREY, { roof: ROOF }), F.box(a - 0.1, b + 0.1, -SHED, 1.3, top - 0.05, top + 0.18, 0xd5dadb, { roof: ROOF });
    F.slabs(a, b, [3.4, 5.5, 7.6, 9.7].map((y) => UP + y), 0.06, 1, 1.23, SEAM), F.fins(a + 2.1, b - 2.1, 7, 0.06, 1, 1.23, UP + 3.1, top, SEAM);
    F.box(m - 3.1, m + 3.1, 1, 1.28, UP + 2.9, UP + 7.9, 0x3b6f9e, { pat: [GLASS, 1.55, 1], from: UP + 2.9, lit: 0.6 }), F.fins(m - 3.1, m + 3.1, 5, 0.1, 1.2, 1.36, UP + 2.8, UP + 8, FRAME), F.slabs(m - 3.15, m + 3.15, [2.85, 3.9, 4.9, 5.9, 6.9, 7.95].map((y) => UP + y), 0.1, 1.2, 1.36, FRAME);
    F.box(a + 0.5, b - 0.5, 1.2, 3.6, UP, UP + 2.8, SHOP), F.box(a + 1, b - 1, 3.55, 3.66, UP + 0.95, UP + 2.05, 0xe2b877, { pat: [GLASS, 2.4, 1.1], from: UP + 0.95, lit: 1 }), F.sign('ΑΡΤΟΣ · BAKERY', m, 3.68, UP + 2.4, 0.34, 0xf1ead6, { glow: 1 });
  }
  for (const [k, u] of DOORS.entries()) {
    // the porch: a deep flat roof, white slats under it, square pillars in two rows, and its middle that comes forward
    const y = UP + 4.1;
    F.box(u - 19, u + 19, 4.4, 12, y, y + 1.75, STONE, { roof: ROOF }), F.box(u - 6.4, u + 6.4, 11.9, 15.2, y, y + 1.75, STONE, { roof: ROOF }), F.box(u - 9, u + 9, 0, 4.5, y + 0.2, y + 1.5, STONE, { roof: ROOF });
    F.slabs(u - 19, u + 19, [y + 0.88], 0.05, 11, 12.03, 0xb3ad9f), F.fins(u - 15.2, u + 15.2, 9, 0.05, 11, 12.03, y, y + 1.75, 0xb3ad9f);
    F.box(u - 18, u + 18, 5, 11.5, y - 0.08, y + 0.02, WHITE, { pat: [LOUVRE, 0.3, 1] });
    for (const q of [-18.3, -12.4, -5.7, 5.7, 12.4, 18.3]) for (const v of [5.1, 11.3]) F.box(u + q - 0.6, u + q + 0.6, v - 0.6, v + 0.6, UP, y + 0.05, STONE), F.slabs(u + q - 0.6, u + q + 0.6, [UP + 1.3, UP + 2.7], 0.04, v + 0.5, v + 0.62, 0xb3ad9f);
    for (const q of [-5.7, 5.7]) F.box(u + q - 0.6, u + q + 0.6, 14, 15.2, UP, y + 0.05, STONE);
    // the doors, in a blue frame with a yellow strip over them
    F.box(u - 16, u + 16, -0.05, 0.1, UP, UP + 4.2, SKY, { pat: [GLASS, 2, 2.1], from: UP, lit: 1 }), F.fins(u - 16, u + 16, 17, 0.14, 0, 0.2, UP, UP + 4.2, FRAME), F.slabs(u - 16, u + 16, [UP + 2.1, UP + 4.15], 0.14, 0, 0.2, FRAME);
    F.box(u - 6, u + 6, 0, 1.9, UP, UP + 3.5, FRAME), F.box(u - 5.4, u + 5.4, 1.85, 1.96, UP + 0.08, UP + 2.3, 0x8fb4c8, { pat: [GLASS, 1.35, 2.3], from: UP, lit: 1 }), F.box(u - 6, u + 6, 1.85, 2, UP + 3.05, UP + 3.5, YELLOW);
    F.sign('Καλώς ήλθατε · Welcome', u - 2.9, 2.02, UP + 3.27, 0.27, 0x17365f, { glow: 1 }), F.sign('Have a pleasant trip', u + 3.2, 2.02, UP + 3.27, 0.27, 0x17365f, { glow: 1 }), F.sign(`${k + 1}  Αναχωρήσεις · Departures`, u, 2.02, UP + 2.68, 0.4, WHITE, { glow: 1 });
    // and under it the way out of the arrivals
    F.box(u - 6, u + 6, 0, 2.2, 0.1, 3.5, FRAME), F.box(u - 5.4, u + 5.4, 2.15, 2.26, 0.2, 2.4, 0x8fb4c8, { pat: [GLASS, 1.35, 2.3], from: 0.1, lit: 1 }), F.sign(`${k + 1}  Αφίξεις · Arrivals`, u, 2.3, 2.95, 0.5, WHITE, { glow: 1 });
  }
  // flags before the porch of the second entrance: Greece's, Europe's and the yellow one of the airport
  for (const [u, cols] of [[187, [0x2a62b4]], [190.5, [0x1f3f94]], [209, [0xe9a91c]], [253.5, [0x2a62b4]], [275.5, [0xe9a91c]]]) F.box(u - 0.05, u + 0.05, 13.4, 13.5, UP, UP + 5.6, STEEL), F.box(u + 0.05, u + 0.75, 13.43, 13.47, UP + 3.2, UP + 5.4, cols[0]), cols[0] === 0x2a62b4 && F.slabs(u + 0.06, u + 0.74, [3.6, 4.1, 4.6, 5.1].map((y) => UP + y), 0.2, 13.4, 13.5, WHITE);
  // the newer hall at the southern end: a dark wall of upright blades, a wall of glass at its foot, and a picture as large as a house where it begins
  const high = UP + 11;
  S.block([back(along(END), -1.5), back(along(405), -1.5)], false);
  F.box(END, 405, -SHED, 1.5, 0.3, high, SLATE, { roof: ROOF }), F.fins(END + 12, 404, 42, 0.35, 1.4, 2.1, UP + 4.4, high, 0x8b949a), F.box(END, 405.2, -SHED, 1.8, high - 0.1, high + 0.3, 0x9aa2a6, { roof: ROOF });
  F.box(END + 0.5, 404, 1.45, 1.62, UP, UP + 4, PANE, { pat: [GLASS, 2, 4], from: UP, lit: 1 }), F.box(END + 0.4, END + 10.6, 1.4, 1.7, UP + 4.4, high - 0.5, 0x2e8fc4), F.sign('ΑΘΗΝΑ', END + 5.5, 1.72, UP + 8.4, 1.7, WHITE, { glow: 1 }), F.sign('ATHENS', END + 5.5, 1.72, UP + 6.6, 0.9, WHITE, { glow: 1 });
}
/** Where planes stand that no bridge reaches. */
function satellite(S, [b]) {
  const R = b.rings[0];
  S.prism(grow(R, -0.3), -2, 11, PANE, { pat: [GLASS, 1.8, 4.2], from: 0.4, lit: 0.6 }), S.prism(grow(R, 0.3), 10.9, 12.2, PANEL, { roof: ROOF }), S.prism(grow(R, 0.1), 4.6, 5.3, PANEL);
}
/** Trains stop in the middle of the motorway, and one crosses over to the terminal in a tube of glass. The hall is of glass from top to bottom and comes down beside the road in one long slope. */
function station(S, [b]) {
  const R = b.rings[0];
  S.over = b; // one drives under it
  S.prism(R, 6.2, 6.8, CONCRETE), S.prism(grow(R, -0.25), 6.8, 10.6, PANE, { pat: [GLASS, 1.8, 3.6], from: 6.9, lit: 0.9 }), S.prism(grow(R, 0.4), 10.5, 11.1, PANEL, { roof: ROOF });
  // the two ends of the hall, over the platforms, and its middle that stands higher
  const ends = [[[18511.8, 4213.9], [18496.1, 4202.3], [18459.6, 4250.9], [18475.2, 4262.7]], [[18380.7, 4356.1], [18396.2, 4368], [18432.6, 4319.5], [18417.1, 4307.6]]];
  S.prism([[18475.2, 4262.7], [18457.3, 4254], [18431.5, 4258.8], [18417.9, 4275.8], [18423.1, 4299.6], [18439.3, 4310.5], [18459.9, 4307.9], [18473.8, 4289.1]], 11, 15.5, PANE, { pat: [GLASS, 1.8, 2.2], from: 11, lit: 0.9, roof: ROOF });
  for (const q of ends) { const [p, , , o] = q, F = S.face(p, o, [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2]); for (const v of [0.1, -19.4]) F.beam(0, 11, F.L, 15, 0.35, v, v + 0.25, WHITE); F.slope(0, F.L, -19.2, 0, 11, 11.3, 15.2, PANE, { pat: [GLASS, 1.8, 2.2], from: 11, lit: 0.8, roof: 0x7fa0ab }); }
}
/** Nine floors round a corner: white, with small square windows, a dark floor of glass at the foot and a roof before the door. */
function hotel(S, [b]) {
  const R = b.rings[0], H = 32;
  S.flood = 0.5;
  S.prism(R, -2, 4.4, 0x3d4347, { pat: [GLASS, 2.2, 4.2], from: 0.2, lit: 1 }), S.prism(R, 4.3, H, 0xe9e8e4, { pat: [PUNCHED, 3.4, 3.1], from: 4.6, lit: 0.45 }), S.prism(grow(R, 0.25), 4.2, 5, 0x6a5b86), S.prism(grow(R, 0.3), H, H + 0.8, WHITE, { roof: ROOF });
  for (const F of S.around(R)) if (F.L > 40) F.box(4, 22, -0.4, 0.2, H, H + 3.4, 0xe9e8e4), F.sign('SOFITEL', 13, 0.25, H + 1.5, 2, 0x2b2e33, { glow: 1 });
  const D = S.face([18551, 4318], [18539.7, 4333], [18520, 4300]); D.box(0, D.L, 0, 9, 4.1, 4.9, WHITE), D.fins(1, D.L - 1, 3, 0.4, 8, 8.4, 0, 4.1, WHITE);
  for (const t of [1, D.L / 2, D.L - 1]) { const [x, z] = [18551 - (11.3 * t) / D.L + (15 * 8.2) / D.L, 4318 + (15 * t) / D.L + (11.3 * 8.2) / D.L]; S.block([[x - 0.3, z - 0.3], [x + 0.3, z - 0.3], [x + 0.3, z + 0.3], [x - 0.3, z + 0.3]]); }
}
/** A white shaft that widens to a dark cabin on two floors, and beside it five floors of offices with windows in bands. */
function tower(S, [b]) {
  const R = b.rings[0], c = [0, 1].map((k) => R.reduce((s, p) => s + p[k], 0) / R.length), ring = (r, n = 8) => circle(...c, r, n), at = (r, y, n = 8) => ring(r, n).map(([x, z]) => [x, y, z]);
  S.flood = 0.5;
  S.prism(ring(4.1, 16), -2, 37, WHITE), S.skin([at(4.1, 36.9), at(5.2, 40)], WHITE), S.prism(ring(5.5), 39.8, 40.6, WHITE);
  S.skin([at(5.4, 40.6), at(8.4, 47.6)], PANE, { pat: [GLASS, 1.6] }), S.prism(ring(8.7), 47.5, 48.5, 0x23292e, { roof: ROOF });
  S.skin([at(6, 48.5), at(6.8, 52.4)], PANE, { pat: [GLASS, 1.6] }), S.prism(ring(7), 52.3, 53.1, 0x23292e, { roof: ROOF }), S.prism(ring(0.16, 6), 53, 58, STEEL), S.prism(circle(c[0] + 2, c[1] + 1, 1.1, 8), 53, 54.6, WHITE);
}
function offices(S, [b]) {
  const R = b.rings[0], H = 20;
  S.prism(R, -2, H, 0xeceeed, { roof: ROOF }), S.prism(grow(R, 0.15), H - 0.1, H + 0.7, WHITE, { roof: ROOF });
  for (const F of S.around(R)) for (let n = 0; n < 5; n++) F.box(2.5, F.L - 2.5, -0.1, 0.06, n * 3.9 + 1.6, n * 3.9 + 3, PANE, { pat: [GLASS, 1.4, 1.4], from: n * 3.9 + 1.6, lit: 0.6 }), n && F.box(0, F.L, -0.1, 0.05, n * 3.9 + 0.3, n * 3.9 + 0.38, 0xbfc4c4);
  const [x, z] = [18434, 4609]; S.prism(circle(x, z, 1.5, 10), H + 0.7, H + 3, WHITE), S.prism([[x - 9, z + 7], [x - 4, z + 10.7], [x - 7, z + 14.7], [x - 12, z + 11]], H + 0.6, H + 3.2, 0xc9cccb);
}
/** As in MORE of tools/more.mjs. */
export const VENIZELOS = [
  ['Αεροδρόμιο Ελευθέριος Βενιζέλος', [18658, 4347], ['w327797564'], terminal, 6000],
  ['Δορυφορικός Αεροσταθμός', [18316, 4949], ['w327742459'], satellite, 4000],
  ['Σταθμός Αεροδρομίου', [18496, 4323], ['w32491055'], station, 3000],
  ['Sofitel Athens Airport', [18546, 4302], ['w174886450'], hotel, 4000],
  ['Πύργος Ελέγχου Αεροδρομίου', [18394, 4651], ['w328508812'], tower, 6000],
  ['Κτίριο Πύργου Ελέγχου', [18429, 4627], ['w328508813'], offices, 4000],
];
