// Proper driving: what counts as such on the real map, and what it brings.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { everything } from '../../tools/dividers.mjs';
import { adds, amiss, drove } from './proper.js';
import { Way } from './way.js';

const nav = everything(), ways = new Way(nav, []), streets = nav.edges.filter((e) => e?.main && e.cls < 6);
/** From one end of the list of streets to the other: the ways of a cab, as [{ e, dir }]. */
const trips = Array.from({ length: 60 }, (_, i) => {
  const [a, b] = [i * 97, i * 97 + 41].map((n) => streets[(n * 151) % streets.length]), [x, z, dx, dz] = nav.at(a, a.len / 2), D = b.pts[0];
  if (Math.hypot(D[0] - x, D[1] - z) > 5000) return null;
  return ways.route({ e: a, s: a.len / 2, x, z }, Math.atan2(dz, dx), { x: D[0], z: D[1], e: b, s: b.len / 2 }, null);
}).filter((w) => w?.length > 5);
/** Drives along streets, `aside` metres to the right of the middle, or in the right-hand half of those with two directions. The same as a ride keeps it. */
function drive(way, { aside, back = false } = {}) {
  const R = { km: 0 };
  let was = null;
  for (const { e, dir } of back ? way.map(({ e, dir }) => ({ e, dir: -dir })).reverse() : way)
    for (let s = 0; s < e.len; s += 0.5) {
      const [mx, mz, dx, dz] = nav.at(e, s, dir), o = aside?.(e) ?? (e.one ? 0 : e.hw / 2), x = mx - dz * o, z = mz + dx * o, m = was ? Math.hypot(x - was.x, z - was.z) : 0;
      if (m < 0.01) { was ??= { x, z }; continue; }
      R.km += m / 1000;
      drove(R, m, { x, z, h: Math.atan2(dz, dx), v: 10, deck: e.up ? undefined : 0 }, nav);
      was = { x, z };
    }
  return R;
}
const share = (R, what) => (R[what] || 0) / R.km / 1000;

test('whoever goes the way that a cab goes is a proper driver, in every part of the city', () => {
  assert.ok(trips.length > 20, `${trips.length} ways`);
  for (const way of trips) {
    const R = drive(way);
    assert.ok(adds(R, 8) === 2, `${nav.names[way[0].e.name]?.[0]} to ${nav.names[way.at(-1).e.name]?.[0]}: ${JSON.stringify(R)}`);
  }
});
test('the same way back is against the traffic wherever it was one-way, and on the pavement is never proper', () => {
  for (const way of trips) {
    const all = way.reduce((n, { e }) => n + e.len, 0), one = way.reduce((n, { e }) => n + (e.one && e.contra === null && !e.up ? Math.max(0, e.len - 24) : 0), 0) / all, R = drive(way, { back: true }); // on a bridge nothing is held against anybody here: `drive` does not say on which level it is
    assert.ok(Math.abs(share(R, 'against') - one) < 0.12, `${share(R, 'against').toFixed(2)}, and ${one.toFixed(2)} of it is one-way`);
  }
  const L = trips.map((way) => drive(way, { aside: (e) => e.hw + 1.5 }));
  assert.ok(L.filter((R) => share(R, 'kerb') > 0.4).length > L.length * 0.8 && L.every((R) => adds(R, 8) === 0), L.map((R) => share(R, 'kerb').toFixed(2)).join(' '));
});
test('backwards counts by where the cab goes and not by where it looks, and whoever only crosses a one-way street does nothing wrong', () => {
  const e = streets.find((e) => e.one && e.contra === null && e.len > 80 && !e.up), [x, z, dx, dz] = nav.at(e, e.len / 2), h = Math.atan2(dz, dx), cab = (turn, v) => amiss(nav, { x, z, h: h + turn, v, deck: 0 });
  assert.deepEqual([cab(0, 9), cab(0, -3), cab(Math.PI, 9), cab(Math.PI, -3), cab(Math.PI / 2, 9)], [null, 'against', 'against', null, null]);
  const bus = nav.edges.find((e) => e?.one && e.contra !== null && e.len > 60); // Thessaloniki has none
  if (!bus) return;
  const [bx, bz, bdx, bdz] = nav.at(bus, bus.len / 2);
  assert.equal(amiss(nav, { x: bx, z: bz, h: Math.atan2(-bdz, -bdx), v: 9 }), null, 'buses come that way');
});
test('a quarter of the fare, for all but a twentieth of the ride', () => {
  assert.deepEqual([adds({ km: 1 }, 4), adds({ km: 1, kerb: 30, against: 19 }, 4.13), adds({ km: 1, kerb: 30, against: 21 }, 4), adds({ km: 3, against: 149 }, 7.5)], [1, 1, 0, 1.9]);
});
