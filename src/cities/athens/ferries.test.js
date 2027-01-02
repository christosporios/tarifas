// The ferries of Πέραμα: where they are at any time, and that they keep out of each other's way, of the docks and of the ships that lie there.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PERAMA } from '../../../tools/perama.mjs';

Object.assign(globalThis, { location: new URL('http://localhost/?q=light'), matchMedia: () => ({ matches: false }) });
const { ferry, WAY } = await import('./ferries.js');

test('the ferries go to and fro without a jump, never meet and run into nobody', () => {
  const lying = PERAMA.filter(([name]) => /^(Πλοίο|Πλωτή)/.test(name)).map(([, at]) => at);
  let moored = 0;
  for (let t = 0; t < 1600; t++) {
    const [a, b] = [ferry(0, t), ferry(1, t)];
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 45, `${t}`);
    for (const n of [0, 1]) { const p = ferry(n, t), q = ferry(n, t + 1); assert.ok(Math.hypot(p.x - q.x, p.z - q.z) < 7.5, `${n} ${t}`), (moored += p.moored); }
    if (!a.moored) for (const at of lying) assert.ok(Math.hypot(a.x - at[0], a.z - at[1]) > 22, `${t} ${at}`);
  }
  assert.ok(moored > 300 && ferry(0, 10).moored && Math.hypot(ferry(0, 10).x - WAY[0][0], ferry(0, 10).z - WAY[0][1]) < 1);
});
