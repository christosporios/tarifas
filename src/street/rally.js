// What a march sounds like: one man with a loudhailer, the many who repeat it after him without much hope, a drum, whistles, and under it all the noise of a crowd.
// All of it is recorded, one tape for each cause (`tapes` in src/cities/<id>/march.js; without one there are only the drum, the whistles and the crowd). On the left of a tape is the loudhailer and on the right the crowd, so that each is heard from where it walks.
// A tape is whole takes of people shouting, placed one after the other: nothing in it is tuned, stretched or pressed flat, so it is quieter than it sounds, and LOUD makes up for that.
// Where a tape is follows from the city's clock: all drivers hear the same, and the fists of march.js go up in time.
import { load } from '../files.js';
import { chance, MARCH } from './paper.js';

const RATE = 24000; // enough behind the glass of a cab, and half the memory
export const LONG = 28; // seconds, every tape, and when the crowd answers on it
export const ANSWERS = [[4.2, 7.5], [12.6, 16.3], [18.7, 19.9], [21.8, 23.4]]; // the first two begin at the same moment on every tape. The two short ones come as the takes of each tape allow, up to a second apart: nothing may follow them
const LOOP = 0.2; // seconds that a loop goes on for at both ends: an mp3 begins and ends with a bit of nothing
const LOUD = { horn: 1.3, near: 2, wide: 1.3, rear: 0.7, bed: 0.15, drum: 0.3 }, REACH = { horn: 55, near: 36, wide: 36, rear: 42, bed: 26, drum: 45 };
const REAR = 7.4; // seconds that those at the back are behind

/** Whatever plays here must not take a phone more memory than it needs. Not every browser unpacks to another rate. */
export function unpack(A, b, sides = 2) {
  let to = A;
  try { to = new OfflineAudioContext(sides, 1, RATE); } catch { /* then as it is */ }
  return to.decodeAudioData(b);
}
/** Is the crowd answering at this moment of the city's clock? How far into it, 0 to 1, or -1. n: only the first so many answers. */
export function answers(ms, n = ANSWERS.length) {
  const t = (ms / 1000) % LONG, a = ANSWERS.slice(0, n).find(([from, to]) => t > from && t < to);
  return a ? (t - a[0]) / (a[1] - a[0]) : -1;
}

export class Rally {
  constructor(sounds) {
    Object.assign(this, { s: sounds, want: null, cause: -1, idle: 0 });
  }
  /** Asked for in every picture in which there is a march nearby. horn, near, rear: where they are, { x, z }. loud: 0 to 1. Of two marches the louder one is heard. */
  hear(w) {
    const { car } = this.s;
    if (!car) return;
    w.heard = w.loud / (1 + Math.hypot(w.near.x - car.x, w.near.z - car.z) / REACH.near);
    if (!(this.want?.heard > w.heard)) this.want = w;
  }
  /** Some times a second. */
  update(A) {
    const w = this.want;
    this.want = null;
    if (!w) {
      if (this.cause < 0) return;
      for (const k in this.g) this.g[k].gain.setTargetAtTime(0, A.currentTime, 0.4);
      if (++this.idle > 20) this.stop();
      return;
    }
    this.idle = 0;
    if (w.cause !== this.cause) this.stop(), this.fetch(A, w.cause);
    if (!this.tapes) return;
    const at = (w.ms / 1000) % LONG, off = this.g ? Math.abs(((A.currentTime - this.from - at + LONG * 1.5) % LONG) - LONG / 2) : 9;
    if (off > 0.5) this.start(A, at); // it begins, or the page has been asleep
    const { car } = this.s, set = (p, v) => p.setTargetAtTime(v, A.currentTime, 0.2), under = this.s.s.speaking ? 0.6 : 1; // the passenger comes first
    for (const [k, { x, z }, side] of [['horn', w.horn, 0], ['near', w.near, -0.25], ['wide', w.near, 0.7], ['rear', w.rear, 0], ['bed', w.near, 0.2], ['drum', w.horn, 0.1]]) {
      const d = Math.hypot(x - car.x, z - car.z), [v, pan] = this.s.where(x, z, LOUD[k] * w.loud * under, REACH[k]);
      set(this.g[k].gain, v), set(this.p[k].pan, Math.max(-0.95, Math.min(0.95, pan * 0.8 + side)));
      set(this.f[k].frequency, 7000 / (1 + d / 40)); // houses and air take the high notes first
    }
    // now and then a whistle, out of the middle of them
    const n = Math.floor(w.ms / 1700);
    if (n !== this.blew && (this.blew = n) && chance(n, w.cause) < 0.24 * w.loud) this.s.once(w.near.x, w.near.z, 0.16, (A, t, out) => {
      const s = A.createBufferSource();
      s.buffer = this.tapes[3], s.connect(out), s.start(t, Math.floor(chance(n, 7) * 3) * 1.2, 1.15);
    }, 26);
  }
  fetch(A, cause) {
    this.cause = cause;
    Promise.all([MARCH.tapes[cause], 'march-bed', 'march-drum', 'march-whistle'].map((n) => n && load(`voices/street/${n}.mp3`, 'arrayBuffer', (b) => unpack(A, b))))
      .then((all) => this.cause === cause && (this.tapes = all))
      .catch(() => setTimeout(() => this.cause === cause && !this.tapes && (this.cause = -1), 2e4));
  }
  start(A, at) {
    this.end();
    const [tape, bed, drum] = this.tapes, t = A.currentTime + 0.05;
    Object.assign(this, { from: t - at, g: {}, p: {}, f: {}, on: [] });
    const play = (buffer, from, edge = 0) => {
      const s = A.createBufferSource(), long = edge ? buffer.duration - 2 * edge : LONG;
      Object.assign(s, { buffer, loop: true, loopStart: edge, loopEnd: edge + long });
      s.start(t, edge + (from % long)), this.on.push(s);
      return s;
    };
    const out = (k, node, side) => {
      const g = (this.g[k] = A.createGain()), f = (this.f[k] = A.createBiquadFilter()), p = (this.p[k] = A.createStereoPanner());
      g.gain.value = 0, f.type = 'lowpass';
      node.connect(f, side ?? 0), f.connect(g).connect(p).connect(this.s.bus);
    };
    const front = A.createChannelSplitter(2), back = A.createChannelSplitter(2), later = A.createDelay(0.1);
    if (tape) play(tape, at).connect(front), play(tape, at + LONG - REAR).connect(back);
    later.delayTime.value = 0.031; // the same people once more a little later and from the other side: they stand all over the street
    front.connect(later, 1);
    out('horn', front, 0), out('near', front, 1), out('wide', later), out('rear', back, 1);
    out('bed', play(bed, at, LOOP)), out('drum', play(drum, at, LOOP));
  }
  end() {
    for (const s of this.on ?? []) s.stop();
    for (const k in this.p) this.p[k].disconnect();
    this.g = this.p = this.on = null;
  }
  stop() {
    this.end();
    (this.tapes = null), (this.cause = -1), (this.idle = 0);
  }
}
