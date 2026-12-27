// The cameras at red lights, without a picture: where a post is put up, and what it costs.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const nothing = () => null;
Object.assign(globalThis, {
  matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, window: globalThis,
  document: { body: { append() {} }, createElement: () => ({ getContext: nothing, style: {}, animate: () => ({}), remove() {} }) },
});
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { CAMERAS_ON, Redlight } = await import('./redlight.js'), { CAMERAS } = await import('../game/redlight.js');

/** The first camera there is, in a street of its own, and a cab before it. free: is there room for a post? */
function street({ money = 50, ride = null, talk = {}, free = true, shut = false } = {}) {
  const [name, x, z, deg] = CAMERAS[0], a = (deg * Math.PI) / 180, dx = Math.cos(a), dz = Math.sin(a), toasts = [], notes = [], told = [], sights = [], things = new Set();
  const e = { main: true, name: 1, hw: 5, stop: { 1: { s: 100, cl: 1, ph: 0 } } };
  const nav = { names: [[''], [name]], nearest: () => ({ e, s: 100 }), at: () => [x, z, dx, dz], offRoad: () => true, shut: { off: () => shut } };
  const car = { x: x - dx * 100, z: z - dz * 100, h: a, v: 0, hits: [] };
  const fares = { money, ride, talk, spend(euros, text) { (this.money -= euros), toasts.push(text); }, tell: (l) => told.push(...l) };
  const st = { g: { car, nav, fares, traffic: { time: 0 }, city: { H: () => 0, around: () => [{ detail: 'on' }] }, record: { note: (...n) => notes.push(n) } }, sights, sounds: { once() {} }, places: { clear: () => free }, things: { put: (n) => { const it = { n }; things.add(it); return it; }, drop: (it) => things.delete(it), paint() {} } };
  const cams = new Redlight(st);
  cams.update(1, true);
  for (const c of cams.up.values()) c.eye.look = () => true;
  return { cams, car, fares, toasts, notes, told, sights, things };
}

test('without ?cameras there are none', () => assert.equal(CAMERAS_ON, false));
test('it costs ten euros, never more than half of what there is, and the note says so', () => {
  for (const [money, left, toasts, note] of [[50, 40, ['Κάμερα, κόκκινο: −10 €'], { fine: 10 }], [9, 5, ['Κάμερα, κόκκινο: −4 €'], { fine: 4 }], [1.5, 1.5, [], {}]]) {
    const s = street({ money });
    s.cams.update(0.05, true);
    assert.deepEqual([s.fares.money, s.toasts, s.notes], [left, toasts, [['camera', note]]]);
  }
  const shut = street({ shut: true });
  shut.cams.update(0.05, true), assert.deepEqual([shut.fares.money, shut.notes], [50, []], 'in a closed street the police wave them on');
});
test('the passenger says something, a guest does not', () => {
  const plain = street({ ride: { p: {} } }), talks = street({ ride: { p: {} }, talk: { on: true } }), guest = street({ ride: { p: { guest: 'frappes' } } });
  for (const s of [plain, talks, guest]) s.cams.update(0.05, true);
  assert.deepEqual([plain, talks, guest].map((s) => [s.told.length, s.sights.length]), [[1, 0], [0, 1], [0, 0]]);
});
test('no post, no camera; and what is far away is taken down again', () => {
  assert.equal(street({ free: false }).cams.up.size, 0);
  const s = street();
  assert.deepEqual([...s.things].map((t) => t.n), ['eye', 'eyeLamp', 'eyeSign']);
  s.car.x += 5000, s.cams.update(1, true);
  assert.deepEqual([s.things.size, s.cams.up.size], [0, 0]);
});
