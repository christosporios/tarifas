// The small animals that passengers hold (lap.js): yaps, meows and purring, recorded (README.md), one after the other in a file that tools/dog-sound.py cuts.
import { Hound } from './dog.js';

/** What that script prints, as in dog.js. */
export const PIECES = {
  yap: [[0.25, 0.24], [0.74, 0.24], [1.23, 0.26], [1.74, 0.24]],
  yaps: [[2.23, 0.77], [3.25, 0.9]],
  meow: [[4.4, 0.78]],
  wail: [[5.43, 1.08], [6.76, 1.05]],
  hiss: [[8.06, 0.76]],
  purr: [[9.07, 6.38]],
};
export const SECOND = 0.6; // seconds from the first to the second of two yaps, about
export const MORE = 0.15; // MORE of that script: so much of the purring is there twice, at each end
const SWELLS = 1.2; // seconds until it purrs as loud as it will

export class Purrs extends Hound {
  constructor(sound) {
    super(sound, new URL('./lap.mp3', import.meta.url), PIECES);
  }
  /** It purrs, or stops. Asked in every picture, so that it also begins when the file comes late. */
  purr(on) {
    if (!on === !this.runs) return;
    const { ctx: A, out } = this.sound, t = A.currentTime;
    if (!on) {
      const { s, g } = this.runs;
      g.gain.cancelScheduledValues(t), g.gain.setTargetAtTime(0, t, 0.08), s.stop(t + 0.5);
      return void (this.runs = null);
    }
    if (!this.tape) return this.fetch();
    const [[from, long]] = PIECES.purr, s = A.createBufferSource(), g = A.createGain();
    s.buffer = this.tape;
    s.loop = true, s.loopStart = from + MORE, s.loopEnd = from + long - MORE;
    g.gain.setValueAtTime(0, t), g.gain.linearRampToValueAtTime(1, t + SWELLS);
    s.connect(g).connect(out), s.start(0, from + MORE);
    this.runs = { s, g };
  }
}
