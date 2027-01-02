// Who walks in the parks of London: always on their path, and in the same place for everybody.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Paths, out } from './paths.js';

const paths = new Paths();

test('a walk goes up and down its path, and nobody jumps', () => {
  for (const w of paths.all.slice(0, 300)) for (let k = 0; k < Math.min(3, w.many); k++) {
    let [a, b] = paths.who(w, k, 0);
    for (let t = 0.5; t < 200; t += 0.5) {
      const [x, z] = paths.who(w, k, t);
      assert.ok(Math.hypot(x - a, z - b) < 3.6, `${w.n} ${k} at ${t}: ${Math.hypot(x - a, z - b)}`), ([a, b] = [x, z]);
    }
  }
});
test('the large parks have people at noon and few at night', () => {
  const near = [...paths.near(700, 500)];
  assert.ok(near.reduce((s, w) => s + w.many, 0) > 40), assert.ok(out(12) === 1 && out(3) < 0.1);
});
