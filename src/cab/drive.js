// Arcade-real driving: a bicycle model with grip limits, plus body movement and collisions.
import * as THREE from 'three';
import { apart, ROOM } from '../game/decks.js';
import { HALF, Springs } from './springs.js';

const G = 9.81;
export const WHEELBASE = 2.7;
const EASE = 2; // metres a second every second that a cab loses when nobody gives gas, see help.js
const TALL = 1.6; // metres
const KERB = 0.14;
/** How far the front wheels turn at full lock, in radians: less and less with speed. */
export const lockAt = (v) => 0.6 / (1 + v * v * 0.011);
const clamp = THREE.MathUtils.clamp;
/** What a cab can do: how hard it pulls, how much the air holds it back, how it brakes and holds the road, where it stops pulling (metres a second), how fast its engine turns and how loud it is.
    fine: the one that comes with the finer pass, about a tenth better at everything, and quieter. */
export const TUNES = {
  plain: { pull: 1, drag: 1, brake: 1, grip: 1, most: 41, revs: 1, noise: 1 },
  fine: { pull: 1.14, drag: 0.8, brake: 1.12, grip: 1.1, most: 46, revs: 0.88, noise: 0.72 },
};

export class Car {
  constructor(city, nav) {
    this.city = city;
    this.nav = nav;
    this.tune = TUNES.plain;
    this.x = this.z = 0;
    this.h = 0; // heading: angle in the x,z plane, 0 = east, PI/2 = south
    this.v = 0; // forward speed m/s
    this.deck = 0; // how high the road is above the ground here, see game/decks.js
    this.side = 0; // sideways slip m/s
    this.drift = 0; // how loose the tail is, 0 to 1
    this.hold = 0; // seconds that the brake still only holds the car
    this.yaw = 0;
    this.steer = 0;
    this.quat = new THREE.Quaternion();
    this.pos = new THREE.Vector3();
    this.up = new THREE.Vector3(0, 1, 0);
    this.lean = { p: 0, vp: 0, r: 0, vr: 0, y: 0, vy: 0 }; // from braking, turning and the asphalt
    this.springs = new Springs(); // and from the bumps
    this.travel = 0;
    this.lift = 0; // on the pavement: how high that is
    this.kerbs = [0, 0]; // the same under the front wheels and under the rear ones
    this.gear = 1;
    this.rpm = 0.8;
    this.hits = [];
    this.accel = this.lateral = 0;
    this.sunlit = 1;
  }

  place(x, z, h) {
    Object.assign(this, { x, z, h, v: 0, side: 0, yaw: 0, steer: 0, drift: 0, deck: undefined });
    this.settle(1);
  }

  /** How high the road is at x, z, for us: on the bridge or under it. */
  road(x, z) { return this.city.H(x, z) + (this.nav?.decks?.at(x, z, this.deck) || 0); }

  update(dt, input, wet, movers) {
    const n = Math.max(1, Math.ceil(dt / 0.012));
    this.hits.length = 0;
    this.against = null; // what the cab leans on, however gently
    if (this.blow) this.hits.push(this.blow), (this.blow = null);
    for (let i = 0; i < n; i++) this.step(dt / n, input, wet, movers);
    this.settle(dt);
  }

  step(dt, input, wet, movers) {
    const c = Math.cos(this.h), s = Math.sin(this.h);
    const mu = 0.95 - 0.34 * wet, T = this.tune;
    const speed = Math.abs(this.v);

    // steering eases in, and full lock shrinks with speed
    const want = input.steer * lockAt(speed);
    const rate = (Math.abs(want) < Math.abs(this.steer) ? 3.4 : 2.1) / (1 + speed * 0.05);
    this.steer += clamp(want - this.steer, -rate * dt, rate * dt);

    // engine, brakes, drag, hill
    const grade = (this.road(this.x + c, this.z + s) - this.road(this.x - c, this.z - s)) / 2;
    let a = -G * grade * 0.85 - 0.0011 * T.drag * this.v * speed - Math.sign(this.v) * 0.14;
    if (input.gas > 0) {
      if (this.v < -0.4) a += 7;
      else a += input.gas * T.pull * Math.min(3.7, 46 / (speed + 3)) * (this.v > T.most ? 0 : 1);
    }
    let brake = 0;
    if (input.brake > 0) {
      // whoever brakes to a stop wants to stand there: it takes a second press, or patience, to go backwards
      if (this.v > 0.4) (brake = input.brake * 9.2 * mu * T.brake), (this.hold = 1.2);
      else if (input.stay || (this.hold -= dt) > 0) brake = 9;
      else if (this.v > -7) a -= input.brake * 2.6; // reverse
    } else this.hold = 0;
    if (input.hand) brake = Math.max(brake, 5.2 * mu * (1 - 0.8 * Math.abs(input.steer)));
    if (!input.gas && !input.brake) brake = Math.max(brake, speed < 0.35 ? 2.5 : input.ease ? EASE : 0);
    if (brake) {
      const dv = brake * dt;
      if (speed <= dv) (this.v = 0), (a = 0);
      else this.v -= Math.sign(this.v) * dv;
    }
    this.v += a * dt;
    this.braking = brake > 1 || (input.brake > 0 && this.v > 0.4);

    // cornering limited by grip; beyond it the car runs wide
    const loose = input.hand && this.v > 5;
    this.drift += ((loose ? 1 : 0) - this.drift) * Math.min(1, dt * (loose ? 8 : 2.5));
    const grip = mu * G * T.grip * (loose ? 0.62 : 1);
    let yaw = (this.v * Math.tan(this.steer)) / WHEELBASE;
    const latAcc = yaw * this.v;
    if (Math.abs(latAcc) > grip) yaw *= grip / Math.abs(latAcc);
    // the handbrake lets the tail go: the nose turns in faster than the car does, by some thirty degrees
    yaw += this.drift * (input.steer - Math.atan2(-this.side, speed + 1) * 2) * Math.min(1, speed / 9);
    this.yaw += (yaw - this.yaw) * Math.min(1, dt * 11);
    const slip = Math.abs(latAcc) > grip * 0.92 ? clamp((Math.abs(latAcc) - grip * 0.92) * 0.18, 0, 2.6) : 0;
    this.side += (-Math.sign(this.steer * this.v) * slip - this.side) * Math.min(1, dt * (5 - 3.4 * this.drift));
    this.slip = Math.abs(this.side) + (brake > 7.5 * mu * T.brake && speed > 7 ? 1 : 0);
    this.h += this.yaw * dt;
    // and while it slides it keeps going where it was going
    const turn = this.yaw * dt * this.drift, ct = Math.cos(turn), st = Math.sin(turn);
    [this.v, this.side] = [this.v * ct + this.side * st, this.side * ct - this.v * st];

    this.x += (c * this.v - s * this.side) * dt;
    this.z += (s * this.v + c * this.side) * dt;
    this.travel += this.v * dt;
    this.accel += (a - Math.sign(this.v) * (speed > 0.1 ? brake : 0) - this.accel) * Math.min(1, dt * 9);
    this.lateral += (clamp(this.yaw * this.v, -12, 12) - this.lateral) * Math.min(1, dt * 9);

    this.collide(movers);

    // automatic gearbox, for the engine note and rev counter
    const kmh = speed * 3.6;
    const ups = [18, 36, 58, 84, 999], g = this.gear - 1;
    if (kmh > ups[g] && this.gear < 5) this.gear++;
    else if (g > 0 && kmh < ups[g - 1] - 9) this.gear--;
    const top = [30, 52, 78, 108, 170][this.gear - 1];
    const target = Math.max(0.82, (kmh / top) * 5 * T.revs + (input.gas ? 0.5 : 0) + (speed < 1.5 ? input.gas * 1.1 : 0));
    this.rpm += (Math.min(target, 6.2) - this.rpm) * Math.min(1, dt * 5);
  }

  /** by: whoever we hit, if somebody drives it. Then each of the two takes half of the blow, on their own page. Who did not run into anybody only makes room here, and hears of the blow from the other page (`bumped`): or a cab that brushes past would drag this one along. */
  hit(nx, nz, depth, kind, bounce = 0.25, by = null, them = by) {
    const half = by ? 0.5 : 1, was = Math.hypot(this.v, this.side);
    this.against = kind;
    this.x += nx * depth * half;
    this.z += nz * depth * half;
    const c = Math.cos(this.h), s = Math.sin(this.h);
    let vx = c * this.v - s * this.side, vz = s * this.v + c * this.side;
    const own = -(vx * nx + vz * nz), into = own + (by ? by.vx * nx + by.vz * nz : 0);
    if (into <= 0 || (by && own < 0.6)) return;
    vx += nx * into * (1 + bounce) * half;
    vz += nz * into * (1 + bounce) * half;
    // scraping along costs speed too
    const k = 1 - Math.min(0.25, into * 0.03);
    this.v = (vx * c + vz * s) * k;
    this.side = (-vx * s + vz * c) * 0.4;
    if (into > 0.6) this.hits.push({ force: into, own, kind, by, way: [-nx, -nz], was, them });
  }
  /** Another cab has run into us, says its driver's page. way: where to. force: how fast it came. */
  bumped([x, z], force) {
    const c = Math.cos(this.h), s = Math.sin(this.h), v = force * 0.55;
    this.v += (x * c + z * s) * v;
    this.side += (z * c - x * s) * v * 0.4;
    this.blow = { force, own: 0, kind: 'car' };
  }

  collide(movers) {
    const R = 0.88;
    for (const o of [1.45, 0.45, -0.55, -1.4]) {
      const c = Math.cos(this.h), s = Math.sin(this.h);
      let px = this.x + c * o, pz = this.z + s * o, low;
      const push = (nx, nz, depth, kind, ...more) => {
        this.hit(nx, nz, depth, kind, ...more);
        px += nx * depth;
        pz += nz * depth;
      };
      // walls belong to the square their building's middle is in, and a stadium reaches far out of it
      const walls = [this.city.rocks];
      for (const ch of this.city.around(px, pz, 170)) walls.push(ch.walls), ch.rails && walls.push(ch.rails);
      for (const W of walls)
        for (const w of W?.query(px - R, pz - R, px + R, pz + R) || []) {
          const y = w.length > 5 ? (low ??= this.road(px, pz)) : this.y; // on a ramp the nose is not as high as the middle
          if (y + TALL < w[5] || (y > w[4] && (this.deck || w.length > 5)) || (this.deck < -ROOM && w.length < 6)) continue; // it is on the bridge above us, or we are on one above it, or it is a house on the ground while we are below
          const dx = w[2] - w[0], dz = w[3] - w[1];
          const t = clamp(((px - w[0]) * dx + (pz - w[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
          const ex = px - (w[0] + dx * t), ez = pz - (w[1] + dz * t), d = Math.hypot(ex, ez);
          if (d < R && d > 1e-4) push(ex / d, ez / d, R - d, 'wall');
        }
      if (Math.abs(this.deck) < ROOM) for (const ch of this.city.around(px, pz, 4)) {
        for (const S of [ch.solid, ch.d?.spots]) for (let q = 0; q < (S?.length || 0); q += 3) {
          const ex = px - S[q], ez = pz - S[q + 1], r = R + S[q + 2] * (S === ch.solid ? 1 : 0.6), d2 = ex * ex + ez * ez;
          if (d2 < r * r && d2 > 1e-6) {
            const d = Math.sqrt(d2);
            push(ex / d, ez / d, r - d, 'tree');
          }
        }
        const P = ch.d?.solid;
        if (P) for (let q = 0; q < P.length; q += 3) this.box(px, pz, R, P[q], P[q + 1], P[q + 2], 2.12, 0.86, 'parked', push);
      }
      for (const m of movers) if (!apart(this, m) && Math.abs(m.x - px) < 4 + m.len / 2 && Math.abs(m.z - pz) < 4 + m.len / 2) this.box(px, pz, R, m.x, m.z, m.h, m.len / 2, m.hw ?? 0.9, m.is ?? 'car', push, m);
    }
  }

  box(px, pz, R, bx, bz, bh, hl, hw, kind, push, mover) {
    const dx = px - bx, dz = pz - bz;
    if (dx * dx + dz * dz > (hl + R) * (hl + R) + 2) return;
    const c = Math.cos(bh), s = Math.sin(bh);
    const u = dx * c + dz * s, v = -dx * s + dz * c;
    const cu = clamp(u, -hl, hl), cv = clamp(v, -hw, hw);
    let eu = u - cu, ev = v - cv, d = Math.hypot(eu, ev);
    if (d >= R) return;
    let depth = R - d;
    if (d < 1e-4) {
      // centre is inside: leave by the nearest side
      if (hl - Math.abs(u) < hw - Math.abs(v)) (eu = Math.sign(u)), (ev = 0), (depth = hl - Math.abs(u) + R);
      else (eu = 0), (ev = Math.sign(v)), (depth = hw - Math.abs(v) + R);
      d = 1;
    }
    eu /= d;
    ev /= d;
    push(eu * c - ev * s, eu * s + ev * c, depth, kind, 0.1, mover?.licence ? mover : null, mover);
    if (mover) mover.struck = 2.5;
  }

  /** Sits the car on the road and works out body roll, pitch and bounce. */
  settle(dt) {
    const c = Math.cos(this.h), s = Math.sin(this.h);
    this.deck = this.nav?.decks ? this.nav.decks.follow(this) : 0;
    const v = Math.abs(this.v), step = [1, -1].map((k, i) => {
      const up = this.nav?.offRoad(this.x + c * HALF * k, this.z + s * HALF * k) ? KERB : 0, by = up - this.kerbs[i];
      if (by && v > 1.5) this.kerb = Math.max(this.kerb || 0, Math.min(1, v / 10) * (i ? 0.7 : 1));
      this.kerbs[i] = up;
      return by;
    });
    this.lift = (this.kerbs[0] + this.kerbs[1]) / 2;
    const at = (f, r) => this.road(this.x + c * f - s * r, this.z + s * f + c * r);
    const f = at(HALF, 0), b = at(-HALF, 0), l = at(0, -0.8), r = at(0, 0.8);
    const ty = (f + b + l + r) / 4 + this.lift;
    this.y = dt >= 1 || this.y === undefined ? ty : this.y + (ty - this.y) * Math.min(1, dt * 16);
    const side = Math.atan2(r - l, 1.6), S = this.springs;
    const [x, z, h] = this.was || [this.x, this.z, this.h];
    S.update(dt, f, b, side, step, Math.hypot(this.x - x, this.z - z) + 2 * HALF * Math.abs(Math.sin((this.h - h) / 2)));
    this.was = [this.x, this.z, this.h];
    if (S.thud > 0.8) this.kerb = Math.max(this.kerb || 0, Math.min(1, S.thud / 3));
    const L = this.lean;
    // small constant chatter from the road surface
    if (v > 1) {
      const t = this.travel;
      L.vy += (Math.sin(t * 2.7) * 0.5 + Math.sin(t * 6.1 + 1) * 0.3 + Math.sin(t * 0.9) * 0.7) * 0.016 * Math.min(v, 16) * dt * 6;
    }
    const d = Math.min(dt, 0.033);
    L.vp += (-L.p * 90 - L.vp * 9 + this.accel * 0.62) * d;
    L.vr += (-L.r * 80 - L.vr * 8 - this.lateral * 0.62) * d;
    L.vy += (-L.y * 150 - L.vy * 12) * d;
    L.p += L.vp * d;
    L.r += L.vr * d;
    L.y += L.vy * d;
    const pitch = Math.atan2(f + this.kerbs[0] - b - this.kerbs[1], 2 * HALF) + L.p + S.nod;
    const roll = side - L.r + S.sway;
    const fx = new THREE.Vector3(c * Math.cos(pitch), Math.sin(pitch), s * Math.cos(pitch));
    const rt = new THREE.Vector3(-s * Math.cos(roll), Math.sin(roll), c * Math.cos(roll));
    const up = new THREE.Vector3().crossVectors(rt, fx).normalize();
    rt.crossVectors(fx, up);
    this.quat.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fx, up, rt));
    this.pos.set(this.x, (f + b) / 2 + this.lift + S.up + L.y * 0.5, this.z);
  }

  /** Is it under a street? */
  get roofed() { return this.deck < -ROOM && !!this.city.roofed?.(this.x, this.z); }

  /** Is the sun on the car, or hidden behind a building? */
  checkSun(dir) {
    const flat = Math.hypot(dir.x, dir.z);
    if (dir.y < 0.04 || this.roofed) return 0;
    if (flat < 1e-3) return 1;
    const dx = dir.x / flat, dz = dir.z / flat, rise = dir.y / flat;
    const y0 = this.y + 1.1, reach = Math.min(130, 34 / rise);
    for (let d = 0; d < reach; d += 11) {
      const ax = this.x + dx * d, az = this.z + dz * d, bx = ax + dx * 11, bz = az + dz * 11;
      for (const ch of this.city.around((ax + bx) / 2, (az + bz) / 2, 6))
        for (const w of ch.walls.query(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz))) {
          const ex = w[2] - w[0], ez = w[3] - w[1], den = dx * ez - dz * ex;
          if (Math.abs(den) < 1e-6) continue;
          const t = ((w[0] - this.x) * ez - (w[1] - this.z) * ex) / den;
          const u = ((w[0] - this.x) * dz - (w[1] - this.z) * dx) / den;
          if (t > 0 && u >= 0 && u <= 1 && y0 + t * rise < w[4]) return 0;
        }
    }
    return 1;
  }
}
