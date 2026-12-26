// The driver drinks his freddo, as every driver in Athens does: by day only, or at any hour if it has been paid for, now and then by himself, and whenever the player asks for it.
// It is the right hand's work, so that the left one can keep its cigarette. It means nothing for the game, but the cup can be exchanged for a full one outside a café (game/coffee.js).
import { whole } from '../files.js';
import { awake } from '../game/coffee.js';
import { lerp, V } from './kit.js';
import { frame, Loose } from './loose.js';

const AGAIN = [200, 420], FIRST = [60, 110], NEW = [5, 9]; // seconds: from one time to the next, and until the first one, or the first of one that has just been bought
const WISH = 30; // seconds in which a hand has to be free for the sip that was asked for
const SIP = 0.09, LOW = 0.75, LAST = 0.1; // of a full cup. After three sips there is a new one for whoever stops at a café. The last of it is never finished: whoever wants to can slurp at it all shift
// What tools/freddo.py prints: where each sound begins in the file, and how long it is
const FILE = new URL('./freddo.mp3', import.meta.url);
export const SOUNDS = {
  sip: [[0, 1.65], [1.8, 1.52], [3.47, 1.3], [4.92, 1.5], [6.57, 1.9]],
  empty: [[8.62, 1.58], [10.35, 1.15], [11.65, 2.5], [14.3, 1.8], [16.25, 1.45]], // foam and air: the noise that everybody in the café knows
  ice: [[17.85, 1.2], [19.2, 1], [20.35, 1]],
};
const LOUD = 0.5; // over the engine, and under a passenger who speaks
const HELD = 0.066; // how high up the cup the hand holds it
const TIP = V(0.0125, 0.2096, 0.006); // where the lips have the straw
const between = ([a, b]) => a + Math.random() * (b - a);

export class Freddo extends Loose {
  /** right: the fingers of the right hand, which it shares with the cross. */
  constructor(game, right) {
    super(game, 1, null, right);
    this.cup = game.cabin.cup;
    this.stand = this.cup.position.clone(); // where it stands between two sips
    // in the space of a left hand, as everything in loose.js: the cup in the palm, the fingers around one side and the thumb around the other
    const up = V(0, 0.76, 0.65), on = V(0, 0.65, -0.76);
    this.has = frame(V(0.015, 0, 0).addScaledVector(on, 0.004).addScaledVector(up, -HELD), up, on);
    this.fill();
  }
  /** A new one: for a new shift, or bought, and then nobody waits long for the first sip. */
  fill(paid) {
    this.level = this.from = this.to = 1;
    this.paid = !!paid;
    this.wish = 0;
    this.wait = between(paid ? NEW : FIRST);
    this.cup.liquid.userData.fill(1);
  }
  /** Whether it is an hour for coffee. */
  get day() { return this.paid || awake(this.g.clock.hour); }
  get low() { return this.level < LOW; }
  /** Only foam and ice are left. */
  get empty() { return this.level < LAST + 0.02; }
  /** Nothing else going on, and the wheel in the other hand. */
  can() {
    const { cabin, street } = this.g;
    return this.day && this.fingers.twin.ready && // the left hand's: these are ready only once they have been used
      !cabin.rightBusy && !street?.police?.holds && this.steady(1.2) && this.free();
  }
  calm() {
    const { car, fares, hud } = this.g;
    return this.can() && Math.abs(car.steer) < 0.12 && Math.abs(car.lateral) < 1.3 && Math.abs(car.accel) < 3 && !hud.wr && !fares.talk.busy && !fares.asking && !fares.turning;
  }
  /** By key. False: it has to wait a moment. */
  ask() {
    if (this.on) return true;
    if (!this.day) return false;
    this.wish = WISH;
    this.fingers.make();
    return this.can();
  }
  plan() {
    const S = (this.steps = []), add = (secs, to, bend, does) => S.push({ secs, to, bend, does });
    S.push({ secs: 0, to: 'rim', bend: 'grip' }, { secs: 1.05, to: 'beside', bend: 'open', leave: true });
    add(0.3, 'stand', 'open');
    add(0.25, 'stand', 'cup');
    add(0.35, 'over', 'cup', () => ((this.taken = true), this.sound('ice')));
    add(0.8, 'near', 'cup');
    add(0.6, 'lips', 'cup');
    for (let i = 0, n = Math.random() < 0.4 ? 2 : 1, left = this.level; i < n; i++, left -= SIP) {
      const of = left > LAST + 0.02 ? 'sip' : 'empty', which = this.pick(of);
      add(SOUNDS[of][which][1] + 0.1, 'lips', 'cup', () => this.sip(of, which));
      add(0.5, 'lips', 'cup');
    }
    add(0.6, 'near', 'cup');
    add(0.8, 'over', 'cup', () => this.sound('ice'));
    add(0.35, 'stand', 'cup');
    add(0.25, 'stand', 'open', () => (this.taken = false));
    add(0.3, 'beside', 'open');
    S.push({ secs: 1.05, to: 'rim', bend: 'grip', back: true });
  }
  /** In life the cup would hang below the edge of the picture. So it is held further out than that, for the eye. */
  places() {
    const { at, way } = this.face(), s = this.stand, up = V(0, 1, 0), side = V(0.4, 0, 0.9), P = {};
    P.stand = this.aim(this.has, s, up, side);
    P.beside = this.aim(this.has, s.clone().add(V(-0.045, 0.03, -0.06)), up, side);
    P.over = this.aim(this.has, s.clone().add(V(-0.01, 0.15, -0.01)), up, side);
    P.near = this.aim(this.has, at(0.11, -0.235, -0.36), V(-0.06, 1, -0.05), way(-0.3, 0, -0.9));
    const tilt = frame(V(), way(-0.12, 0.8, 0.6), way(-0.55, 0.15, -0.8)); // a place whose y runs up the cup
    P.lips = this.aim(this.has, at(0.012, -0.035, -0.16).sub(TIP.clone().applyMatrix4(tilt)), way(-0.12, 0.8, 0.6), way(-0.55, 0.15, -0.8));
    P.rim = this.rim();
    return P;
  }
  sip(of, which) {
    this.from = this.level;
    this.to = Math.max(LAST, this.level - SIP);
    this.since = 0;
    this.sound(of, which);
  }
  /** The hand is wanted elsewhere: the cup goes back by the shortest way, and quicker than usual. */
  hurry() {
    const S = this.steps, { to } = S[this.step], last = (place) => S.findLastIndex((s) => s.to === place);
    if (this.rushed === S) return;
    this.rushed = S;
    this.cut(!this.taken ? last('beside') : to === 'lips' ? last('near') : to === 'near' ? last('over') : last('over') + 1);
    let at = S[this.step].at + S[this.step].secs;
    for (const s of S.slice(this.step + 1)) (s.at = at), (at += s.secs *= 0.65);
    this.end = at;
    this.to = this.level; // no more of this sip
    this.heard?.stop();
    this.heard = null;
  }
  /** Any of them but the one of last time. */
  pick(of) {
    const n = SOUNDS[of].length, last = (this.last ??= {});
    return (last[of] = of in last ? (last[of] + 1 + Math.floor(Math.random() * (n - 1))) % n : Math.floor(Math.random() * n));
  }
  /** Fetched when the hand sets off, which leaves it two seconds. If that fails, the next sip asks again. */
  load() {
    const { ctx } = this.g.sound;
    if (ctx) this.file ??= whole(FILE).then((b) => b.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((b) => (this.clip = b)).catch(() => void (this.file = null));
  }
  sound(of, which = this.pick(of)) {
    const { sound } = this.g, A = sound.ctx;
    if (!this.clip || sound.listening) return;
    const s = (this.heard = Object.assign(A.createBufferSource(), { buffer: this.clip }));
    s.connect(new GainNode(A, { gain: LOUD })).connect(sound.out);
    s.start(0, ...SOUNDS[of][which]);
  }
  /** After the cabin has set itself up for this picture. */
  update(dt, playing) {
    if (!playing) return;
    if (!this.on) {
      if (this.wish > 0 && !this.fingers.twin.ready) return; // early in a shift the hand takes its time, and whoever asked still wants his coffee
      if ((this.wish -= dt) > 0) return this.can() ? this.start() : undefined;
      if ((this.wait -= dt) < 0 && this.calm()) this.start();
      return;
    }
    this.go(dt);
    if (this.heard && this.g.sound.listening) this.heard.stop(), (this.heard = null); // the microphone would hear it too
    if (this.from > this.to) {
      this.since += dt;
      this.level = lerp(this.from, this.to, Math.min(1, this.since / 1.4));
      this.cup.liquid.userData.fill(this.level);
      if (this.since >= 1.4) this.from = this.to;
    }
    if (this.taken) this.seen(this.palm.clone().multiply(this.has)).decompose(this.cup.position, this.cup.quaternion, this.cup.scale);
    else this.cup.position.copy(this.stand), this.cup.quaternion.identity();
    if (this.t >= this.end) this.back(), (this.wait = between(AGAIN));
  }
  start() {
    this.wish = 0;
    this.load();
    this.g.record.use('freddo');
    this.begin();
  }
}
