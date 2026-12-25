// She who makes the coffee, in any café of the city (whose doors: world/cafes.js). When a driver who has drunk some of theirs stops before it, she comes out with a full one, or hands it out of the window if the cab stands right at it. What she says and when she comes: game/coffee.js,
// what becomes of it: cab/freddo.js. Nobody and nothing stands there before that.
import { sink } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { bought } from '../game/bought.js';
import { HINT, may, NEAR, offer, REFUSE, SAY, TAKE, YES } from '../game/coffee.js';
import { Kit } from './kit.js';
import { Seller } from './seller.js';
import { apron } from './souvlaki.js';

const PACE = 1.9, AWAY = 22; // m/s; metres from the door until a driver who has had an answer there may be asked there again
const CUP = [0.475, 1.17, 0.19], READER = [0.425, 1.215, -0.175]; // metres before her, above the ground and to the right: what is in either hand, as in folk.js

/** The same that stands in the cab (cab/cabin.js), as one sees it from there: brown below, foam above, a dome and a straw. It stands on the origin. */
export function takeaway() {
  const k = new Kit();
  k.lathe([[0, 0], [0.027, 0], [0.034, 0.078]], 0x4a2814, { rough: 0.12 }, 14).lathe([[0.034, 0.078], [0.0375, 0.112], [0, 0.113]], 0xe3cda9, { rough: 0.4 }, 14);
  k.lathe([[0.0395, 0.112], [0.0395, 0.117], [0.036, 0.13], [0.022, 0.142], [0.006, 0.145]], 0xe9e6e0, { rough: 0.1 }, 14).tube([0.004, 0.12, 0.004], [0.02, 0.205, 0.008], 0.0035, 0.0035, 0x17181a, { rough: 0.5 }, 5);
  return k.done();
}
/** What she has in her other hand: they take cards. */
export function reader() {
  const k = new Kit().at(0, 0, 0, 0, 0.9);
  return k.box(0.078, 0.022, 0.15, 0, 0, 0, 0x26282c, { rough: 0.4 }).box(0.036, 0.003, 0.058, 0.014, 0.022, 0, 0xbfd6cf, { rough: 0.2, glow: 10.35 }).box(0.04, 0.003, 0.05, -0.028, 0.022, 0, 0x8d9094).box(0.05, 0.0015, 0.09, 0.05, 0.012, 0, 0xf3f1ea).done();
}
export const coffeeModels = () => ({ takeaway: takeaway(), reader: reader(), smock: apron(0x2c4a3e, 0.166, 0.182) });

/** The same one everywhere: with prices like that there is money for one. */
export function barista() {
  const who = look();
  who.top.set(0x1f2023), who.legs.set(0x23262e), who.hair.set(0x3a2117), who.skin.set(0xd9a883);
  who.size = 0.95, who.kind = [0.885, 1, 0, 0];
  return who;
}

export class Coffee extends Seller {
  constructor(street) {
    super(street, { pace: PACE, says: SAY, who: 'Μπαρίστα', take: TAKE });
    this.ware = 'coffee';
    this.voice = 'anna';
    this.doorways = [], this.door = this.served = null; // those that are near, the one out of which she comes, and where the driver has been answered
    this.told = false; // that an empty cup can be exchanged
  }
  far({ x, z }) { return Math.hypot(x - this.g.car.x, z - this.g.car.z); }
  get offer() { return offer(bought.cups); }
  update(dt, playing) {
    if (this.served && this.far(this.served) > AWAY) this.served = null;
    if (playing && !this.told && this.g.cabin.drinker?.empty) this.hint();
    super.update(dt, playing);
  }
  /** Once, and only to those for whom it is of use now. */
  hint() {
    const { fares, hud, cabin } = this.g;
    if (bought.cups) return void (this.told = true);
    if (fares.state !== 'free' || cabin.drinker.on || hud.busy || this.engaged || fares.money < bought.price('coffee')) return;
    this.told = true;
    hud.toast(HINT, 6);
  }
  may() {
    const { cabin: { drinker }, fares, clock } = this.g;
    this.wait = 0.4; // that is soon enough
    if (this.served || !drinker?.low || fares.state !== 'free') return false;
    this.doorways = this.doors('cafes', NEAR);
    return !!this.doorways.length && !may({ ...this.facts, money: fares.money, red: !drinker.empty && fares.red(), since: bought.since('cafe', clock.now) });
  }
  come() {
    const found = this.through(this.doorways);
    if (!found) return void (this.wait = 1.2);
    this.door = found.shop;
    const { things } = this.st, { from, way, home } = found, h = Math.atan2(this.door.nz, this.door.nx);
    const her = { x: from[0], z: from[1], h, look: barista(), phase: 0, stride: 0, wave: 0, umbrella: false, v: 0, on: false, way, home };
    her.apron = things.put('smock', from[0], -50, from[1], h, { far: 60, s: her.look.size });
    her.cup = things.put('takeaway', from[0], -50, from[1], h, { far: 50, s: 1.15 });
    her.reader = things.put('reader', from[0], -50, from[1], h, { far: 40 });
    this.g.sound.preload([...SAY[this.offer], ...SAY.coffee_sold], this.voice);
    this.who.push(her), this.g.people.actors.push(her);
    this.hold(her, true);
    this.go('come');
  }
  asks(to, says, ask) { super.asks('coffee', [`${this.take}, ${(this.euros = bought.price('coffee'))} €`, REFUSE], ask, YES); }
  answer(i, late) {
    this.late = late;
    super.answer(i, late);
    this.served = this.door;
    if (!this.paid) bought.call('cafe', this.g.clock.now);
    this.paid = false;
  }
  note(what) { super.note({ ...what, ...(what.yes && { euros: this.euros }) }); }
  say(what) { super.say(what === 'no' && this.late ? 'late' : what); }
  /** Nobody counts when she was last there: that depends on where the driver stops. */
  met() {}
  refused() {}
  /** It stands in the cab now. */
  sold() {
    const [her] = this.who;
    this.paid = true;
    this.st.things.drop(her.cup), (her.cup = null);
    this.g.cabin.drinker.fill(true);
  }
  /** Back in. */
  leave() {
    if (this.step === 'ask') this.g.fares.answers.drop(this.asked), (this.served = this.door);
    const [her] = this.who;
    (her.way = [...her.home]), (her.off = true);
    this.go('go');
  }
  dress(k) {
    const { things } = this.st, c = Math.cos(k.h), s = Math.sin(k.h), z = k.look.size, low = sink(k);
    if (k.apron) things.set(Object.assign(k.apron, { x: k.x, y: k.y + low * z, z: k.z, h: k.h }));
    for (const [it, [u, y, w]] of [[k.cup, CUP], [k.reader, READER]]) if (it) things.set(Object.assign(it, { x: k.x + (c * u - s * w) * z, y: k.y + (y + low) * z, z: k.z + (s * u + c * w) * z, h: k.h }));
  }
  clear() {
    for (const k of this.who) for (const it of [k.apron, k.cup, k.reader]) this.st.things.drop(it);
    super.clear();
  }
}
