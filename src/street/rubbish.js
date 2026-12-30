// The crew of the refuse lorry. They ride on the step at its back; where it stops they fetch the big bins from the kerb, one after the other, hang them on the lorry, which tips them out, and roll them back.
// Where the lorry drives and stops is up to the traffic (game/flow.js), which tells the pages no more than that it stands there with its hazard lights on: each page finds the bins beside it by itself, and as they come from the map they are the same ones for everybody.
import * as THREE from 'three';
import { walk } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { BOTH, LENS, REFUSE } from '../game/flow.js';
import { BEHIND, EACH, MOST } from '../game/rubbish.js';
import { bin } from '../world/bins.js';
import { U } from '../world/materials.js';
import { Kit } from './kit.js';

const NEAR = 110, WORKS = 80; // metres from the cab within which there is a crew, and within which they are seen at work
const TAIL = LENS[REFUSE] / 2, STEP = [-TAIL - 0.12, 0.78, 0.5]; // where they ride: metres from the middle of the lorry, to either side, above the ground
const FROM = TAIL + 0.75, HOOK = [-TAIL + 0.02, 1.95], RIM = [0.95, 0.46], OVER = 2.35; // where a bin stands before it is lifted; how far back and how high the lorry holds it by its rim once it is up; where that is on the bin; how far it is tipped
const WALKS = 1.6, ROLLS = 3.9, LIFTS = 5.2, TIPS = 6.3, SINKS = 7.3; // seconds after which each of these is done; until EACH they roll it back
const PACE = 2.3, VEST = 0xff5a0a, TROUSERS = 0x1c2430;
const ease = (t) => ((t = Math.min(1, Math.max(0, t))), t * t * (3 - 2 * t)), turned = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** What a bin does t seconds after they have set out for it: how far it is on its way to the lorry, how far it is up, and how far it is tipped, each from 0 to 1. */
export function does(t) {
  const back = ease((t - SINKS) / (EACH - SINKS)), up = t < TIPS ? ease((t - ROLLS) / (LIFTS - ROLLS)) : 1 - ease((t - TIPS) / (SINKS - TIPS));
  return { out: ease((t - WALKS) / (ROLLS - WALKS)) - back, up, tips: up ** 1.6 };
}
/** The bins at which a lorry stands: those at the kerb just behind its tail, the nearest first. all: [x, y, z, angle, look] of each, one after the other. */
export function beside(c, lists) {
  const cs = Math.cos(c.h), sn = Math.sin(c.h), out = [];
  for (const l of lists) for (let k = 0; k < l.length; k += 5) {
    const dx = l[k] - c.x, dz = l[k + 2] - c.z, u = -(dx * cs + dz * sn) - TAIL, w = dz * cs - dx * sn;
    if (u > BEHIND - 2.5 && u < BEHIND + 7 && Math.abs(w) < 9) out.push({ x: l[k], y: l[k + 1], z: l[k + 2], a: l[k + 3], look: l[k + 4], u, w });
  }
  out.sort((a, b) => a.u - b.u);
  return out.filter((b) => b.u - out[0].u < 5 && b.w * out[0].w > 0).slice(0, MOST);
}

/** The bins as they are on their way: shut, and without what lies beside them. */
export function binModels() {
  return Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((look) => {
    const k = new Kit(), of = new Map(), P = {
      quad(a, b, c, d, n, _, col) {
        const { p, m } = of.get(col) ?? of.set(col, { p: [], m: [] }).get(col), l = Math.hypot(...n);
        for (const v of [a, b, c, a, c, d]) p.push(...v), m.push(n[0] / l, n[1] / l, n[2] / l);
      },
      box: ([x, y, z], r, n, u, v, h, _, col) => k.box(2 * u, h, 2 * v, x, y, z, col, { rough: 0.7 }),
    };
    bin(P, (u, v, h) => [u, h, v], [1, 0], [0, 1], look, () => 0.9, [false, false], false);
    for (const [col, { p, m }] of of) k.add(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(m, 3)), col, { rough: 0.7 });
    return [`bin${look}`, k.done()];
  }));
}

export class Rubbish {
  constructor(street) {
    (this.st = street), (this.g = street.g);
    this.crews = new Map(); // lorry -> { men, job }
  }
  update(dt) {
    const { car, traffic } = this.g;
    for (const c of traffic.cars) if (c.kind === REFUSE && !this.crews.has(c) && Math.hypot(c.x - car.x, c.z - car.z) < NEAR) this.crews.set(c, { men: [-1, 1].map((side) => this.man(c, side)), job: null });
    if (!this.crews.size) return;
    const here = new Set(traffic.cars);
    for (const [c, crew] of this.crews) {
      if (!here.has(c) || Math.hypot(c.x - car.x, c.z - car.z) > NEAR + 15) this.drop(c, crew);
      else this.work(dt, c, crew);
    }
    if (this.st.frame % 2 === 0) this.st.folk.hold.lay(car.x, car.z, 170); // the others who hold something hardly move, and are drawn anew at every second picture only
  }
  man(c, side) {
    const l = look(), [x, z] = this.at(c, STEP[0], side * STEP[1]);
    (l.kind = [1 + 0.1 * Math.random(), 0, 0, 0]), (l.size = 0.97 + 0.06 * Math.random()), l.top.set(VEST), l.legs.set(TROUSERS);
    const k = { x, z, y: this.ground(x, z) + STEP[2], h: c.h, look: l, phase: 0, stride: 0, wave: 0, umbrella: false, side, rides: true };
    this.hold(k, true);
    return k;
  }
  /** u metres ahead of the middle of a lorry, and w to its right. */
  at(c, u, w) { const cs = Math.cos(c.h), sn = Math.sin(c.h); return [c.x + cs * u - sn * w, c.z + sn * u + cs * w]; }
  ground(x, z) { return this.g.city.H(x, z) + (this.g.nav.offRoad(x, z) ? 0.14 : 0); }

  work(dt, c, crew) {
    const stands = c.v < 0.2 && c.blink === BOTH;
    if (!stands) this.end(crew), (crew.stood = 0), (crew.done = false);
    else if (!crew.job && !crew.done && (crew.stood = (crew.stood || 0) + dt) > 0.3) this.begin(c, crew);
    const { job } = crew;
    let bin = null, t = 0;
    if (job) {
      job.t += dt;
      const k = Math.floor(job.t / EACH);
      if (k !== job.k) this.back(job), (job.k = k), job.bins[k] && this.fetch(job);
      if (!job.it) this.end(crew);
      else (bin = job), (t = job.t - k * EACH), this.carry(c, job, t);
    }
    for (const k of crew.men) this.walk(dt, c, k, bin, t);
  }
  begin(c, crew) {
    const { car, city } = this.g;
    crew.done = true;
    if (Math.hypot(c.x - car.x, c.z - car.z) > WORKS) return;
    const slot = [0, 1].find((n) => ![...this.crews.values()].some((o) => o.job?.slot === n)), bins = slot === undefined ? [] : beside(c, city.around(c.x, c.z, 25).flatMap((p) => (p.d?.bins ? [p.d.bins] : [])));
    if (bins.length) crew.job = { t: 0, k: -1, bins, slot, it: null };
  }
  /** Takes the bin out of the street, and puts one that moves in its place. */
  fetch(job) {
    const b = (job.b = job.bins[job.k]);
    U.lifted.value[job.slot].set(b.x, b.z, Math.cos(b.a), Math.sin(b.a)), U.liftedAt.value.setComponent(job.slot, b.y);
    job.it = this.st.things.put(`bin${b.look}`, b.x, b.y, b.z, b.a, { far: 120, blob: [1.4, 1.1] });
    job.did = 0;
  }
  back(job) {
    U.lifted.value[job.slot].set(1e6, 1e6, 1, 0);
    this.st.things.drop(job.it), (job.it = null);
  }
  end(crew) {
    if (crew.job) this.back(crew.job), (crew.job = null);
  }
  carry(c, job, t) {
    const { b, it } = job, { things, sounds } = this.st, { out, up, tips } = does(t), [tx, tz] = this.at(c, -FROM, 0);
    let to = c.h + Math.PI / 2; // across the lorry, whichever of its two sides is nearer
    if (Math.abs(turned(to - b.a)) > Math.PI / 2) to += Math.PI;
    const h = b.a + turned(to - b.a) * ease(out * 1.3), x = b.x + (tx - b.x) * out, z = b.z + (tz - b.z) * out, y = b.y + (this.ground(tx, tz) - b.y) * out;
    Object.assign(it, { x, y, z, h, r: 0 });
    if (up > 0) {
      // the lorry has it by the rim, and turns it over that
      const side = Math.cos(to + Math.PI / 2 - c.h) > 0 ? 1 : -1, r = side * OVER * tips, [ry, rz] = RIM, cs = Math.cos(r), sn = Math.sin(r), u = -FROM + rz + (HOOK[0] + FROM - rz) * up;
      const high = y + ry + (HOOK[1] - ry) * up, on = u - side * (ry * sn + side * rz * cs);
      [it.x, it.z] = this.at(c, on, 0);
      (it.y = high - (ry * cs - side * rz * sn)), (it.h = to), (it.r = r);
    }
    things.set(it);
    for (const [at, what] of [[WALKS, 'rolls'], [ROLLS - 0.1, 'hoist'], [LIFTS - 0.2, 'dump'], [TIPS, 'hoist'], [SINKS, 'rolls']].slice(job.did)) if (t > at) job.did++, sounds[what](x, z);
  }
  walk(dt, c, k, job, t) {
    // where they want to be: on the step, or beside the bin with their hands on it
    let x, z, face = c.h, goes = false;
    if (job && t < EACH - 0.2) {
      const { it, b } = job, lifted = t > ROLLS && t < SINKS;
      if (lifted) [x, z] = this.at(c, -FROM - 0.1, 1.35 * k.side), (face = c.h - k.side * 0.9);
      else {
        // both push from behind: from the kerb out, and from the lorry back in
        const [tx, tz] = this.at(c, -FROM, 0), a = Math.atan2(tz - b.z, tx - b.x) + (t > SINKS ? Math.PI : 0), cs = Math.cos(a), sn = Math.sin(a);
        (x = it.x - cs * 0.95 - sn * 0.38 * k.side), (z = it.z - sn * 0.95 + cs * 0.38 * k.side), (face = a);
      }
      goes = true, (k.rides = false);
    } else [x, z] = this.at(c, STEP[0], STEP[1] * k.side);
    const dx = x - k.x, dz = z - k.z, d = Math.hypot(dx, dz);
    if (k.rides || (!goes && d < 0.12)) (k.rides = true), (k.x = x), (k.z = z), (k.h = c.h), (k.wasX = k.wasZ = undefined), (k.stride = 0);
    else {
      const go = Math.min(d, Math.max(PACE, c.v + 2.5) * dt), to = d > 0.3 && !(job && t > WALKS) ? Math.atan2(dz, dx) : face;
      if (d > 1e-4) (k.x += (dx / d) * go), (k.z += (dz / d) * go);
      k.h += turned(to - k.h) * Math.min(1, dt * 9);
      walk(k, dt);
    }
    this.hold(k, k.rides || (!!job && ((t > WALKS - 0.2 && t < ROLLS) || (t > SINKS && t < EACH - 0.2))));
    const [, , high] = STEP, on = k.rides ? high : 0;
    k.up = (k.up ?? on) + (on - (k.up ?? on)) * Math.min(1, dt * 8);
    k.y = this.ground(k.x, k.z) + k.up;
  }
  /** With both hands up in front, on the rail or on a bin, or as anybody walks. */
  hold(k, on) {
    const { folk } = this.st, { people } = this.g;
    if (k.held === on) return;
    k.held = on;
    if (on) people.actors = people.actors.filter((q) => q !== k), folk.hold.who.add(k);
    else folk.hold.who.delete(k), people.actors.push(k);
  }
  drop(c, crew) {
    const { people } = this.g;
    this.end(crew);
    for (const k of crew.men) this.st.folk.hold.who.delete(k);
    people.actors = people.actors.filter((q) => !crew.men.includes(q));
    this.crews.delete(c);
  }
}
