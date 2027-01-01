// How many come in from one address: who is turned away, and above all who is not.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';
import { WebSocket } from 'ws';
import { Doorstep } from './doorstep';

test('an address has room for so many without a pass, and all others have theirs', () => {
  let limit = 2;
  const d = new Doorstep(() => limit), guests = ['a', 'b', 'c'];
  d.in('a', '1.1.1.1'), d.in('b', '1.1.1.1'), d.in('c', '2.2.2.2');
  assert.deepEqual([d.room('1.1.1.1', guests), d.room('2.2.2.2', guests), d.room('3.3.3.3', guests)], [false, true, true]);
  assert.ok(d.room('1.1.1.1', ['a', 'c']), 'b has bought a pass, or has gone');
  assert.deepEqual(d.most(guests, ['1.1.1.1', '2.2.2.2', '2.2.2.2', '2.2.2.2', '10.0.0.1']), { guests: 2, lines: 3 });
  assert.deepEqual([d.turned(new Map([['a', 0]])), d.turned(new Map([['a', 0]]))], [1, 0]);
  assert.ok(d.room('1.1.1.1', guests), 'b was forgotten');
  d.in('b', '1.1.1.1'), (limit = 0);
  assert.ok(d.room('1.1.1.1', guests), 'switched off');
});
test('it has more room for connections, and an address of our own or none is never full', () => {
  const d = new Doorstep(() => 2), many = (a: string, n: number) => Array<string>(n).fill(a), big = new Doorstep(() => 100);
  assert.deepEqual([d.calls('1.1.1.1', many('1.1.1.1', 49)), d.calls('1.1.1.1', many('1.1.1.1', 50)), d.calls('2.2.2.2', many('1.1.1.1', 50))], [true, false, true]);
  assert.deepEqual([big.calls('1.1.1.1', many('1.1.1.1', 299)), big.calls('1.1.1.1', many('1.1.1.1', 300))], [true, false]);
  for (const a of ['', '127.0.0.1', '10.110.0.2', '172.18.0.3', '192.168.1.1']) assert.ok(d.calls(a, many(a, 1000)), a);
  assert.ok(!d.calls('172.15.0.1', many('172.15.0.1', 50)), 'that is somebody else’s');
});

test('a real city turns away the third one, but nobody with a pass, nobody who is back and nobody from elsewhere', { timeout: 60_000 }, async () => {
  process.env.SESSION_SECRET ||= 'a secret for the tests, which nobody else has';
  const { PLAYER, seal } = await import('../lib/guard'), port = 20_000 + (process.pid % 8000), HERE = '5.5.5.5';
  const city = spawn(process.execPath, ['--import', 'tsx', 'server/index.ts'], { env: { ...process.env, DATABASE_URL: '', CITY_PORT: `${port}`, CITY_HOST: '127.0.0.1', CITY_FROM: '', CITY_ADDRESS: '2', CITY_LICENCES: '1' }, stdio: ['ignore', 'pipe', 'inherit'] });
  const line = (id: string, ip: string) => new WebSocket(`ws://127.0.0.1:${port}/city`, { origin: 'http://127.0.0.1', headers: { cookie: `${PLAYER}=${seal(id, 'player')}`, 'x-forwarded-for': ip } });
  /** What the city says first: wait, offer, or out and why. */
  const come = async (id: string, ip = HERE, more: object = {}) => {
    const ws = line(id, ip), first = new Promise<string>((ok) => ws.on('message', (d, binary) => { const m = binary ? {} : JSON.parse(String(d)); if (['wait', 'offer', 'out'].includes(m.t)) ok(m.why || 'in'); }));
    await once(ws, 'open'), ws.send(JSON.stringify({ t: 'join', ...more }));
    return { ws, is: await first };
  };
  try {
    for (let text = ''; !text.includes(`:${port},`); ) text += (await once(city.stdout!, 'data'))[0];
    const paid = (id: string) => seal(`${Date.now() + 1e6} pass-${id}`, `paid ${id} `);
    const a = await come('a'), b = await come('b'), c = await come('c');
    assert.deepEqual([a.is, b.is, c.is], ['in', 'in', 'crowd']);
    assert.equal((await come('d', '6.6.6.6')).is, 'in', 'from elsewhere');
    assert.equal((await come('e', HERE, { paid: paid('e') })).is, 'in', 'with a pass');
    b.ws.terminate(), await new Promise((ok) => setTimeout(ok, 200));
    assert.equal((await come('b')).is, 'in', 'their line was cut');
    const all = Array.from({ length: 60 }, (_, n) => line(`l${n}`, '7.7.7.7')), got = await Promise.all(all.map((ws) => new Promise<boolean>((ok) => (ws.on('open', () => ok(true)), ws.on('error', () => ok(false))))));
    assert.equal(got.filter(Boolean).length, 50, 'connections');
    all.forEach((ws) => ws.terminate());
  } finally {
    city.kill();
  }
});
