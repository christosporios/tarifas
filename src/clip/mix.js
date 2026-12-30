// The sound of a film: the talk, and the cab under it, through the same loudspeaker as in the game (src/game/audio.js). The car's radio is not in it.
import { Sound } from '../game/audio.js';
import { levelled } from '../game/cast.js';

const RATE = 48000, MIC = 16000, STEP = 0.1; // of the film, of the microphone, and how often the engine hears of the road
const LEVEL = 0.17, { knee: KNEE = 0.75, top: TOP = 1 } = globalThis.shell?.film ?? {}; // how loud it is on the whole, from where on it is held back, and what it never reaches. Our apps on a computer pack it with the system's own AAC, which goes over the top by itself

/** film: see plan.js. mine: whether the driver's own voice is in it. road: where the cab is (Road). wet and rain: the weather. front: whether the passenger sits beside the driver. */
export async function mix(film, road, { mine, rain, wet, tune, front }) {
  const A = new OfflineAudioContext(2, Math.ceil(film.secs * RATE), RATE), s = new Sound();
  const play = (buffer, at, to) => {
    const n = A.createBufferSource();
    n.buffer = buffer;
    n.connect(to);
    n.start(at);
  };
  s.at = 0;
  s.build(A);
  s.beside(front);
  const marks = [];
  for (const { line, who, from, to } of film.says) {
    if (who === 'p') {
      const low = new BiquadFilterNode(A, { type: 'lowpass', frequency: 9000 });
      low.connect(s.voice);
      let at = from;
      for (const b of line.sound) play(b, at, low), (at += b.duration + line.gap);
      marks.push([from - 0.05, () => s.duck(true)], [to, () => s.duck(false)]);
    } else if (mine) {
      play(own(A, line.sound), from, driver(A, s));
      marks.push([from - 0.2, () => ((s.listening = true), s.mix())], [to, () => ((s.listening = false), s.mix())]);
    }
  }
  marks.push([film.paper + 0.35, () => s.cash()]);
  for (const { at, force } of film.hits) marks.push([at, () => crunch(s, force)]);
  let gas = 0;
  for (let t = 0; t < film.end; t += STEP) {
    const { v, rpm, accel } = road.at(film.at(t)), g = (gas += (Math.min(1, Math.max(0, accel / 2.5 + (v > 2 ? 0.2 : 0))) - gas) * 0.4);
    marks.push([t, () => s.update({ v, rpm, tune, slip: 0 }, g, rain, wet)]);
  }
  for (const [t, what] of marks.sort((a, b) => a[0] - b[0])) (s.at = Math.max(0, t)), what();
  s.master.gain.setTargetAtTime(0.25, film.end, 0.15); // the street goes on quietly behind the yellow card
  return loud(await A.startRendering());
}
/** A crash that is also heard from the small speaker of a phone: in the game it is mostly deep, and nobody expects it here. force: m/s. */
function crunch(s, force) {
  const v = Math.min(1, 0.3 + force * 0.05), { at } = s;
  s.burst(420, 0.6, 0.5, 7 * v, 'lowpass', 70);
  s.burst(1500, 0.7, 0.34, 3.2 * v, 'bandpass', 420);
  s.burst(3400, 0.9, 0.2, 1.5 * v, 'bandpass', 1500);
  for (const [later, f, k] of [[0.09, 2300, 0.9], [0.17, 4200, 0.55], [0.27, 3100, 0.35]]) (s.at = at + later), s.burst(f, 2.5, 0.12, k * v, 'bandpass', f * 0.7); // what falls off
  s.at = at;
}
/** The microphone's sound, as loud as the recorded voices: microphones differ by twenty decibels. */
function own(A, [pcm]) {
  const b = A.createBuffer(1, pcm.length, MIC), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = pcm[i] / 32768;
  return levelled(A, b);
}
/** The driver sits in the same cab: a little of its walls, and none of the microphone's rumble. */
function driver(A, s) {
  const first = new BiquadFilterNode(A, { type: 'highpass', frequency: 150 }), even = new DynamicsCompressorNode(A, { threshold: -24, ratio: 3 });
  first.connect(new BiquadFilterNode(A, { type: 'lowpass', frequency: 6500 })).connect(even).connect(new GainNode(A, { gain: 1.1 })).connect(A.destination);
  even.connect(new ConvolverNode(A, { buffer: (s.cabin ??= s.box(0.16)) })).connect(new GainNode(A, { gain: 0.22 })).connect(A.destination);
  return first;
}
/** As loud as other films on a phone, and nothing over the top. */
function loud(b) {
  const all = [0, 1].map((c) => b.getChannelData(c)), n = RATE / 10, parts = [];
  for (let i = 0; i + n <= b.length; i += n) {
    let sum = 0;
    for (let k = i; k < i + n; k += 4) sum += all[0][k] ** 2 + all[1][k] ** 2;
    parts.push(sum / (n / 2));
  }
  const top = Math.max(...parts), heard = parts.filter((p) => p > top / 30), level = Math.sqrt(heard.reduce((x, p) => x + p, 0) / heard.length) || 1, gain = Math.min(5, LEVEL / level);
  for (const d of all) for (let i = 0; i < d.length; i++) {
    const v = d[i] * gain, a = Math.abs(v);
    d[i] = a < KNEE ? v : Math.sign(v) * (KNEE + (TOP - KNEE) * Math.tanh((a - KNEE) / (TOP - KNEE)) * 0.97);
  }
  return b;
}
