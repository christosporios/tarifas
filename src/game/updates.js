// What is new in the game (lib/updates.ts), said once to whoever is in the city, in one line and at once, whatever they are doing: it may be that we close in five minutes.
// The city server tells every page the moment it goes out, and again whoever comes in later (licence.js). In the queue it stands on the black screen (ui/door.js).
export const SHOWN = 20; // seconds that it stays over the street
const STORE = 'tarifas-updates', KEPT = 20;

export class Updates {
  /** show(what): the line over the street, or null. known: they have driven before. age(): for how many milliseconds the page has been open. */
  constructor(record, show, known, age = () => Date.now() - performance.timeOrigin) {
    Object.assign(this, { record, show, age, list: [], on: null, left: 0 });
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
    if (this.on && !list.some((u) => u.id === this.on.id)) this.hide(); // it was taken back
  }
  /** What they have not been told yet: of several the last one is named, and the page about them has the others. */
  get next() {
    return this.list.find((u) => !this.seen.includes(u.id));
  }
  /** Every frame in which the street is there to be seen. A newer one takes the place of the one before. */
  update(dt, { hud, map }) {
    if (hud.helps || map.open) return; // they lie over it
    const { next } = this;
    if (!next) return void (this.on && (this.left -= dt) <= 0 && this.hide());
    this.on = { ...next, late: this.list.some((u) => u.late) };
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
