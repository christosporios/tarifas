// A live voice made into a child's while it arrives, as tools/kids-voices.py makes the recordings: so many times higher, with a mouth so much shorter.
// There it is a vocoder that takes its time over a whole line. Here every period of the voice is cut out, squeezed and laid down again closer to the next one, which a phone does in passing.

const LOW = 85, HIGH = 420; // Hz, between which a grown-up speaks
const HOP = 0.01; // seconds from one look at the pitch to the next
const VOICED = 0.32; // how much one period has to be like the next, from 0 to 1. With more, soft words kept some of the grown-up's own pitch
const BREATH = 0.005; // seconds of a piece where there is no pitch, as in an «σ»
const TOP = 620; // Hz: no child of ours goes higher

/** How long a period is there, in samples, or 0. */
function period(x, at, rate) {
  const least = Math.floor(rate / HIGH), most = Math.ceil(rate / LOW), step = 3, n = most; // a third of the samples will do to find it
  let best = 0, len = 0;
  const like = (lag, by) => {
    let ab = 0, a = 0, b = 0;
    for (let i = at - n; i < at + n - lag; i += by) (ab += x[i] * x[i + lag]), (a += x[i] * x[i]), (b += x[i + lag] * x[i + lag]);
    return a * b > 1e-12 ? ab / Math.sqrt(a * b) : 0;
  };
  const all = [];
  for (let lag = least; lag <= most; lag += 2) {
    const v = like(lag, step);
    all.push([lag, v]);
    if (v > best) best = v;
  }
  if (best < VOICED) return 0;
  const [first] = all.find(([, v], i) => v > best * 0.9 && v >= (all[i - 1]?.[1] ?? 0) && v >= (all[i + 1]?.[1] ?? 0)) ?? [0]; // two periods are as like each other as one: the shortest counts
  best = 0;
  for (let lag = first - 2; first && lag <= first + 2; lag++) { const v = like(lag, 1); if (v > best) (best = v), (len = lag); }
  return len;
}

/** note: how many times higher. mouth: how many times shorter. push: takes a piece of the sound (-1 to 1) and returns as much as is ready, a few hundredths of a second behind; end: the rest. */
export class Small {
  constructor(rate, note, mouth) {
    Object.assign(this, { rate, note, mouth });
    this.reach = Math.ceil(rate / LOW) * 2 + 8; // samples to both sides that a look at one place needs
    this.x = new Float32Array(this.reach); // what has come, with silence before it
    this.from = -this.reach; // which sample of the voice x begins with
    this.out = new Float32Array(rate), this.sum = new Float32Array(rate); // what is being laid down, and how much of it lies there
    this.done = 0; // samples given back
    this.next = 0; // where the next piece goes
    this.mark = 0; // where the last one was cut out
    this.len = 0, this.looked = -1;
  }
  push(d) {
    const x = new Float32Array(this.x.length + d.length);
    x.set(this.x), x.set(d, this.x.length);
    this.x = x;
    return this.run(this.from + x.length - this.reach);
  }
  end() {
    const all = this.from + this.x.length, tail = this.push(new Float32Array(this.reach)), left = all - this.done;
    return left > 0 ? join(tail, this.take(this.done + left)) : tail;
  }
  /** Lays down all that goes before sample `to`. */
  run(to) {
    const { rate, note, mouth, reach } = this, hop = Math.round(HOP * rate), breath = Math.round(BREATH * rate);
    while (this.next < to) {
      const at = Math.round(this.next), slot = Math.floor(at / hop);
      if (slot !== this.looked) (this.looked = slot), (this.len = period(this.x, at - this.from, rate));
      const { len } = this, half = len || breath, mark = len ? this.cut(at, len) : at, wide = Math.ceil(half / mouth);
      this.room(at + wide);
      for (let i = -wide; i <= wide; i++) {
        const o = at + i - this.done;
        if (o < 0) continue;
        const p = mark + i * mouth - this.from, k = Math.floor(p), f = p - k, w = 0.5 + 0.5 * Math.cos((Math.PI * i) / (wide + 1));
        this.out[o] += (this.x[k] * (1 - f) + this.x[k + 1] * f) * w;
        this.sum[o] += len ? w : w * w; // noise adds up as its power, and not as its height
      }
      this.next += len ? Math.max(len / note, rate / TOP) : half / mouth;
    }
    const ready = Math.round(this.next) - Math.ceil(reach / 2 / mouth);
    const got = this.take(ready);
    const keep = Math.min(this.x.length, Math.max(0, Math.round(this.next) - reach * 2 - this.from));
    if (keep > rate / 2) (this.x = this.x.slice(keep)), (this.from += keep);
    return got;
  }
  /** Where to cut one period out that goes on from the last one: near `at`, where the wave stands as it stood there. */
  cut(at, len) {
    const { x, from } = this, was = this.mark - from, about = at - from, span = Math.ceil(len / 2);
    let best = -Infinity, mark = about;
    if (was - len < 0 || about - was > len * 3) { // a new word: where it is loudest
      for (let i = about - span; i <= about + span; i++) if (Math.abs(x[i]) > best) (best = Math.abs(x[i])), (mark = i);
    } else for (let i = about - span; i <= about + span; i++) {
      let v = 0;
      for (let k = -span; k <= span; k += 3) v += x[i + k] * x[was + k];
      if (v > best) (best = v), (mark = i);
    }
    return (this.mark = mark + from);
  }
  room(to) {
    const need = to - this.done + 2;
    if (need <= this.out.length) return;
    for (const k of ['out', 'sum']) { const a = new Float32Array(need * 2); a.set(this[k]); this[k] = a; }
  }
  take(to) {
    const n = to - this.done;
    if (n <= 0) return new Float32Array();
    this.room(to);
    const got = new Float32Array(n);
    for (let i = 0; i < n; i++) got[i] = this.out[i] / Math.max(0.5, this.sum[i]);
    for (const k of ['out', 'sum']) this[k].copyWithin(0, n), this[k].fill(0, this[k].length - n);
    this.done = to;
    return got;
  }
}
const join = (a, b) => { const all = new Float32Array(a.length + b.length); all.set(a), all.set(b, a.length); return all; };
