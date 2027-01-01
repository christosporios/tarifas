// Few drive on this server of the city and many on the other one: once they have had a ride and stand with an empty cab we ask whoever is here whether they want to go over (Christos, 1 Jan 2027: 12 drove alone in Thessaloniki, and 223 next door).
// Nobody new is sent to the quiet one (`resting` in lib/rooms.ts), but whoever was there when it emptied hears of it only here. The way over is the one of the menu (ui/other.js, `cross` in licence.js). Nobody is moved without a word: some are there for a friend.
import { twins } from '../cities/signs.js';

export const FEW = 20, TIMES = 3; // so many drive here at the most, and there so many times more, at least as many as would be a crowd
export const ROOM = 10; // free seats there: none is kept for them, and the last ones may go while the page loads
export const AGAIN = 6 * 3600e3, SOON = 300e3; // milliseconds: after an answer, whichever it was, and between two questions to the web
const STEP = 1000, CALM = 2, CROWD = 40, STORE = 'tarifas-livelier'; // CALM: so many steps in a row

/** Where to go: { id, n, free }, or null. free: app/live/free. here: the server they drive on. */
export function livelier(free, here) {
  const mine = free?.driving?.[here];
  if (!(mine <= FEW)) return null; // nor if we do not know
  const [id] = twins(here).filter((o) => o !== here && free[o] >= ROOM && !free.queue?.[o] && free.driving[o] >= Math.max(CROWD, TIMES * mine)).sort((a, b) => free.driving[b] - free.driving[a]);
  return id ? { id, n: free.driving[id], free: free[id] } : null;
}

export class Livelier {
  /** where(): as for the newer version (newer.js). here(): the server they drive on, or null while they do not. show(what): the card, or null. go(id): over there. note(what): for the counts. */
  constructor({ where, here, show, go, note, ask = () => fetch('/live/free').then((r) => (r.ok ? r.json() : null)), now = Date.now }) {
    Object.assign(this, { where, here, show, go, note, ask, now, on: null, first: null, calm: 0, asked: -Infinity });
  }
  start() {
    setInterval(() => void this.step(), STEP);
  }
  get due() {
    let last = 0;
    try {
      last = +localStorage.getItem(STORE) || 0;
    } catch {}
    const ago = this.now() - last;
    return ago < 0 || ago >= AGAIN; // below 0: somebody has put their clock right
  }
  /** They have brought somebody since the page was opened, stand with an empty cab, also at a red light, and nothing else wants them. */
  fits() {
    const is = this.where();
    if (is?.at !== 'street') return false;
    this.first ??= is.done;
    return is.done > this.first && is.still && is.calm && is.quiet && is.free;
  }
  async step() {
    const here = this.here(), fits = this.fits() && !this.on && !!here && twins(here).length > 1;
    this.calm = fits ? this.calm + 1 : 0;
    if (this.calm < CALM || this.now() - this.asked < SOON || !this.due) return;
    this.asked = this.now();
    const to = livelier(await Promise.resolve().then(this.ask).catch(() => null), here);
    if (!to || this.on || this.here() !== here || !this.fits()) return; // they have driven off meanwhile
    this.on = to;
    this.note({ to: to.id, n: to.n });
    this.show(to);
  }
  yes() {
    const to = this.on;
    if (!to) return;
    this.hide();
    this.go(to.id);
  }
  no() {
    if (!this.on) return;
    this.note({ to: this.on.id, stays: true });
    this.hide();
  }
  hide() {
    try {
      localStorage.setItem(STORE, this.now());
    } catch {}
    this.on = null;
    this.show(null);
  }
}
