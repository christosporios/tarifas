// The indicators: on with a key, and off with the same one or by themselves after the turn, as in any car. Both keys at once are the hazard lights, which stay on until one of the two is pressed. The others see them. Nothing else in the game depends on them.
// The sound is one file (tools/flash.py): the stalk goes in, the stalk comes back, then a round of the relay, which sounds different when it closes and when it opens.
import { whole } from '../files.js';
import { BOTH } from './flow.js';

const FILE = new URL('./flash.flac', import.meta.url);
const IN = 0, BACK = 0.25, STALK = 0.24, ROUND = 0.5, BEATS = 4; // where things are in it, in seconds, and how many flashes a round has
const BEAT = 0.7, LIT = 0.39; // seconds: one flash, and how much of it the lamp is lit
const AFTER = 0.07; // from the stalk to the first tick
const LOUD = 0.35; // over the engine at 40 km/h, and well under a passenger who speaks
const TURNED = 0.8, STRAIGHT = 0.05, REST = 0.25; // radians of a turn, the wheel as good as straight again, and for how long. Then the stalk comes back

export class Flash {
  side = 0; // -1 left, 1 right, or BOTH
  before = 0; // the side when the first of the two keys went down
  lit = false;
  constructor(sound) {
    this.sound = sound;
  }
  /** both: the other key is still down. */
  press(side, both, now = performance.now()) {
    if (!both) this.before = this.side;
    this.set(both ? (this.before === BOTH ? 0 : BOTH) : this.side === side || this.side === BOTH ? 0 : side, now);
    if (both) this.before = this.side;
  }
  set(side, now = performance.now()) {
    if (side === this.side) return;
    if (side === BOTH && this.side) return void (this.side = BOTH); // the first key has set the relay ticking: the other lamp joins in
    if (side) this.sound.relay?.on();
    else this.sound.relay?.off(this.lit);
    Object.assign(this, { side, lit: false, from: now + AFTER * 1000, turned: 0, least: 0, rest: 0 });
  }
  /** Every frame. */
  update(dt, now, car) {
    const by = car.h - (this.h ?? car.h);
    this.h = car.h;
    if (!this.side) return;
    const t = (now - this.from) / 1000;
    this.lit = t >= 0 && t % BEAT < LIT;
    if (this.side === BOTH) return;
    this.turned += Math.atan2(Math.sin(by), Math.cos(by)) * this.side;
    this.least = Math.min(this.least, this.turned); // a bend the other way comes first, now and then
    this.rest = this.turned - this.least > TURNED && car.steer * this.side < STRAIGHT ? this.rest + dt : 0;
    if (this.rest > REST) this.set(0, now);
  }
}

export class Relay {
  constructor(A, out) {
    this.A = A;
    this.out = new GainNode(A, { gain: LOUD });
    this.out.connect(out);
  }
  /** Fetched when the shift starts, so that the first press is heard at once. If that fails, the next press asks again. */
  load() {
    return (this.file ??= whole(FILE).then((b) => b.arrayBuffer()).then((b) => this.A.decodeAudioData(b)).then((b) => (this.clip = b)).catch(() => void (this.file = null)));
  }
  play(at, from, secs) {
    if (!this.clip) return;
    const s = Object.assign(this.A.createBufferSource(), { buffer: this.clip });
    s.connect(this.out);
    s.start(at, from, secs);
  }
  /** The lever alone, without the relay: for the main beam. */
  stalk(on) {
    this.play(this.A.currentTime, on ? IN : BACK, STALK);
  }
  async on() {
    const { A } = this, t = A.currentTime, mine = (this.turn = {});
    this.hush();
    this.play(t, IN, STALK);
    if (!this.clip) await this.load();
    if (!this.clip || this.turn !== mine) return;
    const s = Object.assign(A.createBufferSource(), { buffer: this.clip, loop: true, loopStart: ROUND, loopEnd: ROUND + BEATS * BEAT }), g = A.createGain();
    s.connect(g).connect(this.out);
    s.start(t + AFTER, ROUND + (Math.max(0, A.currentTime - t - AFTER) % (BEATS * BEAT))); // in step with the lamp, also when the file came late
    this.loop = { s, g };
  }
  /** lit: the relay is closed and has to open. */
  off(lit) {
    const t = this.A.currentTime;
    this.turn = null;
    this.hush();
    this.play(t, BACK, STALK);
    if (lit) this.play(t + 0.03, ROUND + LIT, BEAT - LIT);
  }
  hush() {
    if (!this.loop) return;
    const { s, g } = this.loop, t = this.A.currentTime;
    g.gain.setTargetAtTime(0, t, 0.004);
    s.stop(t + 0.04);
    this.loop = null;
  }
}
