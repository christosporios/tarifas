// The microphone in browsers made of Chrome. Some devices hand over its sound in lumps of 200 ms, and what Chrome keeps for an AudioContext holds less than that: the rest of every lump was dropped, with silence in
// its place, and the driver sounded chopped up (25 Dec 2026). Taken from the track itself, nothing is lost. Safari has this only in a worker and Firefox not at all: there it goes through the worklet in talk.js.
const RATE = 16000, PIECE = 1600; // samples a second, and in a tenth of one
const KEEP = 300; // pieces of about 10 ms that wait while the page is busy
const STEEP = [0.54, 1.31]; // two filters in a row: what 16 kHz cannot hold would come back as a hiss

/** Lowpass at 7 kHz. */
function low(rate, Q) {
  const w = (2 * Math.PI * 7000) / rate, c = Math.cos(w), a = Math.sin(w) / (2 * Q), b1 = (1 - c) / (1 + a), b0 = b1 / 2, a1 = (-2 * c) / (1 + a), a2 = (1 - a) / (1 + a);
  let s1 = 0, s2 = 0;
  return (x) => {
    const y = b0 * x + s1;
    s1 = b1 * x - a1 * y + s2;
    s2 = b0 * x - a2 * y;
    return y;
  };
}

/** Any rate in, 16 kHz out. give: gets { pcm, level, last }, a tenth of a second at a time. */
export class Pieces {
  constructor(give) {
    this.give = give;
    this.buf = new Int16Array(PIECE);
    this.i = this.top = 0;
  }
  put(x, rate) {
    if (rate !== this.rate) Object.assign(this, { rate, low: STEEP.map((Q) => low(rate, Q)), at: 0, sum: 0, n: 0 });
    const k = rate / RATE, [one, two] = this.low;
    for (const s of x) {
      this.sum += two(one(s)), this.n++, this.at++;
      if (this.at < k) continue;
      const v = Math.max(-1, Math.min(1, this.sum / this.n));
      this.at -= k, (this.sum = this.n = 0);
      this.top = Math.max(this.top, Math.abs(v));
      this.buf[this.i++] = v * 32767;
      if (this.i === PIECE) this.send(false);
    }
  }
  send(last) {
    const pcm = this.buf.slice(0, this.i), level = this.top;
    this.i = this.top = 0;
    this.give({ pcm, level, last });
  }
}

export const direct = () => typeof MediaStreamTrackProcessor === 'function';
/** Reads a track. What comes back is used like the worklet's node. */
export function tap(track) {
  const reader = new MediaStreamTrackProcessor({ track, maxBufferSize: KEEP }).readable.getReader(), port = { postMessage: () => pieces.send(true) }, pieces = new Pieces((data) => port.onmessage?.({ data }));
  (async () => {
    for (let r; !(r = await reader.read()).done; ) {
      const a = r.value, x = new Float32Array(a.numberOfFrames), { sampleRate } = a; // gone once it is closed
      a.copyTo(x, { planeIndex: 0, format: 'f32-planar' });
      a.close();
      pieces.put(x, sampleRate);
    }
  })().catch((e) => console.warn('[talk] microphone:', e.name, e.message));
  return { port, disconnect: () => ((port.onmessage = null), void reader.cancel().catch(() => {})) };
}
