// A part of the city, with a thread of its own to drive the cars there. One step of all the traffic takes one processor, and a machine with several of them
// has room for more drivers only if the others get something to do as well: so the city is cut into strips from north to south, see server/quarters.ts.
// Every car belongs to the strip of the junction that it comes to next: only one has a say about who may cross there. Once it is over it, and that is
// another strip, it goes to that one. The cars of the others that are near ours are there as `guests`: ours see them, a tenth of a second late, and somebody else drives them.
import { performance } from 'node:perf_hooks';
import type { Nav } from '../src/game/nav.js';
import { names, unload } from './handover';
import { type Car, type Driver, Streets } from './traffic';

type Edge = { i: number; a: number; b: number; len: number; main: boolean; cls: number; one: number };
type Piece = { lane: boolean; e: Edge; dir: number; k: number; key: string; node: number; from: Piece; to: Piece };
type Own = Car & { route: Piece[]; i: number; s: number; side: number; halt: number; spot: number; stuck: number; pass: number | null; got: number; quay: { on: Piece; s: number } | null; boxes: [number, Piece][] | null; guest: boolean; errand?: Errand | null; no: string };
type Errand = { id: string; n: number; said: string };
type Late = [number, { u: number; rate: number; held: number; push: number }];
/** What somebody wants of a car, wherever it is: every quarter hears of it. */
export type Call = { what: 'hit'; car: number } | { what: 'tail'; id: string; n: number; back: number } | { what: 'dismiss'; id: string } | { what: 'elsewhere'; id: string; at: number };
/** What a quarter is to do in this step. borders: from north to south, one less than there are quarters. come: cars that are theirs from now on. */
export type Order = { now: number; beat: number; thin: number; borders: number[]; drivers: Driver[]; late: { clock: number; late: Late[] }; come: object[]; calls: Call[] };
/** What came of it. gone: [where to, the car], tails: which of the calls for one have found a place. */
export type Done = { spent: number; gone: [number, object][]; late: Late[]; said: [string, object][]; tails: number[] };
export type Saved = ReturnType<Streets['save']>;

// ---------------------------------------------------------------- where a car belongs
const NEXT = 15.5; // metres: junctions closer together than that belong to the same quarter, for one crosses them at once (`mayEnter` in flow.js)
/** For every street, twice as many: how far south the junction is that one comes to at its end, for dir -1 and for dir 1. All that hang together are in the same place. */
export function aims(nav: Nav): Float64Array {
  const { nodes, edges } = nav as { nodes: { x: number; z: number; hw: number; deg: number; out: { e: Edge; dir: number }[] }[]; edges: Edge[] };
  const trim = (e: Edge, n: number) => Math.min(nodes[n].deg > 2 ? nodes[n].hw + 2.3 : 3.6, e.len * 0.36); // as in flow.js
  const up = nodes.map((_, i) => i), root = (i: number): number => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (const e of edges) if (e.main && e.cls <= 5 && e.len - trim(e, e.a) - trim(e, e.b) < NEXT) up[root(e.a)] = root(e.b);
  const sum = new Float64Array(nodes.length), many = new Float64Array(nodes.length), out = new Float64Array(edges.length * 2);
  nodes.forEach((n, i) => { if (n.deg > 2) (sum[root(i)] += n.z), many[root(i)]++; });
  const place = (n: number) => (many[root(n)] ? sum[root(n)] / many[root(n)] : nodes[n].z);
  for (const first of edges) for (const way of [-1, 1]) {
    let e = first, dir = way, n = dir > 0 ? e.b : e.a;
    for (let k = 0; k < 99 && !many[root(n)]; k++) { // where a street only gets another name one drives on without asking anybody
      const on = nodes[n].out.find((o) => o.e !== e);
      if (!on) break;
      (e = on.e), (dir = on.dir), (n = dir > 0 ? e.b : e.a);
    }
    out[first.i * 2 + (way > 0 ? 1 : 0)] = place(n);
  }
  return out;
}
const AHEAD = 380; // metres from a driver: no car is put into a street further away (RIM in flow.js)
/** The few streets that go on for so long without a junction that their end may be more than WIDE from whoever drives there: some dozens of 98,000 in Athens. x, z: their middle. near: how far from it one may be. end: as in `aims`. */
function endless(nav: Nav, aim: Float64Array) {
  const out: { x: number; z: number; near: number; end: number }[] = [];
  for (const e of nav.edges as Edge[]) if (e.main) for (const dir of e.one ? [1] : [1, -1]) {
    const [x, z] = nav.at(e, e.len / 2) as [number, number], near = AHEAD + e.len / 2, end = aim[e.i * 2 + (dir > 0 ? 1 : 0)];
    if (near + Math.abs(end - z) > WIDE) out.push({ x, z, near, end });
  }
  return out;
}
const WIDE = 900, MARK = 15; // metres: a border further away than that changes nothing for a driver, unless a street near them leads further, and how far it has to move until their streets are looked at again
/** What belongs to one quarter: see `part` in flow.js. */
export class Part {
  from = -Infinity;
  to = Infinity;
  borders: number[] = [];
  constructor(readonly at: number, private aim: Float64Array, private long: ReturnType<typeof endless> = []) {}
  set(borders: number[]) {
    this.borders = borders;
    (this.from = borders[this.at - 1] ?? -Infinity), (this.to = borders[this.at] ?? Infinity);
  }
  /** Whose is the end of this street? */
  whose(e: Edge, dir: number) {
    return strip(this.borders, this.aim[e.i * 2 + (dir > 0 ? 1 : 0)]);
  }
  mine(e: Edge, dir: number) {
    const z = this.aim[e.i * 2 + (dir > 0 ? 1 : 0)];
    return z >= this.from && z < this.to;
  }
  holds(z: number) {
    return z >= this.from && z < this.to;
  }
  close(z: number) {
    return z >= this.from - 60 && z < this.to + 60;
  }
  /** Is no street of ours near enough for this driver to see a car there, or to have one put there for them? */
  away(p: { x: number; z: number }) {
    return (p.z < this.from - WIDE || p.z > this.to + WIDE) && !this.long.some((o) => this.holds(o.end) && Math.hypot(o.x - p.x, o.z - p.z) < o.near);
  }
  /** How far south the junction is that decides whose this street is. */
  end(e: Edge, dir: number) {
    return this.aim[e.i * 2 + (dir > 0 ? 1 : 0)];
  }
  /** Something else as soon as the streets around a driver may belong to others. wide: how far north or south the furthest of their ends is. Μικρή Περιμετρική in Patra goes on for a kilometre without a junction: the border moved past its end, nobody looked again, and one quarter
      went on putting cars into a street of the other, where it did not see them, all in the same place (29 Dec 2026). */
  mark(p: { z: number }, wide = 0) {
    const far = Math.max(WIDE, wide + 60), near = (b: number) => (Math.abs(p.z - b) < far ? Math.round(b / MARK) : p.z < b ? 1e6 : -1e6);
    return near(this.from) * 3e6 + near(this.to);
  }
}
/** In which strip a place is. */
export const strip = (borders: number[], z: number) => { let k = 0; while (k < borders.length && z >= borders[k]) k++; return k; };

// ---------------------------------------------------------------- where everybody is, for the other threads
const MOST = 9000, WIDTH = 28, LANES = 5; // cars, numbers for each, and streets of its way around the one it is in
const NONE = -1;
const code = (P: Piece | undefined) => (P ? (P.e.i * 2 + (P.dir > 0 ? 1 : 0)) * 8 + P.k : NONE);
/** Two sheets of numbers, for the even and the odd steps: while one is written the others read what was before. */
export class Sheet {
  static bytes = (1 + MOST * WIDTH) * 8 * 2;
  private sheets: Float64Array[];
  constructor(memory: SharedArrayBuffer) {
    const half = Sheet.bytes / 2;
    this.sheets = [0, 1].map((k) => new Float64Array(memory, k * half, half / 8));
  }
  write(beat: number, cars: Own[]) {
    const a = this.sheets[beat & 1], n = Math.min(cars.length, MOST);
    for (let q = 0, o = 1; q < n; q++, o += WIDTH) {
      const c = cars[q], P = c.route[c.i], first = c.i - (P.lane ? LANES - 1 : LANES - 2);
      (a[o] = c.n), (a[o + 1] = c.x), (a[o + 2] = c.z), (a[o + 3] = c.h), (a[o + 4] = c.v), (a[o + 5] = c.kind), (a[o + 6] = c.look), (a[o + 7] = c.deck || 0);
      (a[o + 8] = c.brake), (a[o + 9] = c.blink), (a[o + 10] = c.honk || 0), (a[o + 11] = c.s), (a[o + 12] = c.side), (a[o + 13] = c.halt), (a[o + 14] = c.spot), (a[o + 15] = c.stuck);
      (a[o + 16] = c.pass ?? NaN), (a[o + 17] = c.got), (a[o + 18] = P.lane ? 1 : 0);
      const on = c.quay && c.route.includes(c.quay.on);
      (a[o + 19] = on ? code(c.quay!.on) : NONE), (a[o + 20] = on ? c.quay!.s : 0);
      let boxes = 0;
      for (let k = 0; k < LANES; k++) {
        a[o + 21 + k] = code(c.route[first + 2 * k]);
        const T = c.boxes?.length ? c.route[first + 2 * k + 1] : null;
        if (T && c.boxes!.some((b) => b[1] === T)) boxes |= 1 << k;
      }
      a[o + 26] = boxes;
    }
    a[0] = n;
  }
  /** Calls f with where each of them begins. */
  read(beat: number, f: (a: Float64Array, o: number) => void) {
    const a = this.sheets[beat & 1];
    for (let q = 0, o = 1; q < a[0]; q++, o += WIDTH) f(a, o);
  }
}
/** The street that it is in, or is turning into, as `streetOf` in traffic.ts says it: the one in the middle of the five. */
export const wayOf = (a: Float64Array, o: number) => a[o + 23] >> 3;
/** What a page has to hear of a car, from its line on the sheet. */
export function look(c: Car, a: Float64Array, o: number) {
  (c.x = a[o + 1]), (c.z = a[o + 2]), (c.h = a[o + 3]), (c.v = a[o + 4]), (c.look = a[o + 6]), (c.deck = a[o + 7]), (c.brake = a[o + 8]), (c.blink = a[o + 9]), (c.honk = a[o + 10]);
}

// ---------------------------------------------------------------- the quarter itself
const BLOCK = 200, SIDE = 256; // metres: whoever is in such a square, or next to one, in which there is a car of ours is near enough to be a guest. As many squares as fit into the city, either way
export const TIDY = 600; // beats from one tidying to the next: a minute
const RANGE = 2 ** 28; // every quarter counts its cars from another number, so that none is there twice

export class Quarter extends Streets {
  private part: Part;
  private heard: [string, object][] = [];
  private known = new Map<number, Own>(); // the guests, by number
  private sent = new Set<number>(); // those that went to another one in the last step
  private squares = new Uint8Array(SIDE * SIDE);
  /** sheets: of all the quarters. at: which of them is ours. */
  constructor(nav: Nav, readonly at: number, private sheets: Sheet[], aim = aims(nav)) {
    super(nav, (id, m) => this.heard.push([id, m]));
    this.part = this.flow.part = new Part(at, aim, endless(nav, aim));
    this.flow.born = at * RANGE;
  }
  /** The city tells the pages, and all of us, how full the streets may be. */
  protected spare() {}
  /** A number of 16 bits comes from the city. Among us they go by the one that never changes. */
  protected number(cars: Car[]) {
    for (const c of cars) c.id = c.n;
  }

  go({ now, beat, thin, borders, drivers, late, come, calls }: Order): Done {
    const from = performance.now(), { flow, part, nav } = this, cars = flow.cars as Own[], tails: number[] = [];
    part.set(borders);
    (flow.thin = thin), (flow.beat = beat - 1);
    nav.trams?.load(late);
    this.adopt(come);
    this.invite(beat - 1, new Set(come.map((c) => (c as Own).n)));
    calls.forEach((c, k) => this.call(c) && tails.push(k));
    this.tick(now, drivers);
    this.sheets[this.at].write(beat, cars);
    const gone = this.leave();
    if ((beat + this.at * TIDY / this.sheets.length | 0) % TIDY === 0) this.tidy();
    return { spent: performance.now() - from, gone, late: this.behind(), said: this.heard.splice(0), tails };
  }
  /**
   * Makes all our cars anew, those that are near each other one after the other. Every number of a car has a place of its own in memory, and as
   * the cars come and go those places get further and further apart, so that a processor waits for memory instead of working: after an hour the
   * same step took an eighth longer than right after a release, and after three hours a fifth (Athens, 29 and 30 December 2026). In this order
   * it takes even less than after a release. They go through the same door as when one city takes over from another, so nothing about
   * them changes. It takes as long as one step or two, and each quarter does it at another time.
   */
  tidy() {
    const was = this.save(), { flow, known } = this, { many } = flow, row = (c: { x: number }) => Math.floor(c.x / BLOCK);
    super.load({ ...was, cars: was.cars.sort((a: Car, b: Car) => row(a) - row(b) || a.z - b.z) });
    known.clear(), (flow.many = many);
  }
  private call(c: Call): boolean {
    if (c.what === 'hit') { const o = (this.flow.cars as Own[]).find((o) => o.n === c.car); if (o) o.struck = 2.5; }
    else if (c.what === 'dismiss') this.dismiss(c.id);
    else if (c.what === 'elsewhere') { const p = this.pages.get(c.id); if (p?.tail && this.at !== c.at) this.dismiss(c.id), (p.tail = null); }
    else return this.follows(c.id, c.n, c.back);
    return false;
  }
  /** Those that are ours from now on. */
  private adopt(come: object[]) {
    if (!come.length) return;
    unload(this.flow, come, this.pages);
    for (const c of (this.flow.cars as Own[]).slice(-come.length)) if (c.errand) {
      const { id, n, said } = c.errand, p = this.pages.get(id);
      c.errand = null;
      if (p) p.trail.tails.add(c), (p.tail = { n, c, said });
    }
  }
  /** Does it stand before a junction that is no longer ours with its tail in the one before, which is not either? The border has moved past both of them in the meantime. It never got out of the first, so we kept it, and nobody
      let it into the second: it stood there for good, and all of Vouliagmenis behind it (29 Dec 2026). Those who still drive are not given away: with every move of the border a whole queue went to and fro, and new cars came into the gaps. */
  private shut(c: Own) {
    return c.v < 0.3 && c.no === 'border' && !c.boxes!.some(([, T]) => this.part.mine(T.from.e, T.from.dir));
  }
  /** Whoever has got to a street that leads to somebody else's junction, and is out of ours. */
  private leave(): [number, object][] {
    const gone: [number, object][] = [], { flow, part } = this;
    this.sent.clear();
    for (let q = flow.cars.length - 1; q >= 0; q--) {
      const c = flow.cars[q] as Own, P = c.route[c.i], { e, dir } = P.lane ? P : P.from;
      if (part.mine(e, dir) || (c.boxes?.length && !this.shut(c))) continue;
      for (const p of this.pages.values()) if (p.tail?.c === c) (c.errand = { id: p.id, n: p.tail.n, said: p.tail.said }), (p.tail = null), p.trail.tails.delete(c);
      gone.push([part.whose(e, dir), names(c)]);
      flow.remove(c), this.sent.add(c.n);
    }
    return gone;
  }
  /** Looks up who of the others is near ours, and puts them into the street. but: those who are ours now. */
  private invite(beat: number, but: Set<number>) {
    const { flow, known, squares, sent } = this, guests = flow.guests as Own[], mid = SIDE / 2;
    const square = (x: number, z: number) => Math.min(SIDE - 2, Math.max(1, Math.floor(x / BLOCK) + mid)) * SIDE + Math.min(SIDE - 2, Math.max(1, Math.floor(z / BLOCK) + mid));
    squares.fill(0);
    let north = Infinity, south = -Infinity;
    for (const c of flow.cars as Own[]) {
      const q = square(c.x, c.z);
      squares[q] = 1, (north = Math.min(north, c.z)), (south = Math.max(south, c.z));
    }
    (north -= 2 * BLOCK), (south += 2 * BLOCK);
    for (const c of guests) for (const [node] of c.boxes || []) flow.boxes.get(node)?.delete(c);
    guests.length = 0;
    this.sheets.forEach((sheet, k) => sheet.read(beat, (a, o) => {
      const n = a[o], x = a[o + 1], z = a[o + 2];
      if ((k === this.at && !sent.has(n)) || z < north || z > south || but.has(n)) return;
      const q = square(x, z);
      if (!(squares[q] | squares[q - 1] | squares[q + 1] | squares[q - SIDE] | squares[q + SIDE] | squares[q - SIDE - 1] | squares[q - SIDE + 1] | squares[q + SIDE - 1] | squares[q + SIDE + 1])) return;
      guests.push(this.guest(a, o));
    }));
    if (known.size > guests.length + 200) { const here = new Set(guests.map((c) => c.n)); for (const n of known.keys()) if (!here.has(n)) known.delete(n); }
    (flow as { sorted: boolean }).sorted = false;
  }
  private lane(code: number): Piece {
    const way = Math.floor(code / 8);
    return this.flow.lane(this.nav.edges![way >> 1], way & 1 ? 1 : -1, code % 8);
  }
  /** A car of somebody else, from its line on their sheet. */
  private guest(a: Float64Array, o: number): Own {
    const { flow, known } = this, n = a[o], kind = a[o + 5];
    let c = known.get(n), way = '';
    for (let k = 0; k < LANES; k++) way += a[o + 21 + k] + ' ';
    way += a[o + 18];
    if (!c) known.set(n, (c = flow.make(this.lane(a[o + 23]), 0, { kind, n, id: n, guest: true }) as Own)); // in the middle of the five there always is one
    const g = c as Own & { way?: string; mid?: number };
    if (g.way !== way) {
      // its way around the place where it is: the street in the middle of the five, or the turn that comes after the second
      g.way = way, (c.route = []);
      let last: Piece | null = null;
      for (let k = 0; k < LANES; k++) if (a[o + 21 + k] !== NONE) {
        const L = this.lane(a[o + 21 + k]);
        if (last) c.route.push(flow.turn(last, L));
        if (k === 2) g.mid = c.route.length - (a[o + 18] ? 0 : 1);
        c.route.push((last = L));
      }
      c.i = g.mid!;
    }
    look(c, a, o);
    (c.s = a[o + 11]), (c.side = a[o + 12]), (c.halt = a[o + 13]), (c.spot = a[o + 14]), (c.stuck = a[o + 15]), (c.pass = Number.isNaN(a[o + 16]) ? null : a[o + 16]), (c.got = a[o + 17]);
    c.quay = a[o + 19] === NONE ? null : { on: this.lane(a[o + 19]), s: a[o + 20] };
    c.boxes = null;
    if (a[o + 26]) for (let k = 0, i = 0; k < LANES - 1; k++) if (a[o + 21 + k] !== NONE && a[o + 22 + k] !== NONE) {
      const T = c.route[i + 1];
      if (a[o + 26] & (1 << k)) (c.boxes ??= []).push([T.node, T]), flow.boxes.set(T.node, (flow.boxes.get(T.node) || new Map()).set(c, T));
      i += 2;
    }
    return c;
  }
  /** The trams that are late and up to us. */
  private behind(): Late[] {
    const { trams } = this.nav;
    if (!trams?.late.size) return [];
    const here = new Map((trams.at(this.flow.time) as { id: number; line: number; s: number }[]).map((a) => [a.id, a]));
    return ([...trams.late] as Late[]).filter(([id]) => { const a = here.get(id); return a ? this.part.holds(trams.lines[a.line].rail.at(a.s)[1]) : this.at === 0; });
  }

  empty() {
    super.empty();
    this.known.clear(), this.sent.clear();
    for (const beat of [0, 1]) this.sheets[this.at].write(beat, []);
  }
  /** Of what the city before has left behind only the cars that belong here. Gives how many have found their street. */
  take(was: Saved, borders: number[]) {
    this.part.set(borders);
    this.load(was);
    return this.flow.cars.length;
  }
  load(was: Saved) {
    const { flow, part } = this, whose = (c: { route: { $piece: string }[]; i: number }) => { const [i, dir] = c.route[c.i].$piece.split('>')[0].split(':').map(Number), e = this.nav.edges![i]; return !!e && part.mine(e, dir); };
    const cars = was.cars.filter(whose as never), here = new Set(cars.map((c: Own) => c.n)), ours = (v: { $car: number } | null) => !!v && here.has(v.$car);
    this.empty();
    const some = super.load({ ...was, cars, pages: was.pages.map((p) => ({ ...p, tail: ours(p.tail?.c) ? p.tail : null, trail: { ...p.trail, tails: p.trail.tails.filter(ours) }, round: { ...p.round, truck: ours(p.round.truck) ? p.round.truck : null } })) });
    flow.born = this.at * RANGE + was.cars.reduce((most: number, c: Own) => Math.max(most, c.n % RANGE), was.flow.born % RANGE) + 1;
    this.sheets[this.at].write(was.flow.beat, flow.cars as Own[]);
    return some;
  }
}

/** All that a quarter can be asked for, by name: that is how the threads talk to each other. */
export type Asks = { go: [Order, Done]; take: [{ was: Saved; borders: number[] }, number]; save: [null, Saved]; empty: [null, void] };
export const answers = (q: Quarter) => <W extends keyof Asks>(what: W, arg: Asks[W][0]): Asks[W][1] =>
  ({ go: () => q.go(arg as Order), take: () => { const { was, borders } = arg as Asks['take'][0]; return q.take(was, borders); }, save: () => q.save(), empty: () => q.empty() })[what]() as Asks[W][1];
