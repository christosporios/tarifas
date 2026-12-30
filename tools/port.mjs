// The port of Πειραιάς from Κερατσίνι round to the lion: shapes for tools/more.mjs, in the same words as there.
// Places and outlines are those of OpenStreetMap; colours, storeys and openings are from the photographs of Wikimedia Commons named beside each, heights were estimated on them against doors, people and cars.
// Walls are named by their number in the outline, as in piraeus.mjs. This file and more.mjs need each other: only more.mjs may be imported first.
import { GLASS, LOUVRE, PUNCHED, ROUGH, SLABS, SLOTS, WHITE, circle, grow, range } from './site.mjs';
import { hoop, light, mid, stack } from './more.mjs';
import { based, wall } from './piraeus.mjs';
import { cabin, cruiser, ferry, ship } from './seaside.mjs';

const CEMENT = 0xb3aa98, IRON = 0x33363a, DARK = 0x23282d, RUST = 0x7d4f3a, YELLOW = 0xe0b12f, BRICK = 0xb5623a, STEEL = 0x8b95a0, BLUE = 0x2456a6;
const water = 0.05;

// ---------------------------------------------------------------- the lion
/** A limb between two points in the air, round, as thick as told at each end. */
function limb(S, a, b, ra, rb, col, n = 9) {
  const d = b.map((v, k) => v - a[k]), l = Math.hypot(...d), t = d.map((v) => v / l), h = Math.hypot(t[0], t[2]);
  const r = h > 0.05 ? [-t[2] / h, 0, t[0] / h] : [1, 0, 0], u = [t[1] * r[2] - t[2] * r[1], t[2] * r[0] - t[0] * r[2], t[0] * r[1] - t[1] * r[0]];
  const ring = (c, q) => Array.from({ length: n }, (_, k) => { const p = (k / n) * 2 * Math.PI; return [0, 1, 2].map((i) => c[i] + (r[i] * Math.cos(p) + u[i] * Math.sin(p)) * q); });
  const at = (s) => a.map((v, k) => v + d[k] * s), end = (c, q, s) => c.map((v, k) => v + t[k] * q * s);
  S.skin([ring(end(a, ra, -0.75), ra * 0.55), ring(a, ra), ring(at(0.5), (ra + rb) / 2), ring(b, rb), ring(end(b, rb, 0.75), rb * 0.55)], col, { smooth: true, whole: true });
}
/** The Lion of Piraeus: a copy of the one that Morosini took to Venice in 1688. It sits on a tall pedestal and looks out over the harbour. Commons: Marble statue of a lion in the harbour of Piraeus on August 20, 2021.jpg */
function lion(S) {
  const [x, z] = [-9209, 4050], marble = 0xe9e1cf, shade = 0xcbbd9f, q = (d) => [[x - d, z - d], [x + d, z - d], [x + d, z + d], [x - d, z + d]], top = 4.1, k = 1.42; // about as tall as its pedestal
  S.flood = 0.7;
  S.prism(q(3.1), 0, 0.55, 0xb9b09c, { pat: [ROUGH, 0.6, 0.3] }), S.prism(q(1.75), 0.5, 0.8, marble);
  S.skin([q(1.5).map((p) => [p[0], 0.7, p[1]]), q(1.26).map((p) => [p[0], top - 0.25, p[1]])], marble, { pat: [SLABS, 0.8] }), S.prism(q(1.42), top - 0.25, top, marble);
  // [forward, to the right, up]: he looks north, to the water
  const at = ([f, r, y]) => [x + r * k, top + y * k, z - f * k], L = (a, b, ra, rb, col = marble) => limb(S, at(a), at(b), ra * k, rb * k, col);
  L([-0.42, 0, 0.5], [0.2, 0, 1.5], 0.44, 0.4), L([0.22, 0, 0.95], [0.3, 0, 1.65], 0.34, 0.4);
  for (const s of [-1, 1]) {
    L([-0.45, 0.3 * s, 0.36], [0, 0.36 * s, 0.36], 0.34, 0.24), L([-0.1, 0.4 * s, 0.12], [0.34, 0.4 * s, 0.1], 0.13, 0.12);
    L([0.36, 0.22 * s, 1.15], [0.46, 0.22 * s, 0.14], 0.18, 0.13), L([0.44, 0.22 * s, 0.1], [0.68, 0.22 * s, 0.09], 0.13, 0.11);
    L([0.4, 0.13 * s, 1.75], [0.44, 0.12 * s, 1.3], 0.15, 0.07, shade), L([0.6, 0.1 * s, 2.32], [0.5, 0.12 * s, 2.38], 0.07, 0.08);
  }
  L([0.08, 0, 1.6], [0.24, 0, 2.1], 0.44, 0.45, shade), L([0.24, 0, 2.1], [0.22, 0, 2.42], 0.43, 0.27, shade), L([0.4, 0, 2.24], [0.54, 0, 2.2], 0.25, 0.22), L([0.56, 0, 2.15], [0.7, 0, 2.11], 0.18, 0.16), L([-0.7, 0, 0.14], [-0.5, 0.5, 0.1], 0.08, 0.06);
  // the mane: two rows of locks that stand out round the face, longer below
  for (const [n, f, near, far, back] of [[11, 0.36, 0.2, 0.42, 0.14], [13, 0.18, 0.26, 0.54, 0.2]]) for (let i = 0; i < n; i++) {
    const t = ((i + (n - 11) / 4) / n) * 2 * Math.PI, [r, u] = [Math.sin(t), Math.cos(t)], long = u < 0 ? 1.18 : 0.86;
    L([f, r * near, 2.2 + u * near], [f - back, r * far * long, 2.18 + u * far * long], 0.14, 0.07, i % 2 ? shade : 0xd6c9ae);
  }
  // the terrace round it, with its low wall
  const T = [[x - 9, z - 6], [x + 9, z - 6], [x + 9, z + 5], [x - 9, z + 5]];
  for (const F of S.faces(T).slice(0, 2)) F.box(0, F.L, -0.45, 0, 0, 0.6, 0xc4baa4, { pat: [ROUGH, 0.6, 0.3] });
  S.block(q(3.1)), S.block([T[0], T[1], T[2]], false);
}

// ---------------------------------------------------------------- Ακτή Ξαβερίου and the cruise ships
/** The passenger station for cruises: cut stone, a tower, «welcome» over the door. Commons: Athens Port of Piraeus 01.jpg */
function cruises(S, [a, b]) {
  const R = a.rings[0], stone = 0xcdbb95, pat = [ROUGH, 0.8, 0.4], F = wall(S, R, 0), L = F.L, m = L * 0.44;
  S.flood = 0.5, S.prism(R, 0, 9.4, stone, { pat }), S.prism(grow(R, 0.2), 9.3, 9.8, 0xe6ddc6);
  if (b) S.prism(b.rings[0], 0, 8.2, stone, { pat }), S.prism(grow(b.rings[0], 0.2), 8.1, 8.6, 0xe6ddc6);
  const flip = F.at(0, 0)[1] > F.at(L, 0)[1], u = (v) => (flip ? L - v : v), box = (p, q, ...o) => F.box(Math.min(u(p), u(q)), Math.max(u(p), u(q)), ...o);
  box(0.4, 4.2, -4, 0.35, 0, 13.4, stone, { pat }), box(0.2, 4.4, -4.2, 0.55, 13.2, 13.7, 0xe6ddc6), box(2, 2.7, 0.3, 0.42, 4, 10.5, DARK);
  box(m - 7, m + 7, -1, 0.3, 0, 10.6, stone, { pat }), box(m - 5.8, m + 5.8, 0.25, 0.4, 5.6, 7.6, 0xe9e1cc);
  for (const w of [-4, 0, 4]) box(m + w - 1.6, m + w + 1.6, 0.38, 0.46, 5.8, 7.4, DARK, { pat: [GLASS, 0.5, 0.45], from: 5.8, lit: 0.7 });
  F.sign('ΚΑΛΩΣ ΗΡΘΑΤΕ ΣΤΟΝ ΠΕΙΡΑΙΑ', u(m), 0.35, 9.5, 0.62, BLUE, { glow: 0.4 }), F.sign('WELCOME TO PIRAEUS', u(m), 0.35, 8.5, 0.62, BLUE, { glow: 0.4 });
  box(m - 3.4, m + 3.4, 0.3, 0.42, 0.2, 3.1, DARK, { pat: [GLASS, 1.7, 2.9], lit: 0.8 }), box(m - 4.4, m + 4.4, 0.3, 2.2, 3.3, 3.55, STEEL), F.sign('DEPARTURES', u(m), 2.2, 3.85, 0.5, BLUE, { glow: 0.6 });
  hoop(F, u(L - 4), 0.95, 0.18, 0, 0.12, 6.2, 0xe6ddc6), light(F, u(L - 4), 1.7, 5.3, 7.1, { frame: 0xe6ddc6, rim: 0.15 }), box(L - 6, L - 2, 0, 0.12, 0.6, 3, DARK, { pat: [GLASS, 1.3, 2.4], lit: 0.6 });
}
/** The two lights at the mouth of the harbour, each on a yellow block. Whoever comes in has the red one on his left. Commons: Port Lighthouse - panoramio.jpg; the green one is drawn after it. */
const beacon = (x, z, col) => (S) => {
  S.y = water, S.flood = 0.5;
  const c = [x, z], q = circle(...c, 3.1, 4);
  S.prism(q, 0, 2.6, YELLOW, { pat: [ROUGH, 1.1, 0.6] }), S.prism(grow(q, 0.2), 2.5, 2.9, 0xe9c65a);
  S.prism(circle(...c, 0.95, 14), 2.8, 10.4, WHITE), S.prism(circle(...c, 0.98, 14), 7.4, 8.9, col), S.prism(circle(...c, 1.7, 8), 10.2, 10.4, STEEL), S.prism(circle(...c, 1.7, 8), 10.4, 11.4, IRON, { pat: [SLOTS, 0.35, 1], lit: 0, holes: [circle(...c, 1.62, 8)] });
  S.prism(circle(...c, 0.9, 6), 10.4, 12, WHITE), S.prism(circle(...c, 0.32, 8), 12, 12.9, col, { flood: 1 });
};

// ---------------------------------------------------------------- Ηετιώνεια
/** The grain silo of the port, 1936: bins of concrete under a gallery, and a tower with the wheel of the ΟΛΠ. Commons: Drapetsona - panoramio.jpg (the great posters on it have gone since) */
function silo(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 2), L = F.L, wide = 19, col = 0xada38e, pale = 0xbdb39d;
  S.flood = 0.3, S.prism(R, 0, 7, CEMENT, { pat: [PUNCHED, 4, 3.4], lit: 0.1 }), S.prism(grow(R, 0.3), 6.8, 7.4, pale);
  const bins = (u0, u1) => { F.box(u0, u1, -wide - 3, -3, 7, 31, col, { pat: [SLABS, 5.4, 3.2], from: 7 }), F.box(u0 - 0.3, u1 + 0.3, -wide - 3.3, -2.7, 30.6, 31.2, pale), F.box(u0 + 0.6, u1 - 0.6, -wide - 2, -4, 31.2, 34.2, col, { pat: [PUNCHED, 3, 2.8], from: 31.2, lit: 0.1 }), F.box(u0 + 0.2, u1 - 0.2, -wide - 2.4, -3.6, 34.1, 34.6, pale); };
  bins(L * 0.08, L * 0.47), bins(L * 0.53, L * 0.92), F.box(L * 0.47, L * 0.53, -wide, -8, 7, 30, 0x8f8673);
  for (const y of range(8, 28, 6)) F.box(L * 0.475, L * 0.525, -8, -7.2, y, y + 0.2, RUST), F.beam(L * 0.475, y, L * 0.525, y + 4, 0.16, -7.4, -7.2, RUST);
  // the tower, and the wheel on it
  const t = [L * 0.9 - 9, L * 0.9], y = 42, m = (t[0] + t[1]) / 2;
  F.box(t[0], t[1], -wide + 1, -6, 31, y, col, { pat: [PUNCHED, 3, 3.6], from: 31, lit: 0.1 }), F.box(t[0] - 0.3, t[1] + 0.3, -wide + 0.7, -5.7, y - 0.3, y + 0.3, pale);
  for (const r of [2.5, 1.5]) for (const s of [1, -1]) for (let k = 0; k < 10; k++) { const [p, q] = [k, k + 1].map((i) => (Math.PI * i) / 10); F.beam(m - r * Math.cos(p), y + 3.1 + s * r * Math.sin(p), m - r * Math.cos(q), y + 3.1 + s * r * Math.sin(q), 0.34, -11.7, -11.3, 0xd8492a, { flood: 1 }); }
  F.sign('ΟΛΠ', m, -11.2, y + 3.1, 1.3, 0xd8492a, { glow: 1 }), F.box(m - 0.12, m + 0.12, -11.6, -11.4, y, y + 1, IRON);
}
/** The brick warehouse beside it: six floors of long windows between yellow beams. Commons: Drapetsona - panoramio.jpg, SS Hellas Liberty (restored).jpg */
function brick(S, [b]) {
  const R = b.rings[0], n = 6, H = 4, top = n * H + 0.6;
  S.flood = 0.3, S.prism(R, 0, top, BRICK, { pat: [ROUGH, 0.7, 0.3], roof: 0x9a9184 }), S.prism(grow(R, 0.18), top - 0.3, top + 0.5, 0xc2a25a, { roof: 0x9a9184 });
  for (let f = 1; f <= n; f++) S.prism(grow(R, 0.1), f * H - 0.25, f * H + 0.25, 0xd2a03c);
  R.forEach((p, k) => {
    const F = wall(S, R, k), many = Math.max(1, Math.round(F.L / 6.2)), w = F.L / many;
    if (F.L < 4) return;
    for (let i = 0; i <= many; i++) F.box(Math.max(0, w * i - 0.22), Math.min(F.L, w * i + 0.22), 0, 0.14, 0, top, 0xc98f3a);
    for (let f = 0; f < n; f++) for (let i = 0; i < many; i++) F.box(w * i + 0.6, w * (i + 1) - 0.6, 0, 0.08, f * H + 1.7, f * H + 3.3, 0x4b4a42, { pat: [GLASS, 0.6, 0.55], from: f * H + 1.7, lit: 0.06 });
    if (F.L > 25) F.box(1, F.L - 1, 0, 1.25, 3.9, 4.1, 0x77706a);
  });
}
/** Μεγάλη Αποθήκη and the shop at its end: brick in a yellow frame, large panes. Commons: Drapetsona - panoramio.jpg, at its right edge */
const frames = (h, floors) => (S, [b]) => {
  const R = b.rings[0], H = h / floors;
  S.flood = 0.35, S.prism(R, 0, h, BRICK, { pat: [ROUGH, 0.6, 0.25], roof: 0xb4aca0 }), S.prism(grow(R, 0.7), h - 0.35, h + 0.1, 0xe2bd52, { roof: 0xb4aca0 });
  for (let f = 1; f < floors; f++) S.prism(grow(R, 0.35), H * f - 0.3, H * f + 0.2, 0xe2bd52);
  R.forEach((p, k) => { const F = wall(S, R, k), n = Math.max(1, Math.round(F.L / 6)), w = F.L / n; for (let i = 0; i <= n; i++) F.box(Math.max(0, w * i - 0.3), Math.min(F.L, w * i + 0.3), 0, 0.18, 0, h - 0.3, 0xe2bd52); for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) F.box(w * i + 0.7, w * (i + 1) - 0.7, 0, 0.1, H * f + (f ? 0.8 : 1.4), H * (f + 1) - 0.7, 0x2c3a38, { pat: [GLASS, 0.8, 0.8], from: H * f + 0.8, lit: 0.35 }); });
};
/** The stone warehouse. Only its name and outline are known: stone, a row of doors and a tiled roof are a guess. */
function stone(S, [b]) {
  const R = b.rings[0], h = 6.4, tiles = 0xa5674a;
  S.flood = 0.35, S.prism(R, 0, h, 0xc4b28e, { pat: [ROUGH, 0.9, 0.42] }), S.prism(grow(R, 0.4), h - 0.2, h + 4.4, tiles, { shape: 2, rh: 4.4 });
  R.forEach((p, k) => { const F = wall(S, R, k), n = Math.round(F.L / 7); for (let i = 0; i < n; i++) light(F, (F.L * (i + 0.5)) / n, 2.6, 0.3, 4.6, { frame: 0xe0d3b4, rim: 0.3, glass: 0x4c3a2c, door: true, lit: 0.05 }); });
}
/** The shelter along the west quay: a flat roof of concrete on posts. Commons: SS Hellas Liberty (restored).jpg, below the silo */
function shelter(S, [b]) {
  const R = b.rings[0];
  S.flood = 0.25, S.prism(grow(R, -0.6), 0, 5, 0x6f675a, { pat: [LOUVRE, 5, 1.2], lit: 0.05 }), S.prism(R, 5, 5.7, CEMENT);
  R.forEach((p, k) => { const F = wall(S, R, k); if (F.L > 6) F.fins(0.4, F.L - 0.4, Math.round(F.L / 6), 0.5, -0.5, 0, 0, 5, CEMENT); });
}
/** A quay crane of the old sort: a gantry on four legs, a cabin that turns, a lattice jib. Commons: SS Hellas Liberty (restored).jpg */
function derrick(S, [x, z], h, dir, ground) {
  const F = S.face([x - Math.cos(h) * 4, z - Math.sin(h) * 4], [x + Math.cos(h) * 4, z + Math.sin(h) * 4], [x - dir * Math.sin(h) * 5, z + dir * Math.cos(h) * 5]), g = ground;
  for (const u of [0, 8]) for (const v of [-3, 3]) F.box(u - 0.35, u + 0.35, v - 0.35, v + 0.35, g, g + 9, YELLOW);
  F.box(-0.6, 8.6, -3.6, 3.6, g + 9, g + 10, YELLOW), F.box(1.6, 6.4, -4.4, 2.4, g + 10, g + 14, 0xcfc9b8, { pat: [GLASS, 1.6, 2], from: g + 10, lit: 0.1 }), F.box(3.6, 4.4, -1.6, -0.8, g + 14, g + 24, 0x5b5f5e);
  const J = S.face(F.at(4, 0), F.at(4, 9), F.at(12, 4)); J.beam(0, g + 13, 17, g + 31, 0.5, -0.9, -0.6, YELLOW), J.beam(0, g + 13, 17, g + 31, 0.5, 0.6, 0.9, YELLOW), J.beam(-1.2, g + 24, 17, g + 31.2, 0.12, -0.06, 0.06, IRON);
  J.box(16.9, 17, -0.05, 0.05, g + 16, g + 31, IRON), J.box(16.6, 17.3, -0.3, 0.3, g + 15, g + 16, IRON);
}
const quayCranes = (S) => { S.flood = 0.2; const QUAY = Math.atan2(3740 - 3601, -9137 + 9033); for (const p of [[-9056, 3636], [-9080, 3667], [-9122, 3721]]) derrick(S, p, QUAY, 1, S.H(...p) - S.y + 5.6); };
/** Hellas Liberty, 1943, one of the last three of 2,710: a museum. Commons: SS Hellas Liberty (restored).jpg */
const liberty = (stern, bow) => (S) => {
  const V = ship(S, stern, bow, 17.3, water, [[0, 0.5], [0.04, 0.8], [0.1, 0.98], [0.2, 1], [0.78, 1], [0.88, 0.8], [0.95, 0.42], [1, 0.05]]), { F, L, hull, drum, line } = V, grey = 0x9aa09e, buff = 0xd2a24a;
  S.flood = 0.3, S.prism(hull(0.1), 0, 2, 0x1f6b45), S.prism(hull(), 2, 7.6, grey, { roof: 0x8c7a62 }), S.prism(hull(0, 0.84), 7.6, 9.4, grey, { roof: 0x8c7a62 }), S.prism(hull(0, 0, 0.1), 7.6, 8.6, grey);
  cabin(V, L * 0.42, L * 0.57, 6.8, 7.6, 10.4, WHITE, { pat: [GLASS, 1.7, 2.8], lit: 0.2 }), cabin(V, L * 0.43, L * 0.56, 6, 10.4, 13, WHITE, { pat: [GLASS, 1.7, 2.6], lit: 0.2 }), cabin(V, L * 0.5, L * 0.555, 5, 13, 15.4, WHITE, { pat: [GLASS, 1.2, 2.4], lit: 0.3 }), cabin(V, L * 0.03, L * 0.09, 4, 7.6, 10.2, WHITE);
  drum(L * 0.465, 0, 1.6, 13, 19, buff), drum(L * 0.465, 0, 1.63, 16.2, 17.8, BLUE), drum(L * 0.465, 0, 1.66, 18.3, 19.1, IRON);
  for (const u of [0.24, 0.65, 0.83]) { for (const v of [-2.4, 2.4]) drum(L * u, v, 0.32, 7.6, 21, buff, {}, 8); F.box(L * u - 0.3, L * u + 0.3, -3, 3, 20.4, 21, buff), drum(L * u, 0, 0.2, 21, 28, 0x6a6a60, {}, 6); for (const s of [-1, 1]) for (const v of [-2.4, 2.4]) line(L * u, v, 9.6, L * u + s * 13, v * 1.5, 19, 0.28, buff), line(L * u, v, 20.6, L * u + s * 13, v * 1.5, 19, 0.06, IRON); }
  for (const u of [0.15, 0.32, 0.62, 0.74, 0.9]) F.box(L * u - 5, L * u + 3, -2.7, 2.7, 7.6, 8.7, 0x7e847f);
  const P = S.face(F.at(L * 0.9, -8.6), F.at(L * 0.98, -3), F.at(L * 0.9, 0)); P.sign('HELLAS LIBERTY', P.L / 2, 1.2, 8.3, 0.9, IRON);
};
/** The two towers of the ancient gate of Ηετιώνεια, as much of them as stands. Commons: Πύργος Ηεττωνίας 8630.jpg */
function gate(S) {
  S.flood = 0.55;
  for (const [x, z, h] of [[-8803, 3232, 2.6], [-8820, 3229, 1.7]]) { const y = S.H(x, z) - S.y, c = circle(x, z, 5, 18); S.prism(c, Math.min(0, y - 1), y + h, 0xcdbd9b, { pat: [ROUGH, 1.2, 0.55], roof: 0xb7a888 }), S.prism(circle(x + 1.4, z, 3.1, 9), y + h - 0.1, y + h + 0.6, 0xc3b390, { pat: [ROUGH, 1.2, 0.55] }), S.block(c.filter((_, k) => k % 2 === 0)); }
}

// ---------------------------------------------------------------- Ακτή Βασιλειάδη
/** Υπουργείο Ναυτιλίας, 2006: white terraces that step back from the water, in frames of blue steel. Commons: Building of the Headquarter of the Hellenic Coast Guard, Piraeus, Greece.jpg, Athens Port of Piraeus 05.jpg */
function ministry(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 2), L = F.L, H = 4, n = 5, deep = 58, white = 0xf0f1ee;
  S.flood = 0.45;
  for (let k = 0; k < n; k++) {
    const u0 = 2 + k * 3.4, u1 = L - 2 - k * 3.4, v = -k * 4.2;
    F.box(u0, u1, -deep, v - 1.4, k * H, (k + 1) * H, 0x2b3a46, { pat: [GLASS, 2.2, H], from: k * H, lit: 0.5 }), F.box(u0 - 0.3, u1 + 0.3, -deep - 0.3, v, (k + 1) * H - 0.45, (k + 1) * H, white), F.box(u0, u1, v - 0.25, v, k * H + (k ? 0 : 0.2), k * H + 1.15, white);
    F.fins(u0 + 2, u1 - 2, Math.round((u1 - u0) / 8), 0.5, v - 1.6, v - 0.2, k * H, (k + 1) * H, white);
    for (const u of [u0, u1]) F.box(u - 0.45, u + 0.45, v - 3.6, v + 0.3, k * H, (k + 1) * H + 1.6, BLUE);
    F.S.prism(F.quad(u0, u1, -deep, v), k * H, k * H + 0.02, white);
  }
  const u0 = 2 + n * 3.4 - 3, u1 = L - u0, top = n * H;
  F.box(u0, u1, -17.6, -17.2, top + 1, top + 1.5, BLUE), F.fins(u0, u1, 6, 0.7, -18, -16.9, top - 4, top + 1.5, BLUE), F.box(L * 0.3, L * 0.6, -40, -26, top, top + 3, white, { pat: [LOUVRE, 4, 0.5] });
}
/** Its tower, from which the harbour is watched. */
function watch(S, [b]) {
  const R = b.rings[0], c = mid(R), white = 0xeceeeb, o = (r) => circle(...c, r, 8);
  S.flood = 0.5, S.prism(circle(...c, 6, 4), 0, 24, white, { pat: [SLABS, 3, 3] });
  for (const F of S.faces(circle(...c, 6, 4))) F.box(F.L / 2 - 1.1, F.L / 2 + 1.1, 0, 0.1, 2, 23, 0x33424e, { pat: [GLASS, 1.1, 2.6], lit: 0.3 });
  for (const [r, y] of [[6.4, 24], [7.4, 27.4]]) S.prism(o(r), y, y + 1.3, white), S.prism(o(r - 0.4), y + 1.2, y + 3, 0x1f2a33, { pat: [GLASS, 1.5, 1.8], lit: 0.7 }), S.prism(o(r + 0.3), y + 2.9, y + 3.5, white);
  S.prism(o(4), 30.8, 32.6, white), S.prism(circle(...c, 0.16, 6), 32.6, 40, STEEL);
}
/** The conveyor that loads ships on the west mole: a covered belt on legs of steel, 10 m up. Height and sort are those of the map. */
function conveyor(S, [b]) {
  const R = b.rings[0], F = S.face(R[0], R[2], [-9990, 3880]); // its east side, a little bent
  S.flood = 0.15, F.box(0, F.L, -4.6, -0.6, 7.4, 10, 0x8f8a7c, { pat: [LOUVRE, 6, 0.6], from: 7.4, lit: 0.05 }), F.box(-0.2, F.L + 0.2, -4.9, -0.3, 9.9, 10.3, RUST);
  for (const u of range(3, F.L - 3, 16)) for (const v of [-4.2, -1]) F.box(u - 0.2, u + 0.2, v - 0.2, v + 0.2, 0, 7.4, 0x6d5a4a);
  for (const u of range(3, F.L - 20, 8)) F.beam(u, 1, u + 8, 7, 0.16, -2.7, -2.5, 0x6d5a4a);
}

// ---------------------------------------------------------------- Δραπετσώνα
/** The fertiliser works, 1909, a ruin: low walls of stone and brick, a rusty frame over them, two drums of tin on top. Commons: Powerplant-piraeus-51 hg.jpg, Powerplant-piraeus-31 hg.jpg */
function works(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 0), L = F.L, W = 62, pat = [ROUGH, 0.8, 0.4];
  S.flood = 0.12;
  R.forEach((p, k) => { const E = wall(S, R, k), n = Math.round(E.L / 7); E.box(0, E.L, -0.7, 0, 0, 7.6, k % 2 ? 0xa3937b : 0x99604a, { pat }), E.box(0, E.L, -0.8, 0.1, 7.3, 7.7, 0x8c7f6c); for (let i = 0; i < n; i++) light(E, (E.L * (i + 0.5)) / n, 3, 0.4, 5.4, { frame: 0x8a5a45, glass: 0x2a2521, lit: 0, rim: 0.25, bars: [3, 6] }); });
  F.box(4, L - 4, -W + 6, -6, 7.6, 11.6, 0x84503d, { pat: [LOUVRE, 5, 1.1], lit: 0 });
  for (const v of [-6, -W / 2, -W + 6]) for (const u of range(6, L - 6, 9)) F.box(u - 0.18, u + 0.18, v - 0.18, v + 0.18, 0, 17, RUST);
  for (const y of [12, 14.4, 16.8]) for (const v of [-6, -W / 2, -W + 6]) F.box(6, L - 6, v - 0.14, v + 0.14, y, y + 0.28, RUST);
  for (const y of [14.4, 16.8]) for (const u of range(6, L - 6, 9)) F.box(u - 0.12, u + 0.12, -W + 6, -6, y, y + 0.24, RUST);
  for (const u of range(6, L - 15, 8)) F.beam(u, 12, u + 8, 16.8, 0.16, -6.1, -5.9, RUST);
  for (const [u, v] of [[L * 0.35, -W * 0.4], [L * 0.7, -W * 0.55]]) F.S.prism(F.quad(u - 9, u + 9, v - 1.9, v + 1.9), 17, 20.6, 0xb9bdbb, { shape: 4, rh: 1.9, dir: (F.along() + 90) % 360 });
}
/** The bins beside its chimney. Commons: Powerplant-piraeus-51 hg.jpg */
function bins(S, [b]) {
  const R = b.rings[0], xs = R.map((p) => p[0]), zs = R.map((p) => p[1]), [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)], r = (z1 - z0) / 4;
  S.flood = 0.12;
  for (let i = 0; i < 3; i++) for (const z of [z0 + r, z1 - r]) S.prism(circle(x0 + r + (i * (x1 - x0 - 2 * r)) / 2, z, r, 14), 0, 20, CEMENT, { pat: [SLABS, 30, 3] });
  S.prism(R, 19.6, 20.3, 0xa39b8a), S.prism([[x0 + 2, z0 + 3], [x1 - 6, z0 + 3], [x1 - 6, z1 - 3], [x0 + 2, z1 - 3]], 20.2, 24.4, 0xb0a896, { pat: [PUNCHED, 3, 3.6], from: 20.2, lit: 0 });
}

// ---------------------------------------------------------------- Κερατσίνι, and Νέο Ικόνιο across the water
const HOOPS = [CEMENT, CEMENT, 0xb0493a, 0xe0dacd, 0xb0493a, 0xe0dacd, 0xb0493a, 0xe0dacd, 0xb0493a, 0xe0dacd, 0xb0493a];
/** The chimney of the power station of Άγιος Γεώργιος. Commons: Λιπάσματα Δραπετσώνας 5344.jpg, behind the other one: about as tall as four fifths of it */
const power = (S) => { stack(96, HOOPS, { lamps: true })(S, [{ rings: [circle(-10916, 2393, 3.6, 18)] }]), S.block(circle(-10916, 2393, 3.7, 8)); };
/** The fish market: a long shed over the water. Its place, size and name are the map's, the rest a guess. */
function fish(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 1), B = wall(S, R, 3);
  S.flood = 0.4, S.prism(R, 0, 6, 0xe4e1d6), S.prism(grow(R, 1.1), 6, 6.7, 0x3f6f93), S.prism(grow(R, -5), 6.7, 8.6, 0xd9d6cb, { pat: [GLASS, 3, 1.8], from: 6.7, lit: 0.6 });
  for (const E of [F, B]) { const n = Math.round(E.L / 7); for (let k = 0; k < n; k++) E.box((E.L * (k + 0.15)) / n, (E.L * (k + 0.85)) / n, 0, 0.08, 0.2, 4, k % 3 ? 0x7f96a3 : DARK, { pat: [LOUVRE, 5, 0.35], lit: 0.2 }); E.sign('ΙΧΘΥΟΣΚΑΛΑ ΚΕΡΑΤΣΙΝΙΟΥ', E.L / 2, 0.1, 5.1, 0.9, 0x24507a, { glow: 0.5 }); }
}
/** The gantry cranes of the container port. Where they stand is the map's; the arms that no ship needs are up. Commons: Container port of Piraeus 2026.jpg */
const GANTRIES = [[-11871, 1994, 0, 0], [-11876, 1855, 0, 1], [-11949, 1819, 0, 0], [-12152, 2024, 0, 1], [-12239, 2520, 1, 0], [-12308, 2232, 1, 0], [-12371, 1960, 0, 0], [-12529, 2419, 1, 0], [-12578, 2423, 1, 0], [-12672, 2233, 1, 0], [-12721, 2232, 1, 0], [-12776, 2282, 1, 0]];
function gantries(S) {
  S.y = water, S.flood = 0.3;
  GANTRIES.forEach(([x, z, down, amber], k) => {
    const F = S.face([x - 9, z], [x + 9, z], [x, z - 9]), J = S.face([x, z], [x, z + 9], [x - 9, z]), col = amber || k % 5 === 4 ? 0xc4632c : 0x2d62ad;
    F.box(-12, 30, -36, 6, 0, 2.6, 0x9c968a);
    for (const u of [0, 18]) for (const v of [0, -26]) F.box(u - 0.8, u + 0.8, v - 0.8, v + 0.8, 2.6, 42, col);
    for (const v of [0, -26]) F.box(0, 18, v - 0.6, v + 0.6, 14, 15.4, col), F.box(0, 18, v - 0.6, v + 0.6, 40, 42, col);
    J.box(-46, 2, -4, -2.6, 42, 44.4, col), J.box(-46, 2, 2.6, 4, 42, 44.4, col), J.box(-24, -10, -5, 5, 44.4, 50, col), F.box(8.2, 9.8, -0.8, 0.8, 42, 70, col), F.box(8.2, 9.8, -14, -12.6, 42, 58, col);
    if (down) J.box(2, 58, -4, -2.6, 42, 44, col), J.box(2, 58, 2.6, 4, 42, 44, col), J.beam(0, 69, 54, 43.5, 0.5, -0.3, 0.3, col);
    else J.beam(2, 43, 19, 94, 2, -4, -2.6, col), J.beam(2, 43, 19, 94, 2, 2.6, 4, col), J.beam(0, 69, 14, 78, 0.5, -0.3, 0.3, col);
    J.beam(-40, 44, 0, 69, 0.5, -0.3, 0.3, col);
  });
}
/** A wooden fishing boat, or a small working one. */
function boat(S, [x, z], h, long, paint) {
  const V = ship(S, [x - (Math.cos(h) * long) / 2, z - (Math.sin(h) * long) / 2], [x + (Math.cos(h) * long) / 2, z + (Math.sin(h) * long) / 2], long * 0.3, water), { L, hull, drum, line } = V, w = long * 0.15;
  S.prism(hull(0.1), 0, 0.4, 0x7a2c26), S.prism(hull(), 0.3, long * 0.12, paint, { roof: 0xa58a66 }), S.prism(hull(-0.08), long * 0.1, long * 0.125, WHITE), cabin(V, L * 0.22, L * 0.42, w * 0.55, long * 0.12, long * 0.12 + 2.3, WHITE, { pat: [GLASS, 0.9, 2], lit: 0.4 }), drum(L * 0.5, 0, 0.1, long * 0.12, long * 0.55, 0x8a6a44, {}, 6), line(L * 0.5, 0, long * 0.5, L * 0.12, 0, long * 0.3, 0.08, 0x8a6a44);
}
const fleet = (list) => (S) => { S.flood = 0.35; for (const b of list) boat(S, ...b); };
const LOOKS = [{ hull: 0x1f3f77, stripe: 0xf1f0ec, funnel: 0xd9a441 }, { hull: 0x2b5f9c, stripe: 0xf1f0ec, funnel: 0x1f3f77, twin: true }, { hull: 0xf1f0ec, stripe: 0x2b5f9c, funnel: 0x2b5f9c }, { hull: 0x1d2f55, stripe: 0xd9a441, funnel: 0xf1f0ec }];
/** Ferries that wait at Κερατσίνι with their doors to the quay, and two cruise ships on the south side. [stern, bow, beam]. No company's colours or names. */
export const MOORED = [
  ...[[-11222, 2736, 158, 24], [-11224, 2772, 150, 23], [-11228, 2808, 165, 25], [-11230, 2846, 142, 23]].map(([x, z, l, w], k) => [`Πλοίο Κερατσινίου ${k + 1}`, [x, z], [x - l, z], w, ferry([x, z], [x - l, z], w, LOOKS[k]), 3000]),
  ['Κρουαζιερόπλοιο Ακτής Ξαβερίου', [-9330, 3972], [-9062, 3960], 32, cruiser([-9330, 3972], [-9062, 3960], 32), 3600], ['Κρουαζιερόπλοιο Ακτής Θεμιστοκλέους', [-9748, 4304], [-9806, 4500], 28, cruiser([-9748, 4304], [-9806, 4500], 28), 3600],
  ['Hellas Liberty', [-9094, 3644], [-9190, 3738], 17.3, liberty([-9094, 3644], [-9190, 3738]), 2600],
];
export const BOATS = [
  [[-10782, 1934], 0.2, 14, 0x2b6a9b], [[-10803, 1938], 0.3, 12, 0xf1f0ec], [[-10824, 1945], 0.2, 16, 0x2f6b57], [[-10846, 1948], 0.1, 13, 0x9a3b30], [[-10700, 2068], 0.05, 13, 0x2b6a9b], [[-10722, 2070], 0, 15, 0xf1f0ec], [[-10748, 2072], 0.05, 12, 0x3c7f9d], [[-10772, 2070], 0.1, 14, 0x9a3b30],
  [[-10890, 1945], -1.2, 18, 0x2b6a9b], [[-10925, 1950], -1.1, 17, 0x2f6b57],
];

const LAND = [
  // name, where, outlines, corners of the first, recipe, from how far one sees it
  ['Λέων του Πειραιώς', [-9209, 4050], [], 0, lion, 700],
  ['Επιβατικός Σταθμός Κρουαζιέρας', [-9640, 4460], ['w154257146', 'w383494573'], 8, cruises, 900],
  ['Σιλό ΟΛΠ', [-9000, 3575], ['w24821'], 5, silo, 4000],
  ['Μικρή Αποθήκη ΟΛΠ', [-8986, 3660], ['w154624995'], 6, brick, 2500],
  ['Μεγάλη Αποθήκη ΟΛΠ', [-8868, 3506], ['w154625009'], 4, frames(9, 2), 900],
  ['Κατάστημα Ηετιώνειας Ακτής', [-8918, 3567], ['w154624992'], 4, frames(5, 1), 600],
  ['Πέτρινη Αποθήκη ΟΛΠ', [-9255, 3528], ['w154625006'], 4, stone, 900],
  ['Υπόστεγο Ηετιώνειας Ακτής', [-9070, 3670], ['w552009261'], 11, shelter, 900],
  ['Γερανοί Ηετιώνειας Ακτής', [-9080, 3667], [], 0, quayCranes, 2500],
  ['Ηετιώνεια Πύλη', [-8811, 3231], [], 0, gate, 700],
  ['Υπουργείο Ναυτιλίας', [-9486, 3645], ['w154821380'], 10, ministry, 2500],
  ['Πύργος ελέγχου λιμανιού', [-9556, 3663], ['w154821381'], 6, watch, 3500],
  ['Ταινιόδρομος Κράκαρη', [-9956, 3885], ['w154820446'], 9, conveyor, 2000],
  ['Εργοστάσιο Λιπασμάτων', [-10368, 3584], ['w156275143'], 4, works, 2500],
  ['Σιλό Λιπασμάτων', [-10430, 3502], ['w156275147'], 4, bins, 2500],
  ['Καμινάδα Αγίου Γεωργίου', [-10916, 2393], [], 0, power, 6000],
  ['Ιχθυόσκαλα Κερατσινίου', [-10710, 2019], ['w156707703'], 4, fish, 1500],
];
export const PORT = [
  ...LAND.map(([name, at, ids, corners, recipe, seen]) => [name, at, ids, based(name, corners, recipe, 1.6), seen]),
  ['Φάρος λιμανιού, κόκκινος', [-9903, 4091.7], ['w954149340'], beacon(-9903, 4091.7, 0xb3262c), 2500],
  ['Φάρος λιμανιού, πράσινος', [-9984, 4312], [], beacon(-9984, 4312, 0x1f7a4a), 2500],
  ['Γερανοί Νέου Ικονίου', [-12250, 2150], [], gantries, 9999],
  ...MOORED.map(([name, a, b, , recipe, seen]) => [name, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [], recipe, seen]),
  ['Ψαρόβαρκες Κερατσινίου', [-10800, 1990], [], fleet(BOATS), 900],
];
