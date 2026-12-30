// A newer version of our own app. A page on the web is always the last one, an app stays as it was downloaded until somebody downloads it again: so it asks the server (app/app/newest), and says so where it disturbs nobody, on the first page and after a ride.
// Below the lowest version that an admin has set nobody plays any more: that is for the day on which the server no longer understands an old app. Without an answer, or with one that makes no sense, one plays on.
// What an app has to give for it: docs/apps.md.
import { NEWS, older, secure } from '../apps.js';

export const EVERY = 3600e3, SOON = 60e3, DAY = 86400e3; // milliseconds: between two questions, the least of it when somebody comes back to the app, and in which it is said once at most
export const AGAIN = [30e3, 60e3, 120e3, 300e3]; // after a question without an answer, as while the server starts anew. Then the hour is soon enough
const PATIENCE = 10e3; // milliseconds for an answer: a question that hangs would never be asked again
const STEP = 1000, CALM = 2, STORE = 'tarifas-newer'; // CALM: so many steps in a row

/** What the server's answer means for this app, or null: nothing to say. */
export function heard(all, { app, version } = {}) {
  const its = all && Object.hasOwn(all, app) ? all[app] : null;
  if (!its || !older(version, its.version) || !secure(its.url)) return null;
  return { to: its.version, own: version, url: its.url, news: typeof its.news === 'string' ? its.news.slice(0, NEWS) : '', must: older(version, its.lowest) };
}

/** Whether nobody waves at the cab and the dispatcher has not just sent it somewhere: then the next fare comes first. */
export const quiet = ({ fares, street }) => !fares.sees && fares.empty >= 0 && !street?.piatsa?.mine;

export class Newer {
  /** where(): { at: 'menu' } if the first page has nothing else open, { at: 'street', still, calm, quiet, free, done } from there on (calm: lull() in follow.js, free: nobody is in the cab or getting in and nothing covers the street, done: rides so far), or null. show(what): the notice, or null. */
  constructor({ record, where, show, shell = globalThis.shell, ask = () => fetch('/app/newest', { signal: globalThis.AbortSignal?.timeout?.(PATIENCE) }).then((r) => (r.ok ? r.json() : null)), now = Date.now, chance = Math.random }) {
    Object.assign(this, { record, where, show, shell, ask, now, chance, failed: 0, what: null, on: null, done: null, ended: false, calm: 0, asked: -Infinity });
  }
  start() {
    if (!this.shell) return;
    void this.look();
    setInterval(() => void this.look(), EVERY);
    document.addEventListener('visibilitychange', () => document.hidden || this.back()); // a phone runs no clocks while the app is away, and that can be for days
    setInterval(() => this.step(), STEP);
  }
  back() {
    if (this.now() - this.asked >= SOON) void this.look();
  }
  /** Nobody gets in any more: a ride under way is driven to its end and paid, and then the page comes. */
  get last() {
    return !!this.what?.must;
  }
  async look() {
    this.asked = this.now();
    clearTimeout(this.again);
    const all = await Promise.resolve().then(this.ask).catch(() => null);
    clearTimeout(this.again); // of another question that went out meanwhile
    if (!all || typeof all !== 'object') {
      const wait = AGAIN[this.failed++];
      if (wait) this.again = setTimeout(() => void this.look(), wait * (1 + this.chance() / 2)); // all apps lose the server at the same moment, and should not come back to it at the same one
      return;
    }
    this.failed = 0;
    this.what = heard(all, this.shell);
    if (this.on?.must && !this.what?.must) this.hide(); // an admin has taken it back
  }
  get due() {
    let last = 0;
    try {
      last = +localStorage.getItem(STORE) || 0;
    } catch {}
    const ago = this.now() - last;
    return ago < 0 || ago >= DAY; // below 0: somebody has put their clock right
  }
  step() {
    const is = this.where();
    if (is?.at === 'street') {
      if (this.done !== null && is.done > this.done) this.ended = true;
      if (!is.still) this.ended = false; // they are on their way again
      this.done = is.done;
    }
    const { what } = this, fits = !this.on && what && is && (is.at === 'menu' || (what.must ? is.free : is.still && is.calm && this.ended && is.quiet)) && (what.must || this.due);
    this.calm = fits ? this.calm + 1 : 0;
    if (this.calm < CALM) return;
    this.calm = 0;
    this.ended = false;
    this.on = { ...what, at: is.at };
    try {
      localStorage.setItem(STORE, this.now());
    } catch {}
    this.note();
    this.show(this.on);
  }
  /** They have pressed the button. Who may not play on without the new one keeps the page in front of them. */
  open() {
    if (!this.on) return;
    this.note({ opened: true });
    if (!this.on.must) this.hide();
  }
  later() {
    if (this.on && !this.on.must) this.hide();
  }
  hide() {
    this.on = null;
    this.show(null);
  }
  note(more) {
    const { to, at, must } = this.on;
    this.record.note('newer', { to, at, ...(must && { must }), ...more });
  }
}
