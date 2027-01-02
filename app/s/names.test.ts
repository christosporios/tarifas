import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Street, lay } from './[login]/names';

const W = 400, H = 400, wide = (t: string) => t.length * 7;
const street = (name: string, flat: number[], cls = 1): Street => ({ name, flat, cls, hw: 5 });
const put = (streets: Street[], places: { text: string; x: number; y: number }[] = [], taken: { x: number; y: number; r: number }[] = []) => lay(streets, places, { W, H, taken, wide });

test('a street of many pieces has its name once, along it', () => {
  const words = put(Array.from({ length: 8 }, (_, i) => street('Βουλιαγμένης', [200 + i * 2, i * 50, 202 + i * 2, i * 50 + 50])));
  assert.equal(words.length, 1);
  assert.ok(Math.abs(Math.abs(words[0].turn) - Math.PI / 2) < 0.1);
});
test('no name stands on another, on the cab, or half outside', () => {
  const taken = [{ x: 200, y: 100, r: 22 }], words = put([street('Συγγρού', [0, 100, 400, 100]), street('Καλλιρρόης', [0, 110, 400, 110]), street('Φραντζή', [0, 300, 400, 300]), street('Αμβροσίου', [100, 0, 100, 400])], [{ text: 'Ηρώδειο', x: 150, y: 300 }, { text: 'Ζάππειο', x: 155, y: 304 }], taken);
  assert.ok(words.length >= 3);
  const round = (w: (typeof words)[number]) => Array.from({ length: 21 }, (_, i) => [w.x + Math.cos(w.turn) * w.half * (i / 10 - 1), w.y + Math.sin(w.turn) * w.half * (i / 10 - 1)]);
  for (const [i, a] of words.entries()) {
    for (const [x, y] of round(a)) assert.ok(x > 0 && x < W && y > 0 && y < H && Math.hypot(x - 200, y - 100) > 22, a.text);
    for (const b of words.slice(i + 1)) for (const [x, y] of round(a)) for (const [u, v] of round(b)) assert.ok(Math.hypot(x - u, y - v) > 9, `${a.text} ${b.text}`);
  }
});
test('a street that is too short or too bent for its name has none', () => {
  assert.deepEqual(put([street('Γεωργίου Καφαντάρη', [100, 100, 150, 100])]), []);
  assert.deepEqual(put([street('Λυκαβηττού', [100, 100, 130, 100, 130, 130, 160, 130, 160, 160, 190, 160])]), []);
});
