// The houses by which one knows Κηφισιά, with the church of Εκάλη and those of Πέραμα, for tools/more.mjs: as MORE there. Drawn after photographs on Wikimedia Commons, which each of them names; heights are measured
// there against doors and storeys. The places are OpenStreetMap's. Which of several outlines on one plot is the house on the photograph follows from where that was taken.
import fs from 'node:fs';
import { ringArea } from './geo.mjs';
import { ARCHES, GLASS, LOUVRE, ROUGH, SHOP, SLABS, SLOTS, TILES, WHITE, circle, grow, range } from './site.mjs';
import { arch, mid } from './cities/shapes.mjs';
import * as kit from './cities/thessaloniki-villas.mjs';

const { station: STATION } = JSON.parse(fs.readFileSync(new URL('./suburbs.json', import.meta.url), 'utf8'));
const IRON = 0x33363a, SLATE = 0x7d7a72, GREEN = 0x2f6b4f, CREAM = 0xf1e7cb, ROUGHLY = [ROUGH, 0.55, 0.3];
/** The smallest rectangle round an outline; its first side is the one that looks at `to`. */
export function frame(R, to) {
  let best = null;
  R.forEach((a, k) => {
    const b = R[(k + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.5) return;
    const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], u = R.map((p) => p[0] * d[0] + p[1] * d[1]), v = R.map((p) => p[1] * d[0] - p[0] * d[1]), [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)], area = (u1 - u0) * (v1 - v0);
    if (!best || area < best.area - 0.01) best = { area, q: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([p, n]) => [p * d[0] - n * d[1], p * d[1] + n * d[0]]) };
  });
  const q = ringArea(best.q) > 0 ? best.q : best.q.slice().reverse(), c = mid(q), side = (k) => { const a = q[k], b = q[(k + 1) % 4], m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]], l = Math.hypot(...m); return (m[0] * (to[0] - c[0]) + m[1] * (to[1] - c[1])) / l; };
  const k = [0, 1, 2, 3].sort((a, b) => side(b) - side(a))[0];
  return [0, 1, 2, 3].map((n) => q[(k + n) % 4]);
}
const cone = (S, c, r, y, h, col, n = 20) => { S.prism(circle(...c, r, n), y, y + h, col, { shape: 6, rh: h - 0.08 }), S.prism(circle(...c, 0.07, 5), y + h - 0.4, y + h + 1.3, IRON); };
/** A roof that falls away from the wall, from y1 at the wall to y0 outside. */
const lean = (F, u0, u1, v0, v1, y0, y1, col) => F.box(u0, u1, v0, v1, y0 - 0.12, y1, col, { shape: 3, rh: y1 - y0, dir: ((Math.atan2(F.n[0], -F.n[1]) * 180) / Math.PI + 360) % 360 });
const inner = (q, a) => { const c = mid(q); return q.map((p) => [c[0] + (p[0] - c[0]) * a, c[1] + (p[1] - c[1]) * a]); };

/** Commons: Βίλα Ατλαντίς 3473.jpg, 3475.jpg: rough stone, two floors of arches to the garden, a painted frieze under deep eaves. */
function atlantis(S, [b]) {
  const q = frame(b.rings[0], [6748, -11528]), F = S.face(q[0], q[1], mid(q)), L = F.L, stone = 0xcbb48c, h = 9.4;
  S.flood = 0.4;
  kit.villa(S, q, { h, floors: 2, wall: stone, trim: 0xd8c59b, bay: 3.6, base: 0.8, w: 1.3, brick: true, stuff: ROUGHLY, eave: 1.3, corners: false, roofs: [[q, 'hip', h, 2.7, 0xa5573a]], glass: 0x7c2f22 });
  kit.loggia(F, L * 0.06, L * 0.94, 6, { d: 3.2, y0: 0.8, H: 4.1, floors: 2, col: 0xd2bd92, back: 0x7c3a28, rail: false });
  S.prism(grow(q, 0.1), h - 1.7, h - 0.75, 0xc08a45), S.prism(grow(q, 0.14), h - 1.1, h - 0.95, 0x365a78);
  F.box(0, L, 2.9, 3.3, 4.75, 5.75, IRON, { pat: [SLOTS, 0.35, 1], lit: 0 }), F.box(-0.4, L + 0.4, -0.5, 3.9, h - 0.9, h - 0.45, 0xd8c59b), lean(F, -0.6, L + 0.6, -0.5, 4.3, h - 0.4, h + 1, 0xa5573a);
}
/** Commons: Έπαυλη Αποστολίδη 0809.jpg: a round tower of stone at the corner of the street, white round its top floor, under a pointed hat. */
function apostolidi(S, [b]) {
  const q = frame(b.rings[0], [6390, -11150]), h = 10.2, wall = 0xcfc0a2, corner = [6399, -11175], k = q.reduce((m, p, i) => (Math.hypot(p[0] - corner[0], p[1] - corner[1]) < Math.hypot(q[m][0] - corner[0], q[m][1] - corner[1]) ? i : m), 0), m = mid(q), at = [q[k][0] + (m[0] - q[k][0]) * 0.18, q[k][1] + (m[1] - q[k][1]) * 0.18];
  S.flood = 0.4;
  kit.villa(S, q, { h, floors: 2, wall, trim: 0xe9e2d0, bay: 3, brick: true, stuff: ROUGHLY, round: [1], eave: 0.4, corners: true });
  S.skin([[q, h], [inner(q, 0.78), h + 3.4]].map(([r, y]) => r.map((p) => [p[0], y, p[1]])), SLATE), S.prism(inner(q, 0.79), h + 3.3, h + 3.6, 0xe9e2d0);
  for (const F of S.faces(q)) for (const u of range(F.L * 0.25, F.L * 0.75, F.L > 15 ? 3 : 2)) F.box(u - 0.85, u + 0.85, -1.9, 0.1, h, h + 2.3, 0xe9e2d0, { shape: 1, rh: 0.8, dir: F.along() }), F.box(u - 0.5, u + 0.5, 0, 0.14, h + 0.3, h + 1.5, 0x2b353b, { pat: [GLASS, 0.5, 0.6], lit: 0.4 });
  const ring = (r) => circle(...at, r, 20);
  S.prism(ring(3.5), 0, 6.4, 0xc4b08b, { pat: ROUGHLY }), S.prism(ring(3.35), 6.4, 11.4, wall, { pat: [SLABS, 1, 0.5] }), S.prism(ring(3.7), 11.2, 11.7, 0xe9e2d0), S.prism(ring(3.45), 11.7, 14.2, 0xe9e2d0), S.prism(ring(3.9), 14.1, 14.5, 0xe9e2d0);
  for (const F of S.around(ring(3.36))) if (Math.round(F.along() / 18) % 4 === 0) for (const [y, t] of [[7.6, 9.8], [2.4, 4.2]]) F.box(F.L / 2 - 0.45, F.L / 2 + 0.45, -0.1, 0.2, y, t, 0x2b353b, { shape: 4, rh: 0.44, dir: F.along(), pat: [GLASS, 0.45, 0.9], lit: 0.5 });
  cone(S, at, 4.1, 14.4, 2.6, SLATE), cone(S, at, 2.3, 15.6, 6.4, SLATE);
}
/** Commons: Έπαυλη Ζούρα 0871.jpg: cream and white, a round porch with a terrace on it, an arch over the door to that, and a small tower behind. */
function zoura(S, [b]) {
  const q = frame(b.rings[0], [6752, -11512]), h = 10.6, F = S.face(q[0], q[1], mid(q)), L = F.L;
  S.flood = 0.5;
  kit.villa(S, q, { h, floors: 2, wall: CREAM, bay: 3.4, base: 1.3, round: [0, 1], eave: 0.6, roofs: [[q, 'hip', h, 2.2, 0xa8583a]], glass: 0xcfd6d6 });
  const c = F.at(L * 0.3, 1.2), half = (r) => circle(...c, r, 20);
  S.prism(half(4.1), 0, 1.3, 0xb8a58a, { pat: ROUGHLY }), S.prism(half(4.1), 5.5, 6.05, WHITE), S.prism(half(4), 6.05, 6.95, WHITE, { pat: [ARCHES, 0.4, 0.9], from: 6.05, lit: 0 });
  for (let k = 0; k < 7; k++) { const a = Math.atan2(F.n[1], F.n[0]) + ((k - 3) / 3) * 1.45, p = [c[0] + Math.cos(a) * 3.6, c[1] + Math.sin(a) * 3.6]; S.prism(circle(...p, 0.24, 10), 1.3, 5.5, WHITE); }
  F.box(L * 0.3 - 2, L * 0.3 + 2, -0.3, 0.5, 6, h + 1.9, WHITE, { shape: 4, rh: 1.9, dir: F.along() }), F.box(L * 0.3 - 1.25, L * 0.3 + 1.25, 0.4, 0.56, 6.1, h + 0.6, 0x3d4a50, { shape: 4, rh: 1.2, dir: F.along(), pat: [GLASS, 1, 1.2], lit: 0.6 });
  F.steps(L * 0.66, L * 0.84, 0, 7, 0xe6e0d2), S.prism(circle(...F.at(1.4, -F.L * 0.7), 1.9, 14), h - 0.5, h + 4.2, WHITE, { pat: [ARCHES, 1.5, 3.4], from: h + 0.6, lit: 0.3 }), cone(S, F.at(1.4, -F.L * 0.7), 2.3, h + 4.1, 3.4, SLATE, 14);
}
/** Commons: Έπαυλη Ζερβουδάκη 0826.jpg: three floors of pale stone with bands of brick, steep gables with red tiles and a porch of white marble. */
function zervoudaki(S, [b]) {
  const q = frame(b.rings[0], [6378, -11405]), h = 11.4, F = S.face(q[0], q[1], mid(q)), L = F.L, W = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]), wall = 0xd9c6a2;
  S.flood = 0.4;
  kit.villa(S, q, { h, floors: 3, wall, trim: 0xa85a40, bay: 3, brick: true, stuff: [ROUGH, 0.6, 0.3], round: [2], eave: 0.5, corners: true, roofs: [[q, 'hip', h, 3.2, 0xb4593a]] });
  for (const [u, half, v0, v1] of [[L * 0.3, 2.9, -W * 0.5, 0.3], [L * 0.78, 2.1, -W * 0.5, 0.15]]) { F.box(u - half, u + half, v0, v1, h - 0.4, h + half * 1.05, wall, { shape: 1, rh: half * 1.05, dir: F.along(), pat: [ROUGH, 0.6, 0.3], roof: 0xb4593a }), F.box(u - half - 0.35, u + half + 0.35, v0, v1 + 0.35, h - 0.1, h + half * 1.05 + 0.3, 0xb4593a, { shape: 1, rh: half * 1.05 + 0.2, dir: F.along() }), F.box(u - 0.5, u + 0.5, v1, v1 + 0.1, h - 0.1, h + 1.5, 0x2b353b, { shape: 4, rh: 0.5, dir: F.along(), pat: [GLASS, 0.5, 0.8], lit: 0.4 }); }
  F.box(L * 0.25, L * 0.75, 0, 2.9, 0, 1.2, 0xe6e0d2), F.columns(range(L * 0.27, L * 0.73, 5), 2.5, 0.22, 1.2, 4.5, WHITE, 8), F.box(L * 0.24, L * 0.76, 0, 3, 4.5, 5, WHITE), F.box(L * 0.24, L * 0.76, 2.8, 3, 5, 5.8, WHITE, { pat: [ARCHES, 0.4, 0.8], from: 5, lit: 0 }), F.steps(L * 0.42, L * 0.58, 2.9, 7, 0xe6e0d2);
}
/** Commons: Βίλα Καζούλη 0974.jpg: a long low palace of rough stone between smooth pilasters, yellow under the eaves, open halls at the ends and a dome in the middle. */
function kazouli(S, [b]) {
  const R = b.rings[0], c = mid(frame(R, [6600, -10220])), stone = 0xc9b38e, ochre = 0xe6c178, trim = 0xe8dfc8, h = 9.6;
  S.flood = 0.5;
  S.prism(grow(R, 0.1), 0, 4.1, 0xbba682, { pat: [SLABS, 1.4, 0.55] }), S.prism(R, 4.1, h - 1.5, stone, { pat: ROUGHLY }), S.prism(grow(R, 0.05), h - 1.5, h - 0.5, ochre), S.prism(grow(R, 0.25), 4, 4.35, trim), S.prism(grow(R, 0.2), h - 1.6, h - 1.4, trim), S.prism(grow(R, 0.7), h - 0.5, h, trim, { roof: 0xb06a48 }), S.prism(grow(R, -0.6), h, h + 0.9, 0xa8583a);
  for (const F of S.around(R)) { if (F.L < 3.2) continue; const n = Math.max(1, Math.round(F.L / 4.2)); for (let k = 0; k <= n; k++) { const u = Math.min(F.L - 0.35, Math.max(0.35, (F.L * k) / n)); F.box(u - 0.35, u + 0.35, 0, 0.18, 4.2, h - 1.5, trim); } for (let k = 0; k < n; k++) { const u = (F.L * (k + 0.5)) / n; for (const [y, t] of [[1.3, 3.1], [5, 7.4]]) F.box(u - 0.8, u + 0.8, 0, 0.1, y - 0.15, t + 0.15, trim), F.box(u - 0.6, u + 0.6, 0, 0.14, y, t, 0x35424a, { pat: [GLASS, 0.6, 0.9], lit: 0.4 }); } }
  const o = circle(...c, 6.2, 8); S.prism(o, h, h + 3.4, ochre, { pat: [GLASS, 2.4, 3] }), S.prism(grow(o, 0.4), h + 3.3, h + 3.8, trim), S.prism(circle(...c, 5.7, 28), h + 3.7, h + 9, 0xd5cdb9, { shape: 5, rh: 5.3 }), S.prism(circle(...c, 0.5, 8), h + 8.9, h + 10.2, trim);
}
/** Commons: Κηφισιά Πλάτανος 7863.jpg: the old bank at the square of the plane tree, a gable with a red field over two rows of tall windows. The taxis of the rank stand before it. */
function platanos(S, [b]) {
  const R = b.rings[0], F = S.face([6782, -10761.5], [6785.3, -10769.6], [6800, -10757]), E = S.face([6785.3, -10769.6], [6827.8, -10753], [6800, -10750]), h = 9.8, ochre = 0xe2cf9f, pale = 0xefe9da;
  S.flood = 0.45;
  S.prism(R, 0, h, ochre, { roof: 0xa9a294 }), S.prism(grow(R, 0.3), 4.5, 4.9, pale), S.prism(grow(R, 0.45), h - 0.5, h, pale, { roof: 0xa9a294 });
  for (const G of S.around(R)) { if (G.L < 4) continue; const n = Math.round(G.L / 3.1); for (let k = 0; k < n; k++) { const u = (G.L * (k + 0.5)) / n; G.box(u - 1.1, u + 1.1, 0, 0.1, 0.5, 4, 0x2e3a42, { pat: [SHOP, 1.1, 3.4], from: 0.5, lit: 0.8 }), G.box(u - 0.75, u + 0.75, 0, 0.1, 5.5, 8.6, pale), G.box(u - 0.55, u + 0.55, 0, 0.15, 5.7, 8.3, 0x4a5a55, { pat: [LOUVRE, 1.1, 0.16], lit: 0.1 }); } }
  const roof = (G, u0, u1, deep) => { const w = (u1 - u0) / 2; G.box(u0 - 0.5, u1 + 0.5, -deep, 0.5, h - 0.1, h + w * 0.36, 0xa8583a, { shape: 1, rh: w * 0.36, dir: G.along() }), G.pediment(u0 - 0.3, u1 + 0.3, -0.5, 0.3, h - 0.2, w * 0.42, pale, 0xc4705c); };
  roof(E, 0, Math.min(18, E.L), 12), F.sign('ΤΡΑΠΕΖΑ', F.L / 2, 0.2, 4.2, 0.55, 0x3a3a38, { glow: 0.5 });
}
/** Commons: Αγορά Κηφισιάς 0910.jpg: a white hall under tiles between two round towers that look at Κολοκοτρώνη, each on a foot of rough stone, with pointed windows, a wreath of tiles and a hat of bronze with a ball on it.
    Where it stands is from the satellite photo: its outline on the map has both towers. */
function agora(S, [b]) {
  const R = b.rings[0], tile = 0xb5573a, bronze = 0x8a7d5c, gold = 0xc9a24a, hall = [[7136.4, -10799.8], [7153.2, -10795.6], [7151.3, -10787.3], [7134.9, -10791.2]], F = S.face(hall[3], hall[2], mid(hall));
  S.flood = 0.6;
  S.prism(grow(R, 0.08), -0.5, 1, 0xd6b9a0, { pat: ROUGHLY }), S.prism(R, 1, 5.4, WHITE), S.prism(grow(R, 0.25), 5.1, 5.5, WHITE), S.prism(grow(hall, 0.35), 5.4, 7.7, tile, { shape: 2, rh: 2.1 });
  // between the towers the door and a window on either side, and along the other walls windows like those of the towers
  const window = (G, u, w = 0.62) => { G.box(u - w - 0.2, u + w + 0.2, 0, 0.1, 1.2, 4.55, 0xe9e5da, { shape: 4, rh: w + 0.2, dir: G.along() }), G.box(u - w, u + w, 0, 0.16, 1.35, 4.3, 0x2e3a42, { shape: 4, rh: w, dir: G.along(), pat: [SHOP, w, 2.4], lit: 0.9 }); };
  for (const G of S.around(R)) if (G.L > 4) for (let k = 0, n = Math.max(1, Math.round(G.L / 3.2)); k < n; k++) window(G, (G.L * (k + 0.5)) / n);
  for (const c of [[7137.3, -10790.9], [7148.5, -10788.3]]) {
    const r = 3.15, ring = (q, n = 24) => circle(...c, q, n);
    S.prism(ring(r + 0.1), -0.5, 1, 0xd6b9a0, { pat: ROUGHLY }), S.prism(ring(r), 1, 7.4, WHITE), S.prism(ring(r + 0.14), 5.1, 5.4, WHITE), S.prism(ring(r + 0.3), 7.3, 7.6, WHITE), S.prism(ring(r + 0.42), 7.6, 7.95, tile, { shape: 6, rh: 0.3 });
    for (const [k, G] of S.around(ring(r)).entries()) {
      const out = G.n[0] * F.n[0] + G.n[1] * F.n[1];
      if (out < -0.2) continue;
      if (k % 6 === 1) G.box(G.L / 2 - 0.62, G.L / 2 + 0.62, -0.1, 0.1, 1.2, 4.6, 0xe9e5da, { shape: 4, rh: 0.62, dir: G.along() }), G.box(G.L / 2 - 0.46, G.L / 2 + 0.46, -0.1, 0.17, 1.35, 4.3, 0x2e3a42, { shape: 4, rh: 0.46, dir: G.along(), pat: [SHOP, 0.9, 2.4], lit: 0.9 });
      else if (k % 6 === 4 || k % 6 === 3) G.box(G.L / 2 - 0.16, G.L / 2 + 0.16, 0, 0.12, 1, 5.1, 0xf3f0e6);
      G.box(G.L / 2 - 0.09, G.L / 2 + 0.09, 0, 0.1, 6.35, 6.95, gold), G.box(-0.07, 0.07, 0, 0.24, 6.1, 7.3, WHITE);
    }
    // the hat curves in like a bell
    S.skin([[2.75, 7.75], [1.9, 8.6], [1.15, 9.6], [0.5, 10.7], [0.12, 11.5]].map(([q, y]) => circle(...c, q, 14).map((p) => [p[0], y, p[1]])), bronze), S.prism(circle(...c, 0.07, 5), 11.3, 12.9, gold), S.prism(circle(...c, 0.27, 8), 11.6, 12.1, gold);
  }
}
/** Commons: Δεξαμενή Άλσους Κηφισιάς 7946.JPG: the riveted tank of the park on eight iron legs. */
function cistern(S) {
  const c = [6722, -10752], r = 3.3, col = 0x46594b; S.flood = 0.2;
  for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283; S.prism(circle(c[0] + Math.cos(a) * (r - 0.3), c[1] + Math.sin(a) * (r - 0.3), 0.14, 6), 0, 3.2, 0x3b4a40); }
  S.prism(circle(...c, r + 0.1, 24), 3, 4, 0x3b4a40), S.prism(circle(...c, r, 24), 3.9, 9.3, col, { pat: [SLABS, 1.9, 1.8] }), S.prism(circle(...c, r + 0.08, 24), 9.2, 9.45, 0x3b4a40), S.block(circle(...c, r, 8));
}
/** Commons: Attica 06-13 Kifissia metro station.jpg, Κηφισιά 4110.jpg (from above): the end of the electric railway between two streets, two platforms under long roofs of green steel and glass. */
function terminus(S) {
  const [a, b] = STATION, F = S.face(a, b, [a[0] - 9, a[1]]), L = F.L; // u: from the buffers to the south, v: to the east
  S.flood = 0.35;
  F.box(-3, L + 4, -4.6, 4.6, -0.5, 0.12, 0x8b8478, { pat: [SLABS, 0.7, 0.7] });
  for (const v of [-3.1, -1.6, 1.6, 3.1]) F.box(-1, L + 4, v - 0.05, v + 0.05, 0.12, 0.3, 0x6b5a4c);
  for (const s of [-1, 1]) {
    const v0 = Math.min(s * 4.5, s * 8.6), v1 = v0 + 4.1, edge = s * 4.7;
    F.box(-2, L, v0, v1, -0.5, 1.15, 0xbfb9ab, { roof: 0xc9c4b6 }), F.box(-2, L, edge - 0.25, edge + 0.25, 1.15, 1.17, 0xe2b32a);
    for (const u of range(4, L - 6, 13)) { F.box(u - 0.13, u + 0.13, s * 6.9 - 0.13, s * 6.9 + 0.13, 1.15, 4.9, GREEN), F.beam(u - 1.6, 4.9, u, 3.9, 0.12, s * 6.9 - 0.06, s * 6.9 + 0.06, GREEN), F.box(u - 0.1, u + 0.1, v0 - 0.3, v1 + 0.3, 4.75, 5, GREEN); }
    for (const v of [v0 - 0.3, s * 6.9, v1 + 0.3]) F.box(2, L - 4, v - 0.09, v + 0.09, 4.85, 5.1, GREEN);
    F.box(2, L - 4, v0 - 0.5, v1 + 0.5, 5.1, 5.24, 0x8fb3a3, { pat: [GLASS, 2.1, 1.5], roof: 0x7fa596, lit: 0.2 }), F.box(0, L, s * 8.8 - 0.05, s * 8.8 + 0.05, 1.15, 2.4, GREEN, { pat: [SLOTS, 0.3, 1.2], lit: 0 });
    for (const u of [L * 0.3, L * 0.7]) { const G = S.face(F.at(u - 2.4, s * 8.9), F.at(u + 2.4, s * 8.9), F.at(u, 0)); G.box(0, 4.8, 0, 0.08, 2.9, 3.7, 0x1c5b3c), G.sign('ΚΗΦΙΣΙΑ', 2.4, 0.09, 3.3, 0.5, WHITE, { glow: 0.7 }); }
  }
  // a train that waits to leave
  for (let k = 0; k < 5; k++) { const u0 = 4 + k * 17.4, u1 = u0 + 16.8; F.box(u0, u1, -3.7, -1, 0.5, 1.2, 0x2a2d30), F.box(u0, u1, -3.75, -0.95, 1.2, 4.1, 0xe7e6e0, { shape: 4, rh: 0.5, dir: (F.along() + 90) % 360 }), F.box(u0 + 0.5, u1 - 0.5, -3.8, -0.9, 2.1, 3.1, 0x1e272d, { pat: [GLASS, 1.5, 1], lit: 0.9 }), F.box(u0, u1, -3.79, -0.91, 1.3, 1.65, GREEN); }
  S.block(F.quad(-3, L + 4, -9, 9));
}
/** Hotel Pentelikon, 1929 and again after 1987: four floors in cream and white round a garden, tiles, green awnings. From memory, and how many floors from its pages. */
function pentelikon(S, [b]) {
  const R = b.rings[0], h = 14.6, q = frame(R, [7730, -10990]), F = S.face(q[0], q[1], mid(q));
  S.flood = 0.55;
  kit.villa(S, R, { h, floors: 4, wall: CREAM, bay: 3.3, w: 1.35, round: [0], eave: 0.8, base: 0.9, skip: 3, roofs: [[inner(q, 0.9), 'hip', h, 3.1, 0xa8583a]] });
  for (const E of S.around(R)) if (E.L > 8) { const n = Math.round(E.L / 3.3); for (let k = 0; k < n; k++) for (const y of [0.9, 4.3, 7.7]) if ((k + y) % 2 < 1.3) { const u = (E.L * (k + 0.5)) / n; lean(E, u - 0.95, u + 0.95, 0, 1, y + 2.2, y + 2.9, 0x2f6b4f); } }
  F.sign('PENTELIKON', F.L / 2, 0.9, h + 0.9, 1.1, 0x8a6a2c, { serif: 1, glow: 0.8 });
}
/** The library of Δροσίνης, «Αμαρυλλίς»: two floors of stone with tiles, shutters in green. From memory. A little east of its outline in OpenStreetMap, as on the satellite photo, or its steps would stand on the road. */
function drosinis(S, [b]) {
  const q = frame(b.rings[0].map(([x, z]) => [x + 0.8, z - 0.2]), [6758, -10622]), F = S.face(q[0], q[1], mid(q));
  S.flood = 0.45, kit.villa(S, q, { h: 8.6, floors: 2, wall: 0xd7c39c, trim: 0xf0ead9, bay: 3, brick: true, stuff: ROUGHLY, eave: 0.6, roofs: [[q, 'hip', 8.6, 2.2, 0xa8583a]], glass: 0x3e5c4b });
  F.box(F.L / 2 - 1.8, F.L / 2 + 1.8, 0, 1.3, 4.7, 4.95, 0xf0ead9), F.box(F.L / 2 - 1.8, F.L / 2 + 1.8, 1.2, 1.25, 4.95, 5.9, IRON, { pat: [SLOTS, 0.3, 0.9], lit: 0 }), F.sign('ΜΟΥΣΕΙΟ ΔΡΟΣΙΝΗ', F.L / 2, 0.15, 4.3, 0.45, 0x3a3a38);
}

/** A parish church of the last sixty years: a hall under tiles with a cross of two roofs, a dome, a tower with open arches for the bells, a porch before the door. west: where its front looks. */
const parish = ({ wall, trim = WHITE, west, h = 7.6, tower = 17, high = 1, tiles = TILES, porch = 'barrel', side = 0 }) => (S, [b]) => {
  const q0 = frame(b.rings[0], west), long = (k) => Math.hypot(q0[(k + 1) % 4][0] - q0[k][0], q0[(k + 1) % 4][1] - q0[k][1]), q = inner(q0, 0.94), F = S.face(q[0], q[1], mid(q)), W = F.L, D = long(1) * 0.94, c = F.at(W / 2, -D * 0.58), nave = W * 0.22, r = Math.min(4.6, W * 0.2);
  S.flood = 0.5, S.settle(q0, 0.6);
  S.prism(grow(q, 0.5), -2, 0.7, 0xb9b2a2), S.prism(q, 0.7, h, wall), S.prism(grow(q, 0.35), h - 0.3, h, trim), F.box(-0.3, W + 0.3, -D - 0.3, 0.3, h, h + 1.5, tiles, { shape: 2, rh: 1.4 });
  // the two roofs of the cross, with a window under each gable
  for (const [G, L, deep] of [[F, W, D], [S.face(q[1], q[2], mid(q)), D, W]]) {
    const u = G === F ? W / 2 : D * 0.58, top = h + 3.4;
    for (const [grow_, y, col] of [[0, top + nave * 0.7, wall], [0.35, top + nave * 0.7 + 0.25, tiles]]) G.box(u - nave - grow_, u + nave + grow_, -deep - grow_, grow_ ? grow_ - 0.25 : 0.12, grow_ ? top - 0.1 : h - 0.5, y, col, { shape: 1, rh: nave * 0.7 + (grow_ ? 0.15 : 0), dir: G.along() });
    for (const [v, t] of [[0, 2.6], [-nave * 0.55, 1.6], [nave * 0.55, 1.6]]) G.box(u + v - 0.5, u + v + 0.5, 0.1, 0.24, h - 0.2, h + t, 0x35424a, { shape: 4, rh: 0.5, dir: G.along(), pat: [GLASS, 0.5, 0.7], lit: 0.5 });
  }
  const n = 12, drum = (a) => circle(...c, a, n), y = h + 3.6 + nave * 0.45;
  S.prism(drum(r), y - 2, y + 3.2, wall), S.prism(drum(r + 0.3), y + 3.1, y + 3.5, trim), S.prism(circle(...c, r, 28), y + 3.5, y + 3.5 + r * 0.72, tiles, { shape: 5, rh: r * 0.72 });
  for (const G of S.around(drum(r))) G.box(G.L / 2 - 0.42, G.L / 2 + 0.42, -0.05, 0.1, y + 0.3, y + 2.7, 0x35424a, { shape: 4, rh: 0.42, dir: G.along(), pat: [GLASS, 0.42, 0.7], lit: 0.6 });
  const cross = (p, t) => { S.prism(circle(...p, 0.08, 4), t, t + 1.8, 0xd8c68a), F.S.prism([F.at(F_u(p) - 0.5, F_v(p) - 0.06), F.at(F_u(p) + 0.5, F_v(p) - 0.06), F.at(F_u(p) + 0.5, F_v(p) + 0.06), F.at(F_u(p) - 0.5, F_v(p) + 0.06)], t + 1, t + 1.16, 0xd8c68a); }, F_u = (p) => (p[0] - F.a[0]) * F.d[0] + (p[1] - F.a[1]) * F.d[1], F_v = (p) => (p[0] - F.a[0]) * F.n[0] + (p[1] - F.a[1]) * F.n[1];
  cross(c, y + 3.4 + r * 0.72);
  // windows along the sides, round like the rest
  for (const G of S.faces(q)) if (G.n[0] * F.n[0] + G.n[1] * F.n[1] < 0.5) for (let k = 0, m = Math.round(G.L / 4); k < m; k++) { const u = (G.L * (k + 0.5)) / m; G.box(u - 0.6, u + 0.6, 0, 0.1, 2.2, 5.4, trim, { shape: 4, rh: 0.6, dir: G.along() }), G.box(u - 0.42, u + 0.42, 0, 0.15, 2.4, 5.2, 0x3a2c2a, { shape: 4, rh: 0.42, dir: G.along(), pat: [GLASS, 0.42, 0.8], lit: 0.5 }); }
  // the front: a porch under a round vault, doors of dark wood, steps
  const p = W * 0.26; for (const [u, w] of [[W / 2, 1.3], [W * 0.2, 0.8], [W * 0.8, 0.8]]) F.box(u - w, u + w, 0, 0.12, 0.7, w > 1 ? 4.3 : 3.6, 0x4a2a20, { shape: 4, rh: w, dir: F.along() });
  if (porch === 'barrel') { F.box(W / 2 - p, W / 2 + p, 0, 4.2, 5, 5 + p * 0.62, trim, { shape: 4, rh: p * 0.6, dir: F.along() }), F.box(W / 2 - p + 0.5, W / 2 + p - 0.5, 4.1, 4.28, 5, 5 + p * 0.62 - 0.5, 0xcfd3cf, { shape: 4, rh: p * 0.62 - 0.5, dir: F.along() }); for (const u of [W / 2 - p + 0.3, W / 2 + p - 0.3]) F.box(u - 0.3, u + 0.3, 3.5, 4.1, 0, 5, trim); }
  else F.box(W * 0.12, W * 0.88, 0, 3.4, 4.6, 5.1, trim), F.columns(range(W * 0.15, W * 0.85, 6), 3, 0.24, 0.7, 4.6, trim, 10), lean(F, W * 0.1, W * 0.9, 0, 3.7, 5.2, 6.6, tiles);
  F.steps(W / 2 - p, W / 2 + p, 4.2, 4, 0xd9d4c7), F.box(W / 2 - p, W / 2 + p, 0, 4.2, 0, 0.68, 0xc9c4b6);
  // the tower
  const t0 = side ? W - 3.9 : -0.2, at = F.quad(t0, t0 + 4.1, -2.4, 1.7), m = mid(at), T = tower * high;
  S.prism(at, -1, T - 5.4, wall);
  for (const y2 of [T * 0.36, T - 5.5, T - 1.1]) S.prism(grow(at, 0.28), y2, y2 + 0.4, trim);
  for (const G of S.faces(at)) { for (const y2 of [T * 0.16, T * 0.46]) for (const u of y2 > T * 0.3 ? [1.3, 2.8] : [2.05]) G.box(u - 0.42, u + 0.42, 0, 0.1, y2, y2 + 2.3, 0x35424a, { shape: 4, rh: 0.42, dir: G.along(), pat: [GLASS, 0.42, 0.8], lit: 0.2 }); for (const u of [0.3, 1.45, 2.65, 3.8]) G.box(u - 0.28, u + 0.28, -0.56, 0, T - 5.1, T - 1.1, trim); for (const u of [0.9, 2.05, 3.2]) arch(G, u, 0.42, -0.5, 0, T - 2.6, T - 1.1, trim, { n: 6 }); }
  S.prism(circle(...m, 0.5, 8), T - 3.4, T - 2.5, 0x6b5a34), S.prism(grow(at, 0.35), T - 0.75, T + 1.3, tiles, { shape: 6, rh: 1.9 }), cross(m, T + 1.2);
};
/** The town hall of Πέραμα: a plain building of four floors. From memory. */
function townHall(S, [b]) {
  const R = b.rings[0], h = 13.6, q = frame(R, [-15085, 1322]), F = S.face(q[0], q[1], mid(q));
  S.flood = 0.4, S.prism(R, 0, h, 0xe9e4d6, { pat: [GLASS, 2.6, 3.4], from: 0.2, roof: 0xa9a294 });
  for (const y of [3.3, 6.7, 10.1, h - 0.3]) S.prism(grow(R, 0.35), y, y + 0.75, 0xf3f0e6, { roof: 0xa9a294 });
  F.box(F.L / 2 - 4, F.L / 2 + 4, 0, 3, 3.3, 3.8, 0x2b5f9c), F.sign('ΔΗΜΑΡΧΕΙΟ ΠΕΡΑΜΑΤΟΣ', F.L / 2, 0.45, 11.4, 1, 0x24507a, { glow: 0.5 });
  for (const [u, col] of [[F.L / 2 - 2, 0x0d5eaf], [F.L / 2 + 2, 0x1f3f8f]]) S.prism(circle(...F.at(u, 2.6), 0.05, 5), 3.8, 8.6, WHITE), F.box(u, u + 1.5, 2.58, 2.62, 7.4, 8.4, col);
}

/** With walls round all of it that is low enough for a car to hit: what these have before their fronts stands outside the outline of the map. */
const solid = (recipe) => (S, b) => {
  const low = [], own = S.prism;
  S.prism = (ring, y0, y1, ...o) => { if (y0 < 2 && y1 > 0.6) low.push(...ring); return own.call(S, ring, y0, y1, ...o); };
  recipe(S, b), delete S.prism;
  const P = low.sort((m, n) => m[0] - n[0] || m[1] - n[1]), half = (list) => list.reduce((h, p) => { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); return h.push(p), h; }, []);
  S.block([...half(P).slice(0, -1), ...half(P.slice().reverse()).slice(0, -1)]);
};

export const NORTHERN = [
  ['Βίλα Ατλαντίς', [6726, -11552], ['w1027287665'], solid(atlantis), 700],
  ['Έπαυλη Αποστολίδη', [6417, -11162], ['w1093657075'], solid(apostolidi), 900],
  ['Έπαυλη Ζούρα', [6728, -11499], ['w1093937790'], solid(zoura), 700],
  ['Έπαυλη Ζερβουδάκη', [6353, -11370], ['w1097585034'], solid(zervoudaki), 700],
  ['Βίλα Καζούλη', [6634, -10216], ['w286715158'], solid(kazouli), 1100],
  ['Πλατεία Πλατάνου', [6803, -10752], ['w1075949217'], solid(platanos), 700],
  ['Αγορά Κηφισιάς', [7143, -10793], ['w1077112775'], solid(agora), 600],
  ['Δεξαμενή Άλσους Κηφισιάς', [6722, -10752], [], cistern, 500],
  ['Σταθμός Κηφισιάς', [6447, -10828], [], terminus, 900],
  ['Ξενοδοχείο Πεντελικόν', [7721, -11034], ['w374724949'], solid(pentelikon), 1100],
  ['Μουσείο Δροσίνη', [6776, -10621], ['w299059456'], drosinis, 500],
  ['Αγία Μαρίνα Εκάλης', [9004, -14681], ['w392651277'], solid(parish({ wall: 0xefe6d0, west: [8980, -14700], tower: 16, porch: 'columns' })), 1200],
  ['Προφήτης Ηλίας Περάματος', [-14986, 845], ['w265084399'], solid(parish({ wall: 0xf4f1e9, west: [-15012, 862], tower: 17, tiles: 0xa64f3a, side: 1 })), 3000],
  ['Άγιος Γεώργιος Περάματος', [-15139, 1333], ['w226430760'], solid(parish({ wall: 0xeadfc4, west: [-15170, 1330], tower: 18, porch: 'columns' })), 1600],
  ['Δημαρχείο Περάματος', [-15085, 1338], ['w266141903'], solid(townHall), 900],
];
