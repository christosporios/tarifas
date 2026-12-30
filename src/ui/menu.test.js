import test from 'node:test';
import assert from 'node:assert/strict';

const nothing = () => null;
Object.assign(globalThis, {
  matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, localStorage: { getItem: nothing, setItem() {} }, sessionStorage: { getItem: nothing, setItem() {}, removeItem() {} },
  location: new URL('https://www.tarifas.cab/?q=medium'), document: { referrer: '', activeElement: null, body: {}, addEventListener() {}, documentElement: { dataset: {} }, createElement: () => ({ getContext: nothing, classList: { toggle() {} }, setAttribute() {}, append() {} }) },
});
const { Menu, beyond } = await import('./menu.js');
const { way } = await import('../cities/signs.js');

test('who has come from the other city can still begin a new game', () => {
  const parts = Object.fromEntries(['.begin', '.road small', '.via', '.start'].map((s) => [s, { style: { setProperty() {} }, textContent: '', remove: () => void delete parts[s], focus() {} }]));
  const menu = Object.assign(Object.create(Menu.prototype), { trip: way('thessaloniki', 'athens'), sheets: { e: true }, hud: {}, label() {}, at: (s) => parts[s] ?? null, e: { querySelectorAll: () => (parts['.via'] ? [parts['.via']] : []) } });
  menu.progress(0.5);
  assert.match(parts['.road small'].textContent, /χλμ/);
  menu.ready();
  menu.fit = false; // «Νέο παιχνίδι»: the streets where it begins have to load
  menu.progress(0);
  assert.equal(parts['.road small'].textContent, '0%');
});

test('those in the other cities are counted without the one that the page is in', () => {
  const towns = { athens: 261, thessaloniki: 132, patra: 31, larissa: 0 };
  assert.equal(beyond(towns, 'athens'), 'και 163 σε άλλες πόλεις');
  assert.equal(beyond(towns, 'thessaloniki'), 'και 292 σε άλλες πόλεις');
  assert.equal(beyond({ athens: 261, thessaloniki: 132 }, 'athens2'), 'και 132 στη Θεσσαλονίκη', 'only one: by its name');
  assert.equal(beyond({ athens: 261 }, 'athens'), '');
  assert.equal(beyond(undefined, 'athens'), '', 'from a server of before');
});
