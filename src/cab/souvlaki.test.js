// The souvlaki in the cab: how it gets shorter, when the driver has time for a bite, and the sounds in its file.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';

const nothing = () => null, brush = new Proxy({}, { get: (_, k) => (k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : nothing), set: () => true });
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {}, removeItem() {} }, location: { search: '' }, document: { body: { classList: { add() {} } }, createElement: () => ({ getContext: () => brush, style: {} }), addEventListener() {} } });
const { Pita, SOUNDS, wrapped } = await import('./souvlaki.js'), { bought, BITES } = await import('../game/bought.js');

const driver = (cabin = {}, more = {}) => {
  const car = { steer: 0, lateral: 0, accel: 0 }, fares = { talk: { busy: false }, asking: null, turning: false }, heard = [];
  bought.clear(), bought.add('souvlaki');
  return Object.assign(Object.create(Pita.prototype), { pita: wrapped(), level: 1, left: BITES, wait: 1, heard, steps: null, fingers: { twin: { ready: true }, make() {} }, sound: (of) => heard.push(of), steady: () => true, free: () => true, g: { car, fares, hud: { wr: null }, cabin: { rightBusy: false, ...cabin }, street: {} } }, more);
};

test('it gets shorter down to the paper, and nothing of it is ever out of place', () => {
  const all = wrapped(), tops = [];
  for (let n = BITES; n >= 0; n--) {
    all.userData.shape(n / BITES), all.updateMatrixWorld(true);
    const box = new THREE.Box3();
    for (const m of all.children) if (m.visible) box.expandByObject(m, true); // from the corners as they are now
    assert.ok(box.min.y > -0.002 && box.max.x < 0.06 && box.min.x > -0.06 && Number.isFinite(box.max.y), JSON.stringify(box));
    tops.push(box.max.y);
  }
  assert.ok(tops[0] > 0.17 && tops.at(-1) < 0.06 && tops.every((y, i) => !i || y < tops[i - 1]), tops.map((y) => y.toFixed(3)).join());
  assert.deepEqual(all.children.map((m) => m.visible), [true, false, false], 'the paper alone');
});
test('two bites at a time, then the hand goes back to the wheel', () => {
  const d = driver();
  d.plan();
  for (const s of d.steps) s.does?.();
  assert.deepEqual([bought.bites, d.heard, d.taken], [BITES - 2, ['paper', 'bite', 'bite', 'paper'], false]);
  assert.deepEqual([d.steps[0].to, d.steps.at(-1).to, d.steps.at(-1).back], ['rim', 'rim', true]);
  bought.bite(BITES - 3), d.plan();
  assert.equal(d.steps.filter((s) => s.to === 'lips').length, 2, 'one bite is left');
  bought.bite(), d.bite();
  assert.equal(bought.bites, 0);
});
test('nobody eats with a passenger who waits for an answer, in a turn, or with the police at the window', () => {
  assert.ok(driver().calm());
  for (const f of [(g) => (g.cabin.rightBusy = true), (g) => (g.fares.talk.busy = true), (g) => (g.fares.asking = {}), (g) => (g.fares.turning = true), (g) => (g.car.steer = 0.4), (g) => (g.car.lateral = 2), (g) => (g.car.accel = -5), (g) => (g.hud.wr = {}), (g) => (g.street.police = { holds: true })]) {
    const d = driver();
    f(d.g), assert.ok(!d.calm(), String(f));
  }
});
test('the paper lies about for as long as it smells, and a new one is a whole one', () => {
  const d = driver();
  d.calm = () => false;
  bought.bite(Infinity), d.update(0.1, true);
  assert.deepEqual([d.pita.visible, d.level], [true, 0]);
  while (bought.smells) bought.air();
  d.update(0.1, true), assert.equal(d.pita.visible, false);
  bought.add('souvlaki'), d.update(0.1, true);
  assert.deepEqual([d.pita.visible, d.level], [true, 1]);
});
test('every sound has its own place in the file', () => {
  const all = Object.values(SOUNDS).flat();
  all.slice(1).forEach(([at], i) => assert.ok(at > all[i][0] + all[i][1], `${at} begins inside the one before`));
});
