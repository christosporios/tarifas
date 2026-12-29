// The cabin of the car they are in (boards.js, loaded by whoever does not drive the first one). better.js knows which car that is, and changes it only when the cab stands and nobody sits in the back.
import { garage } from '../game/garage.js';

const AGAIN = 20e3; // milliseconds until it asks once more for what did not arrive

export class Inside {
  constructor(game, view, better, load = () => import('./boards.js')) {
    Object.assign(this, { g: game, view, better, load, boards: null, on: 'octavia2', busy: false, later: 0 });
  }
  /** Before the first picture: whoever comes back to their Prius does not see an Octavia first. */
  first() {
    return this.turn(this.better.id ?? garage.now(this.better.due));
  }
  update() {
    const { shows, id } = this.better, want = shows ?? id; // shows: with the page of the pass open one looks at the car that comes with it
    if (want && want !== this.on && !this.busy && performance.now() > this.later) void this.turn(want);
    this.boards?.update(this.g.car);
  }
  async turn(id) {
    if (id === this.on) return;
    this.busy = true;
    try {
      this.boards ??= new (await this.load()).Boards(this.g.cabin, this.view);
      await this.boards.turn(id);
      this.on = id;
    } catch (e) {
      console.warn('[cab]', e.message);
      this.later = performance.now() + AGAIN;
    }
    this.busy = false;
  }
}
