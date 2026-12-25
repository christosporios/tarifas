// Which streets of the city a driver knows: all those they have driven on, on whatever day. There is no GPS, but one remembers.
// Kept in the browser, by where each stretch of street is: the numbers of the map change when it is made anew.
import { kept } from './kept.js';
import { square } from './pieces.js';

const STORE = kept('tarifas-streets');
const EVERY = 0.4, KEEP = 6; // seconds between two looks at the street, and between two times that it is written down
const NEAR = 9; // metres from the middle of a street
const MOVED = 4; // metres: a map made anew may have it this far from where it was
const HALF = 8192, SPAN = HALF * 2, SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', LONG = 5; // a place, to the metre, in five letters

/** The middle of a stretch as letters, and back. */
export const write = ([x, z]) => {
  // to the west and the south the map goes further than it once did: whatever lies there has a mark, and the rest is written as ever
  const u = Math.round(x) + HALF, v = Math.round(z) + HALF;
  let n = (((u + SPAN) % SPAN) + (u < 0 ? SPAN : 0) + (v >= SPAN ? SPAN * 2 : 0)) * SPAN + (v % SPAN), t = '';
  for (let k = 0; k < LONG; k++) (t += SIGNS[n % 64]), (n = Math.floor(n / 64));
  return t;
};
export const read = (t) => {
  let n = 0;
  for (let k = LONG - 1; k >= 0; k--) n = n * 64 + SIGNS.indexOf(t[k]);
  const u = Math.floor(n / SPAN), far = Math.floor(u / SPAN);
  return [(u % SPAN) - HALF - (far & 1 ? SPAN : 0), (n % SPAN) - HALF + (far & 2 ? SPAN : 0)];
};
const stored = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || {};
  } catch {
    return {};
  }
};

/** The corners of where it may be now: at the edge of a square the map made anew may have it in the next one. */
const around = ([x, z]) => [-MOVED, MOVED].flatMap((a) => [-MOVED, MOVED].map((b) => [x + a, z + b]));
const drives = (e) => e.main && e.cls < 6;
const counts = (e) => e.name > 0 && e.cls < 5;

export class Streets {
  constructor(game) {
    this.g = game;
    this.on = new Map(); // stretches driven on up to the last passenger who paid, by where they are, and null for those that `recall` has not found yet. The map shows no others: the end of the line would say where the cab is
    this.fresh = new Map(); // and since then
    this.names = new Set();
    this.wait = this.since = 0;
    const { nav } = game, { on = '' } = stored();
    this.of = nav.named ?? new Set(nav.edges.filter((e) => e.main && counts(e)).map((e) => e.name)).size;
    for (let k = 0; k + LONG <= on.length; k += LONG) this.on.set(on.slice(k, k + LONG), null);
    this.ready = !this.on.size; // whether `n` is right
  }
  /** Finds out which streets those of other days are. They may be all over town, so it looks into one piece of the map after the other, without any hurry. */
  async recall() {
    if (this.ready) return;
    const best = new Map(), none = new Set(), all = new Map([['first', []]]), see = (keys) => (e) => {
      if (!drives(e)) return;
      const [x, z] = this.g.nav.at(e, e.len / 2);
      for (const { key, at } of keys) { const d = Math.hypot(at[0] - x, at[1] - z); if (d < (best.get(key)?.d ?? MOVED)) best.set(key, { d, e }); }
    };
    for (const key of this.on.keys()) {
      const at = read(key);
      for (const k of new Set(['first', ...['wide', 'side'].flatMap((kind) => around(at).map((q) => `${kind}/${square(kind, ...q)}`))])) (all.get(k) ?? all.set(k, []).get(k)).push({ key, at });
    }
    for (const [k, keys] of all) await this.g.pieces.read(k, see(keys)).catch((e) => {
      if (e.status !== 404) throw e;
      for (const { key } of keys) none.add(key); // the map has changed since this page was opened: the next one will find them
    });
    for (const [key, e] of [...this.on]) if (!e && (best.has(key) || !none.has(key))) this.on.delete(key), best.has(key) && this.add(best.get(key).e); // or it is no longer there
    this.ready = true;
  }
  key(e) {
    return write(this.g.nav.at(e, e.len / 2));
  }
  /** How many streets the map shows. A street has many stretches. */
  get n() {
    return this.names.size;
  }
  add(e) {
    this.on.set(this.key(e), e);
    if (counts(e)) this.names.add(e.name);
  }
  update(dt) {
    this.since += dt;
    if ((this.wait -= dt) > 0) return;
    this.wait = EVERY;
    const { car, nav } = this.g, hit = Math.abs(car.v) > 1 && nav.under(car, NEAR, drives);
    if (!hit || [this.on, this.fresh].some((l) => l.has(this.key(hit.e)))) return;
    const [, , dx, dz] = nav.at(hit.e, hit.s);
    if (Math.abs(dx * Math.cos(car.h) + dz * Math.sin(car.h)) < 0.8) return; // only driving across it
    this.fresh.set(this.key(hit.e), hit.e);
    if (this.since > KEEP) this.save();
  }
  /** Somebody has paid: from now on the map shows the streets up to here. */
  settle() {
    for (const e of this.fresh.values()) this.add(e);
    this.fresh.clear();
    this.save();
    if (this.ready) this.g.record.note('streets', this.n);
  }
  save() {
    this.since = 0;
    try {
      localStorage.setItem(STORE, JSON.stringify({ on: [...this.on.keys(), ...this.fresh.keys()].join('') }));
    } catch {}
  }
  /** A new game: somebody else may be at the wheel. */
  forget() {
    this.on.clear(), this.fresh.clear(), this.names.clear();
    localStorage.removeItem(STORE);
  }
}
