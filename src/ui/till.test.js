// Paying on a page of ours, with a stand-in for the page and one for Stripe.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const part = () => ({ textContent: '', offsetHeight: 0, children: {}, append() {}, remove() {}, addEventListener(is, f) { this[is] = f; }, querySelector(s) { return (this.children[s] ??= part()); } });
const gone = [];
let form, head = (e) => queueMicrotask(e.onload), tall;
Object.assign(globalThis, {
  document: { createElement: part, body: { classList: { add() {} } }, head: { append: (e) => head(e), appendChild: (e) => e } }, matchMedia: () => ({ matches: false }), addEventListener() {},
  location: Object.assign(new URL('http://localhost/?q=phone'), { assign: (to) => gone.push(to) }), ResizeObserver: class { constructor(f) { tall = f; } observe() {} disconnect() {} }, window: { Stripe: (key) => form(key) },
});
const { till } = await import('./till.js'), { buy } = await import('./pay.js');

/** One visit to the till. start: what the server says to the first question, back: and what it says of the payment. broken: Stripe has no form for us. */
function visit({ start = { id: 'cs_1', secret: 's', key: 'pk_test_x' }, back = 'wait', broken = false, deaf = 0, what = { hours: 4, cents: 180 }, has = { until: Date.now() + 4 * 3600e3, code: 'AEHK-3479', left: 351 } } = {}) {
  const asked = [], notes = [], v = { asked, notes, got: 0, late: 0, then: 0, dropped: 0, sheets: { show: () => (v.sheets.e = v.e = part()), back: () => v.sheets.left(), left() { const { gone } = this; this.gone = null; this.e = null; gone?.(); } } };
  gone.length = 0;
  globalThis.fetch = async (at, { body }) => {
    asked.push([at, JSON.parse(body)]);
    if (at === 'pay/back') return Response.json({ is: back });
    return Response.json(JSON.parse(body).here ? start : { url: 'https://stripe.example/' });
  };
  form = (key) => ({ createEmbeddedCheckoutPage: async (o) => (broken && assert.fail('no such session'), assert.equal(await o.fetchClientSecret(), 's'), (v.key = key), (v.complete = o.onComplete), { mount: () => (v.up = true), destroy: () => v.dropped++ }) });
  v.over = till(what, null, v.sheets, { on: 'Πίσω στο ταξί', then: () => v.then++, note: (is) => void notes.push(is), paid: async () => (v.got++ < deaf ? null : { paid: has }), late: () => v.late++ });
  return v;
}
const soon = () => new Promise((ok) => setTimeout(ok, 5)), page = (v) => v.e.children['.page'];
/** Stripe's frame has its place, and then the form is in it. */
const stands = (v) => ((v.e.children['.form'].offsetHeight = 500), tall()), loads = (v, src = 'https://js.stripe.com/x') => v.e.children['.form'].load({ target: { src } });

test('where Stripe is neither let through nor refused, they go to its page after a while', async (t) => {
  const was = head;
  head = () => {};
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const v = visit();
  t.mock.timers.tick(8000);
  t.mock.timers.reset();
  await soon();
  head = was;
  assert.deepEqual([gone, v.notes, v.e], [['https://stripe.example/'], ['blocked'], undefined]);
});
test('whoever pays gets the pass on the same page, and the button leads back', async () => {
  const v = visit({ back: 'ok' });
  await soon();
  assert.deepEqual([v.up, v.key, v.asked[0][1]], [true, 'pk_test_x', { hours: 4, cents: 180, here: true }]);
  stands(v), loads(v);
  v.complete(), v.complete();
  await soon();
  assert.match(page(v).innerHTML, /AEHK-3479[^]*Πίσω στο ταξί/);
  page(v).children['.on'].onclick();
  assert.equal(await v.over, '');
  assert.deepEqual([v.got, v.then, v.late, v.dropped, v.notes], [1, 1, 0, 1, ['open', 'ready', 'paid', 'pass']]);
});
test('however they close the page once they have the pass, what comes next is the same', async () => {
  const v = visit({ back: 'ok' });
  await soon();
  v.complete();
  await soon();
  v.sheets.left();
  assert.deepEqual([await v.over, v.then, v.late], ['', 1, 0]);
});
test('whoever thinks better of it is back where they were, and what they paid for in the last moment is not lost', async () => {
  for (const [is, got] of [['wait', 0], ['ok', 1]]) {
    const v = visit({ back: is });
    await soon();
    stands(v), loads(v);
    v.sheets.left();
    assert.equal(await v.over, '');
    await soon();
    assert.deepEqual([v.got, v.late, v.dropped, v.notes.at(-1), gone], [got, got, 1, 'closed', []]);
  }
});
test('an empty frame is not a form', async () => {
  const v = visit({ back: 'unknown' });
  await soon();
  const says = Object.assign(v.e.children['[role=status]'], { textContent: 'Ανοίγει…' });
  stands(v), loads(v, 'about:blank');
  assert.deepEqual([v.notes, says.textContent], [['open'], 'Ανοίγει…']);
  loads(v), loads(v), tall();
  assert.deepEqual([v.notes, says.textContent], [['open', 'ready'], '']);
  v.sheets.left();
  await soon();
  const early = visit({ back: 'unknown' });
  await soon();
  stands(early), tall();
  assert.deepEqual(early.notes, ['open']);
  early.e.children['.form'].offsetHeight = 760, tall();
  assert.deepEqual(early.notes, ['open', 'ready'], 'what is in it has made it higher, and the rest of it is still loading');
  early.sheets.left();
  await soon();
});
test('nobody is told that the pass is theirs before the game knows of it', async () => {
  const v = visit({ back: 'ok', deaf: 1 });
  await soon();
  v.complete();
  await soon();
  assert.match(page(v).innerHTML, /Μια στιγμή/);
  await new Promise((ok) => setTimeout(ok, 1600));
  assert.match(page(v).innerHTML, /AEHK-3479/);
  assert.deepEqual([v.got, v.asked.length], [2, 2]);
});
test('whoever closes the page before the form is there stays where they are', async () => {
  for (const start of [undefined, { url: 'https://stripe.example/' }]) {
    const v = visit({ start });
    v.sheets.e = part();
    assert.deepEqual([await v.over, v.e, v.notes, gone], ['', undefined, [], []]);
  }
});
test('the menu can sell before the game is there', async () => {
  let hears;
  const hud = { heard: new Promise((ok) => (hears = ok)) }, v = visit({ back: 'ok' }), told = [], e = [];
  v.sheets.left();
  const sheets = { show: () => (e.push(part()), e[0]), left() {} };
  void buy(hud, { hours: 4, cents: 180 }, null, sheets);
  await soon(), await soon();
  v.complete();
  await soon();
  assert.match(e[0].children['.page'].innerHTML, /Μια στιγμή/);
  Object.assign(hud, { onTill: (is) => told.push(is), onPaid: async (renew) => (told.push(renew), { paid: { code: 'AEHK-3479' } }) }), hears();
  await soon();
  assert.match(e[0].children['.page'].innerHTML, /AEHK-3479/);
  assert.deepEqual(told, ['open', 'paid', undefined, 'pass']);
});
test('without a form there is still the page at Stripe', async () => {
  const url = visit({ start: { url: 'https://stripe.example/' } });
  await soon();
  assert.deepEqual([gone, url.e], [['https://stripe.example/'], undefined], 'the server has no key for it');
  const no = visit({ broken: true });
  await soon();
  assert.deepEqual([gone, no.notes], [['https://stripe.example/'], ['open', 'failed', 'away']]);
  const other = visit();
  form = () => assert.fail('not with this key');
  await soon();
  assert.deepEqual([gone, other.notes], [['https://stripe.example/'], ['open', 'failed', 'away']], 'it breaks at once');
  assert.equal(await visit({ start: { error: 'full' } }).over, 'Αυτή τη στιγμή δεν χωράει κανέναν άλλο η πόλη, ούτε όποιον πληρώνει. Δοκιμάστε σε λίγο.');
});
test('whoever pays for more answers reads how many there are now, and no code: they have that', async () => {
  const v = visit({ back: 'ok', what: { answers: 350, cents: 350 } });
  await soon();
  assert.deepEqual(v.asked[0][1], { answers: 350, cents: 350, here: true });
  v.complete();
  await soon();
  assert.match(page(v).innerHTML, /Έχετε 351 απαντήσεις\.[^]*Πίσω στο ταξί/);
  assert.doesNotMatch(page(v).innerHTML, /AEHK|πάσο/);
  v.sheets.left();
  assert.equal(await v.over, '');
});
test('answers that are paid for just after the pass has ended are there all the same', async () => {
  const v = visit({ back: 'ok', what: { answers: 350, cents: 350 }, has: null });
  await soon();
  v.complete();
  await soon();
  assert.match(page(v).innerHTML, /δικές σας και σας περιμένουν στο επόμενο πάσο/);
  assert.doesNotMatch(page(v).innerHTML, /undefined|κόπηκε/);
  v.sheets.left();
  assert.deepEqual([await v.over, v.got], ['', 1]);
});
