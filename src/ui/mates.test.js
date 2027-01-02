// The page «Φίλοι»: what stands there of whom, and that it does not give away what the other one has not said.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('https://www.tarifas.cab/');
const { SAYS, ago, asks, blocked, friends } = await import('./mates.js');
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const MIN = 60e3, HOUR = 60 * MIN;

test('how long ago', () => assert.deepEqual([0, 5 * MIN, 61 * MIN, 5 * HOUR, 26 * HOUR, 72 * HOUR].map(ago), ['μόλις τώρα', 'πριν 5 λεπτά', 'πριν μία ώρα', 'πριν 5 ώρες', 'χθες', 'πριν 3 μέρες']));
test('a request says by which number they know them, and has its three answers', () => {
  const at = Date.now();
  assert.equal(text(asks({ asks: [{ id: 'q', was: 31, met: 'athens', at: at - 5 * MIN }] }, { now: at })), 'Θέλουν να γίνετε φίλοι Ταξί 31 Σας το ζήτησε πριν 5 λεπτά Ναι Όχι Αποκλεισμός');
  assert.equal(asks({ asks: [] }), '');
});
test('a friend: where they drive, or since when it has been', () => {
  const f = { id: 'f', was: 27, met: 'athens', since: Date.UTC(2026, 11, 28, 20) };
  assert.equal(text(friends({ friends: [{ ...f, now: { city: 'thessaloniki', licence: 4 } }] })), 'Οδηγούν τώρα Ταξί 4 Στη Θεσσαλονίκη, το 27 που γνωρίσατε Δώστε όνομα');
  assert.equal(text(friends({ friends: [f] })), 'Δεν οδηγούν τώρα Ταξί 27 Φίλοι από 28 Δεκεμβρίου, στην Αθήνα Δώστε όνομα');
  assert.match(text(friends({ friends: [f] }, { open: 'f' })), /Το όνομα που του δίνετε. Το βλέπετε μόνο εσείς. Αποθήκευση Γνωριστήκατε στην Αθήνα, ως ταξί 27. Αφαίρεση Αποκλεισμός$/);
});
test('nobody is let go of or blocked with one press', () => {
  const f = { id: 'f', was: 27, met: 'athens', since: 0 }, a = { id: 'q', was: 31, met: 'athens', at: 0 };
  for (const html of [friends({ friends: [f] }, { open: 'f' }), asks({ asks: [a] })]) assert.ok(!/data-does="(drop|block)"/.test(html) && html.includes('data-what="block"'));
  const drop = friends({ friends: [f] }, { open: 'f', sure: { id: 'f', what: 'drop' } });
  assert.match(drop, /data-does="drop"/), assert.match(text(drop), /Δεν θα το μάθει από εμάς. Ναι, αφαίρεση Άκυρο$/);
  assert.match(asks({ asks: [a] }, { sure: { id: 'q', what: 'block' } }), /data-does="block"/);
  assert.ok(!asks({ asks: [a] }, { sure: { id: 'other', what: 'block' } }).includes('data-does="block"'));
});
test('of whom they have blocked not whether they drive, and only behind a line of their own', () => {
  const is = { blocked: [{ id: 'b', was: 3, met: 'athens' }] };
  assert.equal(text(blocked(is)), 'Αποκλεισμένοι 1');
  assert.match(text(blocked(is, { shown: true })), /Ταξί 3 Το γνωρίσατε στην Αθήνα Άρση$/);
});
test('what is said after asking is true whatever the other one does', () => assert.equal(SAYS.sent(45), 'Αν το ταξί 45 δεχτεί, θα το δείτε εδώ.'));
test('what they call a friend stands first, as they wrote it and never as part of the page', () => {
  const f = { id: 'f', says: '<b>"Νίκος"</b>', was: 27, met: 'athens', since: 0, now: { city: 'athens', licence: 4 } }, html = friends({ friends: [f] }, { open: 'f' });
  assert.ok(html.includes('<b>&lt;b&gt;"Νίκος"&lt;/b&gt;</b><span>Ταξί 4, στην Αθήνα</span>') && html.includes('value="&lt;b&gt;&quot;Νίκος&quot;&lt;/b&gt;"'), html);
});
