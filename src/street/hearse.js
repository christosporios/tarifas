// What a page adds to a funeral on its way (game/hearse.js): the wreaths on the roof of the first car, passers-by who stop and cross themselves, and what the passenger says.
// Each page does that for itself, by the looks of the cars that it sees. The passers-by are its own anyway.
import * as THREE from 'three';
import { HEARSE, mourns } from '../game/flow.js';
import { SAY } from '../game/respects.js';
import { Kit } from './kit.js';

const FAR = 130, SEEN = 45, HOOTS = 40; // metres from the cab: up to where it has its wreaths, where the passenger sees it, and where hooting is meant for it
const BY = 13, CARE = 0.6; // metres from a passer-by at which they notice it, and how many of them do something about it
const CROSSES = 3.2, STANDS = 1.2; // seconds for the sign of the cross, and for which they still look after it
const AGAIN = 15; // seconds until the passenger complains about the horn again

/** Whether the cab drives behind a funeral, and does not just meet it. */
const behind = ({ car, traffic }) => traffic.cars.some((c) => mourns(c.look) && Math.cos(c.h - car.h) > 0.7 && Math.hypot(c.x - car.x, c.z - car.z) < SEEN && (c.x - car.x) * Math.cos(car.h) + (c.z - car.z) * Math.sin(car.h) > 0);
const LINES = SAY.sees.map(([el, en, by, after]) => ({ el, en, by, when: after ? behind : undefined })); // the same ones every time, for that is how those already said are known (cab/loose.js)

const LEAF = 0x24401f, WHITE = 0xf4f1e6, VIOLET = 0x3d2350, o = { rough: 0.9 };
function wreaths() {
  const k = new Kit(), metal = { rough: -0.3 };
  // the rails, and on them two wreaths, with flowers on the outside too, for from the street one hardly sees them from above
  for (const z of [-0.5, 0.5]) k.tube([0.05, 1.62, z], [-2.2, 1.615, z], 0.016, 0.016, 0xb9bdc0, metal, 6);
  for (const [x, R] of [[-0.55, 0.4], [-1.55, 0.47]]) {
    k.at(x, 1.7 + R * 0.2, 0, 0, 0.2).ring(0, 0, 0, R, 0.095, LEAF, o, 22);
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, up = [0.15, 0.95, 1.7, 0.6][i % 4], out = R + Math.cos(up) * 0.09; k.ball(Math.cos(a) * out, Math.sin(up) * 0.09, Math.sin(a) * out, 0.05, 0.042, 0.05, i % 7 === 5 ? 0xd9c7de : WHITE, o, 6); }
    k.box(0.09, 0.012, R * 2.1, 0, 0.1, 0, VIOLET, { rough: 0.5 }).at();
  }
  return k.done();
}
export const hearseModels = () => ({ wreaths: wreaths() });

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Hearses {
  constructor(street) {
    Object.assign(this, { st: street, g: street.g, dressed: new Map(), minds: new Map(), asked: new WeakSet(), hooted: false, told: -99, said: null });
  }
  /** One that the cab is just passing: the driver crosses himself too (cab/cross.js). */
  by(near) {
    const { car } = this.g;
    for (const c of this.dressed.keys()) if (Math.hypot(c.x - car.x, c.z - car.z) < near) return c;
    return null;
  }
  update(dt) {
    const { traffic, car, people, sound } = this.g, near = traffic.cars.filter((c) => mourns(c.look) && Math.hypot(c.x - car.x, c.z - car.z) < FAR), first = near.filter((c) => c.look === HEARSE), horn = !!sound.h && !this.hooted;
    this.hooted = !!sound.h;
    for (const [c, it] of this.dressed) if (!first.includes(c)) this.st.things.drop(it), (c.stands = null), this.dressed.delete(c);
    if (this.minds.size) this.gesture(dt);
    if (!near.length || !dt) return;
    for (const c of first) {
      let it = this.dressed.get(c);
      if (!it) this.dressed.set(c, (it = this.st.things.put('wreaths', c.x, -50, c.z, 0, { far: FAR }))), (c.stands = new THREE.Matrix4().setPosition(c.x, -50, c.z)), this.st.things.follow(it);
      (it.x = c.x), (it.z = c.z), this.st.things.matrix(it, c.stands); // traffic.js says there how it stands
      for (const p of people.walkers) if (p.mode === 'walk' && !this.asked.has(p) && Math.hypot(p.x - c.x, p.z - c.z) < BY) this.asked.add(p), Math.random() < CARE && this.minds.set(p, { c, t: -Math.random() * 0.6 });
    }
    this.speak(near, horn);
  }
  /** They stand still, turn to it and cross themselves. Whoever has to jump clear of a cab does that first. */
  gesture(dt) {
    const { people, car } = this.g;
    for (const [p, m] of this.minds) {
      m.t += dt;
      const u = m.t / CROSSES, gone = !people.walkers.includes(p) || p.mode !== 'walk' || (Math.abs(car.v) > 1 && Math.hypot(p.x - car.x, p.z - car.z) < 4 + Math.abs(car.v) * 0.8 && this.g.nav.offRoad(car.x, car.z));
      if (gone || m.t > CROSSES + STANDS) { (p.still = false), (p.wave = 0), this.minds.delete(p); continue; }
      if (m.t < 0) continue;
      p.still = true;
      p.h += wrap(Math.atan2(m.c.z - p.z, m.c.x - p.x) - p.h) * Math.min(1, dt * 5);
      p.wave = u < 1 ? -Math.max(0.001, u) : 0; // below nothing it is the sign of the cross, and how much of it is done: see people.js
    }
  }
  /** Once for each of them, and to whoever hoots. A tourist does not know what to say. */
  speak(near, horn) {
    const { car, fares, cabin } = this.g, R = fares.ride, { t } = this.st, d = Math.min(...near.map((c) => Math.hypot(c.x - car.x, c.z - car.z)));
    if (!R || R.tourist || R.p.guest || R.host || fares.state !== 'ride') return;
    if (horn && d < HOOTS && t - this.told > AGAIN) {
      const [[el, en]] = SAY.hoot;
      return (this.told = t), (this.said = R), void fares.cut(el, en, true);
    }
    if (this.said !== R && d < SEEN && cabin.crosser?.remark(LINES.filter(({ by }) => !by || by.includes(R.p.voice)))) this.said = R;
  }
}
