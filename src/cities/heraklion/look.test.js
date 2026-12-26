// Heraklion's bus fronts: the urban lines of Αστικό ΚΤΕΛ Ηρακλείου (astiko-irakleiou.gr/dromologia/, checked 26 Dec 2026) and the room the heavy-vehicle picture has for them (src/actors/heavy.js).
import assert from 'node:assert/strict';
import test from 'node:test';
import look from './look.js';

const { buses, trolleys, coaches, boards } = look.heavy;

test('Heraklion buses show the real urban line numbers and destinations', () => {
  assert.deepEqual(buses.map((t) => t.split(' ')[0]), ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '14', '15', '16', '19', '21', '23', '31']);
  for (const t of buses) {
    assert.match(t, /^\d+ \S.*$/u, t);
    assert.equal(t, t.toUpperCase(), t);
  }
  assert.equal(new Set(buses.map((t) => t.split(' ')[0])).size, buses.length);
});
test('heavy-vehicle texts fit the picture: two columns of sixteen rows', () => {
  assert.ok(buses.length + trolleys.length + coaches.length + boards.length <= 32, 'src/actors/heavy.js ROWS = 16, two columns');
});
