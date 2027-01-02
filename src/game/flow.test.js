import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { Round } from './errands.js';
import { BUS, COACH, Flow, HALF, LENS, LORRY, MOTO, POLICE, TROLLEY, USUAL } from './flow.js';
import { Nav, lightState } from './nav.js';
import { ready } from './ready.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8'));
const nav = ready(new Nav().read(read('graph'), null).serve(read('stops'))), wired = nav.edges.some((e) => e.wire);
// the same run every time
let seed = 1;
before(() => (Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647));

/** Do two vehicles stand in the same place? A hand's breadth does not count. */
function touch(a, b, less = 0.15) {
  const dx = b.x - a.x, dz = b.z - a.z, La = a.len / 2 - less, Lb = b.len / 2 - less, wa = a.hw - less, wb = b.hw - less;
  if (dx * dx + dz * dz > (La + Lb + 2) ** 2) return false;
  const ca = Math.cos(a.h), sa = Math.sin(a.h), cb = Math.cos(b.h), sb = Math.sin(b.h), c = Math.abs(ca * cb + sa * sb), s = Math.abs(ca * sb - sa * cb);
  return Math.abs(dx * ca + dz * sa) < La + Lb * c + wb * s && Math.abs(dz * ca - dx * sa) < wa + Lb * s + wb * c && Math.abs(dx * cb + dz * sb) < Lb + La * c + wa * s && Math.abs(dz * cb - dx * sb) < wb + La * s + wa * c;
}
/** Traffic around somebody who stands at the kerb and looks around. */
function stand(x, z, hour, secs, each, first = 7) {
  seed = first;
  const flow = new Flow(nav, USUAL), at = nav.nearest(x, z, 200, (e) => e.main && e.cls < 4), me = { x: at.x, z: at.z, h: 0, v: 0, fresh: true };
  for (let k = 1; k <= secs * 10; k++) (flow.time = 1000 + k / 10), (me.h = k * 0.005), flow.fill([me], hour), flow.step(0.1, [me], 0), each(flow, k);
  return flow;
}

test('buses in a crossroads without lights: nobody runs into them, and nobody waits for ever', () => {
  // two streets with two lanes each way, and others that join their ends: a bus does not go where there is no way on
  const N = [[0, 0], [-160, 0], [160, 0], [0, -160], [0, 160], [-160, -160], [160, -160], [160, 160], [-160, 160]], town = new Nav().read({
    names: [['', '']], boundary: [], nodes: N.map(([x, z]) => [x * 10, z * 10]),
    edges: [[1, 0], [0, 2], [3, 0], [0, 4], [1, 5], [5, 3], [3, 6], [6, 2], [2, 7], [7, 4], [4, 8], [8, 1]].map(([a, b]) => [a, b, 1, 0, 0, 74, 50, 1, 4, [N[a], N[b]].flatMap(([x, z]) => [x * 10, z * 10]), 15, 0, 0]),
  });
  for (const first of [2, 3, 5]) {
    seed = first;
    const flow = new Flow(town, 0);
    let through = 0, touched = 0;
    for (let k = 0; k < 6000; k++) {
      if (k % 25 === 0) {
        const e = town.edges[Math.floor(Math.random() * 4)], dir = e.a === 0 ? -1 : 1, L = flow.lane(e, dir, Math.floor(Math.random() * 2)), kind = [BUS, BUS, 6, 0][Math.floor(Math.random() * 4)];
        const c = flow.make(L, LENS[kind] / 2, { kind, think: 0, free: true });
        if (!L.cars.some((o, i) => L.on[i] < 30)) c.v = 8, flow.plan(c), flow.add(c);
      }
      flow.time += 0.1;
      flow.step(0.1, [{ x: 0, z: 0, h: 0, has: 0, want: 0 }], 0);
      for (const c of [...flow.cars]) {
        if (c.route[c.i].lane && c.route[c.i].node !== 0 && c.s > c.route[c.i].len - 20) through++, flow.remove(c);
        if (c.stuck > 60) assert.fail(`${c.kind} waits for ${c.why}`);
      }
      flow.cars.forEach((a, i) => { for (let q = 0; q < i; q++) if (touch(a, flow.cars[q], 0.4)) touched++; }); // a bus that turns brushes those beside it, though not for long
      // whoever is in the junction with any part of it still has the right to be there
      for (const c of flow.cars) for (const s of [c.len / 2 - 1, 1 - c.len / 2]) { const [x, z] = flow.along(c, s, [0, 0, 0, 0]); if (Math.hypot(x, z) < 4) assert.ok(flow.boxes.get(0).has(c), 'somebody else was let in behind the middle of a bus'); }
    }
    assert.ok(through > 100 && touched < 30, `${through} got through, ${touched} times two of them were in the same place`);
  }
});

test('buses keep to streets they fit on, trolleys to their wires, and the others out of the bus lanes', { timeout: 120_000 }, () => {
  const seen = { [BUS]: new Set(), [TROLLEY]: new Set(), [COACH]: new Set() };
  let contra = 0, without = 0, under = 0;
  for (const [x, z] of [[-114, -483], [66, 6], [-1200, -3000]]) stand(x, z, 12, 90, (flow, k) => {
    if (k % 10) return;
    for (const c of flow.cars) {
      const P = c.route[c.i];
      if (!P.lane) continue;
      const { own, lo } = flow.lanes(P.e, P.dir), against = P.dir < 0 && P.e.one;
      if (c.kind >= BUS) {
        seen[c.kind].add(c);
        assert.ok(flow.fits(P.e, P.dir, false) || flow.fits(P.e, P.dir, true), `${c.kind} in ${nav.names[P.e.name][0]}`);
        if (against) contra++;
        if (c.kind === TROLLEY) P.e.wire ? under++ : without++;
      } else {
        assert.ok(!against, 'an ordinary car against the traffic');
        if (!c.free) assert.ok(P.k !== own && P.k >= lo, 'in the lane of the buses');
      }
    }
  });
  assert.ok(seen[BUS].size > 8, `${seen[BUS].size} buses`);
  if (wired) assert.ok(seen[TROLLEY].size > 4 && without < under * 0.05, `${seen[TROLLEY].size} trolleys, ${without} of ${under} times without wires`);
});

test('at Κηφισίας and Αλεξάνδρας nobody waits all evening: who stops at red leaves the junction to those who have green', () => {
  const since = new Map();
  let longest = 0, kept = 0;
  stand(2363, -1252, 18, 480, (flow, k) => {
    if (k % 10) return;
    for (const c of flow.cars) {
      const L = c.route[c.i], was = since.get(c), d = L.sig ? L.sig.s - c.s - c.len / 2 : -9;
      if (d > 0 && c.v < 0.1 && flow.state(L) === 2 && c.boxes?.some(([, T]) => c.route.indexOf(T) > c.i)) kept++;
      if (!was || c.halt || Math.hypot(c.x - was.x, c.z - was.z) > 6) since.set(c, { k, x: c.x, z: c.z });
      else longest = Math.max(longest, (k - was.k) / 10);
    }
  });
  assert.equal(kept, 0);
  // it is a full crossroads at six in the evening: with twenty other seeds the longest wait is 165 to 396 s, whatever the rest of the traffic does. All evening is another matter
  assert.ok(longest < 440, `somebody has waited for ${longest} s`);
});
test('round a full square somebody gives up and turns off, and who has waited for long gets into a stream that never ends', { timeout: 120_000 }, () => {
  for (const [name, x, z, most] of [['Πλατεία Βαρνάβα', 756, 1099, 4], ['Συγγρού and Διάκου', -277, 744, 4]]) {
    // of three evenings the one in the middle: at Συγγρού and Διάκου some ten of them get stuck together one evening in eight (43 were tried, with the brakes as they were before too), and one evening alone says only which one it was
    const evenings = [7, 984, 1961].map((first) => {
      const since = new Map(), long = new Set();
      stand(x, z, 18, 420, (flow, k) => {
        if (k % 10) return;
        for (const c of flow.cars) {
          const was = since.get(c);
          if (!was || c.halt || Math.hypot(c.x - was.x, c.z - was.z) > 6) since.set(c, { k, x: c.x, z: c.z });
          else if (k - was.k > 1800) long.add(c);
        }
      }, first);
      return long.size;
    }).sort((a, b) => a - b);
    assert.ok(evenings[1] <= most, `${name}: ${evenings.join(', ')} have waited for three minutes`);
  }
});
test('a square that is one large roundabout does not fill up', { timeout: 120_000 }, () => {
  // Πλατεία Βαρνάβα, where many a shift starts: they went round and round, and it took four minutes to get out of there
  const waited = new Set();
  let most = 0;
  for (const hour of [14, 18]) stand(748, 1090, hour, 480, (flow, k) => {
    if (k % 10) return;
    for (const c of flow.cars) if (!c.halt && c.stood > 60 && Math.hypot(c.x - 748, c.z - 1090) < 100) waited.add(c), (most = Math.max(most, c.stood));
  });
  assert.ok(waited.size < 3, `${waited.size} have stood for more than a minute, one of them for ${Math.round(most)} s`);
});
test('nobody drives round and round a small roundabout until it is full', () => {
  // Φλώρου and Ντόρτογλου in Thessaloniki, more or less: six short streets, three that lead to them, and a large ring that joins their ends
  const round = [...Array(6)].map((_, k) => [Math.round(65 * Math.cos((-k * Math.PI) / 3)), Math.round(65 * Math.sin((-k * Math.PI) / 3))]), N = [...round, ...round.map((at) => at.map((v) => v * 28))];
  const street = (a, b, one) => [a, b, 3, 0, one, one ? 45 : 70, 50, 1, 2 - one, [N[a], N[b]].flat(), 15, 0, 0];
  const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [...round.map((_, k) => street(k, (k + 1) % 6, 1)), ...[0, 2, 4].map((k) => street(k, k + 6, 0)), ...round.map((_, k) => street(k + 6, ((k + 1) % 6) + 6, 0))] });
  assert.deepEqual(town.edges.map((e) => new Flow(town, 0).ring(e)?.length), [...Array(6).fill(6), ...Array(9)]);
  seed = 5;
  const flow = new Flow(town, 0);
  let through = 0, came = 0, long = 0;
  for (let k = 0; k < 9000; k++) {
    if (k % 40 === 0) {
      const L = flow.lane(town.edges[6 + ((k / 40) % 3)], -1, 0), c = flow.make(L, 4, { kind: 0, think: 0, free: true });
      if (!L.cars.some((o, i) => L.on[i] < 20)) came++, (c.v = 6), flow.plan(c), flow.add(c);
    }
    flow.time += 0.1;
    flow.step(0.1, [{ x: 0, z: 0, h: 0, has: 0, want: 0 }], 0);
    for (const c of [...flow.cars]) if (c.route[c.i].lane && c.route[c.i].e.i > 5 && c.route[c.i].e.i < 9 && c.route[c.i].dir > 0 && c.s > c.route[c.i].len - 20) through++, flow.remove(c);
      else if (c.stuck > 60) long++;
  }
  assert.ok(came > 150 && through > came * 0.9 && !long, `${through} of ${came} got through, ${long / 10} s of waiting too long`);
});
test('buses and coaches leave a small roundabout as well, and take another way out where they cannot get into the first', () => {
  // the same as above, with streets that a bus may use. At Καραολή και Δημητρίου in Thessaloniki they went round until three of them filled it, on 29 December, and nobody moved any more
  const circle = (n, r) => [...Array(n)].map((_, k) => [Math.round(r * Math.cos((-k * 2 * Math.PI) / n)), Math.round(r * Math.sin((-k * 2 * Math.PI) / n))]), N = [...circle(6, 130), ...circle(12, 3600)];
  const street = (a, b, one) => [a, b, 2, 0, one, 90, 50, 1, 2 - one, [N[a], N[b]].flat(), 15, 0, 0];
  const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [...circle(6, 1).map((_, k) => street(k, (k + 1) % 6, 1)), ...[0, 2, 4].map((k) => street(k, 6 + 2 * k, 0)), ...circle(12, 1).map((_, k) => street(k + 6, ((k + 1) % 12) + 6, 0))] });
  const flow = new Flow(town, 0), L = flow.lane(town.edges[5], 1, 0), out = (o) => o.e.i > 5;
  assert.equal(flow.ring(L.e)?.length, 6);
  seed = 5;
  for (const kind of [BUS, COACH]) {
    const c = flow.make(L, 1, { kind }), left = [...Array(400)].filter(() => out(flow.after(L, c))).length;
    assert.ok(left > 320, `${left} of 400 leave it at the first way out`);
    c.shun = 6; // the street out, as `rethink` notes it
    const shy = [...Array(400)].filter(() => out(flow.after(L, c))).length;
    assert.ok(shy < 40, `${shy} of 400 still want to go where they could not get in`);
  }
});
test('a longer way round is a square only where it is one street all the way', () => {
  // Πλατεία Καραϊσκάκη is 257 metres round, and it filled up until nobody moved. Four one-way streets round a block of houses can be as long, and are none
  const N = [...Array(8)].map((_, k) => [Math.round(410 * Math.cos((-k * Math.PI) / 4)), Math.round(410 * Math.sin((-k * Math.PI) / 4))]);
  const rings = (name) => {
    const town = new Nav().read({ names: [['', ''], ['Πλατεία', ''], ['Οδός', '']], boundary: [], nodes: N, edges: N.map((at, k) => [k, (k + 1) % 8, 1, name(k), 1, 45, 50, 1, 1, [at, N[(k + 1) % 8]].flat(), 15, 0, 0]) });
    return town.edges.map((e) => new Flow(town, 0).ring(e)?.length);
  };
  assert.deepEqual(rings(() => 1), Array(8).fill(8));
  assert.deepEqual(rings((k) => (k < 4 ? 1 : 2)), Array(8).fill(undefined));
  assert.deepEqual(rings(() => 0), Array(8).fill(undefined), 'streets without a name have none in common');
});
test('a trolleybus at a red light and a tram do not wait for each other for ever', () => {
  // Καλλιρρόης at Αμβροσίου Φραντζή: the line where one stops is a metre from the tracks. Whoever is long stood there with the nose on them, so the tram waited, and so did the trolleybus, for a tram that was due
  for (const first of [3, 71]) {
    const waits = new Map();
    let long = 0;
    stand(-864, 1480, 16, 360, (flow, k) => {
      if (!(k % 10)) for (const c of flow.cars) if (c.kind >= BUS && c.v < 0.3 && c.why === 'tracks') waits.set(c, (waits.get(c) || 0) + 1), (long = Math.max(long, waits.get(c)));
    }, first);
    assert.ok(long < 60, `one stood before the tracks for ${long} s`);
  }
});
test('an avenue does not stop for whoever comes out of a small street', { timeout: 120_000 }, () => {
  let all = 0, small = 0, late = 0;
  const held = new Set();
  for (const first of [7, 984, 1961]) for (const [x, z] of [[2830, -2006], [26, -3638]]) { // one evening is chance: over twenty of them 0 to 60 % wait that long, and two fifths in all. Λασκαρίδου into Κηφισίας, Αμοργού into Πατησίων
    const N = nav.nodes.findIndex((N) => N?.deg > 2 && Math.hypot(N.x - x, N.z - z) < 3), here = new Map();
    assert.ok(N >= 0, 'that crossroads is somewhere else now');
    stand(x, z, 14.5, 260, (flow, k) => {
      for (const c of flow.cars) {
        const L = c.route[c.i], at = L.lane && c.route[c.i + 1]?.node === N && L;
        if (at) here.set(c, { avenue: L.e.cls < 3, t: (here.get(c)?.t || 0) + (c.v < 1.5 ? 0.1 : 0) });
        else if (here.has(c)) {
          const { avenue, t } = here.get(c);
          here.delete(c), avenue ? all++ : (small++, t > 60 && late++);
        }
        if (at && L.e.cls < 3 && c.v < 0.7 && L.len - c.s < 14 && c.why.startsWith('junction')) held.add(c);
      }
    }, first);
  }
  assert.ok(all > 60 && held.size < all * 0.12, `${held.size} of ${all} have stopped there`);
  assert.ok(small > 25 && late < small * 0.55, `${late} of ${small} in the small streets have waited for more than a minute`);
});
test('two lanes side by side go through a junction together where there is room for both, and a bus waits where there is not', () => {
  const flow = new Flow(nav, USUAL), car = { hw: HALF[0] }, bus = { hw: HALF[BUS] };
  let all = 0, single = 0, snug = 0;
  nav.nodes.forEach((N, n) => {
    if (!(N?.deg > 2)) return;
    const ways = (end) => N.all.flatMap((e) => (e.main ? [1, -1] : []).filter((d) => ((d > 0) === end ? e.b : e.a) === n && flow.lanes(e, d).n > 1).map((d) => [e, d, flow.lanes(e, d).n]));
    for (const [e, d, m] of ways(true)) for (const [o, q, w] of ways(false)) for (let k = 0; o !== e && k < Math.min(m, w) - 1; k++) {
      const a = flow.turn(flow.lane(e, d, k), flow.lane(o, q, k)), b = flow.turn(flow.lane(e, d, k + 1), flow.lane(o, q, k + 1)), apart = Math.min(...a.pts.flatMap((u) => b.pts.map((v) => Math.hypot(u[0] - v[0], u[1] - v[1]))));
      all++, assert.equal(flow.clash(a, b, car, car), apart < 1.8, `${apart} m between them`), assert.equal(flow.clash(b, a, bus, car), apart < HALF[BUS] + 0.9);
      if (apart < 1.8) single++;
      else if (apart < 2.3) snug++;
    }
  });
  assert.ok(all > 3000 && single < all * 0.07 && snug > 100, `${single} of ${all} let only one through at a time, and ${snug} are narrow`);
  // two lanes that come together, and two streets that cross, are for one at a time whoever they are
  const N = nav.nodes.find((N) => N?.deg === 4 && N.all.every((e) => e.main && !e.one)), [e, f] = N.all, n = nav.nodes.indexOf(N), into = (e) => flow.lane(e, e.b === n ? 1 : -1, 0), out = (e) => flow.lane(e, e.b === n ? -1 : 1, 0), g = N.all[2], moto = { hw: HALF[MOTO] };
  assert.ok(flow.clash(flow.turn(into(e), out(g)), flow.turn(into(f), out(g)), moto, moto));
});
test('it flows at the busiest hour, where the queues are longest', { timeout: 240_000 }, () => {
  for (const [name, x, z] of [['Σύνταγμα', 66, 6], ['Πανεπιστημίου', -114, -483], ['Αλεξάνδρας', 1160, -1387], ['Περσεφόνης', -1838, -127]]) {
    let v = 0, n = 0, over = 0, touched = 0;
    const still = new Map();
    stand(x, z, 18, 240, (flow, k) => {
      for (const c of flow.cars) still.set(c, c.v < 0.3 ? (still.get(c) || 0) + 0.1 : 0);
      if (k % 10 || k < 300) return;
      for (const c of flow.cars) {
        (v += c.v), n++;
        if (still.get(c) > 60) over++;
        if (flow.around(c.x, c.z).some((o) => o !== c && o.kind !== MOTO && c.kind !== MOTO && touch(c, o))) touched++;
      }
    });
    assert.ok((v / n) * 3.6 > 8 && over < n * 0.12 && touched < n * 0.01, `${name}: ${((v / n) * 3.6).toFixed(1)} km/h, ${((100 * over) / n).toFixed(1)}% have stood for a minute, ${((100 * touched) / n).toFixed(2)}% inside another`);
  }
});

test('the city works out less often whoever stands or is far away, and they drive as well as the others', { timeout: 240_000 }, () => {
  // in four places: one queue more or less in one of them says nothing
  const run = (thrift) => {
    let way = 0, all = 0, done = 0, stuck = 0, longest = 0;
    for (const [x, z] of [[66, 6], [-114, -483], [1160, -1387], [-1838, -127]]) stand(x, z, 18, 120, (flow, k) => {
      flow.thrift = thrift;
      if (k > 300) for (const c of flow.cars) (way += c.v), all++, (done += c.beat === flow.beat), (stuck += c.stuck > 20), (longest = Math.max(longest, c.beat ? flow.beat - c.beat : 0));
    });
    return { v: way / all, done: done / all, stuck: stuck / all, longest };
  };
  const every = run(false), some = run(true);
  assert.deepEqual([every.done, every.longest], [1, 0]);
  assert.ok(some.done < 0.8 && some.longest === 3, JSON.stringify(some));
  assert.ok(Math.abs(some.v / every.v - 1) < 0.15 && some.stuck < every.stuck + 0.01, JSON.stringify([every, some]));
});

test('a bus never gets to where it cannot go on, and finds a way out if it is there already', () => {
  const flow = new Flow(nav, 0);
  for (const wired of [false, true]) for (const e of nav.edges) if (e.main && e.cls < 5) for (const dir of [1, -1]) {
    if (!flow.reach(e, dir, wired)) continue;
    const [, , dx, dz] = nav.at(e, e.len - 0.1, dir);
    assert.ok(flow.onward(e, dir).some((o) => o.e !== e && flow.reach(o.e, o.dir, wired) && (([, , x, z]) => dx * x + dz * z)(nav.at(o.e, 0.1, o.dir)) > -0.4), `${nav.names[e.name][0]} #${e.i} leads a bus into a trap`);
  }
  // in a street too narrow for them, which only leads to others of that kind: as when the city falls silent and the page goes on alone
  seed = 5;
  let moved = 0, tried = 0;
  for (const e of nav.edges) {
    if (tried === 12) break;
    if (!e.main || e.cls > 4 || e.len < 60 || e.i % 7 || flow.reach(e, 1, false) || !flow.lanes(e, 1).n || !flow.leads(e, 1)) continue;
    tried++, flow.clear();
    const c = flow.make(flow.lane(e, 1, 0), 10, { kind: BUS, think: 0 }), was = c.route[0];
    flow.plan(c), flow.add(c);
    for (let k = 0; k < 900 && flow.cars.length; k++) (flow.time += 0.1), flow.step(0.1, [{ x: c.x, z: c.z + 30, h: 0, has: 0, y: 0 }], 0), assert.ok(c.stuck < 60, `it stands in ${nav.names[c.route[c.i].e?.name]?.[0]} for ${c.why}`);
    moved += !c.route.includes(was) || c.route[c.i] !== was;
  }
  assert.ok(tried > 8 && moved === tried, `${moved} of ${tried} got away`);
});

test('two lights in a row: the longest bus finds a moment at which both let it go', () => {
  const flow = new Flow(nav, 0);
  let pairs = 0;
  for (const e of nav.edges) if (e.main && e.cls < 5) for (const dir of [1, -1]) {
    if (!flow.reach(e, dir, false)) continue;
    const { n, own } = flow.lanes(e, dir), A = flow.lane(e, dir, own < 0 ? n - 1 : own);
    if (nav.nodes[A.node].deg <= 2) continue;
    for (const o of flow.onward(e, dir)) {
      if (o.e === e || !flow.reach(o.e, o.dir, false)) continue;
      const m = flow.lanes(o.e, o.dir), B = flow.lane(o.e, o.dir, m.own < 0 ? m.n - 1 : m.own);
      if (!B.sig || B.sig.s > LENS[BUS] + 1.5) continue; // it fits in between
      let both = 0;
      for (let t = 0; t < 46; t++) both += (!A.sig || lightState(A.sig.cl, A.sig.ph, t) === 0) && lightState(B.sig.cl, B.sig.ph, t) === 0;
      assert.ok((pairs++, both >= 3), `${nav.names[e.name][0]} #${e.i} to ${nav.names[o.e.name][0]} #${o.e.i}: ${both} s`);
    }
  }
  assert.ok(pairs > 50, `${pairs}`);
});

const half = LENS[BUS] / 2, isBus = (c) => c.kind === BUS || c.kind === TROLLEY;
test('nearly every stop has a place for a bus: out of the junctions, before the lights, and not on the tracks', () => {
  const flow = new Flow(nav, 0);
  let all = 0, places = 0, wires = 0;
  for (const [key, list] of nav.halts) {
    const dir = key < 0 ? -1 : 1, e = nav.edges[key < 0 ? -1 - key : key], { n } = flow.lanes(e, dir);
    if (!n || !(flow.reach(e, dir, false) || flow.reach(e, dir, true))) continue;
    all += list.length;
    for (let k = 0; k < n; k++) for (const q of flow.quays(flow.lane(e, dir, k))) {
      const P = q.on, where = `${nav.names[e.name][0]} #${e.i}`;
      places++, (wires += q.wired && !q.bus);
      assert.equal(k, n - 1, `not by the kerb in ${where}`);
      assert.ok(q.s >= half && q.s + half < P.len && (!P.sig || q.s + half < P.sig.s || q.s - half > P.sig.s + 4), `${q.s} of ${P.len} m in ${where}`);
      assert.ok(!P.tracks?.some((g) => q.s + half > g.from && q.s - half < g.to), `on the tracks in ${where}`);
      const [x, z, tx, tz] = P.at(q.s, [0, 0, 0, 0]), along = (q.x - x) * tx + (q.z - z) * tz, right = (q.z - z) * tx - (q.x - x) * tz - q.berth;
      assert.ok(along > -8 && along < 9 && right > 1.2 && right < 9, `the stop is ${along.toFixed(1)} m ahead and ${right.toFixed(1)} m to the right in ${where}`);
    }
  }
  assert.ok(all > 600 && places > all * 0.9 && wires > 10, `${places} of ${all}, ${wires} for trolleys only`);
});
/** A street of so many metres with a stop in the middle, a way round at each end, and cars that never come into being by themselves. */
function lineOf(lanes, stops, len = 300, one = 1) {
  const N = [[0, 0], [len, 0], [len, 200], [0, 200]];
  return new Nav().read({
    names: [['', '']], boundary: [], nodes: N.map(([x, z]) => [x * 10, z * 10]),
    edges: [[0, 1], [1, 2], [2, 3], [3, 0]].map(([a, b]) => [a, b, 1, 0, one, lanes * 16.5 + 5, 50, 1, lanes, [N[a], N[b]].flatMap(([x, z]) => [x * 10, z * 10]), 15, 0, 0, 4]),
  }, null).serve(stops);
}
/** Steps until `ready`, or fails. */
function until(flow, secs, ready, what, each) {
  for (let k = 0; k < secs * 10; k++) {
    flow.time += 0.1, flow.step(0.1, [{ x: 0, z: 0, h: 0, has: 0, want: 99 }], 0), each?.();
    if (ready()) return k / 10;
  }
  assert.fail(what);
}
const put = (flow, e, k, s, kind, dir = 1) => { const L = flow.lane(e, dir, k), c = flow.make(L, s, { kind, think: 0, free: true }); return flow.plan(c), flow.add(c), c; };
test('a bus blinks right, stands at its stop, blinks left and drives on', () => {
  const town = lineOf(2, [[0, 1, 1500, 1500, 60, 1, 'A', '222'], [0, 1, 2500, 2500, 60, 0, 'B', '5*'], [0, 1, 1620, 1620, 60, 0, 'A', '230']]), flow = new Flow(town, 0);
  for (const kind of [BUS, TROLLEY]) {
    flow.clear();
    const c = put(flow, town.edges[0], 1, 20, kind), at = kind === BUS ? 150 : 250, seen = new Set(), watch = () => seen.add(c.halt + ':' + c.blink);
    until(flow, 60, () => c.halt === 2, 'it did not stop', watch);
    assert.ok(Math.abs(c.x + 4.78 - (at + 2.75)) < 1.5 && c.side > 0.2, `its first door is at ${c.x + 4.78}, the pole at ${at + 2.75}, ${c.side} m to the side`);
    assert.ok(seen.has('1:1') && !seen.has('1:-1'), 'it did not blink to the right');
    const stood = until(flow, 40, () => c.halt === 0, 'it stays there', watch);
    assert.ok(stood > 9 && stood < 24 && seen.has('3:-1') && !seen.has('2:2'), `${stood} s`);
    // the next pole of the same stop is no reason to stop again, nor is one where only the others call
    until(flow, 40, () => c.route[c.i].e !== town.edges[0], 'it does not get away', () => assert.equal(c.halt, 0));
  }
});
test('a bus goes to its stop and back without a swerve: neither its nose nor its tail is out in the next lane, and it stands straight', () => {
  for (const at of [150, 60, 25]) {
    const town = lineOf(2, [[0, 1, at * 10, at * 10, 60, 1, 'A', '']]), flow = new Flow(town, 0), c = put(flow, town.edges[0], 1, 8, BUS), y = c.z;
    let most = 0, out = 0;
    const watch = () => { if (c.route[c.i].e === town.edges[0]) (most = Math.max(most, Math.abs(c.h))), (out = Math.max(out, y - c.z + Math.abs(Math.sin(c.h)) * half + Math.cos(c.h) * c.hw)); };
    until(flow, 60, () => c.halt === 2, 'it did not stop', watch);
    assert.ok(Math.abs(c.h) < 0.05, `it stands ${c.h.toFixed(2)} radians aslant, ${at} m down the street`);
    until(flow, 60, () => c.halt === 0 && c.x > at + 45, 'it does not leave', watch);
    assert.ok(most < 0.12 && out < c.hw + 0.65, `${most.toFixed(2)} radians aslant, and ${(out - c.hw).toFixed(2)} m out into the next lane`);
  }
});
test('where a street has two lanes more for a while, a bus stays in its own, unless it stops there', () => {
  // 2 lanes, 4 lanes, 2 lanes, and a way back
  const N = [[0, 0], [100, 0], [200, 0], [400, 0], [400, 200], [0, 200]], town = (stops) => new Nav().read({
    names: [['', '']], boundary: [], nodes: N.map(([x, z]) => [x * 10, z * 10]),
    edges: [[0, 1, 38, 2], [1, 2, 71, 4], [2, 3, 38, 2], [3, 4, 38, 2], [4, 5, 38, 2], [5, 0, 38, 2]].map(([a, b, hw, lanes]) => [a, b, 1, 0, 1, hw, 50, 1, lanes, [N[a], N[b]].flatMap(([x, z]) => [x * 10, z * 10]), 15, 0, 0, 4]),
  }, null).serve(stops);
  for (const [stops, kerb] of [[[], false], [[[1, 1, 500, 1500, 80, 1, 'A', '']], true]]) {
    const map = town(stops), flow = new Flow(map, 0), c = put(flow, map.edges[0], 1, 20, BUS), y = c.z, lanes = new Set();
    let aside = 0, most = 0;
    until(flow, 90, () => c.x > 245, 'it does not get there', () => { const P = c.route[c.i]; if (P.e === map.edges[1]) lanes.add(P.k); (aside = Math.max(aside, Math.abs(c.z - y))), (most = Math.max(most, Math.abs(c.h))); });
    assert.deepEqual([...lanes], [kerb ? 3 : 2]);
    assert.ok(kerb || (aside < 1.3 && most < 0.1), `${aside.toFixed(1)} m aside and ${most.toFixed(2)} radians aslant`);
  }
});
test('who waits at a junction sets off as soon as the one that crosses is past, and not only when it is out of there', () => {
  const N = [[0, 0], [-160, 0], [160, 0], [0, -160], [0, 160]], town = new Nav().read({
    names: [['', '']], boundary: [], nodes: N.map(([x, z]) => [x * 10, z * 10]),
    edges: [[1, 0], [0, 2], [3, 0], [0, 4]].map(([a, b]) => [a, b, 2, 0, 1, 50, 50, 1, 2, [N[a], N[b]].flatMap(([x, z]) => [x * 10, z * 10]), 15, 0, 0]),
  }, null), flow = new Flow(town, 0), [west, east, north, south] = town.edges;
  const L = flow.lane(west, 1, 0), o = flow.make(L, L.len - 2, {}), M = flow.lane(north, 1, 0), c = flow.make(M, M.len - 3, {}), T = flow.turn(L, flow.lane(east, 1, 0)), P = flow.turn(M, flow.lane(south, 1, 0));
  o.route.push(T, T.to), c.route.push(P, P.to);
  assert.ok(flow.clash(P, T, c, o));
  assert.equal(flow.gone(o, T, c, P, 1), false, 'it has not even come');
  const [end, begin] = flow.meet(T, P);
  assert.ok(end > 2 && end <= T.len && begin >= 0 && begin < P.len);
  (o.i = 1), (o.s = 1), (o.v = 0);
  assert.equal(flow.gone(o, T, c, P, 1), false, 'it stands in the way');
  (o.i = 2), (o.s = Math.max(0, end + o.len / 2 + 0.6 - T.len));
  assert.equal(flow.gone(o, T, c, P, 1), true, 'its tail is past');
  // and nobody touches anybody
  for (const c of [o]) (c.i = 0), (c.s = L.len - 40), (c.v = 10), (c.route.length = 1);
  c.route.length = 1;
  for (const q of [o, c]) flow.plan(q), flow.add(q);
  let near = false;
  for (let k = 0; k < 150; k++) (flow.time += 0.1), flow.step(0.1, [{ x: 0, z: 0, h: 0, has: 0, want: 99 }], 0), (near ||= touch(o, c));
  assert.ok(!near && c.z > 5 && o.x > 5, `${c.z}, ${o.x}`);
});
test('where a slip road runs into a big road and lies over it before the junction, they take turns, and nobody drives through anybody', () => {
  // the big road goes along the x axis, the slip road comes in at a narrow angle and ends on the middle of it, as the map has it
  const N = [[-200, 0], [0, 0], [200, 0], [-150, 45]], street = (a, b, lanes) => [a, b, 0, 0, 1, lanes * 17 + 3, 80, 1, lanes, [N[a], N[b]].flatMap(([x, z]) => [x * 10, z * 10]), 15, 0, 0];
  const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N.map(([x, z]) => [x * 10, z * 10]), edges: [street(0, 1, 2), street(1, 2, 2), street(3, 1, 1)] }, null);
  const flow = new Flow(town, 0), [big, , slip] = town.edges, L = flow.lane(slip, 1, 0), [M] = [0, 1].map((k) => flow.lane(big, 1, k)).filter((M) => flow.joins(L).some((j) => j.key === M.key));
  assert.ok(M && flow.joins(M).some((j) => j.key === L.key), 'both know of each other');
  assert.ok(flow.joins(L).every((j) => j.here > 5 && j.here < 60));
  for (const kinds of [[0, 0], [BUS, 0], [0, BUS]]) {
    flow.clear();
    const all = [M, L].flatMap((P, i) => [40, 58, 76].map((back) => { const c = flow.make(P, P.len - back, { kind: kinds[i], think: 0, free: true }); return flow.plan(c), flow.add(c), (c.v = 8), c; })).filter((c, i) => c.len < 8 || i % 3 !== 1);
    let met = 0;
    for (let k = 0; k < 600 && all.some((c) => c.x < 40); k++) {
      (flow.time += 0.1), flow.step(0.1, [{ x: 0, z: 0, h: 0, has: 0, want: 99 }], 0);
      for (const a of all) for (const b of all) if (a.n < b.n && flow.cars.includes(a) && flow.cars.includes(b) && touch(a, b)) met++;
    }
    assert.equal(met, 0, `${kinds}: they drive through each other`);
    assert.ok(all.every((c) => c.x > 40), `${kinds}: somebody waits for ever`);
  }
});
test('a bus with its tail still in the junction before lets the one go first that comes in from the side, and does not keep the junction from it', () => {
  // Αρδηττού where it comes from Συγγρού. Two lanes run into each other before a junction: the bus let the car go first, and held the junction that the car needed. On 29 December they stood there for good, with all of Συγγρού and Βουλιαγμένης behind them
  const first = nav.edges.find((e) => e.main && e.cls === 1 && e.one && (([x, z]) => Math.hypot(x + 75, z - 929) < 8)(nav.at(e, e.len)));
  for (const s of [2.5, 3.7, 5]) for (const from of [10, 12]) {
    const flow = new Flow(nav, 0), step = () => ((flow.time += 0.1), flow.step(0.1, [{ x: -60, z: 927, h: 0, has: 0, want: 99 }], 0)), L = flow.lane(first, 1, 1);
    const bus = put(flow, first, 1, L.len - 3, BUS), at = bus.route.findIndex((P, i) => i > 0 && P.lane && flow.joins(P).length), on = bus.route[at];
    bus.v = 6;
    for (let k = 0; k < 200 && !(bus.i === at && bus.s >= s); k++) step();
    assert.ok(bus.i === at && bus.boxes.length === 3, 'it has its tail in one junction, and both of the next ones');
    bus.v = bus.a = 0; // somebody ahead has stopped
    const [i, dir, k] = flow.joins(on)[0].key.split(':').map(Number), car = put(flow, nav.edges[i], k, from, 0, dir);
    let left = 400;
    for (; left && !(bus.x > 0 && car.x > 0); left--) step(), assert.ok(!touch(bus, car));
    assert.ok(left, `the bus at ${s} m stands there, because of ${bus.why}, and the car at ${from} m, because of ${car.why}`);
  }
});
test('a page takes streets away one at a time: whoever still drives there goes with them, and the slip road is known again once it is back', () => {
  const N = [[-200, 0], [0, 0], [200, 0], [-150, 45]], street = (a, b, lanes) => [a, b, 0, 0, 1, lanes * 17 + 3, 80, 1, lanes, [N[a], N[b]].flatMap(([x, z]) => [x * 10, z * 10]), 15, 0, 0];
  const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N.map(([x, z]) => [x * 10, z * 10]), edges: [street(0, 1, 2), street(1, 2, 2), street(3, 1, 1)] }, null);
  const flow = new Flow(town, 0), [big, on, slip] = town.edges, L = flow.lane(slip, 1, 0), c = flow.make(L, L.len - 60, { think: 0, free: true }), nodes = [...town.nodes];
  flow.plan(c), flow.add(c);
  town.grown = 1; // as on a page
  for (const e of [...town.edges]) town.unlink(e);
  assert.equal(town.nodes[1], null);
  (flow.time += 0.1), flow.step(0.1, [{ x: 0, z: 0, h: 0, has: 0, want: 99 }], 0);
  assert.ok(!flow.cars.includes(c) && !flow.joins(L).length, 'it drives on without a street');
  (town.nodes = nodes), [big, on, slip].forEach((e, i) => town.link((town.edges[i] = e)));
  assert.ok(flow.joins(L).length > 0, 'it was kept from when the junction was not there');
});
test('a stop line past the end of its lane still holds: nobody creeps over it at red', () => {
  // the map joins two pieces there, and nothing on the way from one to the other knew of the light: Ακαδημίας stood at green while those of Βασιλίσσης Σοφίας stood in its way (2 January 2027)
  const late = nav.edges.filter((e) => e.main && e.stop?.[1] && e.fwd.length && nav.nodes[e.b].deg === 2 && e.stop[1].s > e.len - 1);
  let tried = 0;
  for (const e of late) for (const kind of [0, MOTO]) {
    const flow = new Flow(nav, 0), L = flow.lane(e, 1, 0), { state } = flow, line = nav.at(e, e.stop[1].s, 1);
    if (L.len < 12 || tried > 30) continue;
    const c = put(flow, e, 0, Math.max(L.len - 30, 3), kind);
    tried++;
    flow.state = (P) => (P === L ? 2 : state.call(flow, P));
    for (let k = 0; k < 300; k++) (flow.time += 0.1), flow.step(0.1, [{ x: c.x, z: c.z + 40, h: 0, has: 0, want: 0 }], 0);
    assert.ok((c.x - line[0]) * line[2] + (c.z - line[1]) * line[3] + c.len / 2 < 0.3, `${L.key}: ${kind ? 'a motorcycle' : 'a car'} went over the line at red`);
  }
  assert.ok(tried > 9, `only ${tried} of them on this map`);
});
test('where the line is a little way before the junction, a car waits at the line for room behind it, and not past it', () => {
  const e = nav.edges.find((e) => e.main && nav.names[e.name]?.[0] === 'Βασιλίσσης Σοφίας' && e.stop?.[1] && Math.hypot(nav.nodes[e.b].x - 257, nav.nodes[e.b].z + 56) < 2), flow = new Flow(nav, 0), L = flow.lane(e, 1, 1), line = nav.at(e, e.stop[1].s, 1);
  const c = flow.make(L, 2, { kind: 0, think: 0, free: true });
  flow.plan(c), flow.add(c);
  const on = c.route.filter((P) => P.lane)[2]; // beyond the junction
  flow.state = () => 0; // green for everybody
  const full = [3, 10, 17, 24].map((s) => { const o = flow.make(on, s, { kind: 0, think: 0, free: true }); return flow.plan(o), flow.add(o), [o, s]; });
  for (let k = 0; k < 250; k++) {
    for (const [o, s] of full) (o.s = s), (o.v = 0);
    (flow.time += 0.1), flow.step(0.1, [{ x: c.x, z: c.z + 40, h: 0, has: 0, want: 0 }], 0);
  }
  assert.ok((c.x - line[0]) * line[2] + (c.z - line[1]) * line[3] + c.len / 2 < 0.3, `it stands ${c.why} at ${c.x.toFixed(1)}, past the line`);
});
test('who waits at a red light holds nobody up on the slip road beside it', () => {
  const N = [[-200, 0], [0, 0], [200, 0], [-150, 20]], street = (a, b, lanes) => [a, b, 0, 0, 1, lanes * 17 + 3, 80, 1, lanes, [N[a], N[b]].flatMap(([x, z]) => [x * 10, z * 10]), 15, 0, 0];
  const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N.map(([x, z]) => [x * 10, z * 10]), edges: [street(0, 1, 2), street(1, 2, 2), street(3, 1, 1)] }, null);
  const flow = new Flow(town, 0), [big, , slip] = town.edges, L = flow.lane(slip, 1, 0), M = [0, 1].map((k) => flow.lane(big, 1, k)).find((M) => flow.joins(L).some((j) => j.key === M.key && j.here > 20));
  M.sig = { s: M.len - 12, cl: 1, ph: 0 };
  const state = flow.state;
  flow.state = (P) => (P === M ? 2 : state.call(flow, P));
  const o = put(flow, big, M.k, M.len - 15, 0), c = put(flow, slip, 0, L.len - 60, 0);
  until(flow, 30, () => c.x > 20, 'it waits for the one at the red light');
  assert.ok(o.x < -12, `${o.x}`);
});
test('a bus that is not by the kerb drives past, and so do coaches', () => {
  const town = lineOf(2, [[0, 1, 1500, 1500, 60, 1, 'A', '222']]), flow = new Flow(town, 0);
  for (const [k, kind] of [[0, BUS], [1, COACH], [1, 0]]) {
    flow.clear();
    const c = put(flow, town.edges[0], k, 20, kind);
    until(flow, 60, () => c.route[c.i].e !== town.edges[0], 'it does not get there', () => assert.equal(c.halt, 0));
  }
});
test('the second bus stops behind the first one, the third does not, and a car goes round them or waits', () => {
  const at = [[0, 1, 1500, 1500, 60, 1, 'A', '']];
  for (const lanes of [1, 2]) {
    seed = 5;
    const town = lineOf(lanes, at), flow = new Flow(town, 0), [d, c, b, a] = [[0, 8], [BUS, 26], [BUS, 46], [BUS, 66]].map(([kind, s]) => put(flow, town.edges[0], lanes - 1, s, kind)), out = new Set(), stood = [];
    const watch = () => { for (const o of [a, b, c, d]) if (o.route[o.i].e !== town.edges[0]) out.add(o); for (const [i, o] of [a, b, c, d].entries()) if (o.halt === 2) stood[i] = o.x; flow.cars.forEach((p, i) => { for (const q of flow.cars.slice(0, i)) assert.ok(!touch(p, q, 0.3), `${p.kind} and ${q.kind} are in the same place at ${p.x}`); }); };
    until(flow, 150, () => out.size === 4, 'somebody waits for ever', watch);
    assert.ok(stood[0] > 145 && stood[1] < stood[0] - LENS[BUS] && stood[1] > stood[0] - 20 && !(stood[2] < stood[0] - 20) && stood[3] === undefined, `they stood at ${stood}`);
  }
});
test('a car goes round a cab that stands alone, and stays behind one that is in a queue itself: there is no gap in front of it to come back into', () => {
  const town = lineOf(2, [], 300, 0), flow = new Flow(town, 0), [e] = town.edges, ahead = put(flow, e, 0, 150, 0), c = put(flow, e, 0, 120, 0), cab = { x: 143, z: ahead.z, h: 0, v: 0 };
  flow.cabs = [cab];
  const hold = () => (ahead.s = 150, ahead.v = 0);
  let k = 0;
  until(flow, 60, () => k++ > 400, '', () => { hold(), assert.ok(c.pass === null && Math.abs(c.side) < 0.4 && c.x < cab.x, `after ${k / 10} s it is ${c.side} m to the side`); });
  ahead.s = 166; // now there is one
  until(flow, 40, () => c.x > cab.x + 5 && Math.abs(c.side) < 0.4, 'it does not get past', () => { (ahead.v = 0), assert.ok(!touch(c, { ...cab, len: 4.6, hw: 0.9 })); if (ahead.x < 160) ahead.s = 166; });
});
test('behind a queue of cabs nobody pulls out into the lane of the others', () => {
  const flow = new Flow(lineOf(2, [], 300, 0), 0), [e] = flow.nav.edges, c = put(flow, e, 0, 120, 0), { z } = c;
  flow.cabs = [{ x: 142, z, h: 0, v: 0 }, { x: 149, z, h: 0, v: 0 }, { x: 156, z, h: 0, v: 0 }];
  let k = 0;
  until(flow, 60, () => k++ > 400, '', () => assert.ok(c.pass === null && Math.abs(c.side) < 0.4, `after ${k / 10} s it is ${c.side} m to the side`));
});
test('whoever has given up going round a cab half way gets back into the lane, and those who come the other way get past', () => {
  // Γεωργιάδου in Larissa stood for a quarter of an hour, both ways, with one of them across the middle (31 December)
  const flow = new Flow(lineOf(1, [], 300, 0), 0), [e] = flow.nav.edges;
  (e.hw = 3.6), (e.free = [-3.6, 3.6]), (e.fwd = [1.6]), (e.bwd = [1.6]);
  const c = put(flow, e, 0, 140, 0), cab = { x: 147.5, z: c.z + 0.2, h: 0, v: 0 }, others = [];
  (c.side = -1.1), (c.slope = -0.5), flow.pose(c, true), (c.h = c.way - 0.35), (c.v = 0), (flow.cabs = [cab]);
  const B = flow.lane(e, -1, 0);
  for (const x of [154, 161, 168, 175]) { const o = flow.make(B, B.len - x, { kind: 0, think: 0 }); flow.plan(o), flow.add(o), others.push(o); }
  until(flow, 40, () => others.every((o) => o.x < 134 || o.route[o.i] !== B), 'those who come the other way do not get past');
  until(flow, 40, () => c.x > cab.x + 5, 'and then it does not either', () => assert.ok(!touch(c, { ...cab, len: 4.6, hw: 0.9 }), 'it drives through the cab'));
});
test('nobody pulls out round a cab in front of a driver who comes the other way, and goes once they are past', () => {
  // it looked for cars only, and not for those with somebody at the wheel (a player in Volos, 1 January 2027)
  for (const [v, from] of [[9, 20], [9, 40], [14, 70], [5, 30]]) {
    const flow = new Flow(lineOf(1, [], 400, 0), 0), [e] = flow.nav.edges;
    (e.hw = 3.6), (e.free = [-3.6, 3.6]), (e.fwd = [1.6]), (e.bwd = [1.6]);
    const c = put(flow, e, 0, 140, 0), cab = { x: 147.5, z: c.z + 0.2, h: 0, v: 0 }, other = { x: 0, z: c.z - 3.2, h: Math.PI, v };
    flow.cabs = [cab, other];
    other.x = 400; // far away, until it has made up its mind to look
    let k = 0, near = false;
    until(flow, 60, () => c.x > cab.x + 5, `it never goes, ${v} m/s`, () => {
      if (++k === 20) (other.x = 147.5 + from), (near = true);
      if (near) other.x -= v * 0.1;
      if (near && other.x > c.x) assert.ok(c.pass === null && Math.abs(c.side) < 0.4, `${v} m/s and ${Math.round(other.x - c.x)} m away: it pulls out`);
    });
  }
});
test('whoever is half way round a cab when a driver stops before it gets back into the lane', () => {
  for (const side of [-0.5, -1.1, -1.8]) {
    const flow = new Flow(lineOf(1, [], 400, 0), 0), [e] = flow.nav.edges;
    (e.hw = 3.6), (e.free = [-3.6, 3.6]), (e.fwd = [1.6]), (e.bwd = [1.6]);
    const c = put(flow, e, 0, 140, 0), cab = { x: 147.5, z: c.z + 0.2, h: 0, v: 0 }, other = { x: 153, z: c.z - 3.2, h: Math.PI, v: 0 };
    flow.cabs = [cab, other];
    (c.side = side), (c.pass = -3), (c.pass0 = 0), (c.round = cab), flow.pose(c, true), (c.v = 1);
    until(flow, 30, () => c.pass === null && Math.abs(c.side) < 0.3, `from ${side} m it stays out there`, () => assert.ok(!touch(c, { ...other, len: 4.6, hw: 0.9 }), 'it drives into them'));
  }
});
test('those who queue behind a cab at a taxi rank get past it one after the other, with motorcycles among them', () => {
  for (const [one, lanes, wide] of [[1, 1, 58], [0, 2, 86]]) for (const kinds of [[0, 0, 0], [0, MOTO, 1], [6, MOTO, 0]]) {
    const town = lineOf(lanes, [], 300, one), [e] = town.edges;
    (e.hw = wide / 20), (e.free = [-e.hw + 1, e.hw - 1]);
    const flow = new Flow(town, 0), cab = { x: 160, z: e.hw - 1.02, h: 0, v: 0 }, all = kinds.map((kind, i) => put(flow, e, 0, 146 - i * 8, kind));
    if (kinds[1] === MOTO) all[1].side = -1.4; // it stands beside the tail of the first one, where motorcycles get to in a queue
    flow.cabs = [cab];
    until(flow, 60, () => all.every((c) => c.x > cab.x + 6 || c.route[c.i].e !== e), `${kinds} wait behind it, one way: ${one}`, () => { for (const c of all) assert.ok(!touch(c, { ...cab, len: 4.6, hw: 0.9 }), 'they drive through it'); });
  }
});
test('a car at the kerb drives off though a driver who had begun to go round it stands with their nose beside its tail, and does not touch them', () => {
  for (const kind of [0, 1, 2, 5]) for (const [back, aside, h] of [[4.2, -1.6, -0.35], [3.6, -1.9, -0.2], [3.2, -2.2, 0]]) {
    const flow = new Flow(lineOf(2, []), 0), c = put(flow, flow.nav.edges[0], 1, 150, kind);
    Object.assign(c, { halt: 2, spot: 150, side: 1, berth: 1, left: 2 }), flow.pose(c, true), flow.halts.push(c);
    const cab = { x: c.x - back, z: c.z + aside, h, v: 0 };
    flow.cabs = [cab];
    const secs = until(flow, 40, () => c.x > 175, `kind ${kind} stands there for ever, with a cab ${back} m behind its middle`, () => assert.ok(!touch(c, { ...cab, len: 4.6, hw: 0.9 }, 0.2), 'it drives into the cab'));
    assert.ok(secs > 6, 'it does not wait to see whether they drive on');
  }
});
test('two buses do not stand nose to nose on both sides of a narrow street', () => {
  const town = lineOf(2, [[0, 1, 1400, 1400, 36, 1, 'A', ''], [0, -1, 1660, 1660, -36, 1, 'B', '']], 300, 0), flow = new Flow(town, 0), [e] = town.edges;
  for (const [west, east] of [[60, 100], [100, 60], [90, 90], [100, 20]]) {
    flow.clear();
    const buses = [put(flow, e, 0, west, BUS), put(flow, e, 0, east, BUS, -1)], all = [...buses, put(flow, e, 0, west - 12, 0), put(flow, e, 0, east - 12, 0, -1), put(flow, e, 0, west - 18, 3), put(flow, e, 0, 2, 3, -1)], out = new Set();
    let stood = 0;
    until(flow, 90, () => out.size === all.length, `somebody does not get past, from ${west} and ${east}`, () => {
      for (const c of all) if (c.route[c.i].e !== e) out.add(c);
      const there = buses.filter((c) => c.halt > 1);
      assert.ok(there.length < 2, 'both stand there'), (stood += there.length);
    });
    assert.ok(stood > 80, 'neither of them stopped');
  }
});
test('in town they stop wherever they come past, leave again, and nobody waits behind them for ever', { timeout: 240_000 }, () => {
  let made = 0, missed = 0, behind = 0, stops = 0;
  for (const [x, z] of [[73, 40], [1160, -1387], [-114, -483]]) {
    const since = new Map(), last = new Map(), been = new Set();
    stand(x, z, 9, 260, (flow, k) => {
      assert.ok(flow.called.every(isBus) && flow.halts.every((c) => !isBus(c)));
      for (const c of flow.cars) {
        if (c.why === 'cab' && c.v < 0.1) behind++, assert.ok(c.stuck < 100, `has waited for ${c.stuck.toFixed(0)} s`);
        if (!isBus(c)) continue;
        const P = c.route[c.i], w = since.get(c);
        if (c.halt > 1) {
          if (!w) {
            made++, since.set(c, { k, x: c.x, z: c.z });
            assert.ok(P.lane && P.k === flow.lanes(P.e, P.dir).n - 1 && c.s - half > -0.1 && (!P.sig || c.s + half < P.sig.s + 0.3 || c.s - half > P.sig.s) && c.quay.s - c.s > -1.5 && c.quay.s - c.s < 22, `${c.s} of ${P.len} m, and the place is at ${c.quay.s}`);
            assert.ok(!last.get(c) || Math.hypot(c.quay.x - last.get(c).x, c.quay.z - last.get(c).z) >= 60, 'twice at the same stop'), last.set(c, c.quay), been.add(c.quay);
          } else assert.ok(k - w.k < 700, `has been there for ${(k - w.k) / 10} s`);
        } else if (w) since.delete(c);
        if (P.lane && !c.halt) for (const q of flow.quays(P)) if (c.v > 2 && Math.abs(c.s - q.s) < 0.5 * c.v * 0.1 && (c.kind === TROLLEY ? q.wired : q.bus) && !(last.get(c) && Math.hypot(q.x - last.get(c).x, q.z - last.get(c).z) < 60)) missed++;
      }
    });
    assert.ok(been.size > 2, `${been.size} stops around ${x} ${z}`), (stops += been.size); // by the second place there are only four
  }
  assert.ok(stops > 12, `${stops} stops in all`);
  assert.ok(made > 40 && missed < made / 6 && behind > 100, `${made} stops, ${missed} passed by, somebody waited for ${behind / 10} s`);
});
test('a car turns no faster than it drives, takes its time to change lanes, and sets off softly', () => {
  const town = lineOf(2, [], 150), flow = new Flow(town, 0), c = put(flow, town.edges[0], 1, 20, 0), swing = (a) => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
  let was = { ...c }, tilt = 0;
  const corners = new Set();
  const watch = () => {
    const go = Math.hypot(c.x - was.x, c.z - was.z), by = swing(c.h - was.h);
    assert.ok(by < go / 2.4 + 0.01, `${by.toFixed(2)} radians within ${go.toFixed(2)} m`);
    assert.ok(c.v - was.v < 0.24 && c.v - 2 * was.v + (was.before ?? was.v) < 0.09, `from ${was.v} to ${c.v} m/s in a tenth of a second`);
    if (!c.route[c.i].lane) corners.add(c.route[c.i].key);
    was = { ...c, before: was.v };
  };
  until(flow, 160, () => corners.size > 3, 'it does not get round', watch);
  // somebody slow in front, and nobody in the lane to the left
  flow.clear();
  const slow = put(flow, town.edges[0], 1, 60, 0), quick = put(flow, town.edges[0], 1, 25, 0), from = quick.route[0], x = quick.z;
  (slow.eager = 0.25), (quick.v = 9);
  const before = until(flow, 20, () => quick.route[0] !== from, 'it stays behind'), took = until(flow, 20, () => quick.slope === 0 && Math.abs(quick.side) < 0.2, 'it does not get there', () => (tilt = Math.max(tilt, swing(quick.h - quick.way))));
  assert.ok(Math.abs(quick.z - x) > 2.5 && took > 2.4 && took < 8 && tilt < 0.25, `after ${before} s, in ${took} s, ${tilt.toFixed(2)} radians aslant`);
});
test('a motorcycle rides past those who have stopped at a zebra, but waits for whoever is on it', () => {
  const road = new Nav().read({ names: [['', '']], boundary: [], nodes: [[0, 0], [6000, 0]], edges: [[0, 1, 1, 0, 0, 74, 50, 1, 4, [0, 0, 6000, 0], 15, 0, 0]] });
  let between = 0;
  for (let gap = 8; gap <= 30; gap++) {
    const flow = new Flow(road, 0), L = flow.lane(road.edges[0], 1, 0), [car, bike] = [[150, 0], [150 - gap, MOTO]].map(([s, kind]) => Object.assign(flow.make(L, s, { kind, think: 0 }), { v: 9 }));
    for (const c of [car, bike]) flow.plan(c), flow.add(c);
    const [x, z] = flow.along(car, 24, [0, 0, 0, 0]);
    flow.people = { walkers: [{ x, z, h: 0, v: 0, on: true }] };
    for (let k = 0; k < 150; k++) {
      flow.time += 0.1;
      flow.step(0.1, [{ x: 150, z: 60, h: 0, has: 0, want: 0 }], 0);
      if (bike.v > 1) assert.ok(Math.hypot(bike.x - x, bike.z - z) > 2.3, `the one from ${gap} m behind brushes past them`);
    }
    if (bike.x > car.x && bike.x < x) between++;
  }
  assert.ok(between > 0, 'none of them waits in front of the car');
});
/** Two in one lane of an empty road, both at the speed v. at: how far the second is ahead of the first. */
function pair(kinds, at, v, side = 0) {
  const road = new Nav().read({ names: [['', '']], boundary: [], nodes: [[0, 0], [6000, 0]], edges: [[0, 1, 1, 0, 0, 74, 50, 1, 4, [0, 0, 6000, 0], 15, 0, 0]] }), flow = new Flow(road, 0), L = flow.lane(road.edges[0], 1, 0);
  const two = kinds.map((kind, i) => flow.make(L, 150 + i * at, { kind, think: 0, side: i * side })), least = [99, 99];
  for (const c of two) flow.plan(c), flow.add(c), (c.v = v);
  return { flow, two, least, step(ready = () => {}, cabs = []) {
    flow.time += 0.1, ready(...two), (flow.cabs = cabs), flow.step(0.1, cabs.length ? cabs : [{ x: 150, z: 60, h: 0, has: 0, want: 0 }], 0);
    two.forEach((c, i) => (least[i] = Math.min(least[i], c.v)));
  } };
}
test('somebody who comes in close in front, no slower than the others, makes nobody stop dead', () => {
  for (const kinds of [[0, 0], [0, MOTO], [MOTO, 0]]) for (const v of [8, 12]) for (const gap of [1, 2, 4]) {
    const p = pair(kinds, gap + (LENS[kinds[0]] + LENS[kinds[1]]) / 2, v);
    for (let k = 0; k < 60; k++) p.step(), assert.ok(!touch(...p.two));
    assert.ok(p.least[0] > 0.65 * v, `${kinds} with ${gap} m at ${v} m/s: down to ${p.least[0].toFixed(1)}`);
    const [a, b] = p.two;
    assert.ok(b.s - a.s - (a.len + b.len) / 2 > gap + 3, 'but it falls back');
  }
});
/** One of the others on an avenue, and a cab near it. drive: where the cab goes, k tenths of a second after the start. Gives back how hard that one braked and how slow it got. */
function near(kind, v, drive) {
  const { two: [c], step } = pair([kind], 0, v), cab = { x: 0, z: c.z, h: 0, v, has: 0, want: 0 };
  let hard = 0, least = v;
  c.eager = v / c.route[0].v; // it is as fast as it wants to be
  for (let k = 0; k < 80 && c.pass === null; k++) { // until it goes round one that has stopped
    const was = c.v;
    drive(cab, c, k), (cab.x += cab.v * 0.1 * Math.cos(cab.h)), (cab.z += cab.v * 0.1 * Math.sin(cab.h));
    step(() => {}, [cab]);
    (hard = Math.max(hard, (was - c.v) * 10)), (least = Math.min(least, c.v));
    assert.ok(Math.abs(cab.x - c.x) > 2.3 + c.len / 2 || Math.abs(cab.z - c.z) > 0.9 + c.hw, 'they touch');
  }
  return { hard, least };
}
test('a cab that follows closely does not get the brakes in its face', () => {
  for (const kind of [0, MOTO]) for (const v of [8, 12, 14]) for (const gap of [1.5, 3, 5, 8]) {
    const { hard } = near(kind, v, (cab, c, k) => { if (!k) cab.x = c.x - c.len / 2 - 2.3 - gap; });
    assert.ok(hard < 0.5, `${gap} m behind at ${v} m/s: it brakes with ${hard.toFixed(1)}`);
  }
});
test('one that comes in close in front makes it fall back, and one that stops makes it stop', () => {
  for (const kind of [0, MOTO]) for (const v of [8, 12]) for (const gap of [1, 3, 6]) {
    const { hard, least } = near(kind, v, (cab, c, k) => { if (!k) (cab.x = c.x + c.len / 2 + 2.3 + gap), (cab.to = cab.z), (cab.z += 3); cab.h = Math.max(-0.2, Math.min(0.2, (cab.to - cab.z) * 0.25)); });
    assert.ok(hard < 3.5 && least > v / 2, `${gap} m in front at ${v} m/s: it brakes with ${hard.toFixed(1)}, down to ${least.toFixed(1)}`);
    near(kind, v, (cab, c, k) => { if (!k) cab.x = c.x + c.len / 2 + 5 + gap; if (k > 10) cab.v = Math.max(0, cab.v - 0.8); });
  }
});
test('and if that one brakes, however hard, nobody runs into it', () => {
  for (const kinds of [[0, 0], [0, MOTO], [MOTO, 0]]) for (const v of [8, 12, 16]) for (const gap of [3, 6, 12]) {
    const p = pair(kinds, gap + (LENS[kinds[0]] + LENS[kinds[1]]) / 2, v);
    for (let k = 0; k < 80; k++) p.step((a, b) => k > 3 && ((b.v = Math.max(0, b.v - 0.6)), (b.a = b.v ? -6 : 0))), assert.ok(!touch(...p.two, 0), `${kinds} with ${gap} m at ${v} m/s`);
  }
});
test('a motorcycle beside a car waits for room to get into the lane, and neither of them stops for it', () => {
  for (const at of [-3, -1, 0, 1, 3]) for (const side of [-1.3, 1.3]) {
    const p = pair([0, MOTO], at, 10, side);
    for (let k = 0; k < 80; k++) p.step(), assert.ok(!touch(...p.two), `${at} m ahead at ${side}`);
    assert.ok(Math.min(...p.least) > 5.5 && Math.abs(p.two[1].side) < 0.3, `${at} m ahead of it: ${p.least}`);
  }
});
test('a motorcycle that wants to be where a cab is waits beside it, and comes in only where its driver has room to see it come', () => {
  for (const v of [4, 8, 12]) for (const at of [-8, -5, -2, 0, 2, 5]) for (const side of [-1.6, 1.6]) for (const faster of [-2, 0, 2]) {
    const { flow, two: [c], step } = pair([MOTO], 0, v), cab = { x: c.x + at, z: c.z, h: 0, v: v + faster, has: 0, want: 0 };
    (c.side = side), (c.eager = v / c.route[0].v), flow.pose(c, true);
    let least = v, beside = 9;
    for (let k = 0; k < 120; k++) {
      cab.x += cab.v * 0.1;
      step(() => {}, [cab]);
      // what the driver sees: the cab is where it says a moment later
      const x = cab.x + cab.v * 0.35, far = Math.abs(x - c.x) - 2.3 - c.len / 2, by = Math.abs(cab.z - c.z) - 0.9 - c.hw;
      if (far < 0) beside = Math.min(beside, by);
      if (cab.x - c.x < 2.3 + c.len / 2) least = Math.min(least, c.v); // behind the cab it may take its time
    }
    assert.ok(beside > 0.1, `${at} m ahead at ${v} m/s, ${faster} faster: ${beside.toFixed(2)} m between them`);
    assert.ok(least > 0.7, `and it does not stop for that: down to ${least.toFixed(1)} from ${v}`);
  }
});
test('a motorcycle that goes round a cab does not ride into it: not one a metre ahead, nor one that has driven on in the meantime', () => {
  // it set off at 3 m/s as soon as there was room beside it, and looked at the cab no more (drivers in Athens, 1 January 2027)
  for (const gap of [0.6, 1, 2, 4]) for (const drives of [0, 2, 4]) for (const side of [-1.9, 1.9]) {
    const flow = new Flow(lineOf(2, [], 400, 0), 0), [e] = flow.nav.edges, c = put(flow, e, 0, 100, MOTO), cab = { x: c.x + c.len / 2 + 2.3 + gap, z: c.z, h: 0, v: 0 }, says = `${gap} m behind a cab that then drives ${drives} m/s, ${side} m aside`;
    (flow.cabs = [cab]), (c.v = 0), (c.pass = side), (c.pass0 = 0), (c.round = cab);
    let k = 0;
    until(flow, 60, () => c.x > cab.x + 5 || (drives && k > 200), `${says}: it does not get past`, () => {
      if (++k > 8 && drives) (cab.v = Math.min(drives, cab.v + 0.2)), (cab.x += cab.v * 0.1);
      assert.ok(!touch(c, { ...cab, len: 4.6, hw: 0.9 }, 0.05), `${says}: it rides into it after ${k / 10} s at ${c.v.toFixed(1)} m/s`);
    });
  }
});
test('a motorcycle that goes round one cab does not ride into the next one', () => {
  for (const ahead of [5.5, 7, 9]) for (const drives of [0, 2]) for (const side of [-1.9, 1.9]) {
    const flow = new Flow(lineOf(2, [], 400, 0), 0), [e] = flow.nav.edges, c = put(flow, e, 0, 100, MOTO), says = `${side} m aside, the next one ${ahead} m ahead of the first at ${drives} m/s`;
    const first = { x: c.x + c.len / 2 + 3.3, z: c.z, h: 0, v: 0 }, next = { x: first.x + ahead, z: c.z + side, h: 0, v: drives };
    (flow.cabs = [first, next]), (c.v = 0), (c.pass = side), (c.pass0 = 0), (c.round = first);
    for (let k = 0; k < 250; k++) {
      next.x += next.v * 0.1;
      (flow.time += 0.1), flow.step(0.1, [{ x: 200, z: 60, h: 0, has: 0, want: 0 }], 0);
      assert.ok(!touch(c, { ...next, len: 4.6, hw: 0.9 }, 0.05), `${says}: it rides into it after ${k / 10} s at ${c.v.toFixed(1)} m/s`);
    }
  }
});
test('a motorcycle that a cab has touched does not stand in its way', () => {
  for (const [ahead, aside] of [[0, 1.15], [1.5, 1.15], [3.2, 0.6], [3.2, 0]]) {
    const { two: [c], step } = pair([MOTO], 0, 8), cab = { x: c.x - ahead, z: c.z + aside, h: 0, v: 8, has: 0, want: 0 };
    c.struck = 2.5;
    let least = 8;
    for (let k = 0; k < 40; k++) (cab.x += 0.8), step(() => {}, [cab]), (least = Math.min(least, c.v));
    assert.ok(least > 4, `${ahead} m ahead of the cab, ${aside} m aside: down to ${least.toFixed(1)}`);
  }
});
/** A one-way street of 300 metres that goes straight on into others, each as wide and with as many lanes as it says. */
const along = (...ways) => new Nav().read({ names: [['', '']], boundary: [], nodes: [0, ...ways].map((_, i) => [i * 3000, 0]), edges: ways.map(([half, n], i) => [i, i + 1, 1, 0, 1, half * 20, 50, 1, n, [i * 3000, 0, i * 3000 + 3000, 0], 15, 0, 0]) });
test('where a street goes on wider, narrower or with fewer lanes, nobody swerves: they are over there in good time', () => {
  for (const [ways, k] of [[[[3.6, 2], [5.1, 3]], 0], [[[3.6, 2], [5.1, 3]], 1], [[[5.1, 3], [3.6, 2]], 2], [[[5.1, 3], [2.9, 1]], 0], [[[5.1, 3], [2.9, 1]], 2]]) for (const kind of [0, MOTO]) {
    const town = along(...ways), flow = new Flow(town, 0), c = flow.make(flow.lane(town.edges[0], 1, k), 100, { kind, eager: 1, think: 0 });
    let most = 0;
    flow.plan(c), flow.add(c), (c.v = 11);
    for (let i = 0; i < 400 && c.x < 420; i++) (flow.time += 0.1), flow.step(0.1, [{ x: 300, z: 60, h: 0, has: 0, want: 0 }], 0), (most = Math.max(most, Math.abs(c.h)));
    assert.ok(c.x > 420 && most < 0.17, `from lane ${k} of ${ways[0][1]} into ${ways[1][1]}: ${most.toFixed(2)} radians aslant, at ${c.x.toFixed()}`);
  }
});
test('a street that the map lets begin half a metre behind itself does not end there', () => {
  // two streets of 150 metres and one that crosses them; where the second begins there is a point behind the junction
  const N = [[0, 0], [1500, 0], [3000, 0], [1500, 1500]], street = (a, b, lanes, pts) => [a, b, 1, 0, 1, lanes * 34, 50, 1, lanes, pts, 15, 0, 0];
  for (const back of [0, 1, 5, 10]) {
    const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [street(0, 1, 3, [0, 0, 1500, 0]), street(1, 2, 3, [1500, 0, 1500 - back, back / 5, 3000, 0]), street(1, 3, 1, [1500, 0, 1500, 1500])] });
    const flow = new Flow(town, 0), L = flow.lane(town.edges[1], 1, 1), first = L.at(0, [0, 0]), next = L.at(6, [0, 0]);
    assert.ok(flow.goes(town.edges[0], 1).length === 2, `${back / 10} m back: ${flow.goes(town.edges[0], 1)}`);
    assert.ok(Math.abs(next[1] - first[1]) < 0.1, `and its lane begins ${(next[1] - first[1]).toFixed(1)} m aside`);
    let straight = 0;
    for (let k = 0; k < 60; k++) { const c = flow.make(flow.lane(town.edges[0], 1, 1), 60, { kind: 0, eager: 1, think: 0 }); flow.plan(c), (straight += c.route.some((P) => P.lane && P.e === town.edges[1])); }
    assert.ok(straight > 40, `${straight} of 60 go straight on`);
  }
});
test('where the map has two points on top of each other, the lanes do not go sideways across the street', () => {
  const N = [[0, 0], [3000, 0]];
  for (const [x, z] of [[0, 3], [2, -1], [-1, 2]]) for (const at of [0, 3000]) {
    const pts = at ? [0, 0, at + x, z, 3000, 0] : [0, 0, x, z, 3000, 0], town = new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [[0, 1, 1, 0, 1, 134, 50, 1, 4, pts, 15, 0, 0]] }), flow = new Flow(town, 0);
    for (let k = 0; k < 4; k++) for (let L = flow.lane(town.edges[0], 1, k), s = 0; s <= L.len; s += 0.5) assert.ok(L.at(s, [0, 0, 0, 0])[2] > 0.97, `lane ${k}, ${s} m along it`);
  }
  // and on the map: no lane of an avenue begins or ends across it
  const flow = new Flow(nav, 0), askew = nav.edges.filter((e) => e?.main && e.cls <= 1 && e.fwd.some((_, k) => [0, 1].some((end) => {
    const L = flow.lane(e, 1, k), [, , x, z] = L.at(end * L.len, [0, 0, 0, 0]);
    return ![0, 3, 6, 9, 12].some((far) => { const [, , u, w] = nav.at(e, end ? Math.max(e.len - far, 0.1) : Math.min(far + 0.1, e.len), 1); return x * u + z * w > 0.76; }); // some streets have a bend there
  })));
  assert.deepEqual(askew.map((e) => e.i), []);
});
test('no big street of the map ends for the cars where it goes straight on', () => {
  const flow = new Flow(nav, 0), lost = [];
  for (const e of nav.edges) if (e?.main && e.cls < 3) for (const dir of e.one ? [1] : [1, -1]) {
    const [, , dx, dz] = nav.at(e, e.len - Math.min(5, e.len / 2), dir), on = nav.nodes[dir > 0 ? e.b : e.a].out.filter((o) => o.e !== e && o.e.main && o.e.cls <= 4 && (([, , x, z]) => dx * x + dz * z)(nav.at(o.e, Math.min(5, o.e.len / 2), o.dir)) > 0.8);
    if (on.length && !flow.goes(e, dir).length) lost.push(`${nav.names[e.name]?.[0]} #${e.i}`);
  }
  assert.deepEqual(lost, []);
});
test('where the lane of the buses begins, whoever is still in it goes over within twenty or thirty metres, and not at once', () => {
  const town = along([5.1, 3], [5.1, 3]);
  town.edges[1].bus = 1;
  for (const bus of [false, true]) {
    const flow = new Flow(town, 0), c = flow.make(flow.lane(town.edges[0], 1, 2), 285, { kind: 0, eager: 1, think: 0 }), ahead = bus && flow.make(flow.lane(town.edges[1], 1, 2), 12, { kind: BUS, think: 0 });
    let most = 0;
    for (const o of [c, ahead]) if (o) flow.plan(o), flow.add(o);
    c.v = 11;
    for (let i = 0; i < 100 && c.x < 360; i++) (flow.time += 0.1), flow.step(0.1, [{ x: 300, z: 60, h: 0, has: 0, want: 0 }], 0), (most = Math.max(most, Math.abs(c.h))), assert.ok(!ahead || !touch(c, ahead));
    assert.ok(c.x > 340 && c.route[c.i].k === 1 && (bus || most < 0.17), `${most.toFixed(2)} radians aslant, at ${c.x.toFixed()}`);
  }
});
test('the lanes of the map stay in their street when they lean over to the next one', () => {
  for (const e of nav.edges) if (e?.main && e.cls <= 4 && e.i % 7 === 0) for (const dir of e.one ? [1] : [1, -1]) for (let k = 0; k < (dir > 0 ? e.fwd : e.bwd).length; k++) {
    const flow = (nav.leaning ??= new Flow(nav, 0)), L = flow.lane(e, dir, k), off = flow.off(L), [lo, hi] = dir > 0 ? e.free : [-e.free[1], -e.free[0]];
    for (const s of [0, L.len]) if (Math.abs(L.leant(s)) > 0.01) assert.ok(off + L.leant(s) > Math.min(lo, off) - 0.01 && off + L.leant(s) < Math.max(hi, off) + 0.01, `${L.key}: ${off} and ${L.leant(s)}`);
  }
});
test('where a street has a lane more for those who turn off, the others have a lane each beyond the junction, and nobody has to swerve for it', () => {
  const flow = new Flow(nav, USUAL), crowded = [], aside = [];
  let seen = 0;
  for (const e of nav.edges) for (const dir of e.main && e.cls < 5 ? (e.one ? [1] : [1, -1]) : []) {
    const { lo, hi } = flow.lanes(e, dir), node = nav.nodes[dir > 0 ? e.b : e.a];
    for (const o of hi > lo ? node.out : []) {
      if (o.e === e || !o.e.main || o.e.cls > 4 || !flow.lanes(o.e, o.dir).n) continue;
      const heirs = [];
      for (let k = lo; k <= hi; k++) heirs.push(flow.heir(e, dir, k, o.e, o.dir));
      if (heirs.every((q) => q === null)) continue;
      seen++;
      const on = heirs.filter((q) => q >= 0);
      if (new Set(on).size < on.length || on.length !== flow.lanes(o.e, o.dir).hi - flow.lanes(o.e, o.dir).lo + 1) crowded.push(`${nav.names[e.name]?.[0]} ${Math.round(node.x)},${Math.round(node.z)}: ${heirs}`);
      heirs.forEach((q, k) => q >= 0 && aside.push(flow.turn(flow.lane(e, dir, lo + k), flow.lane(o.e, o.dir, q)).jog));
    }
  }
  assert.ok(seen > 40, `${seen}`), assert.deepEqual(crowded, []);
  aside.sort((a, b) => Math.abs(a) - Math.abs(b));
  assert.ok(Math.abs(aside[Math.floor(aside.length * 0.9)]) < 1.6, `${aside.slice(-20)}`);
});
test('whoever stands before a junction and gets their turn sets off, and does not lose it while the foot comes off the brake', () => {
  // they had to begin to wait all over again, and so the first car of a lane could stand at a light for a whole green, with all the others behind it
  let given = [], lost = 0, all = 0;
  const wants = new Map(); // who has a foot on the pedal: whoever still has somebody in front of them asks as well, and need not keep it
  const once = (flow) => { const may = flow.mayEnter, move = flow.move; flow.move = (c, P, dt, a, ...more) => { wants.set(c, a > 0.05); return move.call(flow, c, P, dt, a, ...more); }; flow.mayEnter = (c, T, dist, chain, next) => { const had = flow.boxes.get(T.node)?.has(c), yes = may.call(flow, c, T, dist, chain, next); if (yes && !had && c.v < 0.05 && c.stood > 5) given.push([c, T.node]); return yes; }; return flow; };
  let watched = null;
  stand(0, 0, 18, 120, (flow) => {
    if (flow !== watched) once((watched = flow));
    for (const [c, node] of given) if (flow.nav.nodes[node].deg > 2 && wants.get(c)) all++, lost += !flow.boxes.get(node)?.has(c);
    given = [];
  });
  assert.ok(all > 80, `${all}`), assert.ok(lost < all * 0.1, `${lost} of ${all}`);
});
test('hardly anybody turns left at lights across the other half of an avenue, where there is no room to wait for a gap', () => {
  const flow = new Flow(nav, USUAL), way = (o, l) => { const [, , x, z] = nav.at(o.e, 0.1, o.dir), [, , dx, dz] = nav.at(l.e, l.e.len - 0.1, l.dir); return dx * x + dz * z > 0.75 ? 'on' : dx * z - dz * x < 0 ? 'left' : 'right'; };
  let places = 0, left = 0, all = 0;
  for (const { e, dir, node } of nav.stops) {
    const { n, lo } = flow.lanes(e, dir), outs = nav.nodes[node].out.filter((o) => o.e !== e && o.e.main && o.e.cls < 5 && flow.lanes(o.e, o.dir).n), to = (w) => outs.filter((o) => way(o, { e, dir }) === w);
    if (!n || e.cls > 2 || !to('on').length || !to('left').some((o) => o.e.len < 20)) continue;
    places++;
    for (let i = 0; i < 40; i++) { const next = flow.after(flow.lane(e, dir, lo), { kind: 0 }); all++, left += !!next && next.e.len < 20 && way(next, { e, dir }) === 'left'; }
  }
  assert.ok(places > 10, `${places}`), assert.ok(left > 0 && left < all * 0.12, `${left} of ${all} at ${places} places`);
});

test('a motorcycle gets past a queue only on the side to which it is about to turn', () => {
  // three lanes, and a street to each side at the end
  const N = [[0, 0], [200, 0], [400, 0], [200, 200], [200, -200]], street = (a, b, lanes) => [a, b, 1, 0, 1, lanes * 17 + 3, 50, 1, lanes, [N[a], N[b]].flatMap(([x, z]) => [x * 10, z * 10]), 15, 0, 0];
  const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N.map(([x, z]) => [x * 10, z * 10]), edges: [street(0, 1, 3), street(1, 2, 3), street(1, 3, 2), street(1, 4, 2)] }, null);
  const [from, on, right, left] = town.edges;
  for (const [to, sides] of [[right, [1]], [left, [-1]], [on, [-1, 1]]]) {
    const flow = new Flow(town, 0), L = flow.lane(from, 1, 1), T = flow.turn(L, flow.lane(to, 1, 1)), put = (s, kind) => { const c = flow.make(L, s, { kind, think: 0, free: true }); return c.route.push(T, T.to), flow.plan(c), flow.add(c), c; };
    const queue = [6, 12, 18, 24].map((back) => put(L.len - back, 0)), bike = put(L.len - 50, MOTO), others = [0, 2].flatMap((k) => { const M = flow.lane(from, 1, k); return [6, 16, 26, 36, 46].map((back) => { const c = flow.make(M, M.len - back, { think: 0, free: true }); return flow.plan(c), flow.add(c), c; }); });
    bike.v = 7;
    let far = 0;
    for (let k = 0; k < 60; k++) {
      for (const c of queue) c.v = 0, (c.s = L.len - 6 * (queue.indexOf(c) + 1)), (c.i = 0);
      for (const c of others) c.v = 0;
      (flow.time += 0.1), flow.step(0.1, [{ x: 180, z: 60, h: 0, has: 0, want: 0 }], 0);
      if (bike.route[bike.i] === L && Math.abs(bike.side) > Math.abs(far)) far = bike.side;
    }
    assert.ok(Math.abs(far) > 1 && sides.includes(Math.sign(far)), `${far.toFixed(1)} m to the side for ${sides}`);
  }
});
test('a motorcycle keeps to the edge of its lane when a cab comes up behind it, and the cab gets past', () => {
  const road = new Nav().read({ names: [['', '']], boundary: [], nodes: [[0, 0], [6000, 0]], edges: [[0, 1, 1, 0, 0, 74, 50, 1, 4, [0, 0, 6000, 0], 15, 0, 0]] });
  for (const [k, by] of [[0, 0.5], [1, -0.95]]) { // the cab stays in its lane as well. In the lane at the middle of the road it goes to the left, in the one by the kerb to the right
    const flow = new Flow(road, 0), c = flow.make(flow.lane(road.edges[0], 1, k), 150, { kind: MOTO, think: 0 });
    flow.plan(c), flow.add(c), (c.v = 7), (c.eager = 7 / c.route[0].v);
    const z = c.z - c.side + by, cab = { x: c.x - 25, z, h: 0, v: 11, has: 0, want: 0 };
    let least = 9;
    for (let n = 0; n < 150; n++) {
      // it brakes behind the motorcycle for as long as that is in its way
      const apart = Math.abs(c.z - z) - c.hw - 0.9;
      (cab.v = apart > 0.1 || cab.x > c.x || c.x - cab.x > 9 ? 11 : c.v), (cab.x += cab.v * 0.1);
      (flow.time += 0.1), (flow.cabs = [cab]), flow.step(0.1, [cab], 0);
      if (Math.abs(cab.x - c.x) < 2.3 + c.len / 2) least = Math.min(least, Math.abs(c.z - z) - c.hw - 0.9);
    }
    assert.ok(cab.x > c.x + 8, `lane ${k}: the cab is still behind it, ${(c.x - cab.x).toFixed()} m`);
    assert.ok(least > 0.09, `lane ${k}: ${least.toFixed(2)} m between them`);
  }
});
test('in a street with two directions no motorcycle gets past a queue on the side of the others', () => {
  let some = 0;
  const flow = new Flow(nav, 0);
  for (const e of nav.edges) if (e?.main && !e.one && e.fwd.length === 1) for (const dir of [1, -1]) {
    const L = { e, dir, k: 0 }, to = flow.gap(L), middle = ((e.fwd[0] - e.bwd[0]) / 2) * dir;
    if (to !== null) some++, assert.ok(flow.off(L) + to - HALF[MOTO] > middle, `street ${e.i}: ${to}`);
  }
  assert.ok(some > 100, `${some}: they wait everywhere`);
});
test('no taxis drive by: every one in town is a player', () => {
  const flow = new Flow(nav, 0), e = nav.edges.find((e) => e.main && e.cls === 2 && !e.one), p = { x: 0, z: 0, long: 0, want: 80 }, looks = new Map();
  for (const hour of [1, 8, 13, 21]) for (let k = 0; k < 2000; k++) { const { look, taxi } = flow.kind(e, 1, hour, p); assert.ok(!taxi); looks.set(look, (looks.get(look) || 0) + 1); }
  assert.deepEqual([...looks.keys()].sort(), [POLICE, undefined]);
  assert.ok(looks.get(POLICE) < 160, 'and they are not all police instead');
});

test('every kind has a length and a width', () => {
  assert.equal(LENS.length, HALF.length);
  assert.ok(LENS[COACH] > 10);
});
test('whoever drives fast along an avenue has cars ahead of them as well', { timeout: 120_000 }, () => {
  // Kifisias northwards. A cab at 90 is through the last bit it cannot see in two seconds
  const way = [], start = nav.nearest(2326, -1215, 400, (e) => e.main && e.cls < 2 && nav.names[e.name]?.includes('Κηφισίας'));
  for (let { e } = start, dir = nav.at(e, 1, 1)[3] < 0 ? 1 : -1; way.length < 2500; ) {
    for (let s = 0; s < e.len; s++) way.push([...nav.at(e, s, dir)]);
    const [, , x, z] = nav.at(e, e.len - 0.1, dir), on = nav.nodes[dir > 0 ? e.b : e.a].out.filter((o) => o.e !== e && o.e.main).map((o) => [o, (([, , a, b]) => a * x + b * z)(nav.at(o.e, 0.1, o.dir)) + (o.e.name === e.name ? 0.5 : 0)]).sort((a, b) => b[1] - a[1])[0];
    ({ e, dir } = on[0]);
  }
  const count = (v) => {
    seed = 7;
    const flow = new Flow(nav, USUAL), me = { x: 0, z: 0, h: 0, v: 0, fresh: true };
    let n = 0, k = 0;
    for (let s = 700; k < 320; k++) {
      if (k > 80) (me.v = v), (s += v / 10);
      const [x, z, dx, dz] = way[Math.floor(s)];
      Object.assign(me, { x, z, h: Math.atan2(dz, dx) }), (flow.time = 1000 + k / 10), flow.fill([me], 13), flow.step(0.1, [me], 0);
      if (k >= 220) n += flow.cars.filter((c) => { const a = c.x - x, b = c.z - z, d = Math.hypot(a, b); return d < 250 && a * dx + b * dz > d * 0.9; }).length / 100;
    }
    return n;
  };
  const still = count(0), fast = count(25);
  assert.ok(still > 8 && fast > still * 0.5, `${still.toFixed(1)} ahead of somebody who stands, ${fast.toFixed(1)} at 90 km/h`);
});
test('two who drive side by side at the same speed make a way for a cab that comes up behind them, and for nobody else', () => {
  const apart = (mine, behind = 14) => { // how many metres are between the two after eight seconds, more than there were, and who is ahead: above 0 it is the left one
    const { flow, two: [c] } = pair([0], 0, 11), e = c.route[0].e, o = flow.make(flow.lane(e, 1, 1 - c.route[0].k), c.s + 1, { think: 0 }), cab = { x: 0, z: 0, h: 0, v: 12, has: 0, want: 0 };
    flow.plan(o), flow.add(o), (o.v = 11);
    for (const p of [c, o]) p.eager = 11 / p.route[0].v;
    const [left, right] = c.route[0].k ? [o, c] : [c, o], follows = mine === 'left' ? left : right, was = left.s - right.s;
    for (let k = 0; k < 80; k++) {
      (cab.x = follows.x - behind - follows.len / 2), (cab.z = follows.z), (cab.v = follows.v), (flow.time += 0.1), (flow.cabs = [cab]), flow.step(0.1, [cab], 0);
      assert.ok(!touch(c, o) && left.v > 7 && right.v > 7, 'nobody brakes for it');
    }
    assert.ok(left.route[left.i].k === 0 && right.route[right.i].k === 1, 'and nobody changes lanes in front of it');
    return left.s - right.s - was;
  };
  for (const lane of ['left', 'right']) assert.ok(apart(lane) > 12, `a cab in the ${lane} lane: ${apart(lane).toFixed(1)} m`);
  assert.ok(Math.abs(apart('left', 60)) < 2, 'nobody is behind them');
});
test('nobody comes out of a side street so close in front of a cab that it has to brake hard, and they do come out once it is past', () => {
  // a street from the west to the east, and a small one that comes up to it from the south
  const N = [[-400, 0], [0, 0], [400, 0], [0, 150]], town = new Nav().read({
    names: [['', '']], boundary: [], nodes: N.map(([x, z]) => [x * 10, z * 10]),
    edges: [[0, 1, 2], [1, 2, 2], [3, 1, 4]].map(([a, b, cls]) => [a, b, cls, 0, 0, cls > 3 ? 60 : 90, 50, 1, 2, [N[a], N[b]].flatMap(([x, z]) => [x * 10, z * 10]), 15, 0, 0]),
  }), side = town.edges[2], street = town.edges[0];
  let out = 0, runs = 0;
  for (const first of [2, 3, 5, 7]) for (let far = 40; far <= 140; far += 10) {
    seed = first;
    const flow = new Flow(town, 0), c = flow.make(flow.lane(side, 1, 0), side.len - 34, { think: 0 }), lane = flow.lane(street, 1, 0), cab = { x: -far, z: 0, h: 0, v: 14, has: 0, want: 0 };
    flow.plan(c), flow.add(c), (c.v = 8), runs++;
    const at = [0, 0, 0, 0];
    lane.at(200, at), (cab.z = at[1]);
    for (let k = 0; k < 250; k++) {
      (cab.x += 1.4), (flow.time += 0.1), (flow.cabs = cab.x < 300 ? [cab] : []), flow.step(0.1, [cab], 0);
      if (!flow.cars.includes(c) || (c.i > 1 && c.s > 15)) break; // from there on it is somebody in the same street, who may be slower
      const gap = c.x - cab.x - 2.3 - Math.abs(Math.cos(c.h)) * (c.len / 2) - Math.abs(Math.sin(c.h)) * c.hw, along = Math.max(0, c.v * Math.cos(c.h));
      if (Math.abs(c.z - cab.z) < 0.9 + Math.abs(Math.sin(c.h)) * (c.len / 2) + Math.abs(Math.cos(c.h)) * c.hw && gap > -4 && along < 14) assert.ok((14 - along) ** 2 / (2 * Math.max(gap, 0.1)) < 4, `from ${far} m away the cab has to brake for it: ${gap.toFixed(1)} m, and it drives ${along.toFixed(1)}`);
    }
    out += c.i > 0 || !flow.cars.includes(c);
  }
  assert.equal(out, runs);
});
test('they see a cab that comes round a bend, and on an avenue nobody turns left right in front of one', () => {
  const town = (N, E) => new Nav().read({
    names: [['', '']], boundary: [], nodes: N.map(([x, z]) => [x * 10, z * 10]),
    edges: E.map(([a, b, cls, mid = []]) => [a, b, cls, 0, 0, cls > 3 ? 60 : 90, 50, 1, 2, [N[a], ...mid, N[b]].flatMap(([x, z]) => [Math.round(x * 10), Math.round(z * 10)]), 15, 0, 0]),
  });
  // the quay round a small harbour, with a street that comes down to it from outside and one from inside, and an avenue that is straight
  const R = 80, on = (a) => [R * Math.sin(a), R - R * Math.cos(a)], arc = (from) => Array.from({ length: 13 }, (_, i) => on(from + (i + 1) / 10));
  const quay = (side) => town([on(-1.4), [0, 0], on(1.4), [0, side * 150]], [[0, 1, 2, arc(-1.4)], [1, 2, 2, arc(0)], [3, 1, 4]]);
  const avenue = (cls, small) => town([[-400, 0], [0, 0], [400, 0], [0, 150]], [[0, 1, cls], [1, 2, cls], [3, 1, small]]);
  // who: the street that the other one is in, and which way. to: where it turns, if that matters. cab: the streets that the cab drives through, and which way
  const cases = {
    'from outside the bend': [quay(-1), [2, 1], null, [0, 1, 1]], 'from outside, the other way': [quay(-1), [2, 1], null, [1, 0, -1]], 'from inside the bend': [quay(1), [2, 1], null, [0, 1, 1]],
    'from an avenue onto a larger one': [avenue(1, 2), [2, 1], null, [0, 1, 1]], 'left off an avenue': [avenue(1, 4), [1, -1], [2, -1], [0, 1, 1]],
  };
  for (const [name, [nav, [who, dir], to, [c1, c2, way]]] of Object.entries(cases)) for (const kind of [0, MOTO]) for (const v of [14, 16]) for (let far = 30; far <= 120; far += 10) {
    seed = 3;
    const flow = new Flow(nav, 0), from = flow.lane(nav.edges[who], dir, 0), c = flow.make(from, from.len - 34, { kind, think: 0 }), says = `${name}, ${kind ? 'a motorcycle' : 'a car'}, a cab at ${v} m/s from ${far} m away`;
    if (to) { const L = flow.lane(nav.edges[to[0]], to[1], 0); c.route.push(flow.turn(from, L), L); }
    flow.plan(c), flow.add(c), (c.v = 8);
    const a = flow.lane(nav.edges[c1], way, 0), b = flow.lane(nav.edges[c2], way, 0), me = flow.make(a, Math.max(2, a.len - far), {}), cab = { h: 0, v, has: 0, want: 0 };
    me.route.push(flow.turn(a, b), b);
    let past = false, out = false;
    for (let k = 0; k < 300 && !out; k++) {
      me.s += v / 10;
      while (me.i < 2 && me.s > me.route[me.i].len) me.s -= me.route[me.i++].len;
      if (!(past ||= me.i === 2 && me.s > b.len - 10)) flow.pose(me);
      Object.assign(cab, { x: me.x, z: me.z, h: me.h }), (flow.time += 0.1), (flow.cabs = past ? [] : [cab]), flow.step(0.1, [cab], 0);
      out = !flow.cars.includes(c) || (c.i > 1 && c.s > 15); // from there on it is somebody in the same street, who may be slower
      const ahead = !past && !out && (c.i > 0 || from.len - c.s < c.len / 2) && flow.blockage(me, c, c.len, 70, 0), close = v - c.v * Math.cos(c.h - me.h);
      if (ahead && ahead.gap > -4 && close > 0) assert.ok(close ** 2 / (2 * Math.max(ahead.gap, 0.1)) < 5, `${says} has to brake for it: ${ahead.gap.toFixed(1)} m`);
    }
    assert.ok(out, `${says}: it never gets out`);
  }
});
test('where a short street lies between two bends, one to each side, they drive through it in one go, stay in the road and do not jump aside when they change lanes or get another way', () => {
  // an avenue that goes on six metres to the side, over a short street between two junctions
  const N = [[0, 0], [1500, 0], [1600, 60], [3100, 60], [1500, -1500], [1600, 1500]], street = (a, b, lanes) => [a, b, 1, 0, 1, lanes * 34, 50, 1, lanes, [...N[a], ...N[b]], 15, 0, 0];
  const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [street(0, 1, 2), street(1, 2, 2), street(2, 3, 2), street(1, 4, 1), street(2, 5, 1)] }), ways = [];
  for (const even of [false, true]) for (const kind of [0, MOTO, COACH]) {
    const flow = new Flow(town, 0);
    if (!even) flow.evenly = () => 0;
    const L = [0, 1, 2].map((i) => flow.lane(town.edges[i], 1, 1)), c = flow.make(L[0], 70, { kind, eager: 1, think: -1e9 });
    c.route = [L[0], flow.turn(L[0], L[1]), L[1], flow.turn(L[1], L[2]), L[2]];
    flow.plan(c), flow.pose(c, true), flow.add(c), (c.v = 6);
    let turning = 0, most = 0;
    for (let k = 0, was = { ...c }; k < 600 && c.x < 230; k++, was = { ...c }) {
      flow.time += 0.1, flow.step(0.1, [{ x: 150, z: 60, h: 0, has: 0, want: 0 }], 0);
      const by = Math.abs(Math.atan2(Math.sin(c.h - was.h), Math.cos(c.h - was.h)));
      (turning += by), (most = Math.max(most, Math.abs((c.z - was.z) * Math.cos(was.h) - (c.x - was.x) * Math.sin(was.h)) - Math.hypot(c.x - was.x, c.z - was.z) * 0.45));
      assert.ok(town.nearest(c.x, c.z, 3.4, () => true), `out of the road at ${c.x.toFixed()},${c.z.toFixed()}`);
    }
    assert.ok(c.x > 229 && most < 0.05, `at ${c.x.toFixed()}, ${most.toFixed(2)} m aside at once`);
    ways.push(turning);
  }
  for (let k = 0; k < 3; k++) assert.ok(ways[k + 3] < ways[k] * 0.8, `${ways.map((w) => w.toFixed(2))} radians in all, first as the map has it and then evened out`);
  // somebody in the middle of it gets another way: it stays where it is
  for (const kind of [0, LORRY]) {
    const flow = new Flow(town, 0), [A, B] = [0, 1].map((k) => flow.lane(town.edges[0], 1, k)), c = flow.make(B, B.len - 12, { kind });
    flow.plan(c), flow.pose(c, true);
    const { x, z } = c;
    flow.reroute(c, () => { (c.route = [A]), (c.i = 0), (c.s = A.len - 12), (c.bends = null), flow.plan(c); });
    flow.pose(c, true);
    assert.ok(Math.abs(c.side) > 2 && Math.hypot(c.x - x, c.z - z) < 0.4, `${Math.hypot(c.x - x, c.z - z).toFixed(2)} m from where it was`);
  }
});

test('a bus takes a tight corner as buses do: the front swings out, the back wheels roll after it and do not slide, and all of them stay on the road', () => {
  const N = [[0, 0], [-900, 0], [900, 0], [0, -900], [0, 900]], town = new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [1, 2, 3, 4].map((b) => [0, b, 1, 0, 0, 42, 50, 1, 1, [...N[0], ...N[b]], 15, 0, 0]) }), flow = new Flow(town, 0);
  const from = flow.lane(town.edges[0], -1, 0);
  for (const e of [town.edges[2], town.edges[3]]) {
    const to = flow.lane(e, 1, 0), T = flow.turn(from, to), c = flow.make(from, 30, { kind: BUS });
    (c.route = [from, T, to]), (c.i = 1), (c.s = 0), (c.bends = null);
    let was = null, slid = 0, off = 0, moved = 0;
    for (let s = -14; s < T.len + 20; s += 0.25) {
      const [x, z, h] = flow.stance(c, s, 0), cs = Math.cos(h), sn = Math.sin(h), at = (u, v) => [x + cs * u - sn * v, z + sn * u + cs * v], [a, b] = at(-2.65, 0);
      for (const [u, v] of [[3.25, 1.1], [3.25, -1.1], [-2.65, 1.1], [-2.65, -1.1]].map((q) => at(...q))) off = Math.max(off, Math.min(Math.abs(u), Math.abs(v)) - 4.2); // the two streets lie along the axes
      if (was) (slid = Math.max(slid, Math.abs((b - was[1]) * cs - (a - was[0]) * sn))), (moved = Math.max(moved, Math.hypot(x - was[2], z - was[3])));
      was = [a, b, x, z];
    }
    assert.ok(slid < 0.05, `${slid.toFixed(3)} m to the side for every 0.25 m on`);
    assert.ok(off < 0.35, `${off.toFixed(2)} m out of the road`);
    assert.ok(moved * (T.swing?.[3] ?? 1) < 0.4, `it shoots round: ${moved.toFixed(2)} m for every 0.25 m, at ${T.swing?.[3]} of the speed`);
  }
});

test('a bus that turns with somebody in the lane beside it does not hit them with its nose or its tail', () => {
  for (const k of [0, 1]) for (const ahead of [-20, -14, -8, -4, 0, 6]) {
    const flow = new Flow(lineOf(2, []), 0), [to, , , from] = flow.nav.edges, all = [[BUS, k, 155], [0, 1 - k, 155 + ahead]].map(([kind, k, s]) => {
      const A = flow.lane(from, 1, k), B = flow.lane(to, 1, k), c = flow.make(A, s, { kind, think: 0 });
      (c.route = [A, flow.turn(A, B), B]), (c.i = 0), flow.plan(c), flow.pose(c, true), flow.add(c);
      return c;
    }), [bus, car] = all, where = `bus in lane ${k}, the other ${ahead} m ahead`;
    until(flow, 60, () => all.every((c) => c.x > 40), `${where}: somebody does not get round`, () => assert.ok(!touch(bus, car, 0.4), `${where}: they hit each other at ${car.x.toFixed()}, ${car.z.toFixed()}`));
  }
});

test('the scrap collector never drives into a dead end', () => {
  const flow = new Flow(nav, 0), dead = nav.edges.filter((e) => e.main && (e.cls === 3 || e.cls === 4) && e.len > 30 && !e.one && flow.leads(e, 1) !== flow.leads(e, -1)); // one way out, the other way nowhere
  assert.ok(dead.length > 100, `${dead.length} dead ends`);
  seed = 3;
  let came = 0;
  for (const e of dead.slice(0, 150)) {
    const [x, z] = nav.at(e, e.len / 2, 1), round = new Round(flow, 0);
    for (let k = 0; k < 40; k++) {
      round.wait = 0;
      round.update(0.1, { x, z }, 12, []);
      const c = round.truck;
      if (!c) continue;
      const L = c.route[c.i];
      came++, assert.ok(flow.leads(L.e, L.dir), `${nav.names[L.e.name]?.[0]} #${L.e.i} leads nowhere`);
      flow.remove(c), (round.truck = null);
    }
  }
  assert.ok(came > 60, `it came ${came} times`);
});

test('a queue on an avenue stands across a small street, but not where another avenue comes in', () => {
  // Μεσογείων, where Βασιλίσσης Σοφίας comes in, 30 December: the queue stood in the junction and nobody from there got into it any more
  const N = [[0, 0], [2000, 0], [4000, 0], [1000, -1500]], street = (a, b, cls) => [a, b, cls, 0, 1, 60, 50, 1, 1, [...N[a], ...N[b]], 15, 0, 0];
  for (const [other, inside] of [[4, true], [1, false]]) {
    seed = 3;
    const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [street(0, 1, 1), street(1, 2, 1), street(3, 1, other)] }), flow = new Flow(town, 0);
    const [A, B] = [0, 1].map((k) => flow.lane(town.edges[k], 1, 0)), last = flow.make(B, 3.5, { think: 0 }), c = flow.make(A, A.len - 60, { think: 0 }); // the last one of the queue has its tail right behind the junction
    for (const o of [last, c]) flow.plan(o), flow.pose(o, true), flow.add(o);
    for (let k = 0; k < 200; k++) flow.time += 0.1, flow.step(0.1, [{ x: 150, z: 60, h: 0, has: 0, want: 0 }], 0), (last.s = 3.5), (last.v = 0);
    assert.ok(c.v < 0.1 && c.route[c.i].len - c.s < 12, `it has come up to the junction: ${c.i}, ${c.s.toFixed(1)}`);
    assert.equal(c.i > 0 || c.s + c.len / 2 > A.len, inside, `the other street is of class ${other}, and it stands ${(A.len - c.s - c.len / 2).toFixed(1)} m before the junction`);
  }
});

test('who looks for room beyond a junction counts the motorcycles in the line, and the one right ahead that is about to go in', () => {
  // Αλεξάνδρας at Ασκληπιού, 2 January 2027: they were promised room that others took, and stood in the junction while Ασκληπιού had green
  const N = [[0, 0], [2000, 0], [4000, 0], [1000, -1500]], street = (a, b) => [a, b, 1, 0, 1, 60, 50, 1, 1, [...N[a], ...N[b]], 15, 0, 0];
  const may = (more) => {
    const flow = new Flow(new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [street(0, 1), street(1, 2), street(3, 1)] }), 0), [A, B] = [0, 1].map((k) => flow.lane(flow.nav.edges[k], 1, 0));
    const at = (L, s, kind, v) => { const c = flow.make(L, s, { kind, think: 0, free: true }); return flow.plan(c), flow.pose(c, true), flow.add(c), (c.v = v), c; };
    at(B, 12, 0, 0), more(at, A, B); // the last one that stands: one car has room behind it, and no more
    const c = at(A, A.len - 11, 0, 5);
    flow.step(0.001, [{ x: 190, z: 60, h: 0, has: 0, want: 0 }], 0);
    return !!flow.boxes.get(1)?.has(c);
  };
  assert.equal(may(() => {}), true, 'there is room for it');
  assert.equal(may((at, A, B) => [2, 5].forEach((s) => at(B, s, MOTO, 3))), false, 'two motorcycles have taken it');
  assert.equal(may((at, A) => at(A, A.len - 4, 0, 5)), false, 'the one ahead of it will');
});

test('two motorcycles side by side do not wait for each other at every green light', () => {
  // Αμαλίας, before the tram, 30 December: one had swung in beside the other, a hand's breadth ahead, and pointed across it
  const N = [[0, 0], [4000, 0], [8000, 0], [4000, -4000]], street = (a, b) => [a, b, 1, 0, 1, 90, 50, 1, 2, [...N[a], ...N[b]], 15, 0, 0];
  const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [street(0, 1), street(1, 2), street(3, 1)] });
  for (const ahead of [0.02, 0]) {
    const flow = new Flow(town, 0), L = flow.lane(town.edges[0], 1, 1), first = flow.make(L, 200 + ahead, { kind: MOTO, think: -1e9 }), second = flow.make(L, 200, { kind: MOTO, think: -1e9 });
    for (const c of [first, second]) flow.plan(c), flow.pose(c, true), flow.add(c);
    (first.side = -1.02), (second.side = second.slip = -1.46), (second.slipOn = L);
    for (const c of [first, second]) flow.pose(c, true);
    (first.h -= 0.32), (second.x += 0.25); // as they stood where the street bends
    for (let k = 0; k < 100; k++) flow.time += 0.1, flow.step(0.1, [{ x: 150, z: 60, h: 0, has: 0, want: 0 }], 0);
    assert.ok(first.x > 215 && second.x > 215, `after ten seconds they are ${(first.x - 200).toFixed(1)} and ${(second.x - 200).toFixed(1)} m further on`);
  }
});

test('a motorcycle does not wait at the lights where those from another street come past', () => {
  // the small street that runs from Αμαλίας up beside Βασιλίσσης Σοφίας, before Syntagma: to the left of its lane those from Σοφίας come out of the junction (30 December)
  const flow = new Flow(nav, 0), find = (x, z, h) => { const e = nav.nearest(x, z, 8, (e) => e.main && e.one && e.pts[0][0] < x === h > 0).e; return flow.lane(e, 1, 0); };
  const small = find(105, -70, 1), wide = find(105, -73.5, -1);
  assert.deepEqual([small.sig ? 1 : 0, flow.lanes(small.e, 1).n, flow.lanes(wide.e, 1).n], [1, 1, 3]);
  assert.equal(flow.gap(small, -1), null, 'not on its left');
  assert.ok(nav.edges.some((e) => e.main && e.one && flow.lanes(e, 1).n === 1 && flow.gap(flow.lane(e, 1, 0), -1) === -1.4), 'elsewhere they do');
  // three cars before the red light, a motorcycle behind them, and those from Σοφίας have to get out of the junction
  flow.time = 1000;
  while (flow.state(small) !== 2 || (flow.time -= 0.5, flow.state(small) === 2)) flow.time += 1;
  for (const [s, kind] of [[small.sig.s - 3, 0], [small.sig.s - 9.5, 0], [small.sig.s - 14, MOTO]]) { const c = flow.make(small, s, { kind, think: 0 }); flow.plan(c), flow.pose(c, true), flow.add(c); }
  const [, , rider] = flow.cars;
  let most = 0;
  for (let k = 0; k < 150; k++) (flow.time += 0.1), flow.step(0.1, [{ x: 140, z: -20, h: 0, has: 0, want: 0 }], 0), (most = Math.max(most, Math.abs(rider.side)));
  assert.ok(most < 0.5, `it moved ${most.toFixed(1)} m to the side`);
});

test('a motorcycle goes back into its lane beside a car that waits in another street', () => {
  // behind the junction before Syntagma: it had swung aside, the car at the end of the small street beside it waited for the lane to clear, and it waited for that car (30 December)
  const flow = new Flow(nav, 0), find = (x, z, h) => { const e = nav.nearest(x, z, 8, (e) => e.main && e.one && e.pts[0][0] < x === h > 0).e; return flow.lane(e, 1, 0); };
  const small = find(105, -70, 1), wide = find(105, -73.5, -1);
  const put = (L, s, kind, side) => { const c = flow.make(L, s, { kind, think: 0 }); flow.plan(c), (c.side = side), flow.pose(c, true), flow.add(c); return c; };
  const car = put(small, 18.8, 0, -0.1), rider = put(wide, 2.8, MOTO, 0.37), from = rider.x;
  flow.mayEnter = (c) => c !== car; // it is not let in
  for (let k = 0; k < 60; k++) (flow.time += 0.1), flow.step(0.1, [{ x: 140, z: -20, h: 0, has: 0, want: 0 }], 0);
  assert.ok(from - rider.x > 8, `it went ${(from - rider.x).toFixed(1)} m, ${rider.why}`);
});

test('nobody drives into a car that goes another way through the same junction', () => {
  // three streets that meet: one parts from another there, and one comes into it
  const N = [[0, 0], [1000, 0], [2000, 0], [400, 900], [1600, 900]], street = (a, b) => [a, b, 1, 0, 1, 40, 50, 1, 1, [...N[a], ...N[b]], 15, 0, 0];
  const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [street(0, 1), street(1, 2), street(3, 1), street(1, 4)] });
  const [west, east, inward, outward] = town.edges;
  for (const [name, mine, theirs] of [['parts', [west, east], [west, outward]], ['comes in', [west, east], [inward, east]]]) {
    const flow = new Flow(town, 0), way = ([a, b]) => { const A = flow.lane(a, 1, 0), B = flow.lane(b, 1, 0), T = flow.turn(A, B); return [A, T, B]; };
    const put = (R, i, s) => { const c = flow.make(R[i], s, { kind: 0, think: 0 }); return (c.route = R), (c.i = i), (c.s = s), flow.pose(c, true), flow.add(c), c; };
    const T = way(theirs)[1], stands = put(way(theirs), 1, name === 'parts' ? T.len * 0.3 : T.len * 0.8), comes = put(way(mine), 0, 60);
    flow.mayEnter = () => true; // it has been let in already
    comes.v = 10;
    let met = 0;
    for (let k = 0; k < 120; k++) (stands.v = 0), (stands.halt = 0), (stands.i = 1), (stands.s = name === 'parts' ? T.len * 0.3 : T.len * 0.8), flow.pose(stands, true), (flow.time += 0.1), flow.step(0.1, [{ x: 100, z: 30, h: 0, has: 0, want: 0 }], 0), (met += touch(stands, comes));
    assert.ok(comes.x > 80 && !met, `${name}: at ${comes.x.toFixed(1)}, ${met} times in the same place, ${comes.why}`);
  }
});

test('at lights, too, nobody waits for ever for somebody who is stuck in the junction', () => {
  // where Βασιλίσσης Σοφίας and Μεσογείων meet: a green is shorter than the time after which one goes past, and every red light began it anew (30 December)
  const N = [[0, 0], [1000, 0], [2000, 0], [1000, -900], [1000, 900]], street = (a, b) => [a, b, 1, 0, 1, 40, 50, 1, 1, [...N[a], ...N[b]], 15, 0, 0];
  const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [street(0, 1), street(1, 2), street(3, 1), street(1, 4)] }), [west, east, north, south] = town.edges;
  const flow = new Flow(town, 0), way = (a, b) => { const A = flow.lane(a, 1, 0), B = flow.lane(b, 1, 0); return [A, flow.turn(A, B), B]; }, mine = way(west, east), theirs = way(north, south), T = theirs[1];
  mine[0].sig = { s: mine[0].len - 2, cl: 1, ph: 0 };
  const put = (R, i, s, kind) => { const c = flow.make(R[i], s, { kind, think: 0 }); return (c.route = R), (c.i = i), (c.s = s), flow.pose(c, true), flow.add(c), c; };
  const past = flow.meet(T, mine[1])[0] + 1, rider = put(theirs, 1, past, MOTO), bus = put(mine, 0, mine[0].len - 2 - LENS[BUS] / 2 - 1, BUS); // its tail is not quite out of the way, but there is room
  flow.boxes.set(T.node, new Map([[rider, T]])), (rider.boxes = [[T.node, T]]);
  let met = 0, k = 0;
  for (; k < 1500 && bus.x < 130; k++) (rider.v = 0), (rider.i = 1), (rider.s = past), flow.pose(rider, true), (flow.time += 0.1), flow.step(0.1, [{ x: 100, z: 30, h: 0, has: 0, want: 0 }], 0), (met += touch(rider, bus));
  assert.ok(bus.x >= 130 && !met, `after ${k / 10} s at ${bus.x.toFixed(1)}, ${met} times in the same place, ${bus.why} ${bus.no}`);
});

/** Γρηγορίου Λαμπράκη in Larissa as it is: whether something stands in the way there depends on every bend. way: the lanes k through these streets, each given by where it begins and ends. */
function lampraki() {
  const larissa = ready(new Nav().read(JSON.parse(readFileSync(new URL('../../public/larissa/map/graph.json', import.meta.url), 'utf8')), null)), flow = new Flow(larissa, 0), near = (p, x, z) => Math.hypot(p[0] - x, p[1] - z) < 1.5;
  const street = ([x, z, x2, z2]) => larissa.edges.find((e) => near(e.pts[0], x, z) && near(e.pts.at(-1), x2, z2));
  const way = (k, ...streets) => streets.map((s) => flow.lane(street(s), 1, k)).flatMap((L, i, all) => (i ? [flow.turn(all[i - 1], L), L] : [L]));
  const put = (R, i, s, kind) => { const c = flow.make(R[i], s, { kind, think: 0 }); return (c.route = R), (c.i = i), (c.s = s), flow.pose(c, true), flow.add(c), c; };
  /** Until done, with somebody there to see it. stays: whoever does not move. */
  const run = (secs, stays, [x, z], done) => {
    const { s } = stays;
    let k = 0;
    for (; k < secs * 10 && !done(); k++) (stays.v = 0), (stays.s = s), flow.pose(stays, true), (flow.time += 0.1), flow.step(0.1, [{ x, z, h: 0, has: 0, want: 0 }], 0);
    return k / 10;
  };
  return { flow, way, put, run, lanes: (s) => flow.lanes(street(s), 1) };
}

test('a motorcycle between two lanes that bend goes back into its own, and not behind a car in the other one', () => {
  const streets = [[-459.5, -363.5, -368.4, -308], [-368.4, -308, -359.4, -297.4], [-359.4, -297.4, -358.1, -291.5]];
  for (const far of [2.2, 2.8, 3]) for (const s of [3.5, 4, 4.5, 4.8]) {
    const { flow, way, put, run } = lampraki(), car = put(way(0, ...streets), 2, far, 0), right = way(1, ...streets), rider = put(right, 1, s, MOTO);
    (rider.side = rider.slip = flow.gap(right[0])), (rider.slipOn = right[1]), flow.pose(rider, true);
    let met = 0;
    const took = run(40, car, [-340, -310], () => ((met += touch(rider, car)), rider.z > -294));
    assert.ok(took < 40 && !met, `after ${took} s at ${rider.x.toFixed(1)}, ${rider.z.toFixed(1)}, ${rider.why}, ${met} times in the same place, with the car ${far} m behind the bend`);
  }
});

test('whoever comes into an avenue over one of its lanes goes in when it is their turn, although there is no room behind the junction', () => {
  // Αγίου Χαραλάμπους: the one that waits at its end stands in the right lane of the avenue, and the left one, where it wants to go, is full. As soon as there was room those on the avenue took it, and the right lane stood
  const { flow, way, put, run } = lampraki(), after = [[-522, -412, -512, -401], [-512, -401, -463, -366]], side = [-549, -438, -522, -412], from = [-534, -499, -522, -412];
  const last = put(way(0, ...after), 0, 2, 0), waits = put(way(0, side, ...after), 0, 0, 0), right = way(1, from, ...after), car = put(right, 0, right[0].len - 30, 0);
  (waits.s = waits.route[0].len - waits.len / 2 - 1), flow.pose(waits, true);
  const took = run(60, last, [-500, -430], () => waits.x > -521);
  assert.ok(took < 60, `after ${took} s at ${waits.x.toFixed(1)}, ${waits.z.toFixed(1)}, ${waits.why} ${waits.no}`);
  flow.remove(last);
  run(60, put(way(0, after[1]), 0, 40, 0), [-500, -430], () => car.x > -500);
  assert.ok(car.x > -500, `the right lane is still at ${car.x.toFixed(1)}, ${car.why} ${car.no}`);
});

test('out of a small street they get into an avenue as well when it only moves at walking pace', () => {
  // Σιτρά in Larissa: the turn of the one that waited was over before the avenue had left the junction, and the next ones of the avenue came in
  const avenue = [[1167.2, -91.7, 1172.5, -62.6], [1172.5, -62.6, 1177.9, -33.4], [1177.9, -33.4, 1185.4, 10.2]];
  for (const every of [6, 12, 16]) {
    const { flow, way, put, lanes } = lampraki(), { lo, hi } = lanes(avenue[0]), main = [];
    for (let k = lo; k <= hi; k++) main.push(way(k, ...avenue));
    const side = way(0, [1111.4, -55.1, 1172.5, -62.6], ...avenue.slice(1)), waits = [4, 13, 22, 31].map((d) => put([...side], 0, side[0].len - d, 0));
    for (const R of main) for (let i = R.length - 1; i >= 0; i -= 2) for (let s = R[i].len - 3; s > 3; s -= 6.5) put([...R], i, s, 0);
    let k = 0;
    const inside = () => waits.filter((c) => flow.cars.includes(c) && c.route[c.i] === side[0]).length;
    for (; k < 3600 && inside() > 2; k++) {
      flow.time += 0.1;
      main.forEach((R, m) => { // of each lane the first one gets away every so many seconds, and another one comes at the back
        const E = R.at(-1), [head] = flow.cars.filter((c) => c.route[c.i] === E && c.s > E.len - 6).sort((a, b) => b.s - a.s);
        if (head && k % (every * 10) === m * 20) flow.remove(head);
        else if (head?.s > E.len - 3.2) (head.v = 0), (head.s = Math.min(head.s, E.len - 3));
        if (!R[0].cars.some((c) => c.s < 7)) put([...R], 0, 3, 0);
      });
      flow.step(0.1, [{ x: 1150, z: -20, h: 0, v: 0, has: 0, want: 0 }], 0);
    }
    assert.ok(inside() <= 2, `one car every ${every} s: ${4 - inside()} of 4 got in within ${k / 10} s, the first one waits for ${waits[0].no}`);
  }
});

/** Two streets that come together into one of so many metres, 0 and 1 into 2, always full. every: the first car there gets away once in so many seconds, or, with 0, there are lights: one of the two and the street behind them have green at the same time, and the other one after them. first: the kind of the one that waits at the front of the first street. */
function together(length, secs, every, first = 0) {
  const N = [[0, 0], [1000, 0], [1000 + length * 10, 0], [1000, 1000], [3000, 0]], street = (a, b) => [a, b, 3, 0, 1, 40, 50, 1, 1, [...N[a], ...N[b]], 15, 0, 0];
  const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [street(0, 1), street(3, 1), street(1, 2), street(2, 4)] }), flow = new Flow(town, 0), [A, B, C, D] = town.edges.map((e) => flow.lane(e, 1, 0));
  if (!every) [A, B, C].forEach((L, i) => (L.sig = { s: L.len - 2, cl: 1, ph: Math.min(i, 1) }));
  const ways = [A, B].map((L) => [L, flow.turn(L, C), C, flow.turn(C, D), D]), got = [0, 0], from = new Map();
  const put = (m, i, s, kind = 0) => { const R = [...ways[m]], c = flow.make(R[i], s, { kind, think: 0 }); return (c.route = R), (c.i = i), (c.s = s), flow.pose(c, true), flow.add(c), from.set(c, i ? 2 : m), c; };
  for (let s = C.len - 5; s > 3; s -= 6.5) put(1, 2, s);
  const head = put(0, 0, A.len - LENS[first] / 2 - 2.5, first);
  put(1, 0, B.len - 5);
  for (let k = 0; k < secs * 10; k++) {
    flow.time += 0.1;
    if (every) {
      const out = flow.cars.filter((c) => c.route[c.i] === C && c.s > C.len - 7).sort((a, b) => b.s - a.s)[0];
      if (out && k % (every * 10) === 0) flow.remove(out);
      else if (out?.s > C.len - 5) (out.v = 0), (out.s = C.len - 5);
    }
    for (const c of [...flow.cars]) if (c.i === 4 && c.s > 30) flow.remove(c);
    for (const m of [0, 1]) if (!flow.cars.some((c) => c.route[c.i] === ways[m][0] && c.s < 40)) put(m, 0, 4);
    flow.step(0.1, [{ x: 80, z: 40, h: 0, v: 0, has: 0, want: 0 }], 0);
    for (const [c, m] of from) if (m < 2 && c.i > 1) got[m]++, from.set(c, 2);
  }
  return { got, head };
}

test('a long one that waits for room beyond the junction keeps its turn as long as there is more and more of it', () => {
  // the trolleys at Πλατεία Πλαστήρα: a car from the side took every gap before there was room for a whole trolley, for seven minutes (31 December)
  for (const [length, every] of [[44, 9], [40, 12], [44, 12]]) {
    const { head, got } = together(length, 180, every, TROLLEY);
    assert.ok(head.i > 0, `one car every ${every} s, and after three minutes it still waits, ${got[1]} came in from the side: ${head.why}`);
  }
});

test('a lorry that comes out of a small street keeps its turn while the next light on the avenue is red', () => {
  // Αγίας Μαρίνας in Larissa, where it comes into Αγιάς: the turn was over just as the avenue got green, each time, and the lorry stood there for six minutes and more (1 January 2027)
  const N = [[0, 0], [1000, 0], [1380, 0], [1000, 700], [3000, 0]], street = (a, b, cls) => [a, b, cls, 0, 1, 40, 50, 1, 1, [...N[a], ...N[b]], 15, 0, 0];
  const town = new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [street(0, 1, 2), street(3, 1, 4), street(1, 2, 2), street(2, 4, 2)] }), flow = new Flow(town, 0), [A, B, C, D] = town.edges.map((e) => flow.lane(e, 1, 0));
  C.sig = { s: C.len - 2, cl: 1, ph: 0 };
  const ways = [A, B].map((L) => [L, flow.turn(L, C), C, flow.turn(C, D), D]);
  const put = (m, i, s, kind = 0) => { const R = [...ways[m]], c = flow.make(R[i], s, { kind, think: 0 }); return (c.route = R), (c.i = i), (c.s = s), flow.pose(c, true), flow.add(c), c; };
  for (let s = C.len - 5; s > 3; s -= 6.5) put(0, 2, s);
  for (let s = A.len - 5; s > 3; s -= 6.5) put(0, 0, s);
  const lorry = put(1, 0, B.len - LENS[5] / 2 - 2.5, 5), still = flow.cars.map((c) => [c, c.s]); // nobody on the avenue gets anywhere
  let red = 0, lost = 0, had = false;
  for (let k = 0; k < 3000; k++) {
    flow.time += 0.1;
    for (const [c, s] of still) if (c !== lorry) (c.v = 0), (c.s = s);
    flow.step(0.1, [{ x: 100, z: 40, h: 0, v: 0, has: 0, want: 0 }], 0);
    const has = flow.boxes.get(1)?.first?.c === lorry;
    if (flow.state(C)) red += has, (lost += had && !has);
    had = has;
  }
  assert.ok(red > 600 && !lost, `next for ${red / 10} s of red, and ${lost} times it was not any more`);
});

test('where two streets have green in turn and the one that both lead into is full, both get in', () => {
  // Μεσογείων, where Βασιλίσσης Σοφίας comes in: there was only ever room while the same one of them had green, and the other one stood through nine greens (31 December)
  const { got } = together(40, 420, 0);
  assert.ok(got[0] > got[1] * 0.6 && got[1] >= 10, `${got[0]} got in from the one, ${got[1]} from the other`);
});

test('where two avenues run together into one with lanes for both, each has its own there, and none stays empty', () => {
  // Μεσογείων begins with six lanes, where two streets with two each come together: everybody took the first or the last one (31 December)
  const node = nav.nodes.findIndex((n) => Math.hypot(n.x - 2322, n.z + 1076) < 3 && n.deg === 3), flow = new Flow(nav, 0), into = nav.nodes[node].out.find((o) => o.e.one && o.dir > 0);
  const streets = nav.nodes[node].all.filter((e) => e.b === node && e.one), took = streets.map((e) => new Set());
  assert.equal(streets.length, 2);
  streets.forEach((e, i) => { for (let k = 0; k < e.fwd.length; k++) for (let q = 0; q < 60; q++) { const L = flow.lane(e, 1, k), M = flow.after(L, flow.make(L, 5, { kind: 0, think: 0 })); if (M.e === into.e) took[i].add(M.k); } });
  assert.ok(![...took[0]].some((k) => took[1].has(k)), `lanes ${[...took[0]]} and ${[...took[1]]}`);
  assert.equal(took[0].size + took[1].size, into.e.fwd.length);
});

test('a car that is stuck for good goes, though a driver looks that way, but not in front of them', () => {
  const N = [[-6000, 0], [6000, 0]], town = new Nav().read({ names: [['', '']], boundary: [], nodes: N, edges: [[0, 1, 1, 0, 1, 72, 50, 1, 2, [...N[0], ...N[1]], 15, 0, 0]] });
  const secs = (far, walls, halt = 0) => {
    const flow = new Flow(Object.assign(Object.create(town), { walls }), 0), L = flow.lane(town.edges[0], 1, 0), s = 600 + far, c = flow.make(L, s, { kind: 0, think: 0 }), me = { x: 0, z: 0, h: 0, v: 0, has: 0, want: 0 };
    flow.plan(c), flow.pose(c, true), flow.add(c);
    for (let k = 0; k < 4000; k++) { if (!flow.cars.includes(c)) return k / 10; (c.v = 0), (c.s = s), (c.halt = halt), (c.left = 99), (flow.time += 0.1), flow.step(0.1, [me], 0); }
    return Infinity;
  };
  const open = { between: () => false }, house = { between: () => true };
  assert.equal(secs(60, open), Infinity, 'it vanished before their eyes');
  assert.ok(secs(170, open) > 299 && secs(170, open) < 302, `far away ${secs(170, open)} s`);
  assert.ok(secs(170, house) > 89 && secs(170, house) < 92, `behind a house ${secs(170, house)} s`);
});

test('no car starts behind a corner that a driver is about to pass', () => {
  // one house on the right of a street that runs along x: from x = 40 on one sees into the street behind it
  const walls = { between(ax, az, bx, bz) { for (let k = 1; k < 100; k++) { const x = ax + ((bx - ax) * k) / 100, z = az + ((bz - az) * k) / 100; if (x > 0 && x < 40 && z > 10 && z < 90) return true; } return false; } };
  const flow = new Flow(Object.assign(Object.create(nav), { walls }), USUAL), me = (x, v, h = 0) => ({ x, z: 0, h, v }), [x, z] = [58, 100];
  assert.equal(flow.behind(x, z, me(0, 11)), true, 'the house hides it now');
  const watched = (p) => (flow.eyes.spread([p]), flow.watched(x, z));
  assert.deepEqual([me(10, 11), me(0, 0), me(-140, 11)].map((p) => watched(p)), [true, false, false], 'whoever drives sees it in a moment, whoever stands or is far away does not');
  assert.equal(watched(me(10, 11, Math.PI)), false, 'nor whoever drives away from it');
  assert.equal(new Flow(Object.assign(Object.create(nav), { walls: null }), USUAL).bares(x, z, me(10, 11)), false, 'a page on its own does not know the houses');
});
