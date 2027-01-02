// Where one road runs over another: the map, the cabs and the traffic.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PLACE } from '../../tools/cities/index.mjs';
import { Car } from '../cab/drive.js';
import { apart, Decks, fromBits, liftAt, onLevel, onStreet, ROOM, toBits } from './decks.js';
import { Flow } from './flow.js';
import { Nav } from './nav.js';
import { both } from './sheets.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/${f}.json`, import.meta.url), 'utf8'));
const sheet = (n) => ({ graph: read(`${n}/graph`), places: read(`${n}/places`), stops: read(`${n}/stops`) }), { graph, places, stops } = both(sheet('map'), sheet('south'));
const nav = new Nav().read(graph, places).serve(stops);
const lifted = nav.edges.filter((e) => e.up), CITY = { H: () => 0, around: () => [{}] }; // squares that are here, but without their walls

/** Every place where a lifted street crosses another without meeting it: [one, metres along it, the other, metres along that]. */
const crossings = (() => {
  const out = [];
  for (const e of lifted) for (let k = 1; k < e.pts.length; k++) {
    const [ax, az] = e.pts[k - 1], [bx, bz] = e.pts[k], rx = bx - ax, rz = bz - az;
    for (const { e: f, k: m } of nav.hash.query(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz))) {
      if ((f.up && f.i <= e.i) || [f.a, f.b].some((n) => n === e.a || n === e.b)) continue;
      const [cx, cz] = f.pts[m - 1], sx = f.pts[m][0] - cx, sz = f.pts[m][1] - cz, X = rx * sz - rz * sx, t = ((cx - ax) * sz - (cz - az) * sx) / X, u = ((cx - ax) * rz - (cz - az) * rx) / X;
      if (X && t >= 0 && t < 1 && u >= 0 && u < 1) out.push([e, e.cum[k - 1] + t * Math.hypot(rx, rz), f, f.cum[m - 1] + u * Math.hypot(sx, sz)]);
    }
  }
  return out;
})();
const driven = (e) => e.main && e.cls < 6;

test('roads that cross on two levels are far enough apart, and no ramp has a step in it', () => {
  const high = crossings.filter(([e, d, f, s]) => driven(e) && driven(f) && Math.abs(liftAt(e, d) - liftAt(f, s)) > ROOM);
  assert.ok(high.length > 300, `${high.length} of ${crossings.length}`);
  // The ramps that begin right behind a junction on the ground (tools/flat.mjs) have 20 m to get under the next road: as steep as a cab can climb, that is a little less. What has to fit under there is in flat.test.js
  const short = (e, d) => { const [x, z] = nav.at(e, d); return PLACE.flat.some(({ on }) => on.some((p) => Math.hypot(p[0] - x, p[1] - z) < 30)); };
  assert.deepEqual(high.filter(([e, d, f, s]) => Math.abs(liftAt(e, d) - liftAt(f, s)) < (short(e, d) ? 3.8 : 4.7)).map(([e, , f]) => [e.i, f.i]), []);
  for (const e of lifted) for (const [n, up] of [[e.a, e.up[0]], [e.b, e.up.at(-1)]]) for (const o of nav.nodes[n].all) {
    assert.ok(Math.abs((o.up ? (o.a === n ? o.up[0] : o.up.at(-1)) : 0) - up) < 0.03, `${e.i} and ${o.i} do not meet`);
  }
});

test('what the city says about the level is enough to know the road by', () => {
  for (let up = -5.2; up < 10.5; up += 0.1) assert.ok(Math.abs(fromBits(toBits(up)) - up) <= 0.61, `${up} m comes out as ${fromBits(toBits(up))}`);
  assert.equal(toBits(0), 0);
});
test('higher than the wire can say, a car is still on its bridge and not hidden under it', () => {
  // the bridge to Αντίρριο: up from the shore, 40 m over the sea, and down again
  const e = { pts: [[0, 0], [2000, 0]], cum: [0, 2000], len: 2000, hw: 5, main: true, up: Array.from({ length: 201 }, (_, k) => 44 * (1 - Math.abs(k / 100 - 1) ** 2)) }, decks = new Decks({});
  decks.add(e);
  const o = { x: 0, z: 0, h: 0 };
  for (let x = 0; x <= 2000; x += 8) (o.x = x), assert.ok(Math.abs(decks.follow(o, fromBits(toBits(liftAt(e, x)))) - liftAt(e, x)) < 0.6, `${o.deck} m at ${x}`);
  for (let x = 50; x < 2000; x += 50) { const late = { x, z: 0, h: 0 }; assert.ok(Math.abs(decks.follow(late, fromBits(toBits(liftAt(e, x)))) - liftAt(e, x)) < 0.7, `${late.deck} m at ${x} for one who has just come into sight`); }
});

test('deeper than the wire can say, a car is still in its tunnel and not in the rock over it', () => {
  // as Σήραγγα Αγίας Βαρβάρας in Patra: down under the hill, 38 m at the most, and up again
  const e = { pts: [[0, 0], [680, 0]], cum: [0, 680], len: 680, hw: 5, main: true, up: Array.from({ length: 69 }, (_, k) => -38 * (1 - Math.abs(k / 34 - 1) ** 2)) }, decks = new Decks({});
  decks.add(e);
  const o = { x: 0, z: 0, h: 0 };
  for (let x = 0; x <= 680; x += 1) (o.x = x), assert.ok(Math.abs(decks.follow(o, fromBits(toBits(liftAt(e, x)))) - liftAt(e, x)) < 0.6, `${o.deck} m at ${x}`);
  for (let x = 20; x < 680; x += 20) { const late = { x, z: 0, h: 0 }; assert.ok(Math.abs(decks.follow(late, fromBits(toBits(liftAt(e, x)))) - liftAt(e, x)) < 0.7, `${late.deck} m at ${x} for one who has just come into sight`); }
});

/** Drives a cab along a street by its middle line, 40 metres to either side of a place on it, and says how high the road was there. */
function pass(e, at, movers = []) {
  const car = new Car(CITY, nav), from = Math.max(1, at - 40), dir = 1, [x, z, dx, dz] = nav.at(e, from, dir), seen = [];
  car.place(x, z, Math.atan2(dz, dx));
  let best = null, step = 0;
  for (let d = from; d < Math.min(e.len - 1, at + 40); d += 0.5) {
    const [px, pz, ux, uz] = nav.at(e, d, dir), was = car.y;
    Object.assign(car, { x: px, z: pz, h: Math.atan2(uz, ux), v: 8 });
    car.collide(movers), car.settle(1);
    step = Math.max(step, Math.abs(car.y - was)), seen.push([d, car.deck]);
    if (Math.abs(d - at) < 0.3) best = car.deck;
  }
  return { deck: best, step, hits: car.hits.length, seen };
}
test('a cab goes over a bridge on the bridge and under it on the ground, and hits nobody up there', () => {
  let tried = 0;
  for (const [e, d, f, s] of crossings) {
    if (!driven(e) || !driven(f) || Math.abs(liftAt(e, d) - liftAt(f, s)) < ROOM || Math.min(d, e.len - d, s, f.len - s) < 1) continue;
    const [x, z] = nav.at(e, d), here = pass(e, d, [{ x, z, h: 0, len: 5, deck: liftAt(f, s) }]), there = pass(f, s, [{ x, z, h: 0, len: 5, deck: liftAt(e, d) }]);
    const off = Math.max(Math.abs(here.deck - liftAt(e, d)), Math.abs(there.deck - liftAt(f, s)));
    assert.ok(off < 1, `${e.i} over or under ${f.i} at ${Math.round(x)},${Math.round(z)}: ${here.deck} and ${there.deck}, not ${liftAt(e, d)} and ${liftAt(f, s)}`);
    assert.equal(here.hits + there.hits, 0, `${e.i}, ${f.i}`);
    assert.ok(Math.max(here.step, there.step) < 0.35, `a step of ${Math.max(here.step, there.step).toFixed(2)} m on ${e.i} or ${f.i}`);
    assert.equal(nav.under({ x, z, deck: here.deck }, 20, (q) => q === e || q === f)?.e, e);
    tried++;
  }
  assert.ok(tried > 260, `${tried}`);
});

test('whoever gets out of a bridge or an underpass, where the walls have a gap or are still on their way, is put back on the road', () => {
  let back = 0;
  for (const e of lifted.filter(driven)) for (const [turn, dir] of [[0.5, 1], [-0.5, 1], [1.2, e.one ? 1 : -1]]) {
    const at = e.len / 2, car = new Car(CITY, nav), [x, z, dx, dz] = nav.at(e, at, dir);
    if (Math.abs(liftAt(e, dir > 0 ? at : e.len - at)) < ROOM) continue;
    car.place(x, z, Math.atan2(dz, dx)), (car.h += turn), (car.v = 9);
    for (let t = 0; t < 4; t += 0.04) {
      const was = car.deck;
      car.update(0.04, { gas: 0.7, brake: 0, steer: 0 }, 0, []);
      back += car.hits.length > 0;
      assert.ok(Math.abs(car.deck - was) < 1.6, `falls from ${was.toFixed(1)} to ${car.deck.toFixed(1)} m beside ${e.i}, at ${Math.round(car.x)},${Math.round(car.z)}`);
      if (Math.abs(car.deck) <= ROOM) break; // down at the end of the ramp
      const off = Math.min(...nav.decks.near(car.x, car.z).map((o) => { const [d, s] = onStreet(o, car.x, car.z); return Math.abs(liftAt(o, s) - car.deck) < ROOM ? d - o.hw : Infinity; }));
      assert.ok(off < 3.6, `${off.toFixed(1)} m beside ${e.i}, at ${Math.round(car.x)},${Math.round(car.z)} and ${car.deck.toFixed(1)} m high`);
    }
  }
  assert.ok(back > 300, `${back}`);
});

test('and nobody who keeps to the lanes of any street is ever moved', () => {
  const car = new Car(CITY, nav);
  let n = 0;
  for (const e of nav.edges) for (let s = 0.5; s < e.len; s += 3) {
    const [mx, mz, dx, dz] = nav.at(e, s);
    if (e.cls < 6 && nav.decks.near(mx, mz)) for (const aside of [0, 0.9 - e.hw, e.hw - 0.9]) {
      const x = mx - dz * aside, z = mz + dx * aside;
      Object.assign(car, { x, z, h: Math.atan2(dz, dx), v: 9, side: 0, deck: nav.decks.at(x, z, liftAt(e, s)) }).stay();
      assert.ok(car.x === x && car.z === z && car.deck !== undefined, `${e.i} at ${Math.round(x)},${Math.round(z)}`);
      n++;
    }
  }
  assert.ok(n > 100000, `${n}`);
});

test('a cab that is as high or as low as no road there comes back to the street', () => {
  for (const [e, d, f] of crossings) {
    if (!driven(e) || !driven(f)) continue;
    const car = new Car(CITY, nav), up = liftAt(e, d), [x, z, dx, dz] = nav.at(e, d);
    Object.assign(car, { x, z, h: Math.atan2(dz, dx), deck: up > 0 ? up - 12 : up + 12 });
    car.update(0.04, { gas: 0, brake: 0, steer: 0 }, 0, []);
    assert.ok(car.deck === 0 || nav.decks.near(x, z).some((o) => Math.abs(liftAt(o, onStreet(o, x, z)[1]) - car.deck) < 1), `${e.i}: ${car.deck}`);
  }
});

test('the traffic keeps to its level, and nobody waits for a cab above or below', () => {
  // Hamosternas under Pireos, Syngrou over Kallirrois, Athinon over Konstantinoupoleos, and in the south Alexioupoleos over Vouliagmenis
  for (const [X, Z] of [[-3138, 646], [-1079, 1576], [-1795, -974], [931, 7706]]) {
    const here = crossings.filter(([e, d, f, s]) => driven(e) && driven(f) && Math.abs(liftAt(e, d) - liftAt(f, s)) > ROOM && Math.hypot(nav.at(e, d)[0] - X, nav.at(e, d)[1] - Z) < 60);
    assert.ok(here.length, `nothing crosses at ${X},${Z}`);
    const [e, d, f, s] = here[0];
    for (const [mine, at, other] of [[e, d, f], [f, s, e]]) {
      const [x, z, dx, dz] = nav.at(mine, at), me = { x, z, h: Math.atan2(dz, dx), v: 0, fresh: true, deck: liftAt(mine, at) }, flow = new Flow(nav, 60);
      flow.cabs = [me];
      const beside = (c) => flow.cars.some((o) => o !== c && o.halt && Math.hypot(o.x - c.x, o.z - c.z) < 60); // whoever slows down for one that stands at the kerb of the same road says 'cab' too
      let past = 0, wrong = 0, slowed = 0;
      for (let k = 0; k < 1200; k++) {
        (flow.time += 0.05), flow.fill([me], 17), flow.step(0.05, [me], 0), (me.fresh = false);
        for (const c of flow.cars) {
          const P = c.route[c.i];
          if (P.lane && !onLevel(P.e, c.x, c.z, c.deck)) wrong++;
          if (Math.hypot(c.x - x, c.z - z) < 12 && P.e === other) past++, (slowed += c.why === 'cab' && !beside(c)), assert.ok(apart(c, me), `${c.deck}`);
        }
      }
      assert.ok(past > 20, `${past} at ${X},${Z}`);
      assert.equal(slowed, 0);
      assert.equal(wrong, 0, `at ${X},${Z}`);
    }
  }
});
