import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leaving, MINE } from '../going.js';
import { stay } from './stay.js';

function page(drives = true) {
  const on = new EventTarget(), did = [], is = { drives };
  stay({ drives: () => is.drives, asked: () => did.push('asked'), stayed: () => did.push('stayed') }, on);
  const close = () => !on.dispatchEvent(new Event('beforeunload', { cancelable: true })); // whether the browser asks
  return { on, did, is, close };
}

test('whoever closes the page at the wheel is asked, and drives on if they say no', async () => {
  const { did, close } = page();
  assert.equal(close(), true);
  assert.deepEqual(did, ['asked']);
  await new Promise((ok) => setTimeout(ok, 5));
  assert.deepEqual(did, ['asked', 'stayed']);
  assert.equal(close(), true, 'and the next time as well');
});
test('nobody is asked in the menu or in the queue', () => {
  const { did, close } = page(false);
  assert.equal(close(), false);
  assert.deepEqual(did, []);
});
test('nobody is asked when the page goes away by itself', () => {
  const { on, close } = page();
  leaving(on);
  assert.equal(close(), false);
  on.dispatchEvent(new Event('pageshow'));
  assert.equal(close(), true, 'they have come back to it');
  assert.ok(MINE);
});
