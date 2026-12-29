// What people who live in Patra said about its roads, and the map did not know: `newer`, `left` and `tunnels` in tools/cities/patra.mjs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'patra'; // before anything asks which city it is
const { theGround } = await import('../../../tools/camber.mjs'), { bores } = await import('../../../tools/tunnels.mjs'), { makeHeight } = await import('../../../tools/geo.mjs'), { liftAt, onStreet } = await import('../../game/decks.js');
const { nav, base, sheet } = theGround(), H = makeHeight(base, sheet);

test('Κορίνθου has two lanes, and cars along its left-hand kerb only', () => {
  const lined = nav.edges.filter((e) => nav.names[e.name]?.[0] === 'Κορίνθου' && e.kerbleft);
  assert.ok(lined.length > 10, `${lined.length} streets`);
  for (const e of lined) assert.ok(e.fwd.length === 2 && !e.kerbside, `street ${e.i}: ${e.fwd.length} lanes`);
});

test('a road through a hill does not climb over it: CITY_ID=patra node tools/tunnels.mjs', () => {
  const list = bores(nav);
  assert.equal(list.length, 12);
  for (const { all } of list) for (const { e } of all) for (let s = 0; s + 20 < e.len; s += 10) {
    const y = (d) => H(...nav.at(e, d)) + liftAt(e, d);
    assert.ok(Math.abs(y(s + 20) - y(s)) / 20 < 0.09, `street ${e.i} climbs ${(((y(s + 20) - y(s)) / 20) * 100).toFixed(0)} % at ${s} m`);
  }
});

test('the bridge to Αντίρριο stands high over the coast road, and its approach has no step: `rise` of `spans`', () => {
  const y = (e, s) => H(...nav.at(e, s)) + liftAt(e, s), name = (e) => nav.names[e.name]?.[0], bridge = nav.edges.filter((e) => name(e) === 'Γέφυρα Χαρίλαος Τρικούπης');
  assert.ok(bridge.length >= 3);
  const low = nav.edges.filter((e) => name(e) === 'Ποσειδώνος');
  let crossed = 0;
  for (const o of low) for (let s = 0; s <= o.len; s += 4) for (const e of bridge) { const [x, z] = nav.at(o, s), [far, t] = onStreet(e, x, z); if (far < 3) crossed++, assert.ok(y(e, t) - y(o, s) > 12, `${(y(e, t) - y(o, s)).toFixed(1)} m above ${x | 0}, ${z | 0}`); }
  assert.ok(crossed > 0, 'it passes over the road');
  for (const e of bridge) for (const n of [e.a, e.b]) for (const o of nav.nodes[n].all) if (o !== e) assert.ok(Math.abs(y(e, n === e.a ? 0 : e.len) - y(o, n === o.a ? 0 : o.len)) < 0.3, `a step between ${e.i} and ${o.i}`);
  for (const e of nav.edges) if (e.cls <= 1 && Math.hypot(nav.at(e, 0)[0] - 3956, nav.at(e, 0)[1] + 6843) < 420) for (let s = 0; s + 20 <= e.len; s += 10) assert.ok(Math.abs(y(e, s + 20) - y(e, s)) / 20 < 0.085, `street ${e.i} climbs ${(((y(e, s + 20) - y(e, s)) / 20) * 100).toFixed(1)} %`);
});

test('no road lies lower than the sea: `mounds`', () => {
  const low = [];
  for (const e of nav.edges) if (e.up && e.main) for (let s = 0; s <= e.len; s += 4) { const [x, z] = nav.at(e, s), y = H(x, z) + liftAt(e, s); if (y < 0.4) { low.push(`${x | 0}, ${z | 0}: ${y.toFixed(1)} m`); break; } }
  assert.deepEqual(low, []);
});

test('the tolls of the bridge leave every lane of the motorway free', () => {
  const { solid } = JSON.parse(readFileSync(new URL('../../../public/patra/map/landmarks.json', import.meta.url), 'utf8')).find((l) => l.name === 'Διόδια Αντιρρίου'), roads = nav.edges.filter((e) => nav.names[e.name]?.[0] === 'Ιόνια Οδός' && e.fwd.length === 5);
  assert.ok(solid.length > 20 && roads.length > 5);
  for (const [ax, az, bx, bz] of solid) for (let t = 0; t <= 1; t += 0.1) for (const e of roads) {
    const x = ax + (bx - ax) * t, z = az + (bz - az) * t, [far] = onStreet(e, x, z);
    assert.ok(far > e.hw, `${far.toFixed(1)} m from the middle of street ${e.i} at ${x | 0}, ${z | 0}`);
  }
});
