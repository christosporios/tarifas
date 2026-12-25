// The panel is in no city, and hears and speaks on the wireless all the same (app/admin/(in)/listen.tsx). On 25 Dec 2026 something that desk.js imports asked for the
// city as soon as it was loaded: the bar was gone, and no other test saw it, because all of them are in Athens (src/here/node.js).
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

registerHooks({ resolve: (what, from, next) => next(/^#(here|ground|look)$/.test(what) ? new URL(`../here/${what === '#here' ? 'page' : what.slice(1)}.js`, import.meta.url).href : what, from) });
Object.assign(globalThis, { location: new URL('http://localhost/admin'), localStorage: { getItem: () => null, setItem() {} }, document: { addEventListener() {} }, addEventListener() {} });
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '', vendor: '' } });

test('the wireless of the panel loads where there is no city', async (c) => {
  c.mock.timers.enable({ apis: ['setInterval'] });
  const { CITY } = await import('#here'), { Desk } = await import('./desk.js');
  assert.deepEqual(CITY, {}); // the one of a page, that nobody has settled
  assert.equal(new Desk(async () => null, 'athens').on, false);
});
