// The crew of the refuse lorry on a page: which bins they take, and what becomes of them.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { beside, binModels, does, Rubbish } = await import('./rubbish.js'), { BOTH, REFUSE } = await import('../game/flow.js'), { EACH, stays } = await import('../game/rubbish.js'), { U } = await import('../world/materials.js');

const bins = Float32Array.from([[-5.4, 0, 3, 0, 1], [-6.84, 0, 3, 0, 0], [-8.3, 0, 3, 0, 2], [-5.4, 0, -3, 0, 0], [-30, 0, 3, 0, 0], [6, 0, 3, 0, 0]].flat());
function world() {
  const c = { kind: REFUSE, x: 0, z: 0, h: 0, v: 0, blink: BOTH }, put = new Set(), heard = [], hold = { who: new Set(), lay() {} }, g = { car: { x: -14, z: 0 }, traffic: { cars: [c] }, people: { actors: [] }, nav: { offRoad: () => false }, city: { H: () => 0, around: () => [{}, { d: { bins } }] } };
  const st = { g, frame: 1, folk: { hold }, things: { put: (name, x, y, z, h) => { const it = { name, x, y, z, h }; return put.add(it), it; }, drop: (it) => put.delete(it), set() {} }, sounds: new Proxy({}, { get: (_, k) => () => heard.push(k) }) };
  return { c, g, put, heard, hold, r: new Rubbish(st) };
}

test('they take the two nearest behind the lorry, on one side of it', () => {
  assert.deepEqual(beside({ x: 0, z: 0, h: 0 }, [bins]).map((b) => [Math.round(b.x * 10), b.look]).slice(1), [[-68, 0]]);
  assert.deepEqual(beside({ x: 200, z: 0, h: 0 }, [bins]), []);
});
test('a bin begins and ends where it stands, and is only lifted at the lorry', () => {
  assert.deepEqual([does(0), does(EACH)].map((d) => [d.out, d.up, d.tips]), [[0, 0, 0], [0, 0, 0]]);
  for (let t = 0; t < EACH; t += 0.05) if (does(t).up > 0) assert.ok(does(t).out > 0.999, `${t}`);
  assert.equal(does(5.8).tips, 1);
});
test('each of them is one bin in the street or one in their hands, and both are back before the lorry leaves', () => {
  const { c, g, put, heard, hold, r } = world(), away = () => U.lifted.value.filter((v) => v.x < 1e5).length;
  let most = 0, high = 0;
  for (let t = 0; t < stays(2); t += 0.05) {
    r.update(0.05);
    assert.equal(away(), put.size);
    for (const it of put) (most = Math.max(most, put.size)), (high = Math.max(high, it.y)), assert.ok(Math.hypot(it.x, it.z) < 10 && it.y > -0.01, `${it.x} ${it.y} ${it.z}`);
  }
  assert.ok(most === 1 && high > 1.5 && heard.filter((s) => s === 'dump').length === 2, `${most} ${high} ${heard}`);
  assert.deepEqual([put.size, away(), hold.who.size], [0, 0, 2]); // and they are on the step again
  for (let t = 0; t < 5; t += 0.05) (c.v = 5), (c.blink = 0), (c.x += 0.25), r.update(0.05);
  for (const k of hold.who) assert.ok(Math.abs(k.x - c.x + 4.2) < 0.3, 'left behind');
  g.traffic.cars = [], r.update(0.05);
  assert.deepEqual([hold.who.size, g.people.actors.length, r.crews.size], [0, 0, 0]);
});
test('if it leaves before they are done, the bin is where it was', () => {
  const { c, put, r } = world();
  for (let t = 0; t < 4.5; t += 0.05) r.update(0.05);
  assert.equal(put.size, 1);
  (c.v = 3), r.update(0.05);
  assert.deepEqual([put.size, U.lifted.value.every((v) => v.x > 1e5)], [0, true]);
});
test('there is a bin in every colour, light enough for a phone', () => {
  const all = Object.values(binModels());
  assert.equal(all.length, 7);
  for (const g of all) g.computeBoundingBox(), assert.ok(g.index.count / 3 < 200 && g.boundingBox.min.y > -0.01 && g.boundingBox.max.y < 1.4, `${g.index.count / 3} ${g.boundingBox.max.y}`);
});
