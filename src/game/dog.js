// The barking, panting and whining of a passenger's dog (brought.js): recordings (README.md), one after the other in a file that tools/dog-sound.py cuts.
import { whole } from '../files.js';

const FILE = new URL('./dog.mp3', import.meta.url);
/** What that script prints: where each begins in the file and how long it is, in seconds. */
export const PIECES = {
  bark: [[0.25, 0.52], [1.02, 0.53]],
  barks: [[1.8, 1.04], [3.09, 1.05]],
  pants: [[4.39, 3.94], [8.58, 3.6]],
  whine: [[12.43, 0.69], [13.37, 0.48]],
  shake: [[14.1, 1.1]],
};
export const SECOND = 0.54; // seconds from the first to the second of two barks
const SLACK = 0.04; // some browsers begin an mp3 a few hundredths late. Round each piece the file is silent
const AGAIN = 20e3; // milliseconds until we ask again for a file that did not come

/** How loud it is, and up to which frequency it is heard. far: metres away, or null for in the cab. */
export const heard = (far) => (far === null ? { vol: 1, high: 16000 } : { vol: 0.75 / (1 + far / 5), high: 900 + 3600 / (1 + far / 6) });

export class Hound {
  last = {}; // which one of each kind it was
  /** file, pieces: of other animals (purrs.js). */
  constructor(sound, file = FILE, pieces = PIECES) {
    Object.assign(this, { sound, url: file, pieces });
  }
  /** Fetched when the first one stands at a kerb: most shifts have none. */
  fetch() {
    const { ctx } = this.sound;
    this.file ??= whole(this.url).then((b) => b.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((b) => (this.tape = b)).catch(() => void setTimeout(() => (this.file = null), AGAIN));
  }
  /** kind: of PIECES. far: as above. side: -1 to 1, where it is from the driver. */
  play(kind, far = null, side = 0) {
    if (!this.tape) return this.fetch();
    const { ctx: A, out, exterior } = this.sound, all = this.pieces[kind], n = (this.last[kind] = ((this.last[kind] ?? Math.floor(Math.random() * all.length)) + 1) % all.length), [from, long] = all[n];
    const s = A.createBufferSource(), air = A.createBiquadFilter(), g = A.createGain(), pan = A.createStereoPanner?.(), { vol, high } = heard(far);
    s.buffer = this.tape;
    s.playbackRate.value = 0.98 + Math.random() * 0.04;
    air.type = 'lowpass', air.frequency.value = high, g.gain.value = vol;
    s.connect(air).connect(g);
    if (pan) (pan.pan.value = side), g.connect(pan);
    (pan ?? g).connect(far === null ? out : (exterior ?? out));
    s.start(0, from - SLACK, long + 2 * SLACK);
  }
}
