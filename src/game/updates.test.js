import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { BRIEF, SHOWN, Updates, brought, gifts, given, pageOf } from './updates.js';

const kept = new Map(), MINUTE = 60e3;
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) };
beforeEach(() => kept.clear());

/** A page that has been open for ten minutes, unless said otherwise, of somebody who has driven before. */
function set({ known = true, age = 10 * MINUTE } = {}) {
  const notes = [], shown = [], updates = new Updates({ note: (what, more) => notes.push([what, more]) }, (what) => shown.push(what && [what.id, what.late]), known, () => age);
  const game = { map: { open: false } };
  return { updates, notes, shown, game, drive: (secs) => { for (let t = 0; t < secs; t += 0.5) updates.update(0.5, game); } };
}
const u = (id, minutes, reload = false) => ({ id, title: id, reload, ago: minutes * MINUTE });

test('it is said at once, goes by itself, and not again after the page was loaded anew', () => {
  const s = set();
  s.drive(60), assert.deepEqual(s.shown, []);
  s.updates.hear([u('a', 0)]), s.drive(0.5), assert.deepEqual([s.shown, s.notes], [[['a', false]], [['update', { id: 'a' }]]]);
  s.drive(SHOWN - 1), assert.equal(s.shown.length, 1);
  s.drive(1), assert.deepEqual(s.shown, [['a', false], null]);
  s.updates.hear([u('a', 2)]), s.drive(60), assert.equal(s.shown.length, 2); // the city tells it again whenever the line was cut
  const next = set({ age: 0 });
  next.updates.hear([u('b', 1), u('a', 3)]), next.drive(60), assert.deepEqual(next.shown, [['b', false], null]);
});
test('only a page that was open before a change that needs it is asked to load again', () => {
  for (const [ago, reload, late] of [[9, true, true], [11, true, false], [9, false, false]]) {
    const s = set();
    s.updates.hear([u('a', ago, reload)]), s.drive(1), assert.deepEqual(s.shown, [['a', late]]), kept.clear();
  }
});
test('of several the last one is named, and one that needs the page anew is not lost behind it', () => {
  const s = set();
  s.updates.hear([u('b', 1), u('a', 5, true)]), s.drive(60);
  assert.deepEqual([s.shown, s.notes], [[['b', true], null], [['update', { id: 'b', late: true }]]]);
});
test('a newer one does not wait until the one before has gone, and has all of its time', () => {
  const s = set();
  s.updates.hear([u('a', 0)]), s.drive(SHOWN - 2);
  s.updates.hear([u('b', 0), u('a', 1)]), s.drive(SHOWN - 1), assert.deepEqual(s.shown, [['a', false], ['b', false]]);
  s.drive(2), assert.deepEqual(s.shown.at(-1), null);
});
test('what is for one city is said by itself, once the line is free, however many others came after it', () => {
  const s = set(), city = 'thessaloniki', list = [u('c', 1), u('b', 2, true), { ...u('s', 3), city }, { ...u('r', 4), city }, u('a', 5)];
  s.updates.hear(list), s.drive(SHOWN - 1), assert.deepEqual(s.shown, [['c', true]]);
  s.updates.hear(list), s.drive(3), assert.deepEqual(s.shown, [['c', true], null, ['s', false]]); // it needs no new page only because another does
  s.drive(60), assert.deepEqual([s.shown.slice(3), s.updates.next], [[null], undefined]);
  s.updates.hear([{ ...u('t', 0), city }, ...list]), s.drive(1), s.updates.hear([u('d', 0), { ...u('t', 0), city }, ...list]), s.drive(1);
  assert.deepEqual(s.shown.slice(4), [['t', false], ['d', true]]); // a newer one does not wait
  assert.deepEqual([pageOf(list[0]), pageOf(list[2])], ['/nea#c', '/nea?city=thessaloniki#s']);
});
test('what is taken back goes from the screen, and nobody hears of it later', () => {
  const s = set();
  s.updates.hear([u('b', 0), u('a', 60)]), s.drive(2), s.updates.hear([u('a', 60)]);
  assert.deepEqual(s.shown, [['b', false], null]);
  s.drive(60), assert.equal(s.shown.length, 2);
  s.updates.hear([u('c', 0)]), s.updates.hear([]), s.drive(60), assert.equal(s.shown.length, 2);
});
test('to somebody new only that is new which comes while they are there', () => {
  const s = set({ known: false });
  s.updates.hear([u('a', 60)]), s.drive(60), assert.deepEqual([s.shown, s.updates.next], [[], undefined]);
  s.updates.hear([u('b', 0), u('a', 61)]), s.drive(1), assert.deepEqual(s.shown, [['b', false]]);
});
test('it does not pass behind the map or the list of keys', () => {
  const s = set();
  s.updates.hear([u('a', 0)]);
  (s.game.map.open = true), s.drive(60), assert.deepEqual(s.shown, []), (s.game.map.open = false);
  s.drive(1), assert.deepEqual(s.shown, [['a', false]]);
  s.game.map.open = true, s.drive(60), assert.equal(s.shown.length, 1);
});
test('the queue reads it, and at the wheel it is said all the same: they may have been looking at another tab', () => {
  const s = set();
  s.updates.hear([u('a', 0)]), assert.equal(s.updates.next.id, 'a');
  s.drive(1), assert.deepEqual([s.shown, s.updates.next], [[['a', false]], undefined]);
});
test('whoever presses it is written down, and it goes', () => {
  const s = set();
  s.updates.open(), assert.deepEqual(s.notes, []);
  s.updates.hear([u('a', 1, true)]), s.drive(1), s.updates.open();
  assert.deepEqual([s.shown, s.notes.at(-1)], [[['a', true], null], ['update', { id: 'a', late: true, opened: true }]]);
});
test('what the browser has kept may be nonsense', () => {
  for (const v of ['null', '{', '{"a":1}', '7']) {
    kept.set('tarifas-updates', v);
    const s = set();
    s.updates.hear([u('a', 1)]), s.drive(1), assert.deepEqual(s.shown, [['a', false]], v);
  }
});
test('what is for this driver alone comes first, once, and nothing that the city says takes it away', () => {
  const s = set(), own = { id: 'friends', title: 'x', page: '/filoi' };
  s.updates.hear([u('a', 0)]), s.updates.tell(own), s.drive(0.5);
  assert.deepEqual([s.shown, pageOf(s.updates.on)], [[['friends', undefined]], '/filoi']);
  s.updates.hear([]), s.drive(SHOWN - 1), assert.equal(s.shown.length, 1);
  s.updates.hear([u('a', 1)]), s.drive(60), assert.deepEqual(s.shown.map((v) => v?.[0]), ['friends', undefined, 'a', undefined]);
});
test('whoever sends friends hears how many are missing, and of the pass', () => {
  const said = (v) => [brought(v).id, brought(v).title];
  assert.deepEqual(said({ counted: 1 }), ['friend', 'Ένας φίλος σας μετράει. Άλλοι δύο και παίρνετε πάσο.']);
  assert.deepEqual(said({ counted: 2 }), ['friend', 'Δύο φίλοι σας μετράνε. Άλλος ένας και παίρνετε πάσο.']);
  assert.deepEqual([said({ counted: 3 }), said({ counted: 5 })].map(([, t]) => t), Array(2).fill('Οδήγησαν και οι τρεις φίλοι σας. Το πάσο έρχεται τις επόμενες μέρες.'));
  assert.deepEqual(said({ counted: 3, pass: true, hours: 24 }), ['friends', 'Οδήγησαν και οι τρεις φίλοι σας. Έχετε πάσο για 24 ώρες.']);
  assert.equal(said({ counted: 3, pass: true, hours: 72 })[1], 'Οδήγησαν και οι τρεις φίλοι σας. Έχετε πάσο για 3 μέρες.'); // earned before 28 Dec 2026
});
test('the menu marks the last one for everybody until its page was open, and nothing that was there before somebody new', () => {
  const s = set(), city = 'thessaloniki', is = () => s.updates.unread;
  assert.equal(is(), false), s.updates.hear([{ ...u('s', 0), city }]), assert.equal(is(), false); // the page in the menu does not have those of one city
  s.updates.hear([u('b', 1), u('a', 5)]), s.drive(60), assert.equal(is(), true); // the line says only its title
  s.updates.read(['a']), assert.equal(is(), true), s.updates.read(['b', 'a']), assert.equal(is(), false);
  const next = set().updates;
  next.hear([u('b', 1), u('a', 5)]), assert.equal(next.unread, false), next.hear([u('c', 0), u('b', 1)]), assert.equal(next.unread, true);
  next.update(1, s.game), next.open(), assert.equal(next.unread, false); // they have gone to read it
  kept.clear();
  const fresh = set({ known: false, age: 2 * MINUTE }).updates;
  fresh.hear([u('a', 5)]), assert.equal(fresh.unread, false), fresh.hear([u('b', 0), u('a', 6)]), assert.equal(fresh.unread, true);
});

test('a pass from /admin is told of once, when nobody is talking, and our server hears that it was', async () => {
  const until = Date.now() + 7 * 86400e3, said = [];
  let talks = 2, can = null, read = 0;
  const hear = gifts({ ready: () => talks-- <= 0, look: async () => can, tell: (what) => said.push(what), read: () => read++, wait: async () => {} });
  await hear();
  assert.deepEqual([said.length, read, talks < 0], [0, 0, true], 'nobody answered: it comes again');
  can = { gift: true, paid: { until }, think: true };
  await Promise.all([hear(), hear()]), await hear();
  assert.deepEqual([said.length, read], [1, 2]);
  assert.match(said[0].title, /^Δώρο από τον Χρήστο: έχετε πάσο ως .+ στ.+\. Οι πελάτες σάς απαντούν\.$/);
  assert.deepEqual([given({ paid: { until } }), given({ gift: true }), given({ gift: true, paid: { until } }).title.includes('πελάτες')], [null, null, false]);
});
test('on a phone held sideways it goes sooner, unless there is something to do', () => {
  globalThis.matchMedia = () => ({ matches: true });
  try {
    const s = set();
    s.updates.hear([u('a', 0)]), s.drive(BRIEF - 1), assert.equal(s.shown.length, 1);
    s.drive(1.5), assert.deepEqual(s.shown, [['a', false], null]);
    s.updates.hear([u('b', 0, true)]), s.drive(SHOWN - 1), assert.deepEqual(s.shown.at(-1), ['b', true]);
  } finally {
    delete globalThis.matchMedia;
  }
});
