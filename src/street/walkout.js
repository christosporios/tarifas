// The metro is on strike (when: src/game/walkout.js). A banner hangs across the top of every flight of stairs, and by the street stand those who wanted to go down.
// They hail like anybody else (`hail` in fares.js): every driver has their own, as with the rest of the passengers.
import { look } from '../actors/people.js';
import { motorway } from '../game/motorways.js';
import { out } from '../game/walkout.js';
import { SMALL } from '../level.js';
import { Frame } from '../world/build.js';
import { gapBy, half } from '../world/halfup.js';
import { dressed, quarter, theirs } from '../world/quarters.js';
import { Kit } from './kit.js';

const SEEN = 170, LOST = 230; // metres: from so near an entrance is on strike, and until then it stays so
const CROWD = SMALL ? 3 : 5, APART = 1.5; // how many wait at one, and how many metres from one to the next
const ALONE = 45; // metres between two of these crowds: some stations have eight entrances
const NEAR = 60; // metres from an entrance to the street where they stand
const WIDE = 3.6;

/** The banner, between two sticks. It looks towards +x, where people come from. */
function banner() {
  const k = new Kit(), hangs = (x, y, z) => 0.05 * (1 - Math.abs(z) / (WIDE / 2)), o = { rough: 0.95, sway: hangs };
  k.sheet(WIDE, 0.8, 0, 0.35, 0, 0xffffff, { ...o, pic: 'walkout' }, 16, 3).sheet(WIDE, 0.8, -0.01, 0.35, 0, 0xb9b3a2, { ...o }, 16, 3);
  for (const z of [-WIDE / 2, WIDE / 2]) k.tube([-0.02, 0, z], [-0.02, 1.35, z], 0.022, 0.022, 0xb58a55);
  return k.done();
}
export const walkoutModels = () => ({ walkout: banner() });

export class Walkout {
  constructor(street) {
    Object.assign(this, { st: street, g: street.g, on: false });
    this.up = new Map(); // the entrances that one sees: { thing, folk }
  }
  get stations() { return this.g.metro?.stations || []; }
  update(playing) {
    if (this.st.frame % 20 !== 7) return;
    const { car, city, metro, clock } = this.g;
    this.on = out(clock.now);
    if (metro?.trains) metro.trains.still = this.on;
    for (const s of this.stations) for (const e of s.ents) {
      const d = Math.hypot(e[0] - car.x, e[1] - car.z), up = this.up.get(e);
      if (up && (!this.on || d > LOST)) this.leave(e, up);
      else if (!up && this.on && playing && d < SEEN && city.around(e[0], e[1], 0).length) this.up.set(e, this.build(s, e));
    }
  }
  build(s, e) {
    const [x, z] = new Frame(e[0], e[1], e[2]).world(-0.5, 0);
    return { thing: this.st.things.put('walkout', x, this.g.city.H(x, z) + 0.14, z, e[2] + Math.PI, { far: SEEN, s: [1, 1, (e[3] + 0.2) / WIDE] }), folk: this.gather(s, e) };
  }
  /** The strike is over, or it is far behind: whoever is not in the picture goes. Those one still sees have got used to the idea of a taxi, and wait on. */
  leave(e, { thing, folk }) {
    const { car, fares } = this.g;
    this.st.things.drop(thing);
    for (const p of folk) if (Math.hypot(p.x - car.x, p.z - car.z) > SEEN && fares.hail.includes(p)) fares.drop(p);
    this.up.delete(e);
  }
  /** They stand side by side at the kerb of the nearest street where a cab may stop. */
  gather(s, [x, z]) {
    const { nav, people, fares, city } = this.g, folk = [];
    const hit = nav.nearest(x, z, NEAR, (q) => q.main && q.cls <= 4 && q.name && q.len > 24 + CROWD * APART && !motorway(nav, q) && !nav.shut.off(q));
    if (!hit || fares.hail.some((p) => p.walkout && Math.hypot(p.x - hit.x, p.z - hit.z) < ALONE)) return folk;
    const { e } = hit, [px, pz, dx, dz] = nav.at(e, hit.s, 1), own = (x - px) * -dz + (z - pz) * dx > 0 ? 1 : -1, sgn = e.sides[own > 0 ? 0 : 1] ? own : -own, room = 9 + (CROWD * APART) / 2;
    let at = Math.min(Math.max(hit.s, room), e.len - room);
    if (half(sgn > 0 ? e.kerbside : e.kerbleft)) at = gapBy(e, sgn, at);
    const [mx, mz, ex, ez] = people.side(e, at, sgn, 0.38), h = Math.atan2(-ex * sgn, ez * sgn), c = Math.cos(h), q = Math.sin(h);
    for (let k = 0; k < CROWD; k++) {
      const u = (k - (CROWD - 1) / 2) * APART, v = (k % 2) * 0.7, a = mx - q * u - c * v, b = mz + c * u - q * v; // every other one a step behind
      if (city.barred(px, pz, a, b) || !nav.offRoad(a, b)) continue;
      const p = { x: a, z: b, h, look: dressed(look(), quarter(a, b), theirs(a, b).wear), wave: 0, phase: k * 1.7, stride: 0, umbrella: false, hail: true, street: e.name, walkout: s.name };
      fares.hail.push(p), people.actors.push(p), folk.push(p);
    }
    return folk;
  }
  /** The nearest entrance where people wait, for the dispatcher: { name, latin, x, z, metres }. */
  get nearest() {
    if (!this.on) return null;
    const { car } = this.g, all = this.stations.flatMap((s) => s.ents.map(([x, z]) => ({ name: s.name, latin: s.latin, x, z, metres: Math.hypot(x - car.x, z - car.z) })));
    return all.reduce((a, b) => (a && a.metres <= b.metres ? a : b), null);
  }
}
