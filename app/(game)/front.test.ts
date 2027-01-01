import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { SIGNS } from '../../src/cities/signs.js';
import { GOOD, OLD, crowd, pages, plain } from './front';

const ask = (path: string, { query = '', headers = {}, cookies = {}, method = 'GET' }: { query?: string; headers?: Record<string, string>; cookies?: Record<string, string>; method?: string } = {}) =>
  plain({ method, path, query: new URLSearchParams(query), headers: new Headers(headers), cookie: (n) => cookies[n] });

test('the start page is the same for whoever is new, whatever stands behind the address', () => {
  assert.ok(ask('/') && ask('/', { query: 'x=123' }) && ask('/patra') && ask('/', { cookies: { tarifas: 'abc', tarifas_city: 'athens' } }));
});
test('and not for a friend, an admin, whoever drives elsewhere, or Next itself', () => {
  assert.ok(!ask('/', { query: 'f=abc' }) && !ask('/', { cookies: { tarifas_scout: 'x' } }) && !ask('/', { cookies: { tarifas_city: 'patra' } }));
  assert.ok(!ask('/', { headers: { rsc: '1' } }) && !ask('/', { method: 'POST' }) && !ask('/nea') && !ask('/admin'));
  assert.ok(ask('/thessaloniki', { cookies: { tarifas_city: 'patra' } }), 'that page sends nobody on');
});
test('a thousand visitors at once make one page, and an old one is good until the new one is there', async () => {
  let made = 0, at = 0, broken = false;
  const page = pages(async () => { if (broken) throw new Error('down'); return new Response(`page ${++made}`, { headers: { 'content-type': 'text/html' } }); }, () => at);
  const all = await Promise.all(Array.from({ length: 1000 }, () => page('/')));
  assert.equal(made, 1);
  assert.ok(all.every((p) => p && p.html.toString() === 'page 1'));
  at = GOOD + 1;
  assert.equal((await page('/'))!.html.toString(), 'page 1');
  await new Promise((ok) => setTimeout(ok, 5));
  assert.equal((await page('/'))!.html.toString(), 'page 2');
  broken = true, at += OLD - 1;
  assert.equal((await page('/'))!.html.toString(), 'page 2', 'the web is busy: what there is goes on');
  await new Promise((ok) => setTimeout(ok, 5));
  at += 2;
  assert.equal(await page('/'), null);
});
test('a city that is closed is not kept', async () => {
  let open = false;
  const page = pages(async () => (open ? new Response('open') : new Response(null, { status: 307, headers: { location: '/' } })));
  assert.equal(await page('/patra'), null);
  open = true;
  assert.equal((await page('/patra'))!.html.toString(), 'open');
});
test('one address gets so many and no more, and the others notice nothing', () => {
  let at = 0;
  const many = crowd(3, 1000, () => at);
  assert.deepEqual([1, 2, 3, 4].map(() => many('1.2.3.4')), [false, false, false, true]);
  assert.equal(many('1.2.3.5'), false);
  assert.deepEqual(['2a02:587:1:2:3::1', '2a02:587:1:2::9', '2a02:587:1:2:5:6:7:8', '2a02:587:1:2::1'].map(many), [false, false, false, true]);
  at = 1000;
  assert.equal(many('1.2.3.4'), false);
});
test('the start page of every city goes past proxy.ts, the newest one too', () => {
  const past = readFileSync(new URL('../../proxy.ts', import.meta.url), 'utf8').match(/matcher: \[(.*)\]/)![1]; // Next wants them written out there
  for (const { path } of Object.values(SIGNS)) assert.ok(past.includes(`'${path}'`), path);
});
