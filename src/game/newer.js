// A newer version of our own app. A page on the web is always the last one, an app stays as it was downloaded until somebody downloads it again: so it asks the server (app/app/newest), and says so where it disturbs nobody, on the first page and after a ride.
// Below the lowest version that an admin has set nobody plays any more: that is for the day on which the server no longer understands an old app. Without an answer, or with one that makes no sense, one plays on.
// What an app has to give for it: docs/apps.md.
import { NEWS, older, secure } from '../apps.js';

export const EVERY = 3600e3, DAY = 86400e3; // milliseconds: between two questions, and in which it is said once at most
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
  /** where(): { at: 'menu' } if the first page has nothing else open, { at: 'street', still, calm, quiet, done } during a shift (calm: lull() in follow.js, done: rides so far), or null. show(what): the notice, or null. */
  constructor({ record, where, show, shell = globalThis.shell, ask = () => fetch('/app/newest').then((r) => (r.ok ? r.json() : null)), now = Date.now }) {
    Object.assign(this, { record, where, show, shell, ask, now, what: null, on: null, done: null, ended: false, calm: 0 });
  }
  start() {
    if (!this.shell) return;
    void this.look();
    setInterval(() => void this.look(), EVERY);
    setInterval(() => this.step(), STEP);
  }
  async look() {
    const all = await Promise.resolve().then(this.ask).catch(() => null);
    if (!all || typeof all !== 'object') return;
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
    const { what } = this, fits = !this.on && what && is && (is.at === 'menu' || (is.still && is.calm && (what.must || (this.ended && is.quiet)))) && (what.must || this.due);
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
