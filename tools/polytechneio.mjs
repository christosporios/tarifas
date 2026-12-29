// Πολυτεχνειούπολη Ζωγράφου, the campus of the National Technical University: shapes for tools/more.mjs. Colours, storeys and rhythm are from photographs of 2009 to 2021. Those that nobody has
// published a picture of (the gymnasiums, the chapel, the naval architects, the aerodynamics hall, residences 5 to 10 and 13 to 15) are made in the manner of their neighbours, and their recipes say so.
import { GLASS, LOUVRE, OFFICE, PUNCHED, ROUGH, SLABS, SLOTS, circle, grow, range } from './site.mjs';

const RAW = 0xc4beb1, FAIR = 0xddd8cb, SOOT = 0xa39d92, CREAM = 0xe9dcae, LIGHT = 0xeeebe2, PANE = 0x2c3a44, SKY = 0x7fb0cf, BLUE = 0x2458a0, SUNNY = 0xe3a92c, SALMON = 0xcf8a72, OCHRE = 0xe0b466, IRON = 0x33383c, STAIRS = 0x2b4a86, FLAT = 0xb5afa3;
const NIGHT = 0.06; // no floodlights here: walls only get what the street lamps leave over
const mid = (r) => [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);
const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const longest = (S, R) => S.around(R).reduce((a, b) => (b.L > a.L ? b : a));

/**
 * Storeys that show their glass between lying bands of wall, as nearly all of the campus does. The whole outline is glass, and rings of wall go round it, so that a floor costs two parts and not two for each wall.
 * y: where the lowest floor begins, sill and head: how much wall there is under and over the panes, panel: a second colour under the windows, every: metres between piers, 0 for none (yards that hardly anybody sees), blank: walls without windows, by their number.
 */
function decks(S, R, n, { y = 0, H = 3.6, sill = 1, head = 0.55, top = 0.8, wall = FAIR, panel, pier = wall, every = 10, thick = 0.5, out = 0.18, bay = 1.5, holes, roof = FLAT, blank = [], lit = 0.25, glass = PANE } = {}) {
  const T = y + n * H, inner = (d) => holes?.map((h) => grow(h, -d));
  S.prism(R, y, T, glass, { pat: [GLASS, bay, H - sill - head], from: y + sill, holes, lit });
  for (let f = 0; f <= n; f++) {
    const a = f ? y + f * H - head : y, b = f < n ? y + f * H + (panel ? 0.18 : sill) : T + top;
    S.prism(grow(R, 0.12), a, b, wall, { holes: inner(0.12), roof });
    if (panel && f < n) S.prism(grow(R, 0.06), b, y + f * H + sill, panel, { holes: inner(0.06) });
  }
  if (every) S.around(R).forEach((F, k) => {
    if (blank.includes(k)) return F.box(-0.12, F.L + 0.12, -0.2, out, y, T + 0.02, wall);
    if (F.L < 2.5) return F.box(0, F.L, -0.2, 0.13, y, T, pier);
    F.fins(thick / 2, F.L - thick / 2, Math.max(1, Math.round(F.L / every)), thick, -0.2, out, y, T, pier);
  });
  return T;
}
/** What holds up storeys that begin at `y`: columns at the edge, and further in the wall of the ground floor. */
function stilts(S, R, y, { wall = SOOT, back = 2.2, col = RAW, every = 10, w = 0.55, holes, pat = [GLASS, 1.6, 2.6], lit = 0.2 } = {}) {
  S.prism(grow(R, -back), 0, y, wall, { pat, from: 0.4, holes, lit });
  S.prism(R, y - 0.4, y, col, { holes });
  for (const F of S.around(R)) if (F.L > 5) F.fins(w / 2 + 0.1, F.L - w / 2 - 0.1, Math.max(1, Math.round(F.L / every)), w, -w - 0.1, -0.1, 0, y - 0.3, col);
}
/** Boxes on the roof for lifts and machines, which are painted here: [x0, z0, x1, z1, height, colour]. */
const lids = (S, y, all) => { for (const [x0, z0, x1, z1, h, col] of all) S.prism(box(x0, z0, x1, z1), y - 0.3, y + h, col, { pat: [SLABS, 2.4, h], roof: FLAT }); };
/** A hall with a band of windows under the eaves and nothing below. */
function hall(S, R, h, { wall = FAIR, ribs = wall, band = 1.6, from = h - 2.6, every = 6, roof = FLAT, plinth = 1.2, foot = RAW, pat, slope = 0, dir = 0 } = {}) {
  S.prism(R, 0, h, wall, { roof, pat }), S.prism(grow(R, 0.1), 0, plinth, foot);
  S.prism(grow(R, 0.05), from, from + band, PANE, { pat: [GLASS, 1.6, band], from, lit: 0.15 });
  S.prism(grow(R, 0.14), h - 0.4, h + 0.35, ribs, { roof });
  if (slope) S.prism(grow(R, 0.3), h + 0.3, h + 0.35 + slope, roof, { shape: 1, rh: slope, dir });
  for (const F of S.around(R)) if (F.L > 5) F.fins(0.25, F.L - 0.25, Math.max(1, Math.round(F.L / every)), 0.4, -0.1, 0.24, plinth, h - 0.3, ribs);
}
/** An iron stair for emergencies on a wall: four posts, landings, flights to and fro. */
function escape(S, F, u, h, { col = STAIRS, H = 3.4, w = 5, d = 2.6 } = {}) {
  for (const a of [u - w / 2, u + w / 2]) for (const v of [0.3, d]) F.box(a - 0.1, a + 0.1, v - 0.1, v + 0.1, 0, h + 1.1, col);
  for (let y = 0, k = 0; y < h - 1; y += H, k++) {
    const [a, b] = k % 2 ? [u + w / 2 - 1, u - w / 2 + 1] : [u - w / 2 + 1, u + w / 2 - 1];
    F.beam(a, y + 0.1, b, y + H, 0.3, d - 1.2, d - 0.1, col), F.box(u - w / 2, u + w / 2, 0.2, d, y + H - 0.12, y + H, col);
    F.box(u - w / 2, u + w / 2, d, d + 0.05, y + H + 0.95, y + H + 1.03, col);
  }
}
const steps = (F, u0, u1, v, n, col = FAIR) => F.steps(u0, u1, v, n, col, 0.17, 0.38);
const ring = (own) => own[0].rings[0];

// ---------------------------------------------------------------- the centre
/** Κεντρική Βιβλιοθήκη: a tower of closed concrete with a pier in the corner towards the square, solar panels standing before its south and east walls, and wide low storeys round its foot. */
function library(S, own) {
  S.flood = NIGHT;
  const R = ring(own), W = 0xd9c5b0, G = 0xc9c5bb, c = mid(R);
  S.prism(R, 0, 5, 0xb9b4a9, { roof: FLAT });
  S.prism(grow(R, 0.07), 1, 3.7, PANE, { pat: [GLASS, 1.8, 2.7], from: 1, lit: 0.45 }), S.prism(grow(R, 0.4), 3.75, 5.1, W, { roof: FLAT });
  for (const F of S.around(R)) if (F.L > 6) F.fins(0.4, F.L - 0.4, Math.max(1, Math.round(F.L / 7)), 0.7, -0.1, 0.3, 0, 3.8, W);
  // the storey above, further in: a grid of sun blinds to the south
  const up = [[4155, -337], [4181, -337], [4181, -311], [4173, -311], [4166, -304], [4166, -296], [4136, -296], [4106.5, -324], [4136, -355]];
  S.prism(up, 5, 9.6, G), S.prism(grow(up, 0.06), 6.2, 8.7, PANE, { pat: [GLASS, 1.7, 2.5], from: 6.2, lit: 0.45 }), S.prism(grow(up, 0.6), 9, 10, W, { roof: FLAT });
  const B = S.face(up[6], up[5], c);
  B.slabs(0, B.L, [6.5, 7.9], 0.18, 0, 1.5, W), B.fins(0.2, B.L - 0.2, 12, 0.2, 0, 1.5, 5.6, 9, W);
  B.box(0.5, B.L - 0.5, -3.2, 1.6, 10, 11, 0x1f3450, { shape: 3, rh: 0.9, dir: 0, roof: 0x243f63 });
  // the way in: a deep canopy on posts, with the name on its edge
  const E = S.face(R[6], R[5], c);
  E.box(1, E.L - 6, 0, 1.2, 3.6, 5.2, W), E.sign('ΒΙΒΛΙΟΘΗΚΗ', E.L * 0.52, 1.22, 4.4, 0.8, 0x5a5650);
  E.box(E.L * 0.36, E.L * 0.68, 0.3, 0.4, 0.5, 3.6, 0x1d2830, { pat: [GLASS, 1.3, 3], lit: 0.7 });
  // the corner of glass with the round stair before it
  const C = S.face(R[3], R[4], c), [x, z] = C.at(C.L / 2, 2.6);
  C.box(0.3, C.L - 0.3, -2, 0.35, 0, 9, 0x2f4a5c, { pat: [GLASS, 1.5, 3], lit: 0.4 });
  S.prism(circle(x, z, 0.45, 8), 0, 11.6, W);
  const n = 26, at = (k, r) => { const a = 2.2 + (k / n) * 4 * Math.PI; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; };
  for (let k = 0; k < n; k++) { const y = (k / n) * 9; S.prism([at(k, 0.4), at(k, 2.3), at(k + 1, 2.3), at(k + 1, 0.4)], Math.max(0, y - 0.1), y + 0.2, 0xcab6a2), S.prism([at(k, 2.2), at(k, 2.4), at(k + 1, 2.4), at(k + 1, 2.2)], Math.max(0, y - 0.25), y + 1.15, W); }
  S.block(circle(x, z, 2.7, 6));
  // the tower
  const [x0, z0, x1, z1] = [4141, -337, 4161, -317], T = 33.5, D = 0x6d6a64;
  S.prism(box(x0 + 1.2, z0 + 1.2, x1 - 1.2, z1 - 1.2), 9, T - 1.5, D, { pat: [GLASS, 2.6, 3.2], from: 10, lit: 0.12 });
  for (const q of [box(x0, z0, x0 + 6, z0 + 6), box(x1 - 6, z0, x1, z0 + 6), box(x0, z1 - 6, x0 + 6, z1)]) S.prism(q, 9, T - 1.6, G, { pat: [SLABS, 3, 1.6] });
  S.prism(box(x1 - 4.8, z1 - 4.8, x1 + 0.4, z1 + 0.4), 9, T, 0xd3cfc4, { pat: [SLABS, 2.6, 1.6] });
  for (let y = 12.6; y < T - 3; y += 3.3) S.prism(box(x0 + 0.5, z0 + 0.5, x1 - 0.5, z1 - 0.5), y, y + 0.7, G);
  for (const [a, b, i] of [[[x0 + 4.4, z1], [x1 - 6.6, z1], [x0, z0]], [[x1, z1 - 6.6], [x1, z0 + 4.4], [x0, z0]]]) {
    const F = S.face(a, b, i);
    F.box(0, F.L, 0.7, 0.85, 10.2, T + 1.6, 0x222d3d, { pat: [GLASS, 1.15, 0.85], from: 10.2, lit: 0 });
    F.fins(0, F.L, 2, 0.16, 0.6, 0.98, 10.2, T + 1.7, 0x9aa4ab), F.slabs(0, F.L, range(10.2, T + 1.5, 8), 0.14, 0.6, 0.96, 0x9aa4ab);
  }
}
/** The square before the library: two whitewashed domes on a slab, which people sit on, and lamps with round heads. */
function plaza(S) {
  S.flood = 0.12;
  const at = [[4226, -238], [4234, -240]], lamps = [[4180, -262], [4196, -272], [4212, -262], [4228, -268], [4204, -248], [4244, -248], [4186, -246], [4222, -226]];
  for (const p of at) S.settle([p]), S.prism(circle(...p, 3.6, 20), 0.35, 2.3, 0xecebe6, { shape: 5, rh: 1.9 });
  S.settle(at), S.prism(box(4220, -245, 4240, -233), 0, 0.42, 0xb9b5ab), S.block(box(4220, -245, 4240, -233));
  globes(S, lamps);
}
/** The lamps of the campus: a brown post with a white ball. */
function globes(S, places) {
  for (const p of places) {
    S.settle([p]), S.prism(circle(...p, 0.09, 6), 0, 4.2, 0x5b3a26), S.block(circle(...p, 0.2, 3));
    S.skin([[4.15, 0.14], [4.43, 0.29], [4.71, 0.12]].map(([y, r]) => circle(...p, r, 6).map(([x, z]) => [x, y, z])), 0xf6f0dc, { smooth: true, flood: 1 });
  }
}
/** Κτήριο Διοίκησης, 1995: white storeys that step round a bend, cream panels with a few small windows cut into them, and a wing of tall fins to the north; low rooms of brick stand before it. */
function administration(S, [A, L]) {
  S.flood = NIGHT;
  const R = A.rings[0], holes = A.rings.slice(1), c = mid(R), W = 0xe4e2dc, C = 0xe9dfba, h = 10.4, faces = S.around(R);
  S.prism(R, 0, h, W, { holes, roof: FLAT }), S.prism(grow(R, 0.12), h - 2, h + 0.7, W, { holes, roof: FLAT }), S.prism(grow(R, 0.1), 3.2, 4, W, { holes });
  S.prism(grow(R, 0.05), 0.8, 3, PANE, { holes, pat: [GLASS, 1.6, 2.2], from: 0.8, lit: 0.3 });
  faces.forEach((F, k) => {
    if (F.L < 3) return;
    if (k === 0 || k === 24 || k === 1 || k === 22) { // the wing of fins
      F.box(0.3, F.L - 0.3, 0, 0.08, 4.3, 7.9, PANE, { pat: [GLASS, 1.4, 3.6], from: 4.3, lit: 0.3 }), F.fins(0.2, F.L - 0.2, Math.max(2, Math.round(F.L / 1.5)), 0.16, 0, 0.75, 4.1, 8.3, W);
      return;
    }
    F.box(0.4, F.L - 0.4, 0, 0.1, 4.2, 8.3, C);
    if (k === 6) F.box(4, F.L - 4, 0, 0.16, 5, 7.4, PANE, { pat: [GLASS, 1.6, 2.4], from: 5, lit: 0.35 });
    else for (const [u, w] of F.L > 9 ? [[0.22, 1.1], [0.32, 0.6], [0.55, 4], [0.85, 1.3]] : [[0.35, 1.2], [0.6, 0.6]]) F.box(F.L * u - w / 2, F.L * u + w / 2, 0, 0.16, 5.6, 7, PANE, { pat: [GLASS, 1.4, 1.4], from: 5.6, lit: 0.5 });
  });
  // where the building bends there is an open balcony over a dark hall, and the brick
  const D = S.face(R[23], R[24], c);
  D.box(0, D.L, 0, 0.14, 4.6, 7.6, 0x24282b);
  const B = [[4101.2, -199], [4108, -199], [4108, -180], [4101.2, -180]];
  S.prism(B, 0, 4.3, 0x9d6656, { pat: [ROUGH, 0.5, 0.16], roof: FLAT }), S.prism(grow(B, 0.1), 4.2, 4.6, 0xa8a49b, { roof: FLAT }), S.block(B);
  lids(S, h + 0.4, [[4139, -198, 4146, -188, 2, W], [4120, -172, 4127, -164, 2, W]]);
  // the covered way to the building next door
  S.prism(ring([L]), 3.8, 7, 0x9fa3a6, { pat: [GLASS, 1.6, 2.4], lit: 0.3 }), S.prism(grow(ring([L]), 0.15), 6.8, 7.3, 0x9fa3a6);
}
/** Οικονομικές Υπηρεσίες, 2003: grey, two storeys, a glazed ground floor with blue frames, and a white doorway. */
function finance(S, own) {
  S.flood = NIGHT;
  const R = ring(own), W = 0xa9adb0, c = mid(R), F = S.face(R[7], R[0], c);
  decks(S, R, 2, { H: 4, sill: 1.5, head: 1, top: 1, wall: W, every: 11, holes: own[0].rings.slice(1), lit: 0.35 });
  F.box(6, F.L - 3, 0, 0.3, 0, 3, 0x16264e, { pat: [GLASS, 1.6, 2.8], lit: 0.5 }), F.fins(6, F.L - 3, 5, 0.6, 0.1, 0.6, 0, 3.2, W);
  F.box(F.L / 2 - 2, F.L / 2 + 2, 0.3, 2, 0, 3, 0xe8e8e4), F.box(F.L / 2 - 1.4, F.L / 2 + 1.4, 1.95, 2.03, 0, 2.6, 0x16264e, { pat: [GLASS, 1.4, 2.6], lit: 0.8 });
  S.block(F.quad(F.L / 2 - 2, F.L / 2 + 2, 0, 2));
  F.sign('ΚΤΙΡΙΟ ΟΙΚΟΝΟΜΙΚΩΝ ΥΠΗΡΕΣΙΩΝ', F.L / 2, 0.2, 4.2, 0.55, 0x6b5648);
}
/** Κέντρο Υπολογιστών, 1975: bare concrete, a room with eight sides, and over it the tower of the machines with its chimney. */
function computers(S, own) {
  S.flood = NIGHT;
  const R = ring(own), G = 0xb2b0aa, c = mid(R);
  S.prism(R, 0, 5, 0xc3c0b8, { roof: FLAT }), S.prism(grow(R, 0.1), 4.1, 5.5, FAIR, { roof: FLAT });
  for (const F of S.around(R)) if (F.L > 10) F.box(1.5, F.L - 1.5, 0, 0.1, 1.2, 3.8, PANE, { pat: [GLASS, 1.4, 2.6], from: 1.2, lit: 0.3 });
  const back = [[4251, -338], [4288, -338], [4288, -332], [4274, -332], [4274, -322], [4251, -322]];
  decks(S, back, 1, { y: 5, H: 3.6, wall: FAIR, panel: CREAM, every: 8.5 });
  const k = [4266, -297], room = circle(...k, 8.6, 8);
  S.prism(room, 0, 6.4, G, { pat: [SLABS, 3, 1.3], roof: FLAT });
  S.prism(box(4259, -316, 4268, -307), 0, 13.5, 0xc9c6be, { pat: [SLABS, 3, 1.3], roof: FLAT }), S.prism(box(4261, -311, 4265, -306), 13, 15, 0xc9c6be);
  S.prism(circle(4258, -306, 0.8, 10), 0, 14.4, 0xd8d5cc), S.prism(circle(4258, -306, 0.6, 10), 14.4, 15.1, IRON);
  const E = S.face(R[12], R[13], c);
  E.box(E.L / 2 - 2, E.L / 2 + 2, 0, 0.12, 0, 3, 0x7a1f1a, { pat: [GLASS, 1.3, 3], lit: 0.6 });
  S.block(circle(4258, -306, 1, 4));
}
/** Υπαίθριο θέατρο: rows of concrete sunk into the square, and round them a scaffold of steel with boards of wood. */
function theatre(S, own) {
  S.flood = NIGHT;
  const R = ring(own), IRONY = 0x5b534b, WOOD = 0xa9763f;
  S.prism(R, 0, 0.5, SOOT);
  for (const zz of range(-266, -218, 9)) S.prism(box(4254.9, zz - 0.15, 4255.2, zz + 0.15), 0, 6.5, IRONY), S.prism(box(4257.4, zz - 0.15, 4257.7, zz + 0.15), 0, 6.5, IRONY);
  for (const y of [2.8, 5.9]) S.prism(box(4254.8, -266.5, 4257.8, -217.8), y, y + 0.3, IRONY);
  for (const [a, b] of [[-266, -254], [-242, -236], [-230, -218]]) S.prism(box(4254.7, a, 4254.85, b), 3.2, 5.8, WOOD, { pat: [LOUVRE, 1, 0.45] });
  for (let k = 0; k < 6; k++) S.prism(box(4258 + k * 1.4, -252.5, 4259.5 + k * 1.4, -236.5), 0, 2.6 - k * 0.4, k % 2 ? 0x8f8a80 : RAW);
}
/** Περίπτερο of the square: a cabin of concrete under a wide lid. */
function kiosk(S, own) {
  const R = ring(own);
  S.flood = 0.2, S.prism(R, 0, 2.9, 0xdedad0), S.prism(grow(R, 0.05), 1, 2.3, PANE, { pat: [GLASS, 1.4, 1.3], from: 1, lit: 0.9 }), S.prism(grow(R, 1.1), 2.8, 3.4, 0xc9c4b8, { roof: FLAT });
}

// ---------------------------------------------------------------- the schools round it
/** Κτήριο Φυσικής, 1970: thin beige piers from top to bottom, red brick under the windows; the west end is newer and white, with grey frames. */
function physics(S, [P, L]) {
  S.flood = NIGHT;
  const R = ring([P]), W = 0xd9c9b2;
  const T = decks(S, R, 4, { y: -3.7, H: 3.7, wall: W, panel: 0xb0573c, head: 0.4, every: 6.5, thick: 0.35, out: 0.32, bay: 1.7, lit: 0.3 });
  S.prism(grow([[4172.6, -183.6], [4186, -183.6], [4186, -167.6], [4172.6, -167.6]], 0.45), 0, T + 1.4, 0xf0eeea, { roof: FLAT });
  for (const [a, b] of [[[4172.2, -184.05], [4186.4, -184.05]], [[4172.15, -167.2], [4172.15, -184]]]) {
    const F = S.face(a, b, [4179, -175]);
    for (let f = 0; f < 3; f++) F.box(2, F.L - 2, 0, 0.1, 3.7 * f + 1.2, 3.7 * f + 3.2, 0x59646b, { pat: [GLASS, 1.9, 2], from: 3.7 * f + 1.2, lit: 0.3 }), f && F.box(2, F.L * 0.5, 0, 0.09, 3.7 * f + 0.4, 3.7 * f + 1.2, 0xb0573c);
  }
  S.prism(ring([L]), 3.6, 6.6, 0xb7b3aa, { pat: [GLASS, 1.6, 3], lit: 0.2 }), S.prism(grow(ring([L]), 0.2), 6.5, 7, W);
}
/** Γενικές Έδρες, 1975: three storeys on stilts, blue under rows of small panes, and orange where the staircases are. */
function general(S, own) {
  S.flood = NIGHT;
  const R = ring(own), holes = own[0].rings.slice(1), W = 0xe2dcd0, y = 3.4;
  stilts(S, R, y, { col: W, wall: 0x3a5166, holes: holes.map((h) => grow(h, 2.2)), every: 18 });
  const T = decks(S, R, 3, { y, H: 3.7, sill: 1.05, head: 0.7, wall: W, panel: BLUE, every: 26, thick: 1, bay: 1.05, holes, lit: 0.3 });
  // closed towers of stairs, which break up the long rows
  for (const [x0, z0, x1, z1] of [[4263, -146.5, 4270, -127], [4256, -102.8, 4262, -85], [4305, -124.8, 4309, -106.8], [4334, -190.8, 4340, -170.8]]) {
    S.prism(grow(box(x0, z0, x1, z1), 0.3), 0, T + 2.2, W, { pat: [SLABS, 3.4, 1.85], roof: FLAT });
    for (let f = 0; f < 3; f++) S.prism(grow(box(x0 + 1.5, z0, x1 - 1.5, z1), 0.36), y + f * 3.7 + 2.3, y + f * 3.7 + 3.4, 0xe8a01e);
  }
}
/** The new building of ΣΕΜΦΕ, 2006: two storeys in a grid of grey, green glass behind blinds of steel, and a round blue hall with a red door. */
function semfe(S, own) {
  S.flood = NIGHT;
  const R = ring(own), c = mid(R), W = 0xdad6ce, G = 0xb0aeaa;
  const T = decks(S, R, 2, { y: 0.4, H: 4.3, sill: 0.5, head: 0.7, top: 1.3, wall: W, pier: G, every: 12.5, thick: 0.9, bay: 1.7, glass: 0x33473f, panel: 0x4a5a4e, lit: 0.35 });
  S.prism(R, 0, 0.45, 0xd9a548);
  S.around(R).forEach((F) => { if (F.L > 9) for (const y of [2.9, 7.2]) F.slabs(0.8, F.L - 0.8, [y, y + 0.35, y + 0.7], 0.09, 0.35, 0.8, IRON); });
  const F = S.face(R[9], R[10], c), p = F.at(F.L * 0.42, 0.2), D = circle(...p, 4.4, 20), Q = S.face(F.at(F.L * 0.42 - 2, 4.5), F.at(F.L * 0.42 + 2, 4.5), p);
  S.prism(D, 0, T + 0.4, 0x3a5566, { pat: [GLASS, 1.4, 2.1], lit: 0.5 }), S.prism(grow(D, 0.15), T - 1.2, T + 1, 0x3f8fb8, { roof: FLAT }), S.prism(grow(D, 0.1), 0, 0.5, G);
  Q.box(-0.4, 3, -1.6, 0.4, 0, 3, 0xc9211c), Q.box(0.3, 2.3, 0.38, 0.46, 0, 2.4, 0x8e1512), S.block(D);
}
/** Σχολή Χημικών Μηχανικών, 1980: a row of yards between concrete bars. Along the road a long cream and orange storey hangs over a dark one, with boxes in pale blue and yellow on the roof; grey and blue blocks behind it. */
function chemists(S) {
  S.flood = NIGHT;
  const G = 0xb0ab9f;
  // the east side, up the slope, and the bars between the yards
  for (const [x0, z0, x1, z1] of [[4422.5, -182, 4431, -57], [4391, -190, 4438, -182.5], [4391, -174, 4430, -167], [4391, -159, 4430, -136], [4430, -152, 4438, -112], [4391, -120, 4438, -112], [4391, -96, 4430, -73], [4391, -57.5, 4431, -50], [4431, -65.5, 4445, -49.5]]) {
    const q = box(x0, z0, x1, z1);
    S.settle(q, 0.5), decks(S, q, x1 - x0 > 20 && z1 - z0 > 20 ? 4 : 3, { H: 3.7, wall: x1 - x0 > 20 ? 0x93a3ab : G, every: 0, lit: 0.25 });
  }
  for (const q of [box(4391, -222, 4488.5, -190.5), box(4445, -65.5, 4492, -33.5)]) {
    S.settle(q, 0.5), stilts(S, q, 3.6, { col: G, every: 24 });
    const T = decks(S, q, 3, { y: 3.6, H: 3.7, wall: 0xbdb8ab, panel: 0x6f97b4, every: 16, thick: 1.2, lit: 0.3 }), [x, z] = q[0];
    lids(S, T + 0.8, [[x + 12, z + 8, x + 26, z + 20, 3, SKY], [x + 27, z + 10, x + 33, z + 18, 3.6, SUNNY]]);
  }
  // the west side along the road
  for (const [z0, z1] of [[-229.5, -190.5], [-167.5, -128], [-104.5, -65.5]]) {
    const q = box(4374, z0, 4391, z1);
    S.settle(q, 0.4), stilts(S, q, 3.8, { col: FAIR, wall: 0x27385c, back: 1.4, every: 18 });
    const T = decks(S, q, 1, { y: 3.8, H: 4.6, sill: 1.1, head: 1.3, top: 0.4, wall: CREAM, pier: 0xd08e45, every: 11, thick: 1.5, bay: 1.2, lit: 0.3 });
    lids(S, T + 0.3, [[4377, z0 + 3, 4388, z0 + 16, 3.6, SKY], [4378, z0 + 16.5, 4387, z0 + 22, 4.2, SUNNY], [4377, z0 + 23, 4388, z0 + 33, 3.4, SKY]]);
  }
  for (const z of [-183, -120.5, -57.5]) { const q = box(4367, z, 4383, z + 8.4); S.settle(q, 0.4), S.prism(q, 0, 12.5, 0xc6c0b2, { pat: [SLABS, 2.8, 1.9], roof: FLAT }), S.prism(grow(box(4366.9, z + 3, 4368, z + 5.4), 0.05), 1, 11.5, PANE, { pat: [GLASS, 1.2, 1.9], lit: 0.4 }); }
  for (const z of [-190.6, -174.6, -128.2, -112.2, -65.7]) { const q = box(4383, z, 4391, z + 7.6); S.settle(q, 0.4), S.prism(q, 0, 8, G, { roof: FLAT }); }
}
/** Μεταλλειολόγοι and the old building of the Ηλεκτρολόγοι, 1995: one after the other, bars round yards. Pale yellow, rows of upright panes in groups, the upper storeys over a ground floor further in; yellow, white and blue boxes on the roofs. */
const yards = (wall, panel, wings, boxes) => (S, own) => {
  S.flood = NIGHT;
  const R = ring(own), holes = own[0].rings.slice(1), y = 3.5;
  S.settle(R, 0.55), stilts(S, R, y, { col: wall, wall: 0x454b4d, back: 1.8, every: 18, holes: holes.map((h) => grow(h, 1.8)) });
  const T = decks(S, R, 2, { y, H: 3.8, sill: 1.15, head: 0.75, top: 1, wall, panel, every: 19.5, thick: 2, bay: 1, holes, lit: 0.3 });
  for (const [x0, z0, x1, z1] of wings) decks(S, box(x0, z0, x1, z1), 1, { y: T + 0.6, H: 3.6, wall, panel, every: 0, bay: 1, lit: 0.25 });
  lids(S, T + 0.8, boxes);
};
/** Σχολή Μηχανολόγων, 1998 to 2003: blocks of concrete and salmon pink over open ground floors along the road, white ones with pale blue behind, and the workshops. */
function mechanics(S) {
  S.flood = NIGHT;
  const W = 0xd2ccc0;
  const over = (q, n, o) => { S.settle(q, 0.45), stilts(S, q, 4, { col: W, wall: 0xb9715c, back: 2.6, every: 19.5, pat: [SLOTS, 1.2, 4] }); return decks(S, q, n, { y: 4, H: 3.9, sill: 1.1, head: 1.1, wall: W, pier: SALMON, every: 14, thick: 0.9, bay: 0.9, lit: 0.25, ...o }); };
  over(box(4318.5, -311.4, 4351.4, -296.6), 1), over(box(4319.2, -400, 4345, -385.8), 1), over(box(4313.5, -440, 4345, -417.5), 1);
  over(box(4313, -370, 4345, -346.5), 3, { H: 3.6, wall: 0xe8e6e0, panel: 0x9cc0d4, pier: 0xe8e6e0, sill: 1, head: 0.5 });
  for (const [x0, z0, x1, z1, n] of [[4345, -370, 4368.5, -347, 3], [4327, -331, 4375, -314.5, 3], [4345, -440, 4367, -422.5, 2], [4345.5, -400.5, 4370, -384.2, 2]]) { const q = box(x0, z0, x1, z1); S.settle(q, 0.5), decks(S, q, n, { H: 3.7, wall: 0xe0dcd3, panel: n > 2 ? 0x9cc0d4 : SALMON, every: 0 }); }
  // what joins them
  for (const [x0, z0, x1, z1] of [[4327, -346.5, 4352, -331], [4329, -384, 4345, -370], [4329, -417.5, 4345, -400]]) { const q = box(x0, z0, x1, z1); S.settle(q, 0.5), S.prism(q, 0, 7, RAW, { roof: FLAT }), S.prism(grow(q, 0.05), 4.4, 6, PANE, { pat: [GLASS, 1.5, 1.6], from: 4.4, lit: 0.2 }); }
  for (const [q, h] of [[box(4367, -456, 4424.5, -432), 9.5], [box(4367.5, -425, 4439, -391), 10.5]]) S.settle(q, 0.5), hall(S, q, h, { wall: 0xdcd7cb, ribs: SALMON, every: 24 });
  S.prism(box(4384, -432.2, 4390, -424.8), 0, 6, RAW, { roof: FLAT });
}
/** Νέα κτήρια Ηλεκτρολόγων, 2006: four storeys in blue and grey panels with buff between the windows, low links in brick red, and black iron stairs. */
function electricians(S) {
  S.flood = NIGHT;
  const G = 0xb4b2ae, RED = 0xb9583c, o = { H: 3.6, sill: 1.15, head: 0.7, wall: G, panel: 0x5f9ac6, pier: 0xd9c39a, every: 14, thick: 1.6, bay: 1.5, lit: 0.3 };
  const A = box(4211, -449, 4278, -425), B = box(4211, -395, 4282, -365.5), M = box(4211, -418, 4252, -399);
  for (const [q, n] of [[A, 4], [M, 3], [B, 4]]) decks(S, q, n, o);
  for (const q of [A, B]) { // the ends have wide blue panels and only one row of windows
    const F = S.face(q[1], q[2], mid(q));
    F.box(-0.15, F.L + 0.15, -0.1, 0.24, 0, 15.2, G);
    for (let f = 0; f < 4; f++) F.box(1, F.L * 0.42, 0.2, 0.3, 3.6 * f + 0.6, 3.6 * f + 3.3, 0x4d8cbb), F.box(F.L * 0.58, F.L - 1, 0.2, 0.3, 3.6 * f + 0.6, 3.6 * f + 3.3, 0x4d8cbb), F.box(F.L * 0.45, F.L * 0.55, 0.2, 0.3, 3.6 * f + 1.2, 3.6 * f + 3, PANE, { pat: [GLASS, 1.5, 1.8], from: 3.6 * f + 1.2, lit: 0.3 });
  }
  for (const [x0, z0, x1, z1, h] of [[4228, -464, 4242.6, -449, 7.5], [4228, -425, 4235, -418, 8], [4228, -399, 4235, -395, 8], [4228, -365.5, 4235, -358, 8]]) S.prism(box(x0, z0, x1, z1), 0, h, RED, { roof: FLAT }), S.prism(grow(box(x0, z0, x1, z1), 0.05), 3, 4.4, PANE, { pat: [SLOTS, 1.2, 1.4], from: 3, lit: 0.2 });
  const D = [[4217, -351.5], [4228, -358], [4244.5, -358], [4244.5, -339.2], [4217, -339.2]];
  S.prism(D, 0, 8, RED, { roof: FLAT }), S.prism(grow(D, 0.06), 1, 3.4, PANE, { pat: [GLASS, 1.6, 2.4], from: 1, lit: 0.35 });
  S.block(box(4235, -449.2, 4247, -448.8)); // a small yard that is drawn closed
  for (const [q, k] of [[A, 0], [B, 2]]) { const F = S.face(q[k], q[k + 1], mid(q)); escape(S, F, k ? 5 : F.L - 5, 14.4, { col: 0x26292c, H: 3.6 }), S.block(F.quad(k ? 2.2 : F.L - 7.8, k ? 7.8 : F.L - 2.2, 0, 2.8)); }
}
/** Εστιατόριο, 1980: white panels in a frame of grey concrete, stairs in dark red towers with round walls. */
function canteen(S, own) {
  S.flood = NIGHT;
  const R = ring(own), G = 0xbcb7ac, V = 0x8e2b30, c = mid(R), T = decks(S, R, 2, { H: 4.6, sill: 1.2, head: 1, wall: G, pier: 0xeeece7, panel: 0xeeece7, every: 8.5, thick: 1.4, bay: 1.7, lit: 0.45 });
  for (const p of [[4353.4, -282.6], [4388.6, -234.5]]) S.prism(circle(...p, 2.2, 16), 0, T + 3, V, { pat: [SLABS, 3.5, 2.6], roof: V });
  const F = S.face(R[2], R[3], c);
  F.box(F.L * 0.2, F.L * 0.85, 0, 0.22, 1, 8.4, 0xf0efeb, { pat: [SLABS, 7, 3.7] });
}
/** Ναυπηγοί: no photograph shows it; three storeys like those of the Μηχανολόγοι beside it, of the same year. */
const plain = (n, o = {}) => (S, own) => { S.flood = NIGHT, S.settle(ring(own), 0.5), decks(S, ring(own), n, { H: 3.7, wall: 0xdcd8ce, panel: 0x9cc0d4, every: 9, thick: 0.8, ...o }); };
const shed = (h, o = {}) => (S, own) => { S.flood = NIGHT, S.settle(ring(own), 0.5), hall(S, ring(own), h, o); };
/** Θωμαΐδειο, the printing works: a small white box; what it looks like is a guess. */
const thomaidio = plain(2, { wall: LIGHT, panel: 0xc98a4a, every: 8.5, top: 1.2 });

// ---------------------------------------------------------------- along Ηρώων Πολυτεχνείου
/** Κτήριο Αντοχής Υλικών, 1960: plain cream plaster under a thin cornice, small windows in rows, taller ones in the towers at the corners. Its newer wings look the same from the road. */
function materials(S, own) {
  S.flood = NIGHT;
  const [R, ...holes] = own[0].rings, W = 0xe6d5a8, h = 15.4, less = holes.map((q) => grow(q, -0.12));
  S.prism(R, 0, h, W, { holes, pat: [OFFICE, 2.9, 3.7], from: 0.6, roof: FLAT, lit: 0.25 }), S.prism(grow(R, 0.12), 0, 1.5, 0xbfae86, { holes: less }), S.prism(grow(R, 0.6), h, h + 0.35, 0xb9b094, { holes: less, roof: FLAT });
  for (const F of S.around(R)) if (F.L > 14) for (const u of [2.6, F.L - 2.6]) {
    F.box(u - 2.6, u + 2.6, -4.6, 0.35, 0, h + 0.9, W, { roof: FLAT }), F.box(u - 2.8, u + 2.8, -4.8, 0.6, h + 0.85, h + 1.15, 0xb9b094);
    F.box(u - 0.9, u + 0.9, 0.3, 0.42, 0.6, h - 0.4, W, { pat: [OFFICE, 1.8, 3.7], from: 0.6, lit: 0.2 });
  }
}
/** Κτήριο Υδραυλικής, 1960: white plaster on a foot of stone, windows in rows of three to five with ochre between them, and a porch on round columns up a flight of steps. Behind it the hall of the laboratory, 1975. */
function hydraulics(S, own) {
  S.flood = NIGHT;
  const R = ring(own), W = 0xe6e2d6, O = 0xc99a35, STONE = 0xbfa37a, front = [R[1], R[2], R[3], R[4], R[5]], c = mid(front), F = S.face(R[2], R[3], c), L = F.L, h = 13.8, H = 4;
  const Q = F.quad(0, L, -12.8, 0);
  S.prism(Q, 0, h, W, { roof: FLAT }), S.prism(grow(Q, 0.12), 0, 1.8, STONE, { pat: [ROUGH, 0.7, 0.36] }), S.prism(grow(Q, 0.35), h, h + 0.3, 0xa9a494, { roof: FLAT });
  const row = (E, u, n, y, w = 1.25) => { const a = u - (n * (w + 0.35)) / 2; E.box(a, a + n * (w + 0.35), 0, 0.1, y, y + 1.9, O), E.fins(a + 0.35 / 2 + w / 2, a + n * (w + 0.35) - 0.35 / 2 - w / 2, n - 1, w, 0.05, 0.16, y + 0.06, y + 1.84, 0x3b2a22, { pat: [GLASS, 0.62, 0.6], from: y, lit: 0.3 }); };
  for (let f = 0; f < 3; f++) for (const u of [0.13, 0.87]) row(F, L * u, 3, 2.4 + f * H);
  F.box(L / 2 - 7.5, L / 2 + 7.5, 0, 0.12, 5.6, 12.9, 0xe0d2a4);
  for (const y of [6.4, 10.4]) for (const u of [-3.7, 3.7]) row(F, L / 2 + u, 3, y, 1.7);
  F.box(L / 2 - 6.5, L / 2 + 6.5, 0, 0.14, 1.6, 5, 0x23211f, { pat: [GLASS, 1.8, 3.4], lit: 0.4 }), F.box(L / 2 - 7.5, L / 2 + 7.5, 0, 3, 5, 5.5, W), F.box(L / 2 - 7.5, L / 2 + 7.5, 0.1, 0.4, 5.5, 6.1, 0x5f7387);
  F.columns([L / 2 - 6.6, L / 2 - 2.4, L / 2 + 2.4, L / 2 + 6.6], 2.4, 0.3, 1.6, 5, W, 10), F.box(L / 2 - 7.5, L / 2 + 7.5, 0, 3, 0, 1.6, 0xd6d0c2), steps(F, L / 2 - 4, L / 2 + 4, 3, 9, 0xd6d0c2), S.block(F.quad(L / 2 - 7.5, L / 2 + 7.5, 0, 6.4));
  for (const E of S.faces(Q)) if (E.n[0] * F.n[0] + E.n[1] * F.n[1] < 0.5) E.box(1.5, E.L - 1.5, -0.1, 0.05, 1.9, 13.6, W, { pat: [OFFICE, 2.4, H], from: 1.5, lit: 0.3 });
  const lab = [R[0], R[5], R[6], R[7], R[8], R[9], R[10], R[11]];
  harbourHall(S, lab, 8.6);
}
/** The laboratories of 1975 and 1980: concrete with the marks of its boards, deep upright ribs under a heavy edge, light only from above. */
function harbourHall(S, R, h) {
  const C = 0xa8a08f;
  S.prism(R, 0, h, C, { pat: [SLABS, 40, 0.45], roof: 0xc9c4b8 }), S.prism(grow(R, 0.35), h - 2.6, h + 0.5, 0xb1a998, { pat: [SLABS, 3.4, 0.9], roof: 0xc9c4b8 });
  for (const F of S.around(R)) if (F.L > 8) F.fins(0.5, F.L - 0.5, Math.round(F.L / 7.5), 0.45, 0, 0.7, 0, h + 0.3, 0x9a9282);
}
/** Εργαστήριο Λιμενικών Έργων, 1980: such a hall, and before it a small white house with panes of glass bricks, blue doors and the name on the wall. */
function harbour(S, own) {
  S.flood = NIGHT;
  const R = ring(own), c = mid(R), main = [R[1], R[2], R[3], R[4], R[5], R[6], R[7], R[10]];
  harbourHall(S, main, 8.8);
  const Q = [R[0], R[1], R[10], R[11]], F = S.face(R[0], R[11], c), W = 0xdcdcd2, u = F.L / 2;
  S.prism(Q, 0, 7.6, W, { roof: FLAT }), S.prism(grow(Q, 0.15), 7.5, 7.8, W, { roof: FLAT });
  F.box(u - 1.6, u + 1.6, 0, 0.08, 3.9, 6.6, 0x7d8f92, { pat: [GLASS, 0.32, 0.32], lit: 0.4 }), F.box(u - 1.6, u + 1.6, 0, 0.08, 0.5, 1.5, 0x7d8f92, { pat: [GLASS, 0.32, 0.32], lit: 0.4 });
  F.sign('ΕΡΓΑΣΤΗΡΙΟ', u, 0.03, 2.95, 0.36, 0x33383c), F.sign('ΛΙΜΕΝΙΚΩΝ ΕΡΓΩΝ', u, 0.03, 2.4, 0.36, 0x33383c);
  for (const q of [u - 7, u + 7]) if (q > 2 && q < F.L - 2) F.box(q - 1.3, q + 1.3, 0, 0.1, 0.1, 2.9, 0x4a5f9a), F.box(q - 1.5, q + 1.5, 0, 0.9, 3, 3.1, W), F.box(q - 1.2, q + 1.2, 0, 0.08, 4, 6.5, PANE, { pat: [GLASS, 2.4, 2.5], lit: 0.4 });
  S.prism(circle(...F.at(F.L - 1, -1), 0.05, 5), 7.8, 12, 0xdddddd);
}
/** Σχολή Πολιτικών Μηχανικών, 2003: long flat buildings in ivory with upright windows two by two, a little roof of steel over each, blue pipes, and machines behind blue rails on top. */
const civil = (n) => (S, own) => {
  S.flood = NIGHT;
  const R = ring(own), W = 0xe9e3d2, H = 3.7, h = n * H + 1, long = longest(S, R).L;
  S.settle(R, 0.5), S.prism(R, 0, h, W, { roof: FLAT }), S.prism(grow(R, 0.08), 0, 0.5, RAW);
  for (const F of S.around(R)) {
    const k = Math.round(F.L / 5.2);
    if (F.L < 6) continue;
    F.box(1, F.L - 1, 0.4, 0.85, h - 1.45, h - 1.38, 0x93a7b8), F.fins(2.1, F.L - 2.1, k - 1, 1.5, -0.05, 0.05, 1, h - 1.6, 0x2a3238, { pat: [GLASS, 0.75, 1.05], from: 1, lit: 0.3 });
    for (let f = 1; f < n; f++) F.box(1, F.L - 1, -0.05, 0.09, f * H - 0.6, f * H + 1, W);
    if (F.L > 0.8 * long) F.fins(F.L * 0.25, F.L * 0.75, 1, 0.22, 0, 0.25, 0, h + 0.2, STAIRS);
  }
  const top = grow(R, -4), m = mid(R);
  if (long > 30) { for (const F of S.around(top)) F.slabs(0, F.L, [h + 0.4, h + 0.9, h + 1.4], 0.08, 0, 0.06, 0x3f6d9e); S.prism(top.map((p) => p.map((v, k) => m[k] + (v - m[k]) * 0.7)), h - 0.1, h + 1.7, 0xc9cccd, { pat: [LOUVRE, 1, 0.5], roof: 0xb9bcbd }); }
};
/** The laboratory of Οπλισμένο Σκυρόδεμα at the turn of the road: walls of cream sheet metal, one of them leaning out over the road, beams that go on beyond the wall, and a blue stair. */
function concreteLab(S, own) {
  S.flood = NIGHT;
  const R = ring(own), c = mid(R), W = 0xddd6b4, [A, B, C, D] = [R[7], R[0], R[3], R[4]], Q = [A, B, C, D], tall = [R[7], R[4], R[5], R[6]], h = 14;
  S.settle(R, 0.5), S.prism(Q, 0, 10, W, { pat: [SLABS, 1, 12], roof: FLAT }), S.prism(tall, 0, h, W, { pat: [SLABS, 1, 15], roof: FLAT }), S.prism(grow(R, 0.1), 0, 2.4, 0xd5d3cc);
  for (const F of S.around(tall)) F.box(2, F.L - 2, 0, 0.1, h - 2.6, h - 1.3, PANE, { pat: [GLASS, 1.5, 1.3], from: h - 2.6, lit: 0.2 }), F.fins(F.L * 0.3, F.L * 0.7, 1, 0.3, 0, 0.3, 1, h - 0.6, STAIRS);
  const F = S.face(R[2], R[3], c), foot = [F.at(0, 0), F.at(F.L, 0)], lean = [F.at(0, 3.4), F.at(F.L, 3.4)], back = [F.at(F.L, -0.2), F.at(0, -0.2)];
  S.skin([[...foot, ...back].map(([x, z]) => [x, 2.4, z]), [...lean, ...back].map(([x, z]) => [x, 10, z])], W);
  F.box(F.L / 2 - 2.4, F.L / 2 + 2.4, 1.2, 1.6, 4, 5, 0x3f4447, { pat: [LOUVRE, 1, 0.25] });
  for (const u of [1, F.L / 2, F.L - 1]) F.box(u - 0.2, u + 0.2, -14, 3.6, 11.2, 11.6, STAIRS), F.box(u - 0.2, u + 0.2, 3.3, 3.6, 10, 13, STAIRS), F.box(u - 0.2, u + 0.2, 0.4, 0.8, 10, 11.4, STAIRS);
  const E = S.face(R[4], R[5], c);
  escape(S, E, 3.4, 11.5, { H: 3.5, d: 3 }), S.block(E.quad(0.6, 6.2, 0, 3.2));
}
/** The deck for cars above the road, 2003: open sides, a white wall round the top. */
function garage(S, own) {
  S.flood = NIGHT;
  const R = ring(own);
  S.settle(R, 0.75), S.prism(grow(R, -0.6), 0, 2.9, 0x6d6b66, { pat: [SLOTS, 2.6, 3] }), S.prism(R, 2.8, 3.3, 0xbab6ab, { roof: 0x8f8d88 });
  S.prism(R, 3.2, 4.2, 0xe6e3da, { holes: [grow(R, -0.2)] });
}
/** Κτήριο Λαμπαδάριου, Αγρονόμοι-Τοπογράφοι, 1970: two storeys of yellow and orange piers over a cream ground floor, red steps up to the door; the lower wing to the west is cream all over. */
function lampadariou(S, own) {
  S.flood = NIGHT;
  const [R, ...holes] = own[0].rings, c = mid(R), K = 0xe4d29a, F = S.face(R[17], R[18], c), L = F.L, main = [R[17], R[18], R[19], R[0], F.at(0, -13.9)], y = 4.4;
  // R[17]..R[19] is the long bar; what lies behind and beside it is low
  const low = [R[13], R[14], R[15], R[16], R[17], F.at(0, -13.8), R[8], R[9], R[10], R[11], R[12]];
  decks(S, low, 2, { H: 3.6, sill: 1.3, head: 0.8, wall: K, every: 20, bay: 1.4, lit: 0.25 });
  const back = [R[7], F.at(20, -13.6), F.at(44, -13.6), R[1], R[2], R[3], R[4], R[5], R[6]];
  S.prism(back, 0, 7.6, K, { holes, pat: [OFFICE, 3, 3.6], from: 0.4, roof: FLAT }), S.prism(grow(back, 0.12), 7.2, 8, K, { holes: holes.map((h) => grow(h, -0.12)), roof: FLAT });
  S.prism(main, 0, y, K), S.prism(grow(main, 0.05), 1.5, 3.7, PANE, { pat: [GLASS, 1.5, 2.2], from: 1.5, lit: 0.25 });
  for (const E of S.around(main)) if (E.L > 8) E.fins(0.4, E.L - 0.4, Math.round(E.L / 5.6), 0.6, -0.1, 0.35, 0, y, K);
  decks(S, main, 2, { y, H: 3.8, sill: 1.35, head: 0.5, top: 1.1, wall: K, panel: 0xdb9a2f, pier: 0xc4672b, every: 5, thick: 0.45, out: 0.5, bay: 1.4, lit: 0.3 });
  const u = L * 0.53;
  F.box(u - 5, u + 5, 0, 3.4, 0, 1.6, 0x8d4a3c), steps(F, u - 4.4, u + 4.4, 3.4, 9, 0x8d4a3c), F.box(u - 4.6, u + 4.6, 0, 3, 4, 4.7, 0xf0eee8), F.fins(u - 4.2, u + 4.2, 1, 0.4, 2.4, 2.8, 1.6, 4.1, K);
  F.box(u - 3, u + 3, 0.1, 0.42, 1.6, 4, 0x26313a, { pat: [GLASS, 1.5, 2.4], lit: 0.7 }), F.sign('ΚΤΙΡΙΟ «ΔΗΜΗΤΡΙΟΣ ΛΑΜΠΑΔΑΡΙΟΣ»', u, 3, 4.35, 0.42, 0x33302c);
  S.block(F.quad(u - 5, u + 5, 0, 7));
}
/** Κτήριο Βέη, 2003: pale green and white with orange, and a yellow bridge on posts over the road to the older building. */
function veis(S, [V, B]) {
  S.flood = NIGHT;
  const [R, ...holes] = V.rings, c = mid(R), G = 0xb9d3a4, F = S.face(R[0], R[5], c), L = F.L, o = { bay: 1.5, lit: 0.3 };
  const part = (a, b, d) => F.quad(L * a, L * b, -d, 0);
  S.prism(part(0, 0.3, 20.4), 0, 5.2, 0xf0f0ec, { roof: FLAT }), S.prism(grow(part(0, 0.3, 20.4), 0.05), 2, 3.4, PANE, { pat: [GLASS, 2.4, 1.4], from: 2, lit: 0.2 }), F.box(0, L * 0.3, 0, 0.1, 0, 1.8, 0xd9a48c);
  decks(S, part(0.3, 0.56, 20), 3, { H: 3.7, wall: G, every: 8.5, thick: 1, ...o });
  S.prism(part(0.42, 0.6, 24), 11, 13.4, 0xd96b35, { roof: FLAT });
  decks(S, part(0.56, 1, 36), 3, { H: 3.7, wall: G, panel: 0xcfe0d8, every: 8, thick: 1.6, holes, ...o });
  // the bridge, high enough to drive under
  S.over = B;
  const b = ring([B]), Y = 0xe6cf8c;
  S.prism(b, 5, 8.6, Y, { roof: FLAT }), S.prism(grow(b, 0.05), 6.2, 8, PANE, { pat: [GLASS, 1.3, 1.8], from: 6.2, lit: 0.4 });
}
/** Κτήριο Α of the same school: pink below, yellow above. */
function buildingA(S, own) {
  S.flood = NIGHT;
  const R = ring(own), up = grow(R, -3.2), P = 0xe3a98c;
  S.prism(R, 0, 4.4, P, { roof: FLAT }), S.prism(grow(R, 0.05), 1.2, 2.9, PANE, { pat: [GLASS, 1.7, 1.7], from: 1.2, lit: 0.3 }), S.prism(grow(R, 0.1), 4.2, 4.8, P, { roof: FLAT });
  for (const F of S.around(R)) F.fins(0.7, F.L - 0.7, Math.round(F.L / 4), 1.4, 0, 0.14, 0, 4.2, P), F.box(F.L * 0.3 - 1.1, F.L * 0.3 + 1.1, 0.05, 0.2, 0, 3, 0x7fc4b4, { pat: [GLASS, 1.1, 3], lit: 0.5 });
  S.prism(up, 4.4, 8.4, 0xe8c457, { pat: [PUNCHED, 2.9, 3.6], from: 4.6, roof: FLAT, lit: 0.3 });
}

// ---------------------------------------------------------------- where the students live, and sports
/** Παλιές Φοιτητικές Εστίες: a slab of ten storeys in raw concrete, every room a hollow in the grid, a blind band on top and a wall of glass where the stairs are. */
function oldResidences(S, own) {
  S.flood = NIGHT;
  const [R, ...holes] = own[0].rings, C = 0xa9a194, c = mid(R), F = S.face(R[8], R[9], c), L = F.L, D = 15.6, h = 31, y = 4, H = 2.75, slab = F.quad(0, L, -D, 0);
  S.prism(R, 0, 7.4, 0xc3b48e, { holes, pat: [OFFICE, 3.2, 3.6], from: 0.4, roof: FLAT, lit: 0.3 }), S.prism(grow(R, 0.15), 7.2, 7.8, 0xc9c0aa, { holes: holes.map((q) => grow(q, -0.15)), roof: FLAT });
  S.prism(F.quad(0.3, L - 0.3, -D + 1.2, -1.2), 0, h - 4, 0x3a3632, { pat: [GLASS, 1.6, H], from: y, lit: 0.55 });
  for (const v of [[-1.3, 0], [-D, -D + 1.3]]) {
    F.slabs(0, L * 0.84, range(y, y + 8 * H, 9), 0.75, ...v, C), F.fins(0.1, L * 0.84, 22, 0.24, ...v, y, h - 4.6, C);
    F.box(L * 0.84, L, ...v, 0, h - 4, C), F.box(0, L, ...v, h - 5, h, C, { pat: [SLABS, 7.5, 5] });
  }
  for (const v of [0, -D - 0.12]) F.box(L * 0.86, L * 0.96, v, v + 0.12, 4, h - 6, 0x6f8894, { pat: [GLASS, 2.1, H], from: y, lit: 0.95 });
  for (const u of [[-0.05, 0.35], [L - 0.35, L + 0.05]]) F.box(...u, -D, 0, 0, h, C, { pat: [SLABS, 5, H] });
  S.prism(slab, h - 1, h - 0.4, C, { roof: FLAT }), F.box(L * 0.35, L * 0.43, -10, -5, h - 0.5, h + 2, C), F.box(L * 0.62, L * 0.72, -10, -5, h - 0.5, h + 2.4, C);
}
/** Ξενώνες, 2006: small blocks of four storeys or three, each in its colour, with a grey end where the open stairs are. The colours of 2 to 4, 11 and 12 are from photographs. */
const residence = (n, wall, other, grey) => (S, own) => {
  S.flood = NIGHT;
  const R = ring(own), H = 3.05, h = n * H + 0.9, c = mid(R);
  S.settle(R, 0.5), S.prism(R, 0, h, wall, { roof: FLAT });
  for (const F of S.around(R)) if (F.L > 6.5) { const k = Math.max(2, Math.round(F.L / 6.4)); F.fins((F.L / k) * 0.5, F.L - (F.L / k) * 0.5, k - 1, 2.8, -0.1, 0.05, 0.4, n * H + 0.3, wall, { pat: [OFFICE, 2.8, H], from: 0.4, lit: 0.45 }); }
  if (grey) { // some of its corners belong to the part with the stairs, a little higher and in another colour
    const Q = grey.map((k) => R[k]);
    S.prism(grow(Q, 0.12), 0, h + 1, other, { roof: FLAT });
    for (const F of S.around(Q)) if (F.L > 2.5 && (F.a[0] + F.d[0] * F.L * 0.5 - c[0]) * F.n[0] + (F.a[1] + F.d[1] * F.L * 0.5 - c[1]) * F.n[1] > 3) F.box(F.L / 2 - 0.7, F.L / 2 + 0.7, 0.1, 0.18, 1, h - 0.6, 0x4c585e, { pat: [GLASS, 1.4, H], lit: 0.7 });
  }
  S.prism(grow(R, 0.08), h - 0.35, h + 0.05, wall, { roof: FLAT });
};
/** Κτήριο 16, the office of the residences: white and grey, a ribbon of windows over a blue band, and a porch on violet posts. */
function reception(S, own) {
  S.flood = NIGHT;
  const R = ring(own), c = mid(R), F = S.face(R[0], R[1], c), L = F.L, W = 0xe4e3de;
  S.settle(R, 0.5), S.prism(R, 0, 9, W, { roof: FLAT }), S.prism(grow(R, 0.05), 5.2, 7.2, PANE, { pat: [GLASS, 1.6, 2], from: 5.2, lit: 0.4 }), S.prism(grow(R, 0.1), 4.1, 5.2, 0x3d7fb5), S.prism(grow(R, 0.12), 8, 9.4, W, { roof: FLAT });
  F.box(0, 6, -4, 0.3, 0, 9.6, 0xb9a9b4, { roof: FLAT }), F.box(6.5, L - 1, 0, 0.1, 0.8, 3.4, PANE, { pat: [GLASS, 1.6, 2.6], from: 0.8, lit: 0.5 });
  F.box(L - 14, L - 1, 0, 3.4, 4.1, 4.9, 0x3d7fb5), F.fins(L - 13.6, L - 1.4, 3, 0.5, 2.6, 3.1, 0, 4.2, 0x7467a6), S.block(F.quad(L - 14, L - 1, 0, 3.4));
}
/** Κτήριο 1, the canteen of the residences: one tall storey; seen only from afar. */
const diner = (S, own) => { S.flood = NIGHT, S.settle(ring(own), 0.5), decks(S, ring(own), 1, { H: 6.6, sill: 1.1, head: 1.8, top: 0.8, wall: 0xe9d8ae, pier: 0xc9b9c9, every: 8.5, thick: 0.9, lit: 0.45 }); };
/** The lodge at their gate: ochre and pale blue under a flat roof with slats. */
function lodge(S, own) {
  S.flood = 0.15;
  const R = ring(own);
  S.prism(R, 0, 3.4, 0xddb06a, { roof: FLAT }), S.prism(grow(R, 0.05), 1, 2.6, PANE, { pat: [GLASS, 1.5, 1.6], from: 1, lit: 0.8 }), S.prism(grow(R, 0.7), 3.3, 3.55, 0x4a4440), S.prism(grow(R, 0.1), 3.5, 4.1, 0xddb06a, { roof: FLAT });
  for (const F of S.around(R)) F.fins(0.4, F.L - 0.4, Math.max(1, Math.round(F.L / 3.5)), 0.8, 0, 0.12, 0, 3.2, 0xa9b9c4);
}
/** The gymnasiums: only the hall of the new one was ever photographed, with high windows on both sides and a roof on steel trusses. */
function gymnasium(S, own) {
  S.flood = NIGHT;
  const R = ring(own), W = 0xdcdad3, Q = box(4300, 256, 4361, 291);
  S.settle(R, 0.5), decks(S, R, 1, { H: 5, sill: 1.4, head: 1.2, wall: W, panel: 0x3d6ea3, every: 11, thick: 1.2, lit: 0.3 });
  S.prism(Q, 5, 12, W), S.prism(grow(Q, 0.06), 8.6, 10.8, PANE, { pat: [GLASS, 2.2, 1.1], from: 8.6, lit: 0.3 }), S.prism(grow(Q, 0.8), 11.8, 14, 0x9fa9ae, { shape: 1, rh: 1.8, dir: 90, roof: 0x8f9ba1 });
}
/** Τρεις Ιεράρχες: no photograph; plaster, low tiled roofs, a small dome, as country chapels of these years are. */
function chapel(S, own) {
  S.flood = 0.35;
  const R = ring(own), F = longest(S, R), W = 0xf0e8d6, T = 0xa85f42, L = F.L, D = 13;
  const q = F.quad(1.2, L - 1.2, -D + 0.6, -1.2), dir = (F.along() + 360) % 360;
  S.prism(q, 0, 5, W, { pat: [SLABS, 40, 40] }), S.prism(grow(q, 0.5), 4.9, 7.6, T, { shape: 2, rh: 2.5, roof: T });
  const x = F.quad(L / 2 - 2.4, L / 2 + 2.4, -D + 0.4, -1), y = F.quad(1, L - 1, -D / 2 - 2.6, -D / 2 + 2);
  S.prism(x, 0, 8.2, W, { shape: 1, rh: 1.5, dir: (dir + 90) % 360, roof: T }), S.prism(y, 0, 8.2, W, { shape: 1, rh: 1.5, dir, roof: T });
  const p = F.at(L / 2, -D / 2 - 0.3), drum = circle(...p, 2, 8);
  S.prism(drum, 6, 10.2, W, { pat: [SLOTS, 1.5, 2.2], from: 7.8 }), S.prism(grow(drum, 0.2), 10.1, 10.35, T), S.prism(circle(...p, 2, 16), 10.3, 12.1, T, { shape: 5, rh: 1.7 });
  S.prism(circle(...p, 0.05, 4), 12, 13, 0xd8c68a), S.prism(box(p[0] - 0.3, p[1] - 0.05, p[0] + 0.3, p[1] + 0.05), 12.55, 12.65, 0xd8c68a);
  for (const E of S.around(q)) for (const u of [0.22, 0.78]) E.box(E.L * u - 0.5, E.L * u + 0.5, 0, 0.08, 1.8, 3.8, PANE, { pat: [GLASS, 0.5, 0.5], lit: 0.3 });
  const M = S.around(q).reduce((a, b) => (a.L < b.L ? a : b));
  M.box(M.L / 2 - 0.9, M.L / 2 + 0.9, 0, 0.12, 0, 2.8, 0x5b3b26);
}
/** Λεβητοστάσιο, 1975: a shed and its chimney. */
function boilers(S, own) {
  shed(6, { wall: RAW, band: 1.2 })(S, own);
  const p = mid(ring(own));
  S.prism(circle(...p, 0.9, 12), 5, 17, 0xb9b3a7), S.prism(circle(...p, 0.92, 12), 14.6, 15.8, 0xb8402f);
}
const canteens = (wall) => (S, own) => { const R = ring(own); S.flood = 0.15, S.prism(R, 0, 3.6, wall, { roof: FLAT }), S.prism(grow(R, 0.05), 0.9, 2.8, PANE, { pat: [GLASS, 1.5, 1.9], from: 0.9, lit: 0.6 }), S.prism(grow(R, 0.6), 3.4, 3.8, RAW, { roof: FLAT }); };

/** The boards of the campus: a white frame with orange strips, one for each school. Nobody could read them from a car, so they have no text. */
function boards(S) {
  S.flood = 0.15;
  for (const [x, z, h, n] of [[4287, -599, 0.2, 9], [3760, -138, 2.6, 5], [3813, -85, 2.4, 6], [3633.4, -408.1, 0.5, 5], [3903, -455, 2.6, 5], [3963, 12, 0.35, 4], [4066, -251, 0, 4], [4192, -632, 1.6, 4]]) {
    const d = [Math.cos(h), Math.sin(h)], F = S.face([x - d[0], z - d[1]], [x + d[0], z + d[1]], [x + d[1], z - d[0]]);
    S.settle([[x, z]]), F.fins(0, 2, 1, 0.1, -0.05, 0.05, 0, 3.9, 0xe4e4e0), F.box(0, 2, -0.05, 0.05, 3.8, 3.9, 0xe4e4e0);
    F.box(0.1, 1.9, -0.03, 0.03, 3.7 - n * 0.27, 3.7, 0xd8912a, { pat: [LOUVRE, 1, 0.27] }), S.block([F.at(0, 0), F.at(2, 0)], false);
  }
}

const VIOLET = 0xc3adc0, PINK = 0xd3b0b4, ASH = 0xa9b5ab, BUFF = 0xddb56c, PEACH = 0xdfae86, MOSS = 0xb3bd9f, HAZE = 0xa9b7c4, six = [0, 17, 16, 15];
const w = (...l) => l.map((n) => `w${n}`), r = (...l) => l.map((n) => `r${n}`);
/** [Name, about where, the houses of the map it takes the place of, recipe, from how far one sees it]: as in more.mjs. */
export const POLYTECHNEIO = [
  ['ΕΜΠ Κεντρική Βιβλιοθήκη', [4148, -320], w(81521585), library, 2600],
  ['ΕΜΠ Πλατεία', [4222, -245], [], plaza, 500],
  ['ΕΜΠ Κτήριο Διοίκησης', [4125, -195], ['r1616217', 'w116783102'], administration, 1000],
  ['ΕΜΠ Οικονομικές Υπηρεσίες', [4073, -218], r(1616203), finance, 900],
  ['ΕΜΠ Κέντρο Υπολογιστών', [4258, -311], w(115960854), computers, 900],
  ['ΕΜΠ Υπαίθριο Θέατρο', [4260, -243], w(81521592), theatre, 700],
  ['ΕΜΠ Περίπτερο', [4190, -65], w(85053930), kiosk, 400],
  ['ΕΜΠ Κτήριο Φυσικής', [4217, -166], w(81519756, 117016016), physics, 1000],
  ['ΕΜΠ Γενικές Έδρες', [4303, -134], r(1225925), general, 1100],
  ['ΕΜΠ ΣΕΜΦΕ', [4187, -9], w(111034076), semfe, 900],
  ['ΕΜΠ Χημικοί Μηχανικοί', [4376, -115], r(1620615), chemists, 1200],
  ['ΕΜΠ Μεταλλειολόγοι', [4325, -5], r(1225895), yards(0xe8e0be, undefined, [[4320.5, -27, 4343, 28]], [[4306, -25, 4313, -17, 3, SUNNY], [4346, 24, 4358, 33, 3, 0xe6e4dc]]), 1100],
  ['ΕΜΠ Παλιά κτήρια Ηλεκτρολόγων', [4411, 12], r(1255653), yards(0xe3dcc4, 0xd3a090, [[4446, -8, 4467, 56], [4383, -18, 4405, 36]], [[4365, -22, 4373, -12, 3, 0x3f74b0], [4424, 36, 4434, 43, 3.4, SUNNY], [4407, -8, 4420, -4, 2.6, 0xe6e4dc]]), 1100],
  ['ΕΜΠ Μηχανολόγοι', [4351, -371], r(1225912), mechanics, 1100],
  ['ΕΜΠ Νέα κτήρια Ηλεκτρολόγων', [4241, -404], w(115967225), electricians, 1100],
  ['ΕΜΠ Εστιατόριο', [4370, -259], w(115330778), canteen, 900],
  ['ΕΜΠ Ναυπηγοί', [4392, -340], w(83916170), plain(3), 1000],
  ['ΕΜΠ Αυτόματος Έλεγχος', [4398, -376], w(81516132), plain(2, { panel: SALMON }), 900],
  ['ΕΜΠ Πυρηνική Τεχνολογία', [4401, -304], w(81516134), plain(2, { wall: RAW, panel: undefined }), 800],
  ['ΕΜΠ Ατμοκινητήρες', [4393, -486], w(81678173), shed(8.5, { wall: 0xd9d3c3, ribs: SALMON }), 900],
  ['ΕΜΠ Αεροδυναμική', [4476, -332], w(81678694), shed(11, { wall: 0xc9c3b5, ribs: 0xb3ac9d, every: 18, slope: 1.6, dir: 0 }), 1100],
  ['ΕΜΠ Κέντρο Δικτύων', [4199, -231], w(148696002), plain(1, { H: 4, wall: 0xc3c0b8 }), 600],
  ['ΕΜΠ Θωμαΐδειο', [4169, -415], w(81521588), thomaidio, 800],
  ['ΕΜΠ Αντοχή Υλικών', [3449, -368], r(1225843), materials, 1100],
  ['ΕΜΠ Υδραυλική', [3591, -295], w(81266191), hydraulics, 1000],
  ['ΕΜΠ Λιμενικά Έργα', [3686, -239], w(81249993), harbour, 1000],
  ['ΕΜΠ Ηχοτεχνία', [3472, -441], w(81512357), plain(2, { wall: CREAM, every: 14 }), 800],
  ['ΕΜΠ Αντισεισμική Τεχνολογία', [3495, -475], w(81512359), shed(10, { wall: 0xd6d6cf, ribs: 0x5f7f9c }), 800],
  ['ΕΜΠ Κυλικείο Υλικών', [3528, -343], w(114515122), canteens(0xe9e2cb), 500],
  ['ΕΜΠ Πολιτικοί Μηχανικοί', [3827, -176], w(81512353), civil(2), 1000],
  ['ΕΜΠ Πολιτικοί Μηχανικοί Β', [3852, -202], w(81512360), civil(3), 1000],
  ['ΕΜΠ Πολιτικοί Μηχανικοί Γ', [3855, -129], w(81512354), civil(2), 900],
  ['ΕΜΠ Πολιτικοί Μηχανικοί Δ', [3883, -112], w(81512355), civil(2), 800],
  ['ΕΜΠ Πολιτικοί Μηχανικοί Ε', [3788, -227], w(81512358), civil(1), 800],
  ['ΕΜΠ Αμφιθέατρα Πολιτικών', [3899, -133], w(81512363), shed(6.5, { wall: 0xe9e3d2, ribs: 0xe9e3d2 }), 800],
  ['ΕΜΠ Οπλισμένο Σκυρόδεμα', [3905, -179], w(81512362), concreteLab, 1000],
  ['ΕΜΠ Στάθμευση', [3793, -163], w(85131529), garage, 800],
  ['ΕΜΠ Κυλικείο Πολιτικών', [3890, -94], w(81521591), canteens(0xe9e3d2), 500],
  ['ΕΜΠ Φυλάκιο', [3880, -83], w(629632200), canteens(0xd8d3c6), 500],
  ['ΕΜΠ Κτήριο Λαμπαδάριου', [3970, 35], r(1272971), lampadariou, 1000],
  ['ΕΜΠ Κτήριο Βέη', [3946, -23], ['r8763479', 'w109385886'], veis, 900],
  ['ΕΜΠ Κτήριο Α Αγρονόμων', [4017, 72], w(81266061), buildingA, 800],
  ['ΕΜΠ Παλιές Εστίες', [4108, 181], r(1225930), oldResidences, 2200],
  ['ΕΜΠ Εστίες 1', [3802, -483], w(80761337), diner, 800],
  ['ΕΜΠ Εστίες 2', [3768, -513], w(80760570), residence(3, PINK, ASH, six), 900],
  ['ΕΜΠ Εστίες 3', [3796, -536], w(80760545), residence(4, VIOLET, ASH, six), 900],
  ['ΕΜΠ Εστίες 4', [3824, -559], w(80760566), residence(4, VIOLET, ASH, six), 900],
  ['ΕΜΠ Εστίες 5', [3865, -505], w(80761339), residence(4, PEACH, HAZE, [17, 18, 0, 1]), 900],
  ['ΕΜΠ Εστίες 6', [3874, -475], w(80761338), residence(3, MOSS, 0xd9d3c4, [5, 6, 7, 8, 21, 22, 23]), 900],
  ['ΕΜΠ Εστίες 7', [3921, -505], w(80760576), residence(4, HAZE, 0xd9d3c4, [14, 15, 2, 3]), 900],
  ['ΕΜΠ Εστίες 8', [3916, -536], w(80760550), residence(4, PEACH, ASH, [16, 17, 6, 7]), 900],
  ['ΕΜΠ Εστίες 9', [3892, -561], w(80760560), residence(3, MOSS, HAZE), 900],
  ['ΕΜΠ Εστίες 10', [3908, -607], w(80760555), residence(4, PEACH, ASH, [6, 7, 16, 17]), 900],
  ['ΕΜΠ Εστίες 11', [3895, -637], w(80760542), residence(4, BUFF, ASH, six), 900],
  ['ΕΜΠ Εστίες 12', [3927, -661], w(80760572), residence(4, 0xb39a86, ASH, six), 900],
  ['ΕΜΠ Εστίες 13', [3986, -711], w(81249989), residence(3, BUFF, ASH), 900],
  ['ΕΜΠ Εστίες 14', [4064, -728], w(81249992), residence(3, HAZE, ASH), 900],
  ['ΕΜΠ Εστίες 15', [4075, -707], w(81250009), residence(3, PINK, ASH, [5, 6, 16, 17]), 900],
  ['ΕΜΠ Εστίες 16', [3864, -589], w(80760554), reception, 900],
  ['ΕΜΠ Πύλη Εστιών', [3825, -590], w(80762204), lodge, 700],
  ['ΕΜΠ Κλειστό Γυμναστήριο', [4327, 269], w(81263143), gymnasium, 1000],
  ['ΕΜΠ Παλιό Γυμναστήριο', [4419, 223], w(81521590), shed(9.5, { wall: 0xdad4c4, ribs: 0xb9b3a5, slope: 2.2, dir: 90, roof: 0x9b8f80 }), 900],
  ['ΕΜΠ Λεβητοστάσιο', [4459, 229], w(83938317), boilers, 900],
  ['ΕΜΠ Τρεις Ιεράρχες', [4143, -38], w(84761917), chapel, 700],
  ['ΕΜΠ Πινακίδες', [4000, -300], [], boards, 350],
];
