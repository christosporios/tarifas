import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { BLACK, MOTO } from '../src/game/flow.js';
import { ready } from '../src/game/ready.js';
import { unpack } from '../src/game/wire.js';
import { aims, Part } from './quarter';
import { Quarters, quarters, real, steps, threads, together } from './quarters';
import { type Driver, Streets, streets } from './traffic';

const START = Date.UTC(2026, 0, 1, 19), json = <T>(o: T): T => JSON.parse(JSON.stringify(o));
const nav = ready(streets()), navs = [streets(), streets(), streets()].map(ready); // each quarter has a map of its own, as each thread has
const at = (x: number, z: number) => { const { x: a, z: b } = nav.nearest(x, z, 400, (e: { main: boolean; cls: number }) => e.main && e.cls < 4)!; return { x: a, z: b }; };
const driver = (id: string, x: number, z: number): Driver => ({ id, ...at(x, z), h: 0, v: 0, here: true });
const town = [[73, 40], [-610, -984], [150, 2050], [600, -300], [1160, -1387]].map(([x, z], i) => driver('abcde'[i], x, z));
/** What a page knows, which must never be told anything that does not fit. */
function page() {
  const cars = new Map<number, any>();
  return { cars, hear(b: Uint8Array | null) {
    if (!b) return;
    const { gone, fresh, moved } = unpack(b.slice().buffer as ArrayBuffer);
    for (const id of gone) assert.ok(cars.delete(id), 'gone, but never there');
    for (const f of fresh) assert.ok(!cars.has(f.id), 'twice'), cars.set(f.id, { ...f });
    for (const m of moved) assert.ok(cars.has(m.id), 'moves, but never came'), Object.assign(cars.get(m.id)!, m);
  } };
}
const hear = (s: Quarters, drivers: Driver[], pages: ReturnType<typeof page>[]) => s.tell(drivers.map((d) => d.id), (id, b) => pages[drivers.findIndex((d) => d.id === id)].hear(b));
/** So many quarters, one after the other in this thread. */
function city(many: number, drivers: Driver[]) {
  const { all, sheets, crews } = together(navs.slice(0, many)), said: [string, any][] = [], s = new Quarters(nav, crews, sheets, (id, m) => said.push([id, m])), pages = drivers.map(page);
  let now = START;
  const go = async (secs: number, each: () => void = () => {}) => {
    for (let k = 0; k < Math.round(secs * 10); k++) await s.tick((now += 100), drivers), await hear(s, drivers, pages), each();
  };
  return { s, all, said, pages, go, cars: () => all.flatMap((q, at) => (q.flow.cars as any[]).map((c) => Object.assign(c, { at }))) };
}

test('as many quarters as there are processors to spare, and one where there are only two', () => {
  assert.deepEqual([1, 2, 3, 4, 6, 8, 12, 16, 32].map((n) => quarters(n, true, false, n)), [1, 1, 1, 2, 4, 4, 6, 8, 8]);
  assert.deepEqual([1, 2, 3, 4, 6, 8, 12, 16, 32].map((n) => quarters(n, false, false, n)), [1, 1, 1, 1, 1, 2, 3, 4, 4], 'a further city');
  for (const first of [true, false]) assert.deepEqual([1, 2, 3, 4, 6, 8, 12, 16, 32].map((n) => quarters(n, first, true, n / 2)), [1, 1, 1, 2, 4, 6, 8, 8, 14], 'alone on its machine: all but two, and more than eight only on a core each');
});
test('a city alone gets more than eight only where it has the cores, and never fewer than before', () => {
  assert.deepEqual([[8, 4], [8, 8], [16, 8], [16, 0], [16, 16], [32, 16], [96, 48]].map(([n, cores]) => quarters(n, true, true, cores)), [6, 6, 8, 8, 14, 14, 16]);
});
test('two processors that share a core count as one, and only those that we may use', () => {
  const box = (ours: string, sibling: (n: number) => string) => (file: string) => (file === '/proc/self/status' ? `Name:\tnode\nCpus_allowed:\tff\nCpus_allowed_list:\t${ours}\n` : sibling(+/cpu(\d+)/.exec(file)![1]) + '\n');
  const pairs = (n: number) => `${n % 16},${(n % 16) + 16}`;
  assert.deepEqual([real(box('0-31', pairs)), real(box('0-7,16-23', pairs)), real(box('0,2-3', pairs)), real(box('0-7', String))], [16, 8, 3, 8]);
  assert.equal(real(() => { throw new Error('ENOENT'); }), 0);
});

test('three quarters: every car is there once, goes over the borders without a jump and without waiting, and the pages notice nothing', { timeout: 180_000 }, async () => {
  const { s, all, go, cars, pages } = city(3, town), was = new Map<number, any>(), whose = new Map<number, number>(), waited = new Map<number, number>();
  const many: number[] = [], alone: number[] = [], usual = (l: number[]) => l.sort((a, b) => a - b)[l.length >> 1]; // once in a hundred minutes a street jams, and for a while there are more
  let over = 0;
  await go(1); // the very first step is a long one
  await go(60, () => {
    (s as any).thin = 1; // or on a slow machine the streets become emptier, and here not as much as with the one below
    const told = (s as any).cars as any[], now = cars();
    for (const all of [told, now]) assert.equal(new Set(all.map((c) => c.n)).size, all.length, 'somebody is there twice');
    for (const c of now) {
      const P = c.route[c.i], { e, dir } = P.lane ? P : P.from, w = was.get(c.n), t = (s as any).seen.get(c.n);
      assert.ok(((all[c.at].flow as any).part as Part).mine(e as never, dir) || c.boxes?.length, 'it is in the wrong quarter');
      if (w && whose.get(c.n) !== c.at) over++, assert.ok(Math.hypot(w.x - t.x, w.z - t.z) < Math.max(w.v, t.v, 1) * 0.45 + 2.5, `it has jumped from ${w.x}, ${w.z} to ${t.x}, ${t.z}`);
      const n = c.v < 0.5 && !c.halt && c.why === 'junction border' ? (waited.get(c.n) || 0) + 1 : 0; // a bus at its stop keeps the reason that it had before
      waited.set(c.n, n), whose.set(c.n, c.at), assert.ok(n < 50, `nobody lets it over the border at ${s.borders.map(Math.round)}: ${JSON.stringify({ x: c.x, z: c.z, s: c.s, len: c.len, kind: c.kind, turn: !P.lane, street: P.len, boxes: c.boxes?.map(([b]: [number]) => b), node: c.route[c.i + (P.lane ? 1 : 0)]?.node, quarter: c.at })}`); // seen once, on 27 December, and not again in 140 tries
    }
    many.push(now.length), was.clear();
    for (const { n, x, z, v } of told) was.set(n, { x, z, v });
  });
  assert.ok(over > 20, `${over} went over a border`);
  assert.ok(all.every((q) => q.flow.cars.length > 40) && all.reduce((n, q) => n + q.flow.guests.length, 0) > 60, all.map((q) => `${q.flow.cars.length} and ${q.flow.guests.length} guests`).join(', '));
  const one = new Streets(nav);
  (one as any).spare = () => {};
  for (let k = 1; k <= 300; k++) one.tick(START + k * 100, town), alone.push(one.flow.cars.length);
  assert.ok(Math.abs(usual(many) / usual(alone) - 1) < 0.15, `${usual(many)} cars, and ${usual(alone)} where one drives them all`);
  for (const [i, p] of pages.entries()) assert.ok([...p.cars.values()].filter((c) => Math.hypot(c.x - town[i].x, c.z - town[i].z) < 250).length > 15);
});

test('a quarter tidies its cars, and nobody notices: each is there as before, where it was, and none leaves the street for it', { timeout: 180_000 }, async () => {
  const { s, all, go, cars, pages } = city(3, town), state = () => new Map(cars().map(({ n, x, z, v, kind, halt, stuck, clear, at, end }) => [n, { x, z, v, kind, halt, stuck, clear, at, end }]));
  await go(20);
  for (let k = 0; k < 5; k++) {
    const was = state(), sheets = (s as any).sheets.map((q: any) => { const l: number[] = []; q.read((s as any).beat, (a: Float64Array, o: number) => l.push(...a.slice(o, o + 27))); return l; }), trails = all.map((q) => [...q.pages].map(([id, p]: any) => [id, p.trail.taken.length, p.trail.tails.size, p.round.wait, !!p.round.truck])), told = pages.map((p) => p.cars.size), { born, many, beat } = all[1].flow as any;
    for (const q of all) q.tidy();
    const is = state();
    assert.equal(is.size, was.size, 'one has got lost');
    for (const [n, c] of is) {
      const o = was.get(n)!, { x, z, ...rest } = c, { x: a, z: b, ...before } = o;
      assert.ok(Math.hypot(x - a, z - b) < 0.05, `it has moved by ${Math.hypot(x - a, z - b)}`), assert.deepEqual(rest, before);
    }
    assert.deepEqual(all.map((q) => [...q.pages].map(([id, p]: any) => [id, p.trail.taken.length, p.trail.tails.size, p.round.wait, !!p.round.truck])), trails);
    assert.deepEqual((s as any).sheets.map((q: any) => { const l: number[] = []; q.read((s as any).beat, (a: Float64Array, o: number) => l.push(...a.slice(o, o + 27))); return l; }), sheets, 'the others may be reading it');
    assert.deepEqual([(all[1].flow as any).born, (all[1].flow as any).many, (all[1].flow as any).beat], [born, many, beat]);
    await go(0.1);
    pages.forEach((p, i) => assert.ok(p.cars.size > told[i] * 0.8, 'a page has to hear of all of them again'));
    await go(3);
  }
});

test('what is asked of the whole city is known before anybody drives there, and the first driver keeps nobody waiting for it', () => {
  const s = new Streets(streets(), () => {}), flow = s.flow as any, asked: string[] = [];
  for (const what of ['opening', 'measure']) { const does = flow[what]; flow[what] = function (...a: unknown[]) { return asked.push(what), does.apply(this, a); }; }
  flow.prepare();
  assert.deepEqual(asked.splice(0).sort(), ['measure', 'measure', 'opening']);
  for (let k = 1; k < 20; k++) s.tick(START + k * 100, town);
  assert.ok(flow.cars.length > 0, 'somebody is in the streets'), assert.deepEqual(asked, [], 'all of it was there already');
});

test('the border moves to whoever has less to do, and takes the cars along', async () => {
  const { s, all, go } = city(2, town), [z] = [s.borders];
  assert.deepEqual(z, []);
  await go(10);
  const [from] = s.borders, n = all[0].flow.cars.length, side = s as unknown as { balance(done: object[], a: number, b: number): void };
  for (let k = 0; k < 200; k++) side.balance([{ spent: 40 }, { spent: 10 }], 0, 0);
  const [to] = s.borders;
  assert.ok(to < from - 300, `from ${from} to ${to}`);
  await go(6);
  assert.ok(all[0].flow.cars.length < n * 0.9 && (all[0].flow.cars as any[]).every((c) => c.boxes?.length || c.z < s.borders[0] + 900), `${all[0].flow.cars.length} of ${n}`);
});

test('whoever stands with the tail in a junction when the border moves past it, and past the next one, gets over to the others', async () => {
  // Βουλιαγμένης, 29 December: it was not out of the junction, so its quarter kept it, and the next junction was no longer theirs, so nobody let it in. It stood there for good, and everybody behind it
  const { s, all, go, cars } = city(2, [{ id: 'a', x: -128, z: 960, h: 0, v: 0, here: false }]), end = (e: any) => nav.at(e, e.len), near = (e: any, x: number, z: number) => e.main && e.cls === 1 && e.one && Math.hypot(end(e)[0] - x, end(e)[1] - z) < 2;
  const i = nav.edges.findIndex((e: any) => near(e, -125, 979)), next = nav.edges.findIndex((e: any) => near(e, -119, 963)), flow = all[0].flow as any; // the second one is hardly longer than a car
  assert.ok(i >= 0 && next >= 0);
  (s as any).balance = () => {};
  await go(1);
  for (const q of all) for (const c of [...q.flow.cars]) (q.flow as any).remove(c);
  s.borders = [1010]; // both junctions are in the north
  let c: any;
  for (let k = 0; k < 20 && !c?.route.some((P: any) => P.lane && P.e.i === next); k++) c && flow.remove(c), (c = flow.make(flow.lane(flow.nav.edges[i], 1, 1), 20, { kind: 0, think: 0, free: true })), flow.plan(c), flow.add(c);
  c.v = 4;
  const { n } = c, it = () => cars().find((o) => o.n === n)!, on = () => it().route[it().i];
  for (let k = 0; k < 100 && !(on().lane && on().e.i === next); k++) await go(0.1);
  assert.ok(on().e?.i === next && it().at === 0 && it().boxes?.length, 'its tail is in the junction');
  const o = it();
  o.v = 0; // it was full beyond the next junction, and nobody had let it in there yet
  o.boxes = o.boxes.filter(([node, T]: any) => T.from.e.i !== next || (flow.boxes.get(node).delete(o), false));
  s.borders = [930];
  await go(30);
  const now = it();
  assert.ok(!now || (now.at === 1 && on().e?.i !== next) || now.z < 930, `it still stands in quarter ${now?.at}, because of ${now?.why}`);
});

test('no car comes out of nothing in a street that belongs to another quarter by now, however far away its end is', async () => {
  // Μικρή Περιμετρική in Patra, 29 December: the border moved past the end of a very long street, and the quarter that had had it went on putting cars there, on top of those that it did not see
  const aim = aims(nav), end = (e: any, dir: number) => aim[e.i * 2 + (dir > 0 ? 1 : 0)], middle = (e: any) => nav.at(e, e.len / 2);
  const [e, dir] = (nav.edges as any[]).filter((e) => e.main && e.cls < 5 && e.len > 100).flatMap((e) => (e.one ? [[e, 1]] : [[e, 1], [e, -1]])).find(([e, dir]) => Math.abs(end(e, dir) - middle(e)[1]) > 1000)!;
  const [x, z] = middle(e), { s, all, go } = city(2, [{ id: 'a', x, z, h: 0, v: 0, here: false }]), who = () => all.map((q) => (q.flow as any).survey(q.pages.get('a')).list.some((o: any) => o.e.i === e.i && o.dir === dir));
  const wants = (k: number) => (all[k].pages.get('a') as any).want > 0, far = 'whose street it is puts cars there, however far the driver is from all its others';
  (s as any).balance = () => {};
  let born = 0;
  for (const q of all) {
    const flow = q.flow as any, { spawn } = flow;
    flow.spawn = (...a: unknown[]) => {
      const came = spawn.apply(flow, a), P = came && flow.cars.at(-1).route[0];
      if (came) born++, assert.ok(flow.mine(P.e, P.dir), `quarter ${q.at} has put a car into a street of the other`);
      return came;
    };
  }
  await go(0.1);
  s.borders = [end(e, dir) - 20]; // it ends in the south
  await go(5);
  assert.deepEqual(who(), [false, true]);
  assert.ok(wants(1), far);
  s.borders = [end(e, dir) + 1]; // now in the north, by a metre
  await go(20);
  s.borders = [end(e, dir) + 40];
  await go(20);
  assert.deepEqual(who(), [true, false]);
  assert.ok(wants(0), far);
  assert.ok(born > 20, `${born} have come`);
});

test('what several quarters leave behind one can go on with, and the other way round', async () => {
  const { s, go } = city(3, town);
  await go(30);
  const was = json(await s.save()), one = new Streets(nav);
  assert.ok(one.load(was));
  const now = (cars: any[]) => new Map(cars.map((c) => [c.id, c])), a = now((s as any).cars), b = now(one.flow.cars as any[]);
  assert.ok(a.size > 100 && !b.has(undefined as never));
  assert.deepEqual([...b.keys()].sort(), [...a.keys()].sort());
  for (const [id, c] of a) assert.ok(Math.hypot(b.get(id).x - c.x, b.get(id).z - c.z) < 0.02 && b.get(id).kind === c.kind && b.get(id).look === c.look, `${id}`);
  for (let k = 1; k < 50; k++) one.tick(was.last + k * 100, town);
  assert.equal(new Set((one.flow.cars as any[]).map((c) => c.n)).size, one.flow.cars.length); // the new ones have numbers of their own
  // and on to two
  const back = json(one.save()), two = city(2, town);
  assert.ok(await two.s.load(back));
  assert.deepEqual([two.s.state.cars, two.cars().length], [back.cars.length, back.cars.length]);
  await two.s.tick(back.last + 100, town);
  const c = now((two.s as any).cars), kept = back.cars.filter((o: any) => c.has(o.id));
  assert.ok(kept.length > back.cars.length * 0.9 && kept.every((o: any) => Math.hypot(c.get(o.id).x - o.x, c.get(o.id).z - o.z) < 8 && c.get(o.id).look === o.look), `${kept.length} of ${back.cars.length}`);
  await two.go(0);
  assert.equal(new Set(two.cars().map((c) => c.n)).size, two.cars().length);
});

test('whoever runs into a car stops it, whichever quarter it is in', async () => {
  const { s, go, cars } = city(3, town);
  await go(10);
  for (const at of [0, 1, 2]) {
    const near = () => town.map((d) => ({ d, c: cars().find((c) => c.at === at && c.kind !== MOTO && c.v > 3 && Math.hypot(c.x - d.x, c.z - d.z) < 90) })).find((o) => o.c); // one that is further from everybody may be taken away in the meantime
    for (let k = 0; k < 60 && !near(); k++) await go(0.5);
    const d = near()!, { x, z } = d.d;
    Object.assign(s.pages.get(d.d.id)!, { x: d.c.x + 3, z: d.c.z });
    const seen = (s as any).seen.get(d.c.n), { v } = d.c;
    s.hit(d.d.id, seen.id);
    await go(1.5);
    const c = [...cars(), ...(s as any).come.flat()].find((c) => c.n === d.c.n); // one that goes over a border just now is with neither of the two
    assert.ok(c.struck > 0 && c.v < Math.max(1, v - 10), `${at}: ${c.struck}, from ${v} to ${c.v}`); // 9 m/s less in a second
    Object.assign(d.d, { x, z });
  }
});

test('the black saloon follows across a border, and the page hears of it all the way', { timeout: 120_000 }, async () => {
  const d = driver('a', 73, 40), { s, all, said, go, cars } = city(2, [d]);
  const side = s as unknown as { balance(): void; borders: number[] };
  side.balance = () => {}; // or on a slow machine the streets become emptier, and the border moves
  await go(1);
  s.tail('a', 1, 62);
  await go(0.2);
  assert.deepEqual(said.splice(0), [['a', { t: 'tail', n: 1, gone: true }]], 'nobody has been anywhere yet');
  const own = (all[0].flow as any), P = own.lane(nav.nearest(73, 40, 400, (e: { main: boolean; cls: number }) => e.main && e.cls < 4)!.e, 1, 0), car = own.make(own.lane(navs[0].edges![P.e.i], 1, 0), 0, {});
  own.plan(car);
  const onTheWay = () => (s as any).come.flatMap((cars: any[], at: number) => cars.map((c) => ({ ...c, at }))); // between two steps a car that changes over is in neither of them
  const black = () => [...cars(), ...onTheWay()].filter((c) => c.look === BLACK && c.tail);
  const drive = (secs: number) => go(secs, () => {
    if (black().some((c) => Math.hypot(c.x - d.x, c.z - d.z) > 90)) return void (d.v = 0); // it has to stop at red lights, and would lose sight of us
    car.s += 0.7;
    while (car.s >= car.route[car.i].len) car.s -= car.route[car.i++].len;
    own.plan(car), own.pose(car), Object.assign(d, { x: car.x, z: car.z, h: car.h, v: 7 });
  });
  await drive(40);
  let n = 1;
  for (; n < 30 && !said.some(([, m]) => m.car !== undefined); await drive(1)) s.tail('a', ++n, 62);
  const { car: id } = said.findLast(([, m]) => m.car !== undefined)![1];
  assert.equal(black().length, 1);
  assert.equal((s as any).seen.get(black()[0].n).id, id);
  // now the other one looks after all of it
  const first = black()[0].at;
  s.borders = [first ? 1e5 : -1e5], said.splice(0);
  for (let k = 0; k < 60 && !cars().some((c) => c.look === BLACK && c.at !== first); k++) await drive(0.5); // it goes as soon as it is out of the junction
  assert.deepEqual(black().map((c) => c.at), [1 - first]);
  const [c] = black(), { hops } = c;
  c.hops = (hops ?? 0) + 5; // as if it had come into other streets. Not counted yet, if you have only just turned: and 5 more than nothing is no number
  await go(0.5);
  assert.ok(said.length && said.every(([, m]) => m.car === id && !m.gone), JSON.stringify({ said, hops: `${hops}, ${c.hops}`, here: cars().includes(c), known: all.map((q) => (q as any).pages.get('a')?.tail?.said) }));
  // it is still the same after a change of city, and goes when it is told to
  const was = json(await s.save()), one = new Streets(nav);
  one.load(was);
  assert.equal((one.pages.get('a')!.tail?.c as any)?.look, BLACK);
  s.dismiss('a');
  await drive(1);
  assert.equal(black().length, 0);
});

test('with a thread for each it is the same', { timeout: 120_000 }, async () => {
  const { crews, sheets } = await threads(2), s = new Quarters(nav, crews, sheets), pages = town.map(page);
  after(() => s.end());
  for (let k = 1; k <= 100; k++) {
    const step = s.tick(START + k * 100, town);
    if (k === 50) assert.equal(await s.tick(START + k * 100, town), false); // the one before is not done yet
    assert.equal(await step, true);
    await hear(s, town, pages);
  }
  assert.ok(pages.every((p) => p.cars.size > 15), pages.map((p) => p.cars.size).join());
  const { busy, step, each, own, pace } = s.since();
  assert.ok(pace! > 0 && pace! < 1000, `from one step to the next: ${pace} ms`);
  assert.ok(s.state.cars > 150 && busy! > 0, `${s.state.cars} cars`);
  const heaps = await s.heaps();
  assert.ok(heaps.length === 2 && heaps.every(([used, held]) => used > 2 ** 20 && held >= used), `each thread says how large its heap is: ${heaps.join(' ')}`);
  assert.ok(each! > 0 && each! <= step! && own! > 0, `a step is as long as the slowest thread: ${step} ms, each of them ${each} on average, and we ourselves ${own}`);
  await assert.rejects(crews[0].ask('take', { was: null as never, borders: [] })); // what goes wrong over there is heard of here
  const was = await s.save();
  assert.equal(was.cars.length, s.state.cars);
  s.end();
});

test('a step that was due while the one before was still at work begins as soon as that one ends, and no step begins for nothing', async () => {
  const began: number[] = [], ends: ((yes: boolean) => void)[] = [];
  let at = 0, working = false, told = 0;
  const tick = (now: number) => {
    if (working) return Promise.resolve(false);
    began.push(now), (working = true);
    return new Promise<boolean>((yes) => ends.push(yes)).finally(() => (working = false));
  };
  const go = steps(tick, () => told++, () => at), turn = () => new Promise((r) => setImmediate(r)), end = async () => (ends.shift()!(true), await turn());
  go((at = 0));
  go((at = 100)), await turn(); // the first is still at work
  assert.deepEqual([began, told], [[0], 0]);
  (at = 105), await end(); // it ends: the one that was due begins now and not at 200, and the pages hear of it
  assert.deepEqual([began, told], [[0, 105], 1]);
  (at = 180), await end(); // this one was done in time, so nothing begins before the next beat
  assert.deepEqual([began, told], [[0, 105], 2]);
  go((at = 200)), await end();
  assert.deepEqual([began, told], [[0, 105, 200], 3]);
  steps(() => undefined, () => told++)(300); // streets without threads have done their step when they return
  assert.equal(told, 4);
});

test('there are as many steps as beats, if one fits into a beat with what comes after it', () => {
  /** Milliseconds from one step to the next, if a step takes so long and so long what this thread does after it, in which it hears of nothing. */
  const pace = (step: number, tell: number) => {
    let at = 0, ends: { at: number; ok: () => void } | null = null, beat = 0;
    const began: number[] = [], tick = () => (began.push(at), { finally: (f: () => void) => ({ then: (g: (yes: boolean) => void) => void (ends = { at: at + step, ok: () => (f(), g(true)) }) }) }) as unknown as Promise<boolean>;
    const go = steps(tick, () => (at += tell), () => at);
    while (at < 60_000) {
      const end = ends as { at: number; ok: () => void } | null;
      if (end && end.at <= beat) (at = Math.max(at, end.at)), (ends = null), end.ok();
      else (at = Math.max(at, beat)), (beat = Math.max(beat + 100, at)), go(at); // as `beats` does it
    }
    return Math.round((began.at(-1)! - began[100]) / (began.length - 101));
  };
  assert.deepEqual([[82, 5], [92, 5], [98, 2], [50, 30], [30, 0]].map(([step, tell]) => pace(step, tell)), [100, 100, 100, 100, 100]);
  assert.equal(pace(120, 5), 125); // what takes longer than a beat follows at once
});

test('the streets become emptier when a step as a whole no longer fits into a beat, and not as long as it does', () => {
  /** How full the streets are after five minutes, if the slowest quarter takes so long and this thread so long before it, after it, and for the pages. */
  const full = (quarter: number, before: number, after: number, told: number) => {
    const s = new Quarters(nav, [{} as never, {} as never], []) as any, done = [quarter, quarter - 10].map((spent) => ({ spent }));
    for (let k = 0; k < 3000; k++) (s.told = told), s.balance(done, before, after);
    return s.thin;
  };
  assert.equal(full(76, 0, 10, 29), 1, 'Athens in the rush hour of 29 December 2026: what the pages are told goes on beside it');
  assert.equal(full(76, 0, 25, 29), 0.45, 'each of the two is done in time, and one after the other they are not');
  assert.equal(full(40, 2, 20, 60), 0.45, 'and this thread alone can have too much to do as well');
  assert.equal(full(80, 0, 0, 0), 0.45, 'or a quarter, as before');
});

test('the pages may be told of a step while the next one is at work, and hear of every car where it was', async () => {
  const { s, pages } = city(3, town);
  let now = START, doing = s.tick(now, town);
  for (let k = 0; k < 300; k++) {
    await doing;
    const were = ((s as any).cars as any[]).map(({ id, x, z }) => ({ id, x, z }));
    const told = hear(s, town, pages);
    doing = s.tick((now += 100), town);
    await told;
    if (k > 20) for (const { id, x, z } of were) for (const [i, d] of town.entries()) if (Math.max(Math.abs(x - d.x), Math.abs(z - d.z)) < 130) {
      const c = pages[i].cars.get(id);
      assert.ok(c && Math.hypot(c.x - x, c.z - z) < 0.3, `${id} is at ${x}, ${z}, and the page has ${JSON.stringify(c)}`);
    }
  }
  await doing;
});
