// Where the traffic of a city stands still, for how long, and where its trams are: for /admin (lib/city.ts asks for it). On 30 December 2026 Amalias in Athens was jammed for two hours, and we heard of it from the drivers: the panel only knew the cabs.
// It looks at all cars every few seconds, not at every step, and changes nothing about how they drive. There are only cars where somebody drives: where nobody does it knows nothing.
import type { Nav } from '../src/game/nav.js';
import { FEW, type Jam, LASTS, MANY, type Over, SLOW, STUCK, type Slow, type Traffic, type Tram } from './jam';
import type { Car, Driver } from './traffic';

export const EVERY = 5000; // milliseconds from one look to the next
const FREE = 12; // metres: whoever has got further than that has moved. A car that only closes up behind the one in front has not
const NEAR = 25; // metres: how close the cars of a jam are to each other
const BESIDE = 20; // metres from a car that is stuck: a cab that has stood there for STUCK is caught in it as well. After one minute, which was enough before, it often only waited for the lights
const SAME = 90, AGAIN = STUCK + 60_000; // metres that a jam moves between two looks at the most, and how long it may be gone and still be the same one: when half of it gets away, those who come after count only once they have stood for STUCK
const PACE = 60_000, STILL = 0.7; // milliseconds over which we take the speed of a car, so that a red light alone does not make it slow, and metres a second at which it hardly moves
const HELD = 60, LANE = 3.5, AHEAD = 16; // metres: how far behind a cab they still wait for it, how far to the side, and how near somebody stands in front of it if it only waits like the others
const PAST = 40, KEPT = 24 * 3600e3; // jams that are over: how many we remember, and for how long
const BIG = 8; // BUS in src/game/flow.js: from here on it is a bus, a trolley or a coach
const USUAL = 8; // metres a second: what we believe of a car that we see for the first time

type Mark = { x: number; z: number; since: number; pace: number; look: number };
type Street = { i: number; name: number; pts: [number, number][]; one: number };
export type SavedJams = { at: number; next: number; marks: [n: number, x: number, z: number, since: number][]; jams: (Jam & { seen: number })[]; past: Over[] };

export class Jams {
  private marks = new Map<number, Mark>();
  private cabs = new Map<string, Mark>();
  private jams: (Jam & { seen: number })[] = [];
  private past: Over[] = [];
  private slow: Slow[] = [];
  private all = { at: 0, cars: 0, kmh: null as number | null, stuck: 0 };
  private next = 1;
  /** The cabs that keep a street shut: they stand, at least FEW cars stand behind them, and nobody in front. They stay in here until they have moved. */
  blocks = new Set<string>();
  private looks = 0;
  constructor(private nav: Nav) {}

  /** cars: each with the street it is in, see `streetOf` in traffic.ts. drivers: with the number of their cab, only those who are at the wheel. */
  look(now: number, cars: Iterable<[car: Car, way: number]>, drivers: (Pick<Driver, 'id' | 'x' | 'z'> & { licence: number })[]) {
    const { marks } = this, look = ++this.looks, k = 1 - Math.exp(-Math.min(PACE, Math.max(0, now - this.all.at)) / PACE), stuck: { c: Car; way: number; since: number }[] = [], ways = new Map<number, { cars: number; pace: number; stuck: number }>();
    let many = 0, sum = 0;
    for (const [c, way] of cars) {
      let m = marks.get(c.n);
      if (!m) marks.set(c.n, (m = { x: c.x, z: c.z, since: now, pace: Math.max(c.v, USUAL), look }));
      else {
        if (Math.abs(c.x - m.x) > FREE || Math.abs(c.z - m.z) > FREE) (m.x = c.x), (m.z = c.z), (m.since = now);
        (m.pace += (c.v - m.pace) * k), (m.look = look);
      }
      many++, (sum += m.pace);
      const w = ways.get(way) ?? ways.set(way, { cars: 0, pace: 0, stuck: 0 }).get(way)!;
      w.cars++, (w.pace += m.pace);
      if (now - m.since >= STUCK) stuck.push({ c, way, since: m.since }), w.stuck++;
    }
    for (const [n, m] of marks) if (m.look !== look) marks.delete(n);
    this.all = { at: now, cars: many, kmh: many ? kmh(sum / many) : null, stuck: stuck.length };
    this.lines(ways);
    this.gather(now, stuck, this.waiting(now, look, drivers));
    this.shut(now, stuck.map(({ c }) => c), drivers);
  }
  /** The cabs that have not got on either. */
  private waiting(now: number, look: number, drivers: Parameters<Jams['look']>[2]) {
    const { cabs } = this, out: typeof drivers = [];
    for (const d of drivers) {
      const m = cabs.get(d.id);
      if (!m || Math.abs(d.x - m.x) > FREE || Math.abs(d.z - m.z) > FREE) cabs.set(d.id, { x: d.x, z: d.z, since: now, pace: 0, look });
      else if (((m.look = look), now - m.since >= STUCK)) out.push(d);
    }
    for (const [id, m] of cabs) if (m.look !== look) cabs.delete(id);
    return out;
  }
  /** A cab can keep a street shut for as long as its driver touches anything, the wireless too. Whoever stands behind such a cab says where the front is, and not the cab: it may stand across the lane. */
  private shut(now: number, stuck: Car[], drivers: Parameters<Jams['look']>[2]) {
    const was = this.blocks;
    this.blocks = new Set();
    for (const d of drivers) {
      const m = this.cabs.get(d.id);
      if (!m || m.since === now) continue; // they have moved
      if (was.has(d.id)) { this.blocks.add(d.id); continue; }
      if (now - m.since < STUCK) continue;
      const on = (c: Car) => { const x = d.x - c.x, z = d.z - c.z, cos = Math.cos(c.h), sin = Math.sin(c.h); return Math.abs(z * cos - x * sin) < LANE ? x * cos + z * sin : NaN; }; // how far the cab is in front of this car, if it is in its way
      if (stuck.filter((c) => on(c) > 0 && on(c) < HELD).length >= FEW && !stuck.some((c) => on(c) <= 0 && on(c) > -AHEAD)) this.blocks.add(d.id);
    }
  }
  /** Those that are stuck close to each other are one jam, and it stays the same one from one look to the next. */
  private gather(now: number, stuck: { c: Car; way: number; since: number }[], waiting: ReturnType<Jams['waiting']>) {
    const cells = new Map<string, number[]>(), up = stuck.map((_, i) => i), root = (i: number): number => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, cell = (v: number) => Math.floor(v / NEAR);
    stuck.forEach(({ c }, i) => {
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const j of cells.get(`${cell(c.x) + a} ${cell(c.z) + b}`) || []) if (Math.hypot(c.x - stuck[j].c.x, c.z - stuck[j].c.z) < NEAR) up[root(i)] = root(j);
      const key = `${cell(c.x)} ${cell(c.z)}`, there = cells.get(key);
      there ? there.push(i) : cells.set(key, [i]);
    });
    const groups = new Map<number, typeof stuck>(), left = new Set(this.jams);
    stuck.forEach((s, i) => { const r = root(i), g = groups.get(r); g ? g.push(s) : groups.set(r, [s]); });
    for (const g of [...groups.values()].filter((g) => g.length >= FEW).sort((a, b) => b.length - a.length)) {
      const first = g.reduce((a, b) => (b.since < a.since ? b : a)), { x, z } = first.c, near = (o: { x: number; z: number }, most: number) => g.some(({ c }) => Math.hypot(c.x - o.x, c.z - o.z) < most);
      const was = [...left].filter((j) => near(j, SAME)).sort((a, b) => a.since - b.since)[0];
      if (was) left.delete(was);
      const j = was ?? { id: this.next++, since: first.since, most: 0 } as Jam & { seen: number };
      Object.assign(j, { x: Math.round(x), z: Math.round(z), street: this.named(g) || this.nav.called(x, z), since: Math.min(j.since, first.since), stood: first.since, long: g.filter((s) => now - s.since >= LASTS).length, cars: g.length, most: Math.max(j.most, g.length), big: g.filter(({ c }) => c.kind >= BIG).length, taxis: waiting.filter((d) => near(d, BESIDE)).map((d) => d.licence).sort((a, b) => a - b), seen: now });
      if (!was) this.jams.push(j);
    }
    for (const j of left) if (now - j.seen > AGAIN) {
      this.jams.splice(this.jams.indexOf(j), 1);
      if (j.seen - j.since >= LASTS) this.past.unshift({ id: j.id, street: j.street, x: j.x, z: j.z, since: j.since, most: j.most, until: j.seen });
    }
    this.past = this.past.filter((o) => now - o.until < KEPT).slice(0, PAST);
  }
  /** The street that most of them are in. */
  private named(g: { way: number }[]) {
    const many = new Map<string, number>();
    for (const { way } of g) { const name = this.name(way); if (name) many.set(name, (many.get(name) || 0) + 1); }
    return [...many].sort((a, b) => b[1] - a[1])[0]?.[0] || '';
  }
  private name(way: number): string {
    const e = this.nav.edges![way >> 1] as Street | undefined;
    return (e && this.nav.names[e.name]?.[0]) || '';
  }
  /** The streets where they get on slowly, the slowest first. One lane may be stuck while the next one moves: then the mean says nothing, and those that are stuck count. A single car says nothing: it may be looking for a number. */
  private lines(ways: Map<number, { cars: number; pace: number; stuck: number }>) {
    this.slow = [];
    for (const [way, w] of ways) {
      const pace = w.pace / w.cars, still = pace < STILL || w.stuck >= FEW, e = this.nav.edges![way >> 1] as Street | undefined;
      if (w.cars < 2 || (pace >= SLOW && !still) || !e) continue;
      const pts = e.pts.map(([x, z]) => [Math.round(x), Math.round(z)] as [number, number]);
      this.slow.push({ street: this.name(way), level: still ? 2 : 1, cars: w.cars, kmh: kmh(pace), way: way & 1 ? pts : pts.reverse() });
    }
    this.slow.sort((a, b) => b.level - a.level || a.kmh - b.kmh || b.cars - a.cars);
  }
  /** Those that somebody should look at, the longest first: the same few cars have stood there for LASTS, or very many stand. A queue at the lights that gets on and fills up again is slow, and no more than that, however long it has been there. */
  get lasting(): Jam[] {
    return this.now.filter((j) => j.long! >= FEW || (j.cars >= MANY && this.all.at - j.since >= LASTS)).sort((a, b) => a.stood! - b.stood!);
  }
  private get now(): Jam[] {
    return this.jams.filter((j) => j.seen === this.all.at).map(({ seen: _, ...j }) => j).sort((a, b) => a.since - b.since);
  }
  /** All of them at this moment: where the timetable has them, or as late as they are. */
  trams(now: number): Tram[] {
    const { trams } = this.nav, t = now / 1000, off = trams?.off(t);
    type On = { id: number; line: number; s: number; v: number; stop: { name: string } | null };
    return ((trams?.at(t) || []) as On[]).map(({ id, line, s, v, stop }) => {
      const { no, to, rail } = trams!.lines[line], [x, z] = rail.at(s), held = off?.get(id)?.held;
      return { id, no, to, street: this.nav.called(x, z), x: Math.round(x), z: Math.round(z), kmh: kmh(v), stop: stop?.name || '', late: Math.max(0, Math.round(trams!.lateness(id, t))), held: held ? Math.round(t - held) : 0 };
    });
  }
  state(now: number): Traffic {
    return { ...this.all, jams: this.now, past: this.past, slow: this.slow, trams: this.trams(now), told: this.nav.trams?.tell(now / 1000) };
  }

  /** For the city that goes on from here: a new version does not end a jam, and must not make it look like a new one. */
  save(): SavedJams {
    const { all, next, jams, past } = this;
    return { at: all.at, next, jams, past, marks: [...this.marks].flatMap(([n, m]) => (all.at - m.since > EVERY ? [[n, Math.round(m.x), Math.round(m.z), m.since] as SavedJams['marks'][number]] : [])) };
  }
  load(was?: SavedJams) {
    if (!was) return;
    (this.next = was.next), (this.jams = was.jams), (this.past = was.past), (this.all.at = was.at);
    this.marks = new Map(was.marks.map(([n, x, z, since]) => [n, { x, z, since, pace: was.at - since > PACE ? 0 : USUAL / 2, look: this.looks }]));
  }
}
const kmh = (v: number) => Math.round(v * 36) / 10;
