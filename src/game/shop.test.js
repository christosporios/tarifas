// The page about the pass, opened by somebody who has just been driving.
import assert from 'node:assert/strict';
import { test } from 'node:test';

Object.assign(globalThis, { addEventListener() {}, matchMedia: () => ({ matches: false }), document: { createElement: () => ({}), activeElement: null } });
const { Shop } = await import('./shop.js');

/** It is open, as after a press on the button in the cab. */
function open({ touch = false, kind = 'talk' } = {}) {
  const notes = [], g = { touch, hud: {}, fares: { ride: {}, talk: { price: '1,20 €' } }, record: { note: (...n) => notes.push(n) } }, shop = new Shop(g, { children: [] });
  const again = () => (void shop.open([{}, 'cab']), Object.assign(shop.sheets, { e: {}, kind, back: () => ((shop.sheets.e = null), shop.shut()) }));
  again();
  return { notes, g, again, drive: (is) => g.hud.card?.free(is) };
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
test('on a phone it is counted how often it was shut before anybody could read it: the button says the price first then (hud.js)', (t) => {
  let now = 1000;
  t.mock.method(performance, 'now', () => now);
  const after = (touch, ...looks) => {
    const v = open({ touch });
    looks.forEach((ms, n) => (n && v.again(), (now += ms), v.g.hud.card.close()));
    return v.g.hud.glances;
  };
  assert.equal(after(true, 1200, 9000, 900), 2);
  assert.equal(after(true, 9000), undefined, 'they have read it');
  assert.equal(after(false, 1200, 900), undefined, 'Enter is not pressed by mistake');
});
test('a code from a friend can be typed in there, and with a good one the page is gone and the passenger hears them', async () => {
  const done = [], field = { value: 'ABCD-EFGH', select() {} }, form = { addEventListener() {}, querySelector: (s) => (s === 'input' ? field : {}) }, page = { append() {}, focus() {} };
  globalThis.document.createElement = () => ({ querySelector: () => form });
  const hud = { onCode: async (text, renew) => (done.push([text, renew]), text === 'ABCD-EFGH' ? 'Δεν βρέθηκε' : undefined) }, shop = new Shop({ hud, record: { use: (what) => done.push(what) } }, { children: [] });
  Object.assign(shop, { hears: () => done.push('hears') }), Object.assign(shop.sheets, { show: (kind) => (done.push(kind), (shop.sheets.e = { querySelector: () => page })), back: () => done.push('back') });
  shop.code({});
  const send = async (text) => ((field.value = text), await form.onsubmit({ preventDefault() {} }));
  await send('ABCD-EFGH');
  assert.deepEqual(done, ['sale code', 'code', ['ABCD-EFGH', true]], 'a wrong one');
  await send('JKLM-NPQR');
  assert.deepEqual([done.slice(3), shop.by], [[['JKLM-NPQR', true], 'hears', 'back'], 'code']);
});
test('the menu holds the cab and is no look at the pass; the ticket in it is one', async () => {
  const notes = [], page = { style: {}, focus() {} }, seen = {}, hud = { options: { show: (sheets, from, street) => (Object.assign(seen, street), Object.assign(sheets, { e: page, kind: 'options' }), page) } };
  const read = [], updates = { unread: true, read: (ids) => read.push(...ids) }, top = { last: null }, shop = new Shop({ hud, updates, top, licence: { state: 'drive' }, mates: { asks: 2, here: new Map([['a', 7]]) }, fares: { talk: { price: '1,20 €' } }, record: { note: (...n) => notes.push(n) } }, { children: [] });
  shop.sheets.back = () => (Object.assign(shop.sheets, { e: null, kind: null }), shop.shut());
  const menu = () => (shop.menu({}, { can: {}, home() {} }), hud.card);
  assert.equal(menu().holds, true);
  hud.card.close();
  assert.deepEqual([hud.card, notes], [null, []]);
  assert.equal(seen.top, null, 'no leaderboard as long as the city has said nothing about it');
  assert.deepEqual([seen.mates.asks, seen.mates.here], [2, 1], 'and how many ask to be friends, and how many friends drive');
  top.last = {};
  const first = menu();
  assert.equal(typeof seen.top, 'function');
  seen.shop({});
  assert.notEqual(hud.card, first);
  hud.card.close();
  assert.deepEqual([hud.card, notes.map(([what, { at, shut }]) => [what, at || shut])], [null, [['shop', 'menu'], ['shop', 'back']]]);
  const third = menu(), box = { children: [], nextSibling: {}, querySelectorAll: () => [] }, back = { lastChild: {} };
  assert.equal(seen.unread, true);
  Object.assign(page, { isConnected: true, querySelector: (s) => (s === '.back' ? back : box) }), (shop.sheets.show = () => page), (globalThis.fetch = async () => ({ json: async () => [{ id: 'b', title: 'b', day: '', html: '' }] })), (box.children = [{ append() {} }]), (globalThis.document.createElement = () => ({ append() {}, setAttribute() {} }));
  seen.news({}), await new Promise(setImmediate);
  assert.deepEqual([hud.card, back.lastChild.textContent, read], [third, 'Πίσω στο ταξί', ['b']], 'the ride waits for the news too, and they are read');
  hud.card.close(), assert.equal(hud.card, null);
});
test('whoever has paid hears the street again, and that the passenger hears them', async () => {
  const done = [], shop = new Shop({ sound: { start: () => done.push('sound') }, fares: { ride: {}, talk: { asks: async (what) => void done.push(what) } } }, { children: [] });
  await shop.hears();
  assert.deepEqual(done, ['sound', 'Ο πελάτης σάς ακούει. Πείτε του κάτι.']);
});
test('from the garage one gets to the page about the pass, and the street rests only while the cab is on its stage', async () => {
  const notes = [], shop = new Shop({ hud: { card: {} }, fares: { talk: { price: '1,20 €' } }, record: { note: (...n) => notes.push(n) } }, { children: [] });
  assert.equal(shop.stage, null);
  shop.room = { stage: { on: false } }, assert.equal(shop.stage, null);
  shop.room.stage.on = true, assert.equal(shop.stage, shop.room.stage);
  shop.sheets.kind = 'garage', void shop.open([{}, 'garage'], 'fine');
  assert.deepEqual(notes, [['shop', { at: 'garage', ride: false }]]);
  shop.g.hud.card = {}; // they have closed it before the page has come
  shop.sheets.kind = 'news', void shop.open([{}, 'news']), assert.equal(notes.length, 1);
});
test('what a code brings is read first, and only one with which the passengers answer asks for the microphone', async () => {
  for (const [got, asks] of [[{ skip: true, hours: 4, until: Date.now() }, 0], [{ hours: 24, until: Date.now() }, 1]]) {
    let heard = 0;
    const field = { value: 'JKLM-NPQR', select() {} }, form = { addEventListener() {}, querySelector: (s) => (s === 'input' ? field : {}) }, on = { focus() {} }, page = { append() {}, focus() {}, querySelector: () => on };
    globalThis.document.createElement = () => ({ querySelector: () => form });
    const talk = { got }, hud = { card: {}, onCode: async () => undefined }, shop = new Shop({ hud, fares: { talk }, record: { use() {}, note() {} } }, { children: [] });
    Object.assign(shop, { hears: () => heard++, opened: null }), Object.assign(shop.sheets, { show: () => (shop.sheets.e = { querySelector: () => page }), back: () => ((shop.sheets.e = null), shop.shut()) });
    shop.code({});
    await form.onsubmit({ preventDefault() {} });
    assert.match(page.innerHTML, got.skip ? /Δεν έχει κουβέντα/ : /Μιλάτε στους πελάτες/);
    assert.deepEqual([heard, talk.got], [0, null]);
    on.onclick();
    assert.equal(heard, asks);
  }
});
