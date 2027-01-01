// What a tram sounds like as it goes by and as it stands: a recording from the street (README.md), in two pieces that go round. The bell is in trams.js.
// One set for all trams: two that pass each other are never both near for long, and the nearer one covers the other.
import { whole } from '../files.js';

const FILE = new URL('./rolling.mp3', import.meta.url);
// What tools/tram-sound.py prints, in seconds. Round each piece the file goes on for a little, because some browsers begin an mp3 a few hundredths late
export const PIECES = { roll: [0.3, 6.7], hum: [7.3, 14.3] };
const REACH = 95; // metres: further away nothing of it gets through the traffic
const STEP = 0.1; // seconds from one look to the next
const LOUD = 0.45; // one that goes by at four metres is just under what the cab itself makes at 40 km/h. At twice that it was louder than the horn of another cab at eight

const clamp = (v) => Math.min(1, Math.max(0, v));
/** How loud each piece is, how fast the rolling is played, and up to which frequency it is heard. v: metres a second, far: metres away. */
export function mix(v, far) {
  const near = far < REACH ? (1 - far / REACH) / (1 + (far / 14) ** 1.4) : 0, going = clamp(v / 11);
  return { roll: LOUD * near * going ** 0.8, hum: (LOUD / 3) * near * (1 - 0.7 * going), rate: 0.78 + 0.34 * going, high: 9000 / (1 + Math.min(far, REACH) / 18) };
}

let file, clip; // for all trams
export class Rolling {
  /** near: { x, z, v } of the nearest tram, or null. */
  update(dt, car, near, sound) {
    if ((this.wait = (this.wait ?? 0) - dt) > 0) return;
    this.wait = STEP;
    const A = sound?.ctx;
    if (!A || A.state !== 'running') return;
    const far = near ? Math.hypot(near.x - car.x, near.z - car.z) : Infinity, m = mix(near?.v ?? 0, sound.listening ? Infinity : far);
    if (!this.parts && !m.hum) return;
    if (!clip) return this.fetch(A);
    const { parts: P, stop } = (this.parts ? this : Object.assign(this, this.build(A, sound))), t = A.currentTime;
    if (!near && (this.gone = (this.gone ?? 0) + STEP) > 2) return stop(), void (this.parts = null);
    if (near) this.gone = 0;
    for (const k of ['roll', 'hum']) P[k].gain.setTargetAtTime(m[k], t, 0.15);
    if (!near) return;
    P.tape.playbackRate.setTargetAtTime(m.rate, t, 0.2);
    P.air.frequency.setTargetAtTime(m.high, t, 0.2);
    P.pan.pan.setTargetAtTime(Math.sin(Math.atan2(near.z - car.z, near.x - car.x) - (car.gaze ?? car.h)) * Math.min(0.85, far / 8), t, 0.15);
  }
  /** Fetched when the first one comes near. If that fails, the next look asks again after a while. */
  fetch(A) {
    file ??= whole(FILE).then((b) => b.arrayBuffer()).then((b) => A.decodeAudioData(b)).then((b) => (clip = b)).catch(() => void setTimeout(() => (file = null), 20e3));
  }
  build(A, sound) {
    const pan = A.createStereoPanner(), air = A.createBiquadFilter(), sources = [];
    air.type = 'lowpass', air.connect(pan).connect(sound.exterior ?? sound.out);
    const piece = (name) => {
      const s = A.createBufferSource(), g = A.createGain(), [from, to] = PIECES[name];
      s.buffer = clip, s.loop = true, s.loopStart = from, s.loopEnd = to, g.gain.value = 0;
      s.connect(g).connect(air), s.start(0, from + Math.random() * (to - from)), sources.push(s);
      return g;
    };
    const roll = piece('roll'), hum = piece('hum');
    return { parts: { pan, air, roll, hum, tape: sources[0] }, stop: () => (sources.forEach((s) => s.stop()), pan.disconnect()) };
  }
}
