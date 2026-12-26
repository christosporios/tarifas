// What floats before the sea front of Thessaloniki: the ships that wait at anchor in the gulf, all with their bows to the wind, and the boats at the White Tower that take
// people for a drink round the bay. Kinds and sizes are those of the real ones; the names are nobody's. Same words as in ../seaside.mjs: u from the stern, v to starboard.
import { GLASS, SLOTS, WHITE, circle, range } from '../site.mjs';
import { LEVEL } from '../../src/cities/thessaloniki/seafront-plan.js';
import { cabin, freighter, round, ship } from '../seaside.mjs';
import { lerp } from './shapes.mjs';
import { BRONZE, limb } from './statues.mjs';

const OAK = 0x6b4224, DARK = 0x3d2616, DECK = 0xa98a60, SAIL = 0xe9e0cc, GOLD = 0xd0a548, BULB = 0xffe2a8, NIGHT = 0x1c262d, RUST = 0x8a332b;
const LAMP = { flood: 1.4 };

// ---------------------------------------------------------------- at anchor
/** A tanker: a long low deck full of pipes, her house far behind. */
const tanker = (stern, bow, beam, paint) => (S) => {
  const V = ship(S, stern, bow, beam, 0.05, BLUFF), { L, F, hull, drum } = V, w = beam / 2;
  S.prism(hull(0.1), 0, 3.4, RUST), S.prism(hull(), 3.4, 9.6, paint, { roof: 0x6f4a3c }), S.prism(hull(0, 0.88), 9.6, 12, paint, { roof: 0x6f4a3c });
  F.box(L * 0.2, L * 0.9, -0.9, 0.9, 10.2, 11.6, 0x9a9d96), F.box(L * 0.53, L * 0.56, -w * 0.9, w * 0.9, 10, 12.2, 0x9a9d96);
  for (const v of [-2.6, 2.6]) F.box(L * 0.22, L * 0.86, v - 0.3, v + 0.3, 10, 10.6, 0xb4b0a2);
  for (const v of [-1, 1]) drum(L * 0.545, v * 3.4, 0.5, 10, 20, 0xd8d4c4, {}, 8);
  house(V, L * 0.05, L * 0.15, w, 9.6, 5, paint);
};
/** A small container ship with her boxes piled up, no two rows alike. */
const boxes = (stern, bow, beam, paint) => (S) => {
  const V = ship(S, stern, bow, beam, 0.05, BLUFF), { L, F, hull } = V, w = beam / 2, cols = [0xa33a2e, 0x2f5c86, 0xd0cdc4, 0x3b6e55, 0xc27a33, 0x7c8388];
  S.prism(hull(0.1), 0, 3, RUST), S.prism(hull(), 3, 9.4, paint, { roof: 0x54605a }), S.prism(hull(0, 0.86), 9.4, 12.4, paint, { roof: 0x54605a });
  for (let k = 0; k < 9; k++) for (const s of [-1, 0, 1]) {
    const u = L * (0.2 + 0.074 * k), high = 1 + ((k * 7 + s * 3 + 9) % 4);
    for (let h = 0; h < high; h++) F.box(u, u + 12.2, s * w * 0.62 - w * 0.3, s * w * 0.62 + w * 0.3, 10 + h * 2.6, 12.56 + h * 2.6, cols[(k * 5 + h * 3 + s + 7) % 6], { pat: [SLOTS, 0.6, 2.6], from: 10 + h * 2.6 });
  }
  house(V, L * 0.06, L * 0.15, w, 9.4, 6, paint);
};
const BLUFF = [[0, 0.9], [0.06, 1], [0.8, 1], [0.89, 0.84], [0.95, 0.5], [0.99, 0.16], [1, 0.05]];
/** The white house of a merchant ship: floors with their windows lit, the bridge from side to side, funnel and mast. */
function house(V, u0, u1, w, y, floors, funnel) {
  const top = y + floors * 2.8, lit = { pat: [GLASS, 2.2, 2.8], lit: 0.75, flood: 0.7 };
  cabin(V, u0, u1, w * 0.8, y, top, WHITE, lit);
  for (let f = 1; f <= floors; f++) V.F.box(u0 - 0.6, u1 + 0.5, -w * 0.88, w * 0.88, y + f * 2.8 - 0.2, y + f * 2.8, WHITE);
  cabin(V, u0 + 3, u1 + 0.4, w * 0.98, top, top + 3, WHITE, { flood: 0.7 }), cabin(V, u0 + 3.4, u1 + 0.5, w * 0.985, top + 1.1, top + 2.3, NIGHT);
  V.F.box(u0 - 5, u0 - 1, -2, 2, y, top + 3.4, funnel), V.F.box(u0 - 5, u0 - 1, -2.05, 2.05, top + 3.4, top + 4.6, 0x26292b);
  V.drum(u1 - 4, 0, 0.3, top + 3, top + 10, WHITE, {}, 6), V.line(u1 - 4, -2.4, top + 7, u1 - 4, 2.4, top + 7, 0.2, WHITE);
}

// ---------------------------------------------------------------- at the quay by the White Tower
/** A hull with a round belly and a deck that rises towards both ends. rows: [how far along, half its width, how high]. cols: planks, the band under the rail, the deck. */
function planked({ F }, S, L, rows, [plank, band, deck], deep = 0.8) {
  const at = (u, v, y) => { const [x, z] = F.at(u, v); return [x, y, z]; };
  S.skin(rows.map(([t, w, h]) => [[-w, h], [-w * 1.03, h * 0.72], [-w * 0.98, h * 0.4], [-w * 0.7, 0], [0, -deep], [w * 0.7, 0], [w * 0.98, h * 0.4], [w * 1.03, h * 0.72], [w, h]].map(([v, y]) => at(L * t + (y / 3) * (t > 0.97 ? 0.9 : t < 0.03 ? -0.5 : 0), v, y))), [band, plank, plank, plank, plank, plank, plank, band, deck], { flood: 0.4, whole: true });
}
/** The rail along both sides of the deck, on posts. */
function railed({ F }, L, rows, t0, t1, high, col) {
  const on = (t) => { const k = Math.max(1, rows.findIndex((r) => r[0] >= t)), [a, b] = [rows[k - 1], rows[k]], q = (t - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], q), lerp(a[2], b[2], q)]; };
  const ts = range(t0, t1, Math.max(2, Math.round(((t1 - t0) * L) / 1.7)));
  for (const s of [-1, 1]) ts.forEach((t, k) => {
    const [w, h] = on(t), u = L * t, v = s * (w - 0.08);
    F.box(u - 0.04, u + 0.04, v - 0.04, v + 0.04, h - 0.1, h + high, col, { flood: 0.5 });
    if (!k) return;
    const t0 = ts[k - 1], [w0, h0] = on(t0), v0 = s * (w0 - 0.08);
    for (const y of [high, high * 0.5]) F.S.skin([[L * t0, v0, h0 + y], [u, v, h + y]].map(([a, b, y]) => [[-0.04, -0.03], [0.04, -0.03], [0.04, 0.03], [-0.04, 0.03]].map(([e, up]) => { const [x, z] = F.at(a, b + e); return [x, y + up, z]; })), col, { flood: 0.5 });
  });
}
/** Lamps on a string from one point to another; it hangs through in the middle. */
function strung({ F }, [u0, v0, y0], [u1, v1, y1], many, sag = 0.5) {
  for (let k = 1; k < many; k++) { const t = k / many, u = lerp(u0, u1, t), v = lerp(v0, v1, t), y = lerp(y0, y1, t) - sag * 4 * t * (1 - t); F.box(u - 0.07, u + 0.07, v - 0.07, v + 0.07, y - 0.09, y + 0.09, BULB, LAMP); }
}
/** The board one goes over from the quay, which is on the port side when `side` is -1. */
const plank = ({ F }, u, side, w, y) => { for (const [e, wide, up, col] of [[0, 0.5, 0, 0x9b7a50], [-0.5, 0.05, 0.9, 0xd8cdb4], [0.5, 0.05, 0.9, 0xd8cdb4]]) F.S.skin([[w - 0.3, y], [w + 2.2, LEVEL + 0.18]].map(([v, h]) => [[-wide, 0], [wide, 0], [wide, 0.08], [-wide, 0.08]].map(([a, b]) => { const [x, z] = F.at(u + e + a, side * v); return [x, h + up + b, z]; })), col, { flood: 0.4 }); };
/** Tables with people's drinks on deck. */
const tables = ({ F, drum }, us, vs, y, col) => { for (const u of us) for (const v of vs) { drum(u, v, 0.36, y + 0.7, y + 0.76, col, { flood: 0.5 }, 8), F.box(u - 0.04, u + 0.04, v - 0.04, v + 0.04, y, y + 0.7, 0x55504a); for (const s of [-0.62, 0.62]) F.box(u + s - 0.2, u + s + 0.2, v - 0.2, v + 0.2, y, y + 0.45, 0xd9cfb8), F.box(u + s * 1.3 - 0.03, u + s * 1.3 + 0.03, v - 0.2, v + 0.2, y + 0.45, y + 0.9, 0xd9cfb8); } };

/** Γοργόνα: a ship like those of pirates in films, three masts and furled sails, a bar below and one above. */
const galleon = (stern, bow, beam, side) => (S) => {
  const V = ship(S, stern, bow, beam), { F, L, drum, line } = V, w = beam / 2;
  S.flood = 0.45;
  const rows = [[0, 0.62, 5.2], [0.05, 0.74, 4.9], [0.26, 0.96, 4.2], [0.27, 0.96, 3.1], [0.5, 1, 2.8], [0.74, 0.9, 3.1], [0.75, 0.88, 4], [0.88, 0.56, 4.4], [0.96, 0.22, 4.9], [1, 0.03, 5.2]].map(([t, a, h]) => [t, a * w, h]);
  planked(V, S, L, rows, [OAK, DARK, DECK]);
  // two golden lines, and the windows of the captain's cabin
  F.box(-0.62, -0.5, -w * 0.5, w * 0.5, 2.5, 3.9, DARK), F.box(-0.72, -0.6, -w * 0.44, w * 0.44, 2.7, 3.7, 0x3b2a18, { pat: [GLASS, 0.72, 1], from: 2.7, lit: 1 });
  for (const y of [2.42, 3.98]) F.box(-0.78, -0.5, -w * 0.55, w * 0.55, y, y + 0.12, GOLD);
  for (const s of [-1, 1]) for (const u of range(L * 0.32, L * 0.68, 6)) F.box(u - 0.32, u + 0.32, s * w * 0.99 - 0.06, s * w * 0.99 + 0.06, 1.35, 1.95, 0x241509), F.box(u - 0.38, u + 0.38, s * w * 1.01 - 0.05, s * w * 1.01 + 0.05, 1.98, 2.12, GOLD);
  for (const v of [-w * 0.42, 0, w * 0.42]) drum(-0.55, v, 0.17, 5.5, 5.95, BULB, LAMP, 6), F.box(-0.59, -0.51, v - 0.04, v + 0.04, 5, 5.5, GOLD), drum(-0.55, v, 0.2, 5.95, 6.05, GOLD, {}, 6);
  railed(V, L, rows, 0.01, 0.26, 0.85, DARK), railed(V, L, rows, 0.28, 0.73, 0.8, DARK), railed(V, L, rows, 0.76, 0.97, 0.75, DARK);
  // bowsprit, figurehead
  S.skin([[L * 0.93, 4.7, 0.2], [L + 5.4, 7.6, 0.1]].map(([u, y, r]) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([v, e]) => { const [x, z] = F.at(u, v); return [x, y + e, z]; })), DARK);
  F.box(L + 0.15, L + 0.75, -0.2, 0.2, 3.7, 4.9, GOLD), drum(L + 0.6, 0, 0.19, 4.9, 5.3, GOLD, {}, 8);
  // masts with their yards; the sails are rolled up on them
  const masts = [[0.2, 12.6, 4.5, [8.6]], [0.5, 17.4, 2.9, [7.6, 12.2]], [0.77, 14.8, 4.1, [8, 11.8]]];
  for (const [t, top, foot, yards] of masts) {
    const u = L * t;
    drum(u, 0, 0.2, foot - 0.2, top * 0.7, DARK, {}, 8), drum(u, 0, 0.12, top * 0.7, top, DARK, {}, 6), drum(u, 0, 0.62, top * 0.7, top * 0.7 + 0.5, OAK, {}, 10);
    yards.forEach((y, k) => {
      const long = w * (k ? 0.95 : 1.35);
      F.box(u + 0.2, u + 0.34, -long, long, y, y + 0.14, DARK);
      for (const [a, b, r] of [[-0.94, -0.5, 0.17], [-0.5, 0, 0.24], [0, 0.5, 0.24], [0.5, 0.94, 0.17]]) F.box(u + 0.27 - r, u + 0.27 + r, a * long, b * long - 0.06, y - r * 1.5, y, SAIL, { flood: 0.8 });
      strung(V, [u + 0.27, -long, y - 0.35], [u + 0.27, long, y - 0.35], 9, 0.25);
    });
    for (const s of [-1, 1]) for (const e of [-1.1, 0, 1.1]) line(u + e, s * w * 0.92, foot + 0.6, u, s * 0.2, top * 0.7, 0.05, 0x2a1c12);
    F.box(u - 1.1, u - 0.1, -0.02, 0.02, top - 0.7, top, t === 0.5 ? 0x2559a5 : 0xb03a2c);
  }
  strung(V, [L * 0.2, 0, 12.2], [L * 0.5, 0, 16.6], 16, 1.1), strung(V, [L * 0.5, 0, 16.6], [L * 0.77, 0, 14.2], 14, 1.1), strung(V, [L * 0.77, 0, 14.2], [L + 5, 0, 7.5], 16, 0.6), strung(V, [L * 0.2, 0, 12.2], [-0.4, 0, 6.4], 11, 0.6);
  line(L * 0.77, 0, 14, L + 5.2, 0, 7.4, 0.04, 0x2a1c12), line(L * 0.2, 0, 12.4, L * 0.77, 0, 14.4, 0.04, 0x2a1c12);
  // the bar amidships, tables behind and before it
  F.box(L * 0.4, L * 0.47, -1.5, 1.5, 2.9, 5, OAK, { pat: [GLASS, 1, 2.1], from: 2.9, lit: 1 }), F.box(L * 0.385, L * 0.485, -1.9, 1.9, 5, 5.14, DARK);
  tables(V, range(L * 0.54, L * 0.7, 3), [-w * 0.55, w * 0.55], 2.9, OAK), tables(V, range(L * 0.06, L * 0.22, 3), [-w * 0.4, w * 0.4], 4.35, OAK);
  drum(L * 0.235, 0, 0.1, 4.2, 5.2, DARK, {}, 6), F.box(L * 0.24, L * 0.245, -0.45, 0.45, 5, 5.9, GOLD);
  plank(V, L * 0.36, side, w, 2.85);
  for (const s of [-1, 1]) named(S, F, L * 0.6, s, w * 1.02, 2.36, 'ΓΟΡΓΟΝΑ', 0.5, GOLD);
};
/** A name on the side of a hull. */
function named(S, F, u, s, v, y, text, h, col) {
  const a = F.at(u - 1, s * v), b = F.at(u + 1, s * v), E = S.face(s > 0 ? a : b, s > 0 ? b : a, F.at(u, 0));
  E.sign(text, 1, 0.06, y, h, col, { glow: 0.9 });
}
/** Αλκυόνη: white, two decks and a third one under an awning. */
const cruise = (stern, bow, beam, side, { name, stripe }) => (S) => {
  const V = ship(S, stern, bow, beam), { F, L, drum, line } = V, w = beam / 2, rows = [[0, 0.88, 2], [0.1, 0.97, 1.95], [0.5, 1, 2], [0.74, 0.9, 2.2], [0.88, 0.58, 2.6], [0.96, 0.24, 2.95], [1, 0.03, 3.2]].map(([t, a, h]) => [t, a * w, h]);
  S.flood = 0.6;
  planked(V, S, L, rows, [WHITE, stripe, DECK], 0.6), railed(V, L, rows, 0.77, 0.98, 0.9, 0xe9e7df);
  const lit = { pat: [GLASS, 1.5, 2.3], lit: 1, flood: 0.8 };
  F.box(L * 0.06, L * 0.74, -w * 0.82, w * 0.82, 1.95, 4.4, WHITE, { ...lit, from: 2 });
  for (const s of [-1, 1]) F.box(L * 0.08, L * 0.73, s * w * 0.83 - 0.04, s * w * 0.83 + 0.04, 2.75, 3.95, NIGHT, { pat: [GLASS, 1.6, 1.2], from: 2.75, lit: 1 });
  F.box(L * 0.02, L * 0.78, -w * 0.96, w * 0.96, 4.4, 4.6, WHITE);
  // above: the wheelhouse, benches, the awning on its posts with lamps along the edge
  const y = 4.6, top = 7.05, u0 = L * 0.04, u1 = L * 0.56;
  F.box(L * 0.6, L * 0.74, -w * 0.62, w * 0.62, y, 6.9, WHITE), F.box(L * 0.602, L * 0.745, -w * 0.625, w * 0.625, y + 1.05, y + 1.95, NIGHT, { pat: [GLASS, 1, 0.9], from: y + 1, lit: 0.6 }), F.box(L * 0.585, L * 0.76, -w * 0.7, w * 0.7, 6.9, 7.05, WHITE);
  for (const s of [-1, 1]) {
    for (const u of range(u0 + 0.2, u1, 6)) F.box(u - 0.04, u + 0.04, s * w * 0.9 - 0.04, s * w * 0.9 + 0.04, y, top, 0xe9e7df);
    for (const h of [0.5, 1]) F.box(u0, L * 0.76, s * w * 0.92 - 0.03, s * w * 0.92 + 0.03, y + h - 0.03, y + h + 0.03, 0xe9e7df);
    strung(V, [u0, s * w * 0.98, top - 0.12], [u1 + 0.4, s * w * 0.98, top - 0.12], 18, 0.06), F.box(L * 0.06, L * 0.7, s * w * 1.0 - 0.02, s * w * 1.0 + 0.02, 4.42, 4.56, stripe);
  }
  F.box(u0 - 0.3, u1 + 0.5, -w, w, top, top + 0.1, stripe, { flood: 0.9, roof: 0xf1eee4 }), F.box(u0 - 0.3, u1 + 0.5, -w * 0.4, w * 0.4, top + 0.1, top + 0.3, 0xf1eee4);
  tables(V, range(u0 + 1.4, u1 - 1, 5), [-w * 0.5, w * 0.5], y, WHITE);
  drum(L * 0.67, 0, 0.09, 7, 11, WHITE, {}, 6), line(L * 0.67, -1.2, 9.4, L * 0.67, 1.2, 9.4, 0.08, WHITE), F.box(L * 0.67 - 0.9, L * 0.67 - 0.1, -0.02, 0.02, 10.2, 10.8, 0x2559a5);
  strung(V, [L * 0.67, 0, 10.8], [L * 0.98, 0, 3.8], 15, 0.4), strung(V, [L * 0.67, 0, 10.8], [u0, 0, 7.4], 17, 0.4);
  for (const s of [-1, 1]) drum(L * 0.3, s * w * 0.99, 0.3, 4.9, 5, 0xd9622b, {}, 10), named(S, F, L * 0.4, s, w * 0.83, 4.17, name, 0.36, stripe);
  for (const s of [-1, 1]) for (const u of range(L * 0.12, L * 0.7, 6)) drum(u, s * (w + 0.12), 0.2, 0.7, 1.5, 0x1c1d1e, {}, 8);
  plank(V, L * 0.76, side, w * 0.86, 2.15);
};

// ---------------------------------------------------------------- on the sea front itself
/** Admiral Votsis, who sank a battleship in this harbour in 1912: a bust that looks out to where she lay. */
function votsis(S) {
  const x = 582, z = 599, look = 2.88, B = (line, sides) => limb(S, [x, 2.05, z], look, 1.25, line, BRONZE, sides), sq = (r) => circle(x, z, r * 1.414, 4).map(([a, b]) => [a - x, b - z]).map(([a, b]) => [x + Math.cos(look + 0.785) * a - Math.sin(look + 0.785) * b, z + Math.sin(look + 0.785) * a + Math.cos(look + 0.785) * b]);
  S.flood = 0.7;
  S.prism(sq(0.75), 0, 0.3, 0xcfc8b8), S.prism(sq(0.42), 0.3, 1.9, 0xe6e0d2), S.prism(sq(0.5), 1.9, 2.08, 0xcfc8b8);
  B([[0, 0, 0, [0.1, 0.15]], [0, 0.08, 0, [0.14, 0.2]], [0, 0.2, 0, [0.15, 0.26]], [0, 0.29, 0, [0.12, 0.21]], [0, 0.34, 0, [0.075, 0.1]]], 14);
  B([[0, 0.32, 0, 0.066], [0.01, 0.42, 0, 0.07], [0.03, 0.47, 0, [0.095, 0.08]], [0.03, 0.56, 0, [0.118, 0.094]], [0.02, 0.62, 0, [0.112, 0.09]]], 12);
  // his cap and its peak
  B([[0.02, 0.61, 0, [0.122, 0.1]], [0.02, 0.655, 0, [0.122, 0.1]], [0.02, 0.665, 0, [0.15, 0.135]], [0.01, 0.71, 0, [0.145, 0.13]], [0, 0.72, 0, 0.02]], 14), B([[0.1, 0.622, 0, [0.012, 0.085]], [0.19, 0.6, 0, [0.008, 0.05]]], 8);
}
/** The moon by the shore: a crescent of steel that stands in the water before the new promenade, on its lower horn. */
function moon(S) {
  S.y = 0.05;
  const [x, z] = [898, 1396], R = 2.7, d = [0.09, 0.996], n = [d[1], -d[0]], at = (u, y, v) => [x + d[0] * u + n[0] * v, y, z + d[1] * u + n[1] * v];
  S.flood = 0.9;
  S.prism(circle(x, z + 0.4, 0.9, 10), -0.4, 0.5, 0x8d8a82);
  S.skin(range(-2.5, 2.5, 21).map((a) => { const w = 0.06 + 0.62 * Math.cos(a * 0.62) ** 1.3, c = [-Math.cos(a), Math.sin(a)], p = (r, v) => at(c[0] * r + 0.6, 3.2 + c[1] * r, v); return [p(R + w, 0), p(R, 0.16), p(R - w, 0), p(R, -0.16)]; }), 0xc9d0d4, { whole: true });
}

// ---------------------------------------------------------------- where they lie
/** The quay before the tower, as the map has it, and a boat along it: so many metres from its start, so long and so wide. The water is on the right of who walks to the tower. */
const QUAY = [[575.6, 643.6], [607.2, 759.4]], BEND = [[565.3, 606.8], [575.6, 643.6]];
function along([[ax, az], [bx, bz]], from, long, beam, gap = 0.7) {
  const l = Math.hypot(bx - ax, bz - az), d = [(bx - ax) / l, (bz - az) / l], at = (u) => [ax + d[0] * u - d[1] * (beam / 2 + gap), az + d[1] * u + d[0] * (beam / 2 + gap)];
  return [at(from), at(from + long)];
}
/** Her bow to the north-west wind, a little to one side or the other. */
const anchored = (x, z, turn, long) => [[x, z], [x + Math.cos(turn - 2.35) * long, z + Math.sin(turn - 2.35) * long]];
const TOURS = [
  ['Γοργόνα', along(QUAY, 9, 30, 7.8), 7.8, galleon, -1],
  ['Αλκυόνη', along(QUAY, 52, 27, 7), 7, cruise, -1, { name: 'ΑΛΚΥΟΝΗ', stripe: 0x1f5c94 }],
  ['Λευκή', along(BEND, 6, 19, 5.4), 5.4, cruise, -1, { name: 'ΛΕΥΚΗ', stripe: 0x9c3030 }],
].map(([name, ends, beam, make, ...rest]) => [name, round(ends, beam), make(...ends, beam, ...rest), 900]);
const WAITING = [
  [-190, 2290, 0.06, 168, 26, freighter, 0x2a2f33], [-1560, 2300, -0.05, 150, 24, tanker, 0x7b2f28], [-1250, 3900, 0.1, 160, 25, boxes, 0x25405c], [-2850, 3250, 0, 176, 28, freighter, 0x3d5a4c],
].map(([x, z, turn, long, beam, make, paint], k) => { const ends = anchored(x, z, turn, long); return [`Πλοίο στον κόλπο ${k + 1}`, round(ends, beam), make(...ends, beam, paint), 9999]; });
const spot = (x, z, r) => circle(x, z, r, 8);
export const AFLOAT = [...TOURS, ...WAITING, ['Νικόλαος Βότσης', spot(582, 599, 1), votsis, 300], ['Φεγγάρι στην ακτή', spot(898, 1396, 3), moon, 900]];
