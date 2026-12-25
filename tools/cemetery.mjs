// Cemeteries: a wall with gates round them, cypresses along straight paths, rows of marble tombs in between, and the
// entrance and churches of the First one, at the end of Anapafseos.
import * as G from './geo.mjs';
import { ARCHED, MARBLE, NEO, SLABS, SLOTS, TILES, WHITE, circle, grow, range, rect } from './site.mjs';

/** Kinds of tomb: a slab with a cross, a slab with a headstone, a column on a pedestal, a small temple. */
export const CROSS = 0, STELE = 1, COLUMN = 2, TEMPLE = 3;
const PIECE = 5; // walls follow the ground in pieces no longer than this
/** The marble court behind the gate of the First Cemetery, which the map leaves blank. */
export const COURT = [[61, 1216], [48, 1224], [50, 1231], [57.5, 1231], [84, 1301], [88, 1302], [127, 1267], [101, 1232], [106, 1220], [100, 1207], [114, 1201], [110, 1192], [78, 1208]];

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const segDist = (x, z, a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(Math.max(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0), 1);
  return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z);
};
const box = (a, b, m = 0) => [Math.min(a[0], b[0]) - m, Math.min(a[1], b[1]) - m, Math.max(a[0], b[0]) + m, Math.max(a[1], b[1]) + m];
/** How far along a-b (0..1) the line p-q crosses it, or nothing. */
function crossing(a, b, p, q) {
  const dx = b[0] - a[0], dz = b[1] - a[1], ex = q[0] - p[0], ez = q[1] - p[1], den = dx * ez - dz * ex;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((p[0] - a[0]) * ez - (p[1] - a[1]) * ex) / den, u = ((p[0] - a[0]) * dz - (p[1] - a[1]) * dx) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : null;
}

/** The walls of all cemeteries in short pieces: ax, az, bx, bz, height, and 1 for a gate. Paths go through gates, streets through gaps. */
export function walls({ parks, peds, edges, inside, low, log }) {
  const out = [], done = new G.Hash(6), rings = parks.filter((p) => p.kind === 6 && Math.abs(G.ringArea(p.ring)) > 1500).map((p) => p.ring);
  const built = (x, z) => [...done.query(x - 1.5, z - 1.5, x + 1.5, z + 1.5)].some((w) => segDist(x, z, ...w) < 1.5);
  const add = (p, q, h, gate) => {
    const n = gate ? 1 : Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / PIECE);
    for (let k = 0; k < n; k++) out.push([...lerp(p, q, k / n), ...lerp(p, q, (k + 1) / n), h, gate ? 1 : 0]);
  };
  const count = { gate: 0, gap: 0 };
  for (const ring of rings) {
    const mine = []; // two cemeteries side by side share a wall, but no ring may stop at its own corners
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), holes = [];
      if (L < 0.05) return;
      for (const [list, kind] of [[peds, 'gate'], [edges, 'gap']])
        for (const e of list) for (let k = 1; k < e.pts.length; k++) {
          const t = crossing(a, b, e.pts[k - 1], e.pts[k]);
          if (t !== null) holes.push([t * L, kind === 'gate' ? 1.7 : e.hw + 0.6, kind]), count[kind]++;
        }
      const n = Math.max(1, Math.ceil(L / 0.5));
      for (let k = 0, from = 0, was = null; k <= n; k++) {
        const [x, z] = lerp(a, b, (k + 0.5) / n), hole = holes.find((h) => Math.abs(h[0] - ((k + 0.5) / n) * L) < h[1])?.[2];
        const now = k === n || hole === 'gap' || inside(x, z) || built(x, z) ? null : hole ?? 'wall';
        if (now === was) continue;
        if (was) mine.push([lerp(a, b, from / n), lerp(a, b, k / n)]), add(...mine.at(-1), 2.7, was === 'gate');
        (from = k), (was = now);
      }
    });
    for (const w of mine) done.insert(...box(...w), w);
  }
  // the low ones inside hold up the terraces
  for (const pts of low) for (let k = 1; k < pts.length; k++) {
    const c = lerp(pts[k - 1], pts[k], 0.5);
    if (!built(...c) && !inside(...c) && rings.some((r) => G.pointInRing(...c, r))) add(pts[k - 1], pts[k], 1, false);
  }
  log('cemeteries', rings.length, 'pieces of wall', out.length, JSON.stringify(count));
  return out;
}

/** Trees and tombs of the cemeteries round one chunk. `tree` and `tomb` put them down, `plant` says whether there is room for a tree. */
export function graves(c, [x0, z0, x1, z1], { width, inB, roadDist, plant, tree, tomb }) {
  const inHere = (x, z, m = 5) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m;
  for (const { ring } of c.parks.filter((p) => p.kind === 6)) {
    const area = Math.abs(G.ringArea(ring)), old = area > 60000, edge = new G.Hash(10), ways = new G.Hash(10), taken = new G.Hash(5);
    ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; edge.insert(...box(a, b, 1.2), [a, b]); });
    const paths = c.peds.filter((p) => p.pts.some((q) => G.pointInRing(...q, ring))), courts = paths.filter((p) => p.area).map((p) => p.pts);
    for (const p of paths) for (let k = 1; k < p.pts.length; k++) ways.insert(...box(p.pts[k - 1], p.pts[k], 4), [p.pts[k - 1], p.pts[k], p.area ? 0 : width[p.kind]]);
    const clear = (x, z, r) => G.pointInRing(x, z, ring) && !inB(x, z) && roadDist(x, z) > 1 && ![...edge.query(x, z, x, z)].some((s) => segDist(x, z, ...s) < 0.35 + r) &&
      ![...ways.query(x, z, x, z)].some((s) => segDist(x, z, s[0], s[1]) < s[2] + r) && !courts.some((q) => G.pointInRing(x, z, q)) && ![...taken.query(x - 3, z - 3, x + 3, z + 3)].some((t) => Math.hypot(t[0] - x, t[1] - z) < t[2] + r);
    const take = (x, z, r) => taken.insert(x, z, x, z, [x, z, r]);
    const seed = (x, z, k) => G.rnd(Math.round(x * 4), Math.round(z * 4), k);
    const wood = (x, z, kind, gap) => {
      if (!inHere(x, z) || !clear(x, z, 0.3) || !plant(x, z, gap)) return;
      take(x, z, 0.3), tree(x, z, kind, 0.95 + 0.6 * seed(x, z, 1));
    };
    /** A tomb that points from x, z along dx, dz: half as long as hl, half as wide as hw. */
    const lay = (x, z, dx, dz, kind, hl = 1, hw = 0.5) => {
      if (!inHere(x, z)) return false;
      const spots = [-1, 0, 1].map((k) => [x + dx * (hl - hw) * k, z + dz * (hl - hw) * k]);
      if (!spots.every((p) => clear(...p, hw * 0.94))) return false;
      for (const p of spots) take(...p, hw);
      tomb(x, z, Math.atan2(dz, dx) + (seed(x, z, 2) - 0.5) * 0.03, kind, 0.88 + 0.2 * seed(x, z, 3));
      return true;
    };
    const walk = (p, step, from, f) => {
      for (let k = 1, d = from; k < p.pts.length; k++) {
        const a = p.pts[k - 1], b = p.pts[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (; d < l; d += step) f(...lerp(a, b, d / l), (b[0] - a[0]) / l, (b[1] - a[1]) / l);
        d -= l;
      }
    };
    const lines = paths.filter((p) => !p.area), sides = (x, z, dx, dz, o) => [1, -1].map((s) => [x - dz * s * o, z + dx * s * o, -dz * s, dx * s]);
    // the families that could afford it lie along the wide paths
    for (const p of lines) if (p.main) walk(p, 7, 5, (x, z, dx, dz) => { for (const [u, v, a, b] of sides(x, z, dx, dz, width[p.kind] + 2.5)) if (seed(u, v, 4) < (old ? 0.34 : 0.1)) lay(u, v, a, b, TEMPLE, 2.1, 1.7); });
    for (const p of lines) walk(p, p.main ? 4.6 : 9.2, 2, (x, z, dx, dz) => { for (const [u, v] of sides(x, z, dx, dz, width[p.kind] + 0.5)) if (seed(u, v, 5) < (p.main ? 0.9 : 0.5)) wood(u, v, 3, 2.6); });
    for (let i = Math.floor((x0 - 5) / 8); i * 8 < x1 + 5; i++) for (let j = Math.floor((z0 - 5) / 8); j * 8 < z1 + 5; j++) {
      const x = (i + 0.1 + 0.8 * G.rnd(i, j, 1)) * 8, z = (j + 0.1 + 0.8 * G.rnd(i, j, 2)) * 8;
      if (G.pointInRing(x, z, ring) && G.rnd(i, j, 3) < 0.3 + 0.6 * G.noise(x, z, 90, 4)) wood(x, z, G.rnd(i, j, 6) < 0.6 ? 3 : 2, 3);
    }
    const sort = (x, z) => { const r = seed(x, z, 6); return r < 0.05 ? COLUMN : r < 0.46 ? STELE : CROSS; };
    for (const p of lines) walk(p, 1.95, 1, (x, z, dx, dz) => { for (const [u, v, a, b] of sides(x, z, dx, dz, width[p.kind] + 1.35)) if (seed(u, v, 7) < 0.93) lay(u, v, a, b, sort(u, v)); });
    // where no path is known they stand in rows along the longest side
    const [A, B] = rect(ring), l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], uv = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => [x * d[0] + z * d[1], z * d[0] - x * d[1]]);
    for (let j = Math.floor(Math.min(...uv.map((p) => p[1])) / 3.1); j * 3.1 < Math.max(...uv.map((p) => p[1])); j++) for (let i = Math.floor(Math.min(...uv.map((p) => p[0])) / 1.95); i * 1.95 < Math.max(...uv.map((p) => p[0])); i++) {
      const u = i * 1.95, v = j * 3.1, x = u * d[0] - v * d[1], z = u * d[1] + v * d[0];
      if (i % 14 && inHere(x, z) && G.pointInRing(x, z, ring) && seed(x, z, 8) < 0.86) lay(x, z, -d[1], d[0], sort(x, z));
    }
  }
}

// ---------------------------------------------------------------- the buildings of the First Cemetery
/** A house with a tiled gable, its ridge along the longer side. */
function gabled(S, ring, h, rise, { wall = WHITE, pat = [ARCHED, 3.2, h], tiles = TILES } = {}) {
  const q = rect(ring);
  S.settle(q);
  S.prism(q, 0, h, wall, { pat, from: 0.4, lit: 0.1 });
  S.prism(grow(q, 0.35), h, h + rise, WHITE, { shape: 1, rh: rise - 0.2, roof: tiles });
  return q;
}
/** A round dome on a drum with windows, and its cross. */
function dome(S, [x, z], r, y0, y1, tiles) {
  S.prism(circle(x, z, r, 16), y0, y1, WHITE, { pat: [ARCHED, 1.5, y1 - y0 + 0.4], from: y0, lit: 0.1 });
  S.prism(circle(x, z, r + 0.25, 20), y1, y1 + 0.2 + r * 0.8, WHITE, { shape: 5, rh: r * 0.8, roof: tiles });
  const top = y1 + r * 0.8 + 0.2;
  S.prism([[x - 0.05, z - 0.05], [x + 0.05, z - 0.05], [x + 0.05, z + 0.05], [x - 0.05, z + 0.05]], top - 0.1, top + 1.1, 0xb9b4a6);
  S.prism([[x - 0.3, z - 0.05], [x + 0.3, z - 0.05], [x + 0.3, z + 0.05], [x - 0.3, z + 0.05]], top + 0.62, top + 0.74, 0xb9b4a6);
}
function firstCemetery(S, [gate, saints, bones, lazarus, east, west, charles, officers, shed]) {
  // the entrance: a high open hall of marble, a flat roof on thin square pillars, and a low wing of offices on either side
  const F = S.face([53.4, 1198.8], [70.1, 1191.3], [68, 1206]), L = F.L, D = 19.2, H = 8.4;
  S.settle([F.at(1, 1), F.at(L / 2, 1), F.at(L - 1, 1), F.at(L / 2, -D - 1)], 0.5);
  F.box(-0.2, L + 0.2, -D, 0.5, -1.5, 0.12, 0xe4dfd3);
  for (const u of [0, L - 0.75]) F.box(u, u + 0.75, -D, 0, 0, H, MARBLE, { pat: [SLABS, 1.2, 1.5] });
  for (const v of [-1, -D / 2, -D + 1]) for (const k of [1, 2, 3, 4]) F.box((L * k) / 5 - 0.3, (L * k) / 5 + 0.3, v - 0.3, v + 0.3, 0.12, H, MARBLE);
  F.box(-0.35, L + 0.35, -D - 0.4, 0.45, H, H + 0.62, WHITE, { roof: 0xc9c3b6 });
  for (const k of [0, 1, 3, 4]) F.box((L * k) / 5 + (k ? 0.35 : 0.8), (L * (k + 1)) / 5 - (k === 4 ? 0.8 : 0.35), -1.04, -0.98, 0.25, 2.3, 0x2c2f2e, { pat: [SLOTS, 0.16, 2.1], from: 0.25, lit: 0 });
  F.sign('Α΄ ΝΕΚΡΟΤΑΦΕΙΟΝ ΑΘΗΝΩΝ', L / 2, 0.45, H + 0.31, 0.36, 0x5d5a52, { serif: true });
  for (const q of [[[18.1, 1220.4], [24.2, 1233], [60.9, 1215.2], [54.9, 1202.6]], [[71.6, 1194.4], [77.4, 1207.1], [114.2, 1189.3], [108.1, 1176.8]]]) {
    S.settle(q, 0.6);
    S.prism(q, 0, 4.1, 0xf0ece2, { pat: [NEO, 3.1, 4.3], from: 0.3, lit: 0.1 });
    S.prism(grow(q, 0.45), 4.1, 4.5, WHITE, { roof: 0xbfb8aa });
  }
  // Saint Theodore's, white under a red dome
  const q = gabled(S, saints.rings[0], 6.4, 2.6), m = [0, 1].map((k) => q.reduce((s, p) => s + p[k], 0) / 4), [a, b] = [S.face(q[0], q[1], m), S.face(q[1], q[2], m)];
  S.prism(a.quad(a.L / 2 - 3.1, a.L / 2 + 3.1, -b.L - 0.12, 0.12), 0, 9.2, WHITE, { pat: [ARCHED, 3.1, 8], from: 0.5, shape: 1, rh: 1.9, roof: TILES, lit: 0.1, across: 1 });
  dome(S, m, 2.7, 7.4, 11.3, TILES);
  gabled(S, bones.rings[0], 4.2, 1.7, { tiles: 0x7b3a32 });
  gabled(S, lazarus.rings[0], 7, 2.4);
  for (const t of [east, west]) gabled(S, t.rings[0], 4.6, 1.3);
  gabled(S, charles.rings[0], 4.6, 1.8, { wall: 0xe6dcc6 });
  for (const t of [officers, shed]) {
    const r = rect(t.rings[0]), c = [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / 4), T = S.face(r[0], r[1], c);
    S.settle(r);
    S.prism(grow(r, 0.4), 0, 0.5, MARBLE);
    S.prism(grow(r, -0.5), 0.5, 3.6, MARBLE, { pat: [SLABS, 1.1, 0.8] });
    T.columns(range(0.4, T.L - 0.4, 4), -0.35, 0.22, 0.5, 3.6, MARBLE, 10);
    S.prism(grow(r, 0.15), 3.6, 4.2, MARBLE);
  }
}
export const CEMETERY = [['Α΄ Νεκροταφείο Αθηνών', ['w997526302', 'w132789886', 'w132789963', 'w997689862', 'w997689860', 'w997689861', 'w997690491', 'w998457027', 'w998124751'], firstCemetery]];
