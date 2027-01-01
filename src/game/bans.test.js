// The ways of the GPS: along streets that follow each other, never against a one-way street, never where a sign forbids the turn, in the centre, in the south and between them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mark, state } from '../../tools/bans.mjs';
import { everything } from '../../tools/dividers.mjs';
import { BANS, MARKS } from '../cities/athens/bans.js';
import { Way } from './way.js';

Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {} }, matchMedia: () => ({ matches: false }), location: new URL('http://localhost/?q=light') }); // the page asks for them as it starts
const { Fares } = await import('./fares.js');

const nav = everything(), plain = new Way(nav, []), gps = new Way(nav, []), roads = nav.edges.filter((e) => e.main && e.cls < 5 && e.len > 20);
gps.heed(BANS);
const long = (legs) => legs.reduce((s, l) => s + l.e.len, 0), place = (e) => { const [x, z] = nav.at(e, e.len / 2); return { e, s: e.len / 2, x, z, px: x, pz: z, en: '' }; };
/** The forbidden turns on a way. The street it starts in may be left as the cab stands. */
const broken = (legs) => { const way = legs.map(state).join(); return BANS.filter((b) => `,${way},`.includes(`,${b.join()},`)); };

test('the forbidden turns belong to the streets as they are now', () => {
  for (const [st, at] of MARKS) assert.equal(mark(nav, st), at, 'after a change of the streets: python tools/fetch-bans.py && node tools/bans.mjs');
  assert.ok(BANS.length > 1500);
  for (const b of BANS) for (let k = 1; k < b.length; k++) {
    const [p, q] = [b[k - 1], b[k]].map((st) => ({ e: nav.edges[st >> 1], dir: st & 1 ? -1 : 1 }));
    assert.equal(p.dir > 0 ? p.e.b : p.e.a, q.dir > 0 ? q.e.a : q.e.b, `${b}: these streets do not meet`);
  }
});

test('from anywhere to anywhere nobody is sent against the traffic or into a forbidden turn', () => {
  let seed = 11, worse = 0, saved = 0, far = 0;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647, any = () => roads[Math.floor(random() * roads.length)], RUNS = 120;
  for (let n = 0; n < RUNS; n++) {
    const [a, b] = [any(), any()], from = { e: a, s: a.len / 2 }, [, , dx, dz] = nav.at(a, a.len / 2, a.one || random() < 0.5 ? 1 : -1), h = Math.atan2(dz, dx), to = place(b);
    const legs = gps.route(from, h, to), usual = plain.route(from, h, to);
    assert.equal(!!legs, !!usual);
    if (!legs) continue;
    for (const [k, { e, dir }] of legs.entries()) {
      assert.ok(!e.one || dir > 0, `against ${e.i}`);
      const p = legs[k - 1];
      if (p) assert.equal(p.dir > 0 ? p.e.b : p.e.a, dir > 0 ? e.a : e.b, 'a gap');
    }
    assert.deepEqual(broken(legs), [], `${a.i} to ${b.i}`);
    saved += broken(usual).length > 0, worse += long(legs) - long(usual), far += long(usual);
  }
  assert.ok(saved > RUNS / 10, `only ${saved} ways are other than without the signs`);
  assert.ok(worse / far < 0.05, `${Math.round(worse / RUNS)} m further on average`); // more would mean signs in the wrong places
});

/** A cab on a ride whose way breaks a sign, as a passenger gives it who has not heard of the signs. */
function ride() {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647, any = () => roads[Math.floor(random() * roads.length)], ways = new Way(nav, [['x', 'x', 9e6, 9e6]]);
  for (;;) {
    const a = any(), dest = place(any()), [x, z, dx, dz] = nav.at(a, a.len / 2, 1), car = { x, z, h: Math.atan2(dz, dx) }, plan = ways.plan(car, dest);
    if (plan && broken(plan.legs).length) return Object.assign(Object.create(Fares.prototype), { ways, ride: { dest, plan }, g: { car } });
  }
}
test('a passenger asks for no turn that a sign forbids, also when the signs come in the middle of the ride', async () => {
  const fares = ride();
  await fares.signs();
  assert.deepEqual(broken(fares.ride.plan.legs), []);
});
test('one who is giving directions goes on with the next turn of the new way', async () => {
  const fares = ride(), said = [];
  Object.assign(fares.ride, { lead: 3, next: { exit: [-1] } }), (fares.follow = (R, w) => said.push(w));
  await fares.signs();
  assert.deepEqual(said, [fares.ride.plan]);
});
