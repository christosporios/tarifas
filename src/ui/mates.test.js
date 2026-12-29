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
  assert.equal(text(asks({ asks: [{ id: 'q', was: 31, met: 'athens', at: at - 5 * MIN }] }, at)), 'Θέλουν να γίνετε φίλοι Ταξί 31 Σας το ζήτησε πριν 5 λεπτά Ναι Όχι Αποκλεισμός');
  assert.equal(asks({ asks: [] }), '');
});
test('a friend: where they drive, or since when it has been', () => {
  const f = { id: 'f', was: 27, met: 'athens', since: Date.UTC(2026, 11, 28, 20) };
  assert.equal(text(friends({ friends: [{ ...f, now: { city: 'thessaloniki', licence: 4 } }] })), 'Οι φίλοι σας Ταξί 4 Οδηγεί τώρα στη Θεσσαλονίκη, το 27 που γνωρίσατε Όνομα');
  assert.equal(text(friends({ friends: [f] })), 'Οι φίλοι σας Ταξί 27 Δεν οδηγεί τώρα. Φίλοι από 28 Δεκεμβρίου, στην Αθήνα Όνομα');
  assert.match(text(friends({ friends: [f] }, 'f')), /Αφαίρεση Αποκλεισμός Άκυρο Δικό σας όνομα. Το βλέπετε μόνο εσείς. Αποθήκευση$/, 'it takes a second press');
});
test('of whom they have blocked not whether they drive', () => assert.match(text(blocked({ blocked: [{ id: 'b', was: 3, met: 'athens' }] })), /Ταξί 3 Το γνωρίσατε στην Αθήνα Άρση$/));
test('what is said after asking is true whatever the other one does', () => assert.equal(SAYS.sent(45), 'Αν το ταξί 45 δεχτεί, θα το δείτε εδώ.'));
test('what they call a friend stands first, as they wrote it and never as part of the page', () => {
  const f = { id: 'f', says: '<b>"Νίκος"</b>', was: 27, met: 'athens', since: 0, now: { city: 'athens', licence: 4 } }, html = friends({ friends: [f] }, 'f');
  assert.ok(html.includes('<b>&lt;b&gt;"Νίκος"&lt;/b&gt;</b><span>Ταξί 4. Οδηγεί τώρα στην Αθήνα, το 27 που γνωρίσατε</span>') && html.includes('value="&lt;b&gt;&quot;Νίκος&quot;&lt;/b&gt;"'), html);
});
