// Where they drive on the left everything is turned round at the edge of the game, and nowhere else: src/side.js. The city is made up, so that Cyprus can come.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { CITY } from '#here';
import { right, turn, way, write } from './side.js';

const left = (f) => { const was = CITY.left; CITY.left = true; try { return f(); } finally { CITY.left = was; } };

test('in every city so far they drive on the right, and nothing is turned', () => {
  assert.deepEqual([turn(), right(1), right(-1), way(0.3)], [1, true, false, 0.3]);
});
test('on the left, what is to the right on the map is to the left for the driver, and west is where east was', () => {
  left(() => {
    assert.deepEqual([turn(), right(1), right(-1)], [-1, false, true]);
    assert.ok(Math.abs(Math.cos(way(0)) + 1) < 1e-9 && Math.abs(Math.sin(way(Math.PI / 2)) - 1) < 1e-9); // south stays south
  });
});
test('a thumb on the left indicator is the left one where they drive on the left too, as the key is', () => {
  const main = readFileSync(new URL('./main.js', import.meta.url), 'utf8');
  assert.match(main, /flash: \(side\) => .*flash\.press\(side \* turn\(\)\)/), assert.match(main, /flash\.press\(e\.code === 'KeyZ' \? -turn\(\) : turn\(\)/);
});
test('writing is turned round about its own middle, wherever it is anchored, and paper is left alone', () => {
  class Pen {
    textAlign = 'left';
    log = [];
    at = 0;
    by = 1;
    save() { this.kept = [this.at, this.by, this.textAlign]; }
    restore() { [this.at, this.by, this.textAlign] = this.kept; }
    translate(x) { this.at += x * this.by; }
    scale(x) { this.by *= x; }
    measureText(t) { return { width: t.length * 10 }; }
    fillText(t, x) { this.log.push([t, this.at + x * this.by, this.by, this.textAlign]); }
    strokeText() {}
  }
  write(Pen), write(Pen); // twice is once
  const g = new Pen();
  g.fillText('abcd', 100, 0), (g.textAlign = 'right'), g.fillText('abcd', 100, 0), (g.textAlign = 'center'), g.fillText('abcd', 100, 0), g.fillText('abcd', 100, 0, 20);
  (g.flat = true), g.fillText('abcd', 100, 0);
  assert.deepEqual(g.log, [['abcd', 120, -1, 'center'], ['abcd', 80, -1, 'center'], ['abcd', 100, -1, 'center'], ['abcd', 100, -1, 'center'], ['abcd', 100, 1, 'center']]);
});
