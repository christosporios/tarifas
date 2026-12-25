import assert from 'node:assert/strict';
import test from 'node:test';

const nothing = () => null, store = new Map();
Object.assign(globalThis, {
  matchMedia: () => ({ matches: true, addEventListener() {} }), location: { search: '' }, document: { body: { classList: { add() {} } }, createElement: () => ({ getContext: nothing }) }, addEventListener() {},
  localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) }, sessionStorage: { getItem: nothing, removeItem() {}, setItem() {} },
});
let n = 0;
/** What a machine is told on opening the page. knows: whether its browser has what came with Safari 26, or undefined if it cannot be asked. says: what it calls itself. */
async function opens({ vendor = 'Apple Computer, Inc.', platform = 'iPhone', knows, says = 'CPU iPhone OS 18_7 like Mac OS X Version/27.0', search = '' }) {
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { vendor, platform, userAgent: `${platform} ${says}`, maxTouchPoints: 5 } });
  globalThis.CSS = knows === undefined ? undefined : { supports: (what) => what === 'anchor-name' && knows };
  globalThis.location.search = search;
  return import(`../level.js?${n++}`);
}
const PC = { vendor: 'Google Inc.', platform: 'Win32', knows: true };

test('an iPhone has the new hands from iOS 27 on, in every browser, and the old ones if it cannot be asked', async () => {
  const has = async (what) => !(await opens(what)).ELDER;
  assert.deepEqual([await has({ knows: true }), await has({ knows: false }), await has({}), await has({ vendor: '', knows: false }), await has({ platform: 'MacIntel', knows: false })], [true, false, false, false, false]);
  const phone = (says) => has({ knows: true, says });
  assert.deepEqual([await phone('CPU iPhone OS 18_7 like Mac OS X Version/26.2'), await phone('CPU iPhone OS 26_5_0 like Mac OS X CriOS/159.0'), await phone('CPU iPhone OS 18_7 like Mac OS X Version/18.7'), await phone('CPU iPhone OS 27_2_0 like Mac OS X CriOS/159.0')], [false, false, false, true]);
  assert.deepEqual([await has(PC), await has({ ...PC, knows: false }), await has({ vendor: '', platform: 'Linux armv8l', knows: false })], [true, true, true], 'Safari alone is asked');
  assert.deepEqual([await has({ ...PC, search: '?elder' }), await has({ knows: false, search: '?elder=0' })], [false, true]);
});
test('whoever loses the graphics just after the start has the old ones the next time, and not for ever', async (t) => {
  t.after(() => store.clear());
  (await opens(PC)).doubt();
  assert.ok((await opens(PC)).ELDER && (await opens(PC)).spent);
  store.set('tarifas-elder', String(Date.now() - 660e3));
  assert.ok((await opens(PC)).ELDER && !(await opens(PC)).spent);
  store.set('tarifas-elder', String(Date.now() - 31 * 86400e3));
  assert.ok(!(await opens(PC)).ELDER);
});
