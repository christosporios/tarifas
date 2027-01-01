// Those who come and go at an airport (ROADS.travel): out of a car and over the zebra to the doors with a suitcase behind them, or out of the doors to the cabs and the buses. They wait at the kerb while something comes.
// Only the page knows them: no city counts them, and nobody else sees the same ones.
import { ROADS } from '#here';
import { walk } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { BUS, HALF, LENS } from '../game/flow.js';
import { keeps, step } from '../game/travel.js';
import { Kit } from './kit.js';

const NEAR = 90, LOST = 130; // metres from the cab: so near they come, and further away they are gone
const MANY = 22; // at most, on a fast machine
const PACE = 1.25;
const TINTS = [0x1f2933, 0x8d1f2b, 0x27517a, 0xb9bec4, 0x3f6b4a, 0xd08a2e, 0x6a4c86].map((c) => ({ r: (c >> 16) / 255, g: ((c >> 8) & 255) / 255, b: (c & 255) / 255 }));

/** A suitcase on wheels, leaning back towards the hand that pulls it along +x. White, for its tint. */
export function suitcase() {
  const k = new Kit(), o = { rough: 0.45 };
  k.box(0.26, 0.6, 0.42, 0, 0.07, 0, 0xffffff, { rough: 0.45, paint: 1 });
  for (const z of [-0.16, 0.16]) k.box(0.07, 0.07, 0.04, 0.08, 0, z, 0x15171a, o), k.box(0.018, 0.4, 0.018, 0.1, 0.67, z * 0.6, 0x8f9498, o);
  k.box(0.03, 0.03, 0.22, 0.1, 1.05, 0, 0x22262a, o);
  return k.done();
}
export const travellerModels = () => ({ suitcase: suitcase() });

export class Travellers {
  constructor(street) {
    Object.assign(this, { st: street, g: street.g, all: [], ways: ROADS.travel || [], next: 0, solid: [] });
    this.most = Math.round(MANY * street.k);
  }
  update(dt) {
    if (!this.ways.length || !(dt > 0)) return;
    const { car } = this.g, near = (this.near = this.st.frame % 20 && this.near ? this.near : this.ways.filter((w) => Math.hypot(w.at[0] - car.x, w.at[1] - car.z) < NEAR));
    if (near.length && this.all.length < this.most && (this.next -= dt) < 0) {
      const first = this.all.length < this.most * 0.6;
      (this.next = first ? 0.05 : 1.5), this.comes(this.pick(near), first);
    }
    for (const p of [...this.all]) this.moves(p, dt);
    if (this.st.frame % 30 === 0) this.stands();
  }
  /** The buses at their stops, and those in line for a cab. */
  stands() {
    const { car, traffic } = this.g, { coaches: B, queue: Q } = ROADS, { folk, things } = this.st, is = (o, d) => o && Math.hypot(o.at[0] - car.x, o.at[1] - car.z) < d;
    if (is(B, 420) !== !!this.solid.length && B) this.solid = is(B, 420) ? B.all.map(([x, z], n) => ({ x, z, h: B.h, v: 0, kind: BUS, len: LENS[BUS], hw: HALF[BUS], look: n * 7 + 3, brake: 0, blink: 0, deck: 0, is: 'bus' })) : [];
    traffic.coaches = this.solid;
    if (is(Q, 130) !== !!this.line && Q) {
      if (this.line) this.line.forEach((w) => (folk.drop(w), things.drop(w.bag))), (this.line = null);
      else this.line = Q.spots.slice(0, Math.max(2, Math.round(Q.spots.length * this.st.k))).map(([x, z, h], n) => {
        const y = this.g.city.H(x, z) + Q.up + 0.14, w = folk.add('hold', x, y, z, h + (n % 2 ? 0.5 : -0.2));
        return (w.bag = things.spare('suitcase', x + 0.45 * Math.sin(h), y, z - 0.45 * Math.cos(h), h, { tint: TINTS[n % TINTS.length], far: NEAR })), w;
      });
    }
  }
  /** Mostly on the level where the cab is: the others are hardly seen. */
  pick(near) {
    const { car } = this.g, here = near.filter((w) => Math.abs(w.up - (car.deck || 0)) < 2.5), from = here.length && Math.random() < 0.85 ? here : near;
    return from[Math.floor(Math.random() * from.length)];
  }
  /** first: whoever is there when the cab arrives is somewhere on the way already. */
  comes(way, first) {
    const back = way.both && Math.random() < 0.3, pts = back ? way.pts.map(([x, z], n) => [x, z, way.pts[n + 1]?.[2]]).reverse() : way.pts, k = first ? Math.floor(Math.random() * (pts.length - 1)) : 0, [x, z] = pts[k];
    const p = { x, z, up: way.up, h: 0, look: look(), phase: Math.random() * 6, stride: 0, wave: 0, umbrella: false, pts, k, gone: 0, pace: PACE * (0.85 + Math.random() * 0.3), aside: (Math.random() - 0.5) * 2.6, deck: way.up };
    p.look.kind[3] = p.look.kind[3] & ~3; // the hand is for the suitcase
    if (Math.random() < 0.85) p.bag = this.st.things.spare('suitcase', x, 0, z, 0, { tint: TINTS[Math.floor(Math.random() * TINTS.length)], far: NEAR, p: -0.5, s: 0.85 + Math.random() * 0.25 });
    p.speed = p.pace, (p.pace = 0);
    this.g.people.actors.push(p), this.all.push(p);
  }
  moves(p, dt) {
    const { car, traffic, others, city } = this.g, a = p.pts[p.k], b = p.pts[p.k + 1];
    if (!b || Math.hypot(p.x - car.x, p.z - car.z) > LOST) return this.goes(p);
    const c = Math.cos(p.h), s = Math.sin(p.h), start = p.gone < 0.01;
    if (start) p.h = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const waits = start && b[2] && [car, ...traffic.cars, ...others.near].some((o) => Math.abs((o.deck || 0) - p.deck) < 2.5 && keeps(a, b, o));
    if (!waits) p.gone += p.speed * dt;
    const [x, z, done] = step(a, b, p.gone);
    (p.x = x - Math.sin(p.h) * p.aside), (p.z = z + Math.cos(p.h) * p.aside);
    if (done) p.k++, (p.gone = 0);
    walk(p, dt);
    if (p.bag) (p.bag.x = p.x - c * 0.62 + s * -0.2), (p.bag.z = p.z - s * 0.62 + c * 0.2), (p.bag.h = p.h), (p.bag.y = city.H(p.bag.x, p.bag.z) + p.up + (this.g.nav.offRoad(p.x, p.z) ? 0.14 : 0)), this.st.things.set(p.bag);
  }
  goes(p) {
    this.all.splice(this.all.indexOf(p), 1);
    this.g.people.actors = this.g.people.actors.filter((q) => q !== p);
    this.st.things.drop(p.bag);
  }
}
