// Where can something happen so that the driver sees it, and has it been seen?
import * as THREE from 'three';

const _v = new THREE.Vector3();
const cross = (w, x, z, dx, dz) => {
  // along the ray (x, z) + t (dx, dz): where it meets this wall, or -1
  const ex = w[2] - w[0], ez = w[3] - w[1], den = dx * ez - dz * ex;
  if (Math.abs(den) < 1e-6) return -1;
  const u = ((w[0] - x) * dz - (w[1] - z) * dx) / den;
  return u < 0 || u > 1 ? -1 : ((w[0] - x) * ez - (w[1] - z) * ex) / den;
};

export class Stage {
  constructor(g, places) { Object.assign(this, { ...g, places }); }

  /** Calls f(t, top) for every wall over the line from (x, z) along the unit vector (dx, dz). */
  walls(x, z, dx, dz, reach, f) {
    for (let d = 0; d < reach; d += 30) {
      const ax = x + dx * d, az = z + dz * d, l = Math.min(30, reach - d), bx = ax + dx * l, bz = az + dz * l;
      for (const c of this.city.around((ax + bx) / 2, (az + bz) / 2, 16)) for (const w of c.walls.query(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz))) {
        const t = cross(w, x, z, dx, dz);
        if (t > 0.3 && t < reach && f(t, w[4])) return true;
      }
    }
    return false;
  }
  /** Nothing built between the eye and the point. */
  open(x, y, z) {
    const p = this.camera.position, dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz) || 1, rise = (y - p.y) / l;
    return !this.walls(p.x, p.z, dx / l, dz / l, Math.min(l - 0.6, 260), (t, top) => p.y + rise * t < top);
  }
  visible(x, y, z, far = 90) {
    if (this.camera.position.distanceTo(_v.set(x, y, z)) > far) return false;
    _v.project(this.camera);
    return _v.z < 1 && Math.abs(_v.x) < 0.94 && Math.abs(_v.y) < 0.86 && this.open(x, y, z);
  }
  /** In the mirror: behind the cab, in its own street. */
  mirrored(x, z, near, far) {
    const { car } = this, dx = x - car.x, dz = z - car.z, u = dx * Math.cos(car.h) + dz * Math.sin(car.h), v = -dx * Math.sin(car.h) + dz * Math.cos(car.h);
    return u < -near && u > -far && Math.abs(v) < 2 - u * 0.16;
  }
  /** Highest roof line in direction h: { tan, d } seen from the driver's eye. */
  skyline(h, near = 0, reach = 240) {
    const { car } = this, y = car.y + 1.25, best = { tan: 0, d: reach };
    this.walls(car.x, car.z, Math.cos(h), Math.sin(h), reach, (t, top) => {
      const k = (top - y) / t;
      if (t > near && k > best.tan) (best.tan = k), (best.d = t);
      return false;
    });
    return best;
  }

  /** The road in front of the cab, straight on through the junctions: [{ e, dir, run }]. */
  road(reach) {
    const { nav, car } = this, hit = nav.under(car, 14, (e) => e.main && e.cls < 6), out = [];
    if (!hit) return out;
    let { e, s } = hit, [, , dx, dz] = nav.at(e, s, 1), dir = dx * Math.cos(car.h) + dz * Math.sin(car.h) >= 0 ? 1 : -1, run = dir > 0 ? -s : s - e.len;
    for (let k = 0; k < 9 && run < reach; k++) {
      out.push({ e, dir, run });
      run += e.len;
      [, , dx, dz] = nav.at(e, e.len - 0.1, dir);
      let best = null, bd = 0.6;
      for (const o of nav.nodes[dir > 0 ? e.b : e.a].out) {
        if (o.e === e || !o.e.main || o.e.cls > 5) continue;
        const [, , ox, oz] = nav.at(o.e, 0.1, o.dir), dot = dx * ox + dz * oz;
        if (dot > bd) (bd = dot), (best = o);
      }
      if (!best) break;
      ({ e, dir } = best);
    }
    return out;
  }
  /**
   * A free piece of pavement ahead, r wide (and `wide` long, along the kerb), `back` metres behind the kerb or, if negative, in
   * front of the wall. h looks across the street, f towards the traffic that comes. Never one that would make something pop up before the driver's eyes.
   */
  ahead({ min = 46, max = 110, r = 0.5, back = 1, wide = 0, side = 0, low = false } = {}) {
    const { nav, places } = this, list = [];
    for (const { e, dir, run } of this.road(max)) {
      for (let q = Math.max(6 + wide / 2, min - run); q < e.len - 6 - wide / 2 && run + q < max; q += 3.1) {
        const [cx, cz, ux, uz] = nav.at(e, q, dir), lane = (dir > 0 ? e.fwd : e.bwd).at(-1) ?? 0;
        for (const k of [1, -1]) {
          if (side && k !== side) continue;
          const b = back < 0 ? Math.max(0.7, e.walk + back) : Math.min(back, Math.max(0.65, e.walk - r)), o = k * (e.hw + b + (nav.beyond(e, k * dir)?.[0] || 0));
          list.push({ cx, cz, lane, x: cx - uz * o, z: cz + ux * o, h: Math.atan2(-ux * k, uz * k), f: Math.atan2(-ux * k - uz * 0.9, uz * k - ux * 0.9), ux, uz, d: run + q, e, side: k, rank: run + q + Math.random() * 30 + Math.abs(o - lane) * 5 });
        }
      }
    }
    list.sort((a, b) => a.rank - b.rank);
    let tried = 0, best = null, most = 1;
    for (const p of list) {
      const free = (x, z) => places.clear(x, z, r, r + 0.12) && nav.offRoad(x, z);
      let ok = free(p.x, p.z);
      for (let w = 0.9; ok && w <= wide / 2 + 0.01; w += 0.9) ok = free(p.x + p.ux * w, p.z + p.uz * w) && free(p.x - p.ux * w, p.z - p.uz * w);
      p.y = places.y(p.x, p.z);
      if (!ok || (p.d < 62 && this.visible(p.x, p.y + 1, p.z, 200))) continue;
      if (++tried > 14) break;
      const n = this.sees(p, low);
      if (n <= most || !places.paved(p.x, p.z)) continue;
      (most = n), (best = p);
      if (n > 3) break;
    }
    return best;
  }
  /** From how many of four points on the way there the place is not behind a trunk or, for low things, a parked car. */
  sees(p, low) {
    const S = [];
    for (const c of this.city.around(p.x, p.z, 44)) {
      const near = (A, r, f) => { if (A) for (let k = 0; k < A.length; k += 3) if (Math.abs(A[k] - p.x) < 42 && Math.abs(A[k + 1] - p.z) < 42) f(A[k], A[k + 1], A[k + 2], r); };
      near(c.solid, 0.12, (x, z, r, q) => S.push(x, z, Math.min(r, 0.4) + q)), near(c.d?.spots, 0, (x, z, r) => r > 0.45 && S.push(x, z, r * 0.6));
      if (low) near(c.d?.solid, 0, (x, z, h) => { for (const u of [-1.3, 0, 1.3]) S.push(x + Math.cos(h) * u, z + Math.sin(h) * u, 0.85); });
    }
    let n = 0;
    for (const t of [12, 19, 27, 36]) {
      const ex = p.cx - p.ux * t - p.uz * p.lane, ez = p.cz - p.uz * t + p.ux * p.lane, dx = p.x - ex, dz = p.z - ez, l2 = dx * dx + dz * dz;
      let free = true;
      for (let k = 0; free && k < S.length; k += 3) {
        const q = ((S[k] - ex) * dx + (S[k + 1] - ez) * dz) / l2;
        if (q > 0.05 && q < 0.985) free = Math.hypot(ex + dx * q - S[k], ez + dz * q - S[k + 1]) > S[k + 2];
      }
      if (free) n++;
    }
    return n;
  }
}
