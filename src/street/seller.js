// The street seller. While the cab waits at a red light he comes to the driver's window with his tray, if the driver can pay for something that is on it and is not in the cab yet.
// Yes takes the money out of what has been earned, and the thing is in the cab from then on (cab/trinkets.js).
import * as THREE from 'three';
import { CITY } from '#here';
import { TALK } from '#talk';
import { sink } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { bought, NAMES, PRICES } from '../game/bought.js';
import { driver } from '../game/driver.js';
import { wording } from '../game/local.js';
import { may, offers, SAY, TAKES, VOICES } from '../game/seller.js';
import { Caller } from './caller.js';
import { Kit } from './kit.js';

const PACE = 2, SLOW = 16; // m/s; seconds that he may take until he asks: to get there, and to wait at the window while the passenger talks
const LONG = 8; // seconds that the light has to stay red from when he sets out
const TAKE = /(^| )(παιρνω|παρω|δωσ\S*|φερ\S*)( |$)/; // said to him that is a yes
const HANDS = [0.5, 1.13]; // metres before him and above the ground: where the tray is
const pick = (a) => a[Math.floor(Math.random() * a.length)];

/** A shallow tray on a strap: small dogs, magnets and a few cigars on it, scented trees along its edge, a small iron fan between the dogs, a leopard cover for a wheel and a doily that lean at the back, and a fringe on one end. He looks towards +x, and so do they. */
export function tray() {
  const k = new Kit(), wood = 0x8a6238, w = 0.46, d = 0.26, dark = { rough: 0.6 };
  k.box(d, 0.008, w, 0, 0, 0, wood).box(0.008, 0.035, w, d / 2, 0, 0, wood).box(0.008, 0.035, w, -d / 2, 0, 0, wood);
  for (const s of [-1, 1]) k.box(d, 0.035, 0.008, 0, 0, (s * w) / 2, wood).tube([-0.1, 0.03, s * 0.21], [-0.44, 0.3, s * 0.1], 0.008, 0.008, 0x23252a, dark, 5);
  const tree = new THREE.Shape([[0, 0.045], [0.017, 0.018], [0.009, 0.018], [0.024, -0.008], [0.012, -0.008], [0.031, -0.036], [0.005, -0.036], [0.005, -0.045], [-0.005, -0.045], [-0.005, -0.036], [-0.031, -0.036], [-0.012, -0.008], [-0.024, -0.008], [-0.009, 0.018], [-0.017, 0.018]].map((p) => new THREE.Vector2(...p)));
  [0x1f7a3a, 0xd9b21f, 0x2a62b0, 0xb8272c, 0x1f7a3a, 0xe27a1f].forEach((c, i) => {
    const z = (i - 2.5) * 0.074;
    k.add(new THREE.ShapeGeometry(tree).rotateY(Math.PI / 2).translate(d / 2 + 0.012, -0.05, z), c, { rough: 0.7, sway: (x, y) => (y < -0.03 ? 0.004 : 0) }).box(0.002, 0.03, 0.002, d / 2 + 0.008, -0.01, z, 0xe8e4da);
  });
  for (const z of [-0.12, 0.1]) for (const [x, y, dz, a, b, c, hue] of [[0, 0.036, 0, 0.022, 0.028, 0.022, 0x8a5a2c], [0.012, 0.078, 0, 0.022, 0.019, 0.019, 0x8a5a2c], [0.036, 0.07, 0, 0.017, 0.009, 0.01, 0xd9b98c], [0.052, 0.074, 0, 0.004, 0.004, 0.005, 0x141210], [0.01, 0.066, 0.021, 0.01, 0.024, 0.006, 0x4a2c16], [0.01, 0.066, -0.021, 0.01, 0.024, 0.006, 0x4a2c16]]) k.ball(x + 0.03, y, z + dz, a, b, c, hue, { rough: 0.6 }, 8);
  for (const [i, z] of [-0.045, 0.02].entries()) k.at(-0.02 + i * 0.03, 0.01, z, 0, 0.5).box(0.004, 0.036, 0.056, 0, 0, 0, i ? 0xc9ccd0 : 0x1d3f8c, { rough: 0.35 }), (k.m = null);
  k.at(0.08, 0.034, 0.183, 0, -0.6).box(0.066, 0.016, 0.085, 0, 0, 0, 0x9a6534, { rough: 0.6 }).box(0.058, 0.002, 0.077, 0, 0.0085, 0, 0xe9dfc6, { rough: 0.9 }); // a box of cigars, tilted so that they can be seen over the edge
  for (const z of [-0.026, 0, 0.026]) k.tube([-0.028, 0.015, z], [0.028, 0.015, z], 0.0095, 0.0095, 0x4f2a13, { rough: 0.75 }, 7).tube([-0.012, 0.015, z], [-0.002, 0.015, z], 0.0102, 0.0102, 0xb8272c, { rough: 0.35 }, 7);
  k.m = null;
  const odd = (n) => (Math.sin(n * 12.9898) * 43758.5453) % 1, R = 0.112, r = 0.019; // the cover, and its spots: small rings and dots that lie on it
  k.at(-0.085, 0.13, -0.09, -0.1, 0.2).add(new THREE.TorusGeometry(R, r, 10, 36).rotateY(Math.PI / 2), 0xcfa063, { rough: 1 });
  for (let i = 0; i < 84; i++) {
    const a = i * 0.2244 + odd(i + 50) * 0.05, b = Math.PI / 2 + ((i % 3) - 1) * 0.8 + odd(i) * 0.35, out = R + (r + 0.002) * Math.cos(b), g = i % 2 ? new THREE.CircleGeometry(0.0055, 6) : new THREE.RingGeometry(0.0042, 0.0098, 7, 1, a, 5.2);
    g.scale(1, 1.3, 1).rotateY(Math.PI / 2 - b);
    g.applyMatrix4(new THREE.Matrix4().makeTranslation(out, 0, (r + 0.002) * Math.sin(b))).rotateZ(a).rotateY(Math.PI / 2);
    k.add(g, 0x1a0f07, { rough: 0.9 });
  }
  k.m = null;
  // the iron fan, between the dogs: a ring of wire, spokes, and four blades behind them
  const steel = [0xc2c6c8, { rough: 0.3 }], iron = [0x3d4643, { rough: 0.5 }], F = 0.046;
  k.at(0.005, 0.074, -0.01, 0, 0.15).add(new THREE.TorusGeometry(F, 0.0018, 5, 24).rotateY(Math.PI / 2), ...steel).ball(0.004, 0, 0, 0.005, 0.01, 0.01, ...iron, 8).ball(-0.026, 0, 0, 0.018, 0.016, 0.016, ...iron, 8).tube([-0.026, 0, 0], [-0.026, -0.07, 0], 0.005, 0.005, ...iron, 5);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.tube([0.012, Math.sin(a) * 0.01, Math.cos(a) * 0.01], [0, Math.sin(a) * F, Math.cos(a) * F], 0.0008, 0.0008, ...steel, 3); }
  for (let i = 0; i < 4; i++) k.add(new THREE.CircleGeometry(0.019, 9).scale(0.8, 1, 1).translate(0, 0.022, 0).rotateY(0.45).rotateZ((i * Math.PI) / 2).rotateY(Math.PI / 2).translate(-0.004, 0, 0), ...steel);
  k.m = null;
  // a crocheted doily that leans beside it: threads with holes between them, and scallops all round
  k.at(-0.09, 0.115, 0.118, 0.12, 0.2);
  const lace = [0xf3ead6, { rough: 0.95 }], P = (a, q) => [Math.sin(a) * q, Math.cos(a) * q], N = 20, ring = (q, w) => k.add(new THREE.RingGeometry(q - w, q + w, 40, 1).rotateY(Math.PI / 2), ...lace);
  const thread = (a, b, w = 0.0012) => { const [x, y] = P(...a), [u, v] = P(...b), l = Math.hypot(u - x, v - y); k.add(new THREE.PlaneGeometry(w * 2, l).rotateZ(Math.atan2(x - u, v - y)).translate((x + u) / 2, (y + v) / 2, 0).rotateY(Math.PI / 2), ...lace); };
  for (const [q, w] of [[0.008, 0.003], [0.034, 0.0016], [0.041, 0.0022], [0.083, 0.0016], [0.089, 0.0014]]) ring(q, w);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, h = Math.PI / N;
    if (i % 2) thread([a, 0.008], [a - h * 0.75, 0.024], 0.0024), thread([a - h * 0.75, 0.024], [a, 0.034], 0.002), thread([a, 0.008], [a + h * 0.75, 0.024], 0.0024), thread([a + h * 0.75, 0.024], [a, 0.034], 0.002);
    for (let q = 0; q < 4; q++) for (const e of [-1, 1]) thread([a + (q % 2) * h, 0.042 + q * 0.0105], [a + ((q % 2) + e) * h, 0.0525 + q * 0.0105]); // the net
    thread([a, 0.083], [a, 0.089]), thread([a + h, 0.083], [a + h, 0.089]);
    for (let q = -2; q <= 2; q++) thread([a, 0.089], [a + q * h * 0.42, 0.103 - q * q * 0.0014], 0.0017);
  }
  k.m = null;
  k.box(0.2, 0.022, 0.004, 0, -0.016, -w / 2 - 0.006, 0x6d1420, { rough: 0.8 });
  for (let i = 0; i < 10; i++) k.box(0.009, 0.045, 0.003, -0.09 + i * 0.02, -0.06, -w / 2 - 0.006, i % 2 ? 0xc79a3a : 0x6d1420, { rough: 0.7, sway: (x, y) => (y < -0.04 ? 0.005 : 0) });
  return k.done();
}

/** says: his lines, who: what stands above them, take: the button that buys. chestnuts.js has another of them. */
export class Seller extends Caller {
  from = [-5, -7, -10]; // the light does not stay red for long
  constructor(street, { pace = PACE, says = wording(SAY, TALK.wares), who = 'Πλανόδιος', take = 'Το παίρνω' } = {}) {
    super(street, pace);
    Object.assign(this, { ware: null, says, name: who, take });
  }
  may() {
    const { fares, clock } = this.g;
    this.ware = offers({ money: fares.money, hour: clock.hour });
    const busy = this.engaged, why = CITY.pedlars === false ? 'not here' : this.trades ? 'mechanic' : may({ ...this.facts, busy, ware: this.ware, since: bought.since('seller', clock.now), refused: bought.refused(['seller']), red: fares.red(LONG) });
    this.why = why === 'busy' ? busy : why; // for waits.js
    return !why;
  }
  come() {
    const found = this.way();
    this.wait = found ? 0 : 0.25;
    if (!found) return void (this.why = 'no room'); // now
    const { way, to: [slot] } = found, [x, z] = way[0], l = look(), { fares, sound } = this.g;
    l.size = 0.98 + 0.04 * Math.random();
    l.kind[0] = 1.02 + 0.05 * Math.random(), l.kind[1] = l.kind[2] = l.kind[3] = 0; // a man in a jumper, with both hands free
    const him = { x, z, h: 0, look: l, phase: 0, stride: 0, wave: 0, umbrella: false, v: 0, on: false, way: [...way.slice(1), slot], home: [...way].reverse() };
    him.tray = this.st.things.put('tray', x, -50, z, 0, { far: 60 });
    this.voice = pick(VOICES.filter((v) => v !== fares.ride?.p.voice));
    sound.preload([...this.says[this.offer], ...this.says[this.ware + '_sold']], this.voice);
    this.who.push(him), this.g.people.actors.push(him);
    this.hold(him, true);
    this.go('come');
  }
  /** What he says about it. */
  get offer() {
    return this.ware === 'magnet' && driver.woman ? 'her' : this.ware;
  }

  play(dt, v, playing) {
    const { fares } = this.g, S = this.step;
    this.t += dt;
    if (S === 'come' || S === 'ask') {
      const drove = this.drives(v);
      if (drove || !playing || /boarding|paying|leaving/.test(fares.state)) {
        if (S === 'ask' && drove) this.say('left'), this.note({ left: true });
        return this.leave();
      }
    }
    if (S === 'come') fares.hush = Math.max(fares.hush, -0.6); // the passenger sees them coming: whoever begins to chat now sends them away again
    if (S === 'come' && (!this.who[0].way.length || this.t > SLOW)) {
      if (this.t > SLOW || fares.talk.busy) return this.leave();
      if (fares.hush > 0.6 || fares.asking) return; // not into the words of the passenger
      this.met();
      this.asks('seller', [`${TAKES[this.ware] || this.take}, ${PRICES[this.ware]} €`, 'Όχι, ευχαριστώ'], () => this.say(this.offer), TAKE);
    } else if (S === 'ask') fares.hush = Math.max(fares.hush, 0.6); // the passenger listens as well
    else if (S === 'bye' && this.t > 2.6 && (this.t > 10 || v > 0.9 || this.calm(this.who[0].home))) this.leave();
  }
  /** Him, while he shows what he has to a driver who waits: main.js turns the head a little. */
  get shows() { return this.step === 'ask' && this.still > 0.3 ? this.who[0] : null; }
  /** The driver's answer. late: there was none. */
  answer(i, late) {
    const { ware, g: { fares } } = this, sold = !i && fares.buy(ware, NAMES[ware]);
    if (sold) this.clink(), this.sold();
    else bought.no(ware), this.refused();
    this.say(sold ? ware + '_sold' : 'no');
    this.note({ yes: sold, ...(late && { late }) });
    this.go('bye');
  }
  /** It is in the cab now, or will be in a moment. */
  sold() {
    bought.yes('seller');
    if (this.ware === 'cigar') this.g.cabin.smoker?.treat(); // nobody looks at those in the cab, but in the driver's mouth
    else this.g.fares.admire.fresh = this.ware;
  }
  /** The next time takes longer. */
  refused() { bought.no('seller'); }
  /** From now on it counts as a visit: whoever drives off before he has said a word may see him again sooner. */
  met() { bought.call('seller', this.g.clock.now); }
  note(what) { this.g.record.note('seller', { ware: this.ware, ...what }); }
  say(what) {
    if (!this.says[what]) return;
    const line = pick(this.says[what]), { sound, hud, fares } = this.g;
    hud.subtitle(line, this.name);
    if (!sound.listening) sound.say(line, this.voice, 'soft');
    if (this.step !== 'go') fares.hush = Math.max(fares.hush, 1.1 + line.length * 0.066);
  }
  clink() {
    const { x, z } = this.who[0], { sounds } = this.st;
    sounds.once(x, z, 0.12, (A, t, o) => { for (const [k, f] of [[0, 3900], [0.09, 5200], [0.21, 4400]]) sounds.note(A, t + k, o, f, 0.3, 0.5), sounds.note(A, t + k, o, f * 1.51, 0.18, 0.3); }, 6);
  }
  dress(k) {
    const { things } = this.st, c = Math.cos(k.h), s = Math.sin(k.h), z = k.look.size, [u, y] = HANDS;
    if (k.tray) Object.assign(k.tray, { x: k.x + c * u * z, y: k.y + (y + sink(k)) * z, z: k.z + s * u * z, h: k.h }), things.set(k.tray);
  }
  clear() {
    for (const k of this.who) this.st.things.drop(k.tray);
    super.clear();
  }
}
