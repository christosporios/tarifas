import test from 'node:test';
import assert from 'node:assert/strict';
import { Mates, T } from './mates.js';

/** An empty cab in a quiet street. */
const street = () => ({ fares: { state: 'free', hush: 0, queue: [], talk: { busy: false } }, first: { on: false }, hud: { busy: false }, map: { open: false }, onair: { soon: false }, tips: { wait: 0 } });
function open() {
  const said = [], mates = new Mates({ there: true }, (text) => said.push(text)), game = street();
  return { mates, said, game, wait: (secs, taken) => { for (let i = 0; i < secs; i++) mates.update(1, game, taken); return said.splice(0); } };
}
const says = (here, asks = 0, last) => ({ t: 'mates', here, asks, ...(last && { last }) });

test('who drives already is said together, and who comes later by themselves, once', () => {
  const { mates, wait } = open();
  mates.hear(says([['x', 45], ['y', 7]]));
  assert.deepEqual([wait(60), [...mates.pals]], [['Οδηγούν τώρα 2 φίλοι σας: ταξί 7 και ταξί 45.'], [45, 7]]);
  mates.hear(says([['x', 45], ['y', 7], ['z', 12]]));
  assert.deepEqual(wait(60), ['Οδηγεί τώρα ένας φίλος σας: ταξί 12.']);
  mates.begin(), mates.hear(says([['x', 45], ['y', 7], ['z', 12]])); // the line was cut for a moment
  assert.deepEqual(wait(60), []);
  mates.begin(true), mates.hear(says([['x', 45]]));
  assert.equal(wait(60).length, 1, 'a new shift');
});
test('it waits for a quiet moment, and whoever has left meanwhile is not announced', () => {
  const { mates, wait, game } = open();
  game.fares.state = 'ride', mates.hear(says([['x', 45]]));
  assert.deepEqual(wait(99), []);
  game.fares.state = 'free';
  assert.deepEqual(wait(99, true), [], 'another line stands there');
  mates.hear(says([]));
  assert.deepEqual([wait(99), mates.pals.size], [[], 0]);
});
test('requests are told together and seldom, however many come', () => {
  const { mates, wait } = open();
  mates.hear(says([], 1, 31));
  assert.deepEqual(wait(60), ['Το ταξί 31 θέλει να γίνετε φίλοι. Απαντάτε από το μενού.']);
  for (let n = 2; n < 8; n++) mates.hear(says([], n, 30 + n)), assert.deepEqual(wait(60), []);
  assert.deepEqual(wait(T.asks), ['7 ταξί θέλουν να γίνετε φίλοι. Απαντάτε από το μενού.']);
  mates.hear(says([], 8, 50)), mates.read();
  assert.deepEqual(wait(2 * T.asks), [], 'they have seen it on the page');
});
test('a yes is good news', () => {
  const { mates, wait } = open();
  mates.hear(says([['x', 45, 1]]));
  assert.deepEqual(wait(60), ['Γίνατε φίλοι: ταξί 45.']);
});
test('they are offered whoever has spoken and whoever is beside them, but nobody twice, no friend and no admin', () => {
  const { mates } = open(), cab = (licence, x) => ({ licence, x, z: 0 }), all = () => true;
  mates.met(3), mates.met(4), mates.met('Κέντρο'), mates.met(null), mates.met(3), mates.met(9);
  mates.hear(says([['x', 9]]));
  const numbers = (may = all) => mates.around([cab(4, 5), cab(6, 40), cab(5, 20), cab(8, 500), cab(9, 1)], { x: 0, z: 0 }, may).map((c) => c.licence);
  assert.deepEqual([numbers(), numbers((n) => n !== 3)], [[3, 4, 5, 6], [4, 5, 6]]);
});
test('a friend is called what they call them, also if they have only just written it', () => {
  const { mates, wait } = open();
  mates.hear(says([['x', 45, 0, 'Νίκος'], ['y', 7, 0]])), mates.hear(says([['x', 45, 0, 'Νίκος Π.'], ['y', 7, 0]]));
  assert.deepEqual(wait(60), ['Οδηγούν τώρα 2 φίλοι σας: ταξί 7 και Νίκος Π. (ταξί 45).']);
});
test('what we call a friend goes with the number that they drive with now, and with them', () => {
  const { mates } = open();
  mates.hear(says([['x', 45, 0, 'Νίκος'], ['y', 7, 0]]));
  assert.deepEqual([...mates.names], [[45, 'Νίκος']]);
  mates.hear(says([['x', 12, 0, 'Νίκος']])), assert.deepEqual([...mates.names], [[12, 'Νίκος']]);
  mates.begin(), assert.equal(mates.names.size, 0);
});
