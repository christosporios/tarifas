// What plays in the garage: «Funked Up» by Joth, https://opengameart.org/content/funked-up. It has no beginning and no end, so it may simply go round.
// It goes past everything else in audio.js, which is silent as long as the garage is open, and through the game's own sound all the same: an iPhone does not let a page turn an <audio> down.
// The page plays it as it comes. Unpacked it would take 23 MB, on phones that have none to spare.
const FILE = new URL('./tune.mp3', import.meta.url);
const LOUD = 0.32, IN = 0.8, OUT = 0.35; // and seconds
const KEPT = 'tarifas-tune';

/** Whether they want to hear it. It stays that way for the next time. */
export const wanted = {
  get on() {
    try {
      return localStorage.getItem(KEPT) !== 'off';
    } catch {
      return true;
    }
  },
  set on(is) {
    try {
      localStorage.setItem(KEPT, is ? 'on' : 'off');
    } catch {} // no storage: until the page is closed
  },
};

export class Tune {
  /** ctx: the sound of the game. */
  constructor(ctx) {
    this.ctx = ctx;
    this.file = Object.assign(new Audio(FILE.href), { loop: true });
    this.out = new GainNode(ctx, { gain: 0 });
    ctx.createMediaElementSource(this.file).connect(this.out).connect(ctx.destination);
    this.seen = () => (document.hidden ? this.file.pause() : this.play()); // nobody wants it from a page in the background
  }
  play() {
    this.file.play().catch((e) => e.name !== 'AbortError' && console.warn('[tune]', e.message)); // it is quiet then, and the garage is open all the same
  }
  start() {
    this.play();
    this.out.gain.setTargetAtTime(LOUD, this.ctx.currentTime, IN / 3);
    document.addEventListener('visibilitychange', this.seen);
  }
  /** It fades, and is let go of. */
  stop() {
    document.removeEventListener('visibilitychange', this.seen);
    this.out.gain.cancelScheduledValues(this.ctx.currentTime), this.out.gain.setTargetAtTime(0, this.ctx.currentTime, OUT / 3);
    setTimeout(() => {
      this.file.pause(), this.file.removeAttribute('src'), this.file.load(); // or the browser goes on fetching it
      this.out.disconnect();
    }, OUT * 2000);
  }
}
