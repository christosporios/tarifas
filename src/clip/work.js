// The film of one ride, for as long as its receipt is there. Its page may close and open again: what is drawn stays, and the rest goes on from there. The first phone that came to it opened it three times in
// twenty seconds, began from nothing each time and left without a film (25 Dec 2026).
import { plan } from './plan.js';

const nap = (ms) => new Promise((ok) => setTimeout(ok, ms));
let last = null; // the film of the receipt that is there

/** set: the game's (main.js). clip: see arrive in fares.js. note(what, more) writes it down. make: what draws the pictures (shoot in film.js). */
export const workOn = (set, clip, note, make) => (last?.clip === clip && !last.off.signal.aborted && !last.failed ? last : (last = new Work(set, clip, note, make)));

class Work {
  made = null; // the pictures, once there are all of them
  file = null; // and with their sound. mine: whether their own voice is in it (page.js)
  mine = false;
  link = null; // where it can be seen, if they have asked for that (link.js)
  rests = 0;
  rest = { on: false, over: () => this.over() };
  off = new AbortController();
  constructor(set, clip, note, make) {
    Object.assign(this, { set, clip, note, make, film: plan(clip), before: last?.busy, share: 0, from: performance.now(), first: null, seen: 0 });
    const watch = setInterval(() => {
      if (this.see || set.fares.slip?.clip === clip) return;
      clearInterval(watch); // the receipt has gone: nobody comes back to its film
      this.off.abort();
      if (last === this) last = null;
    }, 500);
  }
  /** Its page is there, and the game holds its breath. see: { show(canvas), done(share) }. Gives the pictures, once there are all of them. */
  open(see) {
    this.see = see;
    this.since = performance.now();
    this.rest.on = false;
    this.set.hold(true);
    if (this.canvas) see.show(this.canvas), see.done(this.share);
    return this.made || (this.busy ??= this.shoot());
  }
  /** The page has gone. Before the first picture there is nothing to keep. by: what closed it. */
  close(by) {
    this.see = null;
    this.by = by;
    this.seen += performance.now() - this.since;
    if (this.canvas) this.rest.on = true;
    else this.off.abort();
    if (!this.busy || this.resting) this.set.hold(false); // or as soon as the picture is ready that is being drawn
  }
  async shoot() {
    const { set, off: { signal } } = this;
    try {
      await this.before?.catch(() => {}); // the one before still puts everything back
      signal.throwIfAborted();
      set.hold(true);
      return (this.made = await this.make(set, this.film, this.clip, {
        sizes: set.sizes, signal, rest: this.rest,
        show: (canvas) => ((this.first ??= Math.round(performance.now() - this.from)), this.see?.show((this.canvas = canvas))),
        done: (share) => ((this.share = share), this.see?.done(share)),
      }));
    } catch (e) {
      this.failed = true;
      if (signal.aborted) this.note('clip', { left: Math.round(this.share * 100), of: this.clip.lines ? 'talk' : 'ride', by: this.by, seen: Math.round(this.seen), first: this.first, rests: this.rests, ms: Math.round(performance.now() - this.from) });
      throw e;
    } finally {
      this.busy = null;
      if (!this.see && !this.resting) set.hold(false);
    }
  }
  /** The game goes on meanwhile. */
  async over() {
    this.rests++;
    this.resting = true;
    this.set.hold(false);
    while (this.rest.on && !this.off.signal.aborted) await nap(50);
    this.resting = this.off.signal.aborted;
  }
}
