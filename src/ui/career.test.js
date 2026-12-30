// «Η καριέρα σας»: what stands there for somebody new, for an old hand and when nobody answers, and that nothing is given away.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

globalThis.location = new URL('https://www.tarifas.cab/');
const { best, cab, clock, did, figures, first, guests, rank, sums, visits } = await import('./career.js'), { GUESTS, NAMES } = await import('../game/guests.js');
const text = (html) => html.replace(/<br>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), names = (id) => GUESTS[id].person.name;

test('the clock shows what a clock would: a tenth only once it is full, and it begins again', () => {
  assert.deepEqual([figures(0), figures(847.39), figures(0.3), figures(12345.6), figures(100000.2)], [[0, 0, 0, 0, 0, 0], [0, 0, 8, 4, 7, 3], [0, 0, 0, 0, 0, 3], [1, 2, 3, 4, 5, 6], [0, 0, 0, 0, 0, 2]]);
  assert.equal(clock().match(/<i>/g).length, 6);
});
test('the figures and the rank', () => {
  const is = { secs: 41_000, rides: 74, rating: 4.314 };
  assert.equal(text(sums(is, { earned: 1284.2 })), '11:23 ώρες στο τιμόνι 74 κούρσες 1.284 € εισπράξεις ★ 4,31 αστέρια');
  assert.match(text(sums({ secs: 59, rides: 1, rating: 0 }, null)), /^0:00 .* 1 κούρσα … εισπράξεις – αστέρια$/);
  assert.match(text(sums(is, false)), /– εισπράξεις/);
  assert.equal(text(rank({ rank: { el: 'Παλιός', next: { el: 'Ταρίφας', fares: 1 }, share: '0.833' } })), 'Παλιός Μία καλή κούρσα ακόμη για «Ταρίφας».');
  assert.equal(text(rank({ rank: { el: 'Ταρίφας' } })), 'Ταρίφας Πιο πάνω δεν έχει.');
});
test('only the few who drive the most are asked to write, and nothing is promised for it', () => {
  assert.deepEqual([first(null), first(false), first({ top: false })], ['', '', '']);
  assert.equal(text(first({ top: true })), 'Είστε στο 5% με τις περισσότερες ώρες στο τιμόνι. Τι θα αλλάζατε στο παιχνίδι; Γράψτε μας στο hello@tarifas.cab .');
});
test('who has not been met is a shadow without a name, and each has a picture', () => {
  const met = ['airbnb', 'frapes'], left = NAMES.filter((id) => !met.includes(id)).map((id) => ({ id, at: id === 'pateras' ? 'Στην Αθήνα' : '' })), html = guests({ guests: { met, left } }, names), shown = text(html);
  assert.equal(shown, `«Ιδιαίτεροι» επιβάτες 2 από ${NAMES.length} Κύριος Μάκης Φραπές Στην Αθήνα Μένουν ${left.length}.`);
  assert.equal(html.match(/class="dark"/g).length, left.length);
  assert.match(text(guests({ guests: { met: NAMES, left: [] } }, names)), /Τους γνωρίσατε όλους\.$/);
  assert.match(text(guests({ guests: { met: NAMES.slice(1), left: [{ id: NAMES[0] }] } }, names)), /Μένει ένας\.$/);
  for (const id of NAMES) assert.ok(fs.existsSync(`public/photo/guests/${id}.webp`), `${id} has no picture: node tools/portraits.mjs ${id}`);
});
test('the places of the city: a clue behind each that has not been found, and its name only after that', () => {
  const list = [{ id: 'a', name: 'Καμάρα', says: 'Όρθια.' }, { id: 'b', says: 'Ένα <b> αίνιγμα' }], html = visits({ visits: list });
  assert.equal(text(html.replace(/<em.*?<\/em>/g, '')), 'Τα μέρη της πόλης 1 από 2 Καμάρα Γρίφος Διαβάστε έναν γρίφο, βρείτε το μέρος και κοιτάξτε το. Όποιος τα βρει όλα παίρνει κάτι για το ταξί.');
  assert.deepEqual([...html.matchAll(/<em hidden>(.*?)<\/em>/g)].map((m) => m[1]), ['Όρθια.', 'Ένα &lt;b&gt; αίνιγμα'], 'only a tap shows it');
  assert.deepEqual([...html.matchAll(/visits\/([\w-]+)\.webp/g)].map((m) => m[1]), ['a', 'b-shadow'], 'and only its shadow is there before that');
  assert.match(text(visits({ visits: list.slice(0, 1) })), /1 από 1 .*Τα βρήκατε όλα\.$/);
  assert.equal(visits({ visits: [] }), '', 'a city without any');
});
test('what they have done, and how much there is besides, without a word about what', () => {
  assert.equal(text(did({ did: { done: [['Κάστανα', 1], ['Μούντζα', 1330]], left: 9 }, odd: [4, 12] })), 'Στον δρόμο Κάστανα Μούντζα ×1.330 Παράξενα που είδατε 4 από 12 Μένουν άλλα 9 που δεν έχετε κάνει.');
  assert.equal(text(did({ did: { done: [], left: 15 }, odd: [0, 12] })), 'Στον δρόμο Έχει 15 πράγματα να κάνετε. Τα βρίσκετε οδηγώντας.');
  assert.equal(text(did({ did: { done: [['Κάστανα', 2]], left: 0 }, odd: [0, 12] })), 'Στον δρόμο Κάστανα ×2');
  assert.deepEqual([cab({ cab: { has: [], left: 11 } }), text(cab({ cab: { has: ['GPS'], left: 1 } }))], ['', 'Στο ταξί GPS Μένει ένα που δεν έχετε.']);
});
test('the rides one remembers; what a passenger or a player has written is only text', () => {
  const more = { best: { euros: 24.6, to: 'στο Έδεμ' }, far: { km: 14.23, to: '' }, often: { to: 'στη Βουλή', n: 5 }, tips: 0, stories: 3, tale: '<img src=x>' }, html = best({ streets: { n: 412, of: 1874, city: 'Αθήνα' } }, more);
  assert.equal(text(html), 'Οι κούρσες σας Ακριβότερη κούρσα Στο Έδεμ 24,60 € Μακρύτερη κούρσα 14,2 χλμ. Πάτε πιο συχνά Στη Βουλή 5 φορές Από ιστορίες Η καλύτερη: «&lt;img src=x&gt;» 3,00 € Δρόμοι που ξέρετε Αθήνα 412 από 1.874');
  assert.deepEqual([best({ streets: false }, null), best({ streets: false }, false)], ['', '']);
});
