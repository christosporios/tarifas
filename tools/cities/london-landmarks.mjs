// The famous buildings of London that the map knows only as an outline. Written like those of Volos and Thessaloniki: metres along (u) and out of (v) a wall, and the words of ../site.mjs.
// Most others, from the Palace of Westminster to the London Eye, are on the map part by part: london-towers.mjs. x goes WEST here.
// Heights are those of Wikipedia and of the map where it has any; the rest is read off photographs (Wikimedia Commons), against doors, storeys and people.
import { readFileSync } from 'node:fs';
import { ARCHED, CONCRETE, GLASS, GLASSY, NEO, PLAIN, PUNCHED, SHOP, SLABS, circle, grow, palace, range, rect } from '../site.mjs';
import { across, light } from '../more.mjs';
import { arch, lerp, mid, ring, row } from './shapes.mjs';
import { MORE } from './london-more.mjs';
import { LEARNED } from './london-learned.mjs';
import { TUBE } from './london-tube.mjs';
import { limb, person, plinth as stand, rider } from './statues.mjs';

/** A cab stops at the stone and not before it: many of them stand between two lanes. */
const plinth = (S, at, look, size, o) => stand(S, at, look, size, { room: 0.05, ...o });
const PORTLAND = 0xd9d3c4, PALE = 0xe6e1d4, SHADE = 0xbfb8a8, LEAD = 0x767d80, SLATE = 0x565d66, BRONZE = 0x3b3f38, GOLD = 0xd6aa3c, BRICK = 0x9c5138, TERRACOTTA = 0xb9714e, IRON = 0x2b2f33, MARBLE = 0xece8dd, GRANITE = 0xa9a49a;
const turned = ([x, z], a, points) => points.map(([u, v]) => [x + Math.cos(a) * u - Math.sin(a) * v, z + Math.sin(a) * u + Math.cos(a) * v]);
const slab = (c, a, u0, u1, v0, v1) => turned(c, a, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
/** Somebody in bronze or marble, h metres tall, from their feet at y up. */
function figure(S, [x, z], y, h, col, o = {}) {
  const r = h * 0.13, at = (k, q, s = 8) => circle(x, z, r * q, s).map(([a, b]) => [a, y + h * k, b]);
  S.skin([at(0, 1.15), at(0.3, 1), at(0.55, 1.1), at(0.76, 1.35), at(0.82, 0.6), at(0.86, 0.55), at(0.93, 0.62), at(1, 0.2)], col, { smooth: true, ...o });
}
/** One of Landseer's lions, lying, with its head up: 6.1 m long. a: which way it looks. */
function lion(S, c, y, a) {
  const body = (u, w, lo, hi) => { const r = []; for (let k = 0; k < 10; k++) { const t = (k / 10) * 2 * Math.PI, [[x, z]] = turned(c, a, [[u, Math.cos(t) * w]]); r.push([x, y + lerp(lo, hi, 0.5 + Math.sin(t) / 2), z]); } return r; }, o = { smooth: true };
  S.skin([body(-2.75, 0.3, 0.35, 1.05), body(-2.45, 0.98, 0, 1.6), body(-1.7, 1.12, 0, 1.9), body(-0.8, 0.95, 0, 1.72), body(0.4, 0.95, 0, 1.85), body(1.2, 1, 0.1, 2.35), body(1.75, 0.82, 0.3, 2.45), body(2, 0.5, 0.6, 2.1)], BRONZE, o);
  // the mane, as wide as the chest and round the whole of the face; then the face, flat in front, with the muzzle and the brow standing out of it
  const head = (y1, rx, rz, at = 1.45) => { const r = []; for (let k = 0; k < 12; k++) { const t = (k / 12) * 2 * Math.PI, [[x, z]] = turned(c, a, [[at + Math.cos(t) * rx, Math.sin(t) * rz]]); r.push([x, y + y1, z]); } return r; };
  const locks = (y1, rx, rz, at, turn = 0) => { const r = []; for (let k = 0; k < 24; k++) { const t = (k / 24) * 2 * Math.PI, q = (k + turn) % 2 ? 0.84 : 1, [[x, z]] = turned(c, a, [[at + Math.cos(t) * rx * q, Math.sin(t) * rz * q]]); r.push([x, y + y1, z]); } return r; };
  S.skin([locks(0.75, 0.5, 0.62, 1.75), locks(1.2, 0.85, 0.98, 1.5), locks(1.75, 1.05, 1.2, 1.35), locks(2.3, 1.08, 1.24, 1.3), locks(2.85, 0.98, 1.12, 1.3), locks(3.25, 0.76, 0.88, 1.35), locks(3.5, 0.42, 0.5, 1.42), locks(3.58, 0.12, 0.14, 1.45)], BRONZE);
  S.skin([head(1.95, 0.24, 0.26, 2.5), head(2.15, 0.42, 0.34, 2.55), head(2.5, 0.5, 0.36, 2.5), head(2.66, 0.42, 0.36, 2.4), head(2.78, 0.3, 0.5, 2.2), head(3.12, 0.26, 0.5, 2.1), head(3.3, 0.14, 0.36, 1.95)], BRONZE, o);
  for (const v of [-0.72, 0.72]) S.skin([head(2.95, 0.12, 0.17, 1.95), head(3.22, 0.07, 0.1, 1.9)].map((r) => r.map(([x, h, z]) => [x - Math.sin(a) * v, h, z + Math.cos(a) * v])), BRONZE, o);
  for (const v of [-0.72, 0.72]) {
    const leg = (u, w, h) => { const r = []; for (let k = 0; k < 8; k++) { const t = (k / 8) * 2 * Math.PI, [[x, z]] = turned(c, a, [[u, v + Math.cos(t) * w]]); r.push([x, y + h * (0.5 + Math.sin(t) / 2), z]); } return r; };
    S.skin([leg(0.9, 0.34, 1.3), leg(1.7, 0.3, 0.85), leg(2.9, 0.25, 0.58), leg(3.05, 0.33, 0.56), leg(3.45, 0.32, 0.5), leg(3.55, 0.2, 0.3)], BRONZE, o), S.prism(slab(c, a, -1.9, -0.7, v * 1.55 - 0.22, v * 1.55 + 0.22), y, y + 0.5, BRONZE);
  }
}

// ---------------------------------------------------------------- Trafalgar Square
/** Nelson's Column, 1843: 51.6 m with him on it, a fluted shaft of granite, four bronze reliefs at its foot and the four lions of 1867. */
function nelson(S) {
  const c = [-2157, 250], a = Math.atan2(3.1, 5.3), turn = (r, n = 4) => turned(c, a, circle(0, 0, r, n).map(([u, v]) => [(u - v) * Math.SQRT1_2, (u + v) * Math.SQRT1_2])), sq = (h) => turn(h * Math.SQRT2);
  S.settle([c], 0.5), (S.flood = 1);
  for (const [h, y] of [[8.2, 0.3], [7.5, 0.6], [6.8, 0.9]]) S.prism(sq(h), 0, y, GRANITE);
  for (const k of [0, 1, 2, 3]) {
    const t = a + Math.PI / 4 + (k * Math.PI) / 2, at = (r) => [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r], foot = at(12.6), p = slab(foot, t, -3.2, 3.5, -1.5, 1.5);
    S.prism(grow(p, 0.3), 0, 0.6, GRANITE), S.prism(p, 0.6, 2.5, 0x8d8981), S.prism(grow(p, 0.12), 2.4, 2.65, GRANITE), lion(S, foot, 2.65, t), S.block(grow(p, 0.3));
  }
  S.prism(sq(3.3), 0.9, 2.2, GRANITE), S.prism(sq(2.75), 2.2, 9.3, 0xb5afa3, { pat: [SLABS, 1.6, 0.9] }), S.prism(sq(3.15), 9.3, 9.9, GRANITE), S.block(sq(3.4));
  for (const F of S.faces(sq(2.75))) F.box(0.5, F.L - 0.5, 0, 0.12, 3.2, 7.6, BRONZE), F.box(0.35, F.L - 0.35, 0, 0.16, 7.6, 7.9, GRANITE), F.box(0.35, F.L - 0.35, 0, 0.16, 2.9, 3.2, GRANITE);
  S.prism(sq(2.3), 9.9, 11, GRANITE);
  const round = (y, r) => circle(...c, r, 24).map(([x, z], k) => [x + (k % 2 ? 0 : (c[0] - x) * 0.05), y, z + (k % 2 ? 0 : (c[1] - z) * 0.05)]);
  S.skin([round(11, 1.9), round(11.8, 1.62), round(24, 1.58), round(40.2, 1.36), round(40.6, 1.55)], 0xaaa598, { pat: [PLAIN] });
  S.skin([round(40.6, 1.4), round(42, 1.55), round(43.2, 2.15)], BRONZE), S.prism(sq(1.75), 43.2, 43.9, GRANITE), S.prism(circle(...c, 1.15, 16), 43.9, 46, GRANITE), figure(S, c, 46, 5.5, 0xb9b2a2);
}
/** The two fountains by Lutyens, 1948: a basin with four round bays, a bowl on a stem in the middle, and bronze dolphins. */
function fountain(S, [b]) {
  const R = b.rings[0], c = mid(R);
  S.settle(R, 0.5), (S.flood = 1);
  S.prism(grow(R, 0.1), 0, 0.72, GRANITE, { holes: [grow(R, -0.55)] }), S.prism(grow(R, -0.5), 0, 0.5, 0x3f6f78);
  S.block(R);
  S.prism(circle(...c, 2.1, 20), 0.3, 1.1, GRANITE), S.prism(circle(...c, 0.75, 12), 1.1, 2.9, GRANITE);
  const bowl = (y, r) => circle(...c, r, 20).map(([x, z]) => [x, y, z]);
  S.skin([bowl(2.7, 0.7), bowl(3.1, 1.9), bowl(3.5, 2.5), bowl(3.62, 2.5)], GRANITE, { smooth: true }), S.prism(circle(...c, 2.35, 20), 3.5, 3.6, 0x5f8f98);
  S.skin([bowl(3.5, 0.5), bowl(4.3, 0.32), bowl(5.6, 0.16), bowl(6.4, 0.04)], 0xe9f2f4, { smooth: true }); // the water, as it stands in the air
  for (let k = 0; k < 4; k++) { const t = (k / 4) * 2 * Math.PI + 0.4, p = [c[0] + Math.cos(t) * 5, c[1] + Math.sin(t) * 5]; figure(S, p, 0.4, 2, 0x4d6a5e), S.prism(circle(...p, 0.9, 10), 0, 0.55, GRANITE); }
}
/** The National Gallery, by Wilkins, 1838: a low front 140 m wide with a portico of eight columns, a small dome like a pepper pot, and two bell cotes that held nothing. */
function gallery(S, [b]) {
  const R = b.rings[0], c = mid(R), A = [-2061, 163], B = [-2198.2, 126.2], F = S.face(A, B, c), L = F.L, m = L / 2;
  S.settle([F.at(m, 1), F.at(10, 1), F.at(L - 10, 1)], 0.5), (S.flood = 0.9);
  S.prism(grow(R, 0.2), 0, 1.4, 0xb9b2a2), S.prism(R, 1.4, 14.2, PORTLAND, { pat: [PUNCHED, 4.6, 6.4], lit: 0.25 }), S.prism(grow(R, 0.5), 14.2, 15, PALE, { roof: LEAD }), S.prism(R, 15, 16.2, PORTLAND, { holes: [grow(R, -0.6)], roof: PALE });
  F.box(m - 15, m + 15, -4, 6.4, 0, 3, PORTLAND), F.steps(m - 9, m + 9, 6.4, 12, PALE, 0.25);
  F.columns(range(m - 13.3, m + 13.3, 8), 5.4, 0.62, 3, 13.4, PALE, 14), F.columns([m - 13.3, m + 13.3], 2.4, 0.62, 3, 13.4, PALE, 14);
  F.box(m - 14.6, m + 14.6, -3, 6.3, 13.4, 15.2, PALE), F.pediment(m - 15, m + 15, -5, 6.6, 15.2, 4, PALE, PORTLAND), F.box(m - 14, m + 14, -0.2, 0.05, 3, 13.4, 0xb4ad9d, { pat: [PUNCHED, 4.6, 10] });
  const D = F.at(m, -12);
  S.prism(circle(...D, 6.6, 20), 14, 20, PORTLAND, { pat: [ARCHED, 2.6, 5], from: 15 }), S.prism(circle(...D, 7, 20), 20, 20.6, PALE), S.prism(circle(...D, 6.5, 24), 20.6, 25.6, LEAD, { shape: 5, rh: 5 }), S.prism(circle(...D, 1, 8), 25.3, 27.6, PALE, { shape: 5, rh: 0.9 });
  for (const u of [m - 44, m + 44]) { const t = F.at(u, -5); S.prism(F.quad(u - 2.6, u + 2.6, -7.6, -2.4), 15, 17.4, PORTLAND), S.prism(circle(...t, 1.9, 8), 17.4, 21, PALE, { pat: [ARCHED, 1.45, 3.4], from: 17.6 }), S.prism(circle(...t, 2, 12), 21, 23.2, LEAD, { shape: 5, rh: 2.1 }); }
  for (const u of [m - 32, m + 32]) F.box(u - 7, u + 7, 0, 1.3, 1.4, 14.2, PORTLAND), F.columns(range(u - 6.2, u + 6.2, 4), 1.9, 0.5, 2.2, 13.4, PALE), F.box(u - 7.1, u + 7.1, 0, 2.6, 13.4, 15, PALE), F.box(u - 7.1, u + 7.1, 0, 2.6, 0, 2.2, 0xb9b2a2);
}

// ---------------------------------------------------------------- Tower Bridge
/** What the map has of it is one block per tower, without the arch that the street goes through. So all of it is left out there (`gone` in london.mjs, `take` in london-towers.mjs), and drawn here. */
export const BRIDGE = { box: [-5880, -5735, 345, 650], ids: ['w367652741', 'w367652746', 'w367652787', 'w367652791', 'w367654296', 'w367654912', 'w934173812', 'w934173814'] };
/** Tower Bridge, by Jones and Barry, 1894: a frame of steel in Cornish granite, two walks 42 m over the water, and the chains painted light blue. Heights are from the water at high tide, 3 m less than the real ones, as its road lies lower here. */
function towerBridge(S) {
  const N = [-5822.4, 460.7], O = [-5790.3, 537.1], L = Math.hypot(O[0] - N[0], O[1] - N[1]), d = [(O[0] - N[0]) / L, (O[1] - N[1]) / L], a = Math.atan2(-d[0], d[1]), ROAD = 5.5, BLUE = 0x7fb0cc, STONE = 0xb9b2a0, TRIM = 0xd5cfbf;
  const at = (u, v) => turned(N, a, [[u, v]])[0], y = (h) => h - S.y, q = (u0, u1, v0, v1) => slab(N, a, u0, u1, v0, v1), up = (r, y0, y1, col, o = {}) => S.prism(r, y(y0), y(y1), col, { ...o, from: y(o.from ?? y0) });
  S.flood = 1;
  const oct = (u, v, r, y0, y1, o) => up(circle(...at(u, v), r, 8), y0, y1, STONE, o), cone = (u, v, r, y0, y1) => up(circle(...at(u, v), r, 8), y0, y1, SLATE, { shape: 6, rh: y1 - y0 - 0.1, roof: SLATE });
  const passage = (v, wide, open, spring, y1, deep) => { // a block with an arch over the road
    for (const s of [-1, 1]) { const r = q(Math.min(s * open, s * wide), Math.max(s * open, s * wide), v - deep, v + deep); up(r, -2, y1, STONE, { pat: [SLABS, 1.7, 0.8] }), S.block(r); }
    const F = S.face(at(-wide, v + deep), at(wide, v + deep), at(0, v)); arch(F, wide, open, -2 * deep, 0, y(spring), y(y1), STONE, { n: 14 }), ring(F, wide, open, 0.55, -2 * deep - 0.12, 0.12, y(spring), TRIM, { n: 14 });
  };
  for (const v of [0, L]) {
    // the pier in the water, pointed up and down the river
    up([[-17, 0], [-11, -9.5], [11, -9.5], [17, 0], [11, 9.5], [-11, 9.5]].map(([p, e]) => at(p, v + e)), -2, ROAD - 0.9, 0xa8a294, { pat: [SLABS, 1.8, 0.9] });
    passage(v, 9.6, 4.7, ROAD + 4.6, 17, 5.2);
    up(q(-9.6, 9.6, v - 5.2, v + 5.2), 17, 44, STONE, { pat: [ARCHED, 3.2, 6.6], from: 17.4, lit: 0.3 });
    for (const h of [17, 23.8, 30.4, 37, 43.4]) up(q(-9.9, 9.9, v - 5.5, v + 5.5), h, h + 0.6, TRIM);
    for (const s of [-1, 1]) for (const e of [-1, 1]) oct(s * 9.5, v + e * 5.1, 1.75, ROAD - 1, 48.5), oct(s * 9.5, v + e * 5.1, 2.05, 46.6, 47.4), cone(s * 9.5, v + e * 5.1, 1.9, 48.5, 56), up(circle(...at(s * 9.5, v + e * 5.1), 0.12, 4), 55.8, 57.6, GOLD);
    up(q(-8.4, 8.4, v - 4.4, v + 4.4), 44, 61, SLATE, { shape: 2, rh: 16.5, roof: SLATE });
    for (const e of [-1, 1]) up(q(-3, 3, v + (e < 0 ? -5.3 : 0), v + (e < 0 ? 0 : 5.3)), 44, 53, STONE, { shape: 1, rh: 4, dir: ((Math.atan2(d[0], -d[1]) * 180) / Math.PI + 360) % 360, pat: [ARCHED, 1.9, 4.6], roof: SLATE });
    for (const u of [-4, 4]) up(circle(...at(u, v), 0.1, 4), 60, 64, GOLD);
  }
  // the two walks from tower to tower: a lattice of steel with glass behind it
  for (const s of [-1, 1]) {
    const q0 = s * 6.4 - 1.9, q1 = s * 6.4 + 1.9;
    up(q(q0, q1, 5, L - 5), 37, 41.6, 0x8fb4c6, { pat: [GLASS, 1.6, 4.4], lit: 0.5 }), up(q(q0 - 0.2, q1 + 0.2, 5, L - 5), 36.4, 37.2, BLUE), up(q(q0 - 0.2, q1 + 0.2, 5, L - 5), 41.4, 42.1, 0xe4e8e6);
    const F = S.face(at(s < 0 ? q0 : q1, 5), at(s < 0 ? q0 : q1, L - 5), at(0, L / 2));
    for (let k = 0; k < 16; k++) { const w = F.L / 16; F.beam(w * k, y(k % 2 ? 41 : 37.1), w * (k + 1), y(k % 2 ? 37.1 : 41), 0.35, 0.05, 0.2, 0xe4e8e6); }
  }
  // the towers on the banks, and the chains from there up to the great ones, with a rod every five metres
  for (const [v, t, s] of [[-95, 0, -1], [L + 97, L, 1]]) {
    passage(v, 9.2, 4.7, ROAD + 2.6, 15, 3.4), up(q(-9.2, 9.2, v - 3.4, v + 3.4), 15, 18.5, STONE, { pat: [ARCHED, 3, 3.2] }), up(q(-9.6, 9.6, v - 3.8, v + 3.8), 18.3, 19, TRIM), up(q(-8, 8, v - 3, v + 3), 19, 25, SLATE, { shape: 2, rh: 5.8, roof: SLATE });
    for (const e of [-1, 1]) for (const g of [-1, 1]) oct(e * 9, v + g * 3.3, 1.2, ROAD - 2, 20.5), cone(e * 9, v + g * 3.3, 1.3, 20.5, 24.5);
    const from = t + s * 5.2, to = v - s * 3.4, low = lerp(from, to, 0.64), sag = (k) => (k < 0.64 ? ROAD + 2.2 + 29 * (1 - k / 0.64) ** 1.8 : ROAD + 2.2 + 8 * ((k - 0.64) / 0.36) ** 1.5), n = 22;
    for (const e of [-1, 1]) {
      const cut = (k, off, h) => { const [x, z] = at(e * 8.6 - 0.25, lerp(from, to, k)), [X, Z] = at(e * 8.6 + 0.25, lerp(from, to, k)), m = y(sag(k) + off); return [[x, m, z], [X, m, Z], [X, m + h, Z], [x, m + h, z]]; }, ks = Array.from({ length: n + 1 }, (_, k) => k / n);
      S.skin(ks.map((k) => cut(k, 0, 0.5)), BLUE), S.skin(ks.map((k) => cut(k, 0.6 + 3.4 * Math.sin(Math.PI * Math.min(1, k / 0.64)) * (k < 0.64 ? 1 : 0) + (k > 0.64 ? 1.6 * Math.sin((Math.PI * (k - 0.64)) / 0.36) : 0), 0.45)), BLUE);
      for (let k = 1; k < n; k++) { const t = k / n, [x, z] = at(e * 8.6, lerp(from, to, t)); if (sag(t) > ROAD + 1.4) S.prism(circle(x, z, 0.07, 4), y(ROAD), y(sag(t) + 0.1), 0xe4e8e6); }
    }
  }
}

// ---------------------------------------------------------------- arches and monuments
/** An arch with one large opening and two small ones or none: wide w, deep d, from the middle of its front. */
function gateway(S, c, a, { w, d, h, big, spring, side = 0, low = 0, off = 0, col, band = PALE }) {
  const q = slab(c, a, -w / 2, w / 2, -d / 2, d / 2), F = S.face(q[0], q[1], c), m = F.L / 2, o = { pat: [SLABS, 1.8, 0.8] }, piers = side ? [[0, m - off - side], [m - off + side, m - big], [m + big, m + off - side], [m + off + side, F.L]] : [[0, m - big], [m + big, F.L]];
  for (const [u0, u1] of piers) F.box(u0, u1, -d, 0, 0, h, col, o), F.box(u0 - 0.15, u1 + 0.15, -d - 0.15, 0.15, 0, 1, band), S.block(F.quad(u0, u1, -d, 0));
  arch(F, m, big, -d, 0, spring, h, col, { n: 14 }), ring(F, m, big, 0.5, -d - 0.1, 0.1, spring, band, { n: 14 });
  if (side) for (const u of [m - off, m + off]) arch(F, u, side, -d, 0, low, h, col, { n: 10 }), ring(F, u, side, 0.35, -d - 0.08, 0.08, low, band);
  return { F, m, q };
}
/** Marble Arch, by Nash, 1833, of white marble from Carrara: three openings with Corinthian columns between them. */
function marbleArch(S, [b]) {
  const c = [-6.5, -354.2], a = Math.atan2(4, 18.3) - 0.01;
  S.settle([c], 0.5), (S.flood = 1);
  const { F, m } = gateway(S, c, a, { w: 17.6, d: 7.4, h: 11, big: 2.3, spring: 5.6, side: 1.25, low: 3.9, off: 5.3, col: MARBLE, band: 0xf6f3ea });
  for (const v of [0.75, -8.15]) F.columns([0.5, m - 3.1, m + 3.1, F.L - 0.5], v, 0.45, 1.6, 9.2, 0xf6f3ea), F.box(-0.2, F.L + 0.2, Math.min(v, v < 0 ? -7.4 : 0) - 0.5, Math.max(v, 0) + (v < 0 ? -7.4 : 0.5), 9.2, 10.6, MARBLE);
  for (const u of [0.5, m - 3.1, m + 3.1, F.L - 0.5]) F.box(u - 0.7, u + 0.7, -8.8, 1.4, 0, 1.6, 0xf6f3ea);
  F.box(-0.5, F.L + 0.5, -8.9, 1.5, 10.6, 11.2, 0xf6f3ea), F.box(0.4, F.L - 0.4, -7.2, -0.2, 11.2, 13.3, MARBLE), F.box(0.1, F.L - 0.1, -7.5, 0.1, 13.3, 13.7, 0xf6f3ea);
  F.box(m - 2.2, m + 2.2, -3.8, -3.6, 0, 6.4, 0x3c463c);
}
/**
 * Admiralty Arch, by Aston Webb, 1912: three great arches with iron gates between two palaces, hollow towards the Mall, and a small arch on each side for those on foot.
 * (u, v) as the map's own parts of it have them: v looks down the Mall. The roads go through the three arches, so only the piers are solid.
 */
function admiralty(S, own) {
  const c = [-2107, 362.5], a = -1.013, O = { pat: [SLABS, 1.8, 0.8] }, W = { pat: [NEO, 2.9, 4] }, T = turned;
  S.settle([c], 0.5), (S.flood = 0.7);
  for (const b of own) b.walls = []; // its own walls are the ones below
  const east = T(c, a, [[10.2, 7.5], [10.5, -4.7], [15.5, -6.9], [19.8, -9.1], [23.5, -11.8], [26.3, -15.2], [27.8, -17.4], [31.3, -13.3], [47.6, 4.2], [29.6, 23.8], [25.3, 24.5], [23.6, 24.5], [22.9, 22], [21, 17.9], [18.2, 14], [14.9, 10.9]]);
  const west = T(c, a, [[-11.3, 7.2], [-15.7, 10.4], [-18.3, 11.2], [-20.1, 12.8], [-22.6, 16.2], [-24.3, 20.2], [-25.1, 23.1], [-31.9, 22.8], [-35.6, 13], [-38.5, 4.4], [-42.5, -7.2], [-47.8, -21.8], [-45.4, -25.9], [-24.7, -31.9], [-20, -27.5], [-19, -21.8], [-17.4, -17.8], [-14.1, -13.1], [-9.6, -10.2]]);
  for (const r of [east, west]) palace(S, r, { h: 19.5, floors: 5, wall: PORTLAND, trim: PALE, bay: 3.1, base: 1.1, cornice: 0.9, attic: 3.4, roof: LEAD, flood: 0.6 }), S.block(r);
  const hi = 11.4, top = 23, over = T(c, a, [[10.35, 7.5], [8.9, 6.9], [6.9, 5.9], [4.6, 5.2], [2.8, 4.8], [-2.6, 4.6], [-4.5, 4.8], [-7.3, 5.2], [-10.8, 6.3], [-11.4, 6.9], [-9.7, -10], [-6.6, -7.9], [-4.1, -6.8], [-2.4, -6.3], [0.2, -5.3], [3, -4.7], [4.8, -4.6], [10.5, -4.7]]);
  const F = S.face(...T(c, a, [[-30, 0], [30, 0]]), T(c, a, [[0, -40]])[0]), U = (u) => u + 30; // F looks down the Mall, and its u is 30 more
  // the piers, each as deep as the building is there
  for (const [u0, u1, v0, v1] of [[-11.2, -10.45, -10, 6.7], [-9.3, -8.7, -9.3, 5.9], [-4.4, -2.65, -6.7, 4.9], [2.75, 4.6, -4.9, 5.1], [8.55, 8.95, -4.7, 6.7], [10.1, 10.6, -4.8, 7.4]]) {
    F.box(U(u0), U(u1), v0, v1, 0, hi, PORTLAND, O), F.box(U(u0) - 0.12, U(u1) + 0.12, v0 - 0.12, v1 + 0.12, 0, 1.1, PALE), F.box(U(u0) - 0.1, U(u1) + 0.1, v0 - 0.1, v1 + 0.1, 5.2, 5.7, PALE);
    S.block(F.quad(U(u0), U(u1), v0 + 1.4, v1 - 1.4)); // where the lanes part before the arches they graze the corners
  }
  for (const [u, r, v0, v1, spring, f] of [[-6.55, 2.15, -7.9, 5.1, 5.7], [0.05, 2.7, -5.5, 4.6, 5.7, 0.88], [6.58, 1.98, -4.6, 5.8, 5.7], [-9.88, 0.58, -9.8, 6, 2.9], [9.53, 0.58, -4.7, 6.9, 2.9]]) {
    arch(F, U(u), r, v0, v1, spring, hi, PORTLAND, { n: 14, flat: f || 1 });
    if (r > 1) {
      ring(F, U(u), r, 0.5, v0 - 0.12, v1 + 0.12, spring, PALE, { n: 14 });
      for (const v of [v1 + 0.12, v0 - 0.3]) F.box(U(u) - 0.35, U(u) + 0.35, v, v + 0.18, spring + r * (f || 1) - 0.1, spring + r + 1.2, PALE);
      for (const s of [-1, 1]) { // the gates stand open, folded back against the piers
        const q = U(u + s * (r - 0.07));
        F.box(q - 0.03, q + 0.03, -1.9, 0.6, 0.1, 0.35, IRON), F.box(q - 0.03, q + 0.03, -1.9, 0.6, 3.9, 4.05, IRON);
        for (let k = 0; k <= 9; k++) F.box(q - 0.03, q + 0.03, -1.9 + k * 0.277, -1.86 + k * 0.277, 0.1, 4.4 + Math.sin((k / 9) * Math.PI) * 0.6, k % 3 ? IRON : GOLD);
      }
    } else for (const v of [v1, v0 - 0.1]) F.box(U(u) - r, U(u) + r, v, v + 0.1, 5.6, 7.2, 0x2a3138, { pat: [GLASS, 1.2, 1.6] });
  }
  // over the arches: two storeys with a row of pilasters, the long line of Latin, and a storey set back
  S.prism(over, hi, top - 3.6, PORTLAND, { ...W, from: hi, roof: LEAD }), S.prism(grow(over, 0.35), hi - 0.1, hi + 0.5, PALE);
  S.prism(grow(over, 0.9), top - 4.2, top - 3.4, PALE), S.prism(grow(over, 0.1), top - 3.4, top - 1.9, PALE);
  S.prism(grow(over, -1.1), top - 3.4, top + 1.6, PORTLAND, { ...W, from: top - 3.4, roof: LEAD }), S.prism(grow(over, -0.8), top + 1.6, top + 2.1, PALE, { roof: LEAD });
  for (const [u, v0, v1] of [[-10.2, -9.9, 6.1], [-8.9, -9.3, 5.6], [-4.3, -6.8, 4.8], [-2.9, -6.5, 4.7], [3, -4.7, 4.9], [4.4, -4.6, 5.2], [8.7, -4.6, 6.8], [10, -4.7, 7.3]]) for (const [v, s] of [[v1, 0.4], [v0, -0.4]]) {
    F.box(U(u) - 0.42, U(u) + 0.42, Math.min(v, v + s), Math.max(v, v + s), hi + 0.5, top - 4.2, PALE);
    F.box(U(u) - 0.55, U(u) + 0.55, Math.min(v, v + s * 1.4), Math.max(v, v + s * 1.4), top - 5.1, top - 4.2, PALE);
  }
  S.flood = 0.9;
  for (const u of [-4.3, 4.4]) figure(S, F.at(U(u - Math.sign(u) * 0.7), 5.3), hi + 0.5, 2.4, PALE);
  F.sign(': ANNO : DECIMO : EDWARDI : SEPTIMI : REGIS :', U(0), 5.1, top - 2.65, 0.75, 0x57503f, { serif: true });
}
/** Wellington Arch, by Burton, 1830, and on it since 1912 the largest bronze in the country: Peace comes down on a chariot with four horses. */
function wellington(S, [b]) {
  const c = [-567.9, 830.3], a = Math.PI / 2;
  S.settle([c], 0.5), (S.flood = 1);
  const { F, m } = gateway(S, c, a, { w: 18.6, d: 13.4, h: 14.6, big: 3, spring: 7.2, col: PORTLAND });
  for (const [v, s] of [[0.95, 1], [-14.35, -1]]) {
    F.columns([1.2, 4.3, F.L - 4.3, F.L - 1.2], v, 0.62, 1.6, 11.4, PALE, 14);
    for (const [u0, u1] of [[0.2, 5.3], [F.L - 5.3, F.L - 0.2]]) F.box(u0, u1, s > 0 ? 0 : -15.2, s > 0 ? 1.8 : -13.4, 0, 1.6, PALE), F.box(u0, u1, s > 0 ? 0 : -15.2, s > 0 ? 1.8 : -13.4, 11.4, 13.4, PALE);
  }
  F.box(-0.5, F.L + 0.5, -15, 1.6, 13.4, 14.1, PALE), F.box(1, F.L - 1, -12.6, -0.8, 14.1, 17.2, PORTLAND), F.box(0.7, F.L - 0.7, -12.9, -0.5, 17.2, 17.7, PALE), F.box(m - 4.4, m + 4.4, -10, -3.4, 17.7, 19.4, PORTLAND);
  const o = { smooth: true }, horse = (u, v) => {
    const at = (k, w, lo, hi) => Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * 2 * Math.PI, [x, z] = F.at(u + Math.cos(t) * w, v + k); return [x, lerp(lo, hi, 0.5 + Math.sin(t) / 2), z]; });
    S.skin([at(-1.7, 0.2, 20.8, 21.6), at(-1.4, 0.55, 20.5, 22.1), at(0.3, 0.55, 20.7, 22.2), at(1.1, 0.5, 21, 23), at(1.5, 0.32, 22.2, 24), at(2.1, 0.2, 22.6, 23.4)], BRONZE, o);
    for (const [du, dv] of [[-0.3, -1.3], [0.3, -1.3], [-0.3, 0.9], [0.3, 1.1]]) F.box(u + du - 0.12, u + du + 0.12, v + dv - 0.12, v + dv + 0.12, 19.4, 21, BRONZE);
  };
  for (const u of [-2.7, -0.9, 0.9, 2.7]) horse(m + u, -4.9);
  F.box(m - 1.1, m + 1.1, -9.6, -7.4, 19.4, 21.3, BRONZE), figure(S, F.at(m, -8), 21.2, 5.6, BRONZE);
  for (const s of [-1, 1]) F.slope(m + Math.min(0.5 * s, 4.4 * s), m + Math.max(0.5 * s, 4.4 * s), -8.3, -8, 23.8, s < 0 ? 27.4 : 25, s < 0 ? 25 : 27.4, BRONZE);
}
/** The Cenotaph, by Lutyens, 1920: 11 m of Portland stone with no straight line in it, and the flags on its sides. */
function cenotaph(S, [b]) {
  const c = mid(b.rings[0].slice(0, 4)), q = (u, v) => [[c[0] - u, c[1] - v], [c[0] + u, c[1] - v], [c[0] + u, c[1] + v], [c[0] - u, c[1] + v]];
  (S.flood = 1), S.block(q(2.6, 3.8));
  for (const [u, v, y0, y1] of [[2.6, 3.9, 0, 0.3], [2.2, 3.5, 0.3, 0.6], [1.8, 3, 0.6, 1.6], [1.5, 2.6, 1.6, 6.4], [1.35, 2.35, 6.4, 8.6], [1.2, 2.1, 8.6, 9.5], [0.9, 1.5, 9.5, 10.6]]) S.prism(q(u, v), y0, y1, PALE);
  for (const F of S.faces(q(1.5, 2.6))) if (F.L > 4) [0x1f2f5c, 0xa3242c, 0xd9d6cc].forEach((col, k) => F.box(1.1 + k * 1.3, 1.5 + k * 1.3, 0.15, 0.4, 2, 4.9, col));
  for (const F of S.faces(q(1.35, 2.35))) if (F.L < 3) S.prism(circle(...F.at(F.L / 2, 0.1), 0.6, 12), 7, 7.15, 0x4d5b3a);
}
/** The Victoria Memorial, by Brock, 1911: 2300 tons of white marble, and a gilded Victory at 25 m. */
function memorial(S, [b]) {
  const R = b.rings[0], c = mid(R);
  S.settle(R, 0.5), (S.flood = 1), S.block(circle(...c, 9, 16));
  for (const [r, y] of [[15, 0.3], [13.8, 0.6], [12.4, 0.9]]) S.prism(circle(...c, r, 32), 0, y, PALE);
  S.prism(circle(...c, 9, 24), 0.9, 2.4, MARBLE), S.prism(circle(...c, 6.3, 16), 2.4, 4.2, MARBLE), S.prism(circle(...c, 3.4, 8), 4.2, 9, MARBLE), S.prism(circle(...c, 3.9, 8), 9, 9.6, MARBLE), S.prism(circle(...c, 2.2, 8), 9.6, 17.4, MARBLE), S.prism(circle(...c, 2.6, 8), 17.4, 18.1, MARBLE), S.prism(circle(...c, 1.2, 10), 18.1, 19.6, GOLD, { shape: 5, rh: 1.1 }), figure(S, c, 19.5, 5.6, GOLD, { flood: 1 });
  for (let k = 0; k < 4; k++) { const t = (k / 4) * 2 * Math.PI + 0.58, at = (r) => [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]; S.prism(circle(...at(4.1), 1.6, 8), 4.2, 5.6, MARBLE), figure(S, at(4.2), 5.6, 4.6, MARBLE), S.prism(circle(...at(8.8), 1.3, 8), 0.9, 3, GRANITE), figure(S, at(8.8), 3, 3.4, BRONZE); }
}
/** Cleopatra's Needle: made in Heliopolis about 1450 BC, here since 1878, 21 m of granite between two sphinxes that look the wrong way. */
function needle(S, [b]) {
  const c = mid(b.rings[0].slice(0, 4)), a = Math.atan2(3, 3.9), sq = (h, y) => slab(c, a, -h, h, -h, h).map(([x, z]) => [x, y, z]);
  (S.flood = 1), S.prism(slab(c, a, -4, 4, -4, 4), 0, 1, GRANITE), S.prism(slab(c, a, -2.4, 2.4, -2.4, 2.4), 1, 4.2, GRANITE), S.skin([sq(1.15, 4.2), sq(0.78, 23), sq(0.02, 24.6)], 0xa78a76);
  for (const s of [-1, 1]) lion(S, turned(c, a, [[7.6 * s, 0]])[0], 1.4, a + (s > 0 ? Math.PI : 0)), S.prism(slab(c, a, 7.6 * s - 3.4, 7.6 * s + 3.4, -1.5, 1.5), 0, 1.4, GRANITE);
}

// ---------------------------------------------------------------- palaces, stations, museums, shops
/** Buckingham Palace: its front towards the Mall is by Webb, 1913, 108 m of Portland stone, with the balcony in the middle. */
function buckingham(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([-1147.9, 928.6], [-1228.9, 1051.1], [-1120, 1040]), L = F.L;
  S.settle([F.at(10, 2), F.at(L - 10, 2)], 0.5), (S.flood = 0.9);
  S.prism(grow(R, 0.2), 0, 1.2, 0xb9b2a2, { holes: b.rings.slice(1) }), S.prism(R, 1.2, 19.4, PORTLAND, { pat: [PUNCHED, 4.5, 6.1], holes: b.rings.slice(1), lit: 0.3, roof: LEAD }), S.prism(grow(R, 0.6), 18.6, 19.5, PALE, { holes: b.rings.slice(1), roof: LEAD }), S.prism(R, 19.5, 20.8, PALE, { holes: [grow(R, -0.6)] });
  // the front lies before the outline by nothing; only its three pavilions stand out
  const from = L / 2 - 54, part = (u0, u1, v, h) => { F.box(u0, u1, -12, v, 0, h, PORTLAND, { pat: [SLABS, 3, 0.9], roof: LEAD }), F.box(u0 - 0.4, u1 + 0.4, -12, v + 0.5, h - 0.9, h, PALE, { roof: LEAD }); };
  part(from, from + 108, 2.2, 20.6);
  for (const [u, w] of [[from + 9, 16], [L / 2, 24], [from + 99, 16]]) {
    part(u - w / 2, u + w / 2, 3.6, 22.4);
    const W = S.face(F.at(u - w / 2, 3.6), F.at(u + w / 2, 3.6), c), n = Math.round(w / 4.6);
    W.columns(range(1.2, w - 1.2, n + 1), 0.5, 0.55, 6.6, 18.2, PALE, 12), W.box(0, w, 0, 1.2, 18.2, 19.8, PALE), W.pediment(0, w, -2, 1.3, 22.4, 3.4, PALE, PORTLAND), W.box(0, w, 0, 1.1, 5.9, 6.6, PALE);
    row(W, n, 1.7, 7.4, 12, { frame: PALE, flat: true }), row(W, n, 1.7, 13.6, 16.8, { frame: PALE, flat: true }), row(W, n, 1.9, 1.3, 4.8, { frame: PALE });
  }
  const W = S.face(F.at(from, 2.2), F.at(from + 108, 2.2), c);
  for (const [a, e] of [[17, 42], [66, 91]]) for (const [y0, y1, w] of [[1.5, 4.8, 1.7], [7.2, 11.6, 1.7], [13.4, 16.4, 1.6]]) row(W, 7, w, y0, y1, { from: a, to: e, frame: PALE, flat: y0 > 2 });
  W.box(46, 62, 1.4, 3, 6.4, 6.7, PALE), W.fins(46, 62, 32, 0.18, 2.75, 2.95, 6.7, 7.6, PALE), W.box(46, 62, 2.7, 3, 7.6, 7.8, PALE);
  S.prism(circle(...F.at(L / 2, -4), 0.1, 6), 22, 38, 0xe7e7e3), F.box(L / 2 + 0.1, L / 2 + 3.6, -4.03, -3.97, 35.4, 37.6, 0xb5262c);
}
const ROWS = (F, ys, step, w, o) => { const n = Math.max(1, Math.floor(F.L / step)); for (const [y0, y1] of ys) row(F, n, w, y0, y1, o); };
/** St Pancras: the hotel by George Gilbert Scott, 1873, red brick with pale stone and slate, its clock tower 82 m and the western one 76 m high. */
function midland(S, [b]) {
  const R = b.rings[0], c = mid(R), o = { pat: [ARCHED, 3.3, 5.2], lit: 0.35 }, STRIPE = 0xdccbb0;
  S.settle(R, 0.5), (S.flood = 0.95);
  S.prism(grow(R, 0.15), 0, 1.6, 0xa9a196), S.prism(R, 1.6, 22.4, BRICK, { ...o, from: 1.6 });
  for (const y of [6.7, 11.9, 17.1]) S.prism(grow(R, 0.16), y, y + 0.45, STRIPE);
  S.prism(grow(R, 0.45), 21.9, 22.6, STRIPE);
  // steep slate over its two long wings, with gables
  const wing = (A, B, deep) => {
    const F = S.face(A, B, c), q = F.quad(0, F.L, -deep, 0);
    S.prism(q, 22.5, 31.5, SLATE, { shape: 1, rh: 8.9, dir: F.along(), roof: SLATE });
    const n = Math.max(2, Math.round(F.L / 11));
    for (let k = 0; k < n; k++) { const u = ((k + 0.5) * F.L) / n; F.box(u - 2.3, u + 2.3, -5, 0.3, 21, 29, BRICK, { shape: 1, rh: 4.6, dir: across(F, 90), roof: SLATE }), light(F, u, 1.5, 22.8, 25.4, { v: 0.34, frame: STRIPE }); if (k) F.box(u - 5.9, u - 4.9, -3.4, -2, 26, 36, BRICK), F.box(u - 6.1, u - 4.7, -3.6, -1.8, 35.4, 36, STRIPE); }
  };
  wing([-2378.5, -2228.7], [-2303.6, -2198.1], 13), wing([-2269.3, -2158.7], [-2258.5, -2226.1], 13), wing([-2297.1, -2194.8], [-2286.1, -2170.1], 11);
  const tower = (x, z, r, h, top, clock) => {
    const q = slab([x, z], 0.46, -r, r, -r, r);
    S.prism(q, 0, h, BRICK, { pat: [ARCHED, r * 0.9, 6.4], lit: 0.2, from: 8 });
    for (const y of [14, 22.5, 31, 40]) if (y < h - 3) S.prism(grow(q, 0.2), y, y + 0.6, STRIPE);
    S.prism(grow(q, 0.5), h - 1, h, STRIPE);
    for (const p of q) S.prism(circle(...p, 1, 8), h - 12, h + 3, BRICK), S.prism(circle(...p, 1.15, 8), h + 3, h + 8.5, SLATE, { shape: 6, rh: 5.4 });
    S.prism(grow(q, -0.4), h, top, SLATE, { shape: 6, rh: top - h - 0.3, roof: SLATE }), S.prism(circle(x, z, 0.07, 4), top - 0.5, top + 3, GOLD);
    if (clock) for (const F of S.faces(q)) {
      const dial = (k, v) => Array.from({ length: 20 }, (_, i) => { const t = (i / 20) * 6.2832, [a, e] = F.at(F.L / 2 + Math.cos(t) * k, v); return [a, h - 6 + Math.sin(t) * k, e]; });
      S.skin([dial(2.3, 0), dial(2.3, 0.2)], STRIPE, { flood: 1 }), S.skin([dial(1.9, 0), dial(1.9, 0.26)], 0xf1eee2, { flood: 1 }), F.box(F.L / 2 - 0.07, F.L / 2 + 0.07, 0.26, 0.32, h - 6, h - 4.3, IRON), F.box(F.L / 2, F.L / 2 + 1.1, 0.26, 0.32, h - 6.07, h - 5.93, IRON);
    }
  };
  tower(-2281, -2152.5, 5, 55, 79, true), tower(-2371, -2233, 5.6, 47, 73, false);
}
/** King's Cross, by Cubitt, 1852: two great arches of pale brick, one for each shed, and a clock turret between them. */
function kingsCross(S, [b]) {
  const R = b.rings[0], c = mid(R), YELLOW = 0xc2a878;
  S.settle(R, 0.5), (S.flood = 0.9), S.prism(R, 0, 9, YELLOW, { pat: [ARCHED, 5, 8.5], roof: 0x6f757a });
  const F = S.face([-2510.5, -2325.8], [-2443.1, -2328.8], c), m = F.L / 2, r = 14.5, deep = 236;
  F.box(m - 34, m + 34, -4, 0, 0, 22, YELLOW), F.box(m - 34.4, m + 34.4, -4.3, 0.4, 21.6, 22.4, 0xd8c49a);
  for (const s of [-1, 1]) {
    const u = m + s * 16.6, win = (rr, v) => [[u - rr, 3], ...Array.from({ length: 17 }, (_, k) => [u - rr * Math.cos((Math.PI * k) / 16), 8 + rr * Math.sin((Math.PI * k) / 16)]), [u + rr, 3]].map(([p, y]) => { const [x, z] = F.at(p, v); return [x, y, z]; });
    S.skin([win(r - 1.6, -0.5), win(r - 1.6, 0.1)], 0x3b464d, { lit: 0.8 }), ring(F, u, r - 1.6, 1.3, -0.4, 0.5, 8, 0xd8c49a, { n: 18 });
    for (const d of [-8, -4, 0, 4, 8]) F.box(u + d - 0.15, u + d + 0.15, 0.1, 0.3, 3, 8 + Math.sqrt((r - 1.6) ** 2 - d * d), 0xcfc9ba);
    S.skin([0, -deep].map((v) => Array.from({ length: 17 }, (_, k) => { const [x, z] = F.at(u - r * Math.cos((Math.PI * k) / 16), v - 4); return [x, 8 + r * Math.sin((Math.PI * k) / 16), z]; })), 0x7d878c, { smooth: true });
  }
  F.box(m - 2.6, m + 2.6, -4, 0.8, 0, 28, YELLOW), F.box(m - 3, m + 3, -4.4, 1.2, 27.6, 28.3, 0xd8c49a), F.box(m - 2.6, m + 2.6, -4, 0.8, 28.3, 34, YELLOW, { shape: 6, rh: 3.4, roof: LEAD });
  const dial = (k, v) => Array.from({ length: 20 }, (_, i) => { const t = (i / 20) * 6.2832, [x, z] = F.at(m + Math.cos(t) * k, v); return [x, 25 + Math.sin(t) * k, z]; });
  S.skin([dial(1.7, 0.7), dial(1.7, 0.95)], 0xf1eee2, { flood: 1 }), F.box(m - 0.07, m + 0.07, 0.95, 1, 25, 26.4, IRON);
  F.sign('KING’S CROSS', m, 0.1, 2.2, 0.9, 0xe9e6dd, { glow: 0.5 });
}
/** The Natural History Museum, by Waterhouse, 1881: bands of buff and blue-grey terracotta, two towers 58 m high over a round doorway, and a pavilion at each end. */
function natural(S, [b]) {
  const R = b.rings[0], c = mid(R), BUFF = 0xc9ab84, BLUE = 0x8f97a3, F = S.face([1047.5, 1451.5], [1323.5, 1456.2], [1185, 1390]), G = S.face([1310.9, 1574], [1104.5, 1548.4], c), L = G.L, m = L / 2 - 4, o = { pat: [ARCHED, 4.2, 8.4], lit: 0.3 };
  S.settle(R, 0.5), (S.flood = 0.95);
  S.prism(grow(R, 0.2), 0, 2, 0x9c8a72), S.prism(R, 2, 19, BUFF, { ...o, from: 2, roof: SLATE });
  for (const y of [5, 8, 11, 14, 17]) S.prism(grow(R, 0.1), y, y + 0.55, BLUE);
  S.prism(grow(R, 0.4), 18.6, 19.4, BUFF, { roof: SLATE }), S.prism(grow(R, -3), 19, 25, SLATE, { shape: 2, rh: 5 });
  // its front, towards Cromwell Road: the doorway between two towers
  for (const u of [m - 13, m + 13]) {
    const q = G.quad(u - 4.6, u + 4.6, -9, 1.5);
    S.prism(q, 0, 45, BUFF, { pat: [ARCHED, 3, 9], lit: 0.25 });
    for (let y = 6; y < 44; y += 4) S.prism(grow(q, 0.12), y, y + 0.6, BLUE);
    S.prism(grow(q, 0.5), 44, 45.2, BUFF), S.prism(grow(q, -0.6), 45, 58, SLATE, { shape: 6, rh: 12 });
    for (const p of q) S.prism(circle(...p, 1, 8), 40, 48, BUFF), S.prism(circle(...p, 1.1, 8), 48, 53, SLATE, { shape: 6, rh: 4.8 });
  }
  G.box(m - 8.4, m + 8.4, -9, 2.6, 0, 27, BUFF, { shape: 1, rh: 7, dir: across(G, 90), roof: SLATE });
  const D = S.face(G.at(m - 8.4, 2.6), G.at(m + 8.4, 2.6), c);
  for (const [r, v, col] of [[6.4, 0.5, BUFF], [5.2, 0.3, BLUE], [4.1, 0.2, BUFF]]) ring(D, 8.4, r, 1, -0.2, v, 8, col, { n: 16 });
  for (const s of [-1, 1]) light(D, 8.4 + s * 2, 3.2, 1.8, 8.6, { v: 0.05, frame: BUFF, glass: 0x3a2c22, door: true });
  G.S.prism(G.quad(m - 7, m + 7, 2.6, 7), 0, 1.7, PALE), G.steps(m - 7, m + 7, 7, 10, PALE, 0.17);
  for (const s of [-1, 1]) light(D, 8.4 + s * 2.2, 2.6, 15.6, 21, { v: 0.05, frame: BLUE, lit: 0.6 });
  // the pavilions at both ends
  for (const u of [9, L - 9]) { const q = G.quad(u - 9, u + 9, -18, 1.2); S.prism(q, 0, 23, BUFF, { ...o, from: 2 }); for (const y of [5, 8, 11, 14, 17, 20]) S.prism(grow(q, 0.12), y, y + 0.55, BLUE); S.prism(grow(q, 0.4), 22.6, 23.4, BUFF), S.prism(q, 23.2, 36, SLATE, { shape: 2, rh: 12 }); }
}
/** The V&A, by Aston Webb, 1909: red brick and stone, a round doorway under a tower that ends in an open crown, 56 m up. */
function va(S, [b]) {
  const R = b.rings[0], c = mid(R), G = S.face([960.3, 1556.5], [836.6, 1519.8], c), L = G.L, RED = 0xa55a42, STONE = 0xd8cdb6, m = L / 2;
  S.settle(R, 0.5), (S.flood = 0.95);
  S.prism(grow(R, 0.2), 0, 2, STONE, { holes: b.rings.slice(1) }), S.prism(R, 2, 20, RED, { pat: [ARCHED, 4.4, 8.6], from: 2, holes: b.rings.slice(1), roof: SLATE });
  for (const y of [5.8, 10.4, 15, 19.4]) S.prism(grow(R, 0.2), y, y + 0.7, STONE, { holes: b.rings.slice(1) });
  G.box(m - 9, m + 9, -10, 3, 0, 27, STONE, { roof: LEAD });
  const D = S.face(G.at(m - 9, 3), G.at(m + 9, 3), c);
  ring(D, 9, 5.6, 1.2, -0.2, 0.5, 9, STONE, { n: 16 }), ring(D, 9, 4.4, 1, -0.2, 0.25, 9, 0xbfb39b, { n: 16 });
  for (const s of [-1, 1]) light(D, 9 + s * 2.1, 3.2, 1.6, 8.8, { v: 0.05, frame: STONE, glass: 0x33261e, door: true });
  row(D, 5, 1.7, 17, 24, { frame: STONE, v: 0.05 });
  const T = G.at(m, -3.5), oct = (r, y0, y1, o) => S.prism(circle(...T, r, 8), y0, y1, STONE, o);
  oct(7, 27, 38, { pat: [ARCHED, 2.6, 9], from: 28 }), oct(7.5, 37.4, 38.2), oct(5, 38.2, 46, { pat: [ARCHED, 1.9, 7], from: 38.6 }), oct(5.4, 45.6, 46.3);
  for (let k = 0; k < 8; k++) { const t = (k / 8) * 2 * Math.PI, p = (r, y) => circle(T[0] + Math.cos(t) * r, T[1] + Math.sin(t) * r, 0.35, 6).map(([x, z]) => [x, y, z]); S.skin([p(4.6, 46.3), p(4, 49.5), p(2, 52), p(0.5, 53)], STONE); }
  S.prism(circle(...T, 0.9, 8), 52.6, 55, STONE), figure(S, T, 55, 2.4, GOLD);
  for (const u of [10, L - 10]) { const t = G.at(u, -4); S.prism(G.quad(u - 5, u + 5, -9, 1), 0, 24, RED, { pat: [ARCHED, 3.3, 8] }), S.prism(circle(...t, 4.4, 8), 24, 27, STONE), S.prism(circle(...t, 4.2, 16), 27, 31.4, LEAD, { shape: 5, rh: 4.2 }); }
}
/** Harrods, by Waterhouse, 1905: terracotta, a dome over the middle of the front, green awnings, and eleven thousand bulbs along its edges. */
function harrods(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([200.2, 1179], [273, 1118], c), G = S.face([367.8, 1204.4], [273, 1118], c), AWNING = 0x1f4a2e, WALL = 0xb9775a, TRIM = 0xd6a583;
  S.settle(R, 0.5), (S.flood = 1);
  S.prism(grow(R, 0.1), 0, 5, 0x2a2522, { pat: [SHOP, 4, 4.6], lit: 1 }), S.prism(grow(R, 0.35), 5, 6, TRIM), S.prism(R, 5.6, 25, WALL, { pat: [ARCHED, 3.6, 4.8], from: 5.8, lit: 0.5, roof: SLATE });
  for (const y of [10.5, 15.3, 20.1, 24.6]) S.prism(grow(R, 0.25), y, y + 0.5, TRIM);
  S.prism(grow(R, -1.2), 25, 29.5, WALL, { shape: 2, rh: 4, roof: SLATE });
  for (const W of S.around(R)) if (W.L > 14) { // the awnings, and the bulbs
    const n = Math.round(W.L / 4.6), w = W.L / n;
    for (let k = 0; k < n; k++) W.slope(w * (k + 0.1), w * (k + 0.9), 0.3, 1.5, 3.9, 4.1, 4.1, AWNING);
    for (const y of [5.9, 15.7, 25]) W.box(0, W.L, 0.36, 0.44, y, y + 0.1, 0xffd98a, { flood: 1 });
  }
  const W = G.L > F.L ? G : F, m = W.L / 2, T = W.at(m, -8), D = (r, n) => circle(...T, r, n);
  W.box(m - 9, m + 9, -14, 1.2, 0, 29, WALL, { pat: [ARCHED, 3.6, 4.8], from: 5.8 }), W.pediment(m - 9, m + 9, -3, 1.6, 29, 4.6, TRIM, WALL);
  S.prism(D(7.4, 16), 29, 34, TRIM, { pat: [ARCHED, 2.9, 4.6], from: 29.2 }), S.prism(D(7.8, 16), 33.7, 34.3, TRIM), S.prism(D(7.3, 24), 34.3, 43, TERRACOTTA, { shape: 5, rh: 8.5 }), S.prism(D(1.4, 8), 42.6, 45.5, TRIM), S.prism(D(1.5, 8), 45.5, 47.5, LEAD, { shape: 5, rh: 1.8 }), S.prism(D(0.1, 5), 47.4, 52, 0xe7e7e3);
  for (const H of [F, G]) for (const u of [6, H.L - 6]) { const t = H.at(u, -4); S.prism(circle(...t, 3.4, 12), 25, 30, TRIM, { pat: [ARCHED, 1.75, 4.4] }), S.prism(circle(...t, 3.5, 16), 30, 34, TERRACOTTA, { shape: 5, rh: 3.8 }); }
  W.sign('Harrods', m, 1.25, 12.6, 1.9, 0xe2b851, { glow: 1, serif: true });
}
/** Selfridges, by Burnham and others, 1909 to 1928: twenty-one giant columns along Oxford Street between bronze and glass. */
function selfridges(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([-367.8, -447.5], [-520.1, -476.4], c), L = F.L;
  S.settle(R, 0.5), (S.flood = 1);
  S.prism(R, 0, 6, 0x24282b, { pat: [SHOP, 5, 5.4], lit: 1 }), S.prism(grow(R, -0.6), 6, 22, 0x39424a, { pat: [GLASS, 2, 4], lit: 0.6 }), S.prism(grow(R, 0.1), 5.6, 7, PORTLAND), S.prism(grow(R, 0.9), 21, 23.4, PALE), S.prism(R, 23.4, 27, PORTLAND, { pat: [PUNCHED, 4.5, 3.4], roof: 0x8d8a83 }), S.prism(grow(R, 0.2), 27, 28.2, PALE, { holes: [grow(R, -0.6)] });
  for (const W of S.around(R)) { if (W.L < 30) continue; const n = Math.round(W.L / 6.9); W.columns(range(1.6, W.L - 1.6, n + 1), -0.1, 0.85, 7, 21, PALE, 14); for (const u of [0, W.L - 3.2]) W.box(u, u + 3.2, -1.5, 0.3, 0, 21, PORTLAND, { pat: [SLABS, 1.6, 0.9] }); }
  const m = L / 2; F.box(m - 7, m + 7, 0, 2.2, 6.2, 6.9, 0x4b4034), F.columns([m - 3.6, m + 3.6], 1.5, 0.6, 0, 6.2, PALE);
  const dial = (k, v) => Array.from({ length: 20 }, (_, i) => { const t = (i / 20) * 6.2832, [x, z] = F.at(m + Math.cos(t) * k, v); return [x, 10.8 + Math.sin(t) * k, z]; });
  figure(S, F.at(m, 1.4), 6.9, 3.6, 0x4d6a5e), S.skin([dial(1.5, 1.7), dial(1.5, 2)], GOLD, { flood: 1 }), S.skin([dial(1.25, 1.7), dial(1.25, 2.05)], 0xf1eee2, { flood: 1 });
}
/** The Ritz, 1906: a French palace over an arcade that is the pavement, and its name in bulbs. */
function ritz(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face([-1227.6, 292.3], [-1174.1, 332.4], c), STONE = 0xd9d5ca;
  S.settle(R, 0.5), (S.flood = 1);
  S.prism(R, 0, 24, STONE, { pat: [PUNCHED, 3.9, 4.3], from: 6.4, lit: 0.5 });
  for (const W of S.around(R)) { if (W.L < 15) continue; const n = Math.round(W.L / 5.2), w = W.L / n; W.box(0, W.L, 0, 0.12, 0, 6, 0x3a352e); for (let k = 0; k < n; k++) arch(W, w * (k + 0.5), w / 2 - 0.5, 0, 0.5, 3.4, 6.2, STONE), W.box(w * k - (k ? 0.5 : 0), w * k + 0.5, 0, 0.5, 0, 6.2, STONE); W.box(W.L - 0.5, W.L, 0, 0.5, 0, 6.2, STONE); }
  S.prism(grow(R, 0.7), 6.1, 6.8, PALE), S.prism(grow(R, 0.7), 23.4, 24.4, PALE), S.prism(grow(R, 0.1), 24.2, 32, 0x7f8f86, { shape: 2, rh: 7.4, roof: 0x7f9a8c });
  for (const W of S.around(R)) { if (W.L < 15) continue; const n = Math.round(W.L / 5.2), w = W.L / n; for (let k = 0; k < n; k++) W.box(w * (k + 0.5) - 1, w * (k + 0.5) + 1, -3, -0.6, 24.3, 28, STONE, { shape: 1, rh: 0.9, dir: across(W, 90), roof: LEAD }), light(W, w * (k + 0.5), 1.2, 24.9, 26.9, { v: -0.55, frame: null, lit: 0.6 }); }
  F.sign('THE RITZ', F.L / 2, 0.75, 24.6, 1.5, 0xffe6a8, { glow: 1, serif: true }), F.sign('THE RITZ', 4, 0.55, 5.2, 0.5, 0xffe6a8, { glow: 1, serif: true });
}
/** The O2, 1999: a white tent 365 m across and 52 m high, on twelve yellow masts of 100 m. */
function dome(S, [b]) {
  const c = mid(rect(b.rings[0])), R = 172, ringAt = (r, y, n = 48) => circle(...c, r, n).map(([x, z]) => [x, y, z]);
  (S.flood = 0.9), S.prism(circle(...c, R - 4, 48), 0, 7, 0x8fa0a8, { pat: [GLASS, 3, 6], lit: 0.7 });
  S.skin([ringAt(R, 6.5), ringAt(150, 17), ringAt(120, 29), ringAt(90, 39), ringAt(60, 46), ringAt(30, 50.5), ringAt(6, 52)], 0xe9ebe8, { smooth: true, whole: true }), S.prism(circle(...c, 15, 24), 51, 53, 0xd5d8d5), S.block(circle(...c, R - 2, 32));
  for (let k = 0; k < 12; k++) {
    const t = ((k + 0.5) / 12) * 2 * Math.PI, d = [Math.cos(t), Math.sin(t)], at = (r, y, w) => circle(c[0] + d[0] * r, c[1] + d[1] * r, w, 6).map(([x, z]) => [x, y, z]), rope = (r0, y0, r1, y1, s) => { const p = (r, y, o) => [c[0] + Math.cos(t + s) * r * o + d[0] * r * (1 - o), y, c[1] + Math.sin(t + s) * r * o + d[1] * r * (1 - o)], A = p(r0, y0, 0), B = p(r1, y1, 1), w = 0.14; S.skin([[A, B]].flatMap(([a, e]) => [a, e].map(([x, y, z]) => [[x - w, y, z], [x, y, z + w], [x + w, y, z], [x, y, z - w]])), 0xb9bdbb); };
    S.skin([at(98, 34, 0.4), at(104, 60, 1.5), at(112, 98, 0.35)], 0xe5b62c, { whole: true });
    for (const [r, y, s] of [[165, 9, 0.12], [165, 9, -0.12], [60, 46, 0.1], [60, 46, -0.1], [20, 51, 0]]) rope(111.6, 97, r, y, s);
  }
}

// ---------------------------------------------------------------- the statues, where the map has them
/** How those stand that everybody knows: Churchill leans on his stick in an overcoat, Mandela spreads his arms, Gandhi is wrapped in a shawl. And by the river there is a man of bronze who has been calling a cab since 1983. */
/** The London Eye, 2000: a rim of three tubes laced together, 120 m across, on spokes of cable like a bicycle; 32 capsules outside it, and two legs that lean out over the river from Jubilee Gardens, held back by cables. */
function eye(S) {
  const c = [-2729.5, 741], HUB = 69.5, R = 60, d = [0.127, 0.992], n = [-0.992, 0.127], white = 0xe9ecec, N = 32;
  S.settle([[-2766, 746]], 0.5), (S.flood = 0.7);
  /** A point of the wheel: r from the hub at the angle t, and o towards the bank. */
  const at = (t, r, o = 0) => [c[0] + d[0] * Math.cos(t) * r + n[0] * o, HUB + Math.sin(t) * r, c[1] + d[1] * Math.cos(t) * r + n[1] * o], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
  /** Rings round a line: each [point, how far from it]. They turn the way `skin` wants them. */
  const tube = (line, sides, col, o) => S.skin(line.map(([p, r], k) => {
    const a = line[Math.max(0, k - 1)][0], b = line[Math.min(line.length - 1, k + 1)][0], t = unit(a.map((v, i) => b[i] - v)), e = unit(cross(t, Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), f = cross(e, t);
    return Array.from({ length: sides }, (_, i) => { const q = (i / sides) * 2 * Math.PI; return p.map((v, j) => v + (e[j] * Math.cos(q) + f[j] * Math.sin(q)) * r); });
  }), col, { whole: true, ...o });
  const hoop = (r, o, thick) => { for (let k = 0; k < 4; k++) tube(Array.from({ length: 17 }, (_, i) => [at(((k + i / 16) * Math.PI) / 2, r, o), thick]), 5, white, { smooth: true }); };
  hoop(R, 2.1, 0.42), hoop(R, -2.1, 0.42), hoop(R - 3.4, 0, 0.42);
  for (let k = 0; k < N; k++) {
    const t = ((k + 0.5) / N) * 2 * Math.PI, u = t + Math.PI / N;
    tube([[at(t, R, 2.1), 0.16], [at(u, R - 3.4), 0.16], [at(u, R, -2.1), 0.16], [at(t, R, -2.1), 0.16]], 3, white), tube([[at(t, R, 2.1), 0.16], [at(t, R, -2.1), 0.16]], 3, white), tube([[at(u, R, 2.1), 0.16], [at(u, R - 3.4), 0.16]], 3, white);
    for (const o of [3.6, -3.6]) tube([[at(t + (o > 0 ? 0.05 : -0.05), 1.4, o), 0.07], [at(t, R - 3.4), 0.07]], 3, 0xb9bec0);
    // the capsule: an egg of glass that lies across the rim, in two hoops of steel, with its floor level
    const m = at(t, R + 3.3), axis = (o) => [m[0] + n[0] * o, m[1], m[2] + n[1] * o];
    tube([-4, -3.5, -2.3, 0, 2.3, 3.5, 4].map((o) => [axis(o), 2.05 * Math.sqrt(Math.max(0.01, 1 - (o / 4.02) ** 2)) + 0.05]), 10, 0x8fa9b5, { smooth: true, lit: 0.8 });
    for (const o of [-1.5, 1.5]) tube([[axis(o - 0.14), 2.16], [axis(o + 0.14), 2.16]], 10, white);
  }
  tube([[at(0, 0, -5), 1.1], [at(0, 0, -4.6), 1.9], [at(0, 0, 4.6), 1.9], [at(0, 0, 5), 1.3], [at(0, 0, 9.5), 1.3]], 10, white);
  const top = at(0, 0, 8.6);
  for (const [x, z] of [[-2766.5, 731], [-2769.5, 759]]) {
    const on = (q) => [x + (top[0] - x) * q, top[1] * q, z + (top[2] - z) * q];
    tube([[on(-0.02), 0.7], [on(0.12), 1.15], [on(0.5), 1.45], [on(0.85), 1.15], [on(1), 0.9]], 10, white, { smooth: true }), S.prism(circle(x, z, 2.2, 12), -1, 0.7, CONCRETE), S.block(circle(x, z, 2, 6));
  }
  for (const o of [-3, -1, 1, 3]) tube([[[top[0], top[1] + 0.6, top[2] + o * 0.15], 0.11], [[-2802 + d[0] * o, 0.5, 750 + o], 0.11]], 3, 0xb9bec0);
  S.prism(slab([-2803, 750], Math.atan2(n[1], n[0]), -3, 3, -5, 5), -1, 1.6, CONCRETE), S.block(slab([-2803, 750], Math.atan2(n[1], n[0]), -3, 3, -5, 5));
  // where one gets on, in the river below the wheel
  const a = Math.atan2(d[1], d[0]), deck = (u0, u1, v0, v1) => slab(c, a, u0, u1, v0, v1);
  S.prism(deck(-32, 32, -5.5, 5.5), -0.6, 0.1, 0x8b8f90);
  for (const [v, w] of [[-5.4, 0.05], [5.3, 0.05]]) S.prism(deck(-32, 32, v, v + w), 0.1, 1.2, GLASSY);
  for (const u of [-30, -18, -6, 6, 18, 30]) for (const v of [-4, 4]) S.prism(deck(u - 0.5, u + 0.5, v - 0.5, v + 0.5), -9, -0.6, IRON);
  for (const u of [-38, 38]) S.prism(deck(u - 4.5, u + 4.5, -3, 3), -9, 3.5, 0xcfd3d3), S.prism(deck(u - 2, u + 2, -4, 4), 3.5, 8.5, 0xcfd3d3);
}
const STANCE = [[/^Taxi$/, { arm: 'up', coat: false }], [/Churchill/, { staff: 0.95 }], [/Mandela/, { arm: 'out', coat: false }], [/Gandhi/, { robe: true }], [/Fawcett/, { robe: true, arm: 'out' }], [/Nightingale|Queen|Mary|Anne|Elizabeth|Charlotte|Seacole|Catherine|Cavell|Minerva|Siddons|Margaret|Emmeline/, { robe: true }], [/Lincoln|Peel|Palmerston|Gladstone|Disraeli|Beaconsfield|Derby|Smuts/, {}], [/Scott|Franklin|Cook|Raleigh|Flinders/, { staff: 1.5 }], [/Boadicea|Arthur|Alfred|Trajan|Cromwell/, { staff: 1.1 }]];
const statue = ([name, x, z, look, sort, pale, high]) => (S) => {
  const c = [x, z], col = pale ? MARBLE : BRONZE, base = pale ? PORTLAND : name.length % 3 ? GRANITE : PALE, real = high > 2.5 ? high : 0;
  S.flood = 0.8;
  if (sort === 1) return plinth(S, c, look, [4.6, 3.4, 2.1], { col: base, steps: 2 }), rider(S, [x, 3.4, z], look, 2.15, { col, cape: /Charles|George|Richard/.test(name) });
  if (sort === 2) return plinth(S, c, look, [0.75, 1.75, 0.75], { col: base, steps: 1 }), limb(S, [x, 1.75, z], look, 1.35, [[0, 0, 0, [0.12, 0.16]], [0, 0.14, 0, [0.14, 0.26]], [0, 0.26, 0, [0.08, 0.11]], [0.02, 0.36, 0, 0.075], [0.03, 0.48, 0, [0.115, 0.09]], [0.02, 0.58, 0, [0.085, 0.07]], [0, 0.62, 0, 0.02]].map(([a, y, o, r]) => [a, y, o, r]), col);
  const h = real ? Math.min(4.4, real * 0.52) : 2.6, p = real ? Math.max(0.3, real - h) : name ? 2.4 : 0.5;
  plinth(S, c, look, [1.35, p, 1.35], { col: base, steps: p > 1.5 ? 2 : 0 }), person(S, [x, p, z], look, h, { col, ...STANCE.find(([who]) => who.test(name))?.[1] });
};
// those on islands that the lanes of the game graze, moved to where the island is widest
const ASIDE = { 'Albert Prince Consort': [0, 1], 'Douglas Haig': [-1, 2.5], 'Prince George, Duke of Cambridge': [-1.75, 4], 'George Stuart White': [1, 0] };
const STATUES = JSON.parse(readFileSync(new URL('./london-statues.json', import.meta.url), 'utf8')).map((s) => (ASIDE[s[0]] ? s.with(1, s[1] + ASIDE[s[0]][0]).with(2, s[2] + ASIDE[s[0]][1]) : s)).map((s) => [s[0] || 'A statue', [[-2, -2], [2, -2], [2, 2], [-2, 2]].map(([a, b]) => [s[1] + a, s[2] + b]), statue(s)]);

// ---------------------------------------------------------------- the list: name, outlines, recipe, and from how far it is seen
export const LANDMARKS = [
  ['Nelson’s Column', ['w150920358'], nelson, 2200],
  ['The eastern fountain', ['w95782138'], fountain], ['The western fountain', ['w150915494'], fountain],
  ['The London Eye', ['w204068874', 'w1133007198', 'w153273222'], eye, 9999],
  ['The National Gallery', ['w1387097848'], gallery],
  ['Tower Bridge', [[-5880, 345], [-5735, 345], [-5735, 650], [-5880, 650]], towerBridge, 9999],
  ['Admiralty Arch', ['r17074208'], admiralty], ['Marble Arch', ['w41772567'], marbleArch], ['Wellington Arch', ['w24923117'], wellington], ['The Cenotaph', ['w1222922473'], cenotaph], ['The Victoria Memorial', ['w374945234'], memorial], ['Cleopatra’s Needle', ['w297331784'], needle],
  ['Buckingham Palace', ['r5208404'], buckingham],
  ['St Pancras', ['w15694166'], midland, 2200], ['King’s Cross', ['w260720558'], kingsCross],
  ['The Natural History Museum', ['w24436446'], natural], ['The Victoria and Albert Museum', ['r29795'], va],
  ['Harrods', ['w25739565'], harrods], ['Selfridges', ['w39814415'], selfridges], ['The Ritz', ['w26706806'], ritz],
  ['The O2', ['r1895281'], dome, 9999],
  ...MORE,
  ...LEARNED, ...TUBE,
  ...STATUES,
];
