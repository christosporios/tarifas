import assert from 'node:assert/strict';
import { test } from 'node:test';

const went = [];
Object.assign(globalThis, {
  location: { protocol: 'https:', host: 'x', reload: () => went.push('again'), set href(to) { went.push(to); } }, addEventListener() {},
  document: { cookie: '', addEventListener() {} }, setInterval: () => 0,
});
const { Licence } = await import('./licence.js');

test('the last button of the black screen loads the page again, or leads to another city', () => {
  const door = {}, used = [];
  new Licence({ traffic: {}, hud: { onUse: (what) => used.push(what) } }, door, {});
  door.onBack('');
  assert.deepEqual([went.splice(0), document.cookie, used], [['again'], '', []]);
  door.onBack('athens');
  assert.deepEqual([went, used], [['/'], ['to athens']]);
  assert.match(document.cookie, /^tarifas_city=athens;/); // the start page opens there from now on
});
