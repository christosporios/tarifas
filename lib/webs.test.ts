import assert from 'node:assert/strict';
import { globSync } from 'node:fs';
import { createServer, get } from 'node:http';
import { before, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { webs } = await import('../db/schema'), W = await import('./webs');
before(async () => void (await fresh()));

test('an answer is counted under a name of ours, never under a code, an id or what somebody made up', () => {
  const as = (url: string, status = 200) => W.routeOf(url, status);
  assert.deepEqual([as('/'), as('/?who=1'), as('/play/beat?x=1'), as('/f/GEHEIM'), as('/r/abc/picture'), as('/spoken/123'), as('/_next/static/x.js'), as('/admin/players/0000-1'), as('/admin/in'), as('/drama')], ['/', '/', '/play/beat', '/f', '/r', '/spoken', '/_next', '/admin/players', '/admin/in', '/drama']);
  assert.deepEqual([as('/maria.papadopoulou'), as('/play/ΜΑΡΙΑ'), as('/play/0000-1'), as('/play/nothere', 404)], ['other', '/play', '/play', '404']);
});
test('every folder of app has its name', () => {
  const all = globSync('app/**/{route,page}.{ts,tsx}').map((f) => f.split('/').slice(1).filter((p) => !p.startsWith('(')).at(0)!).filter((a) => !/^(page|route)\./.test(a) && !a.startsWith('.'));
  assert.ok(all.length > 20);
  assert.deepEqual([...new Set(all)].filter((a) => W.routeOf(`/${a}`, 200) !== `/${a}`), []);
});
test('what failed, what was cut and what took long is counted, and begins anew each time', () => {
  W.answered('/play/beat', 200, 10, true), W.answered('/play/beat', 503, 30, true), W.answered('/play/beat', 200, 1500, false);
  assert.deepEqual([W.taken(), W.taken()], [{ '/play/beat': [3, 1, 1, 1540, 1500, 1] }, {}]);
  for (let i = 0; i < 300; i++) W.answered(`/play/${String.fromCharCode(97 + (i % 26), 97 + ((i / 26) | 0))}`, 400, 1, true);
  assert.ok(Object.keys(W.taken()).length <= 81, 'nobody fills it up with words');
});
test('it counts what a server of Node answers', async () => {
  W.keepUp();
  const server = createServer((req, res) => (req.url === '/mcp' ? void res.writeHead(500).end() : void res.end('ok'))).listen(0, '127.0.0.1');
  await new Promise((ok) => server.once('listening', ok));
  for (const path of ['/mcp', '/live']) await new Promise((ok) => get({ port: (server.address() as { port: number }).port, path }, (res) => res.resume().on('end', ok)));
  await new Promise((ok) => setTimeout(ok, 50));
  const { '/mcp': mcp, '/live': live } = W.taken();
  assert.deepEqual([mcp.slice(0, 3), live.slice(0, 3)], [[1, 1, 0], [1, 0, 0]]);
  server.close(), server.closeAllConnections();
});
test('the copies that run now, and what all of them have answered together', async () => {
  const row = (ago: number, copy: string, routes: Record<string, number[]>, busy = 0.2) => ({ at: new Date(Date.now() - ago * 60e3), copy, commit: 'abc', busy, used: 0.5, mb: 300, routes });
  await (await db()).insert(webs).values([row(1, 'a', { '/': [2, 0, 0, 100, 80, 0], '/mcp': [1, 0, 0, 900, 900, 0] }), row(6, 'a', { '/': [2, 1, 1, 300, 280, 0] }, 0.4), row(3, 'b', {}), row(14, 'gone', {}), row(60 * 30, 'old', { '/': [50, 0, 0, 1, 1, 0] })]);
  await W.note({ copy: 'c', commit: null, busy: 0, used: 0, mb: 1, routes: {} }), await W.note({ copy: 'c', commit: null, busy: 0, used: 0, mb: 1, routes: {} });
  const all = await W.running(), a = all.find((c) => c.copy === 'a')!;
  assert.deepEqual([all.map((c) => c.copy).sort(), Math.round(a.busy * 100), Date.now() - a.since > 5 * 60e3], [['a', 'b', 'c'], 30, true]);
  assert.deepEqual(await W.routes(24), [{ route: '/mcp', n: 1, failed: 0, cut: 0, ms: 900, most: 900, slow: 0 }, { route: '/', n: 4, failed: 1, cut: 1, ms: 100, most: 280, slow: 0 }]);
});
test('what the database is at', async () => {
  const b = await W.base();
  assert.ok(b.open >= 0 && b.held === 0 && b.deadlocks >= 0 && (b.longest === null || b.longest >= 0), JSON.stringify(b));
});
