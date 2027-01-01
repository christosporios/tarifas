// What a driver has goes to our server, which has the copy that counts (lib/saves.ts). What the browser keeps is a copy to play with: every part of the game reads and writes it as ever, and this looks what is new there and brings it.
// The game never waits for it. If nobody answers one drives all the same, and it goes there later.
import { uuid } from '../uuid.js';
import { ITEMS, LAST, STREETS, worth } from './saved.js';

const MARK = 'tarifas-save'; // { v: the pages that have written, as far as this browser knows, sent: a sum of each text as we have it, n: how many ITEMS the page knew that wrote this, life: another one whenever something else has come over what was here }
const BEFORE = 'tarifas-before', KEEP = 14 * 86400e3; // what was here before ours came over it, and for how long: if something goes wrong nobody has lost anything
const EVERY = 15e3, SELDOM = 180e3, STILL = 90e3; // milliseconds: between two looks at what is new, the same for the streets, and after which we ask whether it is still ours
const LIGHT = 50e3; // letters that a page can still send while it goes away
const PAGES = 10;
const KNEW = ITEMS.indexOf('tarifas-car'); // of ITEMS, by a page from before it wrote that down

const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const parse = (text) => {
  try {
    return JSON.parse(text) || {};
  } catch {
    return {};
  }
};
/** Two texts with the same are the same. */
export const sum = (text) => {
  if (text === null) return undefined;
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
};
const send = async (data, keepalive) => {
  const r = await fetch('play/save', { method: 'POST', keepalive, headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
  if (!r.ok) throw new Error('save ' + r.status);
  return r.json();
};

export class Save {
  /** still(): whether the page may still start over, because nobody drives yet. onTake(why): something else is in the browser now than the page has read: 'save' because it was old, 'moved' because it has gone to another device, 'came' because it has come from one. onMoved(): what they had has just gone to another device. onGive(ids): these things for the cab are from us. */
  constructor({ still, onTake, onMoved, onGive = (_ids) => {} }, post = send) {
    Object.assign(this, { still, onTake, onMoved, onGive, post, me: uuid(), off: false, asked: false, busy: null, streetsAt: 0, at: 0, life: parse(read(MARK)).life });
  }
  /** Asks for it, once as soon as the page is there, and from then on brings what is new. */
  begin() {
    if (Date.now() - parse(read(BEFORE)).at > KEEP) localStorage.removeItem(BEFORE);
    setInterval(() => document.hidden || void this.bring(), EVERY);
    const leaves = () => void this.bring({ leaves: true });
    addEventListener('pagehide', leaves);
    addEventListener('storage', ({ key, newValue }) => key === MARK && !this.off && parse(newValue).life !== this.life && this.stale());
    document.addEventListener('visibilitychange', () => document.hidden && leaves());
    return this.bring();
  }
  mark(v, sent) {
    const text = JSON.stringify({ v: [...new Set(v)].slice(-PAGES), sent, n: ITEMS.length, life: this.life });
    try {
      localStorage.setItem(MARK, text);
    } catch {}
    return read(MARK) === text; // a browser that keeps nothing has nothing to bring
  }
  /** Another page of this browser has got something else than this one has read, and whatever this one writes is from before. */
  stale() {
    this.off = true;
    this.onTake('save');
  }
  /** Whether there is nothing in this browser that somebody would miss. */
  empty() {
    return !worth(Object.fromEntries([...ITEMS, ...STREETS].map((k) => [k, read(k)])));
  }
  /** What is new since we have heard of it. */
  fresh(names, sent) {
    return Object.fromEntries(names.flatMap((k) => { const is = read(k); return sum(is) === sent[k] ? [] : [[k, is]]; }));
  }
  /** One after the other, but a page that goes away does not wait. now: also the streets, however lately they went. ask: also if there is nothing new. */
  async bring({ leaves = false, now = false, ask = false } = {}) {
    if (this.off || (this.busy && !leaves)) return this.busy;
    const is = this.go({ leaves, now, ask }).then(() => true, (e) => void console.warn('[save]', e.message)); // the next time, then
    if (leaves) return is;
    this.busy = is;
    this.well = await is;
    this.busy = null;
  }
  /** Brings all that there is, and says whether it has got there. */
  async safe() {
    await this.busy;
    await this.bring({ now: true, ask: true });
    return !!this.well && !this.off;
  }
  async go({ leaves, now, ask }, all = false) {
    let { v = [], sent = {}, n = KNEW, life } = parse(read(MARK));
    if (life !== this.life) return (this.life = life), this.mark([], {}), this.stale(); // it may have written already: ours counts
    const open = !this.asked, whole = all || !Object.keys(sent).length, at = Date.now();
    if (open && leaves) return; // it was only looked at
    const lost = open && ITEMS.slice(n).some((k) => sent[k] !== undefined && read(k) === null);
    if (lost) v = []; // an older page has got this from us and did not know what to do with it. It is not gone, as it looks from here: we take ours once more
    const items = this.fresh(ITEMS, whole ? {} : sent);
    const long = open || whole || now || leaves || at - this.streetsAt > SELDOM;
    let streets = long ? this.fresh(STREETS, whole ? {} : sent) : {};
    if (long && !leaves) this.streetsAt = at;
    if (leaves && JSON.stringify(streets).length > LIGHT) streets = {};
    const news = Object.keys({ ...items, ...streets });
    if (whole && !worth({ ...items, ...streets }) && !open) return;
    if (!open && !news.length && (leaves || (!ask && at - this.at < STILL))) return;
    const pages = news.length && !v.includes(this.me) ? [...v, this.me] : v;
    if (pages !== v && !lost && !this.mark(pages, sent)) return void (this.off = true); // written down first: whoever closes the page now never hears the answer
    this.at = at;
    const is = await this.post({ me: this.me, v: pages, ...(open && { open }), ...(whole && { all: true }), items, streets }, leaves);
    if (is.off) return void (this.off = true);
    if (is.old) return (this.off = true), is.moved && this.onMoved?.();
    this.asked = true;
    if (is.all) return all ? undefined : this.go({ leaves, now, ask }, true);
    if (is.take) return this.take(is);
    if (!is.v) return;
    this.mark([is.v], { ...(whole ? {} : sent), ...Object.fromEntries(Object.entries({ ...items, ...streets }).map(([k, t]) => [k, sum(t)])) });
    if (is.give && !leaves) this.onGive(is.give); // it is new here now, and goes back with the rest
  }
  /** Ours is newer. The page has read what is here already, so it starts over. In the middle of a shift it does not, and the next page takes it. */
  take({ v, take, moved }) {
    if (!this.still()) return (this.off = true), moved && this.onMoved();
    if (this.put(v, take, moved)) this.onTake(moved ? 'moved' : 'save');
  }
  /** Something has come from another device, and the page starts over with it. If there is no room for it here, the next page asks for it again. */
  arrive({ v, take }) {
    this.put(v, take);
    this.off = true;
    this.onTake('came');
  }
  /** Ours goes over what is here. Says whether it was another one. */
  put(v, take, moved) {
    const names = [...ITEMS, ...STREETS], was = Object.fromEntries([...names, ...LAST].flatMap((k) => { const is = read(k); return is === null ? [] : [[k, is]]; }));
    const same = names.every((k) => (was[k] ?? null) === (take[k] ?? null));
    try {
      if (!same && worth(was)) localStorage.setItem(BEFORE, JSON.stringify({ at: Date.now(), ...(moved && { moved }), items: was }));
    } catch {}
    try {
      if (!same) for (const k of [...names, ...LAST]) take[k] === undefined ? localStorage.removeItem(k) : localStorage.setItem(k, take[k]);
    } catch {
      return void (this.off = true); // no room for it. The next page tries again
    }
    if (!same) this.life = uuid();
    return this.mark([v], Object.fromEntries(Object.entries(take).map(([k, t]) => [k, sum(t)]))) && !same;
  }
}
/** Everything about them is to go, on this device as well. */
export function wipe() {
  for (const k of [...ITEMS, ...STREETS, ...LAST, MARK, BEFORE]) localStorage.removeItem(k);
}
