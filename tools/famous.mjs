// Famous buildings that the map only knows as an outline (the Hilton, Megaro Mousikis, the courts...).
// One table: footprint ids and a recipe. The recipes speak in metres along (u) and out of (v) a facade, and all
// of them end up as the same prisms as the landmarks that mappers modelled themselves.
import fs from 'node:fs';
import * as G from './geo.mjs';
import { MODELLED } from './landmarks.mjs';
import { board, flags, roof, seats, spread } from './stadiums.mjs';
import { ROCKS } from '../src/cities/athens/rocks.js';
import { CENTRE, plaza } from './centre.mjs';
import { CEMETERY } from './cemetery.mjs';
import { ARCHES, CONCRETE, GLASS, GLASSY, LOUVRE, MARBLE, NEO, OFFICE, ROUGH, SLABS, SLOTS, Site, TILES, WHITE, circle, doorway, every, grow, palace, portico, range, rect, wing } from './site.mjs';

// ---------------------------------------------------------------- recipes
/** 1963, by Vourekas, Vassiliadis and Staikos: a curved white slab of balconies above a low base. */
function hilton(S) {
  const base = [[1443.1, -25.4], [1436.8, -51.3], [1433.2, -64.9], [1429.9, -73.9], [1423, -86.6], [1426.4, -89.6], [1427.4, -93.2], [1422.4, -117.1], [1424.7, -117.5], [1418, -152.7], [1408.9, -151.8], [1402.3, -155.7], [1393.7, -144.1], [1370, -117], [1361.9, -120.8], [1347, -106.5],
    [1352.3, -99.1], [1322, -82], [1328.9, -68.7], [1335.8, -43.7], [1370.2, -59.2], [1377, -63.7], [1383.6, -52], [1378.7, -49.9], [1388.8, -12.8], [1392, 1.1], [1407, -2], [1435.4, -8], [1446.3, -10.3]];
  S.prism(grow(base, -1.6), 0, 8.8, GLASSY, { pat: [GLASS, 2.2, 4.4], lit: 0.8 });
  S.prism(grow(base, 0.5), 4.1, 4.9, WHITE);
  S.prism(grow(base, 0.5), 8.4, 9.6, WHITE, { roof: 0xb9b4a8 });
  base.forEach((a, i) => {
    const b = base[(i + 1) % base.length], F = S.face(a, b, [1398, -70]);
    if (F.L < 9) return;
    const n = Math.max(1, Math.round((F.L - 1) / 5.4));
    F.fins(0.5, F.L - 0.5, n, 0.42, -0.7, -0.1, 0, 8.5, WHITE);
  });
  // the tower: a piece of a ring, its hollow side to the west
  const A = [1446.3, -10.3], M = [1433.2, -64.9], B = [1408, -107], [cx, cz, R] = (() => {
    const d = 2 * (A[0] * (M[1] - B[1]) + M[0] * (B[1] - A[1]) + B[0] * (A[1] - M[1])), q = (p) => p[0] ** 2 + p[1] ** 2;
    const x = (q(A) * (M[1] - B[1]) + q(M) * (B[1] - A[1]) + q(B) * (A[1] - M[1])) / d, z = (q(A) * (B[0] - M[0]) + q(M) * (A[0] - B[0]) + q(B) * (M[0] - A[0])) / d;
    return [x, z, Math.hypot(A[0] - x, A[1] - z)];
  })();
  const t0 = Math.atan2(A[1] - cz, A[0] - cx), t1 = Math.atan2(B[1] - cz, B[0] - cx), N = 24, D = 18, F0 = 9.6, H = 3.15, floors = 11, top = F0 + H * floors;
  const P = (k, r) => [cx + Math.cos(t0 + ((t1 - t0) * k) / N) * r, cz + Math.sin(t0 + ((t1 - t0) * k) / N) * r];
  const arc = (r0, r1, k0 = 0, k1 = N) => [...every(k0, 1, k1 - k0 + 1).map((k) => P(k, r0)), ...every(k0, 1, k1 - k0 + 1).reverse().map((k) => P(k, r1))];
  S.prism(arc(R - 1.7, R - D + 1.7), F0, top + 0.2, 0x2c363d, { pat: [GLASS, 2.2, H], lit: 0.45 });
  for (let f = 0; f < floors; f++) S.prism(arc(R, R - D), F0 + f * H - (f ? 0 : 0.3), F0 + f * H + 1.12, WHITE, { flood: 0.42 });
  S.prism(arc(R + 0.15, R - D - 0.15), top, top + 0.9, WHITE, { roof: 0xc4bfb4, flood: 0.42 });
  for (let k = 1; k < N; k++) for (const [r0, r1] of [[R + 0.3, R - 1.7], [R - D + 1.7, R - D - 0.3]]) {
    const F = S.face(P(k, r0), P(k, r1), P(k + 1, R - D / 2));
    F.box(0, F.L, -0.16, 0.16, F0, top + 0.5, WHITE, { flood: 0.42 });
  }
  // blind end walls, taller than the rest, between two dark strips; the north one carries the big incised drawing
  for (const [k, inn] of [[0, 1], [N, N - 1]]) {
    const E = S.face(P(k, R), P(k, R - D), P(inn, R - D / 2));
    E.box(0.1, D - 0.1, -1, 0.35, F0 - 0.4, top + 0.9, 0x34423c);
    E.box(1.5, D - 1.5, -1.6, 0.9, 0, top + 5.2, WHITE, { pat: [SLABS, 2.4, H], flood: 0.6 });
    if (k !== N) continue;
    const cut = (u0, u1, y0, y1) => E.box(u0, u1, 0.88, 0.95, y0, y1, 0x8d8a83, { flood: 0.3 });
    // tall standing figures between waves, reduced to their lines
    for (const [u, y0, y1] of [[3, 13, 41], [4.4, 16, 38], [5.2, 24, 45], [7.1, 12, 30], [7.9, 20, 43], [9.4, 14, 40], [10.3, 27, 46], [11.6, 12, 33], [12.8, 18, 44], [14.2, 13, 37], [15, 25, 42]]) cut(u - 0.09, u + 0.09, y0, y1);
    for (const [u0, u1, y] of [[3, 5.2, 41], [3, 7.1, 30], [4.4, 7.9, 24], [5.2, 9.4, 40], [7.1, 10.3, 35.5], [7.9, 11.6, 20], [9.4, 12.8, 27], [10.3, 14.2, 37], [11.6, 15, 31.5], [2.4, 6, 17], [12, 15.6, 16], [6, 12, 13.2], [6.4, 11.8, 43.4]]) cut(u0, u1, y - 0.09, y + 0.09);
  }
  // roof terrace under a thin slab, and the louvred box with the name on it
  S.prism(arc(R - 4.4, R - D + 4.4, 1, N - 1), top + 0.9, top + 3.9, 0x2c363d, { pat: [GLASS, 2.2, 3], lit: 0.9 });
  S.prism(arc(R - 1.4, R - D + 1.4, 1, N - 1), top + 3.9, top + 4.5, WHITE, { roof: 0xc4bfb4 });
  S.prism(arc(R - 5, R - D + 5, 15, 22), top + 4.5, top + 11.5, 0xe9e7e0, { pat: [LOUVRE, 4, 0.55], flood: 0.7 });
  for (const [r, inn] of [[R - 5, R - 9], [R - D + 5, R - 9]]) {
    const F = S.face(P(16.5, r), P(20.5, r), P(18.5, inn));
    F.box(-1, F.L + 1, -0.6, 0.45, top + 6, top + 10, 0x1f3d74);
    F.sign('HILTON', F.L / 2, 0.45, top + 8, 2.7, 0xffffff, { glow: 1 });
  }
  // the lower wing to the north-east
  const w = [[1426.9, -95.1], [1418, -151.5], [1403.5, -149], [1411.5, -98]];
  S.prism(w, 0, 30, 0x9fb0bb, { pat: [OFFICE, 3, 3.3], roof: 0x9a9a96 });
  for (const F of S.faces(w)) if (F.L > 20) F.slabs(0, F.L, every(9.4, 3.3, 7), 0.5, -0.2, 0.7, 0xdfe3e4);
}

/** 1991, by Skroubelos and Keilholz: white marble, a row of tall piers with the lit foyers behind. */
function megaro(S) {
  const q = [[1751, -625.9], [1705.2, -566.8], [1645, -613.1], [1690.9, -672.2]], [F, E, B, W] = S.faces(q), L = F.L;
  F.box(0, L, -75.5, -5, 0, 19.2, MARBLE, { pat: [SLABS, 1.8, 1.2], roof: 0xbdb8ac, flood: 0.2 });
  F.box(6, L - 6, -5.2, -4.2, 0.9, 18, 0x33302a, { pat: [GLASS, 2.35, 4.3], lit: 1 });
  F.box(4.5, L - 4.5, -5, 0.5, 0, 0.95, MARBLE);
  for (const [a, b] of [[0, 6.2], [L - 6.2, L]]) F.box(a, b, -5, 0.2, 0, 19.2, MARBLE, { pat: [SLABS, 1.8, 1.2], flood: 0.28 });
  F.fins(10.4, L - 10.4, 14, 1.05, -3.6, 0, 0.9, 18, MARBLE, { flood: 0.42 });
  F.box(0, L, -5, 0.45, 17.6, 20.6, MARBLE, { roof: 0xbdb8ac, flood: 0.32 });
  F.slabs(6.2, L - 6.2, [9.1], 0.4, -4.4, -3.2, MARBLE);
  F.steps(8, L - 8, 0.5, 6, 0xe3ddd0);
  F.sign('ΜΕΓΑΡΟ ΜΟΥΣΙΚΗΣ ΑΘΗΝΩΝ', L / 2, 0.45, 19.1, 1.5, 0x4a4238, { glow: 0.5 });
  // this season's banners between the piers
  for (const [k, col] of [[1, 0x9c1f2e], [2, 0x1c3f6e], [11, 0xc98a1e], [12, 0x5b2a62]]) {
    const u = 10.4 + ((L - 20.8) * (k + 0.5)) / 14;
    F.box(u - 1.1, u + 1.1, -1, -0.92, 5.2, 16.2, col, { flood: 0.8 });
  }
  for (const G2 of [E, W]) {
    G2.box(G2 === E ? 16 : 14, G2.L - 12, 0, 0.35, 3.6, 5.4, 0x2a3138, { pat: [GLASS, 2, 1.8] });
    G2.fins(20, G2.L - 14, 9, 0.7, 0, 0.7, 0, 19.2, MARBLE, { flood: 0.45 });
  }
  // the hall itself and the stage tower behind
  F.box(13, L - 13, -48, -14, 19.2, 25.5, MARBLE, { pat: [SLABS, 1.8, 1.2], roof: 0xbdb8ac });
  F.box(20, L - 20, -66, -46, 19.2, 31, 0xe6e0d2, { pat: [SLABS, 1.8, 1.2], roof: 0xbdb8ac });
}

/** The Supreme Court on Alexandras and the Court of Appeal behind it. */
function pagos(S) {
  const F = S.face([1546.8, -1452.6], [1640.6, -1429], [1585, -1470]), L = F.L;
  // behind the frame: glass, and a wing sticking out on the left
  F.box(0, L, -40.5, -3.4, 0, 19.5, 0x2f3d46, { pat: [GLASS, 2.4, 3.6], roof: 0xb4afa3, lit: 0.5 });
  F.box(-17.2, 0.2, -24.7, -1, 0, 17, MARBLE, { pat: [OFFICE, 3.4, 4.2], roof: 0xb4afa3 });
  F.box(0, L, -40.7, -3.2, 18.4, 22, MARBLE, { pat: [SLABS, 2.4, 1.2], roof: 0xb4afa3, flood: 0.5 });
  F.box(0, 5, -40.6, 0, 0, 22, MARBLE, { pat: [SLABS, 1.6, 1.1], flood: 0.5 });
  F.box(L - 5, L, -40.6, 0, 0, 22, MARBLE, { pat: [SLABS, 1.6, 1.1], flood: 0.5 });
  const n = 9, u0 = 5, u1 = L - 5, bay = (u1 - u0) / n;
  F.fins(u0 + bay, u1 - bay, n - 2, 1.5, -3.4, 0, 0, 18.6, MARBLE, { flood: 0.75 });
  F.box(0, L, -4, 0.5, 18.2, 22.4, MARBLE, { pat: [SLABS, 2.4, 2.1], roof: 0xb4afa3, flood: 0.6 });
  for (let k = 0; k < n; k++) {
    const a = u0 + bay * k + (k ? 0.75 : 0), b = u0 + bay * (k + 1) - (k < n - 1 ? 0.75 : 0);
    F.fins(a + (b - a) / 3, b - (b - a) / 3, 1, 0.3, -3.4, -2, 5.6, 18.4, WHITE);
    F.slabs(a, b, [9.6, 13.9], 0.5, -3.4, -2, WHITE);
  }
  // the balcony over the entrances, with the name of the house
  F.box(8, L - 8, -3.4, 2.6, 4.5, 5.7, MARBLE, { roof: 0xb4afa3, flood: 0.7 });
  F.sign('ΘΕΜΙΔΟΣ ΜΕΛΑΘΡΟΝ', L / 2, 2.6, 5.1, 0.95, 0x3d362c, { serif: 1, glow: 0.4 });
  F.sign('ΑΡΕΙΟΣ ΠΑΓΟΣ', L / 2, 0.5, 20.4, 2, 0x3d362c, { serif: 1, glow: 0.5 });
  F.box(5, L - 5, -3.6, -3.3, 0.8, 4.5, 0x231f1b, { pat: [GLASS, 1.6, 3.7], lit: 1 });
  F.box(3, L - 3, -3.4, 1.4, 0, 0.8, MARBLE);
  S.block(F.quad(0, L, -4, 1.4));
  F.steps(14, L - 14, 1.4, 5, 0xe0d9ca);
  for (const u of [10, L - 10]) F.box(u - 1.6, u + 1.6, 2.4, 5.6, 0, 1.2, MARBLE); // plinths beside the stairs

  // Court of Appeal: a concrete grid two floors high, blue glass in every field
  const ring = [[1640.9, -1470.8], [1660.4, -1465.9], [1672.2, -1512.1], [1650.6, -1517.6], [1611.3, -1527.6], [1571, -1537.8], [1541.5, -1545], [1529.8, -1498.8], [1551.4, -1493.4]], yard = (x, z) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => [x + p * 7 * 0.969 + q * 7 * 0.245, z - p * 7 * 0.245 + q * 7 * 0.969]);
  const holes = [[1560, -1519], [1590, -1511.5], [1620, -1504], [1648, -1492]].map(([x, z]) => yard(x, z));
  S.prism(grow(ring, -1.1), 0, 25, 0x2a3b48, { pat: [GLASS, 1.9, 3.5], roof: 0xa8a396, holes, lit: 0.35 });
  S.prism(ring, 24.4, 26.6, CONCRETE, { roof: 0xa8a396, holes: [grow(ring, -1.4)] });
  ring.forEach((a, i) => {
    const E = S.face(a, ring[(i + 1) % ring.length], [1600, -1505]);
    if (E.L < 12) return;
    const m = Math.round(E.L / 6.2);
    E.fins(0.6, E.L - 0.6, m, 0.9, -1.2, 0.35, 0, 25, CONCRETE);
    E.slabs(0, E.L, [3.4, 10.4, 17.4], 0.9, -1.2, 0.2, CONCRETE);
  });
  const R = S.face([1672.2, -1512.1], [1660.4, -1465.9], [1600, -1505]);
  R.box(R.L - 14, R.L - 2, -1, 0.8, 0, 7.5, MARBLE, { pat: [SLABS, 1.5, 1] });
  R.sign('ΕΦΕΤΕΙΟ ΑΘΗΝΩΝ', R.L - 8, 0.8, 5.6, 1.1, 0x3d362c, { serif: 1, glow: 0.4 });
}

/** The courts of the former Evelpidon cadet school. */
function evelpidon(S) {
  const six = [[691.4, -2222.4], [710.6, -2230], [734.2, -2170.9], [715, -2163.3]], nine = [[728.6, -2235.6], [749.3, -2243.7], [771.2, -2187.7], [750.6, -2179.7]], eight = [[694.4, -2242.1], [698, -2233], [730.7, -2246.1], [727.1, -2255]];
  for (const [q, doors] of [[six, [1, 3]], [nine, [1, 3]], [eight, [1]]]) {
    wing(S, q, q === eight ? { h: 9.6, floors: 2, roof: 2.4, settle: 1 } : { settle: 1 });
    const F = S.faces(q);
    for (const k of doors) {
      const long = F[k], m = long.L / 2;
      if (q !== eight) {
        // the middle steps forward and carries its own gable
        long.box(m - 6.5, m + 6.5, -0.4, 0.7, 1.1, 14.3, 0xe5bb5e, { pat: [NEO, 3.25, 4.37], from: 1.1 });
        for (const u of [m - 6.5, m + 5.5]) long.box(u, u + 1, -0.4, 0.86, 1.1, 14.3, WHITE);
        long.box(m - 7, m + 7, -0.4, 1.3, 13.7, 14.6, WHITE);
        long.pediment(m - 7, m + 7, -6, 1.3, 14.6, 3, WHITE, 0xe5bb5e);
        const D = S.face(long.at(0, 0.7), long.at(long.L, 0.7), long.at(m, -10));
        doorway(D, m);
        D.sign('ΔΙΚΑΣΤΗΡΙΑ', m, 0.62, 13.9 + 0.25, 0.62, 0x3d362c, { serif: 1 });
      } else doorway(long, m, { w: 3.8, h: 4.4, steps: 4 });
    }
  }
  const two = { h: 10.2, floors: 2, roof: 2.6 };
  const A = S.face([786.8, -2191.7], [801.7, -2197.7], [785, -2210]), B = S.face([775.3, -2160.7], [812.1, -2176], [788, -2173]), C = S.face([736.8, -2254.2], [773, -2265.5], [750, -2270]), D = S.face([813.6, -2240.2], [859.5, -2258.7], [828, -2270]);
  // the smaller houses stand in groups, each group level
  const groups = new Map([A, B, C, D].map((F) => [F, [F.at(0, 0), F.at(F.L, 0), F.at(F.L / 2, -8), F.at(F.L / 2, 3)]]));
  const flip = (F, u0, u1, v0, v1) => F.quad(u0, u1, -v0, -v1);
  for (const [F, u0, u1, v0, v1] of [[A, 0, 16.1, 0, 14], [A, 3.6, 22, 12.6, 31.4], [B, 0, 39.9, 0, 9.6], [B, 0, 8.7, 9, 15], [B, 29.5, 39.8, 9, 14.6], [C, 0, 10.8, 0, 14.8], [C, 10.4, 29, 3.2, 12], [C, 28.8, 37.6, 0.4, 16.5], [D, 0, 17.3, 0, 42.7], [D, 32.6, 49.6, 0, 41.2], [D, 17, 33, 11.7, 25.6]]) S.settle(groups.get(F), 0.5), wing(S, flip(F, u0, u1, v0, v1), two);
  S.settle(groups.get(B), 0.5);
  doorway(B, 20, { w: 3.8, h: 4.4, steps: 4 });
  S.settle(groups.get(A), 0.5);
  doorway(A, 8, { w: 3.8, h: 4.4, steps: 4 });
  // the prefabricated court rooms at the back
  const pre = [[826.9, -2189.7], [871.7, -2207.3], [876.7, -2194.8], [831.9, -2177.2]];
  S.settle(pre);
  S.prism(pre, 0, 4.2, 0xd6d6d0, { pat: [OFFICE, 2.4, 4], roof: 0x9fa3a2 });
}

function grandeBretagne(S, own) {
  const [gb, kg, annexe] = own.map((b) => b.rings[0]);
  palace(S, gb, { h: 29.5, floors: 8, wall: 0xefe6d2, bay: 3.5, attic: 3.6, balconies: [1, 2, 4, 6], ground: 1, shade: 0x233a6b, flood: 0.7, cornice: 1.3 });
  palace(S, kg, { h: 28, floors: 8, wall: 0xe9ddc4, bay: 3.2, attic: 3.2, balconies: [2, 3, 4, 5], ground: 1, shade: 0x6b2330, flood: 0.6 });
  plaza(S, annexe);
  const F = S.face([23.3, -79.4], [66.6, -71.3], [45, -110]);
  F.sign('HOTEL GRANDE BRETAGNE', F.L / 2, 0.16, 30.3, 1.15, 0x8a6a2c, { serif: 1, glow: 1 });
  for (const u of range(4, F.L - 4, 7)) { // flags over the entrance side
    F.box(u - 0.04, u + 0.04, -0.3, -0.22, 30.6, 34.4, 0xd8d8d4);
    F.box(u + 0.04, u + 1.7, -0.28, -0.24, 33.2, 34.3, 0x2f62ae);
    F.box(u + 0.04, u + 1.7, -0.285, -0.235, 33.6, 33.85, 0xf4f4f0);
  }
}

/** Lange and Ziller, 1889: a long portico of square piers before a red wall, four Ionic columns in the middle. */
function museum(S, own) {
  const [ring, ...yards] = own[0].rings, wall = 0xe9d3a0, F = S.face([-241.3, -1567.2], [-260.7, -1466.7], [-190, -1510]), L = F.L, m = L / 2;
  S.prism(grow(ring, -0.05), 1.2, 9.6, wall, { pat: [NEO, 4.4, 8.4], roof: 0xb07a5c, holes: yards });
  S.prism(grow(ring, 0.15), 0, 1.25, 0xd8d2c4, { holes: yards });
  S.prism(grow(ring, 0.5), 9.2, 10.2, WHITE, { roof: 0xb07a5c, holes: yards });
  // west front: colonnades left and right with the dark red wall behind, closed pavilions at the ends
  F.box(0, L, -0.4, 4.2, 0, 1.2, MARBLE);
  for (const [a, b] of [[10.5, m - 9], [m + 9, L - 10.5]]) {
    F.box(a, b, 0, 0.12, 1.2, 8.8, 0x7c2b22);
    F.box(a, b, -0.5, 4.1, 8.4, 10.1, MARBLE, { flood: 0.7 });
    F.fins(a + 0.4, b - 0.4, 9, 0.75, 3.2, 3.95, 1.2, 8.4, WHITE, { flood: 0.8 });
    F.slabs(a, b, [10.1], 0.7, 3.7, 4, WHITE);
  }
  for (const [a, b] of [[0, 10.5], [L - 10.5, L]]) {
    F.box(a, b, -1, 4.6, 1.2, 10.3, wall, { pat: [NEO, 3.5, 9], from: 1.2, roof: 0xb07a5c });
    for (const u of [a, b - 1]) F.box(u, u + 1, 4.5, 4.85, 1.2, 9.6, WHITE);
    F.box(a - 0.4, b + 0.4, -1, 5.1, 9.6, 10.6, WHITE);
    F.pediment(a - 0.4, b + 0.4, -3, 5.1, 10.6, 2.2, WHITE, wall);
  }
  F.box(m - 9, m + 9, -6, 2.4, 1.2, 12.4, wall, { roof: 0xb07a5c });
  F.box(m - 6.2, m + 6.2, 2.38, 2.44, 1.2, 9.4, 0x5d211b);
  for (const u of [m - 9, m - 7.2, m + 6.2, m + 8]) F.box(u, u + 1, 2.3, 6.6, 1.2, 10.2, MARBLE);
  F.columns(range(m - 4.6, m + 4.6, 4), 6, 0.52, 1.6, 10, MARBLE, 14);
  F.box(m - 9.6, m + 9.6, 2, 7.2, 10, 11.8, MARBLE, { flood: 0.8 });
  F.box(m - 9.2, m + 9.2, 1.4, 6.6, 11.8, 13, WHITE);
  F.box(m - 9.6, m + 9.6, 2, 8, 0, 1.6, MARBLE);
  F.steps(m - 9.6, m + 9.6, 8, 9, MARBLE, 0.17, 0.42);
  S.block(F.quad(0, L, -1, 5));
  S.block(F.quad(m - 9.6, m + 9.6, 0, 10));
  F.sign('ΕΘΝΙΚΟΝ ΑΡΧΑΙΟΛΟΓΙΚΟΝ ΜΟΥΣΕΙΟΝ', m, 7.2, 10.95, 0.75, 0x6b4a2a, { serif: 1, glow: 0.4 });
  for (const u of [m - 8.6, m - 3, m + 3, m + 8.6]) { // four gods on the roof
    F.box(u - 0.45, u + 0.45, 5.4, 6.3, 13, 13.5, WHITE);
    F.columns([u], 5.85, 0.36, 13.4, 15.6, WHITE, 8);
  }
}

function evangelismos(S, own) {
  const [old, pateras, ahepa] = own;
  S.settle(old.rings[0], 0.12);
  palace(S, old.rings[0], { h: 21.6, floors: 5, wall: 0xeadcb8, bay: 3.5, holes: old.rings.slice(1), roof: 0xa8583a, flood: 0.4 });
  S.settle([...pateras.rings[0], ...ahepa.rings[0]], 0.3);
  for (const b of [pateras, ahepa]) {
    const r = b.rings[0];
    S.prism(grow(r, -0.9), 0, 37.4, 0x39454c, { pat: [GLASS, 1.8, 3.35], lit: 0.75 });
    for (let f = 0; f <= 11; f++) S.prism(r, f * 3.35 + (f ? -0.15 : 0), f * 3.35 + (f === 11 ? 1 : 1.15), 0xeeeae0, { roof: 0xb8b4aa });
    for (const F of S.around(r)) {
      if (F.L > 9) F.fins(0.4, F.L - 0.4, Math.round(F.L / 7.2), 0.55, -1, 0.12, 0, 37.4, 0xe3dfd4);
      else F.box(0, F.L, -0.95, 0.02, 0, 37.8, 0xeeeae0);
    }
  }
  const c = (p) => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]), P = pateras.rings[0], A = ahepa.rings[0];
  for (const [r, a, b, v] of [[P, [1029.8, -276], [1105.6, -298.3], 0], [A, [1138.4, -279.3], [1205.5, -299], 0], [A, [1207.3, -319.1], [1176.5, -310], 0], [P, [1079.8, -262.5], [1037.6, -250.1], 0]]) {
    const F = S.face(a, b, c(r));
    F.box(F.L / 2 - 11, F.L / 2 + 11, -6, v + 0.1, 38.4, 42, 0xf4f2ec);
    F.sign('Ο ΕΥΑΓΓΕΛΙΣΜΟΣ', F.L / 2 + 1.6, 0.1, 40.2, 2, 0x1d4f94, { glow: 1 });
    for (const [w, h] of [[2.2, 0.75], [0.75, 2.2]]) F.box(F.L / 2 - 9.2 - w / 2, F.L / 2 - 9.2 + w / 2, 0.1, 0.22, 40.2 - h / 2, 40.2 + h / 2, 0xc62828, { flood: 1 });
  }
}

/** Walter Gropius, 1961: glass floors hung inside a ring of white columns under one wide roof. */
function embassy(S) {
  const q = [[1747.8, -731], [1798.6, -691.9], [1838, -742.5], [1787.1, -781.7]], court = grow(q, -23);
  S.prism(grow(q, 5), 0, 1.2, 0xd9d3c4);
  S.block(grow(q, 5));
  S.prism(grow(q, 2), 1.2, 1.9, MARBLE);
  S.prism(grow(q, -9), 1.9, 5.4, 0x20262b, { pat: [GLASS, 2.4, 3.5], lit: 0.7, holes: [court] });
  S.prism(grow(q, -4), 5.4, 6, WHITE, { holes: [court] });
  S.prism(grow(q, -4.2), 6, 13.6, 0x20384c, { pat: [GLASS, 1.55, 3.8], lit: 0.55, holes: [court] });
  S.prism(grow(q, -4.05), 9.6, 10, 0xb9c0c4, { holes: [court] });
  S.prism(grow(q, 0.6), 14.3, 15.9, WHITE, { roof: 0xe2ded4, holes: [court], flood: 0.7 });
  S.prism(grow(q, -5), 13.6, 14.4, 0x2a2f33, { holes: [court] });
  for (const F of S.faces(q)) {
    F.fins(0.6, F.L - 0.6, 8, 0.62, -0.9, -0.28, 1.9, 14.3, WHITE, { flood: 0.9 });
    F.steps(F.L / 2 - 12, F.L / 2 + 12, 2, 8, MARBLE);
  }
}

function towers(S) {
  const skin = (ring, top, base) => {
    S.prism(grow(ring, -0.5), 0, top, 0x141a20, { pat: [GLASS, 1.35, 3.6], lit: 0.45 });
    S.prism(ring, 0, 1.1, 0x55585a);
    for (const y of every(base, 3.6, Math.floor((top - base) / 3.6))) S.prism(grow(ring, -0.32), y - 0.35, y + 0.35, 0x3a4147);
    S.prism(grow(ring, 0.25), base - 1.2, base, WHITE, { flood: 0.5 });
    S.prism(grow(ring, 0.3), top - 3.4, top + 0.6, WHITE, { roof: 0x8d8d8a, flood: 0.8 });
    for (const F of S.around(ring)) {
      if (F.L < 1.5) continue;
      const n = Math.max(1, Math.round(F.L / 1.4));
      F.fins(0, F.L, n, 0.34, -0.5, 0.18, base, top - 3.2, WHITE, { flood: 0.4 });
      F.fins(0, F.L, Math.max(1, Math.round(F.L / 5.6)), 0.8, -0.5, 0.25, 0, base, WHITE);
    }
  };
  const one = [[2259.4, -1032.6], [2277.9, -1041.3], [2284.3, -1027.9], [2291.7, -1031.4], [2310.1, -992.7], [2284.2, -980.5], [2280.1, -989.2]];
  const two = [[2269.2, -987.5], [2274.5, -975.1], [2260.8, -968.5], [2250.6, -955.6], [2239.7, -964.7], [2252.1, -979.5]];
  skin(one, 103, 11);
  skin(two, 62, 9);
  S.prism(grow(one, -7), 103.6, 107.5, 0xc9c9c4, { pat: [LOUVRE, 4, 0.5] });
}

function gada(S) {
  const q = [[1908, -1364.6], [1846.4, -1378.1], [1855.2, -1417.7], [1916.7, -1404.2]], low = [[1842.3, -1359.9], [1903.9, -1346.5], [1908, -1364.6], [1846.4, -1378.1]], top = 48;
  S.prism(grow(q, -1.4), 0, top, 0x232a30, { pat: [GLASS, 1.8, 3.3], lit: 0.6 });
  S.prism(low, 0, 7.4, 0x3a4046, { pat: [LOUVRE, 4, 0.5], roof: 0xa9a59a });
  S.prism(grow(low, 0.4), 6.6, 7.6, CONCRETE, { roof: 0xa9a59a });
  for (const y of every(7.6, 3.3, 13)) S.prism(q, y - 0.3, y + 0.55, 0xe6e2d8);
  S.prism(grow(q, 0.1), top - 1.6, top + 1, 0xece8de, { roof: 0xa9a59a, flood: 0.4 });
  S.prism(grow(q, -10), top + 1, top + 5, CONCRETE);
  for (const F of S.faces(q)) F.fins(0.2, F.L - 0.2, Math.round(F.L / 1.9), 0.28, -1.35, 0.05, 7.4, top - 1.2, 0xe6e2d8);
  const F = S.face(low[0], low[1], [1880, -1385]), T = S.face(q[0], q[1], [1880, -1390]);
  F.box(8, F.L - 8, 0, 0.5, 4.6, 7.4, 0x1c2f55);
  F.sign('ΕΛΛΗΝΙΚΗ ΑΣΤΥΝΟΜΙΑ', F.L / 2, 0.5, 6.4, 1.05, 0xf4f4f0, { glow: 1 });
  F.sign('ΓΕΝΙΚΗ ΑΣΤΥΝΟΜΙΚΗ ΔΙΕΥΘΥΝΣΗ ΑΤΤΙΚΗΣ', F.L / 2, 0.5, 5.15, 0.62, 0xf4f4f0, { glow: 1 });
  T.sign('Γ.Α.Δ.Α.', T.L / 2, 0.1, top - 0.3, 1.6, 0x1c2f55, { glow: 0.6 });
}

/** The marble stadium: long rows of seats bent into a hairpin round the dark track. */
function kallimarmaro(S) {
  S.y = Math.max(...range(-20, 184, 24).map((t) => S.H(591.2 - 0.5165 * t, 862.6 - 0.8563 * t))) + 0.3; // the track lies clear of the ground
  const C = [591.2, 862.6], d = [-0.5165, -0.8563], n = [d[1], -d[0]], far = 187;
  const U = (r) => [
    [C[0] + d[0] * far + n[0] * r, C[1] + d[1] * far + n[1] * r],
    ...range(0, Math.PI, 19).map((a) => [C[0] + (n[0] * Math.cos(a) - d[0] * Math.sin(a)) * r, C[1] + (n[1] * Math.cos(a) - d[1] * Math.sin(a)) * r]),
    [C[0] + d[0] * far - n[0] * r, C[1] + d[1] * far - n[1] * r]];
  const band = (a, b) => [...U(a), ...U(b).reverse()], M = 0xf3eee2;
  S.prism(U(18.2), -0.2, 0.12, 0x3b3a3a);
  S.prism(band(18.2, 21), -0.2, 1.5, M);
  for (let k = 0; k < 24; k++) {
    const r = 21 + k * 1.62 + (k > 11 ? 1.4 : 0), y = 1.5 + (k + 1) * 0.72;
    S.prism(band(r, r + 1.7 + (k === 11 ? 1.4 : 0)), k > 3 ? y - 1.6 : -0.5, y, M, { flood: 0.55, roof: k % 2 ? 0xf6f2e8 : 0xeae4d6 });
  }
  S.prism(band(61.2, 62.6), -2, 20.4, M, { flood: 0.4 });
  // stairways between the blocks of seats
  for (const s of [1, -1]) for (const t of range(14, far - 12, 9)) for (let k = 0; k < 12; k++) {
    const r = 21 + k * 3.24 + (k > 5 ? 1.4 : 0), at = (tt, rr) => [C[0] + d[0] * tt + n[0] * rr * s, C[1] + d[1] * tt + n[1] * rr * s];
    S.prism([at(t - 0.5, r), at(t + 0.5, r), at(t + 0.5, r + 3.3), at(t - 0.5, r + 3.3)], 1.5 + (2 * k + 2) * 0.72 - 0.4, 1.5 + (2 * k + 2) * 0.72 + 0.04, 0xcfc7b6);
  }
  // the ends of the two arms, towards the avenue, and the row of columns between them
  for (const s of [1, -1]) {
    const at = (tt, rr) => [C[0] + d[0] * tt + n[0] * rr * s, C[1] + d[1] * tt + n[1] * rr * s];
    const W = S.face(at(far + 0.4, 20), at(far + 0.4, 62.6), C), o = { pat: [SLABS, 1.8, 0.8], flood: 0.6 };
    W.slope(0, W.L, -0.8, 1, -1, 3.2, 21.4, M, o);
    W.slope(0, W.L, -1, 1.25, 2.4, 3.4, 21.9, 0xfaf6ec, { flood: 0.7 });
    W.box(-3, 0.2, -1, 1.4, -1, 5, M, o);
    W.box(-3.3, 0.5, -1.3, 1.7, 5, 5.5, 0xfaf6ec, { flood: 0.8 });
    W.box(W.L - 3, W.L + 0.6, -1.4, 1.6, -1, 23.2, M, o);
  }
  const E = S.face(U(20)[0], U(20)[20], C);
  E.columns(range(3, E.L - 3, 8), 9, 0.42, 0.2, 6.6, M, 12);
  S.block(E.quad(-44, E.L + 44, -4, 9.5));
  E.box(1.5, E.L - 1.5, 8.4, 9.6, 6.6, 7.5, M, { flood: 0.8 });
}

/** Two sisters by Ziller, either side of Athinas street, looking on to Omonoia. */
function omonoia(S, own) {
  const [bag, alex] = own.map((b) => b.rings[0]);
  for (const [r, name, a, b, wall] of [[bag, 'ΜΠΑΓΚΕΙΟΝ', [-598, -899.7], [-571.4, -894.6], 0xe6cfa4], [alex, 'ΜΕΓΑΣ ΑΛΕΞΑΝΔΡΟΣ', [-651.6, -910], [-617, -903.2], 0xe3cba6]]) {
    palace(S, r, { h: 19.6, floors: 4, wall, bay: 3.3, ground: 1, balconies: [1, 2, 3], cornice: 1.2, flood: 0.75, attic: 0 });
    const F = S.face(a, b, r.reduce((c, p) => [c[0] + p[0] / r.length, c[1] + p[1] / r.length], [0, 0])), m = F.L / 2;
    F.box(m - 6.5, m + 6.5, -0.8, 0.35, 19.6, 22.6, WHITE, { flood: 0.8 });
    F.pediment(m - 7, m + 7, -1.6, 0.6, 22.6, 2.4, WHITE, wall);
    F.sign(name, m, 0.35, 21.2, name.length > 10 ? 1 : 1.5, 0x4a3420, { serif: 1, glow: 0.7 });
    for (const u of range(1, F.L - 1, 7)) F.columns([u], -0.1, 0.34, 20.7, 22.4, WHITE, 8); // urns along the balustrade
  }
}

function larissa(S) {
  const wall = 0xeedfb6, A = [-1207.3, -1909.7], B = [-1225.4, -1818.2], F = S.face(A, B, [-1230, -1866]), L = F.L, W = 13.6;
  const q = (u0, u1, v0, v1) => F.quad(u0, u1, v0, v1);
  wing(S, q(4, L - 4, -W + 1, -0.6), { h: 6.4, floors: 1, wall, roof: 2.6 });
  wing(S, q(0, 13, -W, 0.4), { h: 8.2, floors: 1, wall, roof: 2.8, bay: 3.6 });
  wing(S, q(L - 13, L, -W, 0.4), { h: 8.2, floors: 1, wall, roof: 2.8, bay: 3.6 });
  wing(S, q(L / 2 - 13, L / 2 + 13, -W - 0.4, 0.8), { h: 11.4, floors: 2, wall, roof: 3.4 });
  // the clock gable over the doors, and the canopy
  F.box(L / 2 - 4.2, L / 2 + 4.2, -1, 1.3, 0, 13.4, wall, { pat: [NEO, 2.8, 5.6] });
  F.pediment(L / 2 - 4.7, L / 2 + 4.7, -4, 1.6, 13.4, 2.2, WHITE, wall);
  for (const [r, col, v] of [[0.95, 0x3d362c, 1.36], [0.82, 0xf6f4ee, 1.4]]) for (let k = -4; k <= 4; k++) { const y = (k / 4.5) * r, w = Math.sqrt(r * r - y * y); F.box(L / 2 - w, L / 2 + w, 1.2, v, 12.3 + y - r / 9, 12.3 + y + r / 9, col, { flood: 0.9 }); }
  F.box(L / 2 - 0.05, L / 2 + 0.05, 1.3, 1.44, 12.3, 12.95, 0x1c1c1c);
  F.box(L / 2, L / 2 + 0.45, 1.3, 1.44, 12.25, 12.35, 0x1c1c1c);
  F.box(L / 2 - 12, L / 2 + 12, 0.8, 5, 4.4, 4.7, 0x5b3a2a);
  F.fins(L / 2 - 11.5, L / 2 + 11.5, 6, 0.2, 4.4, 4.6, 0, 4.4, 0x2f3b34);
  F.sign('ΣΤΑΘΜΟΣ ΛΑΡΙΣΗΣ', L / 2, 5, 4.95, 0.62, 0x1c3f6e, { glow: 1 });
  F.sign('ΑΘΗΝΑΙ', L / 2, 1.3, 10.4, 0.8, 0x3d362c, { serif: 1, glow: 0.4 });
}

/** The old ground of ΠΑΝΑΘΗΝΑΪΚΟΣ on Alexandras, from photographs (Wikimedia Commons): white walls with green panels above them and green gates, roofs of light sheets on green steel, solid green walls round the ends, green seats with white blocks, four light masts. */
function leoforos(S) {
  const GREEN = 0x1a7440, DARK = 0x125a31, PALE = 0xf0eee6, h = 14.6, seat = (k) => (k % 4 === 1 ? PALE : GREEN);
  const N = S.face([1673, -1360.8], [1765.3, -1339.2], [1700, -1300]), Z = S.face([1645.5, -1253.6], [1737.6, -1231.9], [1700, -1300]);
  S.flood = 0.5;
  for (const F of [N, Z]) {
    F.box(0, F.L, -0.8, 0, 0, 8.4, PALE, { pat: [SLABS, 4.7, 4.2] }), F.box(0, F.L, -0.8, 0.1, 8.4, h, GREEN, { pat: [SLABS, 2.35, 3.1] });
    F.box(0, F.L, -0.9, 0.2, 0, 1.1, DARK), F.box(0, F.L, -0.8, 0.3, 8.2, 8.6, PALE), F.box(0, F.L, -0.9, 0.3, h - 0.3, h + 0.2, PALE);
    F.fins(0.6, F.L - 0.6, 18, 0.7, -0.5, 0.45, 0, h, PALE);
    seats(S, F, -18, -0.8, 1.8, h - 1, seat);
    S.block([F.at(0, 0.7), F.at(F.L, 0.7)], false);
    roof(S, F, -19, 0.75, 19.2, 21, GREEN, 0xe9e8e2, { n: 17 });
    for (let k = 0; k < 17; k += 2) { const u = 0.6 + ((F.L - 1.2) * (k + 0.5)) / 17; F.box(u - 1.7, u + 1.7, 0, 0.14, 0, 3.6, DARK, { pat: [SLABS, 0.48, 3.4] }), F.box(u - 1.9, u + 1.9, 0, 0.6, 3.6, 4, GREEN); } // gates
    board(F, 'ΠΑΝΑΘΗΝΑΪΚΟΣ', F.L / 2, 38, 9.4, 13.8, GREEN, PALE, 0.9);
  }
  N.box(N.L / 2 - 16, N.L / 2 + 16, 0, 0.78, 6, 7.9, PALE, { flood: 0.6 }), N.sign('ΓΗΠΕΔΟ ΑΠΟΣΤΟΛΟΣ ΝΙΚΟΛΑΪΔΗΣ', N.L / 2, 0.8, 6.95, 1.2, GREEN, { glow: 0.6 });
  // curved ends
  const west = [[1672.8, -1359.2], [1648.3, -1364.2], [1636.9, -1360], [1625.5, -1350.1], [1618, -1332.8], [1612.9, -1314.3], [1610.5, -1295.2], [1611.1, -1281.9], [1613.7, -1272.6], [1623.8, -1263], [1646, -1255.6]], westIn = [[1669.5, -1345.3], [1657.4, -1344.3], [1649.6, -1332.8], [1644.4, -1323.4], [1641.1, -1312.3], [1638.5, -1300.1], [1637.4, -1289.9], [1638.2, -1282], [1640.2, -1273.5], [1644.5, -1270.9], [1649.5, -1270.3]];
  const east = [[1764.9, -1337.1], [1780.6, -1332.2], [1788.5, -1315.8], [1789.7, -1305.3], [1782.5, -1277], [1775.9, -1251.2], [1764.7, -1237], [1755.7, -1231.4], [1738.1, -1233.8]], eastIn = [[1761.9, -1324.5], [1766.7, -1320.5], [1769.7, -1315.2], [1771.1, -1306.7], [1764.7, -1281], [1758.3, -1256.4], [1755.9, -1251.6], [1749.6, -1249], [1741.6, -1248.5]];
  // the eastern end has a wall of its own to the street, brick by brick (src/cities/athens/portraits/kyriakou-tsocha.js): ours stays behind that
  for (const [out, inn, top, from] of [[west, westIn, 12.5, 0], [east, eastIn, 13.4, 0.06]]) {
    S.block(out, false);
    const inwards = (t) => out.map((p, i) => [p[0] + (inn[i][0] - p[0]) * t, p[1] + (inn[i][1] - p[1]) * t]), wall = (a, b, y0, y1, col, o) => S.prism([...inwards(from + a), ...inwards(from + b).reverse()], y0, y1, col, o);
    wall(0, 0.05, 0, top, GREEN, { pat: [SLABS, 4.7, 3.2] }), wall(-0.012, 0.06, 0, 1.1, DARK), wall(-0.02, 0.07, top, top + 0.5, 0x8a4a34); // the coping is the colour of brick
    const n = 14, O = spread(inwards(from + 0.05), n + 1, false), I = spread(inn, n + 1, false), at = (p, y) => [p[0], y, p[1]];
    for (let k = 0; k < n; k++) S.skin([[I, 1.8], [O, top - 1]].map(([r, y]) => [at(r[k], y), at(r[k + 1], y), at(r[k + 1], y - 1), at(r[k], y - 1)]), [seat(k), 0x9c968a, 0x9c968a, 0x9c968a]);
    flags(S, inwards(from + 0.025), top + 0.5, 13, [GREEN, PALE], () => true, false);
  }
  // the four light masts, at the corners of the stands: none of them in a street (camber.test.js)
  for (const [x, z] of [[1640, -1366], [1777, -1330.5], [1762, -1228], [1621, -1269]]) {
    S.prism(circle(x, z, 0.75, 8), 0, 20, 0xc4c6c4);
    S.prism(circle(x, z, 0.5, 8), 20, 38, 0xc4c6c4);
    const T = S.face([x - 3, z], [x + 3, z], [x, z + (z < -1300 ? -1 : 1)]);
    T.box(-1, 7, -0.4, 0.1, 37, 43, 0x8b8f90);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) T.box(-0.6 + i * 1.25, 0.35 + i * 1.25, 0.1, 0.35, 37.5 + j * 1.35, 38.5 + j * 1.35, 0xfbfaf2, { flood: 1 });
  }
}

/** Refugee housing of 1935, never repainted since. */
function prosfygika(S, own) {
  for (const [i, b] of own.entries()) {
    const q = rect(b.rings[0]);
    S.settle([...q, ...S.faces(q).map((F) => F.at(F.L / 2, 0))], 0.3);
    const walls = [0xd2bd92, 0xc9b38c, 0xd6c6a2, 0xc4ab84][i % 4];
    S.prism(q, 0, 10.2, walls, { pat: [OFFICE, 2.75, 3.25], from: 0.45, roof: 0xb7ab94, lit: 0.5 });
    S.prism(grow(q, 0.25), 10, 10.6, 0xbfae8c, { roof: 0xb7ab94 });
    S.prism(grow(q, 0.06), 0, 0.7, 0x9c9382);
    const [A, , B] = S.faces(q);
    for (const F of [A, B]) {
      const n = 4, w = F.L / n;
      for (let k = 0; k < n; k++) {
        const m = w * (k + 0.5);
        if (F === A) { // stairwells
          F.box(m - 1.4, m + 1.4, -0.3, 0.22, 0, 11.6, 0xcdb88f);
          for (const y of [3.6, 6.8]) F.box(m - 0.6, m + 0.6, 0.2, 0.25, y, y + 1.9, 0x23262a);
          F.box(m - 0.65, m + 0.65, 0.2, 0.26, 0, 2.3, [0x35563f, 0x6b3a2a, 0x3b4a63][k % 3]);
        }
        for (const y of [3.35, 6.6]) for (const s of [-1, 1]) {
          const u = m + s * w * 0.27;
          F.box(u - 1.35, u + 1.35, 0, 1, y, y + 0.16, 0xbcb09a);
          F.box(u - 1.35, u + 1.35, 0.93, 0.98, y + 0.16, y + 1, [0x5a6a72, 0x8a5a3c, 0xb9b3a4, 0x3c5c48][(k + i + (s > 0 ? 2 : 0)) % 4]);
          if ((k * 7 + i * 3 + s) % 3 === 0) F.box(u - 1.1, u + 0.7, 0.98, 1.02, y - 0.5, y + 0.9, [0xd9d5ca, 0xb5483a, 0x5f86a8, 0xe0c870][(k * 5 + i) % 4]); // washing
        }
      }
    }
    for (let k = 0; k < 6; k++) A.box(4 + k * 8.3, 5.6 + k * 8.3, -5.4, -4.4, 10.6, 11.8 + (k % 2) * 0.5, 0xd0c8b6);
  }
}

/** The gasworks: iron gasholders, brick chimneys that glow red at night, stone sheds with tiled roofs. */
function gazi(S, own) {
  const by = new Map(own.map((b) => [b.id, b.rings[0]])), IRON = 0x4c3f3a;
  for (const [id, r, h, n, x0, z0] of [['w189636639', 9.2, 16.5, 10, -1801, -287], ['w189636641', 15.4, 19, 14, -1765, -292]]) {
    const p = by.get(id);
    const c = !p ? [x0, z0] : [0, 1].map((k) => (Math.min(...p.map((q) => q[k])) + Math.max(...p.map((q) => q[k]))) / 2), pt = (i, q) => [c[0] + Math.cos((i / n) * 6.2832) * q, c[1] + Math.sin((i / n) * 6.2832) * q];
    S.prism(circle(...c, r, 40), 0, 1.6, 0xa39c8e);
    S.block(circle(...c, r + 0.3, 24));
    S.prism(circle(...c, r - 1.6, 40), 1.6, h * 0.62, 0x6d4a3c, { pat: [SLABS, 1.6, 1.5], roof: 0x5c4338, flood: 0.4 });
    S.prism(circle(...c, r - 1.6, 32), h * 0.62, h * 0.62 + 1.6, 0x5c4338, { shape: 5, rh: 1.5 });
    for (let i = 0; i < n; i++) {
      const [x, z] = pt(i, r - 0.3);
      S.prism(circle(x, z, 0.26, 8), 0, h, IRON, { flood: 0.6 });
      S.prism(circle(x, z, 0.42, 8), h, h + 0.5, IRON);
      const a = pt(i, r - 0.3), b = pt(i + 1, r - 0.3), F = S.face(a, b, c);
      for (const [lo, hi] of [[1.6, h / 2 - 0.4], [h / 2 + 0.2, h - 1]]) {
        F.beam(0, lo, F.L, hi, 0.3, -0.06, 0.06, IRON);
        F.beam(F.L, lo, 0, hi, 0.3, -0.16, -0.04, IRON);
      }
    }
    for (const y of [h / 2, h - 0.5]) S.prism(circle(...c, r, 40), y - 0.25, y + 0.25, IRON, { holes: [circle(...c, r - 0.6, 40)] });
  }
  const chimney = (x, z, h, r = 1.9) => {
    S.block(circle(x, z, r * 1.35, 8));
    S.prism(circle(x, z, r * 1.35, 8), 0, 3.4, 0xb08a68, { pat: [ROUGH, 0.6, 0.32] });
    for (let k = 0; k < 5; k++) S.prism(circle(x, z, r * (1 - k * 0.09), 14), 3.4 + ((h - 3.4) * k) / 5, 3.4 + ((h - 3.4) * (k + 1)) / 5, 0xa8583c, { pat: [ROUGH, 0.42, 0.2], flood: 1 });
    S.prism(circle(x, z, r * 0.78, 14), h - 1.6, h - 0.9, 0x8c4a34, { flood: 1 });
    S.prism(circle(x, z, r * 0.8, 14), h - 0.5, h, 0x8c4a34, { flood: 1 });
  };
  chimney(-1830.5, -240, 33);
  chimney(-1850, -232, 30, 1.7);
  chimney(-1873, -216, 27, 1.6);
  chimney(-1884, -300, 24, 1.5);
  for (const [id, ring] of by) {
    if (/w18963/.test(id)) continue;
    S.settle(ring, 0.4);
    const q = rect(ring), big = Math.abs(G.ringArea(q)) > 500, h = big ? 9.5 : 6.4, stone = (id.charCodeAt(9) + id.charCodeAt(8)) % 2;
    S.prism(q, 0, h, stone ? 0xd2c2a2 : 0xc08a62, { pat: stone ? [ROUGH, 0.8, 0.42] : [ROUGH, 0.42, 0.2], flood: 0.45 });
    S.prism(grow(q, 0.4), h, h + (big ? 3.6 : 2.6), stone ? 0xd2c2a2 : 0xc08a62, { shape: 1, rh: (big ? 3.6 : 2.6) - 0.1, roof: TILES });
    for (const F of S.faces(q)) {
      const n = Math.max(1, Math.round(F.L / 4.4)), w = F.L / n;
      for (let k = 0; k < n; k++) {
        const m = w * (k + 0.5);
        F.box(m - 0.95, m + 0.95, -0.1, 0.08, 1.3, h - 1.5, 0xb5573a);
        F.box(m - 0.7, m + 0.7, -0.1, 0.12, 1.5, h - 1.8, 0x1f262b, { pat: [GLASS, 0.7, 0.8], lit: 0.8 });
      }
    }
  }
}

/** Saint George on top of Lycabettus: white walls, a small dome, the bell tower. */
function lycabettus(S, own) {
  S.y = ROCKS.lycabettus.top + 0.05;
  const q = rect(own[0].rings[0]), [A] = S.faces(q), L = A.L, W = Math.hypot(q[1][0] - q[2][0], q[1][1] - q[2][1]), P = 0xf8f6f0;
  S.prism(grow(q, 4), 0, 0.5, 0xe6e0d2);
  // the restaurant below the church: a low glass front under a white terrace
  const f = [[748, -699], [766, -699], [768, -690], [758, -686], [747, -691]];
  S.prism(f, 0, 3, 0x2a343a, { pat: [GLASS, 1.8, 3], lit: 1 });
  S.prism(grow(f, 0.7), 3, 3.4, P, { roof: 0xe9e4d8, flood: 0.6 });
  S.prism(q, 0, 5.4, P, { flood: 1 });
  S.prism(grow(q, 0.35), 5.4, 7.6, P, { shape: 1, rh: 2.1, roof: 0xb86a48, flood: 1 });
  const c = A.at(L * 0.45, -W / 2);
  S.prism(circle(...c, 2.5, 8), 5.6, 9.2, P, { pat: [SLOTS, 1.9, 3.4], flood: 1 });
  S.prism(circle(...c, 2.75, 16), 9.2, 11.6, 0xb86a48, { shape: 5, rh: 2.3, roof: 0xb86a48, flood: 1 });
  S.prism(circle(...c, 0.08, 6), 11.5, 13, 0xd8d8d0);
  // apse and porch
  S.prism(circle(...A.at(L + 0.2, -W / 2), 2.2, 16), 0, 4.4, P, { flood: 1 });
  A.box(-2.6, 0, -W + 1.4, -1.4, 0, 3.4, P, { flood: 1, pat: [ARCHES, 1.9, 3.4] });
  // the free-standing bell tower
  const t = A.quad(-7.2, -4, 1.2, 4.4), [bx, bz] = A.at(-5.6, 2.8);
  S.prism(t, 0, 7.4, P, { flood: 1 });
  S.prism(grow(t, 0.25), 7.2, 7.6, P, { flood: 1 });
  S.prism(grow(t, -0.15), 7.6, 11, P, { pat: [ARCHES, 2.8, 3.4], flood: 1 });
  S.prism(grow(t, 0.25), 11, 11.4, P, { flood: 1 });
  S.prism(circle(bx, bz, 1.5, 12), 11.4, 13, P, { shape: 5, rh: 1.5, flood: 1 });
  A.box(-5.7, -5.5, 2.7, 2.9, 13, 14.6, 0xe8e8e2, { flood: 1 });
}

/** Beside the Parthenon: the gateway, the temple of Nike on its bastion, and the Erechtheion with its maidens. */
function acropolis(S) {
  S.y = ROCKS.acropolis.top + 0.05;
  const M = 0xe6d4b0, o = { flood: 0.95 }, old = { pat: [SLABS, 1.5, 0.55], flood: 0.95 };
  // Propylaea: six Doric columns to the west, walls of the hall behind, a closed wing on the north
  const F = S.face([-861.5, 411.5], [-857.2, 431.9], [-840, 418]), L = F.L;
  F.box(-1, L + 1, -24, 1.2, 0, 1, M, o);
  F.columns(range(1, L - 1, 6), 0, 0.78, 1, 9.6, M, 14);
  F.box(-0.4, L + 0.4, -1.2, 1.1, 9.6, 12, M, o);
  F.columns(range(1, L - 1, 6), -22.5, 0.75, 1.6, 10, M, 14);
  F.box(-0.4, L + 0.4, -23.6, -21.4, 10, 12.2, M, o);
  F.pediment(-0.8, L + 0.8, -24, -21, 12.2, 2.8, M);
  for (const [a, b] of [[-0.4, 1], [L - 1, L + 0.4]]) F.box(a, b, -22, -1, 1, 10.2, M, old);
  F.box(-0.4, L + 0.4, -14, -12.9, 1, 7.2, M, old);
  S.prism([[-859.7, 395], [-857.8, 403.7], [-868.3, 406], [-870.2, 397.3]], 0, 9.4, M, { ...old, roof: 0xb9a888 });
  S.prism([[-858.3, 440.7], [-850.1, 438.9], [-851.2, 434], [-859.4, 435.8]], 0, 7.4, M, old);
  // Athena Nike: four columns at each end of a tiny temple
  const N = S.face([-874.9, 437.8], [-875.3, 443.2], [-870, 440]);
  N.box(-0.4, N.L + 0.4, -8.6, 0.4, 0, 0.8, M, o);
  for (const v of [-0.4, -7.8]) N.columns(range(0.5, N.L - 0.5, 4), v, 0.27, 0.8, 4.8, M, 10);
  N.box(0.4, N.L - 0.4, -6.4, -1.9, 0.8, 4.8, M, old);
  N.box(0, N.L, -8.3, 0.1, 4.8, 6, M, o);
  N.pediment(-0.2, N.L + 0.2, -8.5, 0.3, 6, 1.1, M);
  // Erechtheion
  const q = [[-719.4, 371.6], [-743.2, 373.4], [-742.3, 385.9], [-718.9, 384.1]], E = S.face(q[0], q[3], [-730, 378]);
  S.prism(grow(q, 0.5), 0, 0.9, M, o);
  S.prism(q, 0.9, 8.2, M, { ...old, holes: [grow(q, -0.9)] });
  S.prism(grow(q, 0.15), 8.2, 9.4, M, { ...o, holes: [grow(q, -1)] });
  E.columns(range(0.6, E.L - 0.6, 6), 1.7, 0.36, 0.9, 7.8, M, 12);
  E.box(0, E.L, -0.4, 2.2, 7.8, 9.4, M, o);
  E.pediment(-0.3, E.L + 0.3, -0.6, 2.4, 9.4, 1.6, M);
  const K = S.face([-742.1, 386.2], [-735.8, 385.9], [-739, 380]);
  K.box(0, 6.3, 0, 3.4, 0, 2.6, M, old);
  K.columns([0.5, 2.3, 4, 5.8], 3, 0.27, 2.6, 5, M, 10);
  K.columns([0.5, 5.8], 1.5, 0.27, 2.6, 5, M, 10);
  K.box(-0.2, 6.5, 0, 3.6, 5, 5.7, M, o);
  // the great flag on the belvedere
  const B = S.face([-566, 402], [-558.5, 404], [-562, 410]), top = 14.6, stripe = 0.52, blue = 0x2f62ae, white = 0xf4f4f0, lit = { flood: 0.8 };
  S.prism(circle(-566, 402, 0.16, 8), 0, 15, 0xd8d8d4);
  for (let k = 0; k < 9; k++) B.box(0.2, 7.2, -0.03, 0.03, top - (k + 1) * stripe, top - k * stripe, k % 2 ? white : blue, lit);
  B.box(0.2, 2.8, -0.04, 0.04, top - 5 * stripe, top, blue, lit);
  B.box(1.24, 1.76, -0.05, 0.05, top - 5 * stripe, top, white, lit);
  B.box(0.2, 2.8, -0.05, 0.05, top - 3 * stripe, top - 2 * stripe, white, lit);
}

/** The Odeon under the Acropolis: three rows of arches in a high ruined wall, and the bowl of seats behind. */
function herodes(S) {
  S.y = Math.min(S.H(-864.1, 549.8), S.H(-902, 546), S.H(-941.3, 540.5)) + 0.2;
  const F = S.face([-864.1, 549.8], [-941.3, 540.5], [-900, 515]), L = F.L, R = 0xd2bd98, o = (o2) => ({ pat: [ROUGH, 1.5, 0.8], flood: 0.85, ...o2 });
  // stage wall: the middle still stands three floors high, crumbling towards the ends
  F.box(0, L, -2.4, 0, 0, 8.6, R, { pat: [ARCHES, 4.9, 8.4], flood: 0.85 });
  F.box(5, L - 6, -2.2, -0.2, 8.6, 16.4, R, { pat: [ARCHES, 4.9, 7.8], flood: 0.85 });
  F.box(16, L - 17, -2.2, -0.2, 16.4, 23.6, R, { pat: [ARCHES, 4.9, 7.4], flood: 0.85 });
  for (const [a, b, h] of [[0, 5, 11], [5, 9, 18.4], [9, 13, 19.5], [16, 21, 25.4], [21, 27, 27.2], [27, 38, 28], [38, 47, 27], [47, L - 22, 28.2], [L - 22, L - 17, 25.6], [L - 13, L - 9, 19.8], [L - 9, L - 6, 17.6], [L - 6, L, 10.4]]) F.box(a, b, -2.2, -0.2, h - 3, h, R, o());
  F.slabs(0, L, [8.4], 0.5, -2.5, 0.25, 0xc4ad86, o());
  F.slabs(5, L - 6, [16.2], 0.5, -2.3, 0.1, 0xc4ad86, o());
  for (const a of [2, L - 10]) F.box(a, a + 8, -14, -2, 0, 9.5, R, o());
  // seats
  const C = [-901, 529.5], a0 = 0.12, bow = (r) => range(-Math.PI - a0, a0, 25).map((a) => [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r]), band = (a, b) => [...bow(a), ...bow(b).reverse()];
  S.prism(bow(10.5), -0.5, 0.25, 0xe8e2d4);
  for (let k = 0; k < 14; k++) S.prism(band(10.5 + k * 1.95, 12.5 + k * 1.95), -0.5, 1 + k * 1.12, 0xf0ebdf, { roof: k % 2 ? 0xe6e0d2 : 0xf4f0e6, flood: 0.5 });
  S.prism(band(37.8, 40.2), -1, 18.4, R, o());
}

/** Name, footprints it replaces, recipe. */
export const FAMOUS = [
  ['Χίλτον', ['w451699253'], hilton],
  ['Μέγαρο Μουσικής', ['w32297072'], megaro],
  ['Άρειος Πάγος και Εφετείο', ['w129568714', 'r6614266'], pagos],
  ['Δικαστήρια Ευελπίδων', ['w49431462', 'w49431463', 'w49434218', 'w129568722', 'w49434219', 'w49434221', 'w49432214', 'w49434222'], evelpidon],
  ['Μεγάλη Βρεταννία', ['w23183765', 'w23183770', 'w132030844'], grandeBretagne],
  ['Εθνικό Αρχαιολογικό Μουσείο', ['r2828'], museum],
  ['Ευαγγελισμός', ['r3532184', 'w132620013', 'w132620018'], evangelismos],
  ['Πρεσβεία ΗΠΑ', ['r1780958'], embassy],
  ['Πύργος Αθηνών', ['w1430053643', 'w132795202'], towers],
  ['ΓΑΔΑ', ['w280664597', 'w392821723'], gada],
  ['Παναθηναϊκό Στάδιο', ['r19023846'], kallimarmaro],
  ['Ομόνοια', ['w170981113', 'w170981116'], omonoia],
  ['Σταθμός Λαρίσης', ['w49274334'], larissa],
  ['Γήπεδο Λεωφόρου', ['r2993782', 'r2993781', 'r2993784', 'r2993785'], leoforos],
  ['Προσφυγικά', ['w444634070', 'w444634071', 'w444634072', 'w444634073', 'w444634074', 'w444634075', 'w444634067', 'w444634068'], prosfygika],
  ['Γκάζι', ['w189636639', 'w189636641', 'w215710600', 'w215710601', 'w215710603', 'w215710604', 'w215710605', 'w215710606', 'w215710608', 'w215710610', 'w215710612', 'w215710616'], gazi],
  ['Άγιος Γεώργιος Λυκαβηττού', ['w391814751', 'w391814848', 'w64737553', 'w1479374037'], lycabettus],
  ['Ακρόπολη', ['r12352555', 'w910010334', 'r12352554', 'w910010375', 'w910010316', 'w910010406'], acropolis],
  ['Ηρώδειο', ['r13249184'], herodes],
  ...CENTRE,
  ...CEMETERY,
];

/** Adds them to landmarks.json; the outlines they replace keep only their collision walls. list: name, footprints or an outline of its own, recipe, and from how far it is seen, if that is known. */
export function famous(buildings, { H, file, log, list: sites = FAMOUS, only = false }) {
  // only: nothing but these; what mappers modelled part by part stays a plain house in the map
  const list = only ? [] : JSON.parse(fs.readFileSync(file)), byId = new Map(buildings.map((b) => [b.id, b])), said = [];
  for (const [name, ids, recipe, seen] of sites) {
    const drawn = Array.isArray(ids[0]), lost = drawn ? [] : ids.filter((id) => !byId.has(id)), own = drawn ? [{ rings: [ids] }] : ids.map((id) => byId.get(id)).filter(Boolean);
    if (lost.length) log('famous: no footprint for', name, lost.join(' '));
    if (!own.length) continue;
    const pts = own.flatMap((b) => b.rings[0]), x = Math.round((Math.min(...pts.map((p) => p[0])) + Math.max(...pts.map((p) => p[0]))) / 2), z = Math.round((Math.min(...pts.map((p) => p[1])) + Math.max(...pts.map((p) => p[1]))) / 2);
    const S = new Site(x, z), hs = pts.map((p) => H(p[0], p[1])).sort((a, b) => a - b);
    // level with the higher part of its ground, so that no doorstep sinks into the slope; recipes may know better
    S.H = H;
    S.low = hs[0] + 0.14;
    S.y = hs[Math.floor(hs.length * 0.6)] + 0.14;
    recipe(S, own);
    for (const b of own) b.style = MODELLED;
    list.push({ name, x, z, y: +S.y.toFixed(2), win: 0, ...(seen && { seen }), parts: S.parts, signs: S.signs, solid: S.solid });
    said.push(`${name} ${S.parts.length} (${hs[0].toFixed(1)}-${hs[hs.length - 1].toFixed(1)} m)`);
  }
  // the Tower of the Winds was mapped without its eight walls
  const winds = list.find((l) => l.x === -679 && l.z === 155);
  if (winds) {
    const roof = winds.parts[0][8][0], n = roof.length / 2, c = [0, 1].map((k) => roof.reduce((s, v, i) => s + (i % 2 === k ? v : 0), 0) / n);
    winds.name = 'Αέρηδες';
    winds.parts.push([20, 1100, 0, 0, -1, 0, 0xecd8b2, 0xecd8b2, [roof.map((v, i) => Math.round(c[i % 2] + (v - c[i % 2]) * 0.9))]]);
    winds.parts.push([900, 1060, 0, 0, -1, 0, 0xe0c99e, 0xe0c99e, [roof.map((v, i) => Math.round(c[i % 2] + (v - c[i % 2]) * 0.94))]]);
  }
  // the Parthenon goes up with its rock
  for (const l of list) if (l.name === 'Παρθενών') l.y = ROCKS.acropolis.top + 0.3;
  fs.writeFileSync(file, JSON.stringify(list));
  log('famous', said.join(', '));
}
