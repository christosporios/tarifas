// Γρηγορίου Λαμπράκη in Piraeus, six houses on the west side, across from the tram: the offices with the painted wall of Venetsanos, Pet City at the corner of Πύλης, two old fronts side by side, the white house of the Piraeus Club and the yellow old house at the corner further south.
// Drawn by eye from Mapillary pictures of October 2018, looking up the street and from the car's side: 956771948485884, 522187812113784, 3950199268382500, 468985717719110, 496890544798239, 840252563510962, 841291479809109, 519134796109884, 1146866385830822, 960790764672337,
// 1109801592834652 and 969701713845074. Nothing was straightened: widths are scaled so that each front fills the map's wall, heights go by the doors and the neighbours. Trees and cars hide much of the ground floors of the old houses.
// The backs are in no photograph.
import { BIG, CLOTHES, OFFICE, SMALL, entrance, ground, says } from './draw.js';

const AT = [-7190, 3470], many = (n, f) => Array.from({ length: n }, (_, k) => f(k));
/** Corners as the map has them, seen from AT; the lists were noted from another point. */
const corners = ([x0, z0], list) => list.map(([x, z, sort]) => [+(x + x0 - AT[0]).toFixed(1), +(z + z0 - AT[1]).toFixed(1), sort]);
const box = (g, col, x, y, w, h) => ((g.fillStyle = col), g.fillRect(x, y, w, h));
/** Two leaves of slats in a frame. */
const shutters = (frame, col, dark) => (g, w, h) => { ground(g, w, h, frame); for (const x of [5, w / 2 + 1]) { box(g, col, x, 5, w / 2 - 6, h - 10); for (let y = 9; y < h - 8; y += 6) box(g, dark, x + 3, y, w / 2 - 12, 2); } };
const roller = (col, dark) => (g, w, h) => { ground(g, w, h, '#d9d2bd'); box(g, col, 5, 5, w - 10, h - 10); for (let y = 8; y < h - 6; y += 5) box(g, dark, 5, y, w - 10, 1.6); };
const sash = (frame, a, b) => (g, w, h) => { ground(g, w, h, frame); const p = (w - 6) / 2; for (let k = 0; k < 2; k++) { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, a), f.addColorStop(1, b), (g.fillStyle = f), g.fillRect(5 + k * p, 6, p - 4, h * 0.26), g.fillRect(5 + k * p, h * 0.26 + 11, p - 4, h * 0.74 - 17); } };

// --- the offices of Venetsanos: ledges of concrete, windows between fins, and a blank wall with their name towards the car park ---
const RAW = 0xb9b5a6, WHITE = 0xd6d6cc, G1 = 6.6, F1 = 3.2, TOP1 = G1 + 6 * F1, L1 = 28.33;
const strip = (g, w, h) => { ground(g, w, h, '#2b2a28'); for (let k = 0; k < 24; k++) { const x = (w * k) / 24; box(g, k % 5 === 2 ? '#8d8f88' : k % 3 ? '#4a4d4c' : '#6a6d69', x + 3, 4, w / 24 - 5, h - 8); } };
const offices = {
  name: 'lampraki-dytika venetsanos', at: AT, seed: 20558, levels: 7, gf: G1, fh: F1, back: 0, first: 99, paint: RAW, worn: 0.35,
  ring: corners([-6990, 3130], [[-3.6, 16.8, 1], [-16.8, 7.5, 2], [-0.4, -15.6, 0], [12.8, -6.3, 1]]), frames: { E: { wall: 3 }, S: { wall: 0 } }, storeys: { 3: [[L1, 'blind']], 0: [[16.11, 'blind']] },
  plain: [['E', 0, null, -0.8, G1, 0, 0x3a3936], ['S', 0, null, -0.8, TOP1, 0.02, WHITE]],
  panes: [...many(6, (k) => ['E', 0.6 + k * 4.68, 4.3 + k * 4.68, 0.1, 2.9, 0.04, BIG, k % 2 ? SMALL : OFFICE, k + 1]), ...many(6, (k) => ['E', 0.6 + k * 4.68, 4.3 + k * 4.68, 3.5, 5.7, 0.04, BIG, OFFICE, k + 6])],
  boxes: [
    ...many(7, (k) => ['E', Math.min(k * 4.68, L1 - 0.55), Math.min(k * 4.68, L1 - 0.55) + 0.55, -0.8, G1 - 0.3, 0, 0.5, RAW]), ['E', 0, L1, 2.95, 3.45, 0, 0.35, 0xb3ab8a],
    ...many(7, (k) => ['E', 0, L1, G1 + k * F1 - 0.3, G1 + k * F1 + 0.25, 0, k ? 1 : 1.7, 0xc4c0b1]), ...many(6, (k) => ['E', 0, L1, G1 + k * F1 + 0.25, G1 + k * F1 + 0.85, 0, 0.45, RAW]),
    ...many(13, (k) => ['E', Math.min(k * 2.34, L1 - 0.22), Math.min(k * 2.34, L1 - 0.22) + 0.22, G1, TOP1, 0, 0.75, 0xc4c0b1]),
    ['S', 0.6, 12.5, TOP1, TOP1 + 1.9, -3, 0, WHITE],
  ],
  boards: [...many(6, (k) => ['E', 0.1, L1 - 0.1, G1 + k * F1 + 0.86, G1 + k * F1 + 2.85, 0.06, 'strip']), ['S', 0.3, 15.9, 18.9, 23.3, 0.06, 'name'], ['E', 21.5, 24, 1.9, 4.2, 0.62, 'sale']],
  pictures: {
    strip: [900, 64, strip],
    name: [640, 180, (g, w, h) => { ground(g, w, h, '#214a8a'), g.save(), g.transform(1, 0, -0.14, 1, 18, 0), says(g, 'VENETSANOS', w * 0.5, h * 0.36, w * 0.88, 'plain', h * 0.5, '#f2f3f0', 900), g.restore(), says(g, 'κτηματικη', w * 0.4, h * 0.77, w * 0.6, 'comic', h * 0.34, '#d9763a', 800); }],
    sale: [120, 110, (g, w, h) => { ground(g, w, h, '#e4e2da'), says(g, 'ΕΝΟΙΚΙΑΖΕΤΑΙ', w * 0.5, h * 0.5, w * 0.9, 'plain', h * 0.2, '#2f3236', 800); }],
  },
};

// --- Pet City: two storeys of flats over a tall shop, round at the corner ---
const SAND = 0xcfc3a0, TEAL = 0x1f7f76, DEEP = 0x17524f, G2 = 5.6, F2 = 3.1, TOP2 = G2 + 2 * F2, L2 = 15.02, ROUND = ['a', 'b', 'c', 'd', 'e'], BEND = [['E', 6.3, L2], ...ROUND.map((f) => [f, 0, 1.08]), ['N', 0, 9]];
const pets = {
  name: 'lampraki-dytika pets', at: AT, seed: 15939, levels: 3, gf: G2, fh: F2, back: 0, first: 99, paint: SAND, worn: 0.3,
  ring: [[37.8, -116.7, 2], [43.5, -125.2, 2], [40.4, -127.3, 0], [45.6, -134.8, 1], [57.1, -126.9, 1], [57.7, -126, 1], [57.9, -124.9, 1], [57.8, -123.8, 1], [57.4, -122.9, 1], [56.6, -122.1, 1], [48.3, -109.6, 0]],
  frames: { E: { wall: 9 }, e: { wall: 4 }, d: { wall: 5 }, c: { wall: 6 }, b: { wall: 7 }, a: { wall: 8 }, N: { wall: 3 } }, storeys: { 9: [[L2, 'blind']], 3: [[14.01, 'blind']], ...Object.fromEntries([[4, 1.08], [5, 1.12], [6, 1.1], [7, 0.98], [8, 1.13]].map(([k, l]) => [k, [[l, 'blind']]])) },
  plain: [['E', 0, 6.1, -0.8, G2, 0, 0xd5d3cb], ['E', 6.1, null, -0.8, G2, 0, DEEP], ...[...ROUND, 'N'].map((f) => [f, 0, null, -0.8, G2, 0, DEEP])],
  panes: [
    ['E', 0.9, 3, 0.1, 3.7, 0.04, BIG, CLOTHES, 1], ['E', 3.8, 5.6, 0.1, 3.7, 0.04, BIG, CLOTHES, 1], ['E', 6.7, 10.2, 0.3, 2.7, 0.04, BIG, SMALL, 2], ['E', 10.8, 14.4, 0.3, 2.7, 0.04, BIG, SMALL, 2], ['E', 6.7, 10.2, 3.1, 4, 0.04, BIG, SMALL, 3], ['E', 10.8, 14.4, 3.1, 4, 0.04, BIG, SMALL, 3],
    ...ROUND.map((f) => [f, 0.06, 1.02, 0.1, 2.7, 0.04, BIG, SMALL, 2]), ['N', 0.4, 4, 0.3, 2.7, 0.04, BIG, SMALL, 2], ['N', 4.6, 8.4, 0.3, 2.7, 0.04, BIG, SMALL, 2], ...entrance('N', 10, 11.4, 2.8, { wood: 0x5d5047, jamb: 0xb9ae96, glass: 0.2 }).panes,
  ],
  boxes: [
    ...entrance('N', 10, 11.4, 2.8, { wood: 0x5d5047, jamb: 0xb9ae96, glass: 0.2 }).boxes, ...[6.15, 10.25, 14.45].map((u) => ['E', u, u + 0.5, -0.8, 4.1, 0, 0.16, TEAL]), ['E', 0, 0.8, -0.6, 0.9, 0, 0.05, 0xeceae4], ['E', 5.3, 6.1, -0.6, 1.2, 0, 0.05, 0xeceae4], ['E', 3, 3.8, 3, 3.6, 0, 0.35, 0xe4e3de],
    ...BEND.flatMap(([f, a, z]) => [[f, a, z, 2.7, 3.1, 0, 0.14, TEAL], [f, a - 0.02, z + 0.02, 4.1, G2 - 0.15, 0, 1.05, TEAL], [f, a - 0.02, z + 0.02, G2 - 0.15, G2, 0, 1.15, 0xe3d9b8]]),
    // the slabs of the balconies, and the thin dark eaves
    ['E', 0, 6.3, G2 - 0.25, G2, 0, 1.15, 0xd9d3c0], ['E', 0, 8.6, G2 + F2 - 0.22, G2 + F2, 0, 1.1, 0xd9d3c0], ...ROUND.map((f) => [f, -0.02, 1.1, G2 + F2 - 0.22, G2 + F2, 0, 1.1, 0xd9d3c0]), ['E', 11.8, L2, G2 + F2 - 0.22, G2 + F2, 0, 1.1, 0xd9d3c0], ['N', 0, 3, G2 + F2 - 0.22, G2 + F2, 0, 1.1, 0xd9d3c0],
    ...[['E', L2], ...ROUND.map((f) => [f, 1.08]), ['N', 14.01]].flatMap(([f, l]) => [[f, -0.05, l + 0.05, TOP2 - 0.06, TOP2 + 0.14, 0, 0.9, 0x55493f], [f, 0, l, TOP2 + 0.14, TOP2 + 0.5, -0.4, 0, SAND]]),
  ],
  rails: [['E', 0.05, 6.2, G2, 0.95, 1.1, 'bars', 0xd8d6cc], ['E', 0.05, 8.55, G2 + F2, 0.95, 1.05, 'bars', 0xc9c6bb], ['E', 11.85, L2, G2 + F2, 0.95, 1.05, 'bars', 0x3f4244], ...ROUND.map((f) => [f, 0, 1.08, G2 + F2, 0.95, 1.05, 'bars', 0x3f4244]), ['N', 0, 2.95, G2 + F2, 0.95, 1.05, 'bars', 0x3f4244]],
  cloths: [['E', 0.6, 6, 4.75, 1.1, 0.5, 0xd8d0b4], ['E', 12, L2, TOP2 - 0.25, 1, 1, 0xb3a98f]],
  boards: [
    ...[1.6, 4.2, 7.3, 10.2, 13].flatMap((m) => [['E', m - 0.65, m + 0.65, G2 + 0.75, G2 + 2.35, 0.05, 'roller'], ['E', m - 0.65, m + 0.65, G2 + F2 + (m < 8 ? 0.05 : 0.75), G2 + F2 + 2.35, 0.05, 'roller']]), ...[2, 5.5, 9, 12.3].flatMap((m) => [0, 1].map((k) => ['N', m - 0.6, m + 0.6, G2 + k * F2 + 0.75, G2 + k * F2 + 2.35, 0.05, 'roller'])), ['c', 0.1, 0.98, G2 + F2 + 0.05, G2 + F2 + 2.35, 0.05, 'roller'],
    ['E', 6.4, 14.9, 4.15, G2 - 0.18, 1.08, 'goods', 0.15], ['N', 0.6, 8.6, 4.15, G2 - 0.18, 1.08, 'goods', 0.15], ['b', 0.04, 1.04, 4.15, G2 - 0.18, 1.08, 'pet', 0.15], ['c', 0.04, 1.04, 4.15, G2 - 0.18, 1.08, 'city', 0.15], ['E', 7, 9.9, 2.72, 3.08, 0.17, 'small', 0.1], ['E', 11.2, 14.2, 2.72, 3.08, 0.17, 'small', 0.1], ['E', 3.95, 5.45, 3.05, 3.6, 0.07, 'status'],
  ],
  pictures: {
    roller: [70, 86, roller('#6d5443', '#58432f')],
    goods: [560, 84, (g, w, h) => { ground(g, w, h, '#23877d'), box(g, '#dcc36a', 0, 0, w, 3), box(g, '#dcc36a', 0, h - 3, w, 3); for (const [t, x, y, m] of [['• ΜΙΚΡΑ ΖΩΑ', 0.3, 0.3, 0.32], ['• ΕΝΥΔΡΕΙΑ', 0.7, 0.3, 0.3], ['• ΩΔΙΚΑ ΠΤΗΝΑ', 0.32, 0.72, 0.36], ['• ΤΡΟΠΙΚΑ ΨΑΡΙΑ', 0.74, 0.72, 0.42]]) says(g, t, w * x, h * y, w * m, 'plain', h * 0.32, '#e6d489', 800); }],
    pet: [84, 100, (g, w, h) => { ground(g, w, h, '#23877d'), says(g, 'Pet', w * 0.5, h * 0.5, w * 0.86, 'comic', h * 0.5, '#e6c95a', 800); }], city: [84, 100, (g, w, h) => { ground(g, w, h, '#23877d'), says(g, 'City', w * 0.5, h * 0.5, w * 0.9, 'comic', h * 0.5, '#e6c95a', 800); }],
    small: [240, 32, (g, w, h) => { ground(g, w, h, '#17524f'), says(g, 'Pet City', w * 0.5, h * 0.52, w * 0.7, 'slab', h * 0.8, '#e0c15a', 800); }], status: [120, 44, (g, w, h) => { ground(g, w, h, '#56616b'), says(g, 'STATUS', w * 0.5, h * 0.5, w * 0.84, 'didot', h * 0.56, '#dfe3e6'); }],
  },
  glows: [['E', 10.5, 1.6, 4.5, 3, 2.2, 1.7], ['E', 3, 1.6, 2.5, 2, 1.8, 1.3]],
};

// --- a cream front of two storeys with a terrace on it, behind an iron railing on a deep slab ---
const CREAM = 0xd8d0b2, G3 = 4, F3 = 3.4, L3 = 10.77;
const terrace = {
  name: 'lampraki-dytika terrace', at: AT, seed: 22783, levels: 2, gf: G3, fh: F3, back: 0, first: 99, paint: CREAM, worn: 0.35,
  ring: [[-34.5, 11.7, 0], [-44.6, 4.9, 2], [-38.6, -4, 0], [-28.5, 2.8, 1]], frames: { E: { wall: 3 } }, storeys: { 3: [[L3, 'blind']] },
  plain: [['E', 0, null, -0.8, G3, 0, CREAM]],
  panes: [['E', 0.8, 3.6, 0.1, 2.9, 0.04, BIG, SMALL, 1], ['E', 7.2, 10, 0.1, 2.9, 0.04, BIG, CLOTHES, 2], ...entrance('E', 4.7, 6.1, 3, { wood: 0x5b4a3c, jamb: 0xb9b09a }).panes],
  boxes: [...entrance('E', 4.7, 6.1, 3, { wood: 0x5b4a3c, jamb: 0xb9b09a }).boxes, ['E', 0, L3, G3 - 0.35, G3 - 0.1, 0, 0.18, 0xe6e0c9], ['E', -0.05, L3 + 0.05, G3 + F3 - 0.3, G3 + F3, 0, 1.25, 0xc9c2a6], ['E', 0, L3, G3 + F3 - 0.5, G3 + F3 - 0.3, 0, 0.3, 0xe6e0c9], ...[1, 4, 6.6, 9.6].map((u) => ['E', u, u + 0.25, G3 + F3 - 0.9, G3 + F3 - 0.3, 0, 0.8, 0xc9c2a6])],
  rails: [['E', 0, L3, G3 + F3, 1, 1.2, 'ornate', 0x2c302f]],
  boards: [...[2.2, 5.4, 8.6].map((m) => ['E', m - 0.6, m + 0.6, G3 + 0.4, G3 + 2.45, 0.05, 'green']), ['E', 0.65, 3.75, 2.95, 3.62, 0.08, 'ink', 0.15]], // the map has this shop here, the picture is that of its sign in 2018
  pictures: { ink: [240, 52, (g, w, h) => { ground(g, w, h, '#e8d938'), says(g, 'roll', w * 0.3, h * 0.5, w * 0.26, 'soft', h * 0.6, '#2e2c28', 800), says(g, 'ink', w * 0.6, h * 0.5, w * 0.26, 'soft', h * 0.78, '#c42430', 800); }], green: [70, 120, shutters('#ded8c4', '#5a6a58', '#404d40')] },
};
// --- its neighbour of about 1920, pale green, with small balconies and a parapet of little columns ---
const GREEN = 0xd3d6a9, EDGE = 0xe3e3c8, G4 = 4.4, F4 = 3.6, TOP4 = G4 + 2 * F4, L4 = 8.02;
const pistachio = {
  name: 'lampraki-dytika pistachio', at: AT, seed: 22914, levels: 3, gf: G4, fh: F4, back: 0, first: 99, paint: GREEN, worn: 0.25,
  ring: [[-28.5, 2.8, 0], [-41.2, -5.8, 2], [-37.5, -11.2, 2], [-34.4, -9.1, 2], [-33.6, -10.3, 0], [-24, -3.8, 1]], frames: { E: { wall: 5 } }, storeys: { 5: [[L4, 'blind']] },
  plain: [['E', 0, null, -0.8, G4, 0, GREEN]],
  panes: [['E', 0.6, 2.7, 0.1, 3, 0.04, BIG, SMALL, 1], ['E', 5.3, 7.4, 0.1, 3, 0.04, BIG, SMALL, 2], ...entrance('E', 3.3, 4.7, 3.2, { wood: 0x4c4036, jamb: EDGE }).panes],
  boxes: [
    ...entrance('E', 3.3, 4.7, 3.2, { wood: 0x4c4036, jamb: EDGE }).boxes, ['E', 0, L4, G4 - 0.3, G4, 0, 0.2, EDGE], ['E', 0, L4, G4 + F4 - 0.2, G4 + F4, 0, 0.14, EDGE], ['E', -0.05, L4 + 0.05, TOP4 - 0.35, TOP4, 0, 0.45, EDGE], ...many(16, (k) => ['E', 0.15 + k * 0.5, 0.35 + k * 0.5, TOP4 - 0.6, TOP4 - 0.35, 0, 0.3, EDGE]),
    ['E', 0, L4, TOP4 + 0.85, TOP4 + 1.05, -0.4, 0.05, EDGE], ...many(17, (k) => ['E', 0.1 + k * 0.48, 0.28 + k * 0.48, TOP4, TOP4 + 0.85, -0.3, -0.08, EDGE]), ...[0, 3.8, 7.6].map((u) => ['E', u, u + 0.42, TOP4, TOP4 + 1.2, -0.4, 0.08, EDGE]),
    ...[2.1, 5.9].flatMap((m) => [G4, G4 + F4].flatMap((y) => [['E', m - 0.85, m - 0.65, y, y + 2.75, 0, 0.1, EDGE], ['E', m + 0.65, m + 0.85, y, y + 2.75, 0, 0.1, EDGE], ['E', m - 0.95, m + 0.95, y + 2.75, y + 2.95, 0, 0.24, EDGE], ['E', m - 1.15, m + 1.15, y - 0.18, y, 0, 0.8, EDGE]])),
  ],
  rails: [2.1, 5.9].flatMap((m) => [G4, G4 + F4].map((y) => ['E', m - 1.1, m + 1.1, y, 0.95, 0.75, 'ornate', 0x3a3f40])),
  boards: [2.1, 5.9].flatMap((m) => [G4, G4 + F4].map((y) => ['E', m - 0.65, m + 0.65, y + 0.03, y + 2.75, 0.05, 'brown'])),
  pictures: { brown: [70, 146, shutters('#e3e3c8', '#5b4a44', '#40332f')] },
};

// --- the white house of the Piraeus Club: red shutters, a red line round it, a low roof of tiles ---
const LIME = 0xe6e6e1, RED = 0x9c1f27, G5 = 3.7, F5 = 3.7, TOP5 = G5 + F5, E5 = 10.14, S5 = 12.87;
const club = {
  name: 'lampraki-dytika club', at: AT, seed: 22810, style: 1, levels: 2, gf: G5, fh: F5, back: 0, first: 99, paint: LIME, worn: 0.15,
  ring: corners([-7240, 3500], [[1.9, 1.8, 1], [-3.8, 10.2, 1], [-14.5, 3.1, 2], [-8.9, -5.3, 0]]), frames: { E: { wall: 0 }, S: { wall: 1 } }, storeys: { 0: [[E5, 'blind']], 1: [[S5, 'blind']] },
  plain: [['E', 0, null, -0.8, G5, 0, LIME], ['S', 0, null, -0.8, G5, 0, LIME]],
  panes: [['E', 0.7, 1.9, 0, 2.3, 0.04, BIG, SMALL, 1], ['E', 3.9, 5.4, 0.7, 2.3, 0.04, BIG, SMALL, 1], ['S', 6.6, 9.9, 0, 2.5, 0.04, BIG, SMALL, 2]],
  boxes: [
    ...[['E', E5], ['S', S5]].flatMap(([f, l]) => [[f, -0.02, l + 0.02, G5 - 0.3, G5 - 0.08, 0, 0.08, RED], [f, -0.35, l + 0.35, TOP5 - 0.05, TOP5 + 0.13, 0, 0.5, 0x5a4a40]]),
    ['E', 7.4, 9, 0.2, 1.5, 0, 0.03, 0x2a2624], ['S', 6.4, 10.1, 2.55, 2.75, 0, 0.8, 0x45403c],
    ...[[4.9], [8.4]].flatMap(([m]) => [['E', m - 0.75, m + 0.75, G5 + 0.62, G5 + 0.74, 0, 0.12, 0xd4d3cc]]), ...[6.2, 10.6].map((m) => ['S', m - 0.8, m + 0.8, G5 + 0.62, G5 + 0.74, 0, 0.12, 0xd4d3cc]),
  ],
  boards: [
    ...[4.9, 8.4].map((m) => ['E', m - 0.65, m + 0.65, G5 + 0.74, G5 + 2.85, 0.06, 'red']), ...[1.8, 6.2, 10.6].map((m) => ['S', m - 0.7, m + 0.7, G5 + 0.74, G5 + 2.85, 0.06, 'red']),
    ['S', 3.2, 12.3, G5 + 2.95, TOP5 - 0.12, 0.05, 'club'], ['E', 0.6, 9.6, G5 + 2.95, TOP5 - 0.12, 0.05, 'club'], ['E', 0.55, 3.1, 2.35, 3.15, 0.07, 'repairs'], ['S', 10.7, 12.5, 0.7, 2.7, 0.05, 'service'],
  ],
  pictures: {
    red: [70, 106, shutters('#8a1a22', '#a8242c', '#741219')],
    club: [520, 38, (g, w, h) => { ground(g, w, h, '#e6e6e1'), says(g, 'Piraeus Club', w * 0.5, h * 0.52, w * 0.62, 'didot', h * 0.96, '#54262b', 800); }],
    repairs: [180, 56, (g, w, h) => { ground(g, w, h, '#efeee8'), says(g, 'ΕΠΙΣΚΕΥΕΣ', w * 0.5, h * 0.32, w * 0.9, 'plain', h * 0.44, '#c22a2a', 800), says(g, 'ΤΗΛΕΟΡΑΣΕΩΝ', w * 0.5, h * 0.76, w * 0.8, 'plain', h * 0.28, '#2f3236', 800); }],
    service: [110, 122, (g, w, h) => { ground(g, w, h, '#e6e6e1'), says(g, 'SERVICE', w * 0.5, h * 0.18, w * 0.9, 'slab', h * 0.2, '#3b3f46', 800), says(g, 'TV', w * 0.5, h * 0.45, w * 0.5, 'slab', h * 0.2, '#3b3f46', 800); }],
  },
};

// --- the yellow old house across from «Παλόγλου»: high windows in white frames, a balcony in the middle, tiles standing along the edge ---
const OCHRE = 0xd9cd9a, PALE = 0xe6dfc4, G6 = 4.9, F6 = 4.6, TOP6 = G6 + F6, E6 = 13.33, N6 = 16.51;
const windows6 = [['E', [2, 6.65, 11.3]], ['N', [2.2, 6.2, 10.2, 14.2]]];
const ochre = {
  name: 'lampraki-dytika ochre', at: AT, seed: 20788, style: 5, levels: 2, gf: G6, fh: F6, back: 0, first: 99, paint: OCHRE, worn: 0.45,
  ring: corners([-7330, 3650], [[15.6, -35.9, 1], [8.1, -24.9, 2], [-3.8, -33, 2], [-0.1, -38.3, 2], [-1.9, -39.5, 0], [2, -45.2, 1]]), frames: { E: { wall: 0 }, N: { wall: 5 } }, storeys: { 0: [[E6, 'blind']], 5: [[N6, 'blind']] },
  plain: [['E', 0, null, -0.8, G6, 0, OCHRE], ['N', 0, null, -0.8, G6, 0, OCHRE]],
  panes: [...entrance('E', 0.5, 1.9, 3.1, { wood: 0x5a4a3a, jamb: PALE }).panes],
  boxes: [
    ...entrance('E', 0.5, 1.9, 3.1, { wood: 0x5a4a3a, jamb: PALE }).boxes, ['E', 2.2, E6, -0.8, 1.3, 0, 0.12, 0xb5ab8a], ['N', 0, N6, -0.8, 1.3, 0, 0.12, 0xb5ab8a],
    ...[['E', E6], ['N', N6]].flatMap(([f, l]) => [[f, 0, l, G6 - 0.3, G6 - 0.05, 0, 0.16, PALE], [f, -0.05, l + 0.05, TOP6 - 0.75, TOP6 - 0.6, 0, 0.12, PALE], [f, -0.2, l + 0.2, TOP6 - 0.2, TOP6 + 0.08, 0, 0.5, PALE], ...many(Math.floor(l / 0.42), (k) => [f, 0.1 + k * 0.42, 0.34 + k * 0.42, TOP6 + 0.08, TOP6 + 0.32, 0.3, 0.48, 0x7a4438]), [f, 0, 0.5, G6, TOP6 - 0.6, 0, 0.12, PALE], [f, l - 0.5, l, G6, TOP6 - 0.6, 0, 0.12, PALE]]),
    ...windows6.flatMap(([f, ms]) => ms.flatMap((m) => [[f, m - 0.85, m - 0.62, G6 + 0.3, G6 + 3.2, 0, 0.12, PALE], [f, m + 0.62, m + 0.85, G6 + 0.3, G6 + 3.2, 0, 0.12, PALE], [f, m - 1.05, m + 1.05, G6 + 3.2, G6 + 3.45, 0, 0.36, PALE]])),
    ...[4.6, 8.3, 11.6].map((m) => ['E', m - 0.45, m + 0.45, 0.2, 0.9, 0, 0.14, 0x2f2c28]), ['E', 4.6, 8.7, G6 - 0.05, G6 + 0.13, 0, 1, PALE], ['E', 4.9, 5.15, G6 - 0.65, G6 - 0.05, 0, 0.7, PALE], ['E', 8.15, 8.4, G6 - 0.65, G6 - 0.05, 0, 0.7, PALE],
  ],
  rails: [['E', 4.65, 8.65, G6 + 0.13, 1, 0.95, 'ornate', 0x2a2d2c]],
  boards: [...windows6.flatMap(([f, ms]) => ms.flatMap((m) => [[f, m - 0.62, m + 0.62, G6 + (f === 'E' && m > 4 && m < 9 ? 0.15 : 0.5), G6 + 3.2, 0.05, m === 6.65 ? 'open' : 'shut'], ...(f === 'E' && m < 3 ? [] : [[f, m - 0.6, m + 0.6, 1.7, 4, 0.05, 'shut']])]))],
  pictures: { shut: [70, 150, shutters('#e6dfc4', '#7c705c', '#5d5344')], open: [70, 150, sash('#d9d2ba', '#7f8b8b', '#3f4a4c')] },
};
/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '-10_39': { 20558: offices }, '-11_40': { 15939: pets, 22783: terrace, 22914: pistachio }, '-11_41': { 22810: club }, '-12_41': { 20788: ochre } };
