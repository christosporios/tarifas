// The older and the newer code of the traffic (`quick` in src/game/flow.js) held against each other, for as long as there are both.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { skyAt, slick } from '../src/game/clock.js';
import { FED, HALT, NEWS, PD, ROW, SIDE, V, X, Z } from '../src/game/quick.js';
import { ready } from '../src/game/ready.js';
import { Quarters, together } from './quarters';
import { line, WIDTH } from './sheet';
import { type Driver, Streets, streets } from './traffic';

const START = Date.UTC(2026, 11, 29, 16, 30), MANY = 3, chance = Math.random; // half past six in the evening
/** The same row of numbers every time. */
const row = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
afterEach(() => void (Math.random = chance));
const rainy = () => { for (let t = START; ; t += 60_000) if (slick(skyAt(t)) > 0.3) return t; };
const nav = ready(streets()) as any;
/** Drivers who go up and down their street, some fast enough for the traffic ahead of them to be filled in, and some who stand. */
const drivers = (n: number) => {
  const r = row(7), all = Array.from({ length: n }, (_, i) => {
    for (;;) { const hit = nav.nearest((r() - 0.5) * 4000, (r() - 0.5) * 4000, 200, (e: any) => e.main && e.cls < 4 && e.len > 60); if (hit) return { id: `d${i}`, e: hit.e, pace: i % 4 ? 3 + r() * 11 : 0, from: r() * 100 }; }
  });
  return (secs: number): Driver[] => all.map(({ id, e, pace, from }) => {
    const way = (from + pace * secs) % (2 * e.len), dir = way < e.len ? 1 : -1, [x, z, dx, dz] = nav.at(e, way < e.len ? way : way - e.len, dir);
    return { id, x, z, h: Math.atan2(dz, dx), v: pace, here: true };
  });
};
async function drive(quick: boolean, steps: number, each: (k: number, cars: any[], said: string) => void) {
  Math.random = row(1);
  const { all, sheets, crews } = together(Array.from({ length: MANY }, () => ready(streets())) as never), s = new Quarters(nav, crews, sheets), who = drivers(24);
  for (const q of all) q.flow.quick = quick;
  // it moves the borders by how long a step took, and no two runs would be the same. Here they sway, so that many cars go over them, and it says that time is short, so that the cars are made anew (`tidy`) on the way
  let at: number[] = [];
  (s as any).balance = () => { const k = (s as any).beat; (s as any).cost = 100, at.length ||= (at = [...s.borders]).length, (s.borders = at.map((z, i) => z + 200 * Math.sin(k / 40 + 2 * i))); };
  (s as any).beat = 300;
  const home = new Map<number, number>();
  let over = 0;
  for (let k = 1; k <= steps; k++) {
    const here = who(k / 10), said: string[] = [];
    await s.tick(START + k * 100, here);
    await s.tell(here.map((d) => d.id), (id, b) => void said.push(id + Buffer.from(b).toString('base64')));
    all.forEach((q, i) => { for (const { n } of q.flow.cars as any[]) { if ((home.get(n) ?? i) !== i) over++; home.set(n, i); } });
    each(k, all.flatMap((q) => q.flow.cars), said.sort().join());
  }
  return over;
}

test('the newer code of the traffic has every car in the same place as the older, to the last bit', { timeout: 300_000 }, async () => {
  const was: number[][] = [], told: string[] = [], of = (cars: any[]) => cars.flatMap((c) => [c.n, c.x, c.z, c.h, c.v, c.s, c.side, c.a, c.route[c.i].e?.i ?? -1]);
  const over = await drive(false, 400, (k, cars, said) => void ((was[k] = of(cars)), (told[k] = said)));
  assert.ok(over > 50, `${over} times somebody went over a border`);
  assert.ok(was[400].length / 9 > 500, `${was[400].length / 9} cars`);
  await drive(true, 400, (k, cars, said) => { const is = of(cars), at = is.findIndex((v, i) => !Object.is(v, was[k][i])); assert.ok(at < 0 && is.length === was[k].length, `step ${k}, car ${Math.floor(at / 9)} of ${cars.length}, number ${at % 9}: ${was[k][at]} is now ${is[at]}`); assert.ok(said === told[k], `step ${k}: the pages hear something else`); });
});

for (const quick of [true, false]) test(`a city goes on with the same cars when it starts again with the ${quick ? 'newer' : 'older'} code`, { timeout: 300_000 }, async () => {
  const who = drivers(24), city = (quick: boolean) => {
    const { all, sheets, crews } = together(Array.from({ length: MANY }, () => ready(streets())) as never);
    for (const q of all) q.flow.quick = quick;
    const s = new Quarters(nav, crews, sheets);
    return { s, cars: () => new Map([...all.flatMap((q) => q.flow.cars as any[]), ...((s as any).come.flat() as any[])].map((c) => [c.n, c])) }; // those that are just going over a border are in none of the quarters
  };
  Math.random = row(1);
  const a = city(!quick), b = city(quick);
  for (let k = 1; k <= 200; k++) await a.s.tick(START + k * 100, who(k / 10));
  assert.equal(await b.s.load(JSON.parse(JSON.stringify(await a.s.save()))), true);
  const was = a.cars(), is = b.cars();
  assert.ok(was.size > 400 && is.size > was.size * 0.99, `${is.size} of ${was.size}`);
  for (const [n, c] of is) { const o = was.get(n); assert.ok(o && Math.hypot(o.x - c.x, o.z - c.z) < 0.11 && o.v === c.v && o.kind === c.kind, `car ${n}`); }
  for (let k = 201; k <= 300; k++) await b.s.tick(START + k * 100, who(k / 10));
  const later = b.cars(), left = [...is.keys()].filter((n) => later.has(n)).length;
  assert.ok(left > is.size / 2, `${left} of ${is.size} are still there ten seconds later`);
  assert.ok([...later.values()].filter((c) => { const o = was.get(c.n); return o && Math.hypot(o.x - c.x, o.z - c.z) > 5; }).length > 100, 'they drive on');
});

/** The lists of who is on which piece, made anew, as the older code does it at every step. */
const fresh = (f: any) => {
  const all = new Map<any, [any, number][]>(), put = (P: any, c: any, s: number) => void (all.get(P) ?? all.set(P, []).get(P)!).push([c, s]);
  for (const c of [...f.cars, ...f.guests]) { let s = c.s; put(c.route[c.i], c, s); for (let i = c.i - 1; i >= 0 && s < c.len / 2 + 0.5; i--) (s += c.route[i].len), put(c.route[i], c, s); }
  return all;
};
/** Is what `Fleet` has kept from the steps before the same? */
const holds = (f: any) => {
  const all = fresh(f), ways = new Map<number, number>();
  for (const P of new Set([...f.pieces.values(), ...all.keys()])) {
    const is = P.cars.map((c: any, q: number) => [c, P.on[q]]), want = all.get(P) ?? [];
    assert.ok(is.length === want.length && want.every(([c, s], q) => is[q][0] === c && Object.is(is[q][1], s)), `step ${f.beat}, ${P.key}: ${is.map(([c, s]: any) => `${c.n} at ${s}`)} instead of ${want.map(([c, s]) => `${c.n} at ${s}`)}`);
    if (is.length && !P.lane) ways.set(P.node, (ways.get(P.node) ?? 0) + 1), assert.ok(f.bends[P.node].includes(P), P.key);
  }
  f.bends.forEach((l: any[] | null, node: number) => assert.equal(l?.length ?? 0, ways.get(node) ?? 0, `junction ${node}`));
};
const knows = (f: any) => f.cars.forEach((c: any, k: number) => {
  const { T, rows } = f.kept, r = rows[k], a = new Float64Array(WIDTH);
  for (const [name, at, is] of [['x', X, c.x], ['z', Z, c.z], ['v', V, c.v], ['side', SIDE, c.side], ['halt', HALT, c.halt], ['fed', FED, c.fed], ['pd', PD, c.pd ?? NaN]] as const) assert.ok(Object.is(T[r + at], is), `step ${f.beat}, ${name} of car ${c.n}: ${T[r + at]} instead of ${is}`);
  if (T[r + NEWS]) return; // it is not taken from there
  line(c, a, 0), assert.deepEqual(f.kept.lines.slice((r / ROW) * WIDTH, (r / ROW + 1) * WIDTH), a, `step ${f.beat}, the line of car ${c.n}`);
});

for (const [when, seed, hour] of [['in the evening', 2, START], ['in the rain', 3, rainy()], ['at night', 4, Date.UTC(2026, 11, 29, 22)]] as const) test(`one thread has the same cars with either code and tells every page the same, ${when}`, { timeout: 300_000 }, async () => {
  const STEPS = 250, going = drivers(20), was: string[] = [];
  for (const quick of [false, true]) {
    Math.random = row(seed);
    let s = new Streets(ready(streets()) as any, () => {}), jumps = row(seed + 50);
    const spied = (s: Streets) => {
      const f = s.flow as any, { detour, step } = f;
      let inside = false;
      f.quick = quick, (f.step = (...all: unknown[]) => { (inside = true), step.apply(f, all), (inside = false); });
      if (quick) f.detour = () => { if (inside) holds(f); detour.call(f); }; // the first thing in a step for which the lists have to be there
      return s;
    };
    spied(s);
    for (let k = 1; k <= STEPS; k++) {
      const all = going(k / 10 + 40 * Math.floor(k / 120)).filter((_, i) => (k + 13 * i) % 200 > 30), now = hour + k * 100; // from time to time one leaves, and all of them are somewhere else
      for (const d of all) {
        d.horn = jumps() < 0.05;
        if (jumps() < 0.1) s.walk(d.id, [[d.x + 20 * Math.cos(d.h), d.z + 20 * Math.sin(d.h), 1, 1.2]]);
        const hit = jumps() < 0.1 && (s.flow.cars as any[]).find((c) => Math.hypot(c.x - d.x, c.z - d.z) < 9);
        if (hit) s.hit(d.id, hit.id);
      }
      if (k % 40 === 0) s.tail(all[0].id, k, 60);
      s.tick(now, all);
      let said = '';
      await s.tell(all.map((d) => d.id), (id, b) => void (said += id + Buffer.from(b).toString('base64')));
      const is = said + JSON.stringify((s.flow.cars as any[]).map((c) => [c.n, c.id, c.x, c.z, c.h, c.v, c.a, c.s, c.side, c.halt, c.stuck, c.pass, c.route[c.i].key, c.boxes?.map((b: any) => b[1].key)]));
      if (!quick) was[k] = is;
      else knows(s.flow), assert.ok(is === was[k], `step ${k} is not the same`);
      if (k === 160) { const saved = JSON.parse(JSON.stringify(s.save())); assert.ok(saved.cars.length > 100, `${saved.cars.length} cars`), (was[0] ??= JSON.stringify(saved)), assert.equal(JSON.stringify(saved), was[0]), (s = spied(new Streets(ready(streets()) as any, () => {}))), s.load(saved); }
    }
  }
});
