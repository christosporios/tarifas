// Small noises from the pavement, all synthesised but the scrap collector and the marches: near ones louder, on their own side, and none while the driver talks.
import { load } from '../files.js';
import { Rally } from './rally.js';
import { turn } from '../side.js';

const CALLS = 10, LOUD = 12; // recordings of a real scrap collector, and how much louder than his hum they are

export class Sounds {
  constructor(sound) {
    this.s = sound;
    this.loops = {};
    this.want = {};
    this.rally = new Rally(this);
  }
  /** Audio exists only after the first click, so everything here is made when first needed. */
  get A() {
    const { s } = this, A = s.ctx;
    if (!A || A.state !== 'running') return null;
    if (!this.bus) {
      this.bus = A.createGain();
      this.bus.connect(s.exterior ?? s.out);
    }
    return A;
  }
  update(dt, car) {
    this.car = car;
    if (!this.A) return;
    const quiet = this.s.listening ? 0 : 1;
    if (quiet !== this.quiet) this.bus.gain.setTargetAtTime((this.quiet = quiet), this.A.currentTime, 0.06);
    if ((this.wait = (this.wait ?? 0) - dt) > 0) return;
    this.wait = 0.15;
    this.rally.update(this.A);
    for (const k in this.want) {
      const w = this.want[k], l = w.v > 0.002 ? this.loop(k) : this.loops[k];
      if (!l) continue;
      l.g.gain.setTargetAtTime(w.v, this.A.currentTime, 0.2);
      l.p.pan.setTargetAtTime(w.p, this.A.currentTime, 0.2);
      w.v = 0;
    }
  }
  where(x, z, vol, reach = 9) {
    const dx = x - this.car.x, dz = z - this.car.z, d = Math.hypot(dx, dz), side = Math.sin(Math.atan2(dz, dx) - (this.car.gaze ?? this.car.h));
    return [vol / (1 + (d / reach) ** 1.6), turn() * side * Math.min(0.85, d / 6)];
  }
  /** Something that goes on for as long as it is asked for: crowd, sizzle, market, scrap. */
  keep(name, x, z, vol, reach) {
    if (!this.car) return;
    const [v, p] = this.where(x, z, vol, reach), w = (this.want[name] ??= { v: 0, p: 0 });
    if (v > w.v) (w.v = v), (w.p = p);
  }
  loop(name) {
    if (this.loops[name]) return this.loops[name];
    const A = this.A, g = A.createGain(), p = A.createStereoPanner();
    g.gain.value = 0;
    g.connect(p).connect(this.bus);
    const noise = (freq, q, vol, type = 'bandpass', rate = 1) => {
      const s = A.createBufferSource(), f = A.createBiquadFilter(), v = A.createGain();
      s.buffer = this.s.noise, s.loop = true, s.playbackRate.value = rate;
      f.type = type, f.frequency.value = freq, f.Q.value = q, v.gain.value = vol;
      s.connect(f).connect(v).connect(g);
      s.start(0, Math.random() * 2);
      return { f, v };
    };
    const wobble = (param, hz, depth) => {
      const o = A.createOscillator(), v = A.createGain();
      o.frequency.value = hz, v.gain.value = depth;
      o.connect(v).connect(param), o.start();
    };
    if (name === 'sizzle') noise(6200, 0.6, 0.5), noise(2400, 1.4, 0.22);
    if (name === 'crowd') for (const [f, hz] of [[430, 2.7], [620, 3.9], [980, 3.1], [1500, 5.3]]) {
      const n = noise(f, 5, 0.6, 'bandpass', 0.5 + f / 2200);
      wobble(n.v.gain, hz, 0.5), wobble(n.f.frequency, hz * 0.37, f * 0.16);
    }
    if (name === 'market') {
      // many people closer by, who all have something to say about the tomatoes, and crates that are put down
      for (const [f, hz, vol] of [[380, 3.3, 0.6], [560, 4.7, 0.7], [860, 3.7, 0.6], [1300, 5.9, 0.4], [2100, 6.7, 0.22]]) {
        const n = noise(f, 4.5, vol, 'bandpass', 0.55 + f / 2400);
        wobble(n.v.gain, hz, vol * 0.9), wobble(n.v.gain, hz * 0.23, vol * 0.4), wobble(n.f.frequency, hz * 0.41, f * 0.2);
      }
      noise(3600, 0.7, 0.05);
    }
    if (name === 'scrap') {
      noise(3100, 2, 0.05); // the loudspeaker hums between the calls as well
      // only the next one is here: unpacked, all of them together would take a phone 12 MB
      let next, last, n = 0;
      const bring = () => load(`voices/street/scrap${n++ % CALLS}.mp3`, 'arrayBuffer', (b) => A.decodeAudioData(b)).then((b) => (next = b)).catch(() => setTimeout(bring, 2e4));
      this.call = () => {
        if (!next || this.s.mute) return 0;
        const s = A.createBufferSource(), v = A.createGain();
        s.buffer = next, v.gain.value = LOUD;
        last?.stop(); // two collectors share this one loudspeaker
        (last = s).connect(v).connect(g), s.start();
        next = null, bring();
        return s.buffer.duration;
      };
      bring();
    }
    return (this.loops[name] = { g, p });
  }
  /** One short noise at a place. make(A, t, out) connects its sources to out. */
  once(x, z, vol, make, reach) {
    const A = this.A;
    if (!A || !this.car || this.s.listening) return;
    const [v, pan] = this.where(x, z, vol, reach);
    if (v < 0.0015) return;
    const g = A.createGain(), p = A.createStereoPanner();
    g.gain.value = v, p.pan.value = pan;
    g.connect(p).connect(this.bus);
    make(A, A.currentTime + 0.01, g);
  }
  puff(A, t, out, freq, q, dur, vol, type = 'bandpass', to = freq) {
    const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain();
    s.buffer = this.s.noise, f.type = type, f.Q.value = q;
    f.frequency.setValueAtTime(freq, t), f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t), g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 2, dur + 0.05);
  }
  note(A, t, out, freq, dur, vol, type = 'sine', to = freq, attack = 0.008) {
    const o = A.createOscillator(), g = A.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t), o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0, t), g.gain.linearRampToValueAtTime(vol, t + attack), g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
    o.connect(g).connect(out);
    o.start(t), o.stop(t + dur + 0.03);
  }
  wings(x, z) { this.once(x, z, 0.5, (A, t, o) => { for (let i = 0; i < 16; i++) this.puff(A, t + i * 0.055 + Math.random() * 0.03, o, 900 + Math.random() * 900, 0.8, 0.05, 0.5 * (1 - i / 18)); }); }
  coo(x, z) { this.once(x, z, 0.05, (A, t, o) => { for (const [k, f, d] of [[0, 330, 0.22], [0.27, 390, 0.42], [0.74, 340, 0.3]]) for (let i = 0; i < d * 26; i++) this.note(A, t + k + i / 26, o, f + i * 2, 0.045, 0.8); }); }
  meow(x, z) { this.once(x, z, 0.05, (A, t, o) => { this.note(A, t, o, 560, 0.34, 0.5, 'sawtooth', 820, 0.09), this.note(A, t + 0.26, o, 800, 0.45, 0.4, 'triangle', 430, 0.05); }); }
  bell(x, z, k) { this.once(x, z, 0.16, (A, t, o) => { for (const [m, v, d] of [[0.5, 0.5, 4], [1, 1, 3.4], [1.19, 0.5, 2.6], [1.5, 0.35, 2], [2, 0.5, 1.6], [2.74, 0.25, 0.9], [4.1, 0.14, 0.5]]) this.note(A, t + k, o, 372 * m, d, v * 0.5); }, 120); }
  whistle(x, z) { this.once(x, z, 0.09, (A, t, o) => { for (const [k, d] of [[0, 0.16], [0.24, 0.7]]) for (let i = 0; i < d * 34; i++) this.note(A, t + k + i / 34, o, i % 2 ? 2950 : 2680, 0.036, 0.8, 'triangle'); }, 14); }
  /** A police car, twice and short: it has seen something. */
  whoop(x, z) { this.once(x, z, 0.12, (A, t, o) => { for (const k of [0, 0.42]) this.note(A, t + k, o, 520, 0.36, 0.5, 'square', 1250, 0.03); }, 24); }
  ring(x, z) { this.once(x, z, 0.09, (A, t, o) => { for (const k of [0, 1.6]) for (let i = 0; i < 18; i++) this.note(A, t + k + i * 0.05, o, i % 2 ? 1180 : 1420, 0.09, 0.6); }, 12); }
  clank(x, z) { this.once(x, z, 0.2, (A, t, o) => { for (const [f, d] of [[212, 0.5], [523, 0.35], [861, 0.22], [1490, 0.14]]) this.note(A, t, o, f, d, 0.4, 'triangle'); this.puff(A, t, o, 1800, 0.7, 0.07, 0.6), this.puff(A, t + 0.1, o, 500, 0.6, 0.9, 0.12, 'bandpass', 260); }); }
  /** A big bin on its four small wheels, the arms of the refuse lorry, and what falls into it. */
  rolls(x, z) { this.once(x, z, 0.2, (A, t, o) => { for (let i = 0; i < 17; i++) this.puff(A, t + i * 0.12 + Math.random() * 0.05, o, 260 + Math.random() * 260, 1.2, 0.13, 0.5); }, 14); }
  hoist(x, z) { this.once(x, z, 0.1, (A, t, o) => { this.note(A, t, o, 118, 1.3, 0.5, 'sawtooth', 176, 0.12), this.note(A, t, o, 590, 1.2, 0.09, 'triangle', 860, 0.12), this.puff(A, t + 1.15, o, 3400, 0.6, 0.35, 0.3); }, 16); }
  dump(x, z) { this.clank(x, z), this.once(x, z, 0.3, (A, t, o) => { for (let i = 0; i < 9; i++) this.puff(A, t + 0.1 + i * 0.09 + Math.random() * 0.06, o, 240 + Math.random() * 900, 0.8, 0.16, 0.7 * (1 - i / 12)); this.puff(A, t + 0.75, o, 420, 1, 0.12, 1); }, 18); }
  clunk(x, z) { this.once(x, z, 0.24, (A, t, o) => { this.puff(A, t, o, 700, 1, 0.09, 1), this.note(A, t, o, 96, 0.3, 0.8, 'square', 48), this.note(A, t + 0.05, o, 100, 1.4, 0.18, 'sawtooth', 34); }, 16); }
  clack(x, z) { this.once(x, z, 0.22, (A, t, o) => { for (const [k, f, v] of [[0, 410, 1], [0.13, 330, 0.7], [0.3, 460, 0.45], [0.38, 380, 0.25]]) this.puff(A, t + k, o, f * 3, 1.6, 0.05, v), this.note(A, t + k, o, f, 0.08, v * 0.5, 'triangle', f * 0.7); }, 14); }
  pop(x, z) { this.once(x, z, 0.07, (A, t, o) => { this.puff(A, t, o, 2600, 2, 0.05, 0.9), this.note(A, t, o, 240, 0.12, 0.4, 'triangle', 90); }, 14); }
  hover(x, z) { this.once(x, z, 0.035, (A, t, o) => { for (let i = 0; i < 9; i++) this.note(A, t + i * 0.24, o, 520 + 170 * Math.sin(i * 1.1), 0.36, 0.5, 'sine', 520 + 170 * Math.sin(i * 1.1 + 1.1), 0.1); }, 60); }
  jet(x, z) { this.once(x, z, 0.12, (A, t, o) => this.puff(A, t, o, 340, 0.4, 7, 0.7, 'lowpass', 120), 400); }
  rustle(x, z) { this.once(x, z, 0.09, (A, t, o) => { for (let i = 0; i < 6; i++) this.puff(A, t + i * 0.11 + Math.random() * 0.06, o, 4200, 0.9, 0.08, 0.4); }); }
  /** Somebody calls out, too far away for the words: a voice through two formants. notes: [when, how high, first and second formant, how long]. */
  voice(A, t, out, notes, pitch, rough = 5) {
    const o = A.createOscillator(), v = A.createGain(), end = Math.max(...notes.map((n) => n[0] + n[4])), mouth = [2, 3].map((k) => {
      const b = A.createBiquadFilter();
      b.type = 'bandpass', b.frequency.value = notes[0][k], b.Q.value = rough;
      o.connect(b).connect(v);
      return b;
    });
    o.type = 'sawtooth', v.gain.value = 0;
    v.connect(out);
    for (const [k, f, a, b, d] of notes) {
      o.frequency.setTargetAtTime(f * pitch, t + k, 0.025), mouth[0].frequency.setTargetAtTime(a, t + k, 0.03), mouth[1].frequency.setTargetAtTime(b, t + k, 0.03);
      v.gain.setTargetAtTime(1.6, t + k, 0.02), v.gain.setTargetAtTime(0, t + k + d, 0.035);
    }
    o.start(t), o.stop(t + end + 0.4);
  }
  /** Someone at a stall: four ways to praise the same tomatoes. */
  hawk(x, z, n, pitch) {
    const CALLS = [
      [[0, 196, 700, 1150, 0.16], [0.2, 233, 480, 1750, 0.14], [0.4, 262, 720, 1200, 0.5], [1.05, 220, 420, 850, 0.4]],
      [[0, 247, 720, 1180, 0.1], [0.14, 247, 500, 900, 0.1], [0.28, 294, 720, 1200, 0.36], [0.78, 247, 720, 1180, 0.1], [0.92, 247, 500, 900, 0.1], [1.06, 220, 700, 1150, 0.44]],
      [[0, 220, 420, 1900, 0.12], [0.17, 262, 700, 1200, 0.62], [0.86, 196, 460, 820, 0.36]],
      [[0, 262, 460, 820, 0.12], [0.18, 262, 700, 1200, 0.12], [0.36, 262, 420, 1900, 0.12], [0.54, 330, 720, 1250, 0.5], [1.12, 262, 480, 1700, 0.3]],
    ];
    this.once(x, z, 0.12, (A, t, o) => this.voice(A, t, o, CALLS[n % 4], pitch), 12);
  }
  boo(x, z) { this.once(x, z, 0.04, (A, t, o) => { this.note(A, t, o, 420, 1.1, 0.6, 'sine', 300, 0.25), this.note(A, t, o, 424, 1.1, 0.4, 'triangle', 298, 0.25); }, 14); }
}
