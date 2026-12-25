// Streets that are closed to the traffic for a part of the day: a street market, every day in another street, and on some days a march.
// Which street, why, from when and until when follows from the city's clock alone, so that the city server and every page agree without a word. All of it while the sun is up.
// No picture in here: the stalls are in src/street/market.js and the people in src/street/march.js.
import { ROADS } from '#here';
import { HOURS, head, plan as planned } from './agenda.js';
import { dayAt, momentOf } from './clock.js';

/** Where, and what for: src/cities/<id>/closed.js. */
export const { markets: MARKETS, marches: MARCHES, causes: CAUSES } = ROADS;
/** What is on, on one day: see agenda.js. */
export const plan = (day) => planned(day, ROADS);

export const PACE = 1.15; // m/s: as fast as a march walks
export const CROWD = 90; // metres from its first banner to the last of its people, where the street is long enough
const ROOM = 14, EDGE = 6; // metres from the junction where it ends, and from the one where it begins, that it keeps free
const AWAY = 450, FEWER = 0.7; // metres, and see `share`
const BEFORE = 10, AFTER = 5; // metres from the first and the last of them at which nobody crosses its way

/** One street while it is closed. */
class Closing {
  constructor(nav, day, kind, n, cause) {
    const [name, where, ax, az, bx, bz] = (kind === 'march' ? MARCHES : MARKETS)[n];
    Object.assign(this, { nav, day, kind, n, cause, name, where, id: day * 2 + (kind === 'march' ? 1 : 0), way: trace(nav, name, [ax, az], [bx, bz]) });
    for (const k in HOURS[kind]) this[k] = momentOf(day, HOURS[kind][k]);
    this.edges = new Set(this.way.map((l) => l.e));
    this.from = [0];
    this.nodes = new Map(); // the junctions in it, both ends included, and how far along they are
    for (const { e, dir } of this.way) this.nodes.set(dir > 0 ? e.a : e.b, this.from.at(-1)), this.from.push(this.from.at(-1) + e.len), this.nodes.set(dir > 0 ? e.b : e.a, this.from.at(-1));
    this.len = this.from.pop();
    [this.first, this.last] = [[...this.nodes.keys()][0], [...this.nodes.keys()].at(-1)];
    this.mid = this.at(this.len / 2);
    this.tail = Math.min(CROWD, this.len - ROOM - EDGE - (PACE * (this.done - this.go)) / 1000); // metres from its first banner to the last of its people. A market has none
  }
  /** «Πορεία κατά της Δευτέρας» */
  get title() {
    return head(this.kind, this.cause, ROADS);
  }
  /** Point so many metres along it: [x, z, dx, dz], and in `e` and `s` which street of the map and where in it. */
  at(s, out = {}) {
    let k = this.way.length - 1;
    while (k > 0 && this.from[k] > s) k--;
    const { e, dir } = this.way[k], u = Math.min(Math.max(s - this.from[k], 0), e.len);
    (out.e = e), (out.dir = dir), (out.s = dir > 0 ? u : e.len - u), ([out.x, out.z, out.dx, out.dz] = this.nav.at(e, u, dir));
    return out;
  }
  /** Where the people of a march are at a moment: [the last, the first], in metres along it, or null. */
  span(ms) {
    if (this.kind !== 'march' || ms < this.set || ms > this.open) return null;
    const head = this.len - ROOM - (PACE * (this.done - Math.min(Math.max(ms, this.go), this.done))) / 1000;
    return [head - this.tail, head];
  }
  /** Is somebody walking over this junction? */
  over(node, ms) {
    const s = this.nodes.get(node), g = s !== undefined && this.span(ms);
    return !!g && s > g[0] - AFTER && s < g[1] + BEFORE;
  }
}

/** The bits of a street from the place a to the place b, in this order: [{ e, dir }]. */
function trace(nav, name, a, b) {
  const all = nav.edges.filter((e) => e && nav.names[e.name]?.[0] === name && e.cls < 5), near = ([x, z]) => all.flatMap((e) => [e.a, e.b]).reduce((p, q) => (Math.hypot(nav.nodes[q].x - x, nav.nodes[q].z - z) < Math.hypot(nav.nodes[p].x - x, nav.nodes[p].z - z) ? q : p));
  const from = near(a), to = near(b), came = new Map([[from, null]]), queue = [from];
  while (queue.length && !came.has(to)) {
    const n = queue.shift();
    for (const e of all) for (const dir of [1, -1]) {
      const next = dir > 0 ? e.b : e.a;
      if ((dir > 0 ? e.a : e.b) === n && !came.has(next)) came.set(next, { e, dir, n }), queue.push(next);
    }
  }
  const way = [];
  for (let l = came.get(to); l; l = came.get(l.n)) way.unshift({ e: l.e, dir: l.dir });
  return way;
}

/** Every street that is closed on some day. */
export const closing = (nav) => [...MARKETS, ...MARCHES].flatMap(([name, , ax, az, bx, bz]) => trace(nav, name, [ax, az], [bx, bz]).map((l) => l.e));

/** What is closed at the moment. One for a map: `nav.shut`. */
export class Shut {
  constructor(nav) {
    this.nav = nav;
    this.turn = 0; // goes up whenever a street closes or opens
    this.today = []; // all of the day, also what is still to come or over
    this.on = []; // those that are closed now
    this.edges = new Set();
    this.now = this.day = this.next = NaN;
  }
  /** Says what time it is, in milliseconds of the city's clock. Costs nothing unless something changes. */
  set(ms) {
    const back = ms < this.now;
    this.now = ms;
    if (!back && ms < this.next) return;
    const day = dayAt(ms), was = this.on;
    if (day !== this.day) (this.day = day), (this.today = plan(day).map((p) => new Closing(this.nav, day, ...p)));
    this.on = this.today.filter((o) => ms >= o.shut && ms < o.open);
    this.next = Math.min(momentOf(day + 1, 0), ...this.today.flatMap((o) => [o.shut, o.open]).filter((t) => t > ms));
    if (was.length === this.on.length && was.every((o, i) => o === this.on[i])) return;
    this.edges = new Set(this.on.flatMap((o) => [...o.edges]));
    this.turn++;
  }
  /** Is this street closed, or going to be within so many seconds? */
  has(e, secs = 0) {
    return this.edges.has(e) || (secs > 0 && this.today.some((o) => o.shut > this.now && o.shut < this.now + secs * 1000 && o.edges.has(e)));
  }
  /** Is this one-way street cut off by a closed one: does it lead nowhere else, or (back) can one get to it from nowhere else? far: for how many corners to look. */
  cut(e, back = false, secs = 0, far = 8) {
    if (!e.one || (!this.edges.size && !secs) || this.has(e, secs)) return false;
    const n = back ? e.a : e.b, others = this.nav.nodes[n].all.filter((q) => q !== e && q.main && q.cls < 6 && (!q.one || (back ? q.b : q.a) === n));
    return others.length > 0 && others.every((q) => this.has(q, secs) || (far > 0 && this.cut(q, back, secs, far - 1)));
  }
  /** A street where nothing should start or end just now, because it is closed or cut off, or will be in so many seconds. */
  off(e, secs = 0) {
    return this.has(e, secs) || this.cut(e, false, secs) || this.cut(e, true, secs);
  }
  /** Why it is. */
  why(e) {
    return this.on.find((o) => o.edges.has(e));
  }
  /** May those who have no other way still drive through it? In the first minute, so that nobody is left standing in a side street that leads nowhere else. */
  drains(e) {
    const o = this.why(e);
    return !!o && this.now < o.thru;
  }
  /** Is it full of people already? Whoever still stands in it then has been too slow. */
  full(e) {
    const o = this.why(e);
    return !!o && this.now > o.set;
  }
  /** How many of the usual cars come to this part of town: those who can keep away from a march do. */
  share(x, z) {
    return this.on.some((o) => o.kind === 'march' && Math.hypot(o.mid.x - x, o.mid.z - z) < AWAY) ? FEWER : 1;
  }
  /** Do people walk over this junction right now? */
  over(node) {
    for (const o of this.on) if (o.kind === 'march' && o.over(node, this.now)) return true;
    return false;
  }
}
