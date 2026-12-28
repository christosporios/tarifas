// The number over the street that says how fast the cab goes: only for whoever has asked for it.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const nothing = () => null, kept = {};
Object.assign(globalThis, {
  matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, sessionStorage: { getItem: nothing, setItem() {}, removeItem() {} },
  localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = String(v)) },
  location: new URL('https://www.tarifas.cab/?q=medium'), document: { referrer: '', activeElement: null, body: {}, addEventListener() {}, documentElement: { dataset: {} }, createElement: () => ({ getContext: nothing, classList: { toggle() {} }, setAttribute() {} }) },
});
const { Hud } = await import('./hud.js'), { speed } = await import('./speed.js');
const fresh = () => Object.assign(Object.create(Hud.prototype), { sp: { hidden: true, firstChild: { textContent: '' } } });

test('nobody sees it who has not switched it on', () => {
  const hud = fresh();
  hud.speed(47);
  assert.deepEqual([speed.on, hud.sp.hidden, kept], [false, true, {}]);
});

test('it is there from the moment that it is switched on, also for a cab that stands, and goes again', () => {
  const hud = fresh(), shows = (kmh) => (hud.speed(kmh), hud.sp.hidden ? null : hud.sp.firstChild.textContent);
  shows(0);
  speed.on = true;
  assert.deepEqual([0, 46.6, 46.7, 130.2].map(shows), ['0', '47', '47', '130']);
  assert.equal(kept['tarifas-speed'], 'on');
  speed.on = false;
  assert.equal(shows(50), null);
  assert.equal(kept['tarifas-speed'], 'off');
});

test('the browser remembers it', async () => {
  kept['tarifas-speed'] = 'on';
  assert.equal((await import('./speed.js?again')).speed.on, true);
});
