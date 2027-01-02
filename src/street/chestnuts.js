// Those who roast chestnuts stand on the pavement with their fire (places.js) and call out. Whoever stops the cab beside one has him come over with a paper cone, which goes into the
// cab for two euros (cab/trinkets.js), and from then on the passengers have something to ask for (game/chestnuts.js).
import { sink } from '../actors/gait.js';
import { may, NEAR, SAY } from '../game/chestnuts.js';
import { Kit } from './kit.js';
import { SHOUTS } from './lines.js';
import { Seller } from './seller.js';

const PACE = 1.7, AWAY = 22; // m/s; metres from the fire until a driver who has had his answer may be asked there again
const HANDS = [0.44, 1.335, 0.165]; // metres before him, above the ground and to either side: he has a cone in each hand

/** Brown paper, rolled, with six of them on top. */
export function cone() {
  const k = new Kit();
  k.lathe([[0.004, -0.11], [0.042, 0.022], [0.039, 0.022], [0.006, -0.08]], 0xc9b183, { rough: 0.8 }, 12);
  for (let i = 0; i < 6; i++) k.ball(i < 5 ? Math.cos(i * 1.257) * 0.021 : 0, i < 5 ? 0.02 : 0.031, i < 5 ? Math.sin(i * 1.257) * 0.021 : 0, 0.0155, 0.012, 0.0145, i % 3 ? 0x4a2412 : 0x34180c, { rough: 0.35 }, 8);
  return k.done();
}

export class Chestnuts extends Seller {
  constructor(street) {
    super(street, { pace: PACE, says: SAY, who: 'Καστανάς', take: 'Ένα χωνάκι' });
    this.ware = 'nuts';
    this.fire = this.served = null; // the one who comes, and the one who has been answered
  }
  far({ x, z }) { return Math.hypot(x - this.g.car.x, z - this.g.car.z); }
  update(dt, playing) {
    if (this.served && this.far(this.served) > AWAY) this.served = null;
    super.update(dt, playing);
  }
  may() {
    const { fares } = this.g;
    this.wait = 0.4; // that is soon enough
    this.fire = this.st.places.fires.find((f) => this.far(f) < NEAR);
    return !!this.fire && this.fire !== this.served && !this.trades && !this.invited && !may({ ...(this.meant ? this.here : this.facts), money: fares.money });
  }
  /** From behind the fire round it, and between those who have parked to the cab: [places], or null if there is no way. */
  path({ x, z, h }) {
    const { car } = this.g, c = Math.cos(h), s = Math.sin(h);
    const round = [-1, 1].map((k) => [x - s * 1.6 * k, z + c * 1.6 * k]).sort((a, b) => Math.hypot(a[0] - car.x, a[1] - car.z) - Math.hypot(b[0] - car.x, b[1] - car.z));
    for (const by of round) {
      const over = this.across({ x: by[0], z: by[1] });
      if (over) return [by, ...over];
    }
    return null;
  }
  come() {
    const { man } = this.fire, path = this.path(this.fire);
    if (!path) return void (this.wait = 1.2);
    const him = { x: man.x, z: man.z, h: man.h, look: man.look, phase: 0, stride: 0, wave: 0, umbrella: false, v: 0, on: false, way: [...path], home: [...path.slice(0, -1).reverse(), [man.x, man.z]] };
    man.away = true; // it is he who walks now
    him.cones = [-1, 1].map((side) => Object.assign(this.st.things.put('twist', him.x, -50, him.z, 0, { far: 50 }) || {}, { side }));
    this.voice = SHOUTS.chestnut[1];
    this.g.sound.preload([...SAY.nuts, ...SAY.nuts_sold], this.voice);
    this.who.push(him), this.g.people.actors.push(him);
    this.hold(him, true);
    this.go('come');
  }
  answer(i, late) {
    super.answer(i, late);
    this.served = this.fire;
  }
  /** He is another one, and nobody counts when he was last there: that depends on where the driver stops. */
  met() {}
  refused() {}
  /** It is in the cab now. */
  sold() {
    this.st.things.drop(this.who[0].cones.pop());
  }
  /** Back to his fire. */
  leave() {
    if (this.step === 'ask') this.g.fares.answers.drop(this.asked), (this.served = this.fire);
    const [him] = this.who;
    (him.way = [...him.home]), (him.off = true);
    this.go('go');
  }
  dress(k) {
    const { things } = this.st, c = Math.cos(k.h), s = Math.sin(k.h), z = k.look.size, [u, y, w] = HANDS;
    for (const it of k.cones) if (it.id !== undefined) Object.assign(it, { x: k.x + (c * u - s * w * it.side) * z, y: k.y + (y + sink(k)) * z, z: k.z + (s * u + c * w * it.side) * z, h: k.h }), things.set(it);
  }
  clear() {
    if (this.fire) this.fire.man.away = false;
    for (const k of this.who) k.cones.forEach((it) => this.st.things.drop(it));
    super.clear();
  }
}
