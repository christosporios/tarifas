import assert from 'node:assert/strict';
import test from 'node:test';

const kept = {}, nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = v) }, location: { search: '' }, document: { body: { classList: { add() {} } }, createElement: () => ({ getContext: nothing, style: {} }), addEventListener() {} } });
const { Smoke } = await import('./smoke.js'), { habit } = await import('../game/habit.js');

/** A driver with nothing else to do, who has not smoked for long enough. lit: how many he has lit. */
function driver() {
  const s = Object.assign(Object.create(Smoke.prototype), { g: { fares: { state: 'free' }, cabin: {} }, fingers: { ready: true, make() {} }, fumes: { places: [], puffs: [], sparks: [] }, step: -1, first: false, wait: 1, shift: 0, wish: 0, still: 0, lit: 0, calm: () => true, free: () => true, start() { this.lit++, (this.wish = 0), (this.wait = 400); } });
  return Object.assign(s, { go: (secs) => { for (let t = 0; t < secs; t += 0.1) s.update(0.1, true); return s.lit; } });
}

test('the driver lights one by himself until that is switched off, and the choice is kept', () => {
  assert.deepEqual([habit.on, driver().go(10)], [true, 1]);
  habit.on = false;
  assert.deepEqual([kept['tarifas-smoking'], driver().go(1000)], ['asked', 0]);
  const box = driver();
  box.treat(), assert.equal(box.go(1000), 0, 'nor one out of a new box');
  habit.on = true;
  assert.deepEqual([kept['tarifas-smoking'], box.go(20)], ['alone', 1]);
});
test('on the key there is one all the same', () => {
  habit.on = false;
  const s = driver();
  s.ask(), assert.equal(s.go(1), 1);
  assert.equal(s.go(1000), 1, 'and no other after it');
});
