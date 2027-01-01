// The airport of Athens: the terminal with the road to the departures before its upper floor, the railway station over the motorway, the hotel opposite and the tower.
// For tools/more.mjs, with the outlines that the map has. The tower's height (58 m) and the three floors of the terminal are OpenStreetMap's; the other heights, the glass and the colours are from
// memory and not measured on a photograph.
import { CONCRETE, GLASS, LOUVRE, OFFICE, SLABS, WHITE, circle, grow, range } from './site.mjs';

const PANEL = 0xe3e5e4, STEEL = 0xd4d7d8, PANE = 0x2f5568, ROOF = 0xb7bab9, BLUE = 0x1c4f8c, YELLOW = 0xf2b705;
/** The long front towards the city, and how deep the hall behind it is. */
const A = [18730.7, 4203.4], B = [18470.1, 4547.1], DEEP = 87.4, L = Math.hypot(B[0] - A[0], B[1] - A[1]), N = [(B[1] - A[1]) / L, -(B[0] - A[0]) / L];
const back = (p, d) => [p[0] + N[0] * d, p[1] + N[1] * d];
const HALL = [A, back(A, DEEP), [18558.9, 4580], [18555, 4577.1], back(B, DEEP - 4.9), B];
/** The gates on both sides of it, under lower roofs. */
const WINGS = [[[18769, 4232], [18905.5, 4050.8], [18937.5, 4075.3], [18872.5, 4161.4], [18869.8, 4159.4], [18840.9, 4197.7], [18843.4, 4199.5], back(A, DEEP)], [back(B, DEEP - 4.9), [18527.2, 4613.9], [18530.5, 4616.4], [18462.8, 4703.9], [18431.5, 4680.6], [18525.3, 4556.1]]];
/** Where one walks in from the road above, and the same again below: metres along the front. */
const DOORS = [54, 126, 198, 270], UP = 6.4, EAVES = 19.5, WING = 13;

function terminal(S) {
  S.flood = 0.6;
  for (const w of WINGS) {
    S.prism(w, -4, 0.5, CONCRETE), S.prism(grow(w, -0.3), 0.4, WING - 1.2, PANE, { pat: [GLASS, 1.8, 4.1], from: 0.5, lit: 0.85 }), S.prism(grow(w, 0.3), WING - 1.3, WING, PANEL, { roof: ROOF });
    for (const F of S.faces(w)) if (F.L > 60) F.slabs(0, F.L, [4.4, 8.4], 0.5, -0.2, 0.12, PANEL), F.fins(1, F.L - 1, Math.round(F.L / 9), 0.5, -0.3, 0.4, 0.3, WING - 1.3, STEEL);
  }
  S.prism(HALL, -4, 0.5, CONCRETE), S.prism(grow(HALL, -0.4), 0.4, EAVES - 1, PANE, { pat: [GLASS, 2, 4.6], from: 0.5, lit: 0.9 });
  S.prism(grow(HALL, 1.6), EAVES - 1.1, EAVES, PANEL, { roof: ROOF });
  // the roof rises in long low waves, lit from between them
  const F = S.face(A, B, back([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], 20));
  for (const u of range(36, L - 36, 6)) F.box(u - 26, u + 26, -DEEP + 4, -3, EAVES, EAVES + 3.2, PANEL, { shape: 1, rh: 2.2, dir: (F.along() + 90) % 360, roof: WHITE, pat: [LOUVRE, 2, 1] });
  // the front: a white band between the floors, posts, and the doors under boxes of glass
  F.box(0, L, -0.3, 0.5, UP - 0.9, UP + 0.1, PANEL), F.box(0, L, -0.3, 0.3, UP + 5.2, UP + 5.8, PANEL);
  F.fins(2, L - 2, 48, 0.45, -0.3, 0.6, 0.3, EAVES - 1.1, STEEL);
  for (const [k, u] of DOORS.entries()) {
    F.box(u - 9, u + 9, 0, 9, UP, UP + 4.6, PANE, { pat: [GLASS, 1.5, 4.5], from: UP, lit: 1 }), F.box(u - 9.6, u + 9.6, 0, 9.8, UP + 4.6, UP + 5.1, WHITE);
    F.sign(`ΕΙΣΟΔΟΣ ${k + 1} · ENTRANCE ${k + 1}`, u, 9.85, UP + 4.85, 0.42, YELLOW, { glow: 1 });
    F.box(u - 6, u + 6, -0.2, 0.35, 0.3, 4, PANE, { pat: [GLASS, 1.5, 3.8], from: 0.3, lit: 1 }), F.box(u - 6.5, u + 6.5, 0.2, 2.6, 4, 4.3, WHITE), F.sign(`ΕΞΟΔΟΣ ${k + 1} · EXIT ${k + 1}`, u, 2.65, 4.15, 0.34, YELLOW, { glow: 1 });
  }
  // a thin roof over the pavement above, hung from masts
  F.box(6, L - 6, 0.5, 15, EAVES - 4.4, EAVES - 4, WHITE, { roof: ROOF }), F.box(6, L - 6, 14.8, 15.2, EAVES - 4.7, EAVES - 3.8, STEEL);
  for (const u of range(18, L - 18, 17)) F.box(u - 0.22, u + 0.22, 11.2, 11.64, UP, EAVES + 1.5, WHITE), F.beam(u, EAVES - 4, u + 7, EAVES - 4, 0.12, 11.3, 11.5, STEEL);
  F.box(L / 2 - 62, L / 2 + 62, 1.6, 2, EAVES - 0.2, EAVES + 2.9, BLUE), F.sign('ΔΙΕΘΝΗΣ ΑΕΡΟΛΙΜΕΝΑΣ ΑΘΗΝΩΝ', L / 2, 2.05, EAVES + 2.05, 1.25, WHITE, { glow: 1 }), F.sign('ATHENS INTERNATIONAL AIRPORT · ELEFTHERIOS VENIZELOS', L / 2, 2.05, EAVES + 0.7, 0.9, WHITE, { glow: 1 });
  for (const u of [90, L - 90]) F.sign('ΑΝΑΧΩΡΗΣΕΙΣ · DEPARTURES', u, 15.25, EAVES - 4.25, 0.6, BLUE, { glow: 1 }), F.sign('ΑΦΙΞΕΙΣ · ARRIVALS', u, 0.55, UP - 0.4, 0.6, BLUE, { glow: 1 });
}
/** Where planes stand that no bridge reaches. */
function satellite(S, [b]) {
  const R = b.rings[0];
  S.prism(grow(R, -0.3), -2, 11, PANE, { pat: [GLASS, 1.8, 4.2], from: 0.4, lit: 0.6 }), S.prism(grow(R, 0.3), 10.9, 12.2, PANEL, { roof: ROOF }), S.prism(grow(R, 0.1), 4.6, 5.3, PANEL);
}
/** Trains stop in the middle of the motorway, and one crosses over to the terminal in a tube of glass. */
function station(S, [b]) {
  const R = b.rings[0];
  S.over = b; // one drives under it
  S.prism(R, 6.2, 6.8, CONCRETE), S.prism(grow(R, -0.25), 6.8, 10.6, PANE, { pat: [GLASS, 1.8, 3.6], from: 6.9, lit: 0.9 }), S.prism(grow(R, 0.4), 10.5, 11.1, PANEL, { roof: ROOF });
}
/** Nine floors round a corner. */
function hotel(S, [b]) {
  const R = b.rings[0], H = 32;
  S.flood = 0.4;
  S.prism(R, -2, 4.4, 0x4a4f52, { pat: [GLASS, 2.2, 4.2], from: 0.2, lit: 1 }), S.prism(R, 4.3, H, 0xe2dccd, { pat: [OFFICE, 3.4, 3.4], from: 4.6, lit: 0.5 }), S.prism(grow(R, 0.5), H, H + 0.7, WHITE, { roof: ROOF });
  for (const F of S.around(R)) if (F.L > 40) F.sign('SOFITEL', F.L / 2, 0.1, H - 1.6, 1.8, 0xf4f0e6, { glow: 1 });
}
function tower(S, [b]) {
  const R = b.rings[0], c = [0, 1].map((k) => R.reduce((s, p) => s + p[k], 0) / R.length), ring = (r, n = 16) => circle(...c, r, n);
  S.prism(ring(4.6), -2, 44, CONCRETE, { pat: [SLABS, 4, 4] }), S.prism(ring(6.4), 43, 47.5, PANEL, { pat: [LOUVRE, 1.2, 1.2] }), S.prism(ring(8.2), 47.4, 48.2, WHITE);
  S.prism(ring(7.4), 48.2, 52.4, PANE, { pat: [GLASS, 1.6, 4.2], from: 48.2, lit: 0.5 }), S.prism(ring(8), 52.3, 53.2, WHITE, { roof: ROOF }), S.prism(ring(0.2, 6), 53, 58, STEEL);
}
/** As in MORE of tools/more.mjs. */
export const VENIZELOS = [
  ['Αεροδρόμιο Ελευθέριος Βενιζέλος', [18658, 4347], ['w327797564'], terminal, 6000],
  ['Δορυφορικός Αεροσταθμός', [18316, 4949], ['w327742459'], satellite, 4000],
  ['Σταθμός Αεροδρομίου', [18496, 4323], ['w32491055'], station, 3000],
  ['Sofitel Athens Airport', [18546, 4302], ['w174886450'], hotel, 4000],
  ['Πύργος Ελέγχου Αεροδρομίου', [18394, 4651], ['w328508812'], tower, 6000],
];
