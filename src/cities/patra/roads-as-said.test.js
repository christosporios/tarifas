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

test('Παλαιών Πατρών Γερμανού is as wide as its houses let it be: `both`, and tools/widen.mjs after a new map', () => {
  const l = nav.edges.filter((e) => nav.names[e.name]?.[0] === 'Παλαιών Πατρών Γερμανού' && e.cls === 2 && !e.one && e.len > 50);
  assert.ok(l.length > 6, `${l.length} blocks`);
  for (const e of l) assert.ok(2 * e.hw >= 5.4, `street ${e.i}: ${2 * e.hw} m`);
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
    const x = ax + (bx - ax) * t, z = az + (bz - az) * t, [far, s] = onStreet(e, x, z), [mx, mz, dx, dz] = nav.at(e, s, 1), side = (z - mz) * dx - (x - mx) * dz;
    if (far < e.hw + 3) for (const lane of e.fwd) assert.ok(Math.abs(side - lane) > 1.15, `${Math.abs(side - lane).toFixed(2)} m from the middle of a lane of street ${e.i} at ${x | 0}, ${z | 0}`);
  }
});

test('a cab gets through the tolls, in every lane and both ways, past every wall that the game knows there', async () => {
  // the worker that builds the map, without a page: its files come from the disk, and its canvas swallows everything
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: s.length * 12 }) : `${String(k)}`.startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) }), open = (f) => readFileSync(new URL(`../../../public/${f}`, import.meta.url));
  globalThis.ImageBitmap ??= class {};
  globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
  const real = globalThis.fetch;
  globalThis.fetch = async (u) => new Response(open(new URL(u, 'http://x').pathname.slice(1)));
  const { work } = await import('../../world/chunk.worker.js'), { Car } = await import('../../cab/drive.js'), { Hash } = await import('../../../tools/geo.mjs'), ask = (m) => new Promise((ok) => work(m, ok)), walls = new Hash(12);
  const add = ([a, b, c, d, top]) => walls.insert(Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d), [a, b, c, d, top]);
  await ask({ type: 'init', height: new Uint8Array(open('patra/map/height.bin')).buffer, look: true, squares: 3, fine: true });
  for (const [i, j] of [[22, 2], [22, 3], [22, 4], [23, 2], [23, 3], [23, 4], [24, 2], [24, 3], [24, 4]]) { const { col } = (await ask({ type: 'base', i, j })).r.bld; for (let k = 0; k < col.length; k += 5) add(col.slice(k, k + 5)); }
  globalThis.fetch = real;
  for (const w of JSON.parse(open('patra/map/landmarks.json')).find((l) => l.name === 'Διόδια Αντιρρίου').solid) add([...w, 1e3]);
  assert.ok([...walls.query(2650, -9760, 2750, -9690)].length > 20, 'the walls are here');
  const roads = nav.edges.filter((e) => nav.names[e.name]?.[0] === 'Ιόνια Οδός' && e.fwd.length === 5), ways = new Set(), city = { H, around: () => [{ walls }] };
  for (const e of roads) for (const off of e.fwd) {
    const near = onStreet(e, 2702.5, -9723.6);
    if (near[0] > 20) continue;
    const car = new Car(city, null);
    ways.add(e.i);
    for (let s = Math.max(0, near[1] - 40); s < Math.min(e.len, near[1] + 40); s += 0.5) {
      const [x, z, dx, dz] = nav.at(e, s, 1), [px, pz] = [x - dz * off, z + dx * off];
      car.place(px, pz, Math.atan2(dz, dx)), (car.v = 14), car.collide([]);
      assert.deepEqual(car.hits, [], `street ${e.i}, the lane ${off.toFixed(1)} m from its middle, at ${px | 0}, ${pz | 0}`);
    }
  }
  assert.equal(ways.size, 2, 'one street for each direction');
});

test('the Ιόνια Οδός has an emergency lane on its right, beyond the tolls and on the side of Ρίο: tools/shoulder.mjs', async () => {
  const { ROOM, room } = await import('../../../tools/shoulder.mjs'), l = nav.edges.filter((e) => room(e, nav.names[e.name]?.[0]));
  assert.ok(l.filter((e) => nav.at(e, 0)[1] < -9900).reduce((s, e) => s + e.len, 0) > 1200, 'beyond the tolls');
  assert.ok(l.filter((e) => nav.at(e, 0)[1] > -5700).reduce((s, e) => s + e.len, 0) > 1700, 'at Ρίο');
  for (const e of l) assert.ok(e.hw - e.fwd.at(-1) > ROOM + 1.5 && e.hw + e.fwd[0] > 1.5 && e.fwd.length === e.lanes, `street ${e.i}: lanes at ${e.fwd}, ${e.hw} m to the edge`);
});
