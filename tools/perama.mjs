// The shipyards of Πέραμα and the ferries to Σαλαμίνα, for tools/more.mjs: what lies between the avenue and the sea, south of the last streets of the map. As MORE there.
// The coast, the piers and the three floating docks are OpenStreetMap's, the sheds those of its houses. Which ships lie there changes every month: these have the sorts and sizes of those on photographs
// (Commons: "Alcaeos" - Perama, 2002.jpg, "Adamantios Korais" - Perama, 2008.jpg, "Menhir" - Perama, 2010.jpg), but no company's colours or names.
import fs from 'node:fs';
import { pointInRing, rnd } from './geo.mjs';
import { far as away } from './halfup.mjs';
import { GLASS, LOUVRE, SLABS, SLOTS, WHITE, circle, grow, range } from './site.mjs';
import { ferry, freighter, ship } from './seaside.mjs';
import { QUAYS, SHEDS } from '../src/cities/athens/quays-map.js';

const YARDS = JSON.parse(fs.readFileSync(new URL('./perama-yards.json', import.meta.url), 'utf8'));
const WATER = 0.05, TOP = 2.3, PRIMER = 0x8f3f31, RUST = 0x6f4a38, IRON = 0x3c4448, CEMENT = 0xa39e92, YELLOW = 0xd9a521, BLUE = 0x2b5f9c, STEEL = 0x8c979c;
const SHEETS = { pat: [LOUVRE, 6, 0.7], lit: 0.05 }, DECKS = { pat: [GLASS, 1.9, 2.5], lit: 0.6 };
const points = (r) => Array.from({ length: r.length / 2 }, (_, k) => [r[k * 2], r[k * 2 + 1]]);

/** Concrete up to the water, with an edge that shows, old tyres along it and what ships are made fast to. */
function quays(S) {
  S.y = WATER, S.flood = 0.2;
  for (const [k, r] of QUAYS.entries()) {
    const R = points(r), high = k ? TOP : 1.7;
    S.prism(R, -3, high, CEMENT, { roof: 0x8f8b80, pat: [SLABS, 6, 2] });
    for (const F of S.around(R)) {
      if (F.L < 4 || (Math.abs(F.a[1] - 1494) < 0.5 && Math.abs(F.n[1] + 1) < 0.1)) continue; // where the streets come from there is no edge
      F.box(0, F.L, -0.7, 0, high - 0.05, high + 0.16, 0xb8b3a6);
      if (F.L < 12) continue;
      const n = Math.floor(F.L / 12);
      for (let i = 0; i <= n; i++) { const u = 2 + ((F.L - 4) * i) / n; F.box(u - 0.3, u + 0.3, -1.5, -0.95, high, high + 0.55, 0x23272a), F.box(u + 1.6, u + 2.7, 0, 0.35, high - 1.5, high - 0.35, 0x1b1d1f); }
    }
  }
}
/** Halls of steel sheets with a low roof: what is mended, cut and welded there does not lie in the rain. */
function sheds(S) {
  S.y = WATER, S.flood = 0.25;
  const walls = [0x9fb0b5, 0x7f949e, 0xb9b3a4, 0x8d6a56, 0x6c8799, 0xa9ada8], roofs = [0x8b9599, 0x99978f, 0x7d6152, 0xa5a9a7];
  for (const [k, [x, z, long, wide, turn, high]] of SHEDS.entries()) {
    const d = [Math.cos(turn), Math.sin(turn)], P = (a, b) => [x + d[0] * a - d[1] * b, z + d[1] * a + d[0] * b], l = long / 2, w = wide / 2, h = Math.min(high, 11), q = [P(-l, -w), P(l, -w), P(l, w), P(-l, w)], rise = wide * 0.13, col = walls[k % walls.length];
    const F = S.face(q[0], q[1], [x, z]), E = S.face(q[1], q[2], [x, z]), slope = { shape: 1, rh: rise, dir: E.along() };
    S.prism(q, TOP - 0.1, TOP + h + rise, col, { ...SHEETS, from: TOP, ...slope, roof: roofs[k % roofs.length] }), S.prism(grow(q, 0.3), TOP + h - 0.05, TOP + h + rise + 0.15, roofs[k % roofs.length], slope);
    // a door high enough for a lorry, and the windows under the roof
    for (const [G, n] of [[F, Math.max(1, Math.round(long / 9))], [E, 1]]) for (let i = 0; i < n; i++) { const u = (G.L * (i + 0.5)) / n, half = Math.min(2.2, G.L / 2 - 0.4), up = TOP + Math.min(4.6, h * 0.62); if (half > 0.9) G.box(u - half, u + half, 0, 0.08, TOP, up, i % 3 === 1 ? 0x22282c : 0x5c6e78, { pat: [LOUVRE, 3, 0.4], from: TOP }); if (h > 7) G.box(u - half, u + half, 0, 0.06, up + 1, up + 2.1, 0x2b3a44, { pat: [GLASS, 1.1, 1.1], from: up + 1, lit: 0.5 }); }
    if (k % 7 === 2 && long > 14) F.sign(['ΝΑΥΠΗΓΕΙΟ', 'ΕΛΑΣΜΑΤΟΥΡΓΕΙΑ', 'ΜΗΧΑΝΟΥΡΓΕΙΟ', 'ΕΠΙΣΚΕΥΕΣ ΠΛΟΙΩΝ'][(k >> 2) % 4], F.L / 2, 0.14, TOP + h - 1.2, 0.95, [0x1f3f77, 0x7a2c26][k % 2], { glow: 0.3 });
  }
}
/** A crane with a long arm on a portal of four legs. way: where the arm points, lift: how steep. */
function crane(S, [x, z], way, col, { h = 20, arm = 30, lift = 0.75, y = TOP } = {}) {
  const c = Math.cos(way), s = Math.sin(way), F = S.face([x - c * 3, z - s * 3], [x + c * 3, z + s * 3], [x + s, z - c]), top = y + h;
  for (const u of [0, 6]) for (const v of [-2.7, 2.7]) F.box(u - 0.35, u + 0.35, v - 0.35, v + 0.35, y, top - 7, col);
  F.box(-0.5, 6.5, -3.1, 3.1, top - 7.4, top - 6.4, col), F.box(1.8, 4.2, -1.2, 1.2, top - 6.4, top, col, { pat: [SLOTS, 1.2, 2] });
  F.box(-3.4, 5.4, -1.9, 1.9, top, top + 3.2, 0xd6d3c8, { pat: [GLASS, 2, 3.2], from: top, lit: 0.1 }), F.box(-5.2, -3.2, -1.7, 1.7, top - 0.3, top + 2, IRON);
  const end = arm * Math.cos(lift), up = arm * Math.sin(lift);
  for (const v of [-0.9, 0.9]) F.beam(4.8, top + 1, 4.8 + end, top + 1 + up, 0.5, v - 0.2, v + 0.2, col);
  F.box(1, 2, -0.9, 0.9, top + 3.2, top + 9, col), F.beam(1.5, top + 8.8, 4.6 + end, top + 1.3 + up, 0.14, -0.07, 0.07, IRON), F.box(4.7 + end, 4.8 + end, -0.05, 0.05, top + up - 15, top + 1 + up, IRON), F.box(4.4 + end, 5.1 + end, -0.3, 0.3, top + up - 16, top + up - 15, YELLOW);
  S.block(F.quad(-0.4, 6.4, -3.1, 3.1));
}
const CRANES = [
  [[-15165, 1690], 2.6, YELLOW, { h: 26, arm: 36 }], [[-15080, 1800], -0.3, BLUE, { h: 26, arm: 36, lift: 0.95 }], [[-15140, 1905], 1.3, YELLOW, { h: 24, arm: 34 }], [[-14994, 1590], 1.9, RUST, {}], [[-14866, 1528], 1.2, BLUE, { h: 16, arm: 24 }], [[-14780, 1538], 2.3, YELLOW, { h: 15, arm: 22 }], [[-14652, 1518], 1.5, 0x5f8a73, {}],
  [[-14497, 1612], 1.9, YELLOW, { h: 22, arm: 32 }], [[-14388, 1630], 0.9, BLUE, { h: 22, arm: 30, lift: 0.9 }], [[-14284, 1628], 1.4, RUST, { h: 22 }], [[-14232, 1655], 2.2, YELLOW, { h: 18, arm: 26 }], [[-14120, 1655], 1.1, BLUE, { h: 24, arm: 34 }], [[-13895, 1660], 1.7, YELLOW, { h: 20 }], [[-15610, 1560], 0.3, BLUE, { h: 24, arm: 34 }],
];
const cranes = (S) => { S.y = WATER, S.flood = 0.3; for (const c of CRANES) crane(S, ...c); };

/** One of the things that lie about in a yard: 0 a container or two, 1 plates, 2 pipes, 3 blocks of wood, 4 a car, 5 scrap. k: its number, top: how high the ground is over S.y. */
function thing(S, k, x, z, turn, kind, top) {
  const c = Math.cos(turn), s = Math.sin(turn), F = S.face([x - c, z - s], [x + c, z + s], [x + s, z - c]), b = (u, v, y0, y1, col, o) => F.box(1 - u, 1 + u, -v, v, top + y0, top + y1, col, o), pick = (...l) => l[Math.floor(rnd(k, 6, 5) * l.length)];
  if (kind === 0) { b(3, 1.2, 0, 2.6, pick(0x8f2f2a, 0x2b5f9c, 0x3c5a4e, 0xb9b3a4, 0xc0702e), { pat: [LOUVRE, 6, 0.3], lit: 0 }); if (rnd(k, 7, 5) < 0.3) F.box(-1.9, 4, -1.2, 1.2, top + 2.65, top + 5.2, pick(0x2b5f9c, 0x9a9f9f, 0x8f2f2a), { pat: [LOUVRE, 6, 0.3], lit: 0 }); }
  else if (kind === 1) b(2.9, 1.2, 0, 0.25 + 0.6 * rnd(k, 8, 5), pick(RUST, 0x7d5a44, STEEL));
  else if (kind === 2) for (const [v, y] of [[-0.6, 0], [0, 0], [0.6, 0], [-0.3, 0.5], [0.3, 0.5]]) F.box(-2.4, 4.4, v - 0.25, v + 0.25, top + y, top + y + 0.48, pick(RUST, STEEL));
  else if (kind === 3) b(1.1, 1.1, 0, 1.3, 0x8a7350), F.box(3, 4.4, -0.7, 0.7, top, top + 0.9, 0x8a7350);
  else if (kind === 5) for (let n = 0; n < 7; n++) { const r = (e) => rnd(k * 9 + n, e, 6), u = 1 + (r(1) - 0.5) * 5, v = (r(2) - 0.5) * 4.6, w = 0.5 + r(3), h = 0.5 + 1.9 * r(4) * (1 - Math.hypot(u - 1, v) / 5); F.box(u - w, u + w, v - w * 0.7, v + w * 0.7, top, top + h, [RUST, 0x7d5a44, STEEL, 0x5d5a55, 0x8a4a34][Math.floor(r(5) * 5)]); } // a heap of scrap
  else { const col = pick(0xe3e4e4, 0xb9bec2, 0x3b4046, 0x8f2f2a, 0x2f4a6d, 0xe3e4e4); b(2.05, 0.84, 0.3, 0.95, col), b(2, 0.78, 0, 0.3, 0x1b1d1f), F.box(0, 2.2, -0.74, 0.74, top + 0.95, top + 1.45, 0x20272c); }
}
/** What lies about between the sheds: containers with tools in them, plates and pipes of steel, blocks of wood, and the cars of those who work there. */
function stores(S) {
  S.y = WATER, S.flood = 0.2;
  const taken = [...SHEDS.map(([x, z, l, w]) => [x, z, Math.hypot(l, w) / 2 + 2]), ...CRANES.map(([[x, z]]) => [x, z, 7])], lane = (x, z) => QUAYS.slice(1).some((r) => { const R = points(r); return pointInRing(x, z, R) && R.every((a, k) => away(x, z, a, R[(k + 1) % R.length]) > 4.5); });
  for (let k = 0, made = 0; k < 7000 && made < 480; k++) {
    const x = -15750 + 1900 * rnd(k, 1, 5), z = 1497 + 440 * rnd(k, 2, 5), kind = rnd(k, 3, 5), r = kind < 0.34 ? 4 : 3.2;
    if (!lane(x, z) || taken.some((t) => Math.hypot(t[0] - x, t[1] - z) < t[2] + r)) continue;
    taken.push([x, z, r]), made++;
    thing(S, k, x, z, 1.64 + (rnd(k, 4, 5) < 0.5 ? 0 : Math.PI / 2) + (rnd(k, 5, 5) - 0.5) * 0.12, [0.34, 0.55, 0.67, 0.75, 1].findIndex((v) => kind < v), TOP);
  }
}

/** The same on land, where the ferries and the shipyards have their depots behind the quay: bare ground on the map, and full of containers, scrap and cars from the air. tools/perama-yards.json: [x, z, sort, which way], clear of streets and houses. */
function depots(S) {
  S.flood = 0.2;
  for (const [k, [x, z, kind, turn]] of YARDS.entries()) thing(S, k + 3000, x, z, turn, kind, S.H(x, z) + 0.12 - S.y);
}

/** A floating dock: a floor just over the water between two high walls, with cranes that run along them, and a ship on blocks in it. */
const dock = ([ax, az], [bx, bz], wide, paint, inside) => (S) => {
  S.y = WATER, S.flood = 0.3;
  const F = S.face([ax, az], [bx, bz], [ax - (bz - az), az + (bx - ax)]), L = F.L, w = wide / 2, thick = wide * 0.1, H = wide * 0.42;
  F.box(0, L, -w, w, -1, 1.5, 0x55504a, { pat: [SLABS, 12, 2.5], roof: 0x6d665c });
  for (const s of [-1, 1]) {
    const [v0, v1] = [s * w, s * (w - thick)].sort((a, b) => a - b);
    F.box(L * 0.03, L * 0.97, v0, v1, 1.5, H, paint, { pat: [SLABS, 9, 3.2], roof: 0x6d746f }), F.box(L * 0.03, L * 0.97, s > 0 ? w : -w - 0.1, s > 0 ? w + 0.1 : -w, H - 2, H - 1.2, WHITE);
    for (const u of range(L * 0.05, L * 0.95, 9)) F.box(u - 0.05, u + 0.05, s * (w - 0.2) - 0.05, s * (w - 0.2) + 0.05, H, H + 1.1, WHITE); F.box(L * 0.03, L * 0.97, s * (w - 0.2) - 0.04, s * (w - 0.2) + 0.04, H + 1, H + 1.1, WHITE);
    F.box(L * 0.45, L * 0.52, v0, v1, H, H + 3, WHITE, { ...DECKS, from: H });
    const at = L * (s > 0 ? 0.3 : 0.66); crane(S, F.at(at, s * (w - thick / 2)), Math.atan2(F.n[1], F.n[0]) + (s > 0 ? Math.PI : 0) + 0.3, YELLOW, { h: 14, arm: wide * 0.62, lift: 0.8, y: H });
  }
  if (!inside) return;
  const [long, beam, top] = inside, V = ship(S, F.at((L - long) / 2, 0), F.at((L + long) / 2, 0), beam, WATER, [[0, 0.8], [0.06, 0.96], [0.14, 1], [0.76, 1], [0.87, 0.78], [0.95, 0.4], [1, 0.03]]), { hull, drum } = V;
  S.prism(hull(beam * 0.16), 2.6, 4, PRIMER), S.prism(hull(0.3), 4, 7, PRIMER), S.prism(hull(), 7, 11.5, top, { roof: 0x7d5a4a }), S.prism(hull(0, 0.86), 11.5, 13, top);
  V.F.box(long * 0.08, long * 0.3, -beam * 0.4, beam * 0.4, 11.5, 20, WHITE, { ...DECKS, from: 11.5 }), V.F.box(long * 0.12, long * 0.18, -2, 2, 20, 25, 0xd9a441), drum(long * 0.27, 0, 0.25, 20, 29, WHITE, {}, 6);
  for (const u of range(long * 0.36, long * 0.78, 4)) V.F.box(u - 5, u + 5, -beam * 0.3, beam * 0.3, 11.5, 13.8, 0x8f5b4a);
  for (let u = long * 0.1; u < long * 0.9; u += 9) V.F.box(u - 0.9, u + 0.9, -1.4, 1.4, 1.5, 2.7, 0x8a7350);
  for (const s of [-1, 1]) { const v = s * (beam / 2 + 0.9); for (const y of [4.5, 6.6, 8.7]) V.F.box(long * 0.3, long * 0.62, v - 0.45, v + 0.45, y, y + 0.08, 0x9a8460); for (const u of range(long * 0.3, long * 0.62, 10)) V.F.box(u - 0.05, u + 0.05, v - 0.05, v + 0.05, 1.5, 9.8, STEEL); }
};
/** A small tanker or coaster, her house behind. paint: her side, bare: how much of it is primer and no paint yet. */
const coaster = (paint, bare) => (stern, bow, beam) => (S) => {
  const V = ship(S, stern, bow, beam, WATER, [[0, 0.72], [0.05, 0.94], [0.14, 1], [0.78, 1], [0.88, 0.8], [0.95, 0.42], [1, 0.04]]), { F, L, hull, drum, line } = V, w = beam / 2, k = L / 90;
  S.flood = 0.3, S.prism(hull(0.15), -1, 1.6, PRIMER), S.prism(hull(), 1.5, 5.4 * k + 1, paint, { roof: 0x74493d }), S.prism(hull(0, 0.84), 5.4 * k + 1, 5.4 * k + 2.6, paint, { roof: 0x74493d }), S.prism(hull(0, 0, 0.2), 5.4 * k + 1, 5.4 * k + 2.2, paint, { roof: 0x6b7d70 });
  const deck = 5.4 * k + 1;
  if (bare) for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.38], [0.46, 0.55]]) F.box(L * a, L * b, s > 0 ? w - 0.1 : -w - 0.06, s > 0 ? w + 0.06 : -w + 0.1, 1.9, deck - 0.5, PRIMER);
  F.box(L * 0.05, L * 0.2, -w * 0.86, w * 0.86, deck, deck + 5.4, WHITE, { ...DECKS, from: deck }), F.box(L * 0.08, L * 0.19, -w * 0.7, w * 0.7, deck + 5.4, deck + 8, WHITE, { ...DECKS, from: deck + 5.4 }), F.box(L * 0.12, L * 0.19, -w, w, deck + 8, deck + 10.6, WHITE, { ...DECKS, from: deck + 8 });
  F.box(L * 0.06, L * 0.1, -1.5, 1.5, deck + 8, deck + 12.5, paint), drum(L * 0.16, 0, 0.2, deck + 10.6, deck + 16, WHITE, {}, 6), drum(L * 0.9, 0, 0.18, deck + 1, deck + 9, WHITE, {}, 6);
  for (const u of range(L * 0.3, L * 0.74, 4)) F.box(u - L * 0.05, u + L * 0.05, -w * 0.6, w * 0.6, deck, deck + 1.9, 0x7d8a86);
  drum(L * 0.52, 0, 0.5, deck, deck + 9, YELLOW, {}, 8), line(L * 0.52, 0, deck + 8.6, L * 0.74, 0, deck + 6, 0.6, YELLOW);
};
/** A tug: high bow, low stern, her house in the middle and tyres round her. */
const tug = (paint, y = WATER) => (stern, bow, beam) => (S) => {
  const V = ship(S, stern, bow, beam, y, [[0, 0.7], [0.1, 0.95], [0.6, 1], [0.82, 0.78], [0.95, 0.36], [1, 0.06]]), { F, L, hull, drum } = V, w = beam / 2;
  if (y > 1) for (const u of range(L * 0.2, L * 0.8, 4)) F.box(u - 0.3, u + 0.3, -w, w, TOP - y, -0.9, 0x8a7350); // on blocks, ashore
  S.flood = 0.3, S.prism(hull(w * 0.5), -1, 0, PRIMER), S.prism(hull(0.1), -0.1, 0.6, PRIMER), S.prism(hull(), 0.5, 2.2, paint, { roof: 0x5e6d66 }), S.prism(hull(0, 0.45), 2.2, 3.6, paint, { roof: 0x5e6d66 }), S.prism(hull(-0.25), 1.5, 2, 0x1b1d1f);
  F.box(L * 0.36, L * 0.72, -w * 0.62, w * 0.62, 2.2, 5.6, WHITE, { ...DECKS, from: 2.6 }), F.box(L * 0.46, L * 0.66, -w * 0.5, w * 0.5, 5.6, 8.2, WHITE, { pat: [GLASS, 1, 2.6], from: 5.6, lit: 0.5 });
  for (const v of [-w * 0.4, w * 0.4]) drum(L * 0.38, v, 0.55, 5.6, 9, YELLOW); drum(L * 0.56, 0, 0.14, 8.2, 14, WHITE, {}, 6);
};
/** One of the open ferries that cross to Σαλαμίνα all day and all night: a ramp at both ends, so that she never turns round, cars on one long deck, and the people in a saloon that stands over them. */
export const openFerry = (paint) => (stern, bow, beam) => (S) => {
  const V = ship(S, stern, bow, beam, WATER, [[0, 0.72], [0.07, 0.96], [0.12, 1], [0.88, 1], [0.93, 0.96], [1, 0.72]]), { F, L, hull, drum } = V, w = beam / 2;
  S.flood = 0.35;
  S.prism(hull(0.3), -1, 0.7, PRIMER), S.prism(hull(), 0.6, 2.4, paint, { roof: 0x5f6b66 });
  for (const s of [-1, 1]) { F.box(L * 0.1, L * 0.9, s * (w - 0.2) - 0.18, s * (w - 0.2) + 0.18, 2.4, 3.9, WHITE), F.box(L * 0.1, L * 0.9, s * w - 0.05, s * w + 0.05, 2, 2.35, WHITE); F.box(L * 0.3, L * 0.7, s * (w - 0.9) - 0.8, s * (w - 0.9) + 0.8, 2.4, 7.2, WHITE, { pat: [SLOTS, 3.4, 4.8], from: 2.4 }); }
  for (const u of [0, L]) { const out = u ? 1 : -1; F.slope(Math.min(u, u + out * 6.5), Math.max(u, u + out * 6.5), -w * 0.56, w * 0.56, 1.2, u ? 2.5 : 1.8, u ? 1.8 : 2.5, 0x6d7272); for (const v of [-w * 0.62, w * 0.62]) F.box(u - out * 1.2 - 0.3, u - out * 1.2 + 0.3, v - 0.3, v + 0.3, 2.4, 9, paint); F.box(u - out * 1.2 - 0.3, u - out * 1.2 + 0.3, -w * 0.62, w * 0.62, 8.4, 9, paint); }
  F.box(L * 0.24, L * 0.76, -w, w, 7.2, 7.6, WHITE), F.box(L * 0.28, L * 0.72, -w + 0.5, w - 0.5, 7.6, 10.2, WHITE, { ...DECKS, from: 7.6 }), F.box(L * 0.25, L * 0.75, -w, w, 10.2, 10.45, WHITE, { roof: 0x7f9488 });
  for (const s of [-1, 1]) F.box(L * 0.25, L * 0.75, s * (w - 0.1) - 0.05, s * (w - 0.1) + 0.05, 11.2, 11.35, WHITE), F.box(L * 0.25, L * 0.75, s * (w - 0.1) - 0.03, s * (w - 0.1) + 0.03, 10.45, 11.2, 0xcfd6d8, { pat: [SLOTS, 1.5, 0.8] });
  F.box(L * 0.45, L * 0.55, -w * 0.55, w * 0.55, 10.45, 13.2, WHITE, { pat: [GLASS, 1.2, 2.7], from: 10.45, lit: 0.7 }), F.box(L * 0.44, L * 0.56, -w * 0.62, w * 0.62, 13.2, 13.45, paint), drum(L * 0.5, 0, 0.16, 13.4, 19, WHITE, {}, 6);
  for (const u of [0.35, 0.65]) F.box(L * u - 1.3, L * u + 1.3, -1.2, 1.2, 10.45, 14.6, paint), F.box(L * u - 1.35, L * u + 1.35, -1.25, 1.25, 13.6, 14.8, 0x23272a);
  for (let u = L * 0.3; u < L * 0.72; u += 6) for (const s of [-1, 1]) F.box(u, u + 2, s * (w - 1.2) - 0.35, s * (w - 1.2) + 0.35, 10.5, 11.1, 0xd9622b);
  // some have their cars on board already
  for (let k = 0; k < 10; k++) for (const v of [-w * 0.3, w * 0.3]) if ((k * 7 + (v > 0 ? 3 : 0)) % 5) { const u = L * 0.12 + k * L * 0.077, c = [0xdedfe0, 0x3b4046, 0x8f2f2a, 0xb9bec2, 0x2f4a6d][(k + (v > 0 ? 2 : 0)) % 5]; F.box(u - 2.1, u + 2.1, v - 0.85, v + 0.85, 2.7, 3.45, c), F.box(u - 1.2, u + 1.1, v - 0.75, v + 0.75, 3.45, 3.95, 0x20272c); }
};

const LINE = { hull: 0xeceae4, stripe: 0x2b5f9c, funnel: 0x2b5f9c }, OLD = { hull: 0xc9c4b6, stripe: PRIMER, funnel: 0xd9a441, twin: true }, DARK = { hull: 0x27406b, stripe: 0xeceae4, funnel: 0xeceae4 };
const off = (stern, turn, long) => [stern, [stern[0] + Math.cos(turn) * long, stern[1] + Math.sin(turn) * long]], S1 = 1.64; // most piers point a little west of south
/** [stern, which way, length, beam, what, from how far away one sees her] */
const AFLOAT = [
  // along the two long quays and the pier between them
  [[-15177, 1612], 1.646, 148, 24, (a, b, w) => ferry(a, b, w, LINE), 2800], [[-15044, 1642], 1.66, 118, 19, coaster(0x30506f, true), 2400], [[-15058, 1822], 1.65, 92, 15, coaster(0x5b2f2b, false), 2200],
  [[-15548, 1484], 0.3, 132, 22, (a, b, w) => ferry(a, b, w, OLD), 2800], [[-15398, 1532], 0.3, 104, 18, coaster(0x3c5a4e, true), 2200], [[-15280, 1568], 0.3, 88, 15, (a, b, w) => openFerry(0x2b5f9c)(a, b, w), 2000], [[-15645, 1690], -1.27, 128, 21, (a, b, w) => ferry(a, b, w, DARK), 2800],
  // between the short piers, their sterns to the land
  ...[[-14996, 1628, 78, 14, coaster(0x7a7f80, true)], [-14940, 1562, 34, 9, tug(0x8f2f2a)], [-14904, 1552, 74, 13, openFerry(0x2f6b57)], [-14846, 1560, 66, 12, coaster(0x25405c, false)], [-14796, 1560, 40, 10, tug(0x25405c)], [-14742, 1528, 72, 13, coaster(0x8f3f31, false)], [-14686, 1545, 82, 15, openFerry(0xc9a227)], [-14616, 1554, 96, 15, coaster(0xb9bdb9, true)], [-14576, 1474, 52, 11, coaster(0x3c7f9d, true)],
    [-14545, 1462, 36, 9, tug(0x2f6b57)], [-14475, 1668, 92, 15, openFerry(0x8f2f2a)], [-14442, 1668, 84, 14, coaster(0x30506f, true)], [-14398, 1672, 110, 17, coaster(0x27302f, false)], [-14338, 1510, 62, 12, coaster(0xeceae4, true)], [-14284, 1682, 104, 17, coaster(0x5b2f2b, true)], [-14231, 1686, 88, 15, openFerry(0x2b5f9c)], [-14180, 1690, 38, 10, tug(0xc9a227)], [-14132, 1694, 96, 16, coaster(0x3c5a4e, false)],
    [-14052, 1668, 46, 11, tug(0x25405c)], [-14009, 1578, 78, 14, coaster(0x8f3f31, true)], [-13950, 1578, 30, 9, tug(0x8f2f2a)], [-13896, 1712, 102, 17, coaster(0x7a7f80, true)]].map(([x, z, long, beam, what]) => [[x, z], S1 - (x > -14120 ? 0.12 : 0), long, beam, what, 2000]),
  // out of the water, to be scraped and painted
  ...[[-14448, 1572, 24, 7, 0x2b5f9c], [-14404, 1560, 18, 5.5, WHITE], [-14294, 1560, 27, 7.5, 0x8f2f2a], [-14216, 1560, 20, 6, 0x2f6b57], [-14176, 1572, 16, 5, WHITE], [-13900, 1640, 25, 7, 0x25405c], [-15000, 1540, 19, 6, WHITE]].map(([x, z, long, beam, paint]) => [[x, z], S1, long, beam, tug(paint, TOP + 2), 1200]),
  // out at anchor in the strait
  [[-14900, 2260], 0.5, 150, 24, (a, b, w) => freighter(a, b, w, 0x2a2f33), 4200], [[-15560, 2420], 0.9, 138, 22, (a, b, w) => freighter(a, b, w, 0x7b2f28), 4200],
  // the ferries to Σαλαμίνα, their ramps on the quay below the avenue. Two more sail: src/cities/athens/ferries.js
  ...[[-15728, 1267, 0xeceae4], [-15703, 1272, 0x2f6b57], [-15664, 1280, 0xc9a227]].map(([x, z, paint]) => [[x, z], 1.76, 76, 16, openFerry(paint), 2200]),
];

/** What is over the lanes where the cars wait for the ferry, as one comes down from the avenue. */
function gate(S) {
  const g = S.H(-15636, 1262) - S.y, F = S.face([-15648, 1283], [-15632, 1258], [-15700, 1262]), y = (v) => g + v;
  S.flood = 0.5;
  for (const u of [0.6, F.L - 0.6]) F.box(u - 0.2, u + 0.2, -0.2, 0.2, 0, y(6.8), STEEL), S.block(F.quad(u - 0.3, u + 0.3, -0.3, 0.3));
  F.box(0, F.L, -0.16, 0.16, y(6.5), y(6.8), STEEL), F.box(1, F.L - 1, 0.05, 0.25, y(6.8), y(8.9), 0x1f4f8f);
  F.sign('ΣΑΛΑΜΙΝΑ  ΠΑΛΟΥΚΙΑ', F.L / 2, 0.26, y(8.1), 1.05, WHITE, { glow: 0.9 }), F.sign('SALAMINA FERRY', F.L / 2, 0.26, y(7.2), 0.6, 0xf2c84b, { glow: 0.9 });
}

export const PERAMA = [
  ['Προβλήτες Περάματος', [-14850, 1600], [], quays, 4500], ['Ναυπηγεία Περάματος', [-14600, 1560], [], sheds, 3000], ['Γερανοί Περάματος', [-14700, 1620], [], cranes, 3600], ['Υλικά ναυπηγείων Περάματος', [-14750, 1580], [], stores, 1300], ['Αποθήκες Περάματος', [-15300, 1420], [], depots, 1300],
  ['Πλωτή δεξαμενή 1', [-15715, 1834], [], dock([-15664, 1712], [-15744, 1944], 42, 0x3d6688, [150, 23, 0x3b5d80]), 4200], ['Πλωτή δεξαμενή 2', [-15754, 1792], [], dock([-15731, 1712], [-15779, 1876], 33, 0x7d8a86, [112, 17, 0x8f8f88]), 3600], ['Πλωτή δεξαμενή 3', [-15112, 2024], [], dock([-15104, 1966], [-15117, 2064], 27, 0x8a5a40, [74, 13, 0x30506f]), 3600],
  ['Πύλη πορθμείων Περάματος', [-15640, 1270], [], gate, 700],
  ...AFLOAT.map(([stern, way, long, beam, what, seen], k) => { const [a, b] = off(stern, way, long); return [`Πλοίο Περάματος ${k + 1}`, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [], what(a, b, beam), seen]; }),
];
