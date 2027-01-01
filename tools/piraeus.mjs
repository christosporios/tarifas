// The churches, the old houses and the public buildings of Πειραιάς: shapes for tools/more.mjs, in the same words as there.
// The outlines are the map's. Colours, storeys and openings are from the photographs of Wikimedia Commons named beside each; heights were estimated on them against doors, people and cars.
// Walls are named by their number in the outline: the one from corner k to the next. The table at the end says how many corners each outline had then: when that changes, look at the building again.
// This file and more.mjs need each other: only more.mjs may be imported first.
import { BANDSTAND, FLAGS, GLOBES, LANTERNS, MARBLE_BEDS, RAILINGS, STATUE, STONE_BEDS } from '../src/cities/athens/korai.js';
import { ARCHES, GLASS, LOUVRE, MARBLE, PUNCHED, ROUGH, SLABS, SLOTS, WHITE, circle, grow, range, rect } from './site.mjs';
import { balcony, crown, gable } from './centre.mjs';
import { dome, hoop, light, mid } from './more.mjs';

const IRON = 0x33363a, DARK = 0x23282d, WOOD = 0x5a3e2b, TILE = 0xa8583a, LEAD = 0x8d9298, PLINTH = 0xb8ae9b, ROOF = 0xb4aca0, SKY = 0x3d6f9e;
const area = (R) => R.reduce((s, p, i) => { const q = R[(i + 1) % R.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
/** Wall k of a ring. It looks away from the inside also where the ring bends in. */
export const wall = (S, R, k) => {
  const a = R[k], b = R[(k + 1) % R.length], s = area(R) > 0 ? 1 : -1;
  return S.face(a, b, [(a[0] + b[0]) / 2 - (b[1] - a[1]) * s, (a[1] + b[1]) / 2 + (b[0] - a[0]) * s]);
};
/** A wall in front of walls j to k, as one: for fronts that the map draws in several pieces. */
const span = (S, R, j, k) => S.face(R[j], R[(k + 1) % R.length], mid(R));
/** The front from a to b, moved out to where the outline comes furthest; `back`: by how much. */
const foremost = (S, R, a, b) => {
  const F = S.face(a, b, mid(R)), back = Math.max(...R.map((p) => [(p[0] - F.a[0]) * F.d[0] + (p[1] - F.a[1]) * F.d[1], (p[0] - F.a[0]) * F.n[0] + (p[1] - F.a[1]) * F.n[1]]).filter(([u]) => u > -0.1 && u < F.L + 0.1).map(([, v]) => v));
  return Object.assign(S.face(F.at(0, back), F.at(F.L, back), mid(R)), { back });
};
/** A box round a point of a front: from u0 to u1 along it and d deep, flush with it. */
const block = (F, u0, u1, d, out = 0) => F.quad(u0, u1, -d, out);

// ---------------------------------------------------------------- churches
/** A bell tower: a shaft with a slit on each storey, an open storey for the bells, and what covers it. */
function belfry(S, q, { h, bells = 4, col, trim = WHITE, top = 'dome', tiles = TILE, rise = 1.6, clock, slits = 2, pat } = {}) {
  const c = mid(q), y = h - bells;
  S.prism(q, 0, h, col, { pat }), S.prism(grow(q, 0.25), y - 0.4, y, trim), S.prism(grow(q, 0.35), h - 0.35, h + 0.1, trim);
  for (const F of S.faces(q)) {
    light(F, F.L / 2, F.L * 0.42, y + 0.5, h - 0.8, { frame: trim, rim: 0.22, glass: 0x15181b, lit: 0 });
    for (let k = 0; k < slits; k++) light(F, F.L / 2, Math.min(0.9, F.L * 0.25), y * ((k + 0.45) / slits), y * ((k + 0.8) / slits), { frame: trim, lit: 0.1 });
    if (clock) S.prism(F.quad(F.L / 2 - 0.7, F.L / 2 + 0.7, 0, 0.1), h + 0.3, h + 1.7, WHITE), F.box(F.L / 2 - 0.05, F.L / 2 + 0.05, 0.1, 0.14, h + 0.95, h + 1.6, IRON), F.box(F.L / 2, F.L / 2 + 0.45, 0.1, 0.14, h + 0.95, h + 1.05, IRON);
  }
  if (clock) S.prism(q, h, h + 2, col), (h += 2);
  const r = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) / 2;
  if (top === 'dome') S.prism(circle(...c, r * 0.95, 16), h + 0.1, h + 0.1 + rise, tiles, { shape: 5, rh: rise });
  else if (top === 'tent') S.prism(grow(q, 0.4), h, h + rise, tiles, { shape: 6, rh: rise - 0.08 });
  else if (top === 'gable') S.prism(grow(q, 0.35), h, h + rise, tiles, { shape: 1, rh: rise - 0.1, dir: S.faces(q)[0].along() });
  else S.prism(grow(q, 0.3), h, h + 0.6, trim), (rise = 0.6);
  S.prism(circle(...c, 0.05, 4), h + rise, h + rise + 1.1, 0xd8c68a);
}
/** Steps from a door down to the street, however far below it that is: v0 is how far out of the wall they begin. Nobody drives into them. */
function stairs(S, F, u, half, v0, y0 = 0.42) {
  const RISE = 0.32, RUN = 0.62, deep = (v) => Math.min(...[-half, 0, half].map((w) => S.H(...F.at(u + w, v)))) - S.y;
  let v = v0, y = y0;
  for (let k = 0; k < 40 && y > deep(v) + 0.1; k++, v += RUN, y -= RISE) F.box(u - half, u + half, k ? v : -0.1, v + RUN, deep(v + RUN) - 0.4, y, k % 2 ? 0xe2ddd0 : 0xeae6da);
  for (const s of [-1, 1]) F.slope(u + s * (half + 0.35) - 0.35, u + s * (half + 0.35) + 0.35, 0, v0, deep(v0) - 0.4, y0 + 0.5, y0 + 0.5, 0xd8d0c0);
  S.block(F.quad(u - half - 0.7, u + half + 0.7, 0, v));
}
/** Doors behind round arches on columns, n of them round u. */
function arcade(F, u, n, w, spring, { trim = WHITE, back = WOOD, col = MARBLE, v = 0 } = {}) {
  for (let k = 0; k < n; k++) {
    const m = u + (k - (n - 1) / 2) * w;
    light(F, m, w - 0.7, 0.42, spring + w / 2, { v, frame: trim, rim: 0.2, glass: back, door: true });
  }
  F.box(u - (n * w) / 2 - 0.4, u + (n * w) / 2 + 0.4, 0, v + 0.75, 0, 0.42, PLINTH), F.columns(range(u - (n * w) / 2, u + (n * w) / 2, n + 1), v + 0.35, 0.2, 0.42, spring, col, 8);
}
/** Lights with round heads side by side, the middle one the tallest. */
const lights = (F, u, n, w, gap, y0, y1, step = 0, o = {}) => { for (let k = 0; k < n; k++) { const m = k - (n - 1) / 2; light(F, u + m * (w + gap), w, y0, y1 - Math.abs(m) * step, { lit: 0.5, ...o }); } };
/**
 * A church over its outline. F: its front, over the whole width. h: the walls. nave: [from, to] along the front, top: how high its wall is under the gable, rise: the gable, deep: how far the high part goes back.
 * towers: [from, to] along the front. side: the walls that have windows.
 */
function church(S, R, F, { h, col, trim = WHITE, tiles = TILE, nave, top = h + 2, rise = 2, deep = 12, towers = [], tower = {}, thick = 5, arch = 0, arched = 0, windows = 3, doors = 3, door = 2.4, side = [], pat, base = PLINTH }) {
  const m = (nave[0] + nave[1]) / 2, w = nave[1] - nave[0];
  S.flood = 0.5;
  S.prism(grow(R, 0.12), 0, 0.9, base), S.prism(R, 0, h, col, { pat, roof: tiles }), S.prism(grow(R, 0.35), h - 0.4, h + 0.05, trim, { roof: tiles });
  S.prism(block(F, nave[0], nave[1], deep, 0.12), 0, top + rise, col, { shape: 1, rh: rise, dir: F.along(), roof: tiles, pat });
  gable(F, nave[0] - 0.3, nave[1] + 0.3, -deep, -0.05, top + 0.15, rise + 0.2, tiles);
  for (const [a, b] of towers) belfry(S, block(F, a, b, thick + (F.back ?? 0), 0.15 - (F.back ?? 0)), { col, trim, tiles, pat, ...tower });
  if (arched) hoop(F, m, arched, 0.35, 0.1, 0.3, arch, trim);
  if (windows) lights(F, m, windows, Math.min(1.3, w * 0.11), 0.45, arch - 1.6, arch + (arched || 2) * 0.72, 0.45, { v: 0.12, frame: trim });
  if (doors) arcade(F, m, doors, door, 2.6, { trim, v: 0.12 });
  for (const k of side) { const E = wall(S, R, k), n = Math.max(1, Math.round(E.L / 3.6)); for (let i = 0; i < n; i++) light(E, (E.L * (i + 0.5)) / n, 1, h * 0.45, h * 0.8, { frame: trim, lit: 0.4 }); }
}
/** Άγιος Κωνσταντίνος και Ελένη. Commons: Agios Konstantinos Piraeus.JPG */
function konstantinos(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 19), m = F.L / 2, col = 0xe2cd92, trim = 0xf3ead0;
  church(S, R, F, { h: 11.5, col, trim, tiles: LEAD, nave: [m - 4.4, m + 4.4], top: 11.8, rise: 1.6, deep: 9, towers: [[0, 4.8], [F.L - 4.8, F.L]], thick: 4.8, tower: { h: 17.6, bells: 4.6, slits: 2, tiles: LEAD, rise: 2 }, arch: 7.4, arched: 3.1, windows: 5, side: [2, 4, 7, 9, 11, 14, 16] });
  for (const u of [6.9, F.L - 6.9]) light(F, u, 1.5, 0.3, 3.8, { frame: trim, glass: WOOD, door: true }), light(F, u, 1.2, 6.2, 8.8, { frame: trim });
  F.box(0, F.L, -0.1, 0.22, 5.1, 5.45, trim);
  dome(S, circle(...F.at(m, -13), 4.4, 16), 11.5, 1.8, 3, { wall: col, trim, tiles: LEAD, side: 1.7 });
}

// ---------------------------------------------------------------- the old houses
/** One window: a frame, and glass or shutters in it. */
const pane = (F, u, w, y0, y1, { trim, shut, round, v = 0, rim = 0.18 }) => {
  if (!shut || round) return light(F, u, w, y0, y1, { v, frame: trim, flat: !round, rim, lit: shut ? 0.05 : 0.35, ...(shut && { glass: shut }) });
  F.box(u - w / 2 - rim, u + w / 2 + rim, v - 0.1, v + 0.07, y0, y1 + rim, trim), F.box(u - w / 2, u + w / 2, v - 0.1, v + 0.1, y0, y1, shut, { pat: [LOUVRE, w / 2, 0.16], from: y0, lit: 0.05 });
};
/**
 * A house over its outline. ys: where each storey begins, and the top of the walls. on: { wall: how many windows side by side }. round: storeys with round heads, peak: with small gables over the windows, shelf: with a slab.
 * stone: how many storeys from below are of cut stone. balconies: [wall, storey, from window, to window]. top: 'rail', 'plain', 'tiles' or 'flat'. shop: glass at street level.
 */
function house(S, R, { ys, on, col, trim = WHITE, w = 1.15, shut, round = [], peak = [], shelf = [], stone = 0, stony, balconies = [], top = 'rail', eave = 0.7, rise = 2, tiles = TILE, shop, base = 0.9, quoins = true, holes, bands = true, out = 0.7 }) {
  const h = ys.at(-1), n = ys.length - 1;
  S.flood = 0.5;
  S.prism(grow(R, 0.1), 0, base, PLINTH, { holes }), S.prism(R, 0, h, col, { roof: ROOF, holes });
  if (stone) S.prism(grow(R, 0.05), base, ys[stone], stony ?? trim, { pat: [SLABS, 1.4, 0.55], holes });
  if (bands) for (let f = 1; f < n; f++) S.prism(grow(R, 0.16), ys[f] - 0.14, ys[f] + 0.14, trim, { holes });
  for (const [k, many] of Object.entries(on)) {
    const F = wall(S, R, +k), p = F.L / many;
    if (quoins && F.L > 5) for (const [a, e] of [[-0.08, 0.5], [F.L - 0.5, F.L + 0.08]]) F.box(a, e, -0.3, 0.1, ys[stone] || base, h - 0.5, trim);
    for (let f = 0; f < n; f++) for (let i = 0; i < many; i++) {
      const u = p * (i + 0.5), H = ys[f + 1] - ys[f];
      if (!f && shop) { F.box(u - p * 0.36, u + p * 0.36, 0, 0.1, 0.4, ys[1] - 0.9, DARK, { pat: [GLASS, 1.4, 3], lit: 0.9 }); continue; }
      const y0 = (f ? ys[f] : base) + (f ? 0.35 : 0.5), y1 = ys[f + 1] - H * 0.22;
      pane(F, u, Math.min(w, p - 0.6), y0, y1, { trim, shut, round: round.includes(f) });
      if (shelf.includes(f) || peak.includes(f)) F.box(u - w * 0.85, u + w * 0.85, -0.1, 0.28, y1 + 0.28, y1 + 0.44, trim);
      if (peak.includes(f)) gable(F, u - w * 0.85, u + w * 0.85, -0.1, 0.28, y1 + 0.44, 0.5, trim);
    }
    for (const [at, f, a, e] of balconies) if (at === +k) balcony(F, p * a + p * 0.12, p * (e + 1) - p * 0.12, ys[f] + 0.12, { out: out + 0.2, col: trim });
  }
  if (top === 'tiles') S.prism(grow(R, eave * 0.6), h - 0.5, h, trim, { holes }), S.prism(grow(rect(R), eave), h, h + rise, tiles, { shape: 2, rh: rise - 0.1 });
  else if (top === 'flat') S.prism(grow(R, eave), h - 0.35, h, trim, { roof: ROOF, holes });
  else crown(S, R, h, { col: trim, out: eave, rail: top === 'rail' ? 'balusters' : 'plain' });
}
/** Εκπαιδευτήρια Αρχιμήδης. Commons: Κτίριο Εκπαιδευτηρίων Αρχιμήδης 2449.jpg */
function archimidis(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 2), m = F.L / 2, col = 0xe6cf7a, trim = 0xeee0b0;
  house(S, R, { ys: [0, 5.2, 10], on: { 2: 5, 3: 5 }, col, trim, shut: 0x5c6455, top: 'tiles', eave: 0.5, rise: 1.6, base: 1.6, quoins: false, balconies: [[2, 1, 1, 3]] });
  F.box(m - 6.6, m + 6.6, -3, 0.25, 9.5, 11.4, col), F.box(m - 6.9, m + 6.9, -3.2, 0.55, 10.2, 10.5, trim);
  for (const u of [m - 6, m - 2, m + 2, m + 6]) F.box(u - 0.5, u + 0.5, -0.6, 0.35, 11.4, 12, trim);
  F.box(m - 1.5, m + 1.5, 0, 0.35, 0, 4.7, trim), F.box(m - 0.85, m + 0.85, 0.3, 0.4, 0.4, 3.6, DARK), F.box(m - 1.8, m + 1.8, 0, 0.6, 4.4, 4.8, trim);
}

/** Σωτήρος 18 και Πλάτωνος 1. Commons: Σωτήρος 18 και Πλάτωνος 1, Πειραιάς 0261.jpg */
const sotiros = (S, [b]) => house(S, b.rings[0], { ys: [0, 5.4, 11], on: { 3: 5, 2: 7 }, col: 0xe8d9a8, trim: 0xf2ead0, w: 1.3, round: [0], peak: [1], stone: 1, stony: 0xe9dfbd, shut: DARK, balconies: [[3, 1, 1, 3], [2, 1, 3, 3]], top: 'plain', eave: 0.8 });
/** Μπουμπουλίνας 39 και Κουντουριώτου: a round tower between two wings. Commons: 5ος Βρεφονηπιακός Σταθμός Πειραιά 2456.jpg */
function nursery(S, [b]) {
  const R = b.rings[0], col = 0xe9cfa0, trim = 0xf3ead2, A = foremost(S, R, R[2], R[9]), c = A.at(A.L / 2, -2.6), ys = [0, 5, 10.4];
  house(S, R, { ys, on: { 0: 2, 1: 1, 10: 3 }, col, trim, w: 1.2, shut: 0xb9ab8c, stone: 1, stony: 0xe6d6b0, eave: 0.6 });
  S.prism(circle(...c, 2.7, 20), 0, 14.4, col);
  for (const y of [4.9, 10, 14.1]) S.prism(circle(...c, 2.95, 20), y, y + 0.35, trim);
  S.prism(circle(...c, 3.1, 20), 14.4, 15.5, TILE, { shape: 6, rh: 1 });
  const F = A, u = A.L / 2, v = 0.08;
  light(F, u, 1.5, 0.3, 3.6, { v, frame: trim, flat: true, glass: DARK, door: true });
  for (const [a, e] of [[5.8, 8.6], [11.2, 13]]) light(F, u, 1.2, a, e, { v, frame: trim, flat: true });
}
/** Ακτή Μιαούλη 13 και Μπουμπουλίνας 1. The scaffold of the photograph is left out. Commons: Ακτή Μιαούλη 13 και Μπουμπουλίνας 1, Πειραιάς 2373.jpg */
function miaouli13(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 4), m = F.L / 2, col = 0xd3c8b2, trim = 0xe2d9c5;
  house(S, R, { ys: [0, 4.6, 9, 13.2], on: { 4: 12, 5: 6 }, col, trim, w: 1.1, shut: 0x9a927f, stone: 1, stony: 0xc3b59b, eave: 0.8, top: 'flat', balconies: [[4, 2, 5, 6], [5, 2, 2, 3]] });
  F.box(m - 3.4, m + 3.4, 0, 0.2, 9, 13, trim), F.columns([m - 3, m - 1, m + 1, m + 3], 0.35, 0.22, 9.1, 12.9, trim, 8), gable(F, m - 3.7, m + 3.7, -1, 0.8, 13.2, 1.5, trim);
}
/** Βασιλίσσης Σοφίας 116 και Τσαμαδού 75. Commons: Βασ. Σοφίας 116 και Τσαμαδού 75, Πειραιάς 2326.jpg */
function vasSofias(S, [b]) {
  const R = b.rings[0], col = 0xcfc1a6, trim = 0xdfd4bd;
  house(S, R, { ys: [0, 5.2, 10.6], on: { 0: 5, 9: 6 }, col, trim, shut: 0x8f8877, peak: [1], stone: 1, stony: 0xb5a890, shop: true, eave: 0.7 });
  for (const k of [0, 9]) { const F = wall(S, R, k); F.box(-0.3, F.L + 0.3, 0, 2.2, 4.75, 4.95, 0x8b7f70), F.slabs(0, F.L, [4.5], 0.25, 2.1, 2.2, 0x6d6258); }
}
/** The old German School. Commons: Πρώην Γερμανική Σχολή, Πειραιάς 2453.jpg */
const german = (S, [b]) => house(S, b.rings[0], { ys: [0, 4, 7.8, 11.8], on: { 0: 3, 1: 4, 3: 4 }, col: 0xe8cdb2, trim: 0xf0e2cf, shut: 0x8c9184, shelf: [1, 2], top: 'tiles', eave: 0.5, rise: 2, balconies: [[0, 2, 1, 1]] });
/** Ίδρυμα Αικατερίνης Λασκαρίδη. Commons: Στέγη Ιδρύματος Αικατερίνης Λασκαρίδη 2444.jpg */
function laskaridi(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 3), m = F.L / 2, col = 0xc9d8e6;
  house(S, R, { ys: [0, 4.8, 9.4], on: { 1: 1, 2: 2, 3: 4, 4: 1, 6: 2, 8: 1 }, col, w: 1.2, shut: 0x7d8d9b, peak: [1], eave: 0.6 });
  F.box(m - 2.2, m + 2.2, -0.4, 0.2, 9.4, 11, WHITE), S.prism(F.quad(m - 1.4, m + 1.4, -0.4, 0.2), 11, 12.1, WHITE, { shape: 4, rh: 1, dir: F.along() });
  for (const u of [m - 1.9, m + 1.9]) F.box(u - 0.2, u + 0.2, -0.3, 0.1, 11, 12.3, WHITE);
}
/** Β΄ Μεραρχίας 27 και Υψηλάντου 180. Commons: Β΄ Μεραρχίας 27 και Υψηλάντου 180, Πειραιάς 2446.jpg */
function merarchias(S, [b]) {
  const R = b.rings[0], trim = 0xf3ecd6;
  house(S, R, { ys: [0, 4.2, 8, 12.2], on: { 1: 1, 3: 2, 5: 1, 6: 1, 8: 2, 10: 1, 14: 1 }, col: 0xe9dcb4, trim, shut: 0x8a5a48, peak: [2], shelf: [1], stone: 1, stony: 0xe0d3b2, eave: 0.7, balconies: [[3, 2, 0, 1], [8, 2, 0, 1]] });
  for (const k of [1, 3, 5, 6, 8, 10]) { const F = wall(S, R, k); for (const u of [0.35, F.L - 0.35]) F.box(u - 0.25, u + 0.25, 0, 0.2, 11, 11.5, 0xb0463a); }
}
/** Καραΐσκου 153 και Αλκιβιάδου 156. Commons: Καραΐσκου 153 και Αλκιβιάδου 156, Πειραιάς 1123.jpg */
function karaiskou153(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 9);
  house(S, R, { ys: [0, 4.6, 9.6, 13.2], on: { 9: 4, 1: 1, 3: 1, 5: 1 }, col: 0xe3c47c, trim: 0xead9a8, shut: 0xc79a5c, shelf: [1], stone: 1, stony: 0xd8c49a, top: 'flat', eave: 0.6, balconies: [[9, 1, 1, 2]] });
  F.box(0, F.L, 0, 2, 4.3, 4.5, 0x7b6d5e);
}
/** Μπουμπουλίνας 42 και Κουντουριώτου 174. Commons: Μπουμπουλίνας 42 και Κουντουριώτου 174, Πειραιάς 2454.jpg */
const bouboulinas42 = (S, [b]) => house(S, b.rings[0], { ys: [0, 4, 8, 12], on: { 5: 5, 6: 4 }, col: 0xe3bd80, trim: 0xefe4cc, shut: 0x9fb0b4, stone: 1, stony: 0xd8b988, shelf: [2], eave: 0.8, top: 'plain', balconies: [[5, 2, 2, 2], [6, 2, 0, 0], [6, 2, 3, 3]] });
/** Μέγαρο Ποτόγλου, empty for years. Commons: Μέγαρο Ποτόγλου 2377.jpg */
function potoglou(S, [b]) {
  const R = b.rings[0], col = 0xcfc0a5;
  house(S, R, { ys: [0, 5.6, 9.4, 13.2, 17], on: { 1: 9, 2: 9, 3: 9, 0: 0 }, col, trim: 0xdccfb6, shut: 0x7a6249, stone: 1, stony: 0xa8947a, top: 'tiles', eave: 1.3, rise: 2.2, balconies: [1, 2, 3].flatMap((k) => [2, 3].flatMap((f) => [[k, f, 1, 1], [k, f, 4, 4], [k, f, 7, 7]])) });
  for (const k of [1, 2, 3]) { const F = wall(S, R, k); F.box(0, F.L, 0, 1.8, 5.2, 5.4, 0x6b5440), F.fins(0.4, F.L - 0.4, 12, 0.12, 0, 1.7, 5, 5.2, 0x57422f); }
}
/** The old court. Commons: Παλιό Δικαστικό Μέγαρο Πειραιά 2407.jpg */
const court = (S, [b]) => house(S, b.rings[0], { ys: [0, 4.7, 9.2], on: { 0: 4, 1: 4 }, col: 0xf1e3c2, trim: 0xc3d3de, shut: 0x6f7f86, top: 'flat', eave: 0.25, quoins: false, balconies: [[0, 1, 2, 2], [1, 1, 1, 1]] });
/** Εκπαιδευτήρια Μπαχλιτζανάκη: a round bay on columns towards the sea. Commons: Εκπαιδευτήρια Μπαχλιτζανάκη 2477.jpg and 2483.jpg */
function bachlitzanaki(S, [b]) {
  const R = b.rings[0], F = span(S, R, 2, 14), m = F.L / 2, col = 0xe6dbc0, trim = 0xf1ead8, bay = R.slice(3, 15);
  house(S, R, { ys: [0, 5.6, 10.2], on: { 1: 4, 2: 1, 14: 1, 15: 4 }, col, trim, shut: 0x8b8672, base: 1.6, shelf: [1], top: 'plain', eave: 0.5, balconies: [[1, 1, 1, 1], [15, 1, 1, 1]] });
  S.prism(grow(bay, 0.12), 1.8, 4.6, DARK, { pat: [GLASS, 1, 2.8], from: 1.8, lit: 0.4 });
  for (const p of bay) S.prism(circle(...p, 0.24, 8), 1.6, 5, trim);
  S.prism(grow(bay, 0.35), 4.9, 5.5, trim), gable(F, m - 3.2, m + 3.2, -4, 0.3, 11.2, 1.3, trim);
}
/** Μακαρέζιο: two open galleries one over the other. Commons: Μακαρέζιο Κληροδότημα 2476.jpg */
function makarezio(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 3), L = F.L, col = 0xe4c9a0, trim = 0xf3ecdc, deep = 2.4, ys = [0, 4, 9.2, 14.4];
  const back = [F.at(0, 0), F.at(L, 0)], q = R.map((p) => { const k = back.findIndex((e) => Math.hypot(e[0] - p[0], e[1] - p[1]) < 0.01); return k < 0 ? p : F.at(k * L, -deep); });
  S.flood = 0.55, S.prism(R, 0, ys[1], 0xe5dbc6, { pat: [SLABS, 1.6, 0.6] }), S.prism(q, ys[1], ys[3], col), S.prism(grow(R, 0.1), 13.6, 14.4, trim);
  const B = S.face(F.at(0, -deep), F.at(L, -deep), F.at(L / 2, -9)), pillars = [0.5, L * 0.27, L * 0.73, L - 0.5];
  for (const u of [0.14, 0.38, 0.62, 0.86]) light(F, L * u, 1.3, 1.4, 3.3, { frame: trim, flat: true });
  for (const f of [1, 2]) {
    F.box(0, L, -deep, 0.25, ys[f] - 0.25, ys[f] + 0.15, trim);
    for (const u of pillars) F.box(u - 0.42, u + 0.42, -0.8, 0.05, ys[f], ys[f + 1], trim), F.box(u - 0.55, u + 0.55, -0.9, 0.18, ys[f + 1] - 0.9, ys[f + 1] - 0.6, trim);
    for (const u of [0.13, 0.38, 0.62, 0.87]) light(B, L * u, 1.3, ys[f] + 0.2, ys[f] + 3.4, { frame: trim, flat: true, glass: 0x6f8794 });
    if (f === 1) F.box(0.9, L - 0.9, -0.5, -0.2, ys[f] + 0.15, ys[f] + 1.15, trim, { pat: [ARCHES, 0.42, 1], lit: 0 });
    else balcony(F, pillars[1] - 0.3, pillars[2] + 0.3, ys[f] + 0.12, { out: 1, col: trim });
  }
  crown(S, R, 14.9, { col: trim, out: 0.9 });
  // Nine stripes, with the cross in a square five stripes high at the pole.
  const pole = L / 2, x = pole + 0.04, top = 14.3, stripe = 0.16, end = x + 13.5 * stripe, o = { flood: 0.7 };
  F.box(pole - 0.04, x, 0.86, 0.94, 10.4, 14.4, 0xd8d8d4);
  F.box(x, end, 0.87, 0.93, top - 9 * stripe, top, 0x0d5eaf, o);
  const white = (a, b, row, n = 1) => F.box(x + a * stripe, x + b * stripe, 0.85, 0.95, top - (row + n) * stripe, top - row * stripe, WHITE, o);
  for (const row of [1, 3, 5, 7]) white(row < 5 ? 5 : 0, 13.5, row);
  white(0, 5, 2), white(2, 3, 0, 2), white(2, 3, 3, 2);
}
/** ΠΙΚΠΑ. Commons: ΠΙΚΠΑ Πειραιά 2469.jpg */
const pikpa = (S, [b]) => house(S, b.rings[0], { ys: [0, 4.8, 9.4, 14.2], on: { 5: 5, 1: 4 }, col: 0xecd6c1, w: 1.25, shut: 0x7d8a93, shelf: [2], base: 1.2, top: 'plain', eave: 0.9, quoins: false, balconies: [[5, 1, 1, 3], [5, 2, 1, 3], ...[0, 4].flatMap((u) => [[5, 1, u, u], [5, 2, u, u]])] });
/** Καραΐσκου 161: two doors, a gable in the middle. Commons: Καραΐσκου 161, Πειραιάς 1124.jpg */
function karaiskou161(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 0), m = F.L / 2, trim = 0xe6dbc4;
  house(S, R, { ys: [0, 5.2, 10], on: { 0: 5, 6: 2 }, col: 0xd9c8a6, trim, shut: 0x9a9b8a, stone: 1, stony: 0xd0c4ab, top: 'plain', eave: 0.7, balconies: [[0, 1, 0, 0], [0, 1, 2, 2], [0, 1, 4, 4]] });
  gable(F, m - 3, m + 3, -1, 0.7, 10, 1.5, trim);
  for (const u of [1.36, F.L - 1.36]) F.box(u - 1, u + 1, 0, 0.2, 0, 4, trim), F.box(u - 0.65, u + 0.65, 0.1, 0.25, 0.3, 3.5, 0x9fae9f), gable(F, u - 1.2, u + 1.2, 0, 0.35, 4, 0.6, trim);
}
/** The old Post Office of about 1900, now the Municipal Gallery. Commons: Municipal Art Gallery of Piraeus.jpg, Παλιό Ταχυδρομείο Πειραιά 1085.jpg */
function gallery(S, [b]) {
  const [R, ...holes] = b.rings, col = 0xe9cfa9, trim = 0xf3e7cd, red = 0xb0463a, F = wall(S, R, 21), m = F.L / 2;
  house(S, R, { ys: [0, 6.2, 12.4], on: { 1: 2, 3: 2, 5: 2, 7: 2, 9: 2, 11: 2, 12: 2, 14: 1, 16: 2, 18: 1, 20: 2, 21: 11 }, col, trim, w: 1.4, round: [0], shut: DARK, peak: [1], stone: 1, stony: 0xe8dcc0, holes, eave: 0.8 });
  for (const k of [3, 7, 11, 12, 16, 20]) { const E = wall(S, R, k); gable(E, 0.3, E.L - 0.3, -1.5, 0.7, 13.4, 1.4, trim); for (const u of [0.4, E.L - 0.4]) E.box(u - 0.25, u + 0.25, 0, 0.18, 10.9, 11.6, red); }
  gable(F, m - 4, m + 4, -1.5, 0.7, 13.4, 1.6, trim), F.box(m - 1.3, m + 1.3, 0, 0.3, 0, 5.2, trim), light(F, m, 1.8, 0.4, 4.6, { v: 0.3, frame: trim, glass: WOOD, door: true }), balcony(F, m - 2, m + 2, 6.4, { col: trim });
  for (const u of [m - 3.8, m + 3.8]) F.box(u - 0.25, u + 0.25, 0, 0.18, 10.9, 11.6, red);
}
/** Οικία Πατσιάδου: the round corner of Πλατεία Αλεξάνδρας. Commons: Οικία Πατσιάδου 2465.jpg, Ακτή Κουντουριώτου - panoramio.jpg */
function patsiadou(S, [b]) {
  const R = b.rings[0], c = mid(R.slice(3, 8)), F = wall(S, R, 5), trim = 0xf6f0dd, red = 0x9a3b2c;
  house(S, R, { ys: [0, 4.8, 9.2], on: { 2: 4, 3: 2, 4: 2, 5: 2, 6: 2, 7: 3 }, col: 0xefdc92, trim, w: 1.15, round: [0, 1], shut: red, top: 'plain', eave: 0.5, quoins: false, base: 0.6, balconies: [[2, 1, 1, 2], [4, 1, 0, 1], [7, 1, 1, 1]] });
  const p = F.at(F.L / 2, -1.6); S.prism(circle(...p, 0.9, 10), 9.6, 14.2, WHITE, { shape: 6, rh: 4 }), S.prism(circle(...c, 0.04, 4), 9.6, 9.7, WHITE);
}
/** Μέγαρο Μεταξά: statues on the roof, a gallery with caryatids. Commons: Μέγαρο Σπυρίδωνα Μεταξά, Πειραιάς 0250.jpg and 0252.jpg */
function metaxa(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 9), L = F.L, m = L / 2, col = 0xd9cda9, trim = 0xeee6d0, top = 14.6;
  house(S, R, { ys: [0, 4.4, 9], on: { 2: 4, 4: 3, 6: 3 }, col, trim, shut: 0x6d6555, base: 1.4, eave: 0.6 });
  const q = [R[9], R[0], R[1], F.at(0, -Math.hypot(R[1][0] - R[0][0], R[1][1] - R[0][1]))];
  house(S, q, { ys: [0, 3.4, 8.2, top], on: { 0: 4, 1: 2, 3: 2 }, col, trim, w: 1.35, shut: 0x5d5346, stone: 1, stony: 0xc9bc9a, peak: [2], shelf: [1], eave: 0.9, balconies: [[0, 1, 1, 1], [0, 1, 2, 2]] });
  F.box(m - 3.6, m + 3.6, 0.02, 0.14, 8.5, 12.4, 0x3a332b), F.box(m - 3.9, m + 3.9, 0, 0.45, 12.4, 12.9, trim);
  for (const u of range(m - 3.3, m + 3.3, 4)) F.box(u - 0.22, u + 0.22, 0.1, 0.4, 8.5, 12.4, 0xb98d60);
  for (const u of range(0.5, L - 0.5, 4)) { const p = F.at(u, -0.2); S.prism(circle(...p, 0.32, 8), top + 1.2, top + 2.7, 0xc9a878), S.prism(circle(...p, 0.17, 8), top + 2.7, top + 3.05, 0xc9a878); }
}
/** The museum of 1935, beside the new one. Commons: Παλιό Αρχαιολογικό Μουσείο Πειραιά.jpg */
function oldMuseum(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 0), m = F.L / 2, col = 0xd6c39a, trim = 0xe3d6b6;
  house(S, R, { ys: [0, 6.4], on: { 0: 3, 1: 5, 3: 5 }, col, trim, w: 1.6, shut: 0xb09a78, base: 1.3, top: 'tiles', eave: 1, rise: 1.8, quoins: false });
  S.prism(block(F, m - 2.2, m + 2.2, 6, 0.6), 0, 8.4, col, { shape: 1, rh: 1.4, dir: F.along(), roof: TILE }), gable(F, m - 2.6, m + 2.6, -6, 0.9, 7.2, 1.6, TILE);
  light(F, m, 2.4, 0.4, 5.6, { v: 0.6, frame: trim, glass: 0x2a2622, rim: 0.35, door: true });
}
/** 21ο Δημοτικό Σχολείο. Commons: Q56396678.jpg */
function school21(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 2), m = F.L / 2, col = 0xeee9dc;
  house(S, R, { ys: [0, 4.4, 8.4], on: { 0: 4, 1: 3, 2: 12, 3: 3, 4: 4, 6: 2 }, col, w: 1.5, shut: 0x4e555b, base: 1.1, top: 'tiles', eave: 0.5, rise: 2 });
  F.box(m - 4, m + 4, -3, 0.25, 8, 10.2, WHITE), F.box(m - 1.2, m + 1.2, 0, 0.35, 0, 3.6, WHITE), F.box(m - 0.8, m + 0.8, 0.3, 0.42, 0.3, 3, DARK), F.sign('ΠΛΗΡΕΣ ΔΗΜΟΤΙΚΟΝ ΣΧΟΛΕΙΟΝ', m, 0.3, 9.4, 0.42, 0x4a4a48), F.sign('ΑΡΡΕΝΩΝ', m, 0.3, 8.9, 0.34, 0x4a4a48);
}
/** Όμιλος Ερετών, 1885, on the water of Πασαλιμάνι. Commons: Ómilos Eretón (siège).jpg */
function rowers(S, [b]) {
  const R = b.rings[0], col = 0xe3e3dc, trim = 0xcbd0d0;
  house(S, R, { ys: [0, 5], on: { 0: 5, 1: 3, 2: 5, 3: 3 }, col, trim, w: 1.4, shut: 0x4b4540, top: 'rail', eave: 0.2, quoins: false, bands: false });
  for (const k of [1, 2, 3]) { const F = wall(S, R, k); for (const u of [0.45, F.L - 0.45]) F.box(u - 0.5, u + 0.5, -0.5, 0.16, 0, 6.3, trim, { pat: [ROUGH, 0.7, 0.45] }); F.sign('ΟΜΙΛΟΣ ΕΡΕΤΩΝ', F.L / 2, 0.25, 5.5, 0.5, 0x55504a, { serif: true }); }
}
/** The old Custom House. Commons: Teloneio Peiraia.jpg */
const customs = (S, [b]) => house(S, b.rings[0], { ys: [0, 5, 9.8], on: { 0: 3, 1: 7 }, col: 0xecebe6, shut: 0x5f6f78, top: 'plain', eave: 0.4, quoins: false, bands: false, balconies: [[1, 1, 3, 3], [1, 1, 5, 5], [0, 1, 1, 1]] });
/** Ταμείο Εργατών Μετάλλου, on Πλατεία Κοραή. Commons: Building of Metal Workers Fund.jpg */
function metalworkers(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 0), m = F.L / 2, teal = 0x1f7f7c;
  house(S, R, { ys: [0, 4.6, 8.8, 13, 16.4], on: { 0: 7, 1: 4, 3: 4 }, col: 0xf0e4c2, w: 1.2, shut: teal, shelf: [2], top: 'plain', eave: 0.6, balconies: [[0, 1, 0, 1], [0, 2, 0, 1], [0, 2, 5, 6]] });
  F.box(m - 1.5, m + 1.5, 0, 0.35, 0, 4.2, WHITE), F.box(m - 0.95, m + 0.95, 0.3, 0.42, 0.3, 3.4, teal), gable(F, m - 1.8, m + 1.8, 0, 0.5, 4.2, 0.7);
}
/** Μέγαρο Βάττη: a round tower on the corner of Ακτή Μιαούλη. Commons: Peiraias budynek 3.jpg, Μέγαρο Βάττη 2371.jpg */
function vatti(S, [b]) {
  const R = b.rings[0], F = foremost(S, R, R[0], R[11]), ys = [0, 5.2, 9.2, 13, 16.6, 20.2, 23.6], trim = 0xf0ead9;
  house(S, R, { ys, on: { 11: 8, 23: 3, 25: 3 }, col: 0xe9c873, trim, shut: 0x8b8f8a, stone: 2, stony: 0xe9e4d6, eave: 0.8, top: 'plain', balconies: [[11, 2, 1, 2], [11, 3, 1, 2], [11, 4, 1, 2], [11, 2, 5, 6], [11, 4, 5, 6], [25, 2, 1, 1], [25, 3, 1, 1], [25, 4, 1, 1]] });
  for (let f = 0; f < 6; f++) light(F, F.L / 2, 1.5, ys[f] + 0.5, ys[f + 1] - 0.8, { v: 0.05, frame: trim, flat: f > 0, door: !f });
  S.prism(R.slice(0, 12), 23.6, 25.6, 0xe9c873), S.prism(grow(R.slice(0, 12), 0.3), 25.4, 25.9, trim);
}
/** Μέγαρο Καλλιμανόπουλου. Commons: Peiraias budynek 2.jpg */
function kallimanopoulos(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 0), trim = 0xf7f4ea;
  house(S, R, { ys: [0, 5.4, 9.4, 13.2, 16.8, 20.2], on: { 0: 6, 1: 10 }, col: 0xf0dfae, trim, w: 1.25, shut: 0x55606a, shop: true, stone: 1, stony: 0xe9e2cd, eave: 0.6, top: 'flat', balconies: [[0, 1, 0, 1], [0, 1, 2, 3], [0, 1, 4, 5], [0, 2, 0, 1], [0, 2, 2, 3], [0, 2, 4, 5], [1, 1, 0, 3], [1, 1, 6, 9]] });
  for (const u of [0.3, 0.5, 0.7]) F.box(F.L * u - 0.8, F.L * u + 0.8, -3, -0.6, 20.2, 21.6, trim), F.box(F.L * u - 0.5, F.L * u + 0.5, -0.65, -0.55, 20.5, 21.4, DARK), gable(F, F.L * u - 1, F.L * u + 1, -3, -0.4, 21.6, 0.7, TILE);
}
/** Ναυτικό Απομαχικό Ταμείο: a temple front to the port and columns three storeys high along Εθνικής Αντιστάσεως. Commons: Building (1).jpg, Attica 06-13 Piraeus 03 Megaron Navtikou.jpg */
function nat(S, [b]) {
  const R = b.rings[0], col = 0xe4dfd0, trim = 0xefebdf;
  house(S, R, { ys: [0, 4.6, 8.4, 11.8, 15.2, 18.6, 22], on: { 0: 7, 1: 1, 3: 13, 5: 1, 6: 1, 8: 5, 10: 1 }, col, trim, w: 1.2, stone: 1, stony: 0xd8d2c0, bands: false, quoins: false, eave: 0.7, top: 'flat' });
  S.prism(grow(R, 0.25), 8, 8.4, trim), S.prism(grow(R, 0.4), 18.2, 18.7, trim);
  const [E, F] = [wall(S, R, 3), wall(S, R, 8)];
  E.columns(range(E.L * 0.12, E.L * 0.88, 12), 0.2, 0.42, 8.4, 18.2, trim, 10), F.columns(range(0.8, F.L - 0.8, 6), 0.2, 0.46, 8.4, 18.2, trim, 10);
  gable(F, -0.5, F.L + 0.5, -6, 0.6, 22, 2.8, trim), F.sign('ΜΕΓΑΡΟΝ', F.L / 2, 0.75, 21.3, 0.55, 0x6b6250, { serif: true }), F.sign('ΝΑΥΤΙΚΟΥ ΑΠΟΜΑΧΙΚΟΥ ΤΑΜΕΙΟΥ', F.L / 2, 0.75, 20.4, 0.6, 0x6b6250, { serif: true });
}
/** The offices over the terminus of the Ηλεκτρικός, 1928: the corner towards the port is round, with a balcony of iron. The map has a slanting wall for it, so the curve is drawn here.
    Commons: Piraeus ISAP terminus from the port side.JPG, Piraeus metro station (outside view), Athens.jpg, Piraeus ISAP terminus entrance.JPG, Pireas, Greece - panoramio (10).jpg, Station de métro du Pirée, septembre 2025.jpg */
function terminus(S, [b]) {
  const c = [-8101.9, 3059.2], r = 8.6, on = (deg, q = r) => [c[0] + Math.cos((deg * Math.PI) / 180) * q, c[1] + Math.sin((deg * Math.PI) / 180) * q], sector = (q0, q1, d0, d1) => [...range(d0, d1, 13).map((d) => on(d, q1)), ...range(d1, d0, 13).map((d) => on(d, q0))];
  const R = [...b.rings[0].slice(0, 16), ...range(90, 180, 11).map((d) => on(d))], col = 0xece5c8, blue = 0xb3c3d3, pale = 0xe6eaec, ys = [0, 5.6, 9.2, 12.8, 16.4, 20.2], h = 20.2;
  S.flood = 0.5, S.prism(R, 0, h, col, { roof: ROOF }), S.prism(grow(R, 0.05), 2, 16.1, col, { pat: [SLABS, 2.4, 0.6], from: 2 }), S.prism(grow(R, 0.14), 0, 2, 0x7e92ab);
  S.prism(grow(R, 0.22), 5.35, 5.75, blue), S.prism(grow(R, 0.12), 9, 9.2, blue), S.prism(grow(R, 0.14), 16.05, 16.75, blue), S.prism(grow(R, 0.3), 16.75, 16.9, pale);
  S.prism(grow(R, 0.4), h - 0.95, h - 0.5, pale, { pat: [SLOTS, 0.55, 0.45], from: h - 0.95, lit: 0 }), S.prism(grow(R, 0.8), h - 0.5, h, pale, { roof: ROOF }), S.prism(grow(R, 0.05), h, h + 1, pale, { holes: [grow(R, -0.45)] });
  S.block([...range(90, 180, 11).map((d) => on(d)), b.rings[0][0]], false); // the curve stands out from the wall of the map
  /** The windows of all storeys over one another: dark, with a cross of iron; two narrow ones side by side under the roof. */
  const row = (F, u, w, { v = 0.05, first = 0, round } = {}) => {
    for (let f = first; f < 4; f++) {
      const y0 = f ? ys[f] + 0.75 : 2.1, y1 = ys[f + 1] - (f ? 0.75 : 1), arch = round && f === 1;
      if (!arch) F.box(u - w / 2 - 0.2, u + w / 2 + 0.2, v - 0.1, v + 0.16, y0 - 0.16, y0, pale);
      light(F, u, w, y0, y1, { v, frame: arch ? pale : 0xdcd4b4, flat: !arch, rim: 0.12, bars: [w / 2, (y1 - y0) / 2], lit: 0.3 });
    }
    for (const d of [-0.42, 0.42]) light(F, u + d, 0.6, 17.3, 19, { v, frame: null, flat: true, bars: [0.6, 0.85], lit: 0.3 });
  };
  for (const [k, many] of [[26, 5], [15, 5], [11, 4], [9, 3], [7, 2], [6, 4], [0, 4]]) { const F = wall(S, R, k); for (let i = 0; i < many; i++) row(F, (F.L * (i + 0.5)) / many, 1.4, { first: k ? 0 : 2 }); }
  for (const deg of [105, 135, 165]) {
    const t = on(deg + 90, 1), p = on(deg), F = S.face([p[0] - (t[0] - c[0]), p[1] - (t[1] - c[1])], [p[0] + t[0] - c[0], p[1] + t[1] - c[1]], c);
    row(F, F.L / 2, 1.5, { v: 0.06, round: true });
  }
  S.prism(sector(r - 0.2, r + 1.1, 88, 182), 5.7, 5.95, pale), S.prism(sector(r + 0.98, r + 1.04, 88, 182), 5.95, 6.95, 0xb4babd, { pat: [SLOTS, 0.17, 1], from: 5.95, lit: 0 });
  // the parapet has a block at each end of the curve and of the longer walls
  for (const [F, u] of [[wall(S, R, 15), 0.6], [wall(S, R, 15), wall(S, R, 15).L - 0.7], [wall(S, R, 26), 0.7], [wall(S, R, 26), wall(S, R, 26).L - 0.6], [wall(S, R, 0), wall(S, R, 0).L - 0.6], [wall(S, R, 11), 0.6], [wall(S, R, 6), 0.6]]) F.box(u - 0.6, u + 0.6, -0.6, 0.2, h, h + 1.5, pale);
  // the hall towards the port: three great arches
  const F = wall(S, R, 0), P = wall(S, R, 13);
  F.box(1.2, F.L - 1.2, 0, 0.2, 0, 7.4, 0xe9dcae), F.box(0.9, F.L - 0.9, 0, 0.4, 7.4, 7.9, WHITE);
  for (const u of [0.24, 0.5, 0.76]) light(F, F.L * u, 3, 0.2, 5.8, { v: 0.2, frame: WHITE, rim: 0.3, lit: 0.9, bars: [0.75, 1.2] });
  // the middle of the long front: pilasters, columns between them, and the doors under a roof of glass
  for (const u of [0.9, 4.1, P.L - 4.1, P.L - 0.9]) P.box(u - 0.55, u + 0.55, 0, 0.35, 6, 16, pale), P.box(u - 0.6, u + 0.6, -0.6, 0.3, h, h + 1.5, pale);
  P.columns(range(6.4, P.L - 6.4, 4), 0.15, 0.32, 9.2, 16, WHITE, 8);
  for (const i of range(5.4, P.L - 5.4, 3)) row(P, i, 1.3, { first: 1 });
  for (const u of [2.5, P.L - 2.5]) row(P, u, 1.2, { first: 1 });
  for (const u of range(P.L / 2 - 4.3, P.L / 2 + 4.3, 3)) light(P, u, 2.5, 0.3, 4.4, { v: 0.12, frame: pale, rim: 0.25, lit: 0.9, bars: [0.62, 1.2] });
  P.box(1, P.L - 1, 0, 1.25, 5, 5.12, 0x8fa9b5), P.box(1, P.L - 1, 1.17, 1.25, 4.8, 5.2, IRON);
}
/** The hall of the trains behind it: ribs of iron under a roof that is glass in the middle, open to the east under a great window, and two lower sheds along its side. How high it is was estimated on the trains.
    Commons: Athens Metro Piraeus station, Line 1.jpg, Piraeus, Metro station - panoramio.jpg, Pireas, Greece - panoramio (17).jpg, Piraeus metro station - 20251010 - 10.jpg; for the sheds 20080517-Piraeus-B032.jpg */
function trainHall(S, [b, ...sheds]) {
  const R = b.rings[0], N = S.face(R[1], R[2], mid(R)), E = S.face(R[2], R[3], mid(R)), L = N.L, W = E.L, col = 0xe6d9ae, GREY = 0x8b979c, STEEL = 0x34404a, RED = 0xb5432c;
  // half of the roof from the eaves to the ridge, [in from the wall, up], the same on the other side
  const half = [[0, 7.2], [0.9, 8.9], [2.6, 10.1], [4.6, 10.9], [W / 2, 12.6]], line = [...half, ...half.slice(0, -1).reverse().map(([v, y]) => [W - v, y])];
  const at = (u, v, y) => { const p = N.at(u, -v); return [p[0], y, p[1]]; }, arch = (u0, u1, thick, up, paint) => line.slice(1).forEach(([v1, y1], k) => { const [v0, y0] = line[k]; S.skin([u0, u1].map((u) => [at(u, v0, y0 + up), at(u, v1, y1 + up), at(u, v1, y1 + up - thick), at(u, v0, y0 + up - thick)]), ...paint(k)); });
  S.flood = 0.4;
  arch(0, L, 0.14, 0, (k) => (k === 3 || k === 4 ? [0x8fa6b0, { pat: [GLASS, 1.2], windows: [0, 2], lit: 0.5 }] : [GREY]));
  for (let u = 0; u < L; u += L / 14) arch(u, u + 0.3, 0.3, 0.12, () => [0x6d797f]);
  for (const u of [L - 0.5, L - 9.4, L - 18.2]) arch(u, u + 0.45, 0.75, -0.14, () => [STEEL]);
  // the long walls: arches between pilasters on a base of blue grey
  const long = (F, from) => {
    const n = Math.round((F.L - from) / 6.1), p = (F.L - from) / n;
    F.box(0, F.L, -0.4, 0, 0, 7.3, col), F.box(0, F.L, -0.4, 0.08, 0, 1.5, 0x8d9cae), F.box(0, F.L, -0.4, 0.25, 7, 7.35, 0xd8c78c);
    for (let i = 0; i < n; i++) F.box(from + p * i - 0.35, from + p * i + 0.35, 0, 0.18, 0, 7, col), light(F, from + p * (i + 0.5), 3.8, 1.7, 6, { v: 0.02, frame: 0xf0e2ae, rim: 0.22, lit: 0.6, bars: [0.63, 1.4] });
  };
  const O = S.face(R[0], R[3], mid(R)); long(O, 58), N.box(0, L, -0.4, 0, 0, 7.3, col);
  // the west end is a gable against the offices; the east end is a window over the trains, between two piers
  S.skin([0, 0.3].map((u) => [...line.map(([v, y]) => at(u, v, y - 0.05)), at(u, W, 0.5), at(u, 0, 0.5)]), col);
  S.skin([L - 0.75, L - 0.65].map((u) => [at(u, 0.4, 5.9), ...line.map(([v, y]) => at(u, v, y - 0.1)), at(u, W - 0.4, 5.9)]), 0x9fb3b9);
  const top = (v) => { const k = line.findIndex(([x], i) => i && v <= x), [a, ya] = line[k - 1], [z, yz] = line[k]; return ya + ((yz - ya) * (v - a)) / (z - a) - 0.2; };
  for (const v of range(1, W - 1, 15)) E.box(v - 0.05, v + 0.05, -0.64, -0.52, 5.9, top(v), STEEL);
  for (const [y, v] of [[7.4, 0.4], [8.9, 1.4], [10.4, 3.8]]) E.box(v, W - v, -0.64, -0.52, y, y + 0.09, STEEL);
  E.box(0, W, -0.9, -0.4, 5.55, 5.95, STEEL);
  for (const v of [0.6, W - 0.6]) E.box(v - 0.6, v + 0.6, -1.2, 0, 0, 7.3, col), E.box(v - 0.66, v + 0.66, -1.26, 0.06, 0, 1.5, 0x8d9cae);
  // platforms, and a train on each track
  const lie = (u0, u1, v0, v1) => [N.at(u0, -v0), N.at(u1, -v0), N.at(u1, -v1), N.at(u0, -v1)];
  S.prism(lie(0.4, L - 1.5, 0.4, W - 0.4), 0, 0.12, 0x55524d), S.prism(lie(0.4, L - 1.5, W / 2 - 4.6, W / 2 + 4.6), 0, 1.1, 0xb9c4cb);
  for (const [v0, v1] of [[0.4, 1.7], [W - 1.7, W - 0.4]]) S.prism(lie(0.4, L - 1.5, v0, v1), 0, 1.1, 0xb9c4cb);
  for (const [v, end] of [[3.25, L - 7], [W - 3.25, L - 24]]) for (let k = 0; k < 5; k++) {
    const u1 = end - k * 17.2, u0 = u1 - 16.8;
    if (u0 < 1) break;
    S.prism(lie(u0, u1, v - 1.35, v + 1.35), 0.5, 3.9, RED), S.prism(lie(u0 + 0.1, u1 - 0.1, v - 1.4, v + 1.4), 2, 3.05, 0x23282d, { pat: [GLASS, 1.6, 1.05], from: 2, lit: 0.8 }), S.prism(lie(u0 + 0.2, u1 - 0.2, v - 1.1, v + 1.1), 3.9, 4.15, 0xb9bdbd);
    if (!k) S.prism(lie(u1, u1 + 0.06, v - 1.1, v + 1.1), 1.9, 3.3, 0x1c2227), S.prism(lie(u1, u1 + 0.08, v - 1, v + 1), 0.9, 1.25, 0xd9d6cd);
  }
  // the sheds: white walls and a low gable, with gates for the trains to the east
  for (const s of sheds) {
    const r = s.rings[0], q = rect(r), G = S.face(q[1], q[2], mid(q)).at(0, 0)[0] > mid(q)[0] ? S.face(q[1], q[2], mid(q)) : S.face(q[3], q[0], mid(q)), dir = G.along();
    S.prism(r, 0, 4.9, 0xdedacd, { pat: [PUNCHED, 5.2, 4.9], lit: 0.2 }), S.prism(r, 4.85, 6.7, 0xdedacd, { shape: 1, rh: 1.8, dir, roof: 0xa9a79f });
    for (const u of [0.28, 0.72]) G.box(G.L * u - 1.8, G.L * u + 1.8, -0.2, 0.06, 0, 4.3, 0x24282b);
  }
}
/** Jumbo at Αγίου Διονυσίου and Ασκληπιού: an old factory of four storeys, ochre plaster, a wall of glass over the way in, the signs in the colours of the shop.
    Drawn by eye. Commons: A@a pireas greece - panoramio (1).jpg (the letters on the roof); Mapillary 462686498357074 and the pictures after it (October 2018). The sides to Ασκληπιού and Κάστορος are a guess: the same windows. */
function jumbo(S, [b]) {
  const R = b.rings[0], h = 16.8, col = 0xd3c8a2, FRAME = 0x4b4a45, PANE = 0x46545e, HUES = [0x2f7fd0, 0x3f9e3a, 0xd9368b, 0xe2452b, 0x7a3fa0], F = S.face(R[1], R[3], mid(R)), m = F.L / 2;
  S.flood = 0.4, S.prism(R, 0, h, col, { roof: ROOF }), S.prism(grow(R, 0.08), 0, 1.5, 0x9b9d9a), S.prism(grow(R, 0.05), h, h + 0.8, col, { holes: [grow(R, -0.35)] }), S.prism(grow(R, 0.14), h + 0.7, h + 0.85, 0xb3a989, { holes: [grow(R, -0.4)] }), S.prism(grow(R, 0.32), 9, 9.3, 0xa79870);
  const front = (E, us) => us.forEach((u) => {
    for (const [w, y0, y1, d] of [[2.9, 1.9, 4.7, 4], [2.9, 5.7, 8.5, 4], [1.5, 10.1, 12.3, 2], [1.5, 13.7, 15.6, 2]]) E.box(u - w / 2 - 0.1, u + w / 2 + 0.1, -0.1, 0.05, y0 - 0.1, y1 + 0.1, FRAME), E.box(u - w / 2, u + w / 2, -0.1, 0.09, y0, y1, PANE, { pat: [GLASS, w / d, (y1 - y0) / 3], from: y0, lit: 0.6 }), E.box(u - w / 2 - 0.2, u + w / 2 + 0.2, -0.1, 0.2, y0 - 0.22, y0 - 0.1, 0xb3a989);
  });
  const sides = range(3.1, m - 8.1, 6), all = [...sides, ...sides.map((u) => F.L - u)], [E, K] = [wall(S, R, 0), wall(S, R, 4)];
  front(F, all), front(E, range(3.2, E.L - 3.2, 12)), front(K, range(3.2, K.L - 3.2, 13));
  // the way in: five steps up into a dark hall, and over it panes in an iron frame up past the roof
  F.box(m - 5.2, m + 5.2, -0.1, 0.1, 0, 5.4, 0x15181a), F.box(m - 3.4, m + 3.4, 0, 0.14, 0.8, 3.7, 0x20262a, { pat: [GLASS, 1.7, 2.9], from: 0.8, lit: 1 }), F.steps(m - 3.6, m + 3.6, 0.1, 5, 0x9a9890, 0.16, 0.22);
  for (const u of [m - 5.35, m + 5.35]) F.box(u - 0.15, u + 0.15, -0.1, 0.3, 0, 5.5, col);
  F.box(m - 5.2, m + 5.2, -0.6, 0.5, 5.4, 18.6, FRAME), F.box(m - 4.95, m + 4.95, 0, 0.56, 5.75, 18.3, 0x5b7282, { pat: [GLASS, 1.24, 1.26], from: 5.75, lit: 0.7 });
  for (const u of [m - 5.9, m + 5.9]) F.box(u - 0.08, u + 0.08, 0, 0.18, 0, h, 0x4a352f);
  // boards that stand out from the wall, with the name from top to bottom on both sides
  for (const u of [2.2, m - 7, m + 7, F.L - 2.2]) {
    F.box(u - 0.14, u + 0.14, 0.15, 1.25, 5.2, 10.6, 0xf3f1ec, { flood: 0.7 });
    for (const s of [-1, 1]) { const B = S.face(F.at(u + s * 0.14, 0.15), F.at(u + s * 0.14, 1.25), F.at(u, 0.7)); [...'JUMBO'].forEach((c, k) => B.sign(c, 0.55, 0, 9.95 - k * 1.02, 0.85, HUES[k], { glow: 0.5 })); }
  }
  // the letters on the roof, at the corner towards the port
  [...'JUMBO'].forEach((c, k) => { const u = F.L - 2.4 - k * 2.7; F.sign(c, u, -0.3, h + 2.2, 2.6, HUES[k], { glow: 0.8 }), F.box(u - 0.06, u + 0.06, -0.55, -0.45, h, h + 3.2, FRAME); });
  F.box(F.L - 14.6, F.L - 1, -0.55, -0.45, h + 1.1, h + 1.2, FRAME);
  // lamps in the old manner between the windows
  for (const u of all.slice(1).filter((u, k) => k !== sides.length - 1).map((u) => u + (u < m ? -1 : 1) * 2.05)) F.box(u - 0.04, u + 0.04, 0, 0.75, 5.05, 5.13, IRON), S.prism(circle(...F.at(u, 0.75), 0.2, 6), 5.13, 5.6, 0xe9e2c8, { flood: 0.9 }), S.prism(circle(...F.at(u, 0.75), 0.27, 6), 5.6, 5.9, IRON, { shape: 6, rh: 0.25 }), F.box(u - 0.03, u + 0.03, 0, 0.06, 4.5, 5.1, IRON);
  for (const [x, z, a, d] of [[-8030, 2850, 6, 4], [-8055, 2846, 4, 5]]) S.prism([[x - a, z - d], [x + a, z - d], [x + a, z + d], [x - a, z + d]], h, h + 2.6, 0xc9bd9c, { roof: ROOF });
}
/** The old station of the railway to the Peloponnese, now of the Προαστιακός: a cream hall with five arched windows under a clock, between two low wings.
    Commons: 20090713-Piraeus Railway Station.jpg. The wing to the north and the side of the platforms are in no photograph: they repeat what is. */
function railway(S, [b]) {
  const col = 0xf4f0e3, pale = 0xfaf7ee, base = 0x8d949b, c = mid(b.rings[0]), h = 9.4, box4 = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], hall = box4(-8111.4, -8098, 2921.1, 2936), W = S.face([-8111.4, 2921.1], [-8111.4, 2936], c), m = W.L / 2;
  S.flood = 0.55;
  /** A window of small white panes, or a door of them. */
  const grid = (F, u, w, y0, y1, n = 0.32) => (F.box(u - w / 2 - 0.12, u + w / 2 + 0.12, -0.1, 0.05, y0 - 0.12, y1 + 0.12, pale), F.box(u - w / 2, u + w / 2, -0.1, 0.09, y0, y1, 0x59656c, { pat: [GLASS, n, n], from: y0, lit: 0.5 }));
  // the wings: a higher block at the end of each
  for (const [z0, z1, e0, e1] of [[2911.3, 2921.1, 2911.3, 2915.6], [2936, 2948.2, 2941.8, 2948.2]]) {
    const low = box4(-8110.4, -8099.5, z0, z1), end = box4(-8110.5, -8099.4, e0, e1);
    S.prism(low, 0, 5.4, col, { roof: ROOF }), S.prism(end, 0, 6.5, col, { roof: ROOF }), S.prism(grow(low, 0.05), 0, 0.55, base), S.prism(grow(end, 0.05), 0, 0.55, base), S.prism(grow(end, 0.12), 6.35, 6.55, pale, { roof: ROOF });
    const F = S.face([-8110.5, z0], [-8110.5, z1], c), B = S.face([-8099.4, z0], [-8099.4, z1], c), mid0 = (e0 + e1) / 2 - z0, o = e0 === z0 ? e1 - z0 : 0, l = e0 === z0 ? z1 - z0 : e0 - z0;
    F.box(o, l, 0, 0.55, 4.5, 4.7, pale), grid(F, mid0, 1.35, 1.7, 5), F.box((o + l) / 2 - 0.6, (o + l) / 2 + 0.6, -0.1, 0.05, 0.3, 2.6, 0x4e4a45), grid(B, mid0, 1.35, 1.7, 4.4), grid(B, (o + l) / 2, 1.4, 0.3, 3);
  }
  for (const [p, q] of [[[-8110.5, 2948.2], [-8099.4, 2948.2]], [[-8110.5, 2911.3], [-8099.4, 2911.3]]]) { const F = S.face(p, q, c); for (const u of [3, F.L - 3]) F.box(u - 0.95, u + 0.95, -0.1, 0.1, 1.5, 4.3, pale), light(F, u, 1.4, 1.8, 4, { v: 0.06, frame: null, flat: true, bars: [0.7, 1.1] }); }
  // the hall, its tiled roof low behind the cornice
  S.prism(hall, 0, h, col, { roof: ROOF }), S.prism(grow(hall, 0.05), 0, 0.55, base), S.prism(grow(hall, 0.35), h - 0.2, h + 0.15, pale, { roof: ROOF }), S.prism(grow(hall, -0.9), h, h + 1.3, TILE, { shape: 2, rh: 1.25 });
  for (const k of [-2, -1, 0, 1, 2]) { const u = m + k * 1.75; light(W, u, 0.95, 4.9, 7.1, { v: 0.02, frame: pale, rim: 0.16, glass: 0x7f8b90, bars: [0.95, 0.55], lit: 0.5 }), W.box(u - 0.5, u + 0.5, 0, 0.05, 3.3, 4.75, pale); }
  for (const k of [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]) W.box(m + k * 1.75 - 0.09, m + k * 1.75 + 0.09, 0, 0.12, 3.2, 7.2, pale);
  for (const y of [8, 8.18, 8.36]) W.box(0.8, m - 1.5, 0, 0.04, y, y + 0.05, 0xb3aa92), W.box(m + 1.5, W.L - 0.8, 0, 0.04, y, y + 0.05, 0xb3aa92);
  const disc = (q, v0, v1, paint) => S.skin([v0, v1].map((v) => Array.from({ length: 16 }, (_, k) => { const [x, z] = W.at(m + Math.cos((k / 8) * Math.PI) * q, v); return [x, 8.42 + Math.sin((k / 8) * Math.PI) * q, z]; })), paint);
  disc(0.62, 0, 0.1, 0x4a4a46), disc(0.52, 0.02, 0.14, 0xfaf7ee), W.box(m - 0.03, m + 0.03, 0.14, 0.17, 8.4, 8.8, 0x26272a), W.box(m, m + 0.28, 0.14, 0.17, 8.39, 8.45, 0x26272a);
  W.sign('ΣΙΔΗΡΟΔΡΟΜΙΚΟΣ ΣΤΑΘΜΟΣ ΠΕΙΡΑΙΩΣ', m, 0.03, 7.62, 0.34, 0x55534c);
  // three doors under a thin roof, a window on both sides
  W.box(m - 3.9, m + 3.9, 0, 1.7, 2.95, 3.12, pale), W.box(m - 4.1, m + 4.1, 0, 1.1, 0, 0.16, 0xcfcabb);
  for (const u of [m - 1.9, m, m + 1.9]) grid(W, u, 1.05, 0.25, 2.65, 0.26);
  for (const u of [1.7, W.L - 1.7]) grid(W, u, 1.3, 0.95, 2.3), W.box(u - 0.95, u + 0.95, 0, 0.3, 2.85, 3, pale);
  for (const x of [[-8111.4, -8098, 2936], [-8111.4, -8098, 2921.1]]) { const F = S.face([x[0], x[2]], [x[1], x[2]], c); for (const u of [3.4, 9]) light(F, u, 1.1, 6.6, 8.2, { v: 0.02, frame: pale, flat: true, bars: [0.55, 0.8] }); }
}
/** Its platforms: three of them under roofs of grey sheet on dark red iron, a hall of the same iron without a roof before them, a low grey building along the first, two trains.
    Commons: Piraeus Railway Station 01.jpg to 04.jpg, 20070606-Piraeus-Desiro GTW.jpg, OSE Baureihe 660.jpg. Where the platforms and the tracks are is from OpenStreetMap (ways 203723566, 1329712178 to 1329712181 and 610019103). */
function platforms(S, [b]) {
  const RED = 0x57191c, SHEET = 0xb4b8b6, UNDER = 0x8a8d8e, STEEL = 0x858b8e, FLOOR = 0xaeb1ae, top = 0.35, box4 = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const along = (z, x0, x1) => S.face([x0, z], [x1, z], [x0, z - 50]); // u goes east from x0, v south from z
  S.flood = 0.4;
  for (const [x0, x1, z0, z1] of [[-8086.8, -7971.2, 2911, 2916.4], [-8086.9, -7962, 2923, 2928.6], [-8087, -7962.2, 2935.3, 2941]]) {
    const z = (z0 + z1) / 2, F = along(z, x0, x1), half = 3.5, ridge = 5.5, eave = 4.75, slab = [0, F.L];
    S.prism(box4(x0, x1, z0, z1), 0, top, FLOOR), S.block(box4(x0, x1, z0, z1));
    for (const v of [z0 + 0.75, z1 - 1.05]) S.prism(box4(x0, x1, v, v + 0.3), top, top + 0.02, 0xc9a24a);
    // the roof in two slopes, and under it a rafter to each side of every other bay
    for (const s of [-1, 1]) {
      S.skin(slab.map((u) => [[x0 + u, ridge, z], [x0 + u, eave, z + s * half], [x0 + u, eave - 0.1, z + s * half], [x0 + u, ridge - 0.1, z]]), [SHEET, STEEL, UNDER, UNDER]);
      for (const [v, y] of [[0.4, ridge - 0.28], [half - 0.3, eave - 0.18]]) F.box(0, F.L, s * v - 0.07, s * v + 0.07, y - 0.14, y + 0.03, RED);
      for (let u = 1.5; u < F.L; u += 6) S.skin([x0 + u - 0.07, x0 + u + 0.07].map((x) => [[x, ridge - 0.12, z], [x, eave - 0.1, z + s * (half - 0.05)], [x, eave - 0.28, z + s * (half - 0.05)], [x, ridge - 0.5, z]]), RED);
    }
    for (let u = 4.5; u < F.L; u += 12) S.prism(circle(x0 + u, z, 0.2, 8), top, ridge - 0.4, RED), S.prism(circle(x0 + u, z, 0.42, 8), top, top + 0.3, 0x8f9290), S.prism(circle(x0 + u, z, 0.29, 8), top + 0.3, top + 0.55, RED), S.prism(circle(x0 + u, z, 0.23, 8), 3.3, 3.55, 0xc2c5c3);
    for (let u = 10.5; u < F.L - 6; u += 24) F.box(u - 0.9, u + 0.9, 0.5, 0.95, top + 0.4, top + 0.48, STEEL), F.box(u - 0.9, u + 0.9, 0.45, 0.52, top + 0.48, top + 0.95, STEEL), F.box(u - 0.8, u - 0.7, 0.55, 0.9, top, top + 0.4, STEEL), F.box(u + 0.7, u + 0.8, 0.55, 0.9, top, top + 0.4, STEEL);
    // the boards across the way, seen as one comes in
    const N = S.face([x0 + 6, z - 1.3], [x0 + 6, z + 1.3], [x0 + 20, z]); N.box(0, 2.6, -0.06, 0.06, 3.1, 3.75, 0xf1f0ea, { flood: 0.8 }), N.box(0, 2.6, -0.07, 0.07, 3.62, 3.75, 0xd9a52c), N.sign('Επικύρωση εισιτηρίων', 1.3, 0.05, 3.4, 0.2, 0x2b2c2e);
  }
  // the hall before the platforms: beams crossing each other on two rows of pillars
  const hall = box4(-8097.6, -8087, 2911, 2946), G = along(2911, -8097.6, -8087);
  S.prism(hall, 0, top, 0xb9bab5), S.block(hall);
  for (const u of [0.3, 3.6, 7, 10.3]) G.box(u - 0.13, u + 0.13, 0, 35, 5.3, 5.75, RED);
  for (let v = 0.2; v < 35; v += 4.3) G.box(0, G.L, v - 0.1, v + 0.1, 5.4, 5.7, RED);
  for (const u of [3.6, 10.3]) for (let v = 0.5; v < 35; v += 8.6) S.prism(circle(...G.at(u, v), 0.21, 8), top, 5.3, RED), S.prism(circle(...G.at(u, v), 0.34, 8), top, top + 0.28, RED);
  // the building along the first platform
  const R = b.rings[0], E = along(2910, -8087.4, -8036.9);
  S.prism(R, 0, 4.1, 0x5b6167, { pat: [GLASS, 2.1, 2.6], from: 0.5, lit: 0.6, roof: ROOF }), S.prism(grow(R, 0.06), 0, 0.9, 0x6d7378), S.prism(grow(R, 0.1), 3.1, 4.3, 0x565c62, { roof: ROOF }), E.box(0, E.L, 0, 1.1, 3.75, 3.95, 0x7d8387), E.fins(0.5, E.L - 0.5, 20, 0.08, 0, 1.1, 3.55, 3.75, 0x6d7378);
  // masts between the tracks, and the wires over them
  for (const z of [2919.8, 2932.2, 2944.8]) for (let x = -8078; x < -7965; x += 28) { const q = 0.17; S.prism(box4(x - q, x + q, z - q, z + q), 0, 7.4, STEEL), S.prism(box4(x - 0.06, x + 0.06, z - 2.2, z + 2.2), 6.9, 7.02, STEEL); }
  for (const z of [2918.2, 2921.7, 2930.7, 2933.8, 2943.6]) S.prism(box4(-8084, -7962, z - 0.02, z + 0.02), 6.3, 6.34, 0x3a3d3f);
  /** A train of two cars, its ends drawn in; the stripe below, the band of windows and the roof each in their colour. */
  const train = (x0, z, stripe, roof, face) => {
    const cut = (x, w, high, low = 0.45) => { const y = (t) => low + (high - low) * t; return [[-0.97, 0], [-1, 0.13], [-1, 0.36], [-0.95, 0.72], [-0.62, 1], [0.62, 1], [0.95, 0.72], [1, 0.36], [1, 0.13], [0.97, 0]].map(([v, t]) => [x, y(t), z + v * w]); };
    const cols = [stripe, 0xe9eaea, 0x23292e, 0xdfe1e1, roof, 0xdfe1e1, 0x23292e, 0xe9eaea, stripe, 0x2b2d2f];
    for (const [a, e, s] of [[x0, x0 + 20.4, 1], [x0 + 20.9, x0 + 41.3, -1]]) {
      const n = s > 0 ? a : e; // the end with the cab
      S.skin([[n + s * 1.7, 1.4, 3.75], [s > 0 ? e : a, 1.4, 3.75]].map((q) => cut(...q)), cols, { pat: [GLASS, 1.5], windows: [2, 6], lit: 0.8 });
      S.skin([[n, 0.95, 2.3, 0.6], [n + s * 0.75, 1.25, 3.2], [n + s * 1.7, 1.4, 3.75]].map((q) => cut(...q)), [stripe, face, 0x20262b, 0x20262b, roof, 0x20262b, 0x20262b, face, stripe, 0x2b2d2f]);
      // the face of the cab: glass from side to side, a white panel under it with two lamps
      const nose = (d, w) => box4(Math.min(n - s * d, n + s * 0.1), Math.max(n - s * d, n + s * 0.1), z - w, z + w);
      S.skin([cut(n - s * 0.04, 0.93, 2.28, 0.62), cut(n, 0.95, 2.3, 0.6)], 0x20262b), S.prism(nose(0.07, 0.9), 0.7, 1.3, face), S.prism(nose(0.08, 0.35), 0.95, 1.12, 0xc23a34);
      for (const v of [-0.68, 0.68]) S.prism(box4(Math.min(n - s * 0.09, n), Math.max(n - s * 0.09, n), z + v - 0.13, z + v + 0.13), 1.02, 1.2, 0xf6f2dc, { flood: 1 });
      for (const u of [a + 4, a + 16.4]) S.prism(box4(u - 1.4, u + 1.4, z - 1.05, z + 1.05), 0.42, 0.62, 0x26282a);
      for (const v of [-1.41, 1.41]) S.prism(box4((a + e) / 2 - 0.7, (a + e) / 2 + 0.7, z + v - 0.03, z + v + 0.03), 0.6, 2.95, 0xc7a23e);
    }
    S.prism(box4(x0 + 20.3, x0 + 21, z - 1.1, z + 1.1), 0.7, 3.4, 0x2b2d2f);
  };
  train(-8076, 2930.7, 0x5a3d8f, 0x83898c, 0xdfe1e1), train(-8040, 2921.7, 0x2f9fc4, 0xb9bfc1, 0x8fcbdc);
}
/** Χατζηκυριάκειο: a white orphanage round a court. Commons: Hatzikiriakio Child Care Institution (06-07-2023) (01).jpg and (06).jpg */
function hatzikyriakeio(S, [b]) {
  const [R, ...holes] = b.rings, on = Object.fromEntries(R.map((p, k) => [k, wall(S, R, k).L]).filter(([, l]) => l > 5).map(([k, l]) => [k, Math.round(l / 3.6)])), h = 13.4, deep = 5.5, lift = (r, y) => r.map((p) => [p[0], y, p[1]]);
  house(S, R, { ys: [0, 4.6, 9, h], on, col: 0xf1efe8, shut: 0x7f93a3, base: 1.4, holes, top: 'flat', eave: 0.6, quoins: false });
  S.skin([lift(grow(R, 0.7), h), lift(grow(R, -deep), h + 2.8), lift(grow(R, -deep * 1.9), h)], 0xb8694a);
}
/** A plain block of our days: a band of windows on every storey. */
const block8 = (S, R, { h, floor = 3.2, bay = 3, col, pat = PUNCHED, ground = DARK, lit = 0.35 }) => (S.flood = 0.35, S.prism(R, 3.8, h, col, { pat: [pat, bay, floor], from: 3.8, lit, roof: ROOF }), S.prism(grow(R, -0.3), 0, 3.8, ground, { pat: [GLASS, 1.8, 3.4], lit: 0.7 }), S.prism(grow(R, 0.1), h, h + 0.9, col, { holes: [grow(R, -0.3)] }));
/** Piraeus Theoxenia Hotel. Commons: Piraeus Theoxenia Hotel.jpg */
function theoxenia(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 3), G = wall(S, R, 2);
  block8(S, R, { h: 20, bay: 3.6, col: 0xe2dccd, ground: 0xc9c2b2 }), S.prism(grow(R, -2.4), 20, 23.2, 0xe2dccd, { pat: [PUNCHED, 3.6, 3.2], from: 20 }), S.prism(grow(R, -4.8), 23.2, 26, 0xd9d2c1);
  for (const E of [F, G]) E.sign('PIRAEUS THEOXENIA', E.L / 2, 0.1, 5.2, 0.7, 0x4a4238, { glow: 0.6, serif: true }), E.box(E.L / 2 - 3, E.L / 2 + 3, 0, 1.6, 3.5, 3.7, IRON);
}
/** Hotel Savoy. Commons: Hotel savoy.jpg */
function savoy(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 5), K = wall(S, R, 6), brown = 0x4a4038;
  block8(S, R, { h: 24, bay: 3.4, col: 0xd8cdb4, ground: brown });
  for (const E of [F, wall(S, R, 9)]) for (let f = 0; f < 6; f++) E.box(0.8, E.L - 0.8, 0, 1.2, 6.9 + f * 3.2 - 3.1, 6.9 + f * 3.2 - 2.1, brown);
  K.box(0, 5, -0.2, 0.3, 3.8, 24.6, 0xc9a25a), K.box(1.6, 3.4, 0.3, 0.36, 10, 23, brown);
  [...'SAVOY'].forEach((c, k) => K.sign(c, 2.5, 0.38, 21.6 - k * 2.4, 1.7, WHITE, { glow: 0.9 }));
}
/** Hotel Anita. Commons: Hotel Anita.jpg */
function anita(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 3);
  S.flood = 0.4, S.prism(R, 0, 22, 0xe5e3dc), S.prism(grow(R, 0.05), 0, 4, 0xcfccc2, { pat: [GLASS, 2.4, 3.6], lit: 0.8 }), S.prism(grow(R, 0.1), 22, 22.8, 0xe5e3dc, { holes: [grow(R, -0.3)] });
  for (let f = 0; f < 6; f++) { const y = 4 + f * 3; for (const u of [0.25, 0.75]) light(F, F.L * u, 2.2, y + 0.1, y + 2.3, { frame: null, flat: true, bars: [1.1, 2.2] }); F.box(0.3, F.L - 0.3, 0, 1.2, y - 0.1, y + 0.05, 0xe5e3dc), F.box(0.3, F.L - 0.3, 1.12, 1.18, y + 0.05, y + 0.95, 0x4c4a48, { pat: [SLOTS, 0.3, 0.9], lit: 0 }); }
  for (const u of range(0.5, F.L - 0.5, 4)) F.S.prism(circle(...F.at(u, 0.5), 0.28, 10), 0, 3.9, 0xd9d6cd);
  F.sign('ARGO ANITA', F.L / 2, 1.25, 3.4, 0.6, 0xd9662c, { glow: 0.9 });
}
/** Οικία Τζιβανιώτη, «το Καστράκι»: a house like a small castle. Commons: Kastraki-peiraias.jpg */
function kastraki(S, [b]) {
  const R = b.rings[0], col = 0xcdbd9d, pat = [ROUGH, 0.8, 0.42], c = mid(R), h = 9;
  const teeth = (r, y) => { for (const F of S.around(r)) for (let u = 0.25; u < F.L - 0.2; u += 0.95) F.box(u, u + 0.5, -0.3, 0.12, y, y + 0.7, col, { pat }); };
  S.flood = 0.5, S.prism(R, 0, h, col, { pat, roof: ROOF }), S.prism(grow(R, 0.12), h - 0.1, h + 0.5, col, { pat, holes: [grow(R, -0.3)] }), teeth(R, h + 0.5);
  for (const k of [5, 11, 12, 13]) { const F = wall(S, R, k), n = Math.round(F.L / 3); for (let i = 0; i < n; i++) for (const y of [1.6, 5.2]) light(F, (F.L * (i + 0.5)) / n, 1, y, y + 2.3, { frame: 0xe0d5bc, glass: 0x7a2f2a, lit: 0.15 }); }
  S.prism(circle(...c, 0.05, 4), h, h + 3, IRON);
}
/** Αρχαιολογικό Μουσείο. The photograph is from the ancient theatre behind it: the entrance on Χαριλάου Τρικούπη is a guess. Commons: 7651 - Piraeus Arch. Museum, Athens - Greek theatre - Photo by Giovanni Dall'Orto, Nov 14 2009.jpg */
function museum(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 4), col = 0xe3dcc8, trim = 0xcfc7b1;
  S.flood = 0.45, S.prism(R, 0, 9.6, col, { roof: ROOF }), S.prism(grow(R, 0.35), 9.2, 9.8, trim, { roof: ROOF }), S.prism(grow(R, 0.1), 4.7, 5, trim);
  R.forEach((p, k) => { const E = wall(S, R, k), n = Math.round(E.L / 3.7); if (E.L < 7 || k === 5) return; for (let i = 0; i < n; i++) for (const y of [2, 6.4]) { const u = (E.L * (i + 0.5)) / n; if (k === 4 && y === 2 && Math.abs(u - F.L / 2) < 4) continue; E.box(u - 1.35, u + 1.35, 0, 0.06, y, y + 2, 0x8d8a7c, { pat: [LOUVRE, 1.35, 0.22], from: y, lit: 0.1 }); } });
  F.box(F.L / 2 - 3.2, F.L / 2 + 3.2, 0, 0.1, 0.2, 3.4, DARK, { pat: [GLASS, 1.6, 3.2], lit: 0.7 }), F.box(F.L / 2 - 4, F.L / 2 + 4, 0, 1.8, 3.5, 3.8, trim), F.sign('ΑΡΧΑΙΟΛΟΓΙΚΟ ΜΟΥΣΕΙΟ ΠΕΙΡΑΙΑ', F.L / 2, 0.15, 5.6, 0.55, 0x5a5346);
}
/** Εκθεσιακό Κέντρο ΟΛΠ, by Ιωάννης Λιάπης: a long hall under a thin roof that hangs from masts. Commons: Ekthesiako Kentro OLP.jpg */
function exhibition(S, [b]) {
  const R = b.rings[0], c = mid(R), col = 0xe8e6df;
  S.flood = 0.5, S.prism(R, 0, 4.4, col, { pat: [SLABS, 6, 2.2] }), S.prism(grow(R, -1.2), 4.4, 9, 0x3a464e, { pat: [GLASS, 2.4, 2.3], from: 4.4, lit: 0.5 }), S.prism(grow(R, 0.3), 4.3, 4.8, WHITE), S.prism(grow(R, 1.4), 9, 9.7, 0xd9d3c2);
  for (const k of [1, 3]) { const F = wall(S, R, k); for (const u of range(8, F.L - 8, 14)) { S.prism(circle(...F.at(u, -3), 0.22, 8), 9.7, 13.6, WHITE, { shape: 6, rh: 1.4 }); for (const s of [-1, 1]) F.beam(u, 12.4, u + s * 4.6, 9.7, 0.1, -3.05, -2.95, WHITE); } }
}
/** Ναυτικό Μουσείο: a low white curve of pillars over the garden with the tower of the «Παπανικολής». Commons: Hellenic Maritime Museum frontyard.jpg */
function maritime(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 35);
  S.flood = 0.45, S.prism(grow(R, -0.8), 0, 3.6, 0xdedbd0, { pat: [GLASS, 2.4, 3.4], lit: 0.4 }), S.prism(R, 3.4, 4.6, 0xf0eee6, { roof: ROOF });
  for (let k = 26; k < 45; k++) S.prism(circle(...R[k], 0.2, 6), 0, 3.5, WHITE);
  F.sign('ΝΑΥΤΙΚΟΝ ΜΟΥΣΕΙΟΝ ΤΗΣ ΕΛΛΑΔΟΣ', F.L / 2, 0.1, 4, 0.45, 0x2f3f55);
}
/** Πλατεία Κοραή and the flower beds across the tram from it: the bandstand of cast iron, a statue, the walls round the lawns, lamps, railings and flags of the metro. What stands on it otherwise is in src/cities/athens/korai.js.
    Drawn by eye. Commons: Pavillion (1).jpg, Statue (4).jpg; Mapillary 459337866124317, 1738445685923780 and 3298626527046407 (October 2022). The ground falls to the south: every piece stands on its own bit of it. */
function korai(S) {
  const GREEN = 0x33473c, BLACK = 0x202224, PALE = 0xe9e6de, BRICKS = 0xcdc3ae, LAMP = { shape: 5, rh: 0.2, flood: 1 }, plain = S.prism.bind(S);
  let h = 0;
  // everything is counted from well below the square: what lies lower than that gets foundations (landmarks.js), and a railing with foundations is a wall. Only what stands on the ground goes down into it
  S.flood = 0.35, S.y -= 8;
  S.prism = (ring, y0, y1, ...more) => plain(ring, h + (y0 || -0.5), h + y1, ...more);
  const on = (x, z) => (h = S.H(x, z) + 0.14 - S.y);
  /** A low wall round a lawn, in stretches short enough to go down with the ground. */
  const bed = (ring, high, col, o, cap) => {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5)), at = (k) => [0, 1].map((q) => a[q] + ((b[q] - a[q]) * k) / n), c = [0, 1].map((q) => ring.reduce((t, p) => t + p[q], 0) / ring.length);
      for (let k = 0; k < n; k++) {
        const F = S.face(at(k), at(k + 1), c), m = at(k + 0.5);
        on(...m), F.box(-0.15, F.L + 0.15, -0.35, 0, 0, high, col, o);
        if (cap) F.box(-0.2, F.L + 0.2, -0.42, 0.07, high - 0.02, high + 0.08, cap);
      }
    });
    S.block(ring);
  };
  for (const r of STONE_BEDS) bed(r, 0.5, BRICKS, { pat: [ROUGH, 0.36, 0.13] });
  for (const r of MARBLE_BEDS) bed(r, 0.5, PALE, {}, 0xf2f0ea);
  // the bandstand: eight iron posts on a base of marble, railings, a frieze and a roof with a crest
  {
    const [x, z] = BANDSTAND, ring = (r) => circle(x, z, r, 8), sides = S.faces(ring(3.5));
    on(x, z), S.prism(ring(4), 0, 0.95, PALE), S.prism(ring(4.12), 0.85, 1, 0xd9d6cd), S.block(ring(4));
    const E = sides[2], m = E.L / 2; // the steps, towards the trees
    for (let k = 0; k < 5; k++) E.box(m - 1.4, m + 1.4, 0.2, 2 - k * 0.32, 0, 0.19 * (k + 1), PALE);
    for (const [a, b] of ring(3.5)) S.prism(circle(a, b, 0.17, 8), 1, 1.35, BLACK), S.prism(circle(a, b, 0.09, 8), 1.35, 4.1, BLACK), S.prism(circle(a, b, 0.15, 8), 2.2, 2.32, BLACK), S.prism(circle(a, b, 0.16, 8), 4.05, 4.25, BLACK);
    sides.forEach((F, k) => {
      if (k !== 2) F.slabs(0.1, F.L - 0.1, [1.12, 1.95], 0.05, -0.03, 0.03, BLACK), F.fins(0.25, F.L - 0.25, 9, 0.03, -0.015, 0.015, 1.12, 1.95, BLACK), F.box(0.5, F.L - 0.5, -0.02, 0.02, 1.4, 1.65, BLACK, { pat: [SLOTS, 0.16, 0.25] });
      F.box(0, F.L, -0.04, 0.04, 3.75, 4.3, BLACK, { pat: [SLOTS, 0.14, 0.5] }), F.fins(0, F.L, 14, 0.05, 0.72, 0.76, 4.42, 4.62, BLACK);
      const [a, b] = F.at(0, 0.35); F.box(-0.03, 0.03, 0, 0.35, 3.3, 3.36, BLACK), S.prism(circle(a, b, 0.17, 8), 3.0, 3.32, WHITE, LAMP);
    });
    S.prism(ring(4.3), 4.28, 4.44, BLACK), S.prism(ring(4.25), 4.44, 5.75, 0x2b2e30, { shape: 6, rh: 1.25 }), S.prism(ring(0.35), 5.4, 5.95, BLACK), S.prism(circle(x, z, 0.12, 8), 5.95, 6.45, BLACK, { shape: 5, rh: 0.2 });
  }
  // a man of bronze in a long coat, one hand held out, on a block of grey marble
  {
    const [x, z] = STATUE, q = [[x - 0.9, z - 0.9], [x + 0.9, z - 0.9], [x + 0.9, z + 0.9], [x - 0.9, z + 0.9]], at = (dx, dz, r) => circle(x + dx, z + dz, r, 10), bronze = 0x3f3a31;
    on(x, z), S.prism(grow(q, 0.7), 0, 0.25, PALE), S.prism(grow(q, 0.05), 0.25, 0.6, 0x85898c), S.prism(q, 0.6, 2.9, 0x8f9396), S.prism(grow(q, -0.12), 2.9, 3.05, 0x85898c), S.block(grow(q, 0.7));
    for (const d of [-0.14, 0.14]) S.prism(at(d, 0, 0.12), 3.05, 3.95, bronze);
    for (const [r, y0, y1] of [[0.34, 3.55, 4], [0.3, 4, 4.4], [0.33, 4.4, 4.75], [0.22, 4.75, 4.88], [0.09, 4.88, 5]]) S.prism(at(0, 0, r), y0, y1, bronze);
    S.prism(at(0, 0, 0.14), 4.98, 5.32, bronze, { shape: 5, rh: 0.13 }), S.prism(at(0.38, 0, 0.09), 3.95, 4.7, bronze);
    const F = S.face([x - 0.4, z], [x - 0.4, z - 0.8], [x + 1, z]); F.beam(0, 4.5, 0.75, 4.25, 0.15, -0.08, 0.08, bronze);
  }
  // white globes on iron at the way in to the flower beds, and on posts of marble along them
  for (const [x, z] of GLOBES) {
    on(x, z), S.prism([[x - 0.45, z - 0.45], [x + 0.45, z - 0.45], [x + 0.45, z + 0.45], [x - 0.45, z + 0.45]], 0, 0.95, PALE);
    for (const [r, y0, y1] of [[0.24, 0.95, 1.25], [0.14, 1.25, 2], [0.07, 2, 4.3]]) S.prism(circle(x, z, r, 8), y0, y1, BLACK);
    for (const d of [0, 1]) S.face([x - (d ? 0 : 0.7), z - (d ? 0.7 : 0)], [x + (d ? 0 : 0.7), z + (d ? 0.7 : 0)], [x + 5, z + 5]).box(0, 1.4, -0.035, 0.035, 3.5, 3.58, BLACK);
    for (const [a, b, y] of [[0, 0, 4.3], [0.7, 0, 3.58], [-0.7, 0, 3.58], [0, 0.7, 3.58], [0, -0.7, 3.58]]) S.prism(circle(x + a, z + b, 0.2, 8), y, y + 0.38, WHITE, LAMP);
  }
  // along the avenue, t metres down its kerb: lanterns in pairs, railings with a cross in each field, and the red flags of the metro
  const from = [-7727.9, 3648.9], K = S.face(from, [from[0] - 57, from[1] + 82], [-7600, 3700]);
  for (const t of LANTERNS) {
    on(...K.at(t, 0));
    for (const [r, y0, y1] of [[0.26, 0, 0.35], [0.17, 0.35, 1.1], [0.09, 1.1, 3.7]]) S.prism(circle(...K.at(t, 0), r, 8), y0, y1, GREEN);
    K.box(t - 0.55, t + 0.55, -0.035, 0.035, 3.45, 3.53, GREEN);
    for (const d of [-0.55, 0.55]) S.prism(circle(...K.at(t + d, 0), 0.17, 6), 3.53, 3.98, 0xf1ead2, { flood: 1 }), S.prism(circle(...K.at(t + d, 0), 0.24, 6), 3.98, 4.22, GREEN, { shape: 6, rh: 0.2 });
  }
  for (const [a, z] of RAILINGS) for (let t = a; t < z - 0.1; t += 2) {
    on(...K.at(t + 1, 0)), K.slabs(t, t + 2, [0.18, 0.95], 0.05, -0.025, 0.025, GREEN), K.fins(t, t + 2, 1, 0.07, -0.035, 0.035, 0, 1.08, GREEN), K.beam(t, 0.2, t + 2, 0.95, 0.04, -0.015, 0.015, GREEN), K.beam(t + 2, 0.2, t, 0.95, 0.04, -0.015, 0.015, GREEN);
  }
  for (const t of FLAGS) on(...K.at(t, -1.2)), S.prism(circle(...K.at(t, -1.2), 0.1, 8), 0, 9.5, GREEN), K.box(t + 0.12, t + 1.1, -1.22, -1.18, 1.6, 6, 0xc0283c, { flood: 0.5 });
}
/** The clock of Πασαλιμάνι, on its post of stone. Commons: Clock (1).jpg */
function clock(S) {
  const q = [[-7553.3, 4034.1], [-7551.9, 4034.1], [-7551.9, 4035.5], [-7553.3, 4035.5]], stone = 0xcdb79c;
  S.flood = 0.6, S.prism(grow(q, 0.35), 0, 0.7, stone), S.prism(q, 0, 7.4, stone, { pat: [ROUGH, 0.7, 0.5] }), S.prism(grow(q, 0.35), 7.4, 7.8, stone), S.prism(grow(q, 0.55), 7.8, 10.2, 0x6e5a48), S.prism(grow(q, 0.75), 10.2, 10.7, TILE, { shape: 6, rh: 0.45 });
  for (const F of S.faces(grow(q, 0.55))) {
    const m = F.L / 2, y = 9;
    F.box(m - 0.98, m + 0.98, 0, 0.06, y - 0.98, y + 0.98, WHITE, { flood: 1 });
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6, u = m + 0.84 * Math.sin(a), h = y + 0.84 * Math.cos(a), r = k % 3 ? 0.045 : 0.07;
      F.box(u - r, u + r, 0.06, 0.09, h - r, h + r, IRON);
    }
    // 10:10. Along each face, u increases to the viewer's left.
    F.beam(m, y - 0.06, m + 0.42, y + 0.23, 0.12, 0.06, 0.11, IRON);
    F.beam(m, y - 0.04, m - 0.61, y + 0.31, 0.08, 0.06, 0.11, IRON);
    F.box(m - 0.09, m + 0.09, 0.06, 0.14, y - 0.09, y + 0.09, DARK);
  }
  S.block(grow(q, 0.3));
}
/** What is left of the pottery of Δηλαβέρης, in its park: three chimneys, where OpenStreetMap has them, and the kiln, whose exact place is a guess. Commons: Εργοστάσιο Δηλαβέρη 1067.jpg and 1074.jpg */
function dilaveris(S) {
  const brick = 0xb27a52, pat = [ROUGH, 0.5, 0.2], ring = (c, r, y, n) => circle(...c, r, n).map((p) => [p[0], y, p[1]]);
  S.flood = 0.5;
  for (const [x, z, h] of [[-7624, 2209, 26], [-7606, 2190, 21], [-7588, 2138, 17]]) {
    const c = [x, z], q = circle(x, z, 2, 4);
    S.prism(q, 0, 4.4, brick, { pat }), S.skin([ring(c, 1.25, 4.4, 12), ring(c, 0.8, h, 12)], brick, { smooth: true }), S.prism(circle(x, z, 0.98, 12), h - 0.7, h, 0x9a6544), S.block(q);
  }
  const k = [-7613, 2201]; // the kiln stands between the two tall ones
  S.skin([ring(k, 5.6, -2, 16), ring(k, 5.6, 0, 16), ring(k, 4.7, 3.4, 16)], 0xb89a74, { smooth: true }), S.prism(circle(...k, 4.7, 16), 3, 3.5, 0x7f8a55), S.block(circle(...k, 5.5, 8));
}
/** The old stores of the customs. Commons: Παλιές αποθήκες τελωνείου Πειραιά 2398.jpg */
function stores(S, [b]) {
  const R = b.rings[0], col = 0x9a8772, trim = 0xb09c84, h = 8.6;
  S.flood = 0.3, S.prism(R, 0, h, col, { pat: [ROUGH, 0.9, 0.4], roof: 0x8a8176 }), S.prism(grow(R, 0.4), h - 0.4, h, trim, { roof: 0x8a8176 });
  R.forEach((p, k) => { const F = wall(S, R, k), n = Math.round(F.L / 5); if (F.L < 5) return; for (let i = 0; i < n; i++) { const u = (F.L * (i + 0.5)) / n; hoop(F, u, 1.7, 0.3, 0, 0.14, 5.6, trim), light(F, u, 1.6, 5.7, 6.9, { frame: trim, lit: 0 }), F.box(u - 0.6, u + 0.6, 0, 0.08, i % 3 ? 1.4 : 0.1, 3.4, i % 3 ? DARK : WOOD); } });
}

// ---------------------------------------------------------------- more churches
/** Άγιος Σπυρίδωνας. Commons: Attica 06-13 Piraeus 05 StSpyridon Church.jpg, Piraeus - Agios Spyridonas church 01.jpg */
function spyridon(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 20), m = F.L / 2, col = 0xe3c878, trim = 0xf4ecd2;
  church(S, R, F, { h: 10.5, col, trim, tiles: LEAD, nave: [m - 4.6, m + 4.6], top: 11.4, rise: 2, deep: 10, towers: [[0, 4.6], [F.L - 4.6, F.L]], thick: 4.6, tower: { h: 19.4, bells: 5, slits: 3, top: 'flat' }, arch: 7.4, arched: 3.2, windows: 7, doors: 3, side: [1, 15, 17, 23] });
  F.box(0, F.L, -0.1, 0.24, 4.9, 5.2, trim), dome(S, circle(...F.at(m, -12), 4, 16), 11, 1.6, 3.2, { wall: col, trim, tiles: LEAD, side: 1.6 });
}
/** Άγιος Διονύσιος: stone and brick, two round belfries that are not alike. Commons: Agios Dionysios Piraeus.JPG */
function dionysios(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 11), col = 0xd8c5a0, trim = 0xb06a48, pat = [ROUGH, 1, 0.45], L = F.L, m = L / 2;
  church(S, R, F, { h: 9.4, col, trim, nave: [m - 5, m + 5], top: 12.4, rise: 1.8, deep: 26, arch: 9, arched: 3.4, windows: 3, doors: 3, door: 3, side: [0, 8, 10], pat });
  const tower = (u0, u1, h, bells) => {
    const q = block(F, u0, u1, u1 - u0, 0.15), c = mid(q), r = (u1 - u0) * 0.42;
    S.prism(q, 0, h, col, { pat }), S.prism(grow(q, 0.35), h - 0.3, h + 0.2, TILE);
    for (const E of S.faces(q)) lights(E, E.L / 2, 3, E.L * 0.16, 0.3, h - 3.2, h - 1.2, 0, { frame: trim, rim: 0.12 }), light(E, E.L / 2, 0.8, h * 0.3, h * 0.5, { frame: trim });
    S.prism(circle(...c, r * 0.8, 12), h + 0.2, h + bells, 0x2a2622);
    for (const p of circle(...c, r, 8)) S.prism(circle(...p, 0.26, 6), h + 0.2, h + bells, 0xe6d8b8);
    S.prism(circle(...c, r * 1.2, 16), h + bells - 0.5, h + bells, trim), S.prism(circle(...c, r * 1.25, 16), h + bells, h + bells + 1.5, TILE, { shape: 5, rh: 1.4 });
  };
  tower(0, 6, 16.4, 4), tower(L - 4.4, L, 11.4, 3.2);
  dome(S, circle(...F.at(m, -18), 5.6, 16), 11.6, 3, 3.4, { wall: col, trim, side: 2.1 });
}
/** Αγία Σοφία. Commons: Agia Sofia Peiraia.jpg */
function sofia(S, [b]) {
  const R = b.rings[0], F = foremost(S, R, R[20], R[1]), L = F.L, m = L / 2, col = 0xf0eee6;
  church(S, R, F, { h: 10.4, col, trim: WHITE, nave: [m - 5.4, m + 5.4], top: 12, rise: 2, deep: 12, arch: 7.4, arched: 3.6, windows: 3, side: [3, 5, 7, 13, 15, 17] });
  for (const u of [2.9, L - 2.9]) {
    const q = block(F, u - 2.9, u + 2.9, 5.8 + F.back, -F.back), c = mid(q);
    S.prism(q, 0, 12, col), S.prism(grow(q, 0.3), 11.7, 12.1, WHITE), S.prism(circle(...c, 2.4, 16), 12, 15.6, col), S.prism(circle(...c, 2.65, 16), 15.5, 15.8, WHITE), S.prism(circle(...c, 2.5, 16), 15.8, 17.8, TILE, { shape: 5, rh: 2 }), S.prism(circle(...c, 0.05, 4), 17.7, 18.9, 0xd8c68a);
    light(F, u, 1, 5.6, 7.8, { v: -F.back, frame: WHITE });
    const G = S.face(F.at(u - 2, 2.42 - 2.9 - F.back), F.at(u + 2, 2.42 - 2.9 - F.back), c); light(G, 2, 1.1, 12.6, 15, { frame: WHITE, glass: 0x15181b, lit: 0 });
  }
  dome(S, circle(...F.at(m, -17), 4.6, 16), 11, 2.4, 3, { wall: col, side: 1.8 });
}
/** Άγιος Παύλος, the Catholic church: a tall gable on four columns and two small belfries. Commons: Καθολικός ναός Αγίου Παύλου, Πειραιάς 1087.jpg, St Paul s Catholic Church Piraeus.jpg */
function pavlos(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 3), m = F.L / 2, col = 0xecd49c, trim = 0xf5ecd4;
  S.flood = 0.55, S.prism(R, 0, 7, col, { roof: TILE }), S.prism(grow(R, 0.3), 6.7, 7.1, trim, { roof: TILE });
  S.prism(block(F, m - 5.8, m + 5.8, 21, 0.1), 0, 11.8, col, { roof: TILE }), F.box(m - 6.1, m + 6.1, -1, 0.7, 9.8, 11.6, trim), gable(F, m - 6.5, m + 6.5, -21, 0.95, 11.6, 2.8, trim);
  F.columns([m - 5.1, m - 3, m + 3, m + 5.1], 0.35, 0.42, 0.42, 9.8, trim, 12);
  light(F, m, 2, 0.4, 4.6, { v: 0.1, frame: WOOD, glass: WOOD, door: true }), hoop(F, m, 1.7, 0.35, 0.1, 0.4, 4, trim), light(F, m, 2.4, 7.2, 8.4, { v: 0.1, frame: trim, flat: true, bars: [0.8, 1.2] });
  for (const u of [m - 4.3, m + 4.3]) { const q = block(F, u - 1.4, u + 1.4, 2.8, -1.2); S.prism(q, 11, 16.4, col), S.prism(grow(q, 0.35), 16.2, 16.7, trim), S.prism(grow(q, 0.2), 12.6, 13, trim); for (const E of S.faces(q)) light(E, E.L / 2, 1.1, 13.3, 15.6, { frame: trim, glass: 0x1a1c1e, lit: 0 }); }
  for (const u of [1.9, F.L - 1.9]) F.box(u - 0.6, u + 0.6, 0, 0.12, 0.3, 2.9, WOOD);
}
/** Αγία Αικατερίνη: small, with a porch of three arches and a bell over it. Commons: Agia Ekatarini.jpg */
function aikaterini(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 3), m = F.L / 2, col = 0xe6d6b8, pat = [ROUGH, 0.8, 0.4];
  church(S, R, F, { h: 4.4, col, trim: 0xf0e6cf, nave: [m - 3, m + 3], top: 5.6, rise: 1.4, deep: 14, arch: 4.4, windows: 0, doors: 3, door: 2.8, side: [0, 6], pat });
  const q = block(F, m - 1, m + 1, 0.8, -1); S.prism(q, 5, 9.6, WHITE), light(F, m, 0.8, 7.2, 9, { v: -1, frame: WHITE, glass: SKY, lit: 0 }), S.prism(grow(q, 0.25), 9.6, 10.2, TILE, { shape: 1, rh: 0.5, dir: F.along() }), S.prism(circle(...mid(q), 0.05, 4), 10.1, 11, IRON);
  dome(S, circle(...F.at(m, -11), 2.6, 8), 5.6, 1.8, 1.2, { wall: col, trim: 0xf0e6cf, side: 2 });
}
/** Άγιος Νείλος: stone and brick, a wide dome, arches one over the other. Commons: Agios Neilos Pireas.jpg */
function neilos(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 12), L = F.L, m = L / 2, col = 0xb89a76, trim = 0x9c5a40, pat = [ROUGH, 0.9, 0.42], c = mid(R), south = R[12][1] > R[13][1] ? 1 : -1;
  church(S, R, F, { h: 9, col, trim, nave: [m - 4.6, m + 4.6], top: 10.4, rise: 2, deep: 14, arch: 7, arched: 3.2, windows: 3, doors: 3, door: 2.8, side: [1, 4, 6, 9, 10, 15], pat });
  for (const k of [4, 6]) { const E = wall(S, R, k); hoop(E, E.L / 2, E.L * 0.36, 0.4, 0, 0.25, 5, trim); }
  const u = south > 0 ? 2.2 : L - 2.2, q = block(F, u - 2.2, u + 2.2, 4.4, 0.1), o = mid(q);
  S.prism(q, 0, 12.4, col, { pat }), S.prism(grow(q, 0.35), 12.1, 12.6, TILE), S.prism(circle(...o, 1.4, 8), 12.6, 15.6, 0x2a2622);
  for (const p of circle(...o, 1.7, 8)) S.prism(circle(...p, 0.22, 6), 12.6, 15.6, 0xd9c6a2);
  S.prism(circle(...o, 2.1, 12), 15.5, 17.2, TILE, { shape: 5, rh: 1.6 }), S.prism(circle(...o, 0.05, 4), 17.1, 18.2, 0xd8c68a), dome(S, circle(...c, 5.4, 16), 9.6, 2.8, 3.2, { wall: col, trim, side: 2.1 });
}
/** Προφήτης Ηλίας on the top of Καστέλλα. Commons: Profetes Elias Piraeus.JPG */
function ilias(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 5), L = F.L, m = L / 2, col = 0xefe9d8, north = R[5][1] < R[6][1] ? 1 : -1;
  church(S, R, F, { h: 7, col, nave: [m - 4.4, m + 4.4], top: 9, rise: 1.9, deep: 23, arch: 6.8, windows: 3, doors: 2, door: 2.8, side: [0, 2, 4, 6, 8, 10] });
  const u = north > 0 ? 1.9 : L - 1.9; belfry(S, block(F, u - 1.9, u + 1.9, 3.8, 0.1), { h: 12.6, bells: 3.6, col, clock: true, top: 'tent', rise: 1.2, slits: 2 });
}
/** Άγιος Χαράλαμπος: white stone between lines of brick, a roof that rises in three steps. Commons: Church (16).jpg */
function charalampos(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 2), L = F.L, m = L / 2, col = 0xd9cbb0, pat = [ROUGH, 0.6, 0.3];
  S.flood = 0.45, S.prism(R, 0, 3.6, col, { pat, roof: TILE });
  for (const [v0, v1, y] of [[0, 6, 3.6], [6, 11, 4.8], [11, 16, 6]]) S.prism(F.quad(0, L, -v1, -v0), 0, y + 1.7, col, { shape: 1, rh: 1.7, dir: F.along(), pat }), gable(F, -0.35, L + 0.35, -v1, 0.3 - v0, y + 0.12, 1.85, 0xa04f38);
  light(F, m, 1.5, 0.2, 2.8, { frame: 0x9c4a38, glass: 0x5b1f1c, door: true }), light(F, m, 1.6, 3.2, 4.5, { frame: 0x9c4a38, glass: 0xc9a23c, lit: 0 }), F.box(m - 0.08, m + 0.08, -0.2, 0, 5.2, 6.8, WHITE), F.box(m - 0.5, m + 0.5, -0.2, 0, 6.1, 6.26, WHITE);
}
/** The Greek Evangelical Church: seven thin arches. Commons: Evangeliki Ekklisia Peiraia.jpg */
function evangeliki(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 7), L = F.L, n = 7, w = L / n;
  S.flood = 0.5, S.prism(R, 0, 9.4, 0xefede6, { roof: TILE }), S.prism(grow(R, 0.35), 9.3, 9.6, TILE);
  for (let k = 0; k < n; k++) light(F, w * (k + 0.5), w - 0.45, 0.4, 7, { frame: WHITE, rim: 0.12, glass: k === 3 ? WOOD : 0x4a4640, lit: 0.3, bars: [2, 7] });
  F.sign('ΕΤΟΙΜΑΣΘΗΤΙ ΝΑ ΑΠΑΝΤΗΣΗΣ ΤΟΝ ΘΕΟΝ ΣΟΥ', L / 2, 0.08, 8.1, 0.42, 0x4a4640, { serif: true });
  const E = wall(S, R, 4); for (const u of range(3, E.L - 3, 5)) light(E, u, 1.2, 3, 7, { frame: WHITE });
}
/** Αγία Παρασκευή in Καλλίπολη. Commons: Agia Paraskevi Kallipoli.jpg */
function paraskevi(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 9), L = F.L, m = L / 2, col = 0xc9b594, trim = 0x9c5f48, pat = [ROUGH, 1, 0.45];
  church(S, R, F, { h: 8, col, trim, nave: [m - 3.9, m + 3.9], top: 9.2, rise: 1.6, deep: 10, towers: [[0, 3.6], [L - 3.6, L]], thick: 3.6, tower: { h: 16.6, bells: 4, slits: 3, rise: 1.6 }, arch: 6.4, arched: 2.5, windows: 3, doors: 3, door: 2.3, side: [0, 8], pat });
  dome(S, circle(...F.at(m, -12), 3.6, 12), 8.6, 2.2, 2.4, { wall: col, trim, side: 1.9 });
}
/** Άγιος Ελευθέριος in Καμίνια. Commons: Agios Eleftherios Kaminia1.jpg */
function eleftherios(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 12), L = F.L, m = L / 2, col = 0xe9d9bd, trim = 0xf6efdf;
  church(S, R, F, { h: 9.6, col, trim, nave: [m - 4.6, m + 4.6], top: 10, rise: 1.4, deep: 14, arch: 7.4, arched: 3.6, windows: 5, doors: 3, door: 3, side: [2, 4, 19, 25] });
  for (const u of [0.4, L - 0.4]) belfry(S, block(F, u - 2.1, u + 2.1, 4.2, -9), { h: 17.4, bells: 4, col, trim, slits: 3 });
  hoop(F, m, 1.4, 0.3, 0.1, 0.4, 2.7, 0xa3473a), hoop(F, m - 3, 1.4, 0.3, 0.1, 0.4, 2.7, 0xa3473a), hoop(F, m + 3, 1.4, 0.3, 0.1, 0.4, 2.7, 0xa3473a);
}
/** Άγιος Δημήτριος of Νέο Φάληρο. Commons: ΑγιοςΔημήτριοςΦαλήρου.jpg */
function dimitrios(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 2), L = F.L, m = L / 2, col = 0xeedc94, trim = 0xf7f0d6;
  church(S, R, F, { h: 7.4, col, trim, nave: [m - 4.4, m + 4.4], top: 11, rise: 1.8, deep: 26, arch: 9, windows: 5, doors: 3, door: 2.4, side: [7, 13] });
  for (const u of [1.1, L - 1.1]) light(F, u, 1.1, 4.6, 6.6, { frame: trim }), light(F, u, 1, 0.6, 2.8, { frame: trim });
  F.box(m - 3, m + 3, 0.12, 0.2, 6, 7, WHITE);
}
/** Άγιος Ραφαήλ, on Ακτή Μιαούλη. Commons: Chapel (3).jpg */
function rafail(S, [b]) {
  const R = b.rings[0], c = mid(R), col = 0xf0e3b8, red = 0x9c2f33, F = wall(S, R, 2);
  S.flood = 0.55, S.prism(grow(R, 0.15), 0, 0.5, red), S.prism(R, 0, 3.5, col), S.prism(grow(rect(R), 0.3), 3.4, 4.4, red, { shape: 1, rh: 0.9, dir: wall(S, R, 3).along() });
  S.prism(circle(...c, 1.15, 14), 3.8, 6, col), S.prism(circle(...c, 1.4, 14), 6, 7.3, red, { shape: 5, rh: 1.3 }), S.prism(circle(...c, 0.04, 4), 7.2, 8, WHITE);
  for (const E of [F, wall(S, R, 4)]) for (const u of [E.L * 0.3, E.L * 0.7]) light(E, u, 0.8, 1.2, 2.6, { frame: red, glass: 0x35506e });
}
/** Άγιος Νικόλαος on the rocks of Πειραϊκή. Commons: Piräus Ufer Kirche@20171021.JPG */
function nikolaki(S, [b]) {
  const R = b.rings[0], c = mid(R), r = Math.min(...R.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]))), blue = 0x2f6fa8, q = circle(...c, r * 0.95, 14);
  S.flood = 0.6, S.prism(R, 0, 0.6, WHITE), S.prism(q, 0, 2.7, WHITE), S.prism(grow(q, 0.08), 2.7, 2.7 + r * 0.8, blue, { shape: 5, rh: r * 0.8 }), S.prism(circle(...c, 0.04, 4), 2.6 + r * 0.8, 3.5 + r * 0.8, WHITE);
  const F = S.faces(rect(q))[0]; light(F, F.L / 2, 0.7, 0.1, 1.9, { frame: null, glass: blue, door: true });
}
/** Ευαγγελίστρια. Commons: Church (14).jpg */
function evangelistria(S, [b]) {
  const R = b.rings[0], F = foremost(S, R, R[36], R[31]), L = F.L, m = L / 2, col = 0xd9bb84, trim = 0xeee4cc;
  church(S, R, F, { h: 11, col, trim, tiles: LEAD, nave: [m - 4.4, m + 4.4], top: 11.4, rise: 1.6, deep: 12, towers: [[0, 4.8], [L - 4.8, L]], thick: 4.8, tower: { h: 17.4, bells: 4.6, top: 'gable', rise: 1.2, slits: 2 }, arch: 7.6, windows: 5, doors: 3, side: [1, 3, 5, 20, 22, 24, 26, 28] });
  F.box(m - 8.6, m + 8.6, -0.1, 0.22, 5, 5.35, trim), dome(S, circle(...F.at(m, -20), 4.6, 16), 11.4, 2, 3, { wall: col, trim, tiles: LEAD, side: 1.8 });
}
/** Άγιος Βασίλειος. Commons: Agios Basileios Pireas.jpg */
function vasileios(S, [b]) {
  const R = b.rings[0], F = foremost(S, R, R[31], R[5]), L = F.L, m = L / 2, col = 0xdcb468, trim = 0xeedfb8;
  church(S, R, F, { h: 9.6, col, trim, nave: [m - 5, m + 5], top: 11, rise: 2.6, deep: 12, arch: 6.4, windows: 3, doors: 3, door: 2.6, side: [5, 9, 13, 22, 26, 30] });
  for (const u of [3.5, L - 3.5]) {
    const q = block(F, u - 2.9, u + 2.9, 5.8 + F.back, -F.back), c = mid(q);
    S.prism(q, 0, 11.2, col), gable(F, u - 3.1, u + 3.1, -5.8 - F.back, 0.2 - F.back, 11.2, 1, trim), S.prism(circle(...c, 2.4, 8), 11.2, 15.4, col), S.prism(circle(...c, 2.6, 8), 15.2, 15.6, trim), S.prism(circle(...c, 2.4, 16), 15.5, 17.6, col, { shape: 5, rh: 2 }), light(F, u, 1.1, 5.4, 7.8, { v: -F.back, frame: trim });
    for (const E of S.around(circle(...c, 2.4, 8))) light(E, E.L / 2, 0.8, 12.2, 14.8, { frame: trim, glass: 0x1a1c1e, lit: 0, rim: 0.1 });
  }
  dome(S, circle(...F.at(m, -18), 5, 16), 10.4, 2.4, 3.4, { wall: col, trim, tiles: 0xcbb68c, side: 1.9 });
}
/** Παναγία Μυρτιδιώτισσα in Νέο Φάληρο: red stone, a dome on a drum of brick. Commons: Mirtidiotisa Neo Faliro - panoramio.jpg */
function myrtidiotissa(S, [b]) {
  const R = b.rings[0], F = wall(S, R, 20), L = F.L, m = L / 2, col = 0xc07a58, trim = 0xe0b070, tiles = 0xc0512f, pat = [ROUGH, 0.6, 0.35], c = F.at(m, -11);
  church(S, R, F, { h: 7, col, trim, tiles, nave: [m - 4, m + 4], top: 8.6, rise: 2, deep: 22, arch: 6.2, arched: 2.6, windows: 3, doors: 3, side: [1, 3, 13, 15, 17, 21], pat });
  const T = S.face(F.at(m, -7), F.at(m, -15), F.at(m - 5, -11)); S.prism(T.quad(0, T.L, -m, m), 5, 10.6, col, { shape: 1, rh: 2, dir: T.along(), roof: tiles, pat }), dome(S, circle(...c, 3.8, 12), 9.8, 3, 2.8, { wall: 0xa9553c, trim, tiles, side: 2 });
}

/** Αγία Τριάδα, by Γεώργιος Νομικός: stone in stripes with brick, great arches in the gables, a wide low dome, a square bell tower. Commons: The Church of the Holy Trinity (Piraeus) on May 16, 2021.jpg */
function triada(S, [b]) {
  const R = b.rings[0], F = foremost(S, R, R[9], R[18]), G = foremost(S, R, R[54], R[9]), L = F.L, col = 0xcdb39c, trim = 0x9c4f3a, pat = [ROUGH, 0.9, 0.42], h = 11.5, white = 0xefe6d4;
  S.flood = 0.55, S.prism(grow(R, 0.15), 0, 0.9, 0xd8d0c0), S.prism(R, 0, h, col, { pat, roof: TILE }), S.prism(grow(R, 0.35), h - 0.35, h + 0.1, trim, { roof: TILE }), S.prism(grow(R, 0.08), 5.6, 5.9, trim);
  for (const [E, u] of [[F, L / 2], [G, G.L * 0.72]]) {
    S.prism(block(E, u - 5.2, u + 5.2, 12, 0.1), 0, 15.4, col, { shape: 1, rh: 2, dir: E.along(), roof: TILE, pat }), gable(E, u - 5.6, u + 5.6, -12, 0.5, 13.5, 2.2, TILE);
    for (const k of [3.9, 4.6]) hoop(E, u, k - 0.4, 0.35, 0.1, 0.3, 9.4, trim);
    lights(E, u, 3, 1.3, 0.4, 6.6, 9.8, 0.5, { v: 0.1, frame: white }), light(E, u, 2.4, 10.4, 11.9, { v: 0.1, frame: trim });
    arcade(E, u, 3, 2.7, 3, { trim, v: 0.1 }), stairs(S, E, u, 6, 1);
  }
  for (const k of [3, 4, 8, 9, 17, 18, 20, 24, 30, 31, 53, 54]) { const E = wall(S, R, k); hoop(E, E.L / 2, Math.min(1.9, E.L * 0.34), 0.35, 0, 0.2, 8.4, trim), lights(E, E.L / 2, 2, 0.9, 0.3, 6.6, 9.4, 0, { frame: white }), light(E, E.L / 2, 1.1, 1.6, 4, { frame: trim }); }
  const c = F.at(L / 2, -11.4 - F.back); dome(S, circle(...c, 8, 20), 13.2, 3.4, 4.6, { wall: col, trim, side: 2.5, cross: 1.8, round: 32 });
  const q = block(F, L - 6.4, L, 6.4 + F.back, -F.back), o = mid(q), H = 24;
  S.prism(q, 0, H, col, { pat }), S.prism(grow(q, 0.5), H - 0.3, H, trim), S.prism(grow(q, 0.6), H, H + 1.7, TILE, { shape: 6, rh: 1.6 }), S.prism(circle(...o, 0.07, 4), H + 1.6, H + 3.2, IRON);
  for (const y of [12, 16, 20]) { S.prism(grow(q, 0.1), y - 0.25, y, trim); for (const E of S.faces(q)) lights(E, E.L / 2, y > 18 ? 3 : 2, 1.1, 0.35, y + 0.6, y + 3, 0, { frame: trim, glass: 0x1a1c1e, lit: 0 }); }
}
/** Άγιος Νικόλαος, 1839 to 1902: pale plaster, porches of four columns to the west and to both sides, two belfries with clocks, a blue dome. Commons: Attica 06-13 Piraeus 06 StNicholas Church.jpg, Ναός Αγίου Νικολάου Πειραιά 2393.jpg, Peiraias kosciol sw Mikolaja 1.jpg */
function nikolaos(S, [b]) {
  const R = b.rings[0], col = 0xefe3bd, trim = 0xf7f1df, blue = 0x2f8fb3, h = 15;
  S.flood = 0.6, S.prism(grow(R, 0.15), 0, 1, 0xd9d2c0), S.prism(R, 0, h, col, { roof: ROOF }), S.prism(grow(R, 0.05), 1, 5.4, 0xeddfb4, { pat: [SLABS, 1.6, 0.55] }), S.prism(grow(R, 0.2), 5.3, 5.7, trim), S.prism(grow(R, 0.5), h - 1.1, h - 0.6, trim, { roof: ROOF }), S.prism(grow(R, 0.1), h, h + 1, trim, { holes: [grow(R, -0.4)] });
  for (const k of [2, 7, 18]) {
    const F = wall(S, R, k), m = F.L / 2;
    F.box(0.6, F.L - 0.6, 0, 0.08, 0.5, 9.6, 0xe6cf8c), F.box(-0.2, F.L + 0.2, 0, 1.25, 0, 0.42, 0xe6e1d2);
    for (const u of k === 2 ? [m - 3.4, m, m + 3.4] : [m]) light(F, u, 1.7, 0.5, 4.8, { v: 0.08, frame: trim, glass: 0x2f3a3a, door: true });
    F.columns(range(0.7, F.L - 0.7, 4), 0.5, 0.5, 0.42, 9.6, trim, 12), F.box(-0.3, F.L + 0.3, 0, 1.2, 9.6, 10.8, trim), gable(F, -0.6, F.L + 0.6, -4, 1.4, 10.8, 2.6, trim);
  }
  for (const k of [0, 4, 5, 9, 12, 16, 20]) { const E = wall(S, R, k), n = Math.round(E.L / 3.8); for (let i = 0; i < n; i++) { const u = (E.L * (i + 0.5)) / n; light(E, u, 1.3, 7.2, 11, { frame: trim }), light(E, u, 1.2, 1.8, 4.2, { frame: trim }); } }
  const c = mid([R[2], R[3], R[12], R[13]]); dome(S, circle(...c, 5.6, 16), h, 8.4, 5.4, { wall: trim, trim, tiles: blue, side: 2.2, cross: 0 }), S.prism(circle(...c, 6.4, 16), h, h + 1.6, trim);
  S.prism(circle(...c, 1, 10), h + 13.6, h + 16.4, trim), S.prism(circle(...c, 1.25, 10), h + 16.4, h + 17.5, TILE, { shape: 5, rh: 1.1 }), S.prism(circle(...c, 0.07, 4), h + 17.4, h + 19.4, 0xd8c68a);
  const [A, B] = [wall(S, R, 0), wall(S, R, 4)];
  for (const q of [block(A, 0, 4.6, 4.6), block(B, B.L - 4.6, B.L, 4.6)]) {
    belfry(S, q, { h: 24, bells: 4.8, col, trim, slits: 0, tiles: blue, rise: 1.2 });
    for (const T of S.faces(q)) S.prism(T.quad(T.L / 2 - 0.7, T.L / 2 + 0.7, 0, 0.1), 16.8, 18.2, WHITE), T.box(T.L / 2 - 0.05, T.L / 2 + 0.05, 0.1, 0.14, 17.5, 18.1, IRON), T.box(T.L / 2, T.L / 2 + 0.45, 0.1, 0.14, 17.45, 17.55, IRON);
  }
}

/** Walls reach 3 m into the ground (`part` in src/world/landmarks.js). Where it falls away by more under a corner, a church stands on a base of stone, as they do there. A house would have its door up in the air: it stands lower, at most `most` metres over its lowest corner. */
export const based = (name, corners, recipe, most) => (S, found) => {
  if ((found[0]?.rings[0].length ?? 0) !== corners) throw new Error(`${name}: its outline has other corners now, look which wall is which`);
  S.y = Math.min(S.y, S.low + most);
  recipe(S, found);
  const fall = S.y - S.low;
  if (fall > 2.4) for (const b of found) S.prism(grow(b.rings[0], 0.95), -fall, 0, PLINTH, { pat: [ROUGH, 1, 0.5], roof: 0xd2cbbb });
};
/** Βεάκειο, OSM way 392385664. The long wall on Ηρακλείου faces the sea.
 * The banks of pale seats, side stairs and glazed frontage follow an oblique view from the sea. Heights are estimates. */
function veakeio(S, [b]) {
  const R = b.rings[0], F = S.face(R[25], R[20], R[0]), m = F.L / 2, cream = 0xe7d9bd, glass = 0x384854, rail = 0x818b93;
  const floor = S.H(...F.at(m, -23)) + 0.35 - S.y, centre = F.at(m, -15.5);
  const at = (r, a) => F.at(m + r * Math.sin(a), -15.5 - r * Math.cos(a));
  const arc = (r) => Array.from({ length: 33 }, (_, i) => at(r, (i - 16) * 0.11));
  const band = (r, end) => [...arc(r), ...arc(end).reverse()];
  S.flood = 0.5;
  F.box(0.3, F.L - 0.3, -15.5, -3.9, -2, floor - 0.1, 0xddd8cc);
  S.prism(circle(...centre, 8.6, 40), -2, floor, WHITE);
  F.box(m - 6, m + 6, -15, -3, -2, floor + 0.15, 0xcbced0);
  // The six wedges share a continuous riser. Narrow grey steps run up the five aisles.
  for (let k = 0; k < 18; k++) {
    const r = 8.5 + k, h = floor + 0.4 * (k + 1);
    S.prism(band(r, r + 1), -2, h, 0xb9bec1, { roof: WHITE });
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.55, d = 0.34 / r;
      S.prism([at(r, a - d), at(r, a + d), at(r + 1, a + d), at(r + 1, a - d)], h - 0.04, h + 0.025, 0xb1b1aa);
    }
  }
  S.prism(band(26.5, 28.4), -2, floor + 7.25, cream, { roof: 0xdcd9d1 });
  S.prism(band(28, 28.5), -2, floor + 8.4, WHITE);
  // Backstage rooms, the projecting central bay and two staircases, mirrored about the stage.
  F.box(0, F.L, -4, 0, -2, floor + 1.65, cream);
  F.box(m - 5.8, m + 5.8, -4, 1.35, -2, floor + 1.8, cream);
  F.box(m - 5.5, m + 5.5, 1.35, 1.5, floor - 0.45, floor + 1.55, glass, { pat: [GLASS, 1.35, 2], lit: 0 });
  F.box(m - 6, m + 6, 1.35, 1.7, floor - 0.65, floor - 0.45, WHITE);
  F.box(m - 5.8, m + 5.8, 1.5, 1.65, floor + 0.15, floor + 0.24, rail);
  F.box(m - 5.8, m + 5.8, 1.5, 1.65, floor + 1.42, floor + 1.51, rail);
  F.box(1.1, 2.5, 0, 0.1, 0, 3.2, 0x83796b);
  F.box(0.9, 2.7, 0, 0.35, 3.2, 3.36, WHITE);
  for (const side of [-1, 1]) {
    const box = (u, w, ...args) => F.box(m + side * u - w / 2, m + side * u + w / 2, ...args);
    box(15.6, 19.2, 0, 0.15, floor - 0.6, floor + 1.7, WHITE);
    for (let i = 0; i < 5; i++) box(7.5 + 2 * i, 1.8, 0.15, 0.25, floor - 0.45, floor + 1.45, glass);
    for (let i = 0; i < 4; i++) box(23, 3.8, 0.15, 0.3, floor - 0.3 + i * 0.48, floor - 0.09 + i * 0.48, rail);
    box(15.6, 19.4, -4, 0.4, floor + 1.7, floor + 1.9, WHITE);
    box(15.5, 2, -4, -0.5, floor + 1.9, floor + 2.08, rail);
    for (let i = 0; i < 10; i++) box(0.72 + 1.42 * i, 1.33, -2.25, -0.65, floor + 1.75, floor + 2, glass);
    box(15.5, 2, -9, -3.8, -2, floor + 1.95, cream, { roof: rail });
    box(21.5, 7.4, -5, -4, -2, floor + 2.8, cream);
    box(21.5, 7.4, -5, -3.9, floor + 2.8, floor + 4.3, rail, { pat: [GLASS, 1, 1.5], lit: 0 });
    for (let i = 0; i < 10; i++) box(17 + i * 0.85, 0.85, -10, -5, -2, floor + 0.28 * (i + 1), cream);
  }
}

/** Two uprights and two crossbars above the rocks (Commons: Πειραϊκή σταυρός.jpg, OSM node 7821175367). */
function sailors(S) {
  const F = S.face([-9255.6, 5232.3], [-9248.4, 5237.7], [-9250, 5233]);
  const base = F.quad(2.6, 6.4, -1.5, 1.5);
  S.block(base);
  S.prism(base, -1, 0.6, PLINTH);
  F.box(3.1, 5.9, -1, 1, 0.6, 1.2, WHITE);
  for (const u of [4, 5]) F.box(u - 0.21, u + 0.21, -0.21, 0.21, 1.2, 15, WHITE);
  for (const h of [11.1, 11.9]) F.box(1.2, 7.8, -0.24, 0.24, h, h + 0.36, WHITE);
  for (const h of [4, 8]) F.box(4.2, 4.8, -0.12, 0.12, h, h + 0.18, IRON);
}

/** Surviving stretches on either side of the cross, following OSM ways 438290000 and 438289999.
 * The lengths of individual courses and their heights above the rocks are estimates. */
function konon(S) {
  for (const line of [[[-9318, 5186], [-9276, 5210], [-9259, 5219]], [[-9245, 5217], [-9234, 5202], [-9226, 5190], [-9215, 5174]]]) {
    for (let k = 1; k < line.length; k++) {
      const F = S.face(line[k - 1], line[k], [-9240, 5170]), n = Math.ceil(F.L / 4);
      for (let i = 0; i < n; i++) {
        const u = F.L * i / n, end = F.L * (i + 1) / n, floor = S.H(...F.at((u + end) / 2, 0)) - S.y;
        F.box(u, end, -1.1, 1.1, floor - 1, floor + (i % 3 ? 1.2 : 0.8), 0xb5a387, { pat: [ROUGH, 1.4, 0.4] });
      }
    }
    S.block(line, false);
  }
}

/** The conning tower in the museum garden, not the whole submarine (OSM node 2153973086,
 * Commons: Hellenic Maritime Museum frontyard.jpg). */
function papanikolis(S) {
  const F = S.face([-7810, 4767.5], [-7808, 4778.5], [-7820, 4773]), steel = 0x41494b;
  const hull = (a, b, w) => [F.at(a, 0), F.at(a + 1.4, -w), F.at(b - 1, -w), F.at(b, -0.55 * w), F.at(b, 0.55 * w), F.at(b - 1, w), F.at(a + 1.4, w)];
  const base = hull(0, F.L, 1.5);
  S.block(base);
  S.prism(base, -0.5, 0.5, PLINTH);
  S.prism(hull(0.3, F.L - 0.3, 1.2), 0.5, 2.9, steel);
  S.prism(hull(2, F.L - 0.5, 1.05), 2.9, 3.6, IRON);
  for (const u of [4, 6, 8]) F.box(u - 0.09, u + 0.09, -0.09, 0.09, 3.6, u === 6 ? 6.2 : 5, steel);
}

/** Name, where, the outlines it takes the place of, how many corners the first of those has, recipe, and from how far one sees it. */
const CHURCHES = [
  ['Άγιος Κωνσταντίνος και Ελένη Πειραιά', [-7580, 3622], ['w158221153'], 20, konstantinos, 1200],
  ['Άγιος Σπυρίδωνας Πειραιά', [-7943, 3619], ['w223289635'], 24, spyridon, 1500],
  ['Άγιος Διονύσιος Πειραιά', [-8651, 2872], ['w140759789'], 12, dionysios, 1200],
  ['Αγία Σοφία Πειραιά', [-7944, 2190], ['w89807923'], 24, sofia, 900],
  ['Άγιος Παύλος Πειραιά', [-7664, 3290], ['w267072353'], 18, pavlos, 700],
  ['Αγία Αικατερίνη Πειραιά', [-7389, 4475], ['w202627892'], 8, aikaterini, 600],
  ['Άγιος Νείλος', [-8696, 4631], ['w389946319'], 16, neilos, 900],
  ['Προφήτης Ηλίας Καστέλλας', [-6891, 3957], ['w393925593'], 14, ilias, 1500],
  ['Άγιος Χαράλαμπος Καστέλλας', [-6843, 4311], ['w270899703'], 6, charalampos, 500],
  ['Ελληνική Ευαγγελική Εκκλησία Πειραιά', [-7923, 3998], ['w267072445'], 8, evangeliki, 500],
  ['Αγία Παρασκευή Καλλίπολης', [-8750, 5107], ['w152301675'], 10, paraskevi, 900],
  ['Άγιος Ελευθέριος Καμινίων', [-6983, 2596], ['w279867525'], 26, eleftherios, 900],
  ['Άγιος Δημήτριος Νέου Φαλήρου', [-5827, 3026], ['w281543924'], 14, dimitrios, 700],
  ['Άγιος Ραφαήλ', [-8334, 4028], ['w389136484'], 6, rafail, 400],
  ['Άγιος Νικόλαος Πειραϊκής', [-9201, 5194], ['w212101210'], 11, nikolaki, 500],
  // the map has these five as plain boxes with a dome, by the same names: tools/pieces.mjs leaves those out
  ['Αγία Τριάς', [-7857, 3462], ['w820531439'], 55, triada, 1500],
  ['Άγιος Νικόλαος', [-8307, 4088], ['w721861746'], 21, nikolaos, 1500],
  ['Ιερός Ναός Ευαγγελίστριας', [-7120, 3436], ['w285484742'], 37, evangelistria, 1000],
  ['Άγιος Βασίλειος', [-8055, 5086], ['w271770947'], 35, vasileios, 1000],
  ['Ιερός Ναός Παναγίας Μυρτιδιώτισσας', [-6336, 3559], ['w273746031'], 22, myrtidiotissa, 900],
];
const HOUSES = [
  ['Βεάκειο Θέατρο', [-6896, 4070], ['w392385664'], 46, veakeio, 1200],
  ['Σταυρός Πειραϊκής', [-9252, 5235], [], 0, sailors, 1100],
  ['Κονώνεια Τείχη στον όρμο της Αφροδίτης', [-9250, 5200], [], 0, konon, 600],
  ['Πύργος υποβρυχίου Παπανικολής', [-7809, 4773], [], 0, papanikolis, 450],
  ['Σταθμός Ηλεκτρικού Πειραιά', [-8064, 3048], ['w393031770'], 17, terminus, 1500],
  ['Αποβάθρες Ηλεκτρικού Πειραιά', [-8033, 3040], ['r18305409', 'w203806207', 'w203806198'], 4, trainHall, 1200],
  ['Σιδηροδρομικός Σταθμός Πειραιά', [-8105, 2930], ['w203723546'], 12, railway, 1300],
  ['Αποβάθρες Προαστιακού Πειραιά', [-8062, 2906], ['w203723548'], 4, platforms, 1100],
  ['Jumbo Πειραιά', [-8045, 2860], ['w203723551'], 5, jumbo, 1200],
  ['Ναυτικό Απομαχικό Ταμείο', [-7920, 3420], ['w204025403'], 12, nat, 1200],
  ['Δημοτική Πινακοθήκη Πειραιά', [-7712, 3361], ['r3585199'], 26, gallery, 700],
  ['Αρχαιολογικό Μουσείο Πειραιά', [-7949, 4256], ['w203229817'], 8, museum, 700],
  ['Παλιό Αρχαιολογικό Μουσείο Πειραιά', [-7928, 4214], ['w203229827'], 4, oldMuseum, 500],
  ['Ναυτικό Μουσείο της Ελλάδος', [-7782, 4764], ['w388503977'], 45, maritime, 500],
  ['Εκθεσιακό Κέντρο ΟΛΠ', [-8466, 4126], ['w155603963'], 4, exhibition, 2000],
  ['Χατζηκυριάκειο', [-9029, 4320], ['r3614953'], 20, hatzikyriakeio, 1200],
  ['Πλατεία Κοραή', [-7700, 3650], [], 0, korai, 500],
  ['Ρολόι Πασαλιμανιού', [-7553, 4035], [], 0, clock, 500],
  ['Καμινάδες Δηλαβέρη', [-7606, 2180], [], 0, dilaveris, 1500],

  ['Εκπαιδευτήρια Αρχιμήδης', [-7743, 4001], ['w266925818'], 4, archimidis, 500],
  ['Σωτήρος 18', [-7813, 3709], ['w202234508'], 4, sotiros, 500],
  ['Μπουμπουλίνας 39', [-7667, 3910], ['w248872253'], 17, nursery, 500],
  ['Ακτή Μιαούλη 13', [-8023, 3668], ['w265306955'], 6, miaouli13, 700],
  ['Βασιλίσσης Σοφίας 116', [-7364, 3684], ['w265713426'], 10, vasSofias, 500],
  ['Γερμανική Σχολή Πειραιά', [-7731, 4058], ['w266416886'], 4, german, 500],
  ['Ίδρυμα Λασκαρίδη', [-7715, 4071], ['w266416914'], 12, laskaridi, 600],
  ['Β΄ Μεραρχίας 27', [-7699, 4031], ['w266876968'], 18, merarchias, 500],
  ['Καραΐσκου 153', [-7787, 3920], ['w266925804'], 10, karaiskou153, 500],
  ['Καραΐσκου 161', [-7842, 3999], ['w271912629'], 10, karaiskou161, 500],
  ['Μπουμπουλίνας 42', [-7681, 3935], ['w266925915'], 8, bouboulinas42, 500],
  ['Μέγαρο Ποτόγλου', [-8089, 3914], ['w267072435'], 4, potoglou, 600],
  ['Παλιό Δικαστικό Μέγαρο Πειραιά', [-8094, 4053], ['w267072437'], 6, court, 500],
  ['Εκπαιδευτήρια Μπαχλιτζανάκη', [-7233, 4375], ['w270899651'], 16, bachlitzanaki, 600],
  ['Μακαρέζιο Κληροδότημα', [-7252, 4404], ['w271032109'], 4, makarezio, 600],
  ['ΠΙΚΠΑ Πειραιά', [-7329, 4505], ['w271032125'], 6, pikpa, 600],
  ['Οικία Πατσιάδου', [-7343, 4521], ['r5709034'], 8, patsiadou, 700],
  ['Μέγαρο Μεταξά', [-7418, 3840], ['w202233367'], 10, metaxa, 700],
  ['21ο Δημοτικό Σχολείο Πειραιά', [-7312, 3738], ['w203447151'], 8, school21, 500],
  ['Όμιλος Ερετών', [-7770, 4228], ['w203054711'], 4, rowers, 600],
  ['Παλιό Τελωνείο Πειραιά', [-8311, 3993], ['w155603965'], 4, customs, 600],
  ['Αποθήκες Τελωνείου Πειραιά', [-8316, 4151], ['w271122936'], 4, stores, 500],
  ['Ταμείο Εργατών Μετάλλου', [-7715, 3505], ['w158214703'], 4, metalworkers, 600],
  ['Μέγαρο Βάττη', [-8036, 3690], ['w265448040'], 26, vatti, 900],
  ['Μέγαρο Καλλιμανόπουλου', [-8180, 3896], ['w265563711'], 6, kallimanopoulos, 900],
  ['Οικία Τζιβανιώτη', [-7348, 4284], ['w270899306'], 14, kastraki, 500],
  ['Piraeus Theoxenia', [-7683, 3316], ['w267072346'], 8, theoxenia, 800],
  ['Hotel Savoy', [-8138, 4296], ['w269118514'], 12, savoy, 800],
  ['Hotel Anita', [-7647, 3319], ['w267269672'], 4, anita, 500],
];
export const PIRAEUS = [[CHURCHES, Infinity], [HOUSES, 1.6]].flatMap(([rows, most]) => rows.map(([name, at, ids, corners, recipe, seen]) => [name, at, ids, based(name, corners, recipe, most), seen]));
