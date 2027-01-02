import test from 'node:test';
import assert from 'node:assert/strict';
import { aloft, EVERY, landing, leaving } from './flights.js';

test('an aeroplane comes in and leaves without a jump', () => {
  for (const f of [landing, leaving]) {
    let was = null, seen = 0;
    for (let t = -200; t < 300; t += 0.05) {
      const p = f(t);
      if (p && was) { seen++; assert.ok(Math.hypot(p.s - was.s, p.left - was.left, p.up - was.up) < 4.3, `${f.name} ${t.toFixed(2)}: ${Math.hypot(p.s - was.s, p.left - was.left, p.up - was.up)}`), assert.ok(Math.abs(p.turn - was.turn) < 0.05 && Math.abs(p.nose - was.nose) < 0.02, `${f.name} ${t.toFixed(2)} turns`), assert.ok(p.up >= 0); }
      was = p;
    }
    assert.ok(seen > 2000);
  }
});
test('it comes in at three degrees and leaves over the far end', () => {
  const a = landing(-60), b = landing(-30);
  assert.ok(Math.abs(Math.atan((a.up - b.up) / (b.s - a.s)) * 57.3 - 3) < 0.05);
  assert.ok(leaving(70).up > 300 && leaving(70).s > 3000);
});
test('only one is on the runway at a time', () => {
  for (let t = 0; t < EVERY * 2; t += 0.5) assert.ok(aloft(1e6 * EVERY + t).filter(([, p]) => p.left < 30 && p.up < 15).length < 2, `at ${t}`);
});
