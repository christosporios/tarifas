// Out of which cafés somebody brings a coffee.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cafes, pours } from './cafes.js';
import { known, ROOM, roomOf } from './rooms.js';

/** A shop on a wall that runs along x and looks to +z. */
const shop = (word, more = {}) => ({ room: ROOM.cafe, lit: true, word, u0: 0, u1: 5, n: [0, 1], dice: () => 0.2, at: (u, out) => [100 + u, 50 + out], ...more });

test('every café has a door at one end of its front, in the wall', () => {
  assert.deepEqual(cafes([shop('ΚΑΦΕ')]), [[100.6, 50, 0, 1]]);
  assert.deepEqual(cafes([shop('CAFE', { dice: () => 0.9 })]), [[104.4, 50, 0, 1]]);
  assert.equal(cafes([shop('ΚΑΦΕ'), shop('ΚΑΦΕΚΟΠΤΕΙΟ')]).length, 2);
  for (const name of ['Το Ποδήλατο', 'Coffee Lab', 'Cafe Bar 67', 'Μπαρμπα-Γιάννης Καφέ', 'Barcelona']) assert.equal(cafes([shop('', { name })]).length, 1, name);
});
test('whatever says so on its sign has coffee, also where the room is another one, and the chains that need not say it', () => {
  for (const [word, room] of [['ΚΑΦΕΝΕΙΟ', 'taverna'], ['Το παλιό καφενείο', 'taverna'], ['ΖΑΧΑΡΟΠΛΑΣΤΕΙΟ – ΚΑΦΕ', 'bakery'], ['Kaffe 47', 'cafe'], ['Mikel', 'cafe'], ['Γρηγόρης', 'cafe'], ['Everest', 'cafe']]) {
    assert.equal(roomOf(word), ROOM[room], word), assert.equal(known(word, 2, 0.9), ROOM[room], word);
    assert.equal(pours(shop('', { name: word, room: ROOM[room] })), true, word);
  }
  assert.equal(roomOf('Κομμωτήριο Γρηγόρης'), ROOM.hair);
});
test('no bars, no other shops, and nobody behind an empty window', () => {
  for (const [word, more] of [['ΚΑΦΕ', { room: ROOM.office }], ['ΤΑΒΕΡΝΑ', { room: ROOM.taverna }], ['ΦΟΥΡΝΟΣ', { room: ROOM.bakery }], ['ΣΟΥΒΛΑΚΙΑ', { room: ROOM.grill }]]) assert.equal(cafes([shop(word, more)]).length, 0, word);
  assert.equal(pours({ W: {}, k: 1, let: true }), false);
  for (const name of ['Μπαρ', 'The Bar', 'Six d.o.g.s Cocktails', 'Irish Pub', 'Wine o’clock']) assert.equal(cafes([shop('', { name })]).length, 0, name);
});
