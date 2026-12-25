import assert from 'node:assert/strict';
import { test } from 'node:test';

Object.assign(globalThis, { matchMedia: () => ({ matches: false }), location: { search: '?q=low' } });
const { after, byCard, byChip } = await import('../level.js');

test('weak phones begin with less to draw, the others do not', () => {
  for (const name of ['ANGLE (Qualcomm, Adreno (TM) 618, OpenGL ES 3.2)', 'Adreno (TM) 540, or similar', 'ANGLE (ARM, Mali-G68, OpenGL ES 3.2)', 'Mali-G57 MC2', 'Mali-G615 MC2', 'Mali-T880', 'PowerVR Rogue GE8320']) assert.equal(byChip(name), 'light', name);
  for (const name of ['ANGLE (Qualcomm, Adreno (TM) 750, OpenGL ES 3.2)', 'Adreno (TM) 650', 'Adreno (TM) 830', 'Mali-G715 MC7', 'Mali-G710', 'Mali-G610 MC6', 'ANGLE (Samsung Electronics Co. Ltd., ANGLE (Samsung Xclipse 920) on Vulkan 1.3.231, OpenGL', 'Brave', null]) assert.equal(byChip(name), 'phone', String(name));
});
test('and computers go by their card', () => {
  assert.equal(byCard('ANGLE (Intel, Mesa Intel(R) UHD Graphics 770 (ADL-S GT1), OpenGL ES 3.2)'), 'low');
  assert.equal(byCard('ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)'), 'high');
  assert.equal(byCard(null), 'high');
});
test('a phone that closed the game for want of memory comes back with less, a computer does not', () => {
  const now = { after: 137, ago: 7 };
  assert.deepEqual(['phone', 'light', 'least', 'high', 'low'].map((l) => after(l, now)), ['light', 'least', 'least', 'high', 'low']);
  assert.equal(after('phone', null), 'phone');
  assert.equal(after('phone', { after: 137, ago: 9000 }), 'phone', 'the battery was empty, perhaps');
});
test('half of the iPhones are in the trial of a plainer picture, always the same ones, and nobody else is', async () => {
  const kept = {}, was = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  let n = 0;
  const as = async (platform, search) => {
    Object.defineProperty(globalThis, 'navigator', { value: { platform, userAgent: '', vendor: '' }, configurable: true });
    location.search = search;
    return (await import('../level.js?' + n++)).PLAIN;
  };
  globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v) };
  try {
    const first = await as('iPhone', '?q=phone');
    assert.equal(kept['tarifas-plain'], first ? '1' : '0');
    for (let k = 0; k < 5; k++) assert.equal(await as('iPhone', '?q=phone'), first);
    assert.deepEqual([await as('iPhone', '?q=phone&plain'), await as('iPhone', '?q=light'), await as('iPhone', '?q=phone&plain=0')], [true, true, false]);
    kept['tarifas-plain'] = '1';
    assert.deepEqual([await as('Linux armv8l', '?q=phone'), await as('MacIntel', '?q=high')], [false, false]);
  } finally {
    delete globalThis.localStorage;
    location.search = '?q=low';
    if (was) Object.defineProperty(globalThis, 'navigator', was);
  }
});
test('each trial draws for itself, also where the browser keeps nothing', async () => {
  const was = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  let n = 0, kept;
  Object.defineProperty(globalThis, 'navigator', { value: { platform: 'iPhone', userAgent: '', vendor: '' }, configurable: true });
  location.search = '?q=phone';
  try {
    for (const store of [{ getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v) }, { getItem: () => { throw new Error('not allowed'); } }]) {
      globalThis.localStorage = store;
      const seen = new Set();
      for (let k = 0; k < 80; k++) {
        kept = {};
        const { CALM, PLAIN } = await import('../level.js?each' + n++);
        seen.add(`${CALM} ${PLAIN}`);
      }
      assert.equal(seen.size, 4);
    }
  } finally {
    delete globalThis.localStorage;
    location.search = '?q=low';
    if (was) Object.defineProperty(globalThis, 'navigator', was);
  }
});
