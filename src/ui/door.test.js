import assert from 'node:assert/strict';
import { test } from 'node:test';

/** As much of a page as the black screen needs. */
const part = () => ({ dataset: {}, children: [], firstChild: {}, lastChild: {}, style: { setProperty() {}, removeProperty() {} }, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, append() {}, before() {}, focus() {}, addEventListener() {}, appendChild: (e) => e, querySelector: () => part(), querySelectorAll: () => [] });
globalThis.document = { title: 'Ταρίφας', body: part(), createElement: part };
const { Door } = await import('./door.js');

test('the tab calls whoever looks at something else, for as long as it is their turn', (t) => {
  t.mock.timers.enable({ apis: ['setInterval', 'setTimeout'] });
  const door = new Door(part()), wait = { place: 2, of: 5 }, titles = () => new Set(Array.from({ length: 4 }, () => (t.mock.timers.tick(900), document.title)));
  door.waiting(wait);
  assert.deepEqual([...titles()], ['#2 · Ταρίφας']);
  door.waiting({ ...wait, place: 1 });
  assert.equal(document.title, '#1 · Ταρίφας');
  door.offer(7, 20, true), door.call(true);
  assert.deepEqual([...titles()].sort(), ['Η σειρά σας!', 'Ταρίφας']);
  door.choice({ head: 'Θέλετε ασύρματο;' }, () => {}); // the second page of the same offer
  assert.equal(titles().size, 2);
  door.out('late'); // it has passed
  assert.deepEqual([...titles()], ['Ταρίφας']);
  door.calling(), door.waiting(wait); // and they stand in line again
  assert.deepEqual([...titles()], ['#2 · Ταρίφας']);
  door.close();
  assert.equal(document.title, 'Ταρίφας');
  door.waiting(wait);
  door.offer(7, 20, true), door.call(true), t.mock.timers.tick(900);
  door.close();
  assert.deepEqual([...titles()], ['Ταρίφας']);
});
test('whoever has missed their turn reads that their place is kept, if it is', () => {
  const door = new Door(part());
  door.out('late', undefined, 1800);
  assert.match(door.text.innerHTML, /Σας κρατάμε τη θέση στην ουρά ως .*\d:\d\d/), assert.equal(door.go.textContent, 'Γύρισα');
  door.out('late'); // a city from before
  assert.doesNotMatch(door.text.innerHTML, /κρατάμε/), assert.equal(door.go.textContent, 'Ξανά στην πόλη');
});
test('a page with a choice is answered on its own, needs its mark for a yes, and what comes after it does not hear of it', () => {
  const door = new Door(part()), got = [], marks = [];
  door.onGo = (also) => got.push(['go', also]);
  door.text.appendChild = (e) => (e.setAttribute = (name, v) => name === 'aria-checked' && marks.push(v), (door.mark = e));
  door.choice({ head: 'Θέλετε ασύρματο;', says: ['Κανόνες', ['ένας', 'δύο']], tick: 'Δέχομαι', go: 'Ναι', also: 'Όχι' }, (also) => got.push(['page', also]));
  assert.equal(door.text.innerHTML, '<p>Κανόνες</p><ol><li>ένας</li><li>δύο</li></ol>');
  assert.deepEqual([door.mark.textContent, door.go.disabled, door.also.disabled], ['Δέχομαι', true, false]);
  door.mark.onclick(), assert.equal(door.go.disabled, false);
  door.mark.onclick(), assert.deepEqual([door.go.disabled, marks], [true, [false, true, false]]);
  door.go.onclick(), door.also.onclick();
  door.offer(7, null), assert.equal(door.go.disabled, false);
  door.go.onclick();
  assert.deepEqual(got, [['page', false], ['page', true], ['go', false]]);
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
test('in the queue the passes are a choice with one button, and the friends stand with it', () => {
  const door = new Door(part()), wait = { place: 3, of: 7 }, sale = { passes: [{ hours: 168, cents: 390 }, { hours: 720, cents: 690 }], plain: true }, look = () => [door.pick.e.hidden, door.now.hidden, /φίλους/.test(door.text.innerHTML), /φίλους/.test(door.pick.friends.innerHTML)];
  door.waiting(wait, undefined, sale, false, null, null, true), assert.deepEqual(look(), [false, true, false, true]);
  assert.equal(door.till({ hours: 720 }), door.pick.pay);
  door.waiting(wait, undefined, null, false, null, null, true), assert.deepEqual(look().slice(0, 3), [true, true, true], 'nothing is for sale');
  door.waiting({ ...wait, pass: true }, undefined, sale), assert.deepEqual(look().slice(0, 2), [true, false], 'nobody stands in a queue there');
});
test('where only those with a pass drive for now, the page says so and not a place in a queue that does not move', () => {
  const door = new Door(part()), sale = { passes: [{ hours: 168, cents: 290 }], plain: true }, led = [];
  door.onBack = (to) => led.push(to);
  door.waiting({ place: 3, of: 7, pass: true }, undefined, sale, false);
  assert.deepEqual([door.sign.textContent, door.head.textContent, door.back.textContent], ['', 'Εδώ οδηγούν προς το παρόν μόνο όσοι έχουν πάσο.', 'Οδηγήστε στην Αθήνα']);
  assert.match(door.text.innerHTML, /Σύντομα ανοίγει για όλους.*Με πάσο μπαίνετε τώρα<\/b> και μιλάτε με τους πελάτες/);
  assert.match(door.now.innerHTML, /2,90\u00a0€/); // and the way to one
  door.back.onclick();
  door.waiting({ place: 3, of: 7 }, undefined, sale, false); // open for everybody
  assert.deepEqual([door.sign.textContent, door.head.textContent], [3, 'Είστε στη θέση 3 της ουράς στην Αθήνα.']);
  door.back.onclick();
  assert.deepEqual(led, ['athens', '']); // where they can drive now, and from a queue only back to the menu
});
test('in the queue one can change the city, whether there is room in the other one or not', () => {
  const door = new Door(part()), says = (to) => (door.waiting({ place: 3 }, undefined, undefined, false, undefined, to), [door.towns.hidden, door.towns.textContent]);
  assert.deepEqual(says({ id: 'thessaloniki', free: 9 }), [false, 'Θεσσαλονίκη: οδηγείτε τώρα, χωρίς ουρά']);
  assert.deepEqual(says({ id: 'thessaloniki', queue: 79 }), [false, 'Αλλαγή σε Θεσσαλονίκη: 79 στην ουρά']);
  assert.deepEqual(says({ id: 'athens', kept: true }), [false, 'Αθήνα: κρατάμε τη θέση σας']);
  assert.deepEqual(says(null), [true, '']);
});
test('what is new in the game stands first in the queue, and nothing in it is HTML', () => {
  const door = new Door(part()), news = { id: 'a', title: 'Σε 5 λεπτά <κλείνουμε>' };
  for (const [m, held] of [[{ place: 2, of: 5 }, false], [{ place: 2, of: 5 }, true], [{ place: 2, of: 5, pass: true }, false]]) {
    door.waiting(m, undefined, undefined, held, news), assert.match(door.text.innerHTML, /^<p><b>Νέο:<\/b> <a href="\/nea#a" target="_blank">Σε 5 λεπτά &lt;κλείνουμε&gt;<\/a><\/p>/);
    door.waiting(m, undefined, undefined, held), assert.doesNotMatch(door.text.innerHTML, /Νέο/);
  }
});
test('what is on the wireless stands in its button, and nothing else on the page is touched when it changes', () => {
  const door = new Door(part()), on = [], look = () => [door.also.hidden, door.other.textContent, door.live.textContent, on.at(-1)], extra = { button: 'Κλείστε', live: 'Δεν μιλάει κανείς', on: false };
  door.also.classList.toggle = (_, yes) => on.push(yes);
  door.waiting({ place: 2, of: 5 }, extra);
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
test('whoever has no cab because they drove into others reads for how long and what comes next, and the button is there when it is over', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'], now: Date.UTC(2026, 11, 30, 10) });
  const door = new Door(part());
  door.out('rammed', Date.now() + 600e3, undefined, 3600);
  assert.match(door.head.textContent, /πινακίδες/), assert.match(door.text.innerHTML, /Τις παίρνετε πίσω .*\d:\d\d\..* για 1 ώρα\..*hello@/), assert.deepEqual([door.go.hidden, door.back.hidden], [true, false]);
  t.mock.timers.tick(599e3);
  assert.equal(door.go.hidden, true);
  t.mock.timers.tick(3e3);
  assert.deepEqual([door.go.hidden, door.go.textContent], [false, 'Ξανά στην πόλη']);
  door.out('rammed', Date.now() + 600e3, undefined, 3600), door.close(), t.mock.timers.tick(700e3);
  assert.equal(door.open, false, 'nothing opens by itself over something else');
});
test('whom an admin keeps out reads until when and where to write, and finds no button that leads nowhere', () => {
  const door = new Door(part()), at = Date.now() + 3 * 86400e3;
  door.out('admin');
  assert.deepEqual([door.head.textContent, door.go.hidden], ['Σας πήραν την άδεια.', false]);
  door.out('admin', at);
  assert.match(door.head.textContent, /αποκλείσει/), assert.match(door.text.innerHTML, /ξαναμπείτε τις .* στ(η|ις) \d+:\d\d\..*hello@/), assert.deepEqual([door.go.hidden, door.back.hidden], [true, false]);
  door.out('near', at); // it is not them, and nobody hears of whom it is about, or is promised an exception
  assert.match(door.head.textContent, /δίκτυό/), assert.doesNotMatch(door.text.innerHTML, /ξαναμπείτε|hello@|αποκλείσ/), assert.equal(door.go.hidden, true);
  door.out('extreme', Date.UTC(2100, 0) + 2000, undefined, undefined, '1a2b3c4d');
  assert.match(door.head.textContent, /εξτρεμισμό/), assert.match(door.text.innerHTML, /hello@.*1a2b3c4d/), assert.doesNotMatch(door.text.innerHTML, /Κασιδ|ξαναμπείτε τις/), assert.equal(door.go.hidden, true);
  door.out('admin', Date.UTC(2100, 0));
  assert.doesNotMatch(door.text.innerHTML, /ξαναμπείτε/), assert.match(door.text.innerHTML, /hello@/);
});
test('a long wait is told in hours', () => {
  const door = new Door(part()), says = (...eta) => (door.waiting({ place: 9, of: 9, eta }), door.text.innerHTML.match(/<b>Μάλλον (.*?)\.<\/b>/)[1]);
  assert.equal(says(75, 185), 'σε 1 ώρα και 15 λεπτά με 3 ώρες');
  assert.equal(says(45, 70), 'σε 45 λεπτά με 1 ώρα και 15 λεπτά');
  assert.equal(says(120, 125), 'σε περίπου 2 ώρες');
  assert.equal(says(0, 90), 'σε λιγότερο από 1 ώρα και 30 λεπτά');
  assert.equal(says(5, 10), 'σε 5 με 10 λεπτά');
  assert.equal(says(0, 5), 'σε λιγότερο από 5 λεπτά');
});
