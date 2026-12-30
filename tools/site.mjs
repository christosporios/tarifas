// What the recipes for famous buildings are written with: prisms on a site, facades to measure along, and the parts
// that many of them share (a palace, a wing with a tiled roof, a row of columns).
import * as G from './geo.mjs';

// Drawn on walls by the landmark material: [kind, bay, floor], in metres.
export const PLAIN = 12, GLASS = 4, OFFICE = 5, SLABS = 6, ROUGH = 7, LOUVRE = 8, NEO = 9, ARCHES = 10, SLOTS = 11, ARCHED = 13, PUNCHED = 14, ARCADE = 15, SHUTTERS = 16, SHOP = 17;
export const WHITE = 0xf6f4ee, MARBLE = 0xf0ebdf, STONE = 0xd9ccb2, CONCRETE = 0xcfc9bc, DARK = 0x1d242b, GLASSY = 0x26343f, TILES = 0xa8583a, GREY = 0x9a9a96;

export class Site {
  constructor(x, z) {
    Object.assign(this, { x, z, parts: [], signs: [], solid: [], up: 0 });
  }
  /** Upright block over a ring of [x, z] corners. */
  prism(ring, y0, y1, col, o = {}) {
    const fix = (r, out) => {
      r = r.filter((a, k) => Math.hypot(a[0] - r[(k + r.length - 1) % r.length][0], a[1] - r[(k + r.length - 1) % r.length][1]) > 0.012);
      return (G.ringArea(r) > 0 !== out ? r.slice().reverse() : r).flatMap((a) => [Math.round((a[0] - this.x) * 100), Math.round((a[1] - this.z) * 100)]);
    };
    const [k, bay = 4, floor = 4] = o.pat || [PLAIN], rh = o.rh || 0, from = (o.from ?? y0) + this.up;
    if (y0 > 0.4 || this.up < 0) y0 += this.up; // whatever stands on the ground keeps its foundations
    y1 += this.up;
    this.parts.push([Math.round(y0 * 100), Math.round(y1 * 100), o.shape || 0, Math.round(rh * 100), o.dir ?? -1, o.across || 0, col, o.roof ?? col, [fix(ring, true), ...(o.holes || []).map((h) => fix(h, false))],
      [k, Math.round(bay * 100), Math.round(floor * 100), Math.round(from * 100), Math.round((o.flood ?? this.flood ?? 0.25) * 100), o.lit === undefined ? 40 : Math.round(o.lit * 100), Math.round((o.skew || 0) * 100)]]);
  }
  /** A skin over cross-sections, each as many points [x, y, z] round it: whatever is not upright. col: one colour, or one for each side; o.windows: the sides that have some; o.whole: a building with one of these keeps all its parts, however far away. See `skin` in landmarks.js. */
  skin(sections, col, o = {}) {
    const [k, bay = 1] = o.pat || [PLAIN], flat = sections.map((r) => r.flatMap(([x, y, z]) => [x - this.x, y + this.up, z - this.z].map((v) => Math.round(v * 100)))), high = flat.flatMap((f) => f.filter((_, i) => i % 3 === 1));
    this.parts.push([Math.min(...high), Math.max(Math.min(...high) + 1, ...high), 9, 0, -1, (o.smooth ? 1 : 0) + (o.whole ? 2 : 0), col, o.windows || [], flat, [k, Math.round(bay * 100), 0, 0, Math.round((o.flood ?? this.flood ?? 0.25) * 100), Math.round((o.lit ?? 0.4) * 100), 0]]);
  }
  /** What follows stands on the ground under these points: at the height that `q` of them lie below. */
  settle(points, q = 0.4) {
    if (!this.steps) (this.steps = true), (this.y = this.low); // everything is then measured from the lowest ground
    const h = points.map((p) => this.H(p[0], p[1])).sort((a, b) => a - b);
    this.up = h[Math.floor((h.length - 1) * q)] + 0.14 - this.y;
  }
  /** A line the car cannot cross, for what the map's own outline misses. */
  block(points, closed = true) {
    points.forEach((a, i) => {
      const b = points[i + 1] ?? (closed ? points[0] : null);
      if (b) this.solid.push([...a, ...b].map((v) => Math.round(v * 10) / 10));
    });
  }
  /** The wall from a to b; everything is measured along it and away from the building, which has `inside` in it. */
  face(a, b, inside) {
    return new Face(this, a, b, inside);
  }
  /** Four faces of a quad, in order. */
  faces(q) {
    const c = [0, 1].map((k) => q.reduce((s, p) => s + p[k], 0) / q.length);
    return q.map((a, i) => this.face(a, q[(i + 1) % q.length], c));
  }
  /** Every wall of a ring of any shape, each facing away from the inside of it. */
  around(ring) {
    const s = G.ringArea(ring) > 0 ? 1 : -1;
    return ring.map((a, i) => [a, ring[(i + 1) % ring.length]]).filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.05).map(([a, b]) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [((b[1] - a[1]) / L) * s, (-(b[0] - a[0]) / L) * s];
      return this.face(a, b, [(a[0] + b[0]) / 2 - n[0], (a[1] + b[1]) / 2 - n[1]]);
    });
  }
}
class Face {
  constructor(S, a, b, inside) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    let n = [-d[1], d[0]];
    if ((inside[0] - a[0]) * n[0] + (inside[1] - a[1]) * n[1] > 0) n = [-n[0], -n[1]];
    Object.assign(this, { S, a, L, d, n });
  }
  at(u, v) {
    return [this.a[0] + this.d[0] * u + this.n[0] * v, this.a[1] + this.d[1] * u + this.n[1] * v];
  }
  quad(u0, u1, v0, v1) {
    return [this.at(u0, v0), this.at(u1, v0), this.at(u1, v1), this.at(u0, v1)];
  }
  box(u0, u1, v0, v1, y0, y1, col, o) {
    this.S.prism(this.quad(u0, u1, v0, v1), y0, y1, col, o);
  }
  /** A straight slanting bar, t thick, from (u0, y0) to (u1, y1). */
  beam(u0, y0, u1, y1, t, v0, v1, col, o) {
    this.box(u0, u1, v0, v1, y0, y0 + t, col, { ...o, dir: (this.along() + (u1 < u0 ? 180 : 0)) % 360, skew: y1 - y0 });
  }
  /** A wall whose top slopes from ya at u0 to yb at u1. */
  slope(u0, u1, v0, v1, y0, ya, yb, col, o) {
    this.box(u0, u1, v0, v1, y0, Math.max(ya, yb), col, { ...o, shape: 3, rh: Math.abs(yb - ya), dir: (this.along() + (yb > ya ? 180 : 0)) % 360 });
  }
  along() {
    return ((Math.atan2(this.d[0], -this.d[1]) * 180) / Math.PI + 360) % 360;
  }
  /** Upright strips, n + 1 of them from u0 to u1. */
  fins(u0, u1, n, w, v0, v1, y0, y1, col, o) {
    for (let k = 0; k <= n; k++) {
      const u = u0 + ((u1 - u0) * k) / n;
      this.box(u - w / 2, u + w / 2, v0, v1, y0, y1, col, o);
    }
  }
  /** Lying strips at the heights given, t thick. */
  slabs(u0, u1, ys, t, v0, v1, col, o) {
    for (const y of ys) this.box(u0, u1, v0, v1, y, y + t, col, o);
  }
  columns(us, v, r, y0, y1, col, sides = 12) {
    for (const u of us) {
      const [x, z] = this.at(u, v), ring = (q) => Array.from({ length: sides }, (_, i) => [x + Math.cos((i / sides) * 6.2832) * q, z + Math.sin((i / sides) * 6.2832) * q]);
      this.S.prism(ring(r * 1.02), y0 + 0.3, y0 + (y1 - y0) * 0.5, col);
      this.S.prism(ring(r * 0.9), y0 + (y1 - y0) * 0.5, y1 - 0.45, col);
      this.box(u - r * 1.35, u + r * 1.35, v - r * 1.35, v + r * 1.35, y0, y0 + 0.3, col);
      this.box(u - r * 1.3, u + r * 1.3, v - r * 1.3, v + r * 1.3, y1 - 0.45, y1, col);
    }
  }
  /** Triangular gable with a frame, as over a temple front. */
  pediment(u0, u1, v0, v1, y, h, col, inner = col) {
    const across = (Math.atan2(this.d[0], -this.d[1]) * 180) / Math.PI; // the roof slopes along the facade
    this.S.prism(this.quad(u0, u1, v0, v1), y, y + h, col, { shape: 1, rh: h - 0.45, dir: (across + 360) % 360, roof: col });
    this.S.prism(this.quad(u0 + 1.1, u1 - 1.1, v1, v1 + 0.02), y + 0.5, y + h - 0.45, inner, { shape: 1, rh: h - 0.96, dir: (across + 360) % 360, roof: inner });
  }
  steps(u0, u1, v0, n, col, rise = 0.16, run = 0.36) {
    for (let k = 0; k < n; k++) this.box(u0 - (n - k) * run * 0, u1, v0, v0 + (n - k) * run, 0, (k + 1) * rise, col);
  }
  sign(text, u, v, y, h, col = 0x3a3a38, o = {}) {
    const [x, z] = this.at(u, v + 0.05);
    this.S.signs.push([text, Math.round((x - this.S.x) * 100), Math.round((y + this.S.up) * 100), Math.round((z - this.S.z) * 100), Math.round(Math.atan2(this.n[1], this.n[0]) * 1000), Math.round(h * 100), col, o.glow ?? 0, o.serif ? 1 : 0]);
  }
}
export const range = (a, b, n) => Array.from({ length: n }, (_, k) => a + ((b - a) * k) / (n - 1 || 1));
export const every = (a, step, n) => Array.from({ length: n }, (_, k) => a + step * k);
/** Pushes a ring outwards (or inwards) by d metres. */
export function grow(ring, d) {
  const s = G.ringArea(ring) > 0 ? 1 : -1, n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n], b = ring[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
    const na = [(u[1] / lu) * s, (-u[0] / lu) * s], nb = [(v[1] / lv) * s, (-v[0] / lv) * s], m = [na[0] + nb[0], na[1] + nb[1]], k = Math.min(2, 2 / Math.max(0.2, m[0] * m[0] + m[1] * m[1]));
    return [p[0] + m[0] * k * d, p[1] + m[1] * k * d];
  });
}
/** The smallest upright rectangle round a ring, long side first. */
export function rect(ring) {
  let best = 1e18, out = ring;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 2) return;
    const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], u = ring.map((p) => p[0] * d[0] + p[1] * d[1]), v = ring.map((p) => -p[0] * d[1] + p[1] * d[0]), [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)];
    if ((u1 - u0) * (v1 - v0) > best - 1e-6) return;
    best = (u1 - u0) * (v1 - v0);
    out = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([p, q]) => [p * d[0] - q * d[1], p * d[1] + q * d[0]]);
    if (u1 - u0 < v1 - v0) out.push(out.shift());
  });
  return out;
}
export const circle = (x, z, r, n = 32) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.2832) * r, z + Math.sin((i / n) * 6.2832) * r]);

/** One wing in the manner of the old school buildings: plinth, plaster, white trimmings, tiled roof. */
export function wing(S, q, { h = 14.2, floors = 3, wall = 0xe5bb5e, trim = WHITE, tiles = TILES, bay = 3.3, base = 1.1, roof = 3.4, settle = 0 } = {}) {
  const H = (h - base) / floors;
  if (settle) S.settle([...q, ...S.faces(q).map((F) => F.at(F.L / 2, 1))], 0.45);
  S.prism(grow(q, 0.12), 0, base, 0xb8b1a2);
  S.prism(q, base, h, wall, { pat: [NEO, bay, H], from: base });
  for (let f = 1; f < floors; f++) S.prism(grow(q, 0.14), base + H * f - 0.2, base + H * f + 0.16, trim);
  S.prism(grow(q, 0.55), h - 0.55, h + 0.1, trim);
  S.prism(grow(q, 0.8), h + 0.1, h + 0.1 + roof, 0x5d4a3c, { shape: 2, rh: roof - 0.12, roof: tiles });
  for (const F of S.faces(q)) {
    F.box(-0.14, 0.95, -0.5, 0.14, base, h - 0.5, trim);
    F.box(F.L - 0.95, F.L + 0.14, -0.5, 0.14, base, h - 0.5, trim);
  }
}
/** A white doorway with a small gable, a dark green door and a few steps. */
export function doorway(F, u, { w = 4.6, h = 5.4, door = 0x24402f, trim = WHITE, steps = 5 } = {}) {
  F.box(u - w / 2, u + w / 2, 0, 0.9, 0, h, trim);
  F.box(u - w / 2 + 1, u + w / 2 - 1, 0.88, 0.94, steps * 0.16, h - 1.4, door);
  F.columns([u - w / 2 + 0.45, u + w / 2 - 0.45], 1.3, 0.3, steps * 0.16, h - 0.4, trim, 10);
  F.box(u - w / 2 - 0.3, u + w / 2 + 0.3, 0, 1.8, h - 0.4, h + 0.2, trim);
  F.pediment(u - w / 2 - 0.3, u + w / 2 + 0.3, 0, 1.8, h + 0.2, 1.5, trim, 0xe5bb5e);
  F.steps(u - w / 2 - 0.6, u + w / 2 + 0.6, 1.8, steps, 0xe6e1d6);
  F.box(u - w / 2 - 0.6, u + w / 2 + 0.6, 0, 1.8, 0, steps * 0.16, 0xe6e1d6);
}
/** A town palace or grand hotel: plinth, tall framed windows, bands, a heavy cornice, pilasters at the corners. */
export function palace(S, ring, { h, floors, wall, trim = WHITE, bay = 3.4, base = 1, cornice = 1, attic = 0, roof = 0xb4aca0, balconies = [], flood = 0.45, holes, ground = 0, shade = 0x7d2f2a } = {}) {
  const H = (h - base) / floors;
  S.prism(grow(ring, 0.15), 0, base, 0xb8b1a2, { holes });
  S.prism(ring, base, h, wall, { pat: [NEO, bay, H], from: base, roof, flood, holes });
  if (ground) S.prism(grow(ring, 0.1), base, base + H * ground, 0xd9d2c2, { pat: [SLABS, bay / 2, 0.7], holes });
  for (let f = 1; f < floors; f++) S.prism(grow(ring, 0.14), base + H * f - 0.18, base + H * f + 0.12, trim, { flood, holes });
  S.prism(grow(ring, cornice), h - 0.7, h + 0.15, trim, { roof, flood, holes });
  S.prism(grow(ring, 0.15), h + 0.15, h + 1.15, trim, { roof, flood, holes: holes || [grow(ring, -0.5)] });
  if (attic) S.prism(grow(ring, -2.6), h, h + attic, wall, { pat: [NEO, bay, attic], roof, holes });
  for (const F of S.around(ring)) {
    if (F.L < 6) continue;
    for (const [a, b] of [[-0.14, 0.9], [F.L - 0.9, F.L + 0.14]]) F.box(a, b, -0.5, 0.2, base, h - 0.6, trim, { flood });
    const n = Math.max(1, Math.round(F.L / bay)), w = F.L / n;
    if (ground) for (let k = 0; k < n; k++) { // shop windows under awnings, or doors
      F.box(w * k + w * 0.18, w * (k + 1) - w * 0.18, 0, 0.16, 0.5, base + H * ground - 0.9, 0x20252a, { pat: [GLASS, 1.4, 3], lit: 0.9 });
      if (shade !== null && F.L > 14 && k % 2) F.box(w * k + w * 0.12, w * (k + 1) - w * 0.12, 0, 1.3, base + H * ground - 1.25, base + H * ground - 1, shade);
    }
    if (F.L > 11) for (const f of balconies) for (let k = 0; k < n; k++) {
      F.box(w * (k + 0.2), w * (k + 0.8), 0, 0.95, base + H * f + 0.1, base + H * f + 0.28, trim);
      F.box(w * (k + 0.2), w * (k + 0.8), 0.88, 0.94, base + H * f + 0.35, base + H * f + 1.15, 0x23262a);
    }
  }
}
/** A row of columns carrying a gable or a balustrade. */
export function portico(F, u0, u1, n, { v = 3, r = 0.5, y0 = 1.2, y1 = 9, gable = 2.6, col = MARBLE, steps = 6, inner, back = -0.3 } = {}) {
  F.box(u0 - 0.6, u1 + 0.6, back, v + 0.7, 0, y0, col);
  F.steps(u0 - 0.6, u1 + 0.6, v + 0.7, steps, col, y0 / steps);
  F.columns(range(u0 + r * 1.4, u1 - r * 1.4, n), v - 0.2, r, y0, y1, col);
  F.box(u0 - 0.2, u1 + 0.2, back, v + 0.6, y1, y1 + 1.3, col, { flood: 0.8 });
  if (gable) F.pediment(u0 - 0.6, u1 + 0.6, back - 1, v + 0.9, y1 + 1.3, gable, col, inner ?? col);
}
