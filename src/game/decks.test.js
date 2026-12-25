// Where one road runs over another: the map, the cabs and the traffic.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Car } from '../cab/drive.js';
import { apart, fromBits, liftAt, onLevel, ROOM, toBits } from './decks.js';
import { Flow } from './flow.js';
import { Nav } from './nav.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/${f}.json`, import.meta.url), 'utf8'));
const nav = new Nav().read(read('map/graph'), read('map/places')).serve(read('map/stops'));
const lifted = nav.edges.filter((e) => e.up), CITY = { H: () => 0, around: () => [] };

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
  assert.ok(high.length > 150, `${high.length} of ${crossings.length}`);
  assert.deepEqual(high.filter(([e, d, f, s]) => Math.abs(liftAt(e, d) - liftAt(f, s)) < 4.7).map(([e, , f]) => [e.i, f.i]), []);
  for (const e of lifted) for (const [n, up] of [[e.a, e.up[0]], [e.b, e.up.at(-1)]]) for (const o of nav.nodes[n].all) {
    assert.ok(Math.abs((o.up ? (o.a === n ? o.up[0] : o.up.at(-1)) : 0) - up) < 0.03, `${e.i} and ${o.i} do not meet`);
  }
});

test('what the city says about the level is enough to know the road by', () => {
  for (let up = -5.2; up < 10.5; up += 0.1) assert.ok(Math.abs(fromBits(toBits(up)) - up) <= 0.61, `${up} m comes out as ${fromBits(toBits(up))}`);
  assert.equal(toBits(0), 0);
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
  assert.ok(tried > 130, `${tried}`);
});

test('the traffic keeps to its level, and nobody waits for a cab above or below', () => {
  // Hamosternas under Pireos, Syngrou over Kallirrois, Athinon over Konstantinoupoleos
  for (const [X, Z] of [[-3138, 646], [-1079, 1576], [-1795, -974]]) {
    const here = crossings.filter(([e, d, f, s]) => driven(e) && driven(f) && Math.abs(liftAt(e, d) - liftAt(f, s)) > ROOM && Math.hypot(nav.at(e, d)[0] - X, nav.at(e, d)[1] - Z) < 60);
    assert.ok(here.length, `nothing crosses at ${X},${Z}`);
    const [e, d, f, s] = here[0];
    for (const [mine, at, other] of [[e, d, f], [f, s, e]]) {
      const [x, z, dx, dz] = nav.at(mine, at), me = { x, z, h: Math.atan2(dz, dx), v: 0, fresh: true, deck: liftAt(mine, at) }, flow = new Flow(nav, 60);
      flow.cabs = [me];
      let past = 0, wrong = 0, slowed = 0;
      for (let k = 0; k < 1200; k++) {
        (flow.time += 0.05), flow.fill([me], 17), flow.step(0.05, [me], 0), (me.fresh = false);
        for (const c of flow.cars) {
          const P = c.route[c.i];
          if (P.lane && !onLevel(P.e, c.x, c.z, c.deck)) wrong++;
          if (Math.hypot(c.x - x, c.z - z) < 12 && P.e === other) past++, (slowed += c.why === 'cab'), assert.ok(apart(c, me), `${c.deck}`);
        }
      }
      assert.ok(past > 20, `${past} at ${X},${Z}`);
      assert.equal(slowed, 0);
      assert.equal(wrong, 0, `at ${X},${Z}`);
    }
  }
});
