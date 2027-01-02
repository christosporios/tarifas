// He who washes windscreens. While the cab waits at a red light he steps in front of it, and the glass is full of foam before he asks. He finishes in any case: a yes costs a euro, a no costs
// nothing and changes nothing. Whoever drives off in the middle of it has the wipers (cab/soap.js).
import * as THREE from 'three';
import { CITY } from '#here';
import { sink } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { bought } from '../game/bought.js';
import { ANSWERS, ASKS, COIN, DONE, hand, may, SAY, VOICES } from '../game/washer.js';
import { Kit } from './kit.js';
import { Seller } from './seller.js';

const PACE = 2.7, SLOW = 14; // m/s; seconds that he may take until he begins
const AHEAD = 2.82, FROM = -0.6, TO = 0.1; // metres ahead of the middle of the cab, where nothing pushes him aside (carols.js), and to its right: he goes along the bumper with his work
const LONG = 8, WAITS = 3; // seconds that the light has to stay red from when he sets out, though he may take longer, and for which he waits for an answer once he is done
const HOLDS = [0.54, 1.22, 0.19]; // metres before him, above the ground and to either side: his hands, see folk.js
const BLUE = 0x34587c, SKIN = 0xd0a07e, GREY = 0x7f7b76; // always the same man, in his overalls
const YES = /(^| )(πλυν\S*|καθαρισ\S*|συνεχισ\S*|τελειων\S*|ασ ειναι|αφου αρχισ\S*)( |$)/; // said to him that is a yes as well
const pick = (a) => a[Math.floor(Math.random() * a.length)], _v = new THREE.Vector3(), _q = new THREE.Quaternion();

/** What he carries: a bottle of soapy water, and the pole with the sponge up. Both stand on the hand that holds them. */
export function bottle() {
  return new Kit().lathe([[0, -0.16], [0.037, -0.158], [0.04, -0.14], [0.04, 0.02], [0.034, 0.045], [0.014, 0.075], [0.013, 0.09]], 0x9fc4d8, { rough: 0.2 }, 14).lathe([[0.0165, 0.082], [0.0165, 0.108], [0, 0.11]], 0xc2302a, { rough: 0.4 }, 12).done();
}
export function mop() {
  return new Kit().tube([0, -0.55, 0], [0, 0.62, 0], 0.0115, 0.0115, 0xd8b52a, { rough: 0.45 }, 8).tube([0, 0.5, 0], [0, 0.64, 0], 0.0125, 0.016, 0x15171a, { rough: 0.6 }, 8)
    .box(0.026, 0.02, 0.4, 0, 0.635, 0, 0xb9bdc0, { rough: -0.35 }).slab(0.05, 0.05, 0.38, 0, 0.655, 0, 0.012, 0x3f78b5, { rough: 0.95 }).done();
}

/** A flat cap, for a head that stands at the origin. */
export function flatcap() {
  return new Kit().at(0.012, 1.728, 0, 0, -0.17).ball(0, 0, 0, 0.138, 0.044, 0.118, 0x5b5a55, { rough: 1 }, 12).tube([-0.012, -0.036, 0], [-0.008, -0.004, 0], 0.1, 0.112, 0x4b4a46, { rough: 1 }, 12).at(0.118, 1.692, 0, 0, -0.3).slab(0.085, 0.012, 0.15, 0, 0, 0, 0.035, 0x4b4a46, { rough: 1 }).at().done();
}

export class Washer extends Seller {
  constructor(street) {
    super(street, { pace: PACE, says: SAY, who: 'Τζαμάς' });
    this.ware = 'glass';
  }
  update(dt, playing) {
    const { fares, cabin: { soap } } = this.g;
    // some graphics cards need longer to get the foam ready than he needs to walk up: so it is made at the first red light, and he finds it there at one of the next
    if (playing && !soap.making && this.still > 0.5 && fares.done > 0 && fares.red()) void soap.ready;
    super.update(dt, playing);
  }
  may() {
    const { fares, clock } = this.g;
    return CITY.pedlars !== false && !this.trades && !may({ ...this.facts, busy: this.engaged, money: fares.money, since: bought.since('washer', clock.now), refused: bought.refused(['glass']), red: fares.red(LONG) });
  }
  /** From the pavement, but to the front of the cab. */
  way(n = this.tries++) {
    const left = this.kerb(-1), right = this.kerb(1), v = [0.5, 1.3, 2.1][n % 3], from = this.from[Math.floor(n / 3) % 3], u = AHEAD + 0.15, ways = [];
    if (right < 13) ways.push([right, [[from, right + v], [u, right + v]]]);
    if (left < 13) ways.push([left, [[from, -Math.max(2.1, left + v)], [u, -Math.max(2.1, left + v)]]]);
    return this.clearest(ways.sort(([a], [b]) => a - b).map(([, way]) => [[[AHEAD, FROM], [AHEAD, TO]], way]));
  }
  come() {
    const found = this.way();
    this.wait = found ? 0 : 0.25; // no room now
    if (!found) return;
    const { way, to: [slot] } = found, [x, z] = way[0], l = look(), { fares, clock, sound, cabin } = this.g, { things } = this.st;
    this.again = bought.since('washer', clock.now) < Infinity;
    void cabin.soap.ready; // if it is not made yet
    (l.size = 1), (l.kind = [1.03, 0, 0, 0]), l.top.set(BLUE), l.legs.set(BLUE), l.skin.set(SKIN), l.hair.set(GREY);
    const him = { x, z, h: 0, look: l, phase: 0, stride: 0, wave: 0, umbrella: false, v: 0, on: false, lean: 0, way: [...way.slice(1), slot], home: [...way].reverse() };
    him.bottle = things.put('bottle', x, -50, z, 0, { far: 50 }), him.mop = things.put('mop', x, -50, z, 0, { far: 60 }), him.cap = things.put('flatcap', x, -50, z, 0, { far: 60 });
    this.voice = pick(VOICES.filter((v) => v !== fares.ride?.p.voice));
    sound.preload(Object.values(SAY).flat(), this.voice);
    this.who.push(him), this.g.people.actors.push(him);
    this.hold(him, true);
    this.go('come');
  }

  play(dt, v, playing) {
    const { fares, cabin: { soap }, sound } = this.g, S = this.step;
    this.t += dt;
    if (S === 'come' || S === 'wash') {
      const drove = this.drives(v);
      if (drove || !playing || /boarding|paying|leaving/.test(fares.state)) {
        if (S === 'wash' && drove) this.say('left'), this.note({ ...this.said, left: true });
        return S === 'come' ? this.miss(drove ? 'drove' : 'other') : this.leave();
      }
    }
    if (S === 'come' && (!this.who[0].way.length || this.t > SLOW)) {
      const holds = this.who[0].way.length ? 'way' : !soap.ready ? 'foam' : fares.talk.busy ? 'talk' : '';
      if (holds && this.t < SLOW && fares.red()) return; // he stands there with his sponge
      if (holds) return this.miss(holds);
      this.met();
      this.said = null, this.does = '', this.spoke = 0, this.put = false;
      soap.start(), this.go('wash');
    } else if (S === 'wash') {
      fares.hush = Math.max(fares.hush, 0.6); // the passenger watches as well
      const { does } = hand(this.t);
      if (does !== this.does && /soap|wipe/.test((this.does = does))) sound.wipe();
      if (this.t >= ASKS && !this.put && ((fares.hush <= 0.6 && !fares.asking) || this.t >= DONE)) { // not into the words of the passenger, if there is time
        const { t } = this;
        this.put = true;
        this.asks('washer', ANSWERS, () => this.say(this.again ? 'more' : 'ask'), YES, Math.max(DONE - t, 0) + WAITS);
        (this.step = S), (this.t = t); // which does not stop him
      }
      this.spoke -= dt;
      if (this.t >= DONE && this.said && this.spoke <= 0) this.finish();
    } else if (S === 'bye' && this.t > 2.6 && (this.t > 10 || v > 0.9 || this.calm(this.who[0].home))) this.leave();
  }
  /** He has set out, but does not get to begin. That does not count as a visit: he may try again after the pause that is between any two who come to the window. */
  miss(why) { this.note({ missed: why, secs: Math.round(this.t) }), this.leave(); }
  met() { bought.call('washer', this.g.clock.now); }
  /** The driver's answer. late: there was none. */
  answer(i, late) {
    const { fares, hud } = this.g, yes = !i && fares.money >= COIN;
    this.said = { yes, ...(late && { late }) };
    if (yes) (fares.money -= COIN), fares.save(), hud.stats(fares), hud.toast(`Τζάμι: −${COIN} €`), this.clink();
    bought[yes ? 'yes' : 'no']('glass');
    if (!yes && !late && this.t < DONE - 0.6) this.say('no');
  }
  /** The glass is clean, and the driver has had time to answer. */
  finish() {
    const { said } = this;
    this.say(!this.g.fares.red() ? 'green' : said.yes ? 'yes' : said.late ? 'late' : 'after');
    this.note(said);
    this.g.cabin.soap.stop(true);
    this.go('bye');
  }
  leave() {
    this.g.cabin.soap.stop(this.step === 'bye');
    super.leave();
  }
  /** He is seen through the glass, or not at all. */
  get shows() { return null; }
  note(what) { this.g.record.note('washer', what); }
  say(what) {
    super.say(what);
    this.spoke = this.g.fares.hush;
  }

  /** He goes along with his work, and bends over the bonnet the further up he has to reach. */
  stand(k, dt) {
    const t = this.step === 'wash' ? this.t : -1, { x, y } = hand(Math.max(t, 0)), near = Math.min(1, dt * 7);
    k.along = (k.along ?? FROM) + ((t < 0 ? k.along ?? FROM : FROM + (TO - FROM) * Math.min(1, Math.max(0, (x - 0.22) / 0.92))) - (k.along ?? FROM)) * near;
    k.lean += ((t < 0 ? 0 : 0.1 + 0.2 * y / 0.8) - k.lean) * near;
    if (Math.abs(this.g.car.v) < 0.4) [k.x, k.z] = this.at(AHEAD, k.along);
  }
  dress(k) {
    const { things } = this.st, { cabin: { soap }, car } = this.g, wash = this.step === 'wash' && !k.way.length;
    if (k.off || k.way.length) k.lean = 0;
    const c = Math.cos(k.h), s = Math.sin(k.h), z = k.look.size, a = Math.cos(k.lean), b = Math.sin(k.lean), [u0, y0, w] = HOLDS, u = u0 * a + y0 * b, y = k.y + (y0 * a - u0 * b + sink(k)) * z;
    const put = (it, side, high) => it && (Object.assign(it, { x: k.x + (c * u - s * w * side) * z, y: high ? y : -50, z: k.z + (s * u + c * w * side) * z, h: k.h }), things.set(it));
    put(k.bottle, -1, true), put(k.mop, 1, !wash);
    if (k.cap) things.set(Object.assign(k.cap, { x: k.x, y: k.y + sink(k), z: k.z, h: k.h, p: -k.lean }));
    if (!wash) return;
    const { x, y: up, off, does } = hand(this.t), his = _v.set(k.x + (c * u - s * w) * z, y, k.z + (s * u + c * w) * z).sub(car.pos).applyQuaternion(_q.copy(car.quat).invert());
    soap.hold(x, up, off, does === 'soap', his);
    if (does === 'soap' || does === 'wipe') soap.stroke(x, up, does);
  }
  clear() {
    for (const k of this.who) [k.bottle, k.mop, k.cap].forEach((it) => this.st.things.drop(it));
    super.clear();
  }
}
