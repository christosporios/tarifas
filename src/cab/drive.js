// Arcade-real driving: a bicycle model with grip limits, plus body movement and collisions.
import * as THREE from 'three';
import { apart, liftAt, onStreet, ROOM } from '../game/decks.js';
import { HALF, Springs } from './springs.js';

const G = 9.81;
const WHEELBASE = 2.7;
const TALL = 1.6; // metres
const KERB = 0.14;
const LEVEL = 1.6; // metres: a road further above or below us is another one
// Metres beside the lanes of a bridge or underpass:
const LOST = 2; // there its asphalt has ended, however wide it is,
const BETWEEN = 3.5; // but between two that run side by side it can go on so far,
const FAR = 6; // and this is too far to have come from there
const UNDER = 3.2; // metres: from there on a ramp stands on pillars, with room under it (tools/decks.mjs)
const HELD = 0.85; // metres beside its lanes: its edge, and half of what a cab needs
const OWN = 0.8; // metres from the edge of a street within which a cab is still all on it
const AROUND = [0, 4, -4, 8, -8, 12, -12, 18, -18, 25, -25]; // metres along a street, to find room on it
const END = 5; // metres: closer to a junction there is somebody else's way
/** How far the front wheels turn at full lock, in radians: less and less with speed. */
const lockAt = (v) => 0.6 / (1 + v * v * 0.011);
const OVER = 1.05; // times the grip that full lock asks for: just enough to hear the tyres. With more the cab turns no tighter and only runs wide
const clamp = THREE.MathUtils.clamp;
/** The seven gears of a Škoda Octavia 1.6 TDI: km/h at 5,000 turns. */
const GEARS = [29, 54, 81, 112, 146, 188, 235];
/** How much of its 250 Nm the diesel gives at so many thousand turns: little below 1,500, all of it up to 3,200, and then less and less. */
const torque = (e) => (e < 1.6 ? clamp(0.5 + (e - 0.8) * 0.625, 0.4, 1) : e < 3.25 ? 1 : e < 4 ? 3.25 / e : Math.max(0, 0.81 - (e - 4) * 0.7));
/** What a cab can do: how hard it pulls, how much the air holds it back, how it brakes and holds the road, where it stops pulling (metres a second), how fast its engine turns and how loud it is.
    fine: the one that comes with the finer pass, about a tenth better at everything, and quieter. */
export const TUNES = {
  plain: { pull: 1, drag: 1, brake: 1, grip: 1, most: 56, revs: 1, noise: 1 },
  fine: { pull: 1.14, drag: 0.8, brake: 1.12, grip: 1.1, most: 61, revs: 0.88, noise: 0.72 },
};

/** What a workshop does to any cab (game/workshop.js): brakes that one feels, at 50 km/h they stop it in 8.6 m and not in 10.7, on the finer one too, whose own need 9.6 (the owner, 26 Dec 2026),
    and tyres that lose only half as much on a wet road. */
export const PARTS = { brakes: 1.25, tyres: 0.5 };
const DRY = 0.95, WET = 0.34; // how well the tyres hold on to a dry road, and how much of that the rain takes

export class Car {
  constructor(city, nav) {
    this.city = city;
    this.nav = nav;
    this.tune = TUNES.plain;
    this.brakes = this.tyres = false; // from the workshop
    this.x = this.z = 0;
    this.h = 0; // heading: angle in the x,z plane, 0 = east, PI/2 = south
    this.v = 0; // forward speed m/s
    this.deck = 0; // how high the road is above the ground here, see game/decks.js
    this.side = 0; // sideways slip m/s
    this.boost = 0; // of the turbo, from 0 to 1: it takes a moment to come
    this.changing = 0; // seconds until the next gear is in
    this.beat = 0; // of the ABS, from 0 to 1
    this.pulse = false; // and whether it has just let go once more
    this.drift = 0; // how loose the tail is, 0 to 1
    this.hold = 0; // seconds that the brake still only holds the car
    this.yaw = 0;
    this.steer = 0;
    this.wheeling = 0; // how fast that changes, radians a second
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
    Object.assign(this, { x, z, h, v: 0, side: 0, yaw: 0, steer: 0, wheeling: 0, drift: 0, deck: undefined });
    this.settle(1);
  }
  /** Would it stand there without touching anything, and not behind the wall of a house? It is put there to see. */
  fits(x, z, h) {
    this.place(x, z, h);
    this.against = null;
    this.collide([]);
    return !this.against && !this.indoors;
  }
  /** Sets it down on a street, as near to s as there is room for it: some houses on the map stand on the road, and a cab in its lane would be in their living room. The lane by the kerb, or beside it.
      clear: whether nobody else stands at a place. Returns whether there was room, and without any the cab stays where it was. */
  land(nav, { e, s }, clear = () => true) {
    const { x, z, h } = this, lane = e.fwd.at(-1), beside = [lane];
    for (let o = e.one ? -e.hw : 0; o <= e.hw; o += 0.4) beside.push(o);
    beside.sort((a, b) => Math.abs(a - lane) - Math.abs(b - lane));
    for (const by of AROUND) {
      if (by && (s + by < END || s + by > e.len - END)) continue;
      const [mx, mz, dx, dz] = nav.at(e, s + by, 1);
      for (const o of beside) if (clear(mx - dz * o, mz + dx * o) && this.fits(mx - dz * o, mz + dx * o, Math.atan2(dz, dx))) return true;
    }
    this.place(x, z, h);
    return false;
  }
  /** Behind the wall of a house. On a bridge and in an underpass there may be one above or below. */
  get indoors() { return Math.abs(this.deck || 0) < LEVEL && !!this.city.housed?.(this.x, this.z); }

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
    const mu = DRY - WET * wet * (this.tyres ? PARTS.tyres : 1), T = this.tune, bite = this.brakes ? PARTS.brakes : T.brake;
    const speed = Math.abs(this.v);

    // full lock shrinks with speed, and to what the tyres can hold unless the handbrake is to let them go
    const loose = input.hand && this.v > 5, grip = mu * G * T.grip * (loose ? 0.62 : 1);
    const want = input.steer * (loose ? lockAt(speed) : Math.min(lockAt(speed), Math.atan((OVER * grip * WHEELBASE) / speed ** 2)));
    // the wheel has some weight: hands turn it, and faster still against where it is. Let go, it runs back by itself, as the road pulls the front wheels straight: lazily at a walk, briskly at speed
    const against = want * this.steer < 0, pull = !input.steer ? 4.5 + Math.min(speed, 16) * 0.6 : against ? 13 : 17, most = against ? 4.2 : 3;
    this.wheeling = clamp(this.wheeling + ((want - this.steer) * pull ** 2 - this.wheeling * pull * (input.steer ? 2 : 1.7)) * dt, -most, most);
    this.steer += this.wheeling * dt;

    // engine, brakes, drag, hill
    const grade = (this.road(this.x + c, this.z + s) - this.road(this.x - c, this.z - s)) / 2;
    let a = -G * grade * 0.85 - (0.0011 - 0.00083 * input.gas) * T.drag * this.v * speed - Math.sign(this.v) * 0.14;
    const turns = (speed * 3.6 * 5) / GEARS[this.gear - 1]; // of the engine, in thousands
    this.boost += (input.gas - this.boost) * Math.min(1, dt * (input.gas < this.boost ? 6 : 1 + turns));
    if (input.gas > 0) {
      if (this.v < -0.4) a += 7;
      else a += input.gas * T.pull * Math.min(4.2 * (mu / DRY), (286 / GEARS[this.gear - 1]) * torque(this.gear > 1 ? turns : Math.max(turns, 1.5)) * (0.55 + 0.45 * this.boost)) * (this.changing > 0 ? 0.4 : 1) * (this.v > T.most ? 0 : 1); // in first the clutch slips until it rolls
    }
    let brake = 0, abs = false;
    if (input.brake > 0) {
      // whoever brakes to a stop wants to stand there: it takes a second press, or patience, to go backwards
      if (this.v > 0.4) {
        // the pedal asks for the same on any road. What a wet one cannot hold the ABS lets go and takes back, nine times a second: the wheels never lock, and it still steers
        const asks = input.brake * 9.2 * DRY * bite, holds = 9.2 * mu * bite;
        (abs = asks > holds * 1.05 && this.v > 2), (brake = Math.min(asks, holds)), (this.hold = 1.2);
        if (abs) {
          const was = this.beat;
          this.beat = (was + dt * 9) % 1;
          if (this.beat < was) this.pulse = true; // main.js lets it be heard and felt
          brake *= 1 + 0.15 * Math.sin(this.beat * 2 * Math.PI);
        }
      }
      else if (input.stay || (this.hold -= dt) > 0) brake = 9;
      else if (this.v > -7) a -= input.brake * 2.6; // reverse
    } else this.hold = 0;
    if (input.hand) brake = Math.max(brake, 5.2 * mu * (1 - 0.8 * Math.abs(input.steer)));
    if (!input.gas && !input.brake && speed < 0.35) brake = Math.max(brake, 2.5);
    if (brake) {
      const dv = brake * dt;
      if (speed <= dv) (this.v = 0), (a = 0);
      else this.v -= Math.sign(this.v) * dv;
    }
    this.v += a * dt;
    this.braking = brake > 1 || (input.brake > 0 && this.v > 0.4);

    // cornering limited by grip; beyond it the car runs wide
    this.drift += ((loose ? 1 : 0) - this.drift) * Math.min(1, dt * (loose ? 8 : 2.5));
    let yaw = (this.v * Math.tan(this.steer)) / WHEELBASE;
    const latAcc = yaw * this.v;
    if (Math.abs(latAcc) > grip) yaw *= grip / Math.abs(latAcc);
    // the handbrake lets the tail go: the nose turns in faster than the car does, by some thirty degrees
    yaw += this.drift * (input.steer - Math.atan2(-this.side, speed + 1) * 2) * Math.min(1, speed / 9);
    this.yaw += (yaw - this.yaw) * Math.min(1, dt * 16);
    const slip = Math.abs(latAcc) > grip * 0.92 ? clamp((Math.abs(latAcc) - grip * 0.92) * 0.18, 0, 2.6) : 0;
    this.side += (-Math.sign(this.steer * this.v) * slip - this.side) * Math.min(1, dt * (5 - 3.4 * this.drift));
    this.slip = Math.abs(this.side) + clamp((Math.abs(latAcc) / grip - 0.92) * 6, 0, 1) + (!abs && brake > 7.5 * mu * bite && speed > 7 ? 0.82 : 0); // on the brakes the tyres are only just heard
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
    this.stay();

    // automatic gearbox: with a light foot it changes up early, at full gas it lets the engine pull to 4,100 turns and goes back down for more
    if (speed < 1) this.gear = 1;
    else if ((this.changing -= dt) < -0.25) {
      const now = (speed * 18) / GEARS[this.gear - 1], to = now > 2.6 + 1.5 * input.gas && this.gear < 7 ? 1 : now < 1.2 + 0.8 * input.gas && this.gear > 1 ? -1 : 0;
      if (to) (this.gear += to), (this.changing = 0.2);
    }
    const target = Math.max(0.82 + (this.gear === 1 ? input.gas * 0.8 : 0), ((speed * 18) / GEARS[this.gear - 1]) * T.revs);
    this.rpm += (Math.min(target, 6.2) - this.rpm) * Math.min(1, dt * 8);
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
      if (this.city.south?.rocks) walls.push(this.city.south.rocks);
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

  /** On a bridge and in an underpass there is nothing but the road. Its walls hold us there, but a few of them have gaps, and on a slow line they come late:
      whoever has got out is put back on the lanes, and does not drive on in the air, or in the earth with the city above. */
  stay() {
    const near = this.nav?.decks?.near(this.x, this.z);
    if (!near || this.deck === undefined) return;
    if (Math.abs(this.deck) <= LEVEL) return this.edge(near);
    let road = null, beside = 0;
    for (const e of near) {
      const [d, s] = onStreet(e, this.x, this.z), over = d - e.hw;
      if (over > FAR || Math.abs(liftAt(e, s) - this.deck) > LEVEL) continue;
      if (over < BETWEEN && s > 0 && s < e.len) beside++; // and not one that only begins or ends here
      if (!(road?.over <= over)) road = { e, d, s, over };
    }
    if (!road) return void (this.deck = undefined); // no road is as high as we are, however that came about: settle() finds the one that is here, or the ground
    if (road.over < (beside > 1 ? BETWEEN : LOST)) return;
    const [x, z] = this.nav.at(road.e, road.s);
    this.hit((x - this.x) / road.d, (z - this.z) / road.d, road.over + 1, 'wall');
  }

  /** On the ground beside a ramp: where a street runs so close to it that a wall would stand on its lanes there is none (`inTheWay` in tools/decks.mjs), and on a slow line it is not there yet. There the edge
      holds us, or we would drive on at the height of the street, in the air above the underpass or in the stone of the bridge. */
  edge(near) {
    const { x, z, nav, city } = this;
    let far = 0, off = null; // how far we are over it, by the shortest way back
    for (const e of near) {
      const [d, s] = onStreet(e, x, z), by = liftAt(e, s) - this.deck, over = e.hw + HELD - d;
      if (over <= 0 || by > UNDER) continue;
      if (Math.abs(by) <= LEVEL) {
        if (d < e.hw) return; // this one is our road
      } else if (!off || over < far) (off = [e, d, s, 1]), (far = over);
    }
    if (!off || !city.around(x, z, 1).length || city.roofed?.(x, z)) return;
    for (const { e } of nav.hash.query(x - 14, z - 14, x + 14, z + 14)) if (e.cls < 6 && !e.up) {
      const [d, s] = onStreet(e, x, z), out = d - e.hw + OWN;
      if (out <= 0) return;
      if (out < far) (off = [e, d, s, -1]), (far = out); // back to the street that runs over the underpass
    }
    const [e, d, s, away] = off, [mx, mz] = nav.at(e, s), l = (d || 1) * away;
    this.hit((x - mx) / l, (z - mz) / l, far, 'wall');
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
    L.vp += (-L.p * 170 - L.vp * 21 + this.accel * 0.55) * d; // under two degrees on the hardest brake, and hardly any swing after it: softer than this it rocks like a boat
    L.vr += (-L.r * 160 - L.vr * 20 - this.lateral * 0.58) * d; // and about two in a hard turn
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
