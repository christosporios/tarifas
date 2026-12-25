import assert from 'node:assert/strict';
import test from 'node:test';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, location: { search: '' }, document: { body: { classList: { add() {} } }, createElement: () => ({ getContext: nothing, style: {} }), addEventListener() {} } });
const { Freddo, SOUNDS } = await import('./freddo.js');
const { drink } = await import('./cup.js');

const top = (m) => Math.max(...m.geometry.attributes.position.array.filter((_, i) => i % 3 === 1));
const wide = (m) => Math.max(...m.geometry.attributes.position.array.filter((_, i) => i % 3 === 0));
const driver = (cabin = {}) => {
  const liquid = drink(null);
  return Object.assign(Object.create(Freddo.prototype), { cup: { liquid }, fingers: { ready: false, twin: { ready: true }, make() {} }, sound() {}, g: { clock: { hour: 11 }, cabin: { smoker: {}, ...cabin } }, free: () => true });
};

test('the drink goes down in a cup that is narrower below, and comes back full', () => {
  const m = drink(null), full = [top(m), wide(m)];
  m.userData.fill(0.4);
  assert.ok(Math.abs(top(m) - full[0] * 0.4) < 1e-6);
  assert.ok(wide(m) < full[1]);
  m.userData.fill(1);
  assert.deepEqual([top(m), wide(m)], full);
});
test('one freddo is ten sips, and then foam for as long as one likes', () => {
  const f = driver();
  f.fill();
  for (let i = 0; i < 10; i++) assert.equal(f.empty, false, `${i} sips`), f.sip(), (f.level = f.to);
  assert.equal(f.empty, true);
  for (let i = 0; i < 50; i++) f.sip(), assert.ok(f.to <= f.from), (f.level = f.to);
  assert.ok(f.level > 0.05 && f.level < 0.15);
  f.fill();
  assert.deepEqual([f.level, f.empty], [1, false]);
});
test('whoever has paid for one drinks at once', () => {
  const f = driver();
  f.fill(), assert.ok(f.wait >= 60);
  f.fill(true), assert.ok(f.wait < 10);
});
test('after three sips a café has a new one', () => {
  const f = driver();
  f.fill();
  assert.deepEqual([1, 2, 3].map(() => (f.sip(), (f.level = f.to), f.low)), [false, false, true]);
  f.fill(true), assert.equal(f.low, false);
});
test('no coffee at night, unless it has been paid for', () => {
  const asked = (paid) => (hour) => {
    const f = driver();
    f.fill(paid);
    f.g.clock.hour = hour;
    return f.ask();
  };
  assert.deepEqual([5.9, 6, 13, 19.9, 20, 23.5, 2].map(asked(false)), [false, true, true, true, false, false, false]);
  assert.deepEqual([5.9, 13, 23.5, 2].map(asked(true)), [true, true, true, true]);
});
test('one hand stays on the wheel', () => {
  const smoker = (to, left) => ({ steps: [{ to, at: 0, secs: 5 }], step: 0, t: 5 - left });
  assert.ok(driver().can());
  assert.ok(driver({ smoker: smoker('rest', 4) }).can(), 'the hand with the cigarette lies on the wheel');
  assert.ok(!driver({ smoker: smoker('rest', 0.5) }).can(), 'it is about to leave');
  assert.ok(!driver({ smoker: smoker('lips', 4) }).can());
  assert.ok(!driver({ rightBusy: true }).can());
});
test('every sound has its own place in the file, and none is heard twice in a row', () => {
  const all = Object.values(SOUNDS).flat();
  all.slice(1).forEach(([at], i) => assert.ok(at > all[i][0] + all[i][1], `${at} begins inside the one before`));
  const f = driver();
  for (const of of Object.keys(SOUNDS)) for (let i = 0, last; i < 60; i++) {
    const which = f.pick(of);
    assert.ok(SOUNDS[of][which]);
    assert.notEqual(which, last);
    last = which;
  }
});
test('it slurps only when there is hardly any left', () => {
  const kinds = (level) => {
    const f = driver(), heard = [];
    Object.assign(f, { level, sound: (of) => heard.push(of) });
    f.plan();
    for (const s of f.steps) s.does?.();
    return heard;
  };
  assert.ok(!kinds(1).includes('empty') && kinds(1).includes('sip'));
  assert.ok(!kinds(0.1).includes('sip') && kinds(0.1).includes('empty'));
});
test('who asks before the hand is there gets his sip as soon as it is', () => {
  const f = driver();
  let sips = 0;
  Object.assign(f, { start() { sips++; }, wait: 99 });
  f.fingers.twin.ready = false;
  assert.ok(!f.ask());
  for (let t = 0; t < 60; t++) f.update(1, true);
  assert.equal(sips, 0);
  f.fingers.twin.ready = true;
  f.update(0.1, true);
  assert.equal(sips, 1);
});
