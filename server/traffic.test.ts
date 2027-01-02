import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { apart, fromBits, liftAt, onLevel } from '../src/game/decks.js';
import { BUS, Flow, LENS } from '../src/game/flow.js';
import { FROM, LINES } from '../src/game/lines.js';
import { ready } from '../src/game/ready.js';
import { DECK, LIT, pack, REACH, unpack } from '../src/game/wire.js';
import { crossing, type Driver, Streets, streets } from './traffic';

// the same run every time, also of one test alone: by chance one run in some hundreds failed, and stopped a release (26 December)
let seed = 1;
beforeEach(() => ((seed = 1), (Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647)));

const nav = ready(streets());
const at = (x: number, z: number) => nav.nearest(x, z, 400, (e: { main: boolean; cls: number }) => e.main && e.cls < 4)!;
const driver = (id: string, x: number, z: number, o: Partial<Driver> = {}): Driver => ({ id, ...(({ x, z }) => ({ x, z }))(at(x, z)), h: 0, v: 0, here: true, ...o });
/** A page that only listens. */
function page() {
  const cars = new Map<number, { x: number; z: number; v: number; kind: number; look: number; lit?: number }>();
  let bytes = 0;
  return {
    cars,
    get bytes() { return bytes; },
    hear(b: Uint8Array | null) {
      if (!b) return;
      bytes += b.length;
      const { gone, fresh, moved } = unpack(b.buffer as ArrayBuffer);
      for (const id of gone) assert.ok(cars.delete(id), 'gone, but never there');
      for (const f of fresh) assert.ok(!cars.has(f.id), 'twice'), cars.set(f.id, { ...f, x: NaN, z: NaN, v: 0 });
      for (const m of moved) assert.ok(cars.has(m.id), 'moves, but never came'), Object.assign(cars.get(m.id)!, m);
    },
  };
}
function run(drivers: Driver[], secs: number, each?: (s: Streets, now: number) => void) {
  const said: [string, any][] = [], s = new Streets(nav, (id, m) => said.push([id, m])), pages = drivers.map(page);
  let now = Date.UTC(2026, 0, 1, 19);
  const go = (secs: number) => { for (let k = 0; k < secs * 10; k++) s.tick((now += 100), drivers), drivers.forEach((d, i) => pages[i].hear(s.frame(d.id))), each?.(s, now); };
  go(secs);
  return { s, pages, said, go };
}

test('the wire loses nothing that anybody would see', () => {
  const moved = [{ id: 65535, x: -1203.337, z: 88.012, h: -3.1, v: 13.84, lit: 5 }, { id: 0, x: -900.5, z: 400, h: 2, v: 0, lit: 0 }], r = unpack(pack(1.7e12 + 5, -1100.4, 100, [7, 9], [{ id: 3, kind: 4, look: 1001 }], moved).buffer as ArrayBuffer);
  assert.deepEqual([r.now, r.gone, r.fresh], [1.7e12 + 5, [7, 9], [{ id: 3, kind: 4, look: 1001 }]]);
  r.moved.forEach((m: any, i: number) => assert.ok(m.id === moved[i].id && m.lit === moved[i].lit && Math.hypot(m.x - moved[i].x, m.z - moved[i].z) < 0.02 && Math.abs(m.h - moved[i].h) < 0.001 && Math.abs(m.v - moved[i].v) <= 0.05));
});
test('a bus reaches a page of today as a bus, and an older one as something it can draw', () => {
  const b = pack(0, 0, 0, [], [{ id: 1, kind: BUS, look: 37 }, { id: 2, kind: LENS.length + 3, look: 5 }, { id: 3, kind: 3, look: 999 }], []);
  assert.deepEqual(unpack(b.buffer as ArrayBuffer).fresh.map((c: any) => [c.kind, c.look]), [[BUS, 37], [2, 5], [3, 999]]); // the second does not exist yet
  assert.deepEqual([0, 1, 2].map((i) => b[24 + i * 5 + 2] <= 4), [true, true, true]); // what a page from before the buses reads
});
test('rather fewer cars than late ones', () => {
  const s: any = new Streets(nav), work = (ms: number, ticks: number) => { for (let k = 0; k < ticks; k++) (s.spent = ms), s.spare(); return s.flow.thin; };
  assert.equal(work(20, 600), 1);
  const less = work(90, 200), least = work(90, 3000);
  assert.ok(less < 1 && less > 0.6 && least > 0.4 && least < 0.5, `${less}, ${least}`); // little by little, and never none
  assert.equal(work(10, 2000), 1);
  const soon = work(130, 200);
  assert.ok(soon < less - 0.25 && soon >= 0.45, `${soon}`); // when it is late all the time there is no time for that
  assert.equal(work(10, 2000), 1);
  const count = (thin: number) => { const { s } = run([driver('a', 73, 40)], 5, (s) => (s.flow.thin = thin)); return s.flow.cars.length; };
  const all = (thin: number) => [1, 2, 3, 4, 5].reduce((n) => n + count(thin), 0); // one street alone has from 106 to 133 cars, by chance: too few for the line below 1 time in 36
  assert.ok(all(0.4) < all(1) * 0.75); // over 40 runs each it is 0.68 to 0.70 of them, so that a bound of 0.7 failed or not by which numbers came up
});
test('with many drivers all over the city each of them hears of every car around them', () => {
  const all = [[73, 40], [130, 60], [-610, -984], [150, 2050], [-2000, -900], [900, -2500], [73, -1500]].map(([x, z], i) => driver('abcdefg'[i], x, z)), { s, pages, go } = run(all, 20), before = new Set((s.flow.cars as any[]).map((c) => c.id));
  go(0.4);
  const cars = s.flow.cars as any[], off = (c: any, d: Driver) => Math.hypot(c.x - d.x, c.z - d.z);
  for (const [i, d] of all.entries()) {
    // one that is far away is heard of when its turn comes, within four beats; one that is close at once
    const near = cars.filter((c) => { const far = Math.max(Math.abs(c.x - d.x), Math.abs(c.z - d.z)); return far < 130 || (far < REACH - 15 && before.has(c.id)); });
    assert.ok(cars.filter((c) => off(c, d) < 130).every((c) => before.has(c.id) || pages[i].cars.has(c.id)), 'a new one close by that the page has not heard of');
    assert.ok(near.length > 20 && near.every((c) => pages[i].cars.has(c.id)), `${d.id} does not hear of all ${near.length}`);
  }
  assert.ok(cars.every((c) => all.some((d) => off(c, d) < REACH)), 'a car that nobody is near');
});
test('a page that drives fast, and one that misses beats, lose no car that is still around them', () => {
  const fast = driver('a', -610, -984), slow = driver('b', 73, 40), s = new Streets(nav), known = [new Set<number>(), new Set<number>()];
  let now = Date.UTC(2026, 0, 1, 19), lost = 0, heard = 0;
  for (let k = 0; k < 400; k++) {
    if (k > 100) fast.x += 2.5, (fast.v = 25); // 90 km/h through whatever is there: only what it is told matters here
    s.tick((now += 100), [fast, slow]);
    const cars = new Map((s.flow.cars as any[]).map((c) => [c.id, c]));
    for (const [i, d] of [fast, slow].entries()) {
      if (i && k % 7 > 3) continue; // its line is slow: three beats in seven it hears nothing
      const { gone, fresh } = unpack(s.frame(d.id)!.buffer as ArrayBuffer);
      for (const f of fresh) known[i].add(f.id), heard++;
      for (const id of gone) {
        const c = cars.get(id);
        known[i].delete(id);
        if (c && Math.max(Math.abs(c.x - d.x), Math.abs(c.z - d.z)) < REACH - 30) lost++;
      }
    }
    if (k % 50 === 49) for (const [i, d] of [fast, slow].entries()) for (const c of cars.values()) if (Math.max(Math.abs(c.x - d.x), Math.abs(c.z - d.z)) < 130) assert.ok(known[i].has(c.id) || i === 1, 'a car close by that the page does not know');
  }
  assert.ok(heard > 300 && lost === 0, `${lost} of ${heard} were taken away while they were still there`);
});

test('street pieces nobody drives on are thrown away, but not looked for at every step', () => {
  const { s, go } = run([driver('a', 73, 40)], 5), flow: any = s.flow, keep = new Set(flow.cars.flatMap((c: any) => c.route));
  let looked = 0;
  flow.many = 1;
  const drop = flow.pieces.delete;
  flow.pieces.delete = function (k: string) { looked++; return drop.call(this, k); };
  go(0.1);
  assert.ok(looked > 0 && flow.pieces.size < keep.size * 1.5 && flow.many > flow.pieces.size);
  looked = 0, go(1);
  assert.equal(looked, 0);
});
test('two who are side by side see the same cars in the same places', () => {
  const { s, pages: [a, b] } = run([driver('a', 73, 40), driver('b', 130, 60)], 30);
  const both = [...a.cars].filter(([id]) => b.cars.has(id));
  assert.ok(a.cars.size > 50 && both.length > a.cars.size * 0.8, `${both.length} of ${a.cars.size}`);
  for (const [id, c] of both) {
    const o = b.cars.get(id)!;
    assert.ok(Math.hypot(c.x - o.x, c.z - o.z) < 5 && c.kind === o.kind && c.look === o.look);
  }
  for (const c of s.flow.cars as any[]) { const o = a.cars.get(c.id); if (o) assert.ok(Math.hypot(c.x - o.x, c.z - o.z) < 6); }
  assert.ok(a.bytes / 30 < 12_000, `${Math.round(a.bytes / 30)} bytes a second`);
});
test('a cab that stands in a lane is in the way for everybody', () => {
  let inside = 0, near = 0;
  run([driver('a', 73, 40)], 60, (s) => {
    const p = s.pages.get('a')!, d = Math.min(...(s.flow.cars as any[]).map((c) => Math.hypot(c.x - p.x, c.z - p.z)));
    if (d < 1.4) inside++;
    if (d < 15) near++;
  });
  assert.ok(near > 50 && inside < 30, `somebody near for ${near / 10} s, in the middle of it for ${inside / 10} s`); // going round it they may brush it
});
const HAZARD = LIT.left | LIT.right;
/** Somebody has stopped at the kerb near this driver, and no other car honks at them. */
function halted(d: Driver) {
  const r = run([d], 5, (s) => s.flow.cars.forEach((c: any) => (c.temper = 1e9))), flow = r.s.flow as any;
  for (let k = 0; k < 90 && !flow.halts.some((c: any) => c.halt === 2); k++) (r.s.pages.get(d.id) as any).rest = Math.min((r.s.pages.get(d.id) as any).rest, flow.halts.length ? 99 : 0), (d.h = k / 4), r.go(1); // looks around, it is always somebody ahead
  const c = flow.halts.find((c: any) => c.halt === 2);
  assert.ok(c, 'nobody has stopped');
  return { ...r, c, flow };
}
/** It is on its way. That may take a while: somebody drives past, or stands in front of it at a red light. */
function leaves(c: any, go: (secs: number) => void) {
  const { x, z } = c, way = () => Math.hypot(c.x - x, c.z - z);
  assert.equal(c.halt, 3);
  for (let k = 0; k < 90 && way() <= 5; k++) go(1);
  assert.ok(c.halt === 0 && way() > 5, `${way().toFixed(1)} m away`);
}
test('who stands at the kerb blinks for everybody, and goes when somebody behind honks three times', () => {
  const d = driver('a', 73, 40, { horn: false }), { c, go, pages: [page] } = halted(d), lit = () => page.cars.get(c.id)?.lit;
  const honk = (secs = 0.2) => ((d.horn = true), go(secs), (d.horn = false), go(0.6)), behind = (m: number) => Object.assign(d, { x: c.x - Math.cos(c.h) * m, z: c.z - Math.sin(c.h) * m, h: c.h, v: 0 });
  behind(45), (c.left = 80), go(1);
  assert.ok(lit() === HAZARD && c.v === 0);
  honk(), honk(), honk(), honk();
  assert.equal(lit(), HAZARD, 'that was too far away');
  behind(11), go(1), honk(), go(2);
  assert.equal(lit(), HAZARD, 'once is not enough');
  go(8), honk(9), go(8);
  assert.equal(lit(), HAZARD, 'nor is once for a long time');
  honk(), honk(), honk();
  assert.equal(lit(), LIT.left);
  leaves(c, go);
  assert.notEqual(lit(), HAZARD);
});
test('it goes for somebody who honks right at its bumper too', () => {
  const d = driver('a', 73, 40, { horn: false }), { c, go } = halted(d), { x, z } = c, far = c.len / 2 + 2.3 + 0.1;
  Object.assign(d, { x: x - Math.cos(c.h) * far, z: z - Math.sin(c.h) * far, h: c.h, v: 0 }), (c.left = 80), go(1);
  for (let k = 0; k < 3; k++) (d.horn = true), go(0.2), (d.horn = false), go(0.6);
  leaves(c, go);
});
test('two drivers can honk somebody away together', () => {
  const d = driver('a', 73, 40, { horn: false }), { s, c, go } = halted(d);
  Object.assign(d, { x: c.x - Math.cos(c.h) * 11, z: c.z - Math.sin(c.h) * 11, h: c.h }), (c.left = 80), go(1);
  s.flow.honk({ x: c.x - Math.cos(c.h) * 20, z: c.z - Math.sin(c.h) * 20, h: c.h });
  for (let k = 0; k < 2; k++) (d.horn = true), go(0.2), (d.horn = false), go(0.4);
  assert.equal(c.halt, 3);
});
test('they stop only where they may, never two together, leave by themselves, and nobody waits behind them for ever', { timeout: 120_000 }, () => {
  let stops = 0, passed = 0;
  for (const [x, z] of [[73, 40], [1160, -1387], [600, -2300], [-114, -483]]) {
    const since = new Map<any, number>(), round = new Set(), warned = new Map<any, number>();
    let k = 0;
    const d = driver('a', x, z);
    run([d], 260, (s) => {
      const flow = s.flow as any, p = s.pages.get('a') as any;
      d.h = ++k / 40;
      if (k % 400 === 0) p.rest = 0;
      const now = flow.halts.filter((c: any) => c.halt === 2);
      for (const c of flow.halts) if (c.halt === 1 && c.blink === 2 && !warned.has(c)) warned.set(c, k);
      for (const c of since.keys()) if (!now.includes(c)) since.delete(c);
      now.forEach((c: any, i: number) => {
        if (!since.has(c)) {
          const P = c.route[c.i], { own, n } = flow.lanes(P.e, P.dir);
          since.set(c, k), stops++;
          assert.ok(k - warned.get(c)! > 20, `its hazard lights went on ${(k - warned.get(c)!) / 10} s before it stood`), warned.delete(c);
          assert.ok(P.lane && c.s > 14 && (P.sig?.s ?? P.len) - c.s > 24 && own < 0 && P.k === n - 1 && (c.kind < 3 || c.kind === 5), `stops at ${c.s.toFixed(0)} of ${P.len.toFixed(0)} m`);
        }
        assert.ok(k - since.get(c)! < 920, `has been there for ${(k - since.get(c)!) / 10} s`);
        for (let q = 0; q < i; q++) assert.ok(Math.hypot(c.x - now[q].x, c.z - now[q].z) > 180, 'two of them close together');
      });
      for (const c of flow.cars) {
        if (c.round?.halt && c.pass !== null) round.add(c);
        if (c.why === 'cab' && c.stuck > 60) assert.ok(Math.hypot(c.x - p.x, c.z - p.z) < 25, 'has waited for a minute');
      }
    });
    passed += round.size;
  }
  assert.ok(stops > 5 && passed > 1, `${stops} stops, ${passed} went round`);
});
test('a tram waits for a cab on its tracks, and only then the city has something to say about it', () => {
  const T = nav.trams, t0 = Date.UTC(2026, 0, 1, 19) / 1000, a = T.at(t0).find((o: any) => o.line === 1 && o.v > 3 && o.s < 3500), [x, z, tx, tz] = T.lines[1].rail.at(a.s + 160), d = driver('a', 73, 40);
  Object.assign(d, { x, z, h: Math.atan2(tz, tx) + 1.5 });
  let said = 0, stood = 0, last = 0;
  const { s, go } = run([d], 33, (s, now) => {
    const list = s.trams((last = now)), o = T.at(now / 1000).find((o: any) => o.id === a.id);
    said += list?.some(([id]) => id === a.id) ? 1 : 0;
    stood += o.v === 0 && !o.stop ? 1 : 0;
    assert.ok(d.x !== x || o.s < a.s + 160 - 0.8, 'it did not wait');
  });
  for (let k = 0; k < 60 && stood <= 50; k++) go(1); // a car on the tracks may have held it up before it got here
  assert.ok(said > 100 && stood > 50, `late for ${said / 10} s, stands for ${stood / 10} s`);
  Object.assign(d, { x: at(73, 40).x, z: at(73, 40).z }), go(300);
  assert.equal(s.trams(last), undefined);
});
test('nobody stands inside a cab that has just been given out', () => {
  const d = driver('a', 73, 40, { here: false }), { s, go } = run([d], 15);
  const c = (s.flow.cars as any[]).filter((c) => Math.hypot(c.x - d.x, c.z - d.z) < 100)[0];
  Object.assign(d, { x: c.x + 1, z: c.z, h: c.h, here: true });
  go(0.1);
  assert.ok(!s.flow.cars.includes(c));
});
test('cars stop for somebody on a zebra whom only one page knows about', () => {
  const { s, go } = run([driver('a', 73, 40)], 20), p = s.pages.get('a')!, cars = s.flow.cars as any[];
  const c = cars.filter((c) => c.v > 5 && c.kind < 3 && Math.hypot(c.x - p.x, c.z - p.z) < 60).map((c) => ({ c, to: s.flow.along(c, 24, [0, 0, 0, 0]) })).filter(({ c, to }) => cars.every((o) => o === c || Math.hypot(o.x - to[0], o.z - to[1]) > 20)).sort((a, b) => b.c.v - a.c.v)[0]; // nobody else is too close to stop
  if (!c) return;
  const [x, z] = c.to;
  Object.assign(p, { x, z }), (p.here = false);
  let nearest = 1e9; // it may have to go round a cab at the kerb first, and is still coming after seven seconds
  for (let k = 0; k < 250 && (k < 70 || c.c.v >= 2); k++) (s.pages.get('a')!.walkers = [{ x, z, h: 0, v: 0, on: true, from: [x, z, 0] }]), (s.pages.get('a')!.walked = 1e15), go(0.1), (nearest = Math.min(nearest, ...cars.map((o) => Math.hypot(o.x - x, o.z - z))));
  assert.ok(nearest > 1.6 && c.c.v < 2, `${nearest.toFixed(1)} m, ${c.c.v.toFixed(1)} m/s`);
});
test('cars wait for whoever crosses the road, but not for ever for somebody who stands on it', () => {
  const p = { x: 0, z: 0, walkers: [] as ReturnType<typeof crossing> }, hear = (now: number, ...at: [number, number][]) => (p.walkers = crossing(p, at.map(([x, z]) => [x, z, 0, 1]), now)).map((w) => w.on);
  const on = Array.from({ length: 241 }, (_, k) => hear(k * 250, [5 + (k % 2) * 0.3, 2], [0, (k * 0.3) % 12])); // one shuffles about beside a parked cab, and others walk over one after the other
  assert.ok(on.slice(0, 170).every(([a]) => a), 'held up for a while');
  assert.ok(on.slice(190).every(([a]) => !a), 'stuck');
  assert.ok(on.every(([, b]) => b), 'who walks counts all the time');
  assert.deepEqual(hear(61_000, [0, 30]), [true], 'somebody else, somewhere else');
  p.walkers = [{ x: 5, z: 2, h: 0, v: 0, on: true }] as never; // as a city before this one hands them over
  assert.deepEqual(hear(62_000, [5, 2]), [true]);
});
test('whoever runs into a car stops it, but only from close by', () => {
  const { s } = run([driver('a', 73, 40)], 20), p = s.pages.get('a')!, cars = s.flow.cars as any[];
  const far = cars.find((c) => Math.hypot(c.x - p.x, c.z - p.z) > 60 && c.v > 3);
  s.hit('a', far.id);
  assert.equal(far.struck > 0, false);
  Object.assign(p, { x: far.x + 4, z: far.z });
  s.hit('a', far.id);
  assert.equal(far.struck, 2.5);
});
test('nothing comes out of thin air before the eyes of another driver', () => {
  const ds = [driver('a', 73, 40), driver('b', 400, 300)], known = new Set<unknown>();
  let n = 0;
  run(ds, 40, (s, now) => {
    for (const c of s.flow.cars as any[]) if (!known.has(c)) {
      known.add(c);
      if (now - Date.UTC(2026, 0, 1, 19) < 500) continue;
      n++;
      assert.ok(!s.flow.watched(c.x, c.z) || Math.min(...ds.map((d) => Math.hypot(d.x - c.x, d.z - c.z))) > 60, 'appeared in plain sight');
    }
  });
  assert.ok(n > 5);
});
test('when everybody has gone home the streets are empty, and somebody new finds them full', () => {
  const ds = [driver('a', 73, 40)], { s, go } = run(ds, 5);
  ds.length = 0;
  go(1);
  assert.equal(s.pages.size, 0);
  const b = driver('b', 73, 40);
  s.tick(Date.UTC(2026, 0, 1, 20), [b]);
  assert.ok(s.flow.cars.length > 40);
});
test('the black saloon follows, and is reported to the one who asked', () => {
  const d = driver('a', 73, 40), { s, said, pages: [page], go } = run([d], 1);
  s.tail('a', 1, 62);
  assert.deepEqual(said.pop(), ['a', { t: 'tail', n: 1, gone: true }], 'nobody has been anywhere yet');
  // round the block, by the lanes
  const own = new Flow(nav, 0), hit = at(73, 40), car = own.make(own.lane(hit.e, 1, 0), 0, {}) as any;
  own.plan(car);
  const drive = (secs: number) => { for (let k = 0; k < secs * 10; k++) {
    car.s += 0.7;
    while (car.s >= car.route[car.i].len) car.s -= car.route[car.i++].len;
    own.plan(car), own.pose(car), Object.assign(d, { x: car.x, z: car.z, h: car.h, v: 7 }), go(0.1);
  } };
  drive(40);
  let n = 1;
  for (; n < 30 && !said.some(([, m]) => m.car !== undefined); drive(1)) s.tail('a', ++n, 62);
  const told = said.filter(([, m]) => m.car !== undefined).pop()![1];
  assert.equal(page.cars.get(told.car)?.look, 1001);
  drive(15);
  s.dismiss('a');
  drive(1);
  assert.ok((s.flow.cars as any[]).filter((c) => c.look === 1001).every((c) => !c.tail));
});
test('two who meet in Glyfada have the same cars around them', () => {
  const { pages: [a, b] } = run([driver('a', 1712, 12628), driver('b', 1650, 12700)], 20), same = [...a.cars.keys()].filter((id) => b.cars.has(id));
  assert.ok(a.cars.size > 15 && same.length > 10, `${a.cars.size} cars, ${same.length} of them for both`);
});
test('in the south everybody reads the same line on a bus, and it is one of those down there', () => {
  const { pages: [a] } = run([driver('a', -7900, 3300)], 60), buses = [...a.cars.values()].filter((c) => c.kind === BUS || c.kind === BUS + 1);
  assert.ok(buses.length > 2, `${buses.length} buses in Piraeus`);
  assert.deepEqual(buses.filter((c) => c.look < FROM || c.look >= FROM + LINES.length), []);
});
test('two drivers, one on a bridge and one under it: each of the cars around them is on the same level for both', () => {
  // Alexioupoleos goes over Vouliagmenis here, and both of them stand right where the two cross
  const [X, Z] = [931, 7706], over = nav.nearest(X, Z, 20, (e: { up?: number[]; main: boolean }) => e.up && e.main && Math.max(...e.up) > 4)!, under = nav.nearest(X, Z, 20, (e: { up?: number[]; main: boolean }) => !e.up && e.main)!;
  const stand = (id: string, { e, s }: any): Driver => { const [x, z, dx, dz] = nav.at(e, s, 1); return { id, x, z, h: Math.atan2(dz, dx), v: 0, here: true }; }, a = stand('a', over), b = stand('b', under);
  let seen = 0, high = 0;
  const { s, pages } = run([a, b], 5), levels = nav.decks;
  const page = new Map<number, any>();
  for (let k = 0; k < 90; k++) {
    s.tick(Date.UTC(2026, 0, 1, 19) + 5000 + (k + 1) * 1000, [a, b]);
    pages.forEach((p, i) => p.hear(s.frame('ab'[i])));
    for (const c of s.flow.cars as any[]) for (const p of pages) {
      const m = p.cars.get(c.id) as any;
      if (!m || Math.hypot(m.x - c.x, m.z - c.z) > 0.1) continue;
      const o = page.get(c.id) ?? page.set(c.id, {}).get(c.id);
      Object.assign(o, { x: m.x, z: m.z, h: m.h, deck: undefined });
      assert.ok(Math.abs(levels.follow(o, fromBits(m.lit >> DECK)) - (c.deck || 0)) < 1.3, `${o.deck} m and not ${c.deck}`);
      seen++, (high += Math.abs(c.deck) > 3 ? 1 : 0);
    }
  }
  const [A, B] = ['a', 'b'].map((id) => (s as any).pages.get(id));
  assert.ok(apart(A, B) && A.deck > 4 && B.deck === 0, `${A.deck} and ${B.deck}`);
  assert.ok(seen > 1000 && high > 50, `${seen} ${high}`);
  assert.ok(onLevel(over.e, a.x, a.z, liftAt(over.e, over.s)));
});

test('two trams that wait for each other where the lines cross get on again, and so do those behind them', () => {
  const T = (nav as any).trams, t0 = Date.UTC(2027, 0, 1) / 1000, flow = { cabs: [], cars: [], around: () => [] };
  // one of line 6 comes down to the sea, and one of line 7 from the other side, each with its front in the way of the other
  const u = (line: number, s: number) => T.lines[line].from + T.lines[line].run.when(s), places = [[2, 3478], [5, 10185]];
  T.load(), (T.clock = t0);
  for (const [line, s] of places) { const on = T.at(t0).filter((a: any) => a.line >> 2 === line >> 2 && a.u > u(line, s)).sort((a: any, b: any) => a.u - b.u)[0]; T.late.set(on.id, { u: u(line, s), rate: 0, held: t0, push: 0 }); }
  const held = () => Math.max(0, ...[...T.late.values()].map((o: any) => (o.held ? T.clock - o.held : 0)));
  let most = 0;
  for (let k = 1; k <= 6000; k++) T.drive(t0 + k / 10, flow), (most = Math.max(most, held()));
  T.load();
  assert.ok(most > 15, `they were in each other's way for ${most} s`);
  assert.ok(most < 90, `one of them has stood for ${most} s`);
});
test('a junction does not hold on to somebody who was next there and has left', () => {
  const { s, go } = run([driver('a', 0, 0), driver('b', 900, -600)], 60), flow = s.flow as any;
  const left = () => [...flow.boxes.values()].filter((b: any) => b.first && !flow.cars.includes(b.first.c) && flow.time - b.first.t > 1).length;
  for (let k = 0; k < 10 && !left(); k++) go(30);
  assert.ok(left() > 0, 'somebody has left who was next');
  flow.many = 0; // as if there were more pieces of street than are kept
  go(0.1);
  assert.equal(left(), 0);
});
