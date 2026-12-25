import assert from 'node:assert/strict';
import { test } from 'node:test';

/** As much of a page as the black screen needs. */
const part = () => ({ dataset: {}, style: { setProperty() {}, removeProperty() {} }, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, append() {}, before() {}, focus() {}, addEventListener() {}, appendChild: (e) => e, querySelector: () => part(), querySelectorAll: () => [] });
globalThis.document = { title: 'Ταρίφας', body: part(), createElement: part };
const { Door } = await import('./door.js');

test('the tab calls whoever looks at something else, for as long as it is their turn', (t) => {
  t.mock.timers.enable({ apis: ['setInterval', 'setTimeout'] });
  const door = new Door(part()), wait = { place: 2, of: 5 }, titles = () => new Set(Array.from({ length: 4 }, () => (t.mock.timers.tick(900), document.title)));
  door.waiting(wait, 20);
  assert.deepEqual([...titles()], ['Ταρίφας']);
  door.offer(7, 20, true), door.call(true);
  assert.deepEqual([...titles()].sort(), ['Η σειρά σας!', 'Ταρίφας']);
  door.choice({ head: 'Θέλετε ασύρματο;' }); // the second page of the same offer
  assert.equal(titles().size, 2);
  door.out('late'); // it has passed
  assert.deepEqual([...titles()], ['Ταρίφας']);
  door.calling(), door.waiting(wait, 20); // and they stand in line again
  assert.deepEqual([...titles()], ['Ταρίφας']);
  door.offer(7, 20, true), door.call(true), t.mock.timers.tick(900);
  door.close();
  assert.deepEqual([...titles()], ['Ταρίφας']);
});
test('whoever presses a price asks for just that, also if it has changed by then', () => {
  const door = new Door(part()), asked = [], b = [4, 48].map((hours) => ({ dataset: { hours } })), passes = [{ hours: 4, cents: 180 }, { hours: 48, cents: 350 }];
  Object.assign(door, { onBuy: (what) => asked.push(what), now: { querySelectorAll: () => b } });
  door.buy({ passes });
  assert.match(door.now.innerHTML, /4 ώρες.*1,80\u00a0€.*48 ώρες.*3,50\u00a0€/);
  for (const e of b) e.onclick();
  assert.deepEqual(asked, passes);
  door.buy({ passes, busy: { hours: 48, cents: 270 } });
  assert.match(door.now.innerHTML, /1,80\u00a0€.*Ανοίγει…/);
});
test('the finer one is asked for as the page shows it, and says so while it opens', () => {
  const door = new Door(part()), asked = [], fine = { cents: 550, hours: 720, answers: 300, name: 'Excellence', more: '', brief: '' }, passes = [{ hours: 168, cents: 220, answers: 100 }, { hours: 720, cents: 430, answers: 300 }];
  const b = { ...part(), querySelector: part }, now = { querySelectorAll: () => [] };
  Object.assign(door, { onBuy: (what) => asked.push(what), now, e: { ...door.e, querySelector: (s) => (s === '.fine' ? b : part()) } });
  door.buy({ passes, fine });
  assert.match(now.innerHTML, /7 μέρες.*2,20\u00a0€.*100 απαντήσεις.*30 μέρες.*4,30\u00a0€.*300 απαντήσεις/);
  door.buy({ passes, fine, busy: { ...fine, fine: true } });
  assert.doesNotMatch(now.innerHTML, /Ανοίγει/, 'the plain one lasts as long, and is not the one that opens');
});
test('what is on the wireless stands in its button, and nothing else on the page is touched when it changes', () => {
  const door = new Door(part()), on = [], look = () => [door.also.hidden, door.other.textContent, door.live.textContent, on.at(-1)], extra = { button: 'Κλείστε', live: 'Δεν μιλάει κανείς', on: false };
  door.also.classList.toggle = (_, yes) => on.push(yes);
  door.waiting({ place: 2, of: 5 }, 20, extra);
  assert.deepEqual(look(), [false, 'Κλείστε', 'Δεν μιλάει κανείς', false]);
  assert.doesNotMatch(door.text.innerHTML, /μιλάει/);
  door.text = door.now = null; // whoever is about to press a price does not find another button there
  door.air({ ...extra, live: 'Μιλάει το ταξί 5', on: true });
  assert.deepEqual(look(), [false, 'Κλείστε', 'Μιλάει το ταξί 5', true]);
  door.air(undefined); // an admin has switched it off
  assert.deepEqual(look(), [true, '', '', false]);
  door.e.dataset.look = 'choice', door.also.hidden = false, door.air(extra);
  assert.deepEqual(look(), [false, '', '', false]);
});
test('whom an admin keeps out reads until when and where to write, and finds no button that leads nowhere', () => {
  const door = new Door(part()), at = Date.now() + 3 * 86400e3;
  door.out('admin');
  assert.deepEqual([door.head.textContent, door.go.hidden], ['Σας πήραν την άδεια.', false]);
  door.out('admin', at);
  assert.match(door.head.textContent, /αποκλείσει/), assert.match(door.text.innerHTML, /ξαναμπείτε τις .* στ(η|ις) \d+:\d\d\..*hello@/), assert.deepEqual([door.go.hidden, door.back.hidden], [true, false]);
  door.out('admin', Date.UTC(2100, 0));
  assert.doesNotMatch(door.text.innerHTML, /ξαναμπείτε/), assert.match(door.text.innerHTML, /hello@/);
});
