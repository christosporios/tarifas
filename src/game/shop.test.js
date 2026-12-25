// The page about the pass, opened by somebody who has just been driving.
import assert from 'node:assert/strict';
import { test } from 'node:test';

Object.assign(globalThis, { addEventListener() {}, matchMedia: () => ({ matches: false }), document: { createElement: () => ({}), activeElement: null } });
const { Shop } = await import('./shop.js');

/** It is open, as after a press on the button in the cab. */
function open({ touch = false, kind = 'talk' } = {}) {
  const notes = [], g = { touch, hud: {}, fares: { ride: {}, talk: { wants: 'talk' } }, record: { note: (...n) => notes.push(n) } }, shop = new Shop(g, { children: [] });
  void shop.open([{}, 'cab']);
  Object.assign(shop.sheets, { e: {}, kind, back: () => ((shop.sheets.e = null), shop.shut()) });
  return { notes, g, drive: (is) => g.hud.card?.free(is) };
}
test('a tap on a key to drive does not close it, staying on the gas does', (t) => {
  let now = 1000;
  t.mock.method(performance, 'now', () => now);
  const pass = (v, is, ms) => { for (const end = now + ms; now < end; now += 20) v.drive(is); return !!v.g.hud.card; }, v = open();
  assert.equal(pass(v, true, 3000), true, 'held down since before it opened');
  for (let n = 0; n < 5; n++) pass(v, false, 100), assert.equal(pass(v, true, 400), true);
  pass(v, false, 100);
  assert.equal(pass(v, true, 1200), false);
  assert.deepEqual(v.notes, [['shop', { at: 'cab', ride: true }], ['shop', { shut: 'gas', secs: 6.6 }]]);
  for (const what of [{ touch: true }, { kind: 'till' }]) {
    const v = open(what);
    pass(v, false, 100);
    assert.equal(pass(v, true, 5000), true, 'a thumb that is still on the wheel, or somebody who pays');
    v.g.hud.card.close();
    assert.deepEqual([v.g.hud.card, v.notes.at(-1)[1].shut], [null, 'back']);
  }
});
test('a code from a friend can be typed in there, and with a good one the page is gone and the passenger hears them', async () => {
  const done = [], field = { value: 'ABCD-EFGH', select() {} }, form = { addEventListener() {}, querySelector: (s) => (s === 'input' ? field : {}) }, page = { append() {}, focus() {} };
  globalThis.document.createElement = () => ({ querySelector: () => form });
  const hud = { onCode: async (text, renew) => (done.push([text, renew]), text === 'ABCD-EFGH' ? 'Δεν βρέθηκε' : undefined) }, shop = new Shop({ hud, record: { use: (what) => done.push(what) } }, { children: [] });
  Object.assign(shop, { hears: () => done.push('hears') }), Object.assign(shop.sheets, { show: (kind) => (done.push(kind), { querySelector: () => page }), back: () => done.push('back') });
  shop.code({});
  const send = async (text) => ((field.value = text), await form.onsubmit({ preventDefault() {} }));
  await send('ABCD-EFGH');
  assert.deepEqual(done, ['sale code', 'code', ['ABCD-EFGH', true]], 'a wrong one');
  await send('JKLM-NPQR');
  assert.deepEqual([done.slice(3), shop.by], [[['JKLM-NPQR', true], 'hears', 'back'], 'code']);
});
test('whoever has paid hears the street again, and that the passenger hears them', async () => {
  const done = [], shop = new Shop({ sound: { start: () => done.push('sound') }, fares: { ride: {}, talk: { asks: async (what) => void done.push(what) } } }, { children: [] });
  await shop.hears();
  assert.deepEqual(done, ['sound', 'Ο πελάτης σάς ακούει. Πείτε του κάτι.']);
});
test('with a pass it opens for more answers, and while there are plenty not at all', () => {
  const notes = [], g = (wants) => ({ hud: {}, fares: { ride: {}, talk: { wants, left: 12 } }, record: { note: (...n) => notes.push(n) } }), [none, pack] = [g(null), g('pack')];
  void new Shop(none, { children: [] }).open([{}, 'receipt']);
  assert.deepEqual([none.hud.card, notes], [undefined, []]);
  void new Shop(pack, { children: [] }).open([{}, 'receipt']);
  assert.ok(pack.hud.card);
  pack.hud.card.close(); // before the page is there
  assert.deepEqual([notes[0], notes.length, pack.hud.card], [['shop', { at: 'receipt', ride: true, left: 12 }], 2, null]);
});
