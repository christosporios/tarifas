import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CITY } from '#here';
import { buy, euros, last, once, start, till } from './pay.js';

test('until when a pass is good, in words', () => {
  const now = new Date(2026, 11, 24, 23, 30), on = (day, h, m) => till(+new Date(2026, 11, day, h, m), +now);
  assert.equal(on(24, 23, 59), 'σήμερα στις 23:59');
  assert.equal(on(25, 0, 5), 'αύριο στις 0:05');
  assert.equal(on(26, 1, 20), 'μεθαύριο στη 1:20'); // the usual end of 48 hours
  assert.equal(on(27, 9, 0), 'τις 27 Δεκεμβρίου στις 9:00');
  assert.equal(till(+new Date(2027, 2, 29, 23, 0), +new Date(2027, 2, 27, 23, 0)), 'μεθαύριο στις 23:00'); // also over the night that is an hour shorter
});
test('beside the price stands for how long, and that it ends', () => {
  const now = +new Date(2026, 11, 30, 2, 20);
  assert.deepEqual([720, 168, 4].map((h) => last(h, now)), ['τις 29 Ιανουαρίου', 'τις 6 Ιανουαρίου', 'σήμερα στις 6:20']);
  assert.equal(once({ hours: 720 }, false, now), 'Πληρώνετε μία φορά και ισχύει για 30 μέρες, ως τις 29 Ιανουαρίου. Μετά τελειώνει. Δεν είναι συνδρομή.');
  assert.match(once({ hours: 720 }, true, now), /για 30 μέρες ακόμη\. Μετά τελειώνει/);
});
test('prices with cents and without', () => assert.deepEqual([270, 550, 300].map(euros), ['2,70\u00a0€', '5,50\u00a0€', '3\u00a0€']));
test('a page says which price it shows, for the finer pass as well', async () => {
  const asked = [], was = globalThis.fetch;
  globalThis.fetch = async (at, { body }) => (asked.push(JSON.parse(body)), Response.json({ url: 'https://stripe.example/' }));
  try {
    await start({ fine: true, cents: 690 }), await start({ hours: 720, cents: 430 }, true);
  } finally {
    globalThis.fetch = was;
  }
  assert.deepEqual(asked, [{ city: CITY.id, fine: true, cents: 690 }, { city: CITY.id, hours: 720, cents: 430, here: true }]);
});
test('a phone that has just closed the page over the form pays at Stripe', async () => {
  const gone = [], notes = [], sheets = { e: null, show: () => assert.fail('no form on top of the city') };
  const mark = JSON.stringify({ since: Date.now() - 49e3, at: Date.now() - 2e3, level: 'phone', last: 'till ready' });
  Object.assign(globalThis, {
    matchMedia: () => ({ matches: false }), addEventListener() {}, sessionStorage: { getItem: () => mark }, location: Object.assign(new URL('http://localhost/?q=phone'), { assign: (to) => gone.push(to) }),
    fetch: async (at, { body }) => (assert.deepEqual([at, JSON.parse(body)], ['pay/start', { city: CITY.id, hours: 4, cents: 180 }]), Response.json({ url: 'https://stripe.example/' })),
  });
  void buy({ heard: Promise.resolve(), onTill: (is, more) => notes.push([is, more]) }, { hours: 4, cents: 180 }, null, sheets);
  await new Promise((ok) => setTimeout(ok, 50));
  assert.deepEqual([gone, notes], [['https://stripe.example/'], [['away', { why: 'killed' }]]]);
  assert.ok((await import('../level.js')).fell, 'and the menu says so');
});
test('a code says what it brings, what it does not, and for how long', async () => {
  const { gain, gained } = await import('./pay.js'), until = new Date().setHours(23, 30, 0, 0);
  assert.match(gain({ skip: true, hours: 4, until }), /Χωρίς ουρά.*Δεν έχει κουβέντα.*για 4 ώρες, ως σήμερα στις 23:30/s);
  assert.match(gain({ hours: 24, until }), /Με κουβέντα.*σας απαντούν.*για 24 ώρες/s);
  assert.match(gain({ skip: true, hours: 2, from: until, until: until + 72e5 }), /για 2 ώρες.*Αρχίζει σήμερα στις 23:30, όταν τελειώσει/s);
  assert.match(gain({ until }), /Ισχύει ως σήμερα/);
  assert.match(gained({ skip: true, hours: 2 }), /χωρίς ουρά για 2 ώρες. Δεν έχει κουβέντα/);
  assert.doesNotMatch(gained({ hours: 24 }), /Δεν έχει/);
});
