// The picture of a receipt is drawn on a thread of its own, so that the web goes on answering everybody else.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { picture } from './paper';
import type { Slip } from './share';

const s = { city: 'athens', to: 'στην Κηφισιά', fare: 12.4, tip: 2, story: 5, times: 1.5, cut: 1.2, total: 18.2, stars: 4.5, title: 'Τα φώτα δεν σβήνουν ποτέ στη Συγγρού', remark: 'Ωραία τα λέτε.' } as Slip;
test('two pictures come in their own size, and nobody waits for them', async () => {
  const warn = console.warn, said: unknown[] = [];
  console.warn = (...a) => void said.push(a);
  let ticks = 0;
  const clock = setInterval(() => ticks++, 5), size = (b: ArrayBuffer) => [new DataView(b).getUint32(16), new DataView(b).getUint32(20)];
  const both = await Promise.all([picture(s, false), picture(s, true)]);
  clearInterval(clock), (console.warn = warn);
  assert.deepEqual(both.map(size), [[1200, 630], [1080, 1920]]);
  assert.deepEqual(said, [], 'not drawn here');
  assert.ok(ticks > 20, `${ticks}`);
});
