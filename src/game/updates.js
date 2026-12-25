// What is new in the game (lib/updates.ts), said once to whoever is driving, in one line: while the cab is empty, and to nobody before their first passenger has paid.
// The server's answer to every report of the shift brings the last ones (record.js), so it is here half a minute after it went out.
import { lull } from './follow.js';

export const CALM = 5, SHOWN = 20; // seconds: with nothing else going on, and how long it stays
const STORE = 'tarifas-updates', KEPT = 20;

export class Updates {
  /** show(what): the line over the street, or null. known: they have driven before. age(): for how many milliseconds the page has been open. */
  constructor(record, show, known, age = () => Date.now() - performance.timeOrigin) {
    Object.assign(this, { record, show, age, list: [], on: null, calm: 0, left: 0 });
    try {
      this.seen = JSON.parse(localStorage.getItem(STORE)).map(String);
    } catch {
      this.seen = known ? [] : null; // to somebody new nothing is new
    }
  }
  /** list: the last one first. ago: milliseconds since it went out. reload: a page that was open before that does not have it yet, which is `late`. */
  hear(list) {
    const age = this.age();
    this.list = list.map((u) => ({ ...u, late: u.reload && u.ago < age }));
    if (!this.seen) this.keep(this.list.filter((u) => u.ago > age));
  }
  /** Every frame of a shift. taken: the line about our Instagram stands in its place. */
  update(dt, game, taken) {
    if (this.on) return void (((this.left -= dt) <= 0 || game.onair.soon) && this.hide());
    const next = this.list.find((u) => !this.seen.includes(u.id));
    this.calm = next && lull(game) && !taken ? this.calm + dt : 0;
    if (this.calm < CALM) return;
    this.on = { ...next, late: this.list.some((u) => u.late) }; // of several the last one is named, and the page about them has the others
    this.keep(this.list);
    this.left = SHOWN;
    this.show(this.on);
    this.record.note('update', { id: next.id, ...(this.on.late && { late: true }) });
  }
  /** They have pressed it. */
  open() {
    if (!this.on) return;
    this.record.note('update', { id: this.on.id, ...(this.on.late && { late: true }), opened: true });
    this.hide();
  }
  hide() {
    this.on = null;
    this.calm = 0;
    this.show(null);
  }
  /** Nobody hears of these again. */
  keep(list) {
    this.seen = [...new Set([...list.map((u) => u.id), ...(this.seen || [])])].slice(0, KEPT);
    try {
      localStorage.setItem(STORE, JSON.stringify(this.seen));
    } catch {}
  }
}
