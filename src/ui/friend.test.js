import assert from 'node:assert/strict';
import { test } from 'node:test';

// a page that somebody has opened by the link of a friend, inside an app
const put = [], kept = new Map();
Object.assign(globalThis, {
  location: new URL('https://www.tarifas.cab/?f=AEHKM&via=tv'), document: { referrer: '' }, localStorage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, v), removeItem: (k) => void kept.delete(k) }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  history: { state: null, replaceState: (_, __, to) => (put.push(String(to)), (globalThis.location = new URL(to, location))) },
});
const { arrived, came, friend, outside, sentWord, short, stay } = await import('./where.js');

test('the code of a friend stays in the address until they drive, also on the way out of an app', () => {
  assert.deepEqual([friend(), came().friend, came().via], ['AEHKM', 'AEHKM', 'tv']);
  assert.equal(location.search, '?f=AEHKM');
  assert.equal(outside('Instagram', false).plain, 'https://www.tarifas.cab/?f=AEHKM&app=Instagram');
  arrived(), arrived(); // the server knows it by now
  assert.deepEqual([location.search, put.length, friend()], ['', 2, '']);
});
test('whoever closes the page and comes back some days later is still sent by that friend, until they drive or a month is over', () => {
  const now = Date.now;
  globalThis.location = new URL('https://www.tarifas.cab/?f=AEHKM');
  assert.equal(short(), 'tarifas.cab/f/AEHKM');
  stay();
  globalThis.location = new URL('https://www.tarifas.cab/');
  assert.deepEqual([friend(), short()], ['AEHKM', 'tarifas.cab/f/AEHKM']);
  try {
    Date.now = () => now() + 31 * 86400e3;
    assert.deepEqual([friend(), short()], ['', 'tarifas.cab']);
  } finally {
    Date.now = now;
  }
  assert.equal(friend(), 'AEHKM');
  arrived();
  assert.deepEqual([friend(), kept.size], ['', 0]);
});
test('whoever was sent by a friend reads what the friend sees', () => {
  assert.deepEqual([sentWord(), sentWord({ is: 'new' }), sentWord({ is: 'own' }), sentWord({ is: 'old' })], ['', 'Σας έστειλε φίλος. Βλέπει πόση ώρα οδηγείτε.', 'Αυτός είναι ο δικός σας σύνδεσμος. Στείλτε τον σε φίλους.', 'Σας έστειλε φίλος. Παίζετε ήδη, οπότε δεν μετράτε για το πάσο του.']);
  const { getItem } = sessionStorage;
  sessionStorage.getItem = () => JSON.stringify({ code: 'x', stars: 4.5 });
  assert.equal(sentWord({ is: 'old' }), sentWord()); // by a receipt: whoever has sent it may not know of any pass
  assert.match(sentWord(), /4,5 αστέρια/);
  sessionStorage.getItem = getItem;
});
