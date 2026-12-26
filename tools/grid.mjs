// What every map has in common, whatever the city: squares, streets as numbers, chance that is the same for everybody. Nothing in here knows a place.
export const CHUNK = 250; // metres
export const CELL = 25; // terrain cell, metres

/** Deterministic hash -> [0,1). */
export function rnd(a, b = 0, c = 0) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  h = Math.imul(h, 2246822519);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

/** Smooth value noise, period `s` metres. */
export function noise(x, z, s, seed = 0) {
  const fx = x / s, fz = z / s;
  const i = Math.floor(fx), j = Math.floor(fz);
  const u = fx - i, v = fz - j;
  const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
  const a = rnd(i, j, seed), b = rnd(i + 1, j, seed), c = rnd(i, j + 1, seed), d = rnd(i + 1, j + 1, seed);
  return (a + (b - a) * su) * (1 - sv) + (c + (d - c) * su) * sv;
}

export function pointInRing(x, z, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const zi = ring[i][1], zj = ring[j][1];
    if (zi > z !== zj > z && x < ((ring[j][0] - ring[i][0]) * (z - zi)) / (zj - zi) + ring[i][0]) inside = !inside;
  }
  return inside;
}
/** The same for a ring that is written flat: x, z, x, z ... */
export function inRing(r, x, z) {
  let odd = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) odd = !odd;
  return odd;
}

export function ringArea(r) {
  let a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1];
  return a / 2;
}

/** A ring without corners that are on top of each other or on the line between their neighbours. */
export function cleanRing(r) {
  let out = r.filter((p, i) => {
    const q = r[(i + r.length - 1) % r.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.25;
  });
  out = out.filter((p, i) => {
    const a = out[(i + out.length - 1) % out.length], b = out[(i + 1) % out.length];
    const cross = (p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0]);
    return Math.abs(cross) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1) > 0.12;
  });
  return out;
}

/** The same for a round one with so many corners that every one of them lies on the line between its neighbours: then every second one goes first. */
export function tidyRing(r) {
  for (let q = r; q.length >= 3; q = q.filter((_, i) => i % 2 === 0)) {
    const out = cleanRing(q);
    if (out.length >= 3) return out;
  }
  return [];
}

/** Uniform-grid spatial hash. */
export class Hash {
  /** order: a number for everything in it, by which each square is sorted, whatever comes first. */
  constructor(size, order) {
    this.s = size;
    this.m = new Map();
    this.order = order;
  }
  insert(x0, z0, x1, z1, v) {
    const s = this.s;
    for (let i = Math.floor(x0 / s); i <= Math.floor(x1 / s); i++)
      for (let j = Math.floor(z0 / s); j <= Math.floor(z1 / s); j++) {
        const k = i * 100003 + j;
        const a = this.m.get(k);
        if (!a) this.m.set(k, [v]);
        else {
          let n = a.length;
          if (this.order) for (const o = this.order(v); n && this.order(a[n - 1]) > o; ) n--;
          a.splice(n, 0, v);
        }
      }
  }
  /** Takes out again what is no longer wanted there. gone: is it one of those? */
  remove(x0, z0, x1, z1, gone) {
    const s = this.s;
    for (let i = Math.floor(x0 / s); i <= Math.floor(x1 / s); i++)
      for (let j = Math.floor(z0 / s); j <= Math.floor(z1 / s); j++) {
        const k = i * 100003 + j, left = this.m.get(k)?.filter((v) => !gone(v));
        if (left?.length) this.m.set(k, left);
        else this.m.delete(k);
      }
  }
  query(x0, z0, x1, z1) {
    const s = this.s;
    const out = new Set();
    for (let i = Math.floor(x0 / s); i <= Math.floor(x1 / s); i++)
      for (let j = Math.floor(z0 / s); j <= Math.floor(z1 / s); j++) {
        const a = this.m.get(i * 100003 + j);
        if (a) for (const v of a) out.add(v);
      }
    return out;
  }
}

/** Is a place within the walls [ax, az, bx, bz] that go round a house? */
export function behind(walls, x, z) {
  let odd = false;
  for (const [ax, az, bx, bz] of walls) if (az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax)) odd = !odd;
  return odd;
}

/** A ring [x, z, x, z, …] with each corner as the step from the one before: a third less to download. And back, in place. */
export const toSteps = (r) => r.map((v, i) => (i < 2 ? v : v - r[i - 2]));
export const fromSteps = (r) => { for (let i = 2; i < r.length; i++) r[i] += r[i - 2]; };

// People on the pavement: sampled every STRIDE metres along a street, at these distances from the kerb.
export const STRIDE = 2;
export const STEPS = [0.45, 0.7, 1, 1.4, 1.9, 2.5, 3.2];
