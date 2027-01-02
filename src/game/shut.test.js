import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ROADS } from '#here';
import { spawn, SPAWNS } from '../../server/spawns';
import { Streets, streets } from '../../server/traffic';
import { dayAt, hourAt, momentOf } from './clock.js';
import { Detour } from './detour.js';
import { Flow, USUAL } from './flow.js';
import { agenda } from './agenda.js';
import { CROWD, MARCHES, MARKETS, plan, Shut } from './shut.js';
import { Way } from './way.js';

const nav = streets(), TODAY = dayAt(Date.UTC(2027, 0, 1, 23, 40)), DAYS = Array.from({ length: 60 }, (_, i) => TODAY + i);
const on = (day, hour, n = nav) => (n.shut.set(momentOf(day, hour)), n.shut);
/** Every street that ever closes, on the first day that it does. */
const all = [...new Map(DAYS.flatMap((day) => { on(day, 12); return nav.shut.today.map((o) => [o.kind + o.n, o]); })).values()].sort((a, b) => (a.kind + a.n < b.kind + b.n ? -1 : 1));

test('every day a market, always in another street than the day before, and three marches on most days but not on all', () => {
  const days = DAYS.map((d) => plan(d).map(([kind, n, cause]) => ({ kind, n, cause }))), of = (kind) => days.map((l) => l.filter((o) => o.kind === kind)), markets = of('market').flat(), marches = of('march').flat();
  assert.equal(markets.length, days.length);
  const many = of('march').map((l) => l.length), without = many.filter((n) => !n).length;
  assert.ok(without > 10 && without < 30 && many.every((n) => !n || n === 3), `${without} days of 60 without`);
  for (let k = 1; k < markets.length; k++) assert.notEqual(markets[k].n, markets[k - 1].n);
  for (let k = 1; k < marches.length; k++) assert.ok(marches[k].n !== marches[k - 1].n && marches[k].cause !== marches[k - 1].cause);
  assert.equal(all.length, MARKETS.length + MARCHES.length, 'some street never has its turn');
  assert.deepEqual(plan(-5).map((p) => p.every((v) => v !== undefined)), plan(-5).map(() => true));
});
test('who has no map hears the same', () => {
  for (const d of DAYS) assert.deepEqual(agenda(d, ROADS), on(d, 0).today.map(({ title, where, shut, open }) => ({ title, where, shut, open })));
});
test('all of it while the sun is up', () => {
  for (const o of all) for (const k of ['shut', 'set', 'open', 'clean']) { const h = hourAt(o[k]); assert.ok(h > 7.2 && h < 19 && dayAt(o[k]) === o.day, `${o.title} ${o.where}, ${k} at ${h}`); }
  for (const h of [0, 5, 7, 17, 19.5, 23]) assert.equal(on(TODAY, h).on.length, 0, `something is closed at ${h}`);
  for (const o of all.filter((o) => o.kind === 'market')) assert.ok(hourAt(o.pack) > 14 && hourAt(o.open) < 15.5 && on(o.day, 11).on.includes(nav.shut.today[0]));
});
test('a march is no longer because the day is, and the next one begins when it is over', () => {
  for (const [ms, many] of [[Date.UTC(2026, 11, 20), 1], [Date.UTC(2027, 0, 1, 23, 40), 3]]) for (let day = dayAt(ms); day < dayAt(ms) + 6; day++) {
    const l = on(day, 3).today.filter((o) => o.kind === 'march');
    assert.ok(!l.length || l.length === many, `${l.length} on a day`);
    for (const [k, o] of l.entries()) assert.ok(Math.abs(o.open - o.shut - 335_000) < 1 && Math.abs(o.done - o.go - 150_000) < 1 && (!k || o.shut > l[k - 1].open - 1), `${o.where}: ${(o.open - o.shut) / 1000} s`);
    assert.equal(new Set(nav.shut.today.map((o) => o.id)).size, nav.shut.today.length);
  }
});
test('the streets are in the map, in one piece, and of the right kind', () => {
  for (const o of all) {
    const { way, len } = o, name = `${o.title} ${o.where}`;
    assert.ok(way.length && len > 170 && len < 530, `${name}: ${Math.round(len)} m`);
    for (let k = 1; k < way.length; k++) assert.equal(way[k].dir > 0 ? way[k].e.a : way[k].e.b, way[k - 1].dir > 0 ? way[k - 1].e.b : way[k - 1].e.a, name);
    for (const n of [o.first, o.last]) assert.ok(nav.nodes[n].deg > 2, `${name} has no way out at one end`);
    for (const { e } of way) {
      assert.ok(!nav.trams?.across(e), `${name}: tracks`);
      assert.ok(o.kind === 'march' ? e.cls === 1 && e.hw > 3.5 : e.cls > 2 && e.hw < 4.5 && !e.bus && !e.wire && !e.kerbside, name);
    }
    assert.ok(Math.hypot(o.mid.x, o.mid.z) < (o.kind === 'march' ? 1300 : 2100) || SPAWNS.some(([, x, z]) => Math.hypot(o.mid.x - x, o.mid.z - z) < 1000), `${name} is far from everybody`);
  }
});
test('a march stays between the two ends, and walks no faster than people do', () => {
  for (const o of all.filter((o) => o.kind === 'march')) {
    assert.equal(o.span(o.set - 1), null);
    let was = o.span(o.set);
    for (let t = o.set; t <= o.open; t += 5000) {
      const [a, b] = o.span(t);
      assert.ok(a > 5 && b < o.len - 5 && Math.abs(b - a - o.tail) < 1e-6 && o.tail > 60 && o.tail <= CROWD && b >= was[1] && b - was[1] < 7, `${o.where}: ${a} to ${b} of ${o.len}`);
      was = [a, b];
    }
    for (const [n, s] of o.nodes) if (s > 0 && s < o.len) { let secs = 0; for (let t = o.set; t < o.open; t += 1000) if (o.over(n, t)) secs++; assert.ok(secs < 110, `a crossing is blocked for ${secs} s`); }
  }
});
test('it does not matter when somebody has come: everybody has the same streets closed', () => {
  // a new one looks for the streets of its day among all there are, 37 000 times here: it gets those with the right names
  const names = new Set([...MARKETS, ...MARCHES].map(([name]) => name)), few = Object.create(nav, { edges: { value: nav.edges.filter((e) => names.has(nav.names[e.name]?.[0])) } });
  const a = new Shut(nav), at = (s) => [...s.edges].map((e) => e.i).join();
  let turns = 0;
  for (let t = momentOf(TODAY, 0); t < momentOf(TODAY + 3, 0); t += 7000) {
    const was = at(a), { turn } = a, b = new Shut(few);
    a.set(t), b.set(t);
    assert.equal(at(a), at(b));
    assert.equal(a.turn > turn, at(a) !== was);
    turns += a.turn - turn;
  }
  assert.ok(turns >= 8 && turns <= 14, `${turns}`);
  const t = a.now;
  a.set(t - 4e6), a.set(momentOf(TODAY, 12)); // a clock that was wrong
  assert.ok(a.on.length);
});
test('the way of a ride goes round a closed street, whoever is in one gets out, and only then anybody is sent another way', () => {
  const way = new Way(nav, [['στο Σύνταγμα', 'Syntagma', 0, 0]]);
  let went = 0;
  for (const o of all) {
    // from before the one end to behind the other, along it as long as it is open
    const [a, b] = [[o.first, o.way[0].e], [o.last, o.way.at(-1).e]].map(([n, e]) => nav.nodes[n].all.filter((q) => q !== e && q.main && q.cls < 5 && q.len > 8 && (!q.one || (n === o.first ? q.b : q.a) === n)).sort((p, q) => p.cls - q.cls)[0]);
    nav.shut.set(o.set);
    if (!a || !b || nav.shut.cut(b, true)) continue; // there is no other way to the bit behind it
    went++;
    const spot = (e) => { const [x, z, dx, dz] = nav.at(e, e.len / 2, 1); return { x, z, h: Math.atan2(dz, dx) }; }, there = { e: b, s: b.len / 2, ...spot(b), px: spot(b).x, pz: spot(b).z, en: '' };
    nav.shut.set(o.shut - 1); // the market of that day may have closed long before
    const usual = way.plan(spot(a), there), closed = usual.legs.some((l) => o.edges.has(l.e));
    nav.shut.set(o.set);
    const now = way.plan(spot(a), there, usual) ?? assert.fail(`${o.where}: no way`), fresh = way.route(way.here(spot(a)), spot(a).h, there), route = nav.route({ e: a, s: a.len / 2 }, spot(a).h, there);
    for (const legs of [now.legs, fresh, ...(nav.shut.cut(a) ? [] : [route.legs])]) assert.ok(!legs.some((l) => o.edges.has(l.e)), `${o.title} ${o.where}: right through it`);
    assert.equal(now.kept, !closed);
    assert.ok(now.back || way.plan(spot(a), there, now).kept, 'it changes its mind again');
    const mid = o.at(o.len / 2), out = way.plan({ x: mid.x, z: mid.z, h: Math.atan2(mid.dz, mid.dx) }, there);
    assert.ok(out && !out.legs.some((l, i) => i && o.edges.has(l.e) && !o.edges.has(out.legs[i - 1].e)), `${o.where}: it goes back in`);
  }
  assert.ok(went > all.length * 0.65, `${went} of ${all.length}`);
});
test('no shift starts in a closed street, or in one that is about to close', () => {
  const s = new Streets(nav);
  for (const day of DAYS.slice(0, 20)) for (const hour of [8, 9, 12, 14]) {
    on(day, hour);
    const free = SPAWNS.filter(([, x, z]) => !s.closed(x, z)), [name, x, z] = spawn([], () => 0, (x, z) => s.closed(x, z));
    assert.ok(free.length > 7 && name === free[0][0] && !nav.shut.has(nav.nearest(x, z, 60, (e) => e.main && e.name).e));
  }
  assert.equal(spawn([], () => 0, (x) => x === SPAWNS[0][1]), SPAWNS[1]);
});

test('a passenger hears of it once: another way, or another place to get off', () => {
  const usual = nav.shut;
  for (const o of all) {
    const said = [], into = o.at(o.len / 2), far = nav.nearest(into.x + 500, into.z - 700, 300, (e) => e.main && e.name && !o.edges.has(e)), [x, z, dx, dz] = nav.at(far.e, far.s, 1);
    const car = { x, z, h: Math.atan2(dz, dx), v: 0 }, dest = { x: into.x, z: into.z, px: into.x, pz: into.z, e: into.e, s: into.s, radius: 34, en: '' };
    const ways = new Way(nav, [['στο Σύνταγμα', 'Syntagma', 0, 0]]), f = { g: { nav, car, hud: { toast: (t) => said.push(t) }, map: { ride() {} } }, level: { pace: 7 }, hail: [{ x: into.x, z: into.z }, { x, z }], state: 'ride', way: (R) => (R.plan = ways.plan(car, R.dest, R.plan)) }, d = new Detour(f);
    (nav.shut = Object.assign(new Shut(nav), { day: o.day, today: [o] })).set(o.shut - 1); // whatever else is closed that day would be heard of as well
    const R = (f.ride = { dest, plan: null, dist: 1000, expect: 200 });
    R.left = R.best = f.way(R).dist;
    d.update(1);
    assert.equal(said.length, 0);
    nav.shut.set(o.shut), d.update(1), d.update(1), nav.shut.set(o.shut + 5000), d.update(1);
    assert.equal(said.length, 1, said.join());
    assert.ok(said[0].startsWith(o.title) && said[0].includes(o.where) && f.hail[0].away && !f.hail[1].away);
    assert.ok(!nav.shut.has(R.dest.e) && !nav.shut.cut(R.dest.e, true) && Math.hypot(R.dest.x - into.x, R.dest.z - into.z) < o.len + 20, `${o.where}: the new place`);
    assert.ok(R.plan.dest === R.dest && !R.plan.legs.slice(1).some((l) => o.edges.has(l.e)) && R.best === R.plan.dist);
  }
  nav.shut = usual;
});

/** The traffic around the middle of a street from a while before it closes. each: after every tick, with all who are in it. */
function drive(o, from, to, each, s = new Streets(nav)) {
  const a = o.at(o.len / 2), b = o.at(0), drivers = [{ id: 'a', x: a.x + 30, z: a.z + 30, h: 0, v: 0, here: false }, { id: 'b', x: b.x - 60, z: b.z - 40, h: 1, v: 0, here: false }];
  for (let t = from; t < to; t += 100) {
    drivers[0].h = t / 3000;
    s.tick(t, drivers);
    each(s.flow.cars.filter((c) => c.route[c.i].lane && o.edges.has(c.route[c.i].e)), t, s);
  }
  return s;
}
const chance = Math.random;
const seeded = (n) => { let seed = n; Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647; };
test('the cars leave before the people come, nobody goes in, and they do not pile up at the ends', { timeout: 240_000 }, () => {
  for (const [k, busy] of [['march4', true], ['march0', true], ['market2', false]]) {
    const among = [];
    for (const day of [0, 1, 2]) for (const seed of [3, 7, 19]) among.push(leaves(k, busy, day, seed));
    // a trolleybus that still stood at its light when the street closed drives out through the first rows, in some of the runs: so it is in main too, and one run alone says nothing
    assert.ok(among.sort((x, y) => x - y)[among.length >> 1] < 200, `${k}: ${among} among the people`);
  }
  Math.random = chance;
});
/** day: the first on which that street closes, the second, and so on. */
function leaves(k, busy, day, seed) {
  seeded(seed);
  const o = DAYS.flatMap((d) => on(d, 0).today.filter((o) => o.kind + o.n === k))[day] ?? all.find((o) => k.startsWith(o.kind)), was = new Set();
  let most = 0, late = 0, over = 0, waiting = 0, n = 0, among = 0;
  const s = drive(o, o.shut - 40_000, o.set + 60_000, (inside, t, { flow }) => {
    if (t < o.shut) return void ((most = Math.max(most, inside.length)), inside.forEach((c) => was.add(c)));
    for (const c of flow.cars) if (!inside.includes(c) && t < o.shut + 200) was.add(c); // on the way in when it closed
    if (t < o.set) return void (n = 0);
    const g = o.span(t);
    if (g) for (const c of inside) { const h = nav.nearest(c.x, c.z, 12, (e) => o.edges.has(e)), i = o.way.findIndex((l) => l.e === h?.e), u = o.from[i] + (o.way[i]?.dir > 0 ? h.s : h?.e.len - h?.s); if (u > g[0] && u < g[1]) among++; }
    if (t > o.set + 20_000) late = Math.max(late, inside.length);
    for (const [node, box] of flow.boxes) if (g && o.over(node, t) && o.over(node, t - 9000)) for (const [c, T] of box) if (T.node === node && !o.edges.has(T.from.e)) over++;
    n++, (waiting += flow.cars.filter((c) => c.v < 0.5 && [...o.nodes.keys()].some((q) => Math.hypot(nav.nodes[q].x - c.x, nav.nodes[q].z - c.z) < 50)).length);
  });
  assert.ok(most >= (busy ? 8 : 0), `${o.where}: only ${most} cars in it when it was open`);
  assert.ok(late < 6 && over < 5, `${o.where}: ${late} still in it, ${over} through the people`);
  assert.ok(waiting / n < 24, `${o.where}: ${waiting / n} waiting at the junctions`);
  assert.ok(s.flow.cars.length > 25, `${s.flow.cars.length} cars left`);
  return among;
}
test('no car comes into being in a closed street, also not in the strip that is filled ahead of somebody who drives fast', { timeout: 120_000 }, () => {
  seeded(5);
  let ahead = 0, born = 0;
  const first = new Flow(nav, USUAL), { e } = nav.nearest(0, 0, 200, (e) => e.main && e.cls < 4);
  first.leads(e, 1), first.reach(e, 1), first.mains(0, 0, 1, 1); // where one can drive on for ever, closed streets or not, and which streets are where: a matter of the map, and worked out once for all 624 of them
  for (const o of all) {
    nav.shut.set((o.set + o.open) / 2);
    for (let k = 0; k < 16; k++) for (const at of [o.len * 0.2, o.len * 0.5, o.len * 0.8]) {
      // from every side towards it, so far away that it lies in that strip
      const { x, z } = o.at(at), a = (k / 16) * Math.PI * 2, me = { x: x + Math.cos(a) * 335, z: z + Math.sin(a) * 335, h: a + Math.PI, v: 25 }, flow = Object.assign(new Flow(nav, USUAL), { open: first.open, far: first.far, grid: first.grid });
      flow.time = 1000, flow.rush = 1e9, flow.detour();
      const { list } = flow.rim(me);
      ahead += list.length;
      assert.ok(!list.some((l) => o.edges.has(l.e)), `${o.title} ${o.where}: it is among the lanes to be filled`);
      for (let n = 0; n < 12; n++) (me.rim = null), flow.fill([me], 13);
      born += flow.cars.length;
      assert.ok(!flow.cars.some((c) => c.route[c.i].e && o.edges.has(c.route[c.i].e)), `${o.title} ${o.where}: a car among the people`);
    }
  }
  Math.random = chance;
  assert.ok(ahead > 1000 && born > 5000, `${ahead} lanes, ${born} cars: it does not test anything`);
});
test('when a street closes the city does not look up the streets of all drivers at once, and until it has nobody comes into being in there', { timeout: 120_000 }, () => {
  seeded(5);
  const o = all.find((o) => o.kind === 'march'), flow = new Flow(nav, USUAL);
  nav.shut.set(o.shut - 60_000);
  const drivers = Array.from({ length: 100 }, (_, k) => { const at = nav.nearest(o.mid.x + 280 * Math.cos(k / 16), o.mid.z + 280 * Math.sin(k / 16), 200, (e) => e.main); return { x: at.x, z: at.z, h: 0, v: 0 }; });
  const looked = () => { const was = drivers.map((p) => p.streets); flow.time += 0.1, flow.fill(drivers, 13); return drivers.filter((p, k) => p.streets !== was[k]).length; };
  (flow.thrift = true), (flow.time = 1000);
  assert.equal(looked(), 100); // whoever is new is not made to wait
  nav.shut.set((o.set + o.open) / 2);
  let steps = 0, born = 0;
  flow.clear();
  for (let left = 100; left > 0; steps++) {
    const n = looked();
    assert.ok(n > 0 && n <= 5, `${n} in one step`);
    left -= n, (born += flow.cars.length);
    assert.ok(!flow.cars.some((c) => o.edges.has(c.route[c.i].e)), 'a car among the people');
    flow.clear(); // for the next step to have cars to make as well
    for (const p of drivers) p.due = 0;
  }
  assert.equal(steps, 20);
  assert.ok(born > 1000, `${born} cars: it does not test anything`);
  Math.random = chance;
});
test('a street that is closed stays closed when one city hands over to the next, and opens again', { timeout: 120_000 }, () => {
  seeded(11);
  const o = all.find((o) => o.kind === 'march' && o.n === 3), json = (v) => JSON.parse(JSON.stringify(v)), at = o.shut + 30_000;
  const s = drive(o, o.shut - 30_000, at, () => {}), next = new Streets(streets()), inside = new Set(s.flow.cars.filter((c) => c.route[c.i].e && o.edges.has(c.route[c.i].e)).map((c) => c.id));
  const cars = s.flow.cars.length;
  assert.ok(next.load(json(s.save())));
  assert.equal(next.flow.cars.length, cars);
  assert.equal(next.nav.shut.on.map((o) => o.id).join(), nav.shut.on.map((o) => o.id).join());
  const own = next.nav.shut.on.find((q) => q.id === o.id), dead = next.flow.dead[0], key = (P) => (P.dir > 0 ? P.e.i : -1 - P.e.i);
  let entered = 0;
  const seen = new Map();
  drive(own, at + 100, o.set, (now) => { for (const c of next.flow.cars) { const P = c.route[c.i]; if (!P.lane) continue; const d = dead.has(key(P)); if (d && seen.get(c) === false) entered++; seen.set(c, d); } void now; }, next);
  assert.ok(entered < 3, `${entered} have driven into it`);
  assert.ok(inside.size > 3 && next.flow.cars.filter((c) => inside.has(c.id) && o.edges.has(c.route[c.i].e)).length < 6);
  let back = 0;
  drive(own, o.open - 15_000, o.open + 60_000, (now, t) => t > o.open && (back = Math.max(back, now.length)), new Streets(next.nav));
  assert.ok(back > 5, `${back} cars in it after it has opened`);
  Math.random = chance;
});
