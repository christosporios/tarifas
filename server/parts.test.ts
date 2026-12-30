import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { test } from 'node:test';
import { lately, spent, timed } from './parts';

test('what took the time since it was last asked, without what hardly took any', () => {
  lately();
  const now = performance.now();
  spent('ranks', now - 300), spent('ranks', now - 40), spent('queue', now - 1);
  assert.throws(timed('news', () => { while (performance.now() < now + 25); throw new Error('no'); }), /no/);
  const { ranks, news, ...rest } = lately();
  assert.ok(ranks >= 340 && ranks < 400 && news >= 20 && news < 80, JSON.stringify({ ranks, news }));
  assert.deepEqual([rest, lately()], [{}, {}]);
});
