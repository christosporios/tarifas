// The Royal Albert Hall, the museums and the universities of London: the third part of london-landmarks.mjs, which says how to read them. x goes WEST here. Drawn after photographs of each.
import { ARCHED, GLASS, LOUVRE, NEO, OFFICE, PUNCHED, SLABS, circle, every, grow, palace, portico, range } from '../site.mjs';
import { across, dome, light } from '../more.mjs';
import { arch, mid, ring, row } from './shapes.mjs';

const PORTLAND = 0xd9d3c4, PALE = 0xe6e1d4, LEAD = 0x767d80, SLATE = 0x4f565f, GOLD = 0xd6aa3c, COPPER = 0x86a99a, RED = 0x9c4630, BUFF = 0xcdb183, WHITE = 0xeef0ef, STOCK = 0xb59a6c, DARK = 0x22282c, NAVY = 0x14284f;
const turned = ([x, z], a, points) => points.map(([u, v]) => [x + Math.cos(a) * u - Math.sin(a) * v, z + Math.sin(a) * u + Math.cos(a) * v]);
const box = (c, a, u, v) => turned(c, a, [[-u, -v], [u, -v], [u, v], [-u, v]]);
/** The long wall of a building that looks towards [x, z]. */
const front = (S, R, [x, z]) => S.around(R).sort((p, q) => (q.n[0] * x + q.n[1] * z) * Math.min(q.L, 45) - (p.n[0] * x + p.n[1] * z) * Math.min(p.L, 45))[0];
const flag = (S, c, y, h, col = 0x1f3a7a) => { S.prism(circle(...c, 0.09, 5), y, y + h, 0xe8e8e4); S.prism([[c[0], c[1] - 0.03], [c[0] + 2.2, c[1] - 0.03], [c[0] + 2.2, c[1] + 0.03], [c[0], c[1] + 0.03]], y + h - 1.5, y + h - 0.2, col); };

/** The Royal Albert Hall, 1871: an oval of red brick and buff terracotta 83 m long, a frieze of mosaic all the way round it, and a roof of iron and glass. */
function albertHall(S, [b]) {
  const C = [1278, 999.7], A = Math.atan2(-0.993, 0.117), N = 48; (S.flood = 1), S.settle(circle(...C, 46, 24), 0.5);
  const oval = (d, n = 72) => turned(C, A, Array.from({ length: n }, (_, i) => { const t = (i / n) * 6.2832; return [Math.cos(t) * (43.4 + d), Math.sin(t) * (39 + d)]; }));
  S.prism(oval(0.7), 0, 3.3, BUFF), S.prism(oval(0), 3, 10, RED), S.prism(oval(0), 10, 18.4, BUFF, { roof: LEAD }), S.prism(oval(-0.9), 18, 22.4, RED), S.prism(oval(-0.6), 22.2, 26.4, BUFF, { roof: LEAD });
  for (const [d, y0, y1] of [[1.9, 3.3, 3.55], [0.45, 9.7, 10.5], [0.5, 17.7, 18.3], [1.5, 18.3, 18.75], [1.3, 19.5, 19.7], [-0.3, 22, 22.7], [0, 25.6, 26.1], [0.7, 26.1, 26.6], [-5.2, 30.2, 30.7], [-4.7, 30.7, 31.2]]) S.prism(oval(d), y0, y1, y0 === 3.3 ? 0x3c4042 : BUFF, { roof: LEAD });
  S.prism(oval(-0.5), 22.9, 25.5, 0x5d5a63, { pat: [SLABS, 1.9, 2.6] }), S.prism(oval(-5.6), 26, 30.4, RED, { roof: LEAD }), S.prism(oval(-5.4), 28, 28.35, BUFF);
  // the bays: a window with a flat head below, one with a round head above, and flat columns between them
  const P = oval(0, N), T = oval(1.35, N * 2);
  P.forEach((p, i) => {
    const F = S.face(p, P[(i + 1) % N], C), m = F.L / 2;
    light(F, m, 1.7, 4.6, 8.8, { frame: BUFF, rim: 0.4, flat: true, bars: [0.85, 1.4] }), F.box(m - 1.5, m + 1.5, 0, 0.3, 9, 9.3, BUFF);
    F.box(m - 1.75, m + 1.75, 0, 0.1, 10.9, 17.3, RED), light(F, m, 1.7, 11.6, 15.1, { v: 0.1, frame: BUFF, rim: 0.45, bars: [0.85, 1.6] });
    for (const u of [0.28, F.L - 0.28]) F.box(u - 0.28, u + 0.28, 0, 0.42, 10.5, 17.7, PALE);
    F.box(m - 0.9, m + 0.9, -1, -0.75, 19.6, 21.4, 0x2b3238), F.box(m - 1.15, m - 0.9, -1, -0.6, 19.4, 21.7, BUFF), F.box(m + 0.9, m + 1.15, -1, -0.6, 19.4, 21.7, BUFF);
  });
  T.forEach((p, i) => S.prism(circle(...p, 0.13, 4), 18.75, 19.5, BUFF)); // the balustrade of the balcony
  // the frieze: figures that one only guesses at from the road
  const Z = oval(-0.42, 96); Z.forEach((p, i) => { const F = S.face(p, Z[(i + 1) % 96], C), k = (i * 7919) % 13; F.box(0.3 + (k % 4) * 0.3, 1.3 + (k % 4) * 0.3, 0, 0.06, 23, 24.5 + (k % 5) * 0.16, k % 3 ? 0xcbb791 : 0xa88f6c); });
  // the roof of glass: thirty ribs of iron that meet under a round lantern
  const at = (t, k, up = 0) => { const s = Math.cos(k * 1.35), q = turned(C, A, [[Math.cos(t) * 33.6 * s, Math.sin(t) * 29.4 * s]])[0]; return [q[0], 31 + 10.2 * Math.sin(k * 1.35) + up, q[1]]; }, K = 7, M = 30;
  for (let i = 0; i < M; i++) {
    const t = (i / M) * 6.2832, e = ((i + 1) / M) * 6.2832, w = 0.012;
    S.skin(Array.from({ length: K + 1 }, (_, k) => [at(t, k / K), at(e, k / K), at(e, k / K, -0.3), at(t, k / K, -0.3)]), 0xa9b6bf, { flood: 0.4, pat: [GLASS, 1.1] });
    S.skin(Array.from({ length: K + 1 }, (_, k) => [at(t - w, k / K, 0.05), at(t + w, k / K, 0.05), at(t + w, k / K, 0.5), at(t - w, k / K, 0.5)]), 0x5f676d);
  }
  S.prism(turned(C, A, circle(0, 0, 7, 20)), 40.6, 41.4, 0x59626a), S.prism(turned(C, A, circle(0, 0, 4.5, 20)), 41.4, 42.4, 0x8a949b, { shape: 5, rh: 0.9 });
  // the four porches; the one towards the park has the doors of the Queen
  for (const [k, far, half] of [[0, 51, 8.3], [Math.PI, 51, 8.3], [Math.PI / 2, 46, 8.3], [-Math.PI / 2, 46, 8.3]]) {
    const o = turned(C, A + k, [[far - 11, -half], [far - 11, half], [far, half], [far, -half]]), F = S.face(o[3], o[2], C), m = F.L / 2;
    S.prism(o, 0, 9.6, RED), S.prism(grow(o, 0.1), 0, 1.2, BUFF), S.prism(o, 9.6, 18.4, BUFF, { roof: LEAD }), S.prism(grow(o, 0.35), 9.4, 10.3, BUFF), S.prism(grow(o, 0.5), 18, 18.9, PALE, { roof: LEAD });
    for (const E of S.faces(o).slice(1)) { if (E.L < 9) continue; for (const u of [0.9, E.L - 0.9]) E.box(u - 0.9, u + 0.9, 0, 0.3, 0, 9.6, BUFF); light(E, E.L / 2, 6.2, 0.2, 6, { frame: BUFF, rim: 0.9, glass: 0x1f262b, bars: [1.2, 1.5], lit: 0.9 }); for (const u of range(E.L / 2 - 3.6, E.L / 2 + 3.6, 3)) light(E, u, 2, 11.2, 16.6, { frame: PALE, rim: 0.3, flat: true }); for (const u of [0.7, 2.1, E.L - 2.1, E.L - 0.7]) E.columns([u], 0.4, 0.3, 10.3, 18, PALE, 8); }
    for (const u of every(0.5, 1.02, 16)) F.box(u - 0.12, u + 0.12, 0.1, 0.35, 18.9, 19.8, PALE); F.box(0, F.L, 0.05, 0.4, 19.8, 20.05, PALE);
    F.sign('ROYAL ALBERT HALL', m, 0.25, 3.9, 0.55, GOLD, { glow: 0.5 }), F.steps(1, F.L - 1, 0.3, 4, PALE);
    if (!k) flag(S, F.at(m, -2), 18.9, 8);
  }
  b.walls = undefined;
}
/** The Queen's Tower, 1893: all that is left of the Imperial Institute, 87 m with a copper dome. */
function queensTower(S, [b]) {
  const C = [1242.05, 1296.05], a = Math.atan2(14.9, -1.7); (S.flood = 1), S.settle(circle(...C, 9, 12), 0.5); const q = (h) => box(C, a, h, h), W = 0xdedad0;
  S.prism(q(7.6), 0, 17, W), S.prism(q(7.7), 1.4, 3.6, RED), S.prism(q(8.3), 16.4, 17.4, PALE), S.prism(q(7.9), 17.4, 18.6, PALE, { holes: [q(7.5)] }), S.prism(q(6.2), 17, 64, W), S.prism(q(6.5), 64, 65, PALE), S.prism(q(5.7), 65, 72, W), S.prism(q(6), 71.4, 72.4, PALE);
  for (const y of [21.5, 34, 45.5, 54, 61]) S.prism(q(6.28), y, y + 0.35, RED);
  for (const F of S.faces(q(6.2))) { light(F, 6.2, 2.4, 18.4, 21, { frame: PALE, rim: 0.5, glass: DARK }); for (const y of [39, 48.5, 57]) light(F, 6.2, 0.9, y, y + 2.6, { frame: PALE, rim: 0.35, glass: DARK, flat: true }); }
  for (const F of S.faces(q(5.7))) for (const u of [3.3, 5.7, 8.1]) light(F, u, 1.5, 66, 69.3, { frame: PALE, rim: 0.3, glass: DARK });
  for (const p of q(5)) S.prism(circle(...p, 1.15, 8), 65, 75, W), S.prism(circle(...p, 1.3, 8), 74.8, 77, PALE, { shape: 5, rh: 2 });
  dome(S, circle(...C, 4.4, 16), 72.4, 6, 5.6, { wall: W, trim: PALE, tiles: COPPER, side: 1.72, cross: 0 }), S.prism(circle(...C, 0.9, 8), 83.6, 86, COPPER, { shape: 5, rh: 1.2 }), S.prism(circle(...C, 0.1, 4), 86, 89, GOLD);
}
/** The door of Imperial College on Exhibition Road, 2004: a green box of glass slats behind a tall white frame. */
function imperial(S, b) {
  const G = b.find((e) => e.rings[0].some((p) => p[1] > 1220)).rings[0], H = b.find((e) => !e.rings[0].some((p) => p[1] > 1220)).rings[0]; (S.flood = 1), S.settle([...G, ...H], 0.5);
  const A = [1080.6, 1168.2], B = [1073.4, 1224.4], F = S.face(A, B, [1100, 1195]), GREEN = 0x6f9189; // the line along the pavement
  S.prism(H, 0, 20.5, 0x6d828c, { pat: [GLASS, 1.6, 2.5], lit: 0.7, roof: LEAD }); S.prism(grow(H, -5), 0, 19, WHITE, { pat: [OFFICE, 3, 3.8] });
  S.prism(grow(G, -1.4), 0, 5.4, DARK, { pat: [GLASS, 1.5, 2.6], lit: 1 }), S.prism(grow(G, -0.2), 5.2, 20.2, GREEN, { pat: [LOUVRE, 1.2, 0.5], roof: LEAD }); for (const y of every(5.6, 0.62, 24)) S.prism(grow(G, -0.05), y, y + 0.07, 0x9dbcb3);
  for (const u of every(0.6, 6.95, 9)) { F.columns([u], 3.4, 0.3, 0, 21.6, WHITE, 12); F.box(u - 0.16, u + 0.16, -4, 3.6, 21.6, 22.1, WHITE); for (const y of [7, 13]) F.box(u - 0.05, u + 0.05, -0.2, 3.2, y, y + 0.1, WHITE); }
  for (const v of [-4, -1.5, 1, 3.25]) F.box(0, F.L, v, v + 0.3, 21.7, 22.05, WHITE); F.steps(F.L - 18, F.L - 2, 0.2, 5, 0xb9b9b4);
  F.sign('Imperial College London', F.L - 10, -1.1, 4.4, 0.75, 0xffffff, { glow: 1 });
}
/** The Royal College of Music, 1894: red brick with stripes of buff stone, between two towers with slate hats. */
function music(S, [b]) {
  const R = b.rings[0], F = S.face([1228.1, 1135.3], [1290, 1143.3], mid(R)), L = F.L; (S.flood = 1), S.settle(R, 0.5); const B = 0xa04a30, q = F.quad(1, L - 1, -15, -4);
  S.prism(q, 0, 18, B, { pat: [NEO, 3.4, 4.3], from: 0.6 }); for (const y of [0.8, 2, 3.2, 4.6, 9, 13.3, 17.6]) S.prism(grow(q, 0.1), y, y + 0.35, BUFF); S.prism(grow(q, 0.5), 18, 24.5, SLATE, { shape: 1, rh: 6.4, dir: (across(F) + 360) % 360 });
  for (const u of [15, 20.5, L - 20.5, L - 15]) { F.box(u - 1.7, u + 1.7, -7, -3.8, 17.5, 21.5, B), F.pediment(u - 1.9, u + 1.9, -7, -3.7, 21.5, 2.6, BUFF, B), light(F, u, 1.7, 18.4, 21, { v: -3.8, frame: BUFF, flat: true }); }
  const m = L / 2; F.box(m - 5, m + 5, -12, -2.6, 0, 22, BUFF), F.pediment(m - 4, m + 4, -6, -2.5, 22, 5, BUFF), light(F, m, 4, 0.2, 4.4, { v: -2.6, glass: 0x1b1512, frame: PALE, rim: 0.5 }); for (const y of [7, 11.4, 15.8]) for (const u of [-3, 0, 3]) light(F, m + u, 1.9, y, y + 3, { v: -2.6, frame: PALE, flat: y < 15 });
  for (const u of [-5, 5]) S.prism(circle(...F.at(m + u, -2.9), 0.6, 8), 0, 25, BUFF), S.prism(circle(...F.at(m + u, -2.9), 0.75, 8), 25, 28, BUFF, { shape: 5, rh: 2.8 });
  for (const u of [5.6, L - 5.6]) {
    const t = F.quad(u - 5.4, u + 5.4, -12, 0); S.prism(t, 0, 27, B); for (const y of [0.8, 2, 3.2, 9, 13.3, 19.6, 26]) S.prism(grow(t, 0.12), y, y + 0.4, BUFF); S.prism(grow(t, 0.35), 27, 27.6, BUFF);
    const c = F.at(u, -6); S.prism(grow(t, -0.5), 27.5, 41.5, SLATE, { shape: 2, rh: 13.9 }), S.prism(circle(...c, 0.09, 4), 41, 44, 0x33383c);
    for (const E of S.faces(t)) { light(E, E.L / 2, 3.2, 20.6, 24.4, { frame: BUFF, rim: 0.45, bars: [0.8, 1.3] }), light(E, E.L / 2, 2.8, 14.5, 17.8, { frame: BUFF, flat: true }); for (const s of [-1.4, 1.4]) light(E, E.L / 2 + s, 0.9, 5.4, 8, { frame: BUFF }); }
    for (const p of grow(t, -0.4)) S.prism(circle(...p, 0.8, 8), 25, 30, B), S.prism(circle(...p, 0.95, 8), 30, 35, SLATE, { shape: 2, rh: 4.9 });
  }
  F.sign('ROYAL COLLEGE OF MUSIC', m, -2.3, 5.4, 0.55, 0x3b2a1e);
}
/** The Science Museum, 1928: a long front like a department store's, with tall columns of stone over the ground floor. */
function science(S, [b]) {
  const R = b.rings[0], F = S.face([1058.6, 1353], [1050.5, 1420.3], mid(R)), L = F.L; (S.flood = 1), S.settle([F.at(3, 2), F.at(L / 2, 2), F.at(L - 3, 2)], 0.5);
  S.prism(R, 0, 21, 0xb9ab92, { pat: [OFFICE, 4, 5], roof: LEAD, holes: b.rings.slice(1) }), F.box(0, L, -18, 0.2, 0, 26, PORTLAND), F.box(0, L, 0, 0.9, 0, 6.4, PALE), F.box(-0.5, L + 0.5, -18, 1.5, 21, 22.2, PALE), F.box(-0.3, L + 0.3, -18, 0.8, 25.6, 26.3, PALE, { roof: LEAD });
  const n = 13, w = (L - 6) / n; for (let k = 0; k < n; k++) { const u = 3 + w * (k + 0.5); F.box(u - w * 0.34, u + w * 0.34, 0.15, 0.3, 7.4, 20, 0x2c3439, { pat: [GLASS, 1.2, 4.2], from: 7.4 }); for (const y of [11.2, 15.6]) F.box(u - w * 0.34, u + w * 0.34, 0.2, 0.42, y, y + 0.9, 0x55605c); light(F, u, w * 0.5, 22.7, 25, { v: 0.2, frame: PALE, flat: true }); F.box(u - w * 0.36, u + w * 0.36, 0.85, 0.96, 0.7, 5.3, 0x1f262b, { pat: [GLASS, 1.4, 2.4], lit: 0.9 }); }
  F.columns(range(3, L - 3, n + 1), 0.75, 0.62, 6.4, 21, PALE, 14), F.box(1, L - 1, 0.7, 3, 5.5, 5.9, 0x30363a), F.sign('SCIENCE MUSEUM', L / 2, 1.5, 21.15, 0.85, 0x4a463d); for (const u of [12, L - 12]) flag(S, F.at(u, 0), 26, 6, 0xb0243a);
}
/** The two lodges at the gate of UCL: one floor of Portland stone with corners of columns. And the two small observatories in its yard, white drums under green domes. */
const lodge = (S, b) => { (S.flood = 0.8), S.settle(b[0].rings[0], 0.4); for (const e of b) { const R = e.rings[0]; S.prism(R, 0, 4.9, PORTLAND, { roof: LEAD }), S.prism(grow(R, 0.18), 0, 0.5, PALE), S.prism(grow(R, 0.35), 4.5, 5, PALE, { roof: LEAD }), S.prism(grow(R, -0.3), 5, 5.8, PORTLAND, { roof: LEAD }); for (const F of S.faces(R)) if (F.L > 4) { light(F, F.L / 2, 1.3, 0.9, 3.5, { frame: PALE }); F.columns([0.5, F.L - 0.5], 0.05, 0.28, 0.5, 4.5, PALE, 10); } } };
const observatory = (S, [b]) => { const R = b.rings[0], c = mid(R), r = Math.hypot(R[0][0] - c[0], R[0][1] - c[1]); S.settle(R, 0.4), S.prism(R, 0, 3.4, PALE), S.prism(circle(...c, r + 0.15, 20), 3.3, 3.6, PORTLAND), S.prism(circle(...c, r, 20), 3.6, 3.6 + r * 0.95, COPPER, { shape: 5, rh: r * 0.95 }); };
/** University College London, by Wilkins, 1827: ten columns at the top of a wide stair, and a dome behind them. */
function ucl(S, b) {
  const big = b.reduce((p, q) => (q.rings[0].length > p.rings[0].length ? q : p)), W = S.face([-1771.2, -1621.5], [-1753.4, -1647.6], [-1790, -1650]), R = big.rings[0].filter(([x, z]) => { const u = (x - W.a[0]) * W.d[0] + (z - W.a[1]) * W.d[1], v = (x - W.a[0]) * W.n[0] + (z - W.a[1]) * W.n[1]; return !(u > -1 && u < W.L + 1 && v > 0.8); }), m = W.L / 2; (S.flood = 1), S.settle([W.at(0, 16), W.at(m, 16), W.at(W.L, 16)], 0.5);
  palace(S, R, { h: 13.5, floors: 3, wall: PORTLAND, trim: PALE, bay: 4.2, roof: 0x8fa79c, flood: 0.9 }); W.box(m - 13.6, m + 13.6, -8, 0, 4, 17, PORTLAND), W.box(m - 1.5, m + 1.5, 0, 0.12, 4.6, 10.4, 0x1d1a18);
  portico(W, m - 13, m + 13, 10, { v: 10, r: 0.66, y0: 4.6, y1: 16.6, gable: 4.4, col: PALE, steps: 26, inner: PORTLAND, back: -1 }); for (const v of [1.6, 4.4, 7.2]) for (const u of [m - 13, m + 13]) W.columns([u], v, 0.6, 4.6, 16.6, PALE);
  for (const s of [-1, 1]) W.box(m + s * 14.5 - 2, m + s * 14.5 + 2, 8, 17, 0, 4.4, PORTLAND);
  const c = W.at(m, -12); S.prism(box(c, Math.atan2(W.d[1], W.d[0]), 9.5, 9.5), 12, 17.5, PORTLAND, { roof: LEAD }), dome(S, circle(...c, 7.4, 28), 17.5, 4, 7.4, { wall: PORTLAND, trim: PALE, tiles: 0x9aa39f, side: 2.3, cross: 0 }), S.prism(circle(...c, 1.5, 12), 28.4, 32, PALE, { pat: [ARCHED, 0.78, 3] }), S.prism(circle(...c, 1.6, 12), 32, 33.6, LEAD, { shape: 5, rh: 1.5 }), flag(S, c, 33.4, 7, 0x5b2a7c);
}
/** The Cruciform of University College, by Waterhouse, 1906: a hospital of red brick in the shape of an X. */
function cruciform(S, [b]) {
  const R = b.rings[0], C = [-1657.2, -1565.9], B = 0x9f3f2c, K = [[-1703.5, -1555.5], [-1647.5, -1519.5], [-1611, -1576.5], [-1667, -1612.5]]; (S.flood = 1), S.settle(R, 0.5), S.prism(R, 0, 4.6, B, { pat: [ARCHED, 3, 4.2], roof: LEAD }), S.prism(grow(R, 0.15), 4.4, 4.9, BUFF);
  for (const k of K) {
    const a = Math.atan2(k[1] - C[1], k[0] - C[0]), L = Math.hypot(k[0] - C[0], k[1] - C[1]), q = turned(C, a, [[4, -6.5], [L - 1, -6.5], [L - 1, 6.5], [4, 6.5]]); S.prism(q, 4, 24, B, { pat: [NEO, 2.7, 4], from: 4.4 }); for (const y of [8.4, 12.4, 16.4, 20.4]) S.prism(grow(q, 0.08), y - 0.2, y + 0.1, BUFF); S.prism(grow(q, 0.5), 23.8, 24.5, BUFF), S.prism(grow(q, 0.3), 24.5, 30, SLATE, { shape: 2, rh: 5.4 });
    for (const s of [-6.3, 6.3]) { const p = turned(C, a, [[L - 2, s]])[0]; S.prism(circle(...p, 2, 8), 0, 27, B, { pat: [PUNCHED, 1.6, 4] }), S.prism(circle(...p, 2.2, 8), 26.6, 27.3, BUFF), S.prism(circle(...p, 2.1, 8), 27.3, 34, SLATE, { shape: 2, rh: 6.6 }); }
  }
  S.prism(circle(...C, 9, 8), 4, 29, B, { pat: [NEO, 3.4, 4] }), S.prism(circle(...C, 9.3, 8), 28.6, 29.4, BUFF), S.prism(circle(...C, 9, 8), 29.4, 42, SLATE, { shape: 2, rh: 12.4 }), S.prism(circle(...C, 0.1, 4), 41, 45, GOLD);
}
/** Senate House, by Holden, 1937: the first skyscraper of London, in white stone, from which Orwell took his Ministry of Truth. */
function senate(S, [b]) {
  const R = b.rings[0], C = [-2095.5, -1232.5], a = Math.atan2(-0.826, 0.563), W = 0xdcd8cd; (S.flood = 1), S.settle(R, 0.5); // u runs along the wide front
  S.prism(R, 0, 21, W, { pat: [PUNCHED, 2.6, 3.7], from: 1.2, roof: LEAD, holes: b.rings.slice(1) }), S.prism(grow(R, 0.2), 5.2, 5.7, PALE), S.prism(grow(R, 0.25), 20.6, 21.5, PALE, { roof: LEAD });
  for (const [u, v, y0, y1] of [[24, 13, 0, 29], [18, 12, 29, 37], [15.5, 10.5, 37, 53], [10.5, 8.5, 53, 61], [8.2, 6.6, 61, 64]]) { const q = box(C, a, u, v); S.prism(q, y0, y1, W, { pat: [PUNCHED, 1.9, 3.5], from: y0 + 0.4, roof: LEAD }), S.prism(grow(q, 0.18), y1 - 0.9, y1 + 0.3, PALE, { roof: LEAD }); }
  for (const s of [-1, 1]) {
    const F = S.faces(box(C, a, 15.5, 13)).filter((f) => f.L > 29)[s < 0 ? 0 : 1], m = F.L / 2; F.box(m - 3.2, m + 3.2, -4, 0.7, 0, 62, W); for (const u of [-11, -6.4, 6.4, 11]) F.box(m + u - 1, m + u + 1, 0, 0.15, 1, 12, 0x2b3238, { pat: [GLASS, 0.5, 1] });
    light(F, m, 3, 0.2, 5.5, { v: 0.7, glass: 0x1b1a19, frame: PALE, rim: 0.4, flat: true }), F.sign('UNIVERSITY OF LONDON', m, 0.8, 7, 0.55, 0x55524b); for (const u of [-9, 9]) F.box(m + u - 4.5, m + u + 4.5, -4, 0.5, 21, 30, W, { pat: [PUNCHED, 1.9, 3.5] });
  }
  flag(S, C, 64, 10);
}
/** A college of a few storeys with its name over the door: what most of the rest are. */
const college = (S, [b], { look, name, h, floors, wall, trim = PALE, bay = 3.6, ground = 0, roof = LEAD, attic = 0, door = 5, columns = 0, gable = 0, col = 0x3b3833, glow = 0, tower, pat }) => {
  const R = b.rings[0], F = front(S, R, look), m = F.L / 2; (S.flood = 0.9), S.settle([F.at(1, 2), F.at(m, 2), F.at(F.L - 1, 2)], 0.5);
  if (pat) S.prism(R, 0, h, wall, { pat, from: 0.5, roof, holes: b.rings.slice(1) }), S.prism(grow(R, 0.12), h - 0.5, h + 0.6, trim, { roof, holes: b.rings.slice(1) });
  else palace(S, R, { h, floors, wall, trim, bay, ground, roof, attic, holes: b.rings.length > 1 ? b.rings.slice(1) : undefined, flood: 0.8 });
  if (columns) { const w = Math.min(F.L * 0.6, columns * 3.3); portico(F, m - w / 2, m + w / 2, columns, { v: 3, r: 0.55, y0: 1.2, y1: h * 0.72, gable: gable || 2.8, col: PALE, steps: 7, inner: wall }); }
  else F.box(m - door / 2 - 0.5, m + door / 2 + 0.5, 0, 0.35, 0, 5.4, trim), F.box(m - door / 2, m + door / 2, 0.3, 0.42, 0.2, 4.3, 0x20252a, { pat: [GLASS, 1.2, 2], lit: 1 });
  F.sign(name, m, columns ? 3.9 : 0.45, columns ? h * 0.72 - 0.05 : 4.5, 0.62, col, { glow });
  if (tower) tower(S, F, m, h);
  return F;
};
/** A clock on each side of a tower of brick and stone with a lantern of copper on it. */
const clock = (wall, half, high, tiles = COPPER) => (S, F, m, h) => {
  const t = F.quad(m - half, m + half, -2 * half, 0.5), c = mid(t); S.prism(t, 0, high, wall); for (const y of [h * 0.5, h, high - 7]) S.prism(grow(t, 0.15), y, y + 0.5, PALE); S.prism(grow(t, 0.5), high - 0.6, high + 0.4, PALE);
  for (const E of S.faces(t)) { S.prism(E.quad(E.L / 2 - 1.5, E.L / 2 + 1.5, 0, 0.14), high - 5.4, high - 2.4, PALE), E.sign('XII', E.L / 2, 0.2, high - 3, 0.35, 0x26241f), E.box(E.L / 2 - 0.05, E.L / 2 + 0.05, 0.14, 0.2, high - 3.9, high - 2.9, 0x26241f), E.box(E.L / 2, E.L / 2 + 0.8, 0.14, 0.2, high - 3.95, high - 3.85, 0x26241f); for (const u of [E.L * 0.3, E.L * 0.7]) light(E, u, 1, high - 11, high - 8, { frame: PALE }); }
  dome(S, circle(...c, half * 0.72, 12), high + 0.4, 3, half * 0.8, { wall: PALE, trim: PALE, tiles, side: half * 0.37, cross: 1.4 });
};
/** The door of the School of Mines: a niche as high as the house, flat columns at both sides and two groups of miners in bronze and stone. */
const niche = (S, F, m, h) => {
  F.box(m - 8.5, m + 8.5, 0, 1, 0, h - 1, PALE), F.box(m - 3.6, m + 3.6, 0.95, 1.05, 0.2, 12.5, 0x8d8676, { pat: [GLASS, 2.4, 3.6] }), F.S.prism(F.quad(m - 3.6, m + 3.6, 0.95, 1.05), 12.4, 16.2, 0x77705f, { shape: 4, rh: 3.6, dir: F.along() }), ring(F, m, 3.6, 0.7, 0.9, 1.35, 12.6, PALE);
  F.columns([m - 7.6, m - 5.4, m + 5.4, m + 7.6], 1.2, 0.6, 5, h - 3, PALE, 12), F.box(m - 9, m + 9, 0, 2, h - 3, h - 1.2, PALE), F.sign('ROYAL SCHOOL OF MINES', m, 2.05, h - 2.5, 0.8, 0x6b6452), light(F, m, 2, 0.2, 3.6, { v: 1.05, flat: true, glass: 0x3a2a1c });
  for (const s of [-5, 5]) { F.box(m + s - 1.2, m + s + 1.2, 1.9, 4.3, 0, 4, PALE); for (const [u, v, t] of [[0, 3, 3.2], [-0.7, 3.4, 2], [0.7, 3.4, 2]]) S.prism(circle(...F.at(m + s + u, v), 0.42, 7), 4, 4 + t - 0.5, 0x9a927f), S.prism(circle(...F.at(m + s + u, v), 0.26, 7), 4 + t - 0.5, 4 + t, 0x9a927f); }
};
const of = (o) => (S, b) => college(S, b, o);
/** The Centre Building of the LSE, 2019: fins in front of glass, red and white. */
const centre = (S, b) => { const F = college(S, b, { look: [1, 0.3], name: 'LSE', h: 46, wall: 0x59666c, pat: [GLASS, 1.5, 3.5], col: 0xffffff, glow: 1 }); for (const E of S.around(b[0].rings[0])) if (E.L > 8) { E.fins(0.4, E.L - 0.4, Math.round(E.L / 1.5), 0.14, 0, 0.5, 4.5, 46, WHITE), E.slabs(0, E.L, every(4.4, 7, 6), 0.35, 0, 0.55, 0xb3273a); } return F; };
/** The students' centre of the LSE, 2014: red brick folded like paper, with a wall of brick one sees light through. */
const folded = (S, [b]) => { const R = b.rings[0], c = mid(R), B = 0xa3472f; (S.flood = 1), S.settle(R, 0.5); [[0, 9, 1], [9, 17, 0.94], [17, 25, 0.84]].forEach(([y0, y1, k], i) => { const at = (s, y) => R.map(([x, z]) => { const p = [c[0] + (x - c[0]) * s, c[1] + (z - c[1]) * s]; return [p[0], y, p[1]]; }); S.skin([at(k, y0), at([0.94, 0.84, 0.66][i], y1)], B); S.prism(at([0.94, 0.84, 0.66][i], 0).map((p) => [p[0], p[2]]), y1 - 0.3, y1 + 0.1, B); }); for (const F of S.around(R)) if (F.L > 7) { for (const y of [5, 9.5, 13.5]) F.box(1.4, F.L - 1.4, -2.2, -0.25 - y * 0.035, y, y + 1.7, DARK, { pat: [GLASS, 1.2, 1.7], lit: 0.9 }); F.sign('LSE', F.L / 2, 0.1, 3, 0.9, 0xffffff, { glow: 1 }); } };

export const LEARNED = [
  ['The Royal Albert Hall', ['w372860405'], albertHall, 1800], ['The Queen’s Tower', ['w788526940'], queensTower, 2200], ['Imperial College', ['w110085223', 'w110085216'], imperial], ['The Royal College of Music', ['w27765400'], music], ['The Science Museum', ['w27765411'], science], ['The lodges of UCL', ['w90021958', 'w90021966'], lodge], ['An observatory of UCL', ['w4960709'], observatory], ['The other observatory of UCL', ['w4960711'], observatory],
  ['The Royal School of Mines', ['w110085215'], of({ look: [0, -1], name: 'ROYAL SCHOOL OF MINES', h: 22, floors: 4, wall: PORTLAND, bay: 4, attic: 3, tower: niche })],
  ['The Royal College of Art', ['w438951124'], of({ look: [0, -1], name: 'ROYAL COLLEGE OF ART', h: 30, wall: 0x4a4440, trim: 0x3a3634, pat: [PUNCHED, 3.2, 3.6], col: 0xf2efe6, glow: 1 })],
  ['University College London', ['w680050665', 'w90022990'], ucl, 1500], ['The Cruciform', ['w863409196'], cruciform, 1400], ['Senate House', ['r11948662'], senate, 2200],
  ['SOAS', ['w331140098'], of({ look: [0.56, 0.83], name: 'SOAS UNIVERSITY OF LONDON', h: 19, floors: 5, wall: 0x8c6248, bay: 3.2, attic: 3 })],
  ['Birkbeck', ['w28006263'], of({ look: [0.83, -0.56], name: 'BIRKBECK', h: 23, floors: 6, wall: 0x9a7355, bay: 3.2, ground: 1 })],
  ['King’s College London', ['w139515782'], of({ look: [0.45, -1], name: 'KING’S COLLEGE LONDON', h: 31, wall: 0xc9c5b8, pat: [PUNCHED, 2.7, 3.6], door: 9, col: 0xb0202e })],
  ['The London School of Economics', ['w23613977'], of({ look: [1, 0], name: 'LONDON SCHOOL OF ECONOMICS', h: 25, floors: 6, wall: PORTLAND, bay: 3.4, ground: 1 })], ['The Centre Building', ['w766878413'], centre], ['The Students’ Centre of the LSE', ['w308816623'], folded],
  ['City St George’s', ['r8971298'], of({ look: [1, -0.1], name: 'CITY UNIVERSITY', h: 20, floors: 5, wall: 0x9b4b35, bay: 3.3, tower: clock(0x9b4b35, 3.6, 38) })],
  ['Queen Mary', ['r16340161'], of({ look: [0.4, 1], name: 'QUEEN MARY UNIVERSITY OF LONDON', h: 15, floors: 3, wall: 0xe3ded0, bay: 3.8, columns: 6, gable: 3.4, tower: undefined })],
  ['The Royal Academy of Music', ['w80888189'], of({ look: [0, 1], name: 'ROYAL ACADEMY OF MUSIC', h: 19, floors: 4, wall: 0x9c4a34, bay: 3.8, ground: 1, columns: 4, gable: 3, attic: 3 })],
  ['The University of Westminster', ['w344367976'], of({ look: [-1, 0], name: 'UNIVERSITY OF WESTMINSTER', h: 26, floors: 6, wall: PORTLAND, bay: 3.8, ground: 1, columns: 4, gable: 0.5 })],
  ['Central Saint Martins', ['w222021578'], of({ look: [0.26, 1], name: 'CENTRAL SAINT MARTINS', h: 21, wall: STOCK, trim: 0xa08659, pat: [PUNCHED, 4, 3.6], door: 7 })],
  ['Goldsmiths', ['r395554'], of({ look: [0.77, -0.63], name: 'GOLDSMITHS', h: 14, floors: 3, wall: 0x6f4636, bay: 3.8 })],
];
