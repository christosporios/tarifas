// A voice that comes piece by piece over a line, and the microphone at the other end: what the wireless, a follower in the back of the cab and the page of that follower have in common.
import { Gate, Queue, Stretch, decode } from './adpcm.js';

const SOFT = 0.008; // seconds in which a sound comes and goes where nothing joins it: cut in the middle of a word it would click

/** What a microphone hears, as 16 kHz pieces of a tenth of a second. */
export const TAP = `registerProcessor('tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.k = sampleRate / 16000; this.at = this.sum = this.n = this.i = this.top = 0; this.buf = new Int16Array(1600); this.port.onmessage = ({ data }) => (data ? (this.over = true) : this.send(true)); }
  send(last) { this.port.postMessage({ pcm: this.buf.slice(0, this.i), level: this.top, last }); this.i = this.top = 0; }
  process([input]) {
    for (const s of input[0] || []) {
      this.sum += s; this.n++; this.at++;
      if (this.at < this.k) continue;
      const v = Math.max(-1, Math.min(1, this.sum / this.n));
      this.at -= this.k; this.sum = this.n = 0;
      this.top = Math.max(this.top, Math.abs(v));
      this.buf[this.i++] = v * 32767;
      if (this.i === 1600) this.send(false);
    }
    return !this.over;
  }
});`;

/** Plays what comes. Whoever makes one connects `edge` to what it is to sound like, or gives `to`: then it is a voice as it is. */
export class Voice {
  constructor(A, to) {
    Object.assign(this, { A, to, queue: new Queue(), playing: new Set(), stretch: new Stretch(A.sampleRate), gate: new Gate() });
    this.edge = new GainNode(A);
  }
  /** Evened out, as everybody has another microphone, and some whisper. gain: how loud. */
  static plain(A, to, gain = 1) {
    const v = new Voice(A, to), even = new DynamicsCompressorNode(A, { threshold: -34, knee: 12, ratio: 5, attack: 0.004, release: 0.25 }), cap = new DynamicsCompressorNode(A, { threshold: -6, knee: 0, ratio: 20, attack: 0.001, release: 0.08 });
    v.edge.connect(new BiquadFilterNode(A, { type: 'highpass', frequency: 120 })).connect(even).connect(cap).connect(new GainNode(A, { gain })).connect(to);
    return v;
  }
  /** When what we have so far ends. */
  get next() {
    return this.queue.end;
  }
  /** The next tenth of a second of somebody. */
  play(piece) {
    const x = this.stretch.more(this.gate.through(decode(piece)));
    if (!x.length) return;
    const { at, first } = this.queue.put(x.length / this.A.sampleRate, this.A.currentTime);
    this.put(x, at, first);
  }
  put(x, at, first) {
    const { A, playing, edge: { gain } } = this, buffer = A.createBuffer(1, x.length, A.sampleRate), s = A.createBufferSource(), end = at + x.length / A.sampleRate;
    buffer.copyToChannel(x, 0);
    s.buffer = buffer;
    s.connect(this.edge);
    s.onended = () => playing.delete(s);
    playing.add(s);
    if (first) gain.setValueAtTime(0, at), gain.linearRampToValueAtTime(1, at + SOFT);
    else gain.cancelScheduledValues(at - SOFT); // the one before is not the last after all
    gain.setValueAtTime(1, end - SOFT), gain.linearRampToValueAtTime(0, end);
    s.start(at);
  }
  /** Somebody comes on. The last words of the one before are still heard. late: how uneven this one has been (city.ts). */
  fresh(late) {
    this.queue.fresh(late);
    this.gate.reset();
  }
  /** Not another word. */
  cut() {
    for (const s of this.playing) s.stop();
    this.playing.clear();
    this.edge.gain.cancelScheduledValues(0);
    this.queue.end = 0;
  }
}
