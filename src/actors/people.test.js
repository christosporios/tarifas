import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';

// what the modules want of a browser before they load
const G = globalThis;
G.location ??= new URL('http://localhost/?q=light');
G.localStorage ??= { getItem: () => null, setItem() {} };
G.matchMedia ??= () => ({ matches: false, addEventListener() {} });
G.document ??= { createElement: () => ({ style: {}, getContext: () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ data: new Uint8ClampedArray(4 << 20), addColorStop() {} })), set: (t, k, v) => ((t[k] = v), true) }) }) };
let People, nav, seed = 5;
before(async () => {
  Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647; // the same people every time
  const { Nav } = await import('../game/nav.js'), read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8'));
  ({ People } = await import('./people.js'));
  nav = new Nav().read(read('graph'), null).serve(read('stops'));
});
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** People around a cab that stands in the road, or so many metres beyond its edge, with a tree every eight metres. each(person, before, dt): every one, in every picture. */
function crowd(x, z, { count = 60, secs = 40, dt = 1 / 30, rain = 0, beyond }, each) {
  const at = nav.nearest(x, z, 300, (e) => e.main && e.cls < 4), me = { x: at.x, z: at.z, h: 0, v: 0, len: 4.4, hw: 0.9 }, [cx, cz, ax, az] = nav.at(at.e, at.s, 1), solid = [], done = new Set();
  if (beyond) Object.assign(me, { x: cx - az * (at.e.hw + beyond), z: cz + ax * (at.e.hw + beyond), h: Math.atan2(az, ax) });
  const P = new People({ add() {} }, { lit: (n, m) => m }, { H: () => 0, around: () => [{ solid }] }, nav, count), was = new Map();
  P.traffic = { time: 0, cars: [], cabs: [] };
  for (const { e } of nav.hash.query(at.x - 210, at.z - 210, at.x + 210, at.z + 210)) {
    if (e.cls > 4 || done.has(e)) continue;
    done.add(e);
    for (const s of [1, -1]) if (P.path(e, s)) for (let q = 4; q < e.len; q += 8) { const [tx, tz] = P.spot(e, s, q, 0.15 + 0.5 * Math.random()); solid.push(tx, tz, 0.25); }
  }
  for (let t = 0; t < secs; t += dt) {
    P.traffic.time += dt;
    P.update(dt, me, rain);
    for (const p of P.walkers) {
      const w = was.get(p), v = w ? Math.hypot(p.x - w.x, p.z - w.z) / dt : 0;
      if (w) each(p, w, v, dt, P, me, t);
      was.set(p, { x: p.x, z: p.z, h: p.h, v, mode: p.mode });
    }
  }
  return P;
}

for (const dt of [1 / 60, 1 / 20])
  test(`people walk where they are facing, at their own speed, and not on the road (${Math.round(1 / dt)} pictures a second)`, () => {
    const sum = { all: 0, aside: 0, jolt: 0, spin: 0, walk: 0, fast: 0, road: 0, close: 0, crossed: 0 };
    seed = 5;
    const P = crowd(-700, -600, { dt }, (p, w, v, _, { walkers, spot }) => {
      sum.all++;
      if (v > 0.3 && Math.abs(wrap(Math.atan2(p.z - w.z, p.x - w.x) - p.h)) > 0.5) sum.aside++;
      if (Math.abs(v - w.v) > 1) sum.jolt++;
      if (Math.abs(wrap(p.h - w.h)) / dt > 5.5) sum.spin++;
      if (p.mode === 'cross' && w.mode !== 'cross' && p.link.cross) sum.crossed++;
      if (walkers.some((o) => o !== p && Math.hypot(o.x - p.x, o.z - p.z) < 0.3)) sum.close++;
      if (p.mode !== 'walk') return;
      (sum.walk += 1), (sum.fast += v / p.v);
      const c = nav.at(p.e, p.s, 1), [, , ax, az] = spot.call({ nav, path: () => [0, p.e.len] }, p.e, p.sgn, p.s, 0);
      if (p.sgn * ((p.z - c[1]) * ax - (p.x - c[0]) * az) < p.e.hw - 0.15) sum.road++;
    });
    const part = (n, of = sum.all) => n / of, say = JSON.stringify(sum);
    assert.equal(P.walkers.length, 60);
    assert.ok(part(sum.aside) < 0.001, `sideways: ${say}`);
    assert.ok(part(sum.jolt) < 0.004 && part(sum.spin) < 0.001, `jolts: ${say}`);
    assert.ok(part(sum.fast, sum.walk) > 0.9 && part(sum.fast, sum.walk) < 1.1, `speed: ${say}`);
    assert.ok(part(sum.road, sum.walk) < 0.001, `on the road: ${say}`);
    assert.ok(part(sum.close) < 0.03, `inside one another: ${say}`);
    assert.ok(sum.crossed > 5, `some cross: ${say}`);
  });
test('nobody walks through a cab that stands on the pavement, as at a petrol station', () => {
  let near = 0, through = 0;
  seed = 5;
  crowd(-700, -600, { beyond: 1.8, count: 120, secs: 90 }, (p, w, v, dt, P, me, t) => {
    const c = Math.cos(me.h), s = Math.sin(me.h), u = (p.x - me.x) * c + (p.z - me.z) * s, side = (p.z - me.z) * c - (p.x - me.x) * s;
    if (Math.abs(u) < 7 && Math.abs(side) < 4) near++;
    if (t > 2 && Math.abs(u) < 2.2 && Math.abs(side) < 0.85) through++;
  });
  assert.ok(near > 300 && through === 0, `${near} near it, ${through} inside`);
});

test('whoever crosses towards a cab that has parked on the pavement turns back, and nobody stays on the road', () => {
  let parked = 0, most = 0, later = 0;
  const on = new Map();
  seed = 5;
  crowd(-700, -600, { beyond: 30, count: 120, secs: 150, dt: 1 / 15 }, (p, w, v, dt, P, me, t) => {
    if (!parked && p.mode === 'cross' && p.link.cross && Math.hypot(p.link.x - p.x, p.link.z - p.z) > 4 && nav.offRoad(p.link.x, p.link.z)) {
      const [, , ax, az] = nav.at(p.link.e, p.link.s2, 1);
      Object.assign(me, { x: p.link.x, z: p.link.z, h: Math.atan2(az, ax) }), (parked = t);
    }
    if (!parked) return;
    on.set(p, p.on ? (on.get(p) || 0) + dt : 0);
    most = Math.max(most, on.get(p));
    if (t > parked + 60 && p.mode === 'cross' && p.link.cross) later++;
  });
  assert.ok(parked && later > 0, 'a cab has parked where somebody was going, and others still cross elsewhere');
  assert.ok(most < 50, `somebody was on the road for ${most.toFixed()} seconds`);
});

test('whoever walks in a street that is put away goes with it', () => {
  seed = 5;
  const P = crowd(-700, -600, { secs: 2 }, () => {}), taken = new Set(P.walkers.slice(0, 20).flatMap((p) => [p.e, p.link?.e]).filter(Boolean));
  const doomed = P.walkers.filter((p) => taken.has(p.e) || taken.has(p.link?.e));
  assert.ok(doomed.length >= 20 && taken.size > 1);
  const kept = { ...nav.nodes };
  for (const e of taken) nav.unlink(e);
  try {
    const { cab } = P;
    for (let t = 0; t < 30; t += 1 / 20) (P.traffic.time += 1 / 20), P.update(1 / 20, cab, 0);
    assert.ok(P.walkers.length && !P.walkers.some((p) => doomed.includes(p) || taken.has(p.e) || taken.has(p.link?.e)));
  } finally {
    for (const e of taken) for (const n of [e.a, e.b]) nav.nodes[n] ??= kept[n]; // a junction that lost its last street comes back with it
    for (const e of taken) nav.link(e);
  }
});
