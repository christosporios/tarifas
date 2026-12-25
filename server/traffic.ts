// The other cars, one and the same for everybody. They drive as in src/game/flow.js, and every driver is told about those nearby.
import { readFileSync } from 'node:fs';
import { hourAt, skyAt } from '../src/game/clock.js';
import { apart, toBits } from '../src/game/decks.js';
import { Round, Trail } from '../src/game/errands.js';
import { BOTH, Flow, USUAL } from '../src/game/flow.js';
import { Nav } from '../src/game/nav.js';
import { names, unload } from './handover';
import { DECK, LIT, pack, REACH } from '../src/game/wire.js';

/** Somebody at the wheel, or about to be. here: their cab stands in the street, and is in the way. horn: they are honking. */
export type Driver = { id: string; x: number; z: number; h: number; v: number; gaze?: number; here: boolean; horn?: boolean; deck?: number };
type Car = { id: number; n: number; beat: number; deck?: number; kind: number; look: number; len: number; hw: number; x: number; z: number; h: number; v: number; brake: number; blink: number; struck: number; honk?: number; tail?: boolean; gone?: boolean; hops?: number; away?: boolean };
type Told = { id: number; x: number; z: number; h: number; v: number; lit: number; turn: number };
type Page = Driver & { fresh: boolean; begun: boolean; has: number; told: Map<number, Told> | null; turn: number; trail: Trail; round: Round; tail: { n: number; c: Car; said: string } | null; walkers: { x: number; z: number; h: number; v: number; on: true }[]; walked: number };

const JUMP = 150; // metres at once: somewhere else altogether
const CLOSE = 140; // metres: every piece of news about these cars, and every fourth about the rest
const TOUCH = 12; // metres: nobody runs into a car whose end is further away
const CROSSING = 700; // milliseconds that we believe in somebody on a zebra without hearing of them again
const HONK = 300; // milliseconds that a horn is passed on
// Milliseconds that a tick may take on average, with everything that is told about it. Above that there are fewer cars for everybody, and below the second number slowly more again.
const FULL = 38, EASY = 28, FEWEST = 0.35;
const RUSH = 60; // tries at once to put a car around somebody who has just got here, four ticks long: more would keep the others waiting

export function streets() {
  const read = (f: string) => JSON.parse(readFileSync(new URL(`../public/map/${f}.json`, import.meta.url), 'utf8'));
  return new Nav().read(read('graph'), read('places')).serve(read('stops'));
}

export class Streets {
  readonly flow: Flow;
  pages = new Map<string, Page>();
  private last = 0;
  private beat = 0;
  private next = 0;
  private ids = new Set<number>();
  private spent = 0;
  private cost = 0;
  /** say: for the few things that do not go with the rest. */
  constructor(private nav: Nav, private say: (id: string, m: object) => void = () => {}) {
    this.flow = new Flow(nav, USUAL);
    this.flow.thrift = true;
    this.flow.rush = RUSH;
    this.flow.onHonk = (c: Car) => (c.honk = this.last);
  }

  /** The street that a cab is in, for /admin. */
  street(x: number, z: number): string {
    return this.nav.called(x, z);
  }
  /** One step of the whole traffic, ten times a second. */
  tick(now: number, drivers: Driver[]) {
    const from = performance.now(), { flow } = this, dt = Math.min(0.25, (now - this.last) / 1000), hour = hourAt(now), seen = new Set(drivers.map((d) => d.id));
    this.last = now;
    this.beat++;
    this.spare();
    for (const id of this.pages.keys()) if (!seen.has(id)) this.pages.delete(id);
    for (const d of drivers) {
      let p = this.pages.get(d.id);
      const pressed = d.horn && p && !p.horn; // however long it is held down, that is one honk
      if (!p) this.pages.set(d.id, (p = { ...d, fresh: true, begun: false, has: 0, told: null, turn: 0, trail: new Trail(flow), round: new Round(flow), tail: null, walkers: [], walked: 0 }));
      else if (Math.hypot(d.x - p.x, d.z - p.z) > JUMP) p.fresh = true;
      Object.assign(p, d);
      if (this.nav.decks) (p.deck = p.fresh ? undefined : p.deck), this.nav.decks.follow(p);
      if (d.here && !p.begun) (p.begun = true), this.clear(p);
      if (pressed) flow.honk(p);
    }
    const all = [...this.pages.values()];
    this.nav.tell(now);
    flow.time = now / 1000;
    flow.cabs = all.filter((p) => p.here);
    flow.people = { walkers: all.flatMap((p) => (now - p.walked < CROSSING ? p.walkers : [])) };
    flow.fill(all, hour);
    if (all.length) flow.step(dt, all, skyAt(now).rain);
    for (const p of all) {
      if (this.beat % 3 === 0) p.trail.update(p), this.report(p);
      p.round.update(dt, p, hour, all);
    }
    // numbers for whoever is new, and back from whoever has left
    const used = new Set<number>();
    for (const c of flow.cars as Car[]) {
      if (c.id === undefined) {
        while (this.ids.has(this.next)) this.next = (this.next + 1) & 65535;
        this.ids.add((c.id = this.next));
        this.next = (this.next + 1) & 65535; // the one just given back is the last to be given again
      }
      used.add(c.id);
    }
    this.ids = used;
    this.spent += performance.now() - from;
  }
  /** The whole traffic, for the city that goes on from here. Lights follow from the time alone, trams as well unless they are late, and the streets around a cab (Flow.survey) are quickly found again. */
  save() {
    const { flow, last, next } = this;
    return { last, next, trams: this.nav.trams?.save(), flow: { born: flow.born, beat: flow.beat, thin: flow.thin }, cars: flow.cars.map(names), pages: [...this.pages.values()].map((p) => names({ ...p, told: null, streets: null, trail: { taken: p.trail.taken, tails: [...p.trail.tails] }, round: { wait: p.round.wait, truck: p.round.truck ?? null } })) };
  }
  empty() {
    this.flow.clear(), this.flow.boxes.clear(), this.pages.clear(), this.nav.trams?.load();
  }
  /** Goes on from there. False if hardly any car has found its street again: then everybody gets new ones. */
  load(was: ReturnType<Streets['save']>) {
    const { flow } = this;
    this.empty();
    this.nav.tell(was.last), flow.detour(); // which streets are closed, before anybody plans a way
    this.pages = new Map(was.pages.map((p) => [p.id, { ...p, told: null, streets: null, trail: new Trail(flow), round: new Round(flow, p.round.wait) }]));
    const find = unload(flow, was.cars, this.pages), some = flow.cars.length >= was.cars.length / 2;
    for (const p of was.pages) {
      const { trail, round } = Object.assign(this.pages.get(p.id)!, { tail: p.tail && { ...p.tail, c: find(p.tail.c) || { id: 0, gone: true } } }, some ? {} : { fresh: true });
      trail.taken = find(p.trail.taken).filter((t: { e: unknown }) => t.e), trail.tails = new Set(find(p.trail.tails).filter(Boolean)), (round.truck = find(p.round.truck));
    }
    Object.assign(flow, was.flow);
    this.nav.trams?.load(was.trams); // a city from before they could be late says nothing about them
    this.last = was.last, this.next = was.next, this.ids = new Set((flow.cars as Car[]).map((c) => c.id));
    return some;
  }
  /** Rather fewer cars than late ones: the more there is to do, the thinner the traffic, a little at a time. */
  private spare() {
    const { flow } = this;
    this.cost += (this.spent - this.cost) * 0.03;
    this.spent = 0;
    if (this.cost > FULL) flow.thin = Math.max(FEWEST, flow.thin - 0.002);
    else if (this.cost < EASY) flow.thin = Math.min(1, flow.thin + 0.0005);
  }

  /** A cab has just come into the street: whoever drove through that spot until now is not there. */
  private clear(driver: Driver) {
    const { x, z, h } = driver, c = Math.cos(h), s = Math.sin(h);
    for (const o of [...(this.flow.cars as Car[])]) if (!apart(driver, o) && Math.abs((o.x - x) * c + (o.z - z) * s) < 2.7 + o.len / 2 && Math.abs((o.z - z) * c - (o.x - x) * s) < 0.9 + o.hw) this.flow.remove(o);
  }

  /** What this page has not heard yet, or null. */
  frame(id: string): Uint8Array | null {
    const p = this.pages.get(id), from = performance.now();
    if (!p) return null;
    const all = !p.told, told = (p.told ??= new Map()), turn = ++p.turn;
    const gone: number[] = [], fresh: Car[] = [], moved: Told[] = [];
    for (const c of this.flow.cars as Car[]) {
      const d = Math.max(Math.abs(c.x - p.x), Math.abs(c.z - p.z));
      if (d > REACH + 5) continue;
      const was = told.get(c.id);
      if (!was && d > REACH - 10) continue;
      if (was) was.turn = turn;
      else fresh.push(c);
      const lit = (c.brake && LIT.brake) | (c.blink === BOTH ? LIT.left | LIT.right : c.blink < 0 ? LIT.left : c.blink > 0 ? LIT.right : 0) | (c.honk && this.last - c.honk < HONK ? LIT.horn : 0) | (c.deck ? toBits(c.deck) << DECK : 0);
      if (was && was.x === c.x && was.z === c.z && was.v === c.v && was.lit === lit) continue; // still standing there
      if (was && d > CLOSE && c.v && (this.flow.beat + c.n) % 4) continue; // the flow moves the far ones at every second of these
      if (!was) {
        const news = { id: c.id, x: c.x, z: c.z, h: c.h, v: c.v, lit, turn };
        told.set(c.id, news), moved.push(news);
        continue;
      }
      // written over what was there: a new one for every car and page ten times a second is a lot to throw away
      (was.x = c.x), (was.z = c.z), (was.h = c.h), (was.v = c.v), (was.lit = lit);
      moved.push(was);
    }
    for (const c of told.values()) if (c.turn !== turn) told.delete(c.id), gone.push(c.id);
    const said = pack(this.last, p.x, p.z, gone, fresh, moved, all);
    this.spent += performance.now() - from;
    return said;
  }
  /** The trams that had to brake for somebody and are late, for every page: where the others are they know by themselves. */
  trams(now: number): [number, number, number, number][] | undefined {
    return this.nav.trams?.tell(now / 1000);
  }
  /** Another connection: it knows nothing yet. */
  forget(id: string) {
    const p = this.pages.get(id);
    if (p) p.told = null;
  }

  /** Is the main road at this place closed (src/game/shut.js), or will it be before somebody has got going there? */
  closed(x: number, z: number) {
    const hit = this.nav.nearest(x, z, 60, (e: { main: boolean; name: number }) => e.main && e.name);
    return !!hit && this.nav.shut.off(hit.e, 120);
  }
  private find(id: number) {
    return (this.flow.cars as Car[]).find((c) => c.id === id);
  }
  /** Somebody has run into a car, on their own page. It stands still for everybody. */
  hit(id: string, car: number) {
    const p = this.pages.get(id), c = p?.here && this.find(car);
    if (c && Math.hypot(c.x - p.x, c.z - p.z) < TOUCH + c.len / 2) c.struck = 2.5;
  }

  /** Who is crossing the road on this page. Nobody else sees them, but a car that stops at a zebra surprises nobody. */
  walk(id: string, at: unknown) {
    const p = this.pages.get(id);
    if (!p || !Array.isArray(at)) return;
    p.walked = this.last;
    p.walkers = at.slice(0, 8).filter((w) => Array.isArray(w) && w.length === 4 && w.every(Number.isFinite) && Math.hypot(w[0] - p.x, w[1] - p.z) < 90).map(([x, z, h, v]) => ({ x, z, h, v, on: true }));
  }

  // ---- the black saloon: a story of one passenger, but everybody sees it
  /** n: the page's own number for this request. */
  tail(id: string, n: number, back: number) {
    const p = this.pages.get(id);
    if (!p?.here) return this.say(id, { t: 'tail', n, gone: true });
    const c = p.trail.tail(p, Math.min(120, Math.max(40, back))) as Car | null, old = p.tail?.c;
    if (!c) return this.say(id, { t: 'tail', n, gone: true });
    if (old) this.dismiss(id);
    p.tail = { n, c, said: '' };
  }
  /** It has an errand elsewhere. */
  dismiss(id: string) {
    const t = this.pages.get(id)?.tail;
    if (t) t.c.tail = false;
  }
  private report(p: Page) {
    if (!p.tail) return;
    const { n, c } = p.tail, m = { t: 'tail', n, car: c.id, hops: c.hops || 0, away: !!c.away, gone: !!c.gone }, said = JSON.stringify(m);
    if (c.id !== undefined && said !== p.tail.said) (p.tail.said = said), this.say(p.id, m);
    if (c.gone) p.tail = null;
  }
}
