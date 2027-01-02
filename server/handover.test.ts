import assert from 'node:assert/strict';
import { type ChildProcess, spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { WebSocket } from 'ws';
import { ready } from '../src/game/ready.js';
import { rounds, Sets } from '../src/game/rubbish.js';
import type { Brief } from '../lib/city';
import { City, T, type ToPlayer } from './city';
import { type Driver, Streets, streets } from './traffic';

const json = <X>(x: X): X => JSON.parse(JSON.stringify(x)); // what is left of it on the way

/** Two cities with one clock. move() hands everything from one to the next. */
function city(licences = 2) {
  let t = 1000;
  let got: Record<string, ToPlayer[]> = {};
  const make = () => new City({
    now: () => t, send: (id, m) => void (got[id] ??= []).push(m), close() {}, chance: () => 0,
    seal: (what, id) => `${what}|${id}`, open: (k, id) => (k.endsWith(`|${id}`) ? k.slice(0, k.lastIndexOf('|')) : null),
  }, { licences, radio: 0, moderate: false, quiet: {} });
  const c = {
    now: make(),
    wait: (secs: number) => { for (let i = 0; i < secs; i++) (t += 1000), c.now.tick(); },
    last: <K extends ToPlayer['t']>(id: string, k: K) => got[id]?.findLast((m) => m.t === k) as Extract<ToPlayer, { t: K }> | undefined,
    move(change: (was: any) => void = () => {}) {
      const was = json(c.now.save()), next = make();
      change(was), next.load(was), (c.now = next), (got = {});
    },
    states: () => [...c.now.people.values()].map((p) => `${p.id} ${p.state} ${p.licence}`),
  };
  c.wait(T.grace / 1000);
  return c;
}

test('whoever drives goes on driving, and nobody loses a place in the queue', () => {
  const c = city();
  for (const id of ['a', 'b']) c.now.join(id), c.now.take(id);
  for (const id of ['c', 'd', 'e']) c.wait(1), c.now.join(id);
  c.now.at('a', [10, 20, 0.5, 9, 0, 1e6]);
  const was = c.states();
  c.move();
  assert.deepEqual(c.states(), was);
  assert.deepEqual([c.now.cabs().length, c.now.wheels().length], [1, 2]); // the cab stays in the street while its page calls again
  for (const id of ['e', 'd', 'c', 'b', 'a']) c.now.join(id); // whoever is quickest. No tickets: we know them
  assert.deepEqual(c.last('a', 'back'), { t: 'back', licence: 1, at: c.now.people.get('a')!.at });
  assert.deepEqual(['c', 'd', 'e'].map((id) => c.last(id, 'wait')?.place), [1, 2, 3]);
  assert.equal(c.last('c', 'wait')?.soon, undefined);
  c.wait(10), c.now.leave('b');
  assert.equal(c.last('c', 'offer')?.licence, 2);
});
test('we know how long everybody was cut off', () => {
  const c = city(3);
  for (const id of ['a', 'b', 'c']) c.now.join(id), c.now.take(id);
  assert.deepEqual([c.now.handover, c.now.together], [null, true]);
  c.now.lost('c'), c.wait(1); // before it, and for another reason
  c.move();
  const { at } = c.now.handover!;
  assert.deepEqual([c.now.handover, c.now.drivers.map((d) => d.away)], [{ at, took: 0, drove: 2, back: [] }, [false, false, false]]);
  c.wait(1), c.now.join('b');
  c.wait(3), c.now.join('c');
  assert.deepEqual([c.now.together, c.now.drivers.map((d) => d.away)], [false, [true, false, false]], 'the other cars wait for the one of the two who drove');
  c.now.join('a'), c.now.lost('a'), c.wait(1), c.now.join('a'); // once is enough
  assert.deepEqual([c.now.together, c.now.handover], [true, { at, took: 0, drove: 2, back: [1000, 4000] }]);
});
test('a licence that comes free on the way goes to the first in line, not to the first who is back', () => {
  const c = city(1);
  c.now.join('a'), c.now.take('a'), c.wait(1), c.now.join('b'), c.wait(1), c.now.join('c');
  c.move();
  c.now.join('a'), c.now.leave('a'), c.now.join('c'), c.wait(1);
  assert.equal(c.last('c', 'offer'), undefined);
  c.now.join('b'), c.wait(T.pause / 1000);
  assert.deepEqual([c.last('b', 'offer')?.licence, c.last('c', 'offer')], [1, undefined]);
});
test('who does not come back after a handover loses the licence as after any other cut, and an old ticket is worth nothing', () => {
  const c = city(1);
  c.now.join('a'), c.now.take('a'), c.now.join('b');
  const ticket = c.last('a', 'ticket')!.ticket;
  c.move();
  c.now.join('b');
  c.wait(T.lost / 1000 - 1);
  assert.equal(c.last('b', 'offer'), undefined);
  c.wait(3);
  assert.equal(c.last('b', 'offer')?.licence, 1);
  c.now.take('b'), c.now.join('a', ticket);
  assert.equal(c.now.people.get('a')?.state, 'wait');
});
test('a city that knows more, or less, than the one before gets along with it', () => {
  const c = city();
  c.now.join('a'), c.now.take('a');
  c.move((was) => { was.weather = 'later'; for (const p of was.people) (p.tomorrow = 1), delete p.bumped, delete p.spoke; });
  c.now.join('a');
  assert.deepEqual([c.last('a', 'back')?.licence, c.now.people.get('a')!.bumped], [1, 0]);
});

const nav = ready(streets()), START = Date.UTC(2026, 0, 1, 19);
const at = (x: number, z: number) => { const p = nav.nearest(x, z, 400, (e: { main: boolean; cls: number }) => e.main && e.cls < 4)!; return { x: p.x, z: p.z }; };
const drivers: Driver[] = [['a', 73, 40], ['b', 900, 300]].map(([id, x, z]) => ({ id: id as string, ...at(x as number, z as number), h: 0, v: 0, here: true }));
function traffic(secs = 40) {
  const s = new Streets(nav, () => {});
  for (let k = 1; k <= secs * 10; k++) s.tick(START + k * 100, drivers), drivers.forEach((d) => s.frame(d.id));
  return { s, now: START + secs * 1000 };
}
const places = (s: Streets) => new Map((s.flow.cars as any[]).map((c) => [c.id, c]));

test('every car goes on where it was, and drives as it would have', (ctx) => {
  ctx.mock.method(performance, 'now', () => 0); // where a tick takes too long there are fewer cars, and this computer may be busy with something else
  const { s, now } = traffic(), next = new Streets(nav, () => {});
  assert.ok(next.load(json(s.save())));
  const a = places(s), b = places(next);
  assert.ok(a.size > 100);
  assert.deepEqual([...b.keys()].sort(), [...a.keys()].sort());
  for (const [id, c] of a) assert.ok(Math.hypot(b.get(id).x - c.x, b.get(id).z - c.z) < 0.05 && b.get(id).kind === c.kind && b.get(id).look === c.look, `${id}`); // one that is just moving over in its lane is up to 2 cm further
  for (let k = 1; k <= 10; k++) for (const x of [s, next]) x.tick(now + k * 100, drivers);
  const apart = [...places(next)].filter(([id, c]) => a.has(id) && Math.hypot(c.x - a.get(id).x, c.z - a.get(id).z) > 2).length;
  assert.ok(apart < a.size * 0.03, `${apart} of ${a.size}`); // chance is the only difference
  for (let k = 11; k <= 300; k++) next.tick(now + k * 100, drivers), drivers.forEach((d) => next.frame(d.id));
  assert.ok(next.flow.cars.length > a.size * 0.85, `${next.flow.cars.length} of ${a.size}`); // and others come after them
});
test('one that stands half turned, on its way round somebody, is not turned once more', () => {
  const { s } = traffic(), was = json(s.save()) as any, next = new Streets(nav, () => {}), some = was.cars.filter((c: any) => c.len < 7 && c.v < 0.1);
  for (const c of some) c.h += 0.07;
  assert.ok(some.length > 10 && next.load(was));
  const is = new Map((next.flow.cars as any[]).map((c) => [c.n, c]));
  for (const c of some) assert.deepEqual([is.get(c.n).x, is.get(c.n).z, is.get(c.n).h], [c.x, c.z, c.h]);
});

test('a tram that is late stays late, and a bus at its stop stays there', () => {
  const T = nav.trams, secs = START / 1000, a = T.at(secs).find((o: any) => o.line === 1 && o.v > 3 && o.s < 3500), [x, z, tx, tz] = T.lines[1].rail.at(a.s + 160);
  const all = [...drivers, { id: 'c', x, z, h: Math.atan2(tz, tx) + 1.5, v: 0, here: true }], s = new Streets(nav, () => {});
  let k = 0;
  const go = (s: Streets) => (s.tick(START + ++k * 100, all), all.forEach((d) => s.frame(d.id)));
  while (k < 3000 && !(k > 400 && s.flow.called.some((c: any) => c.halt) && T.lateness(a.id, secs + k / 10) > 5)) go(s);
  const now = START + k * 100, was = json(s.save()), late = T.lateness(a.id, now / 1000), stands = s.flow.called.filter((c: any) => c.halt).map((c: any) => c.id).sort(); // one that has just driven off is on the list until the next tick
  assert.ok(late > 5 && stands.length, `${late} s late, ${stands.length} buses`);
  const old = json(was) as any, next = new Streets(streets(), () => {}), its = (next as any).nav.trams;
  assert.ok(next.load(was));
  assert.ok(Math.abs(its.lateness(a.id, now / 1000) - late) < 0.01);
  assert.deepEqual(next.flow.called.map((c: any) => c.id).sort(), stands);
  assert.equal(next.flow.halts.filter((c: any) => c.kind >= 8).length, 0);
  assert.equal(next.trams(now)?.length, s.trams(now)?.length);
  for (const c of next.flow.called as any[]) assert.ok(c.quay.on === c.route[c.i], 'its stop is in another street');
  go(next);
  assert.ok(next.trams(START + k * 100)?.some(([id]) => id === a.id));
  delete old.trams, assert.ok(next.load(old)); // from a city that knew nothing of this
  assert.equal(next.trams(now), undefined);
});
test('a garbage truck at the bins goes on emptying them, and then to the next', () => {
  const mine = ready(streets()), by = (e: any) => { const [x, z, dx, dz] = mine.at(e, e.len / 2, 1), o = e.hw - 0.6; return [x - dz * o, z + dx * o]; };
  const near = mine.edges.filter((e: any) => e.main && e.cls > 1 && e.cls < 5 && e.len > 60 && !e.up && Math.hypot(by(e)[0] - drivers[0].x, by(e)[1] - drivers[0].z) < 200);
  mine.bins = new Sets(rounds(mine, near.map(by)));
  const s = new Streets(mine, () => {}), next = new Streets(mine, () => {}), kerb = (e: any) => s.flow.lane(e, 1, s.flow.lanes(e, 1).n - 1);
  const L = near.filter((e: any) => s.flow.lanes(e, 1).n && s.flow.leads(e, 1)).map(kerb).find((L: any) => s.flow.skips(L).length), [q] = s.flow.skips(L);
  s.tick(START + 100, drivers);
  const c = s.flow.make(L, q.s, { kind: 7, halt: 2, quay: q, left: 6, shift: START / 1000 + 100 });
  s.flow.plan(c), s.flow.add(c), s.flow.stands(c);
  assert.ok(next.load(json(s.save())));
  const its = (next.flow.cars as any[]).find((o) => o.kind === 7);
  assert.deepEqual([its.halt, its.shift, its.quay.on === its.route[its.i]], [2, c.shift, true]);
  for (let k = 2; k <= 40; k++) next.tick(START + k * 100, drivers), drivers.forEach((d) => next.frame(d.id));
  assert.equal(its.halt, 2);
  // six seconds, up to eleven more for those who are going round it just then, and it has to get going
  const gone = () => Math.hypot(its.x - c.x, its.z - c.z) > 5;
  let again = false;
  for (let k = 41, left = false; k <= 300 && !gone(); k++) {
    next.tick(START + k * 100, drivers), drivers.forEach((d) => next.frame(d.id));
    if (!its.halt) left = true;
    else if (left) again = true;
  }
  assert.ok(gone() && !again, `${its.halt}, ${its.why}, ${again ? 'the same bins again' : 'once'}`);
});
test('what no longer fits the streets stays behind, and new things about a car come along', () => {
  const { s } = traffic(), was = json(s.save()) as any, next = new Streets(nav, () => {}), n = was.cars.length;
  was.cars[0].route[0] = { $piece: '999999:1:0' }, (was.cars[1].x += 50);
  for (const c of was.cars) (c.mood = 'good'), (c.friend = { $car: was.cars[0].n });
  assert.ok(next.load(was));
  assert.ok(next.flow.cars.length <= n - 2 && next.flow.cars.length > n * 0.9);
  assert.ok((next.flow.cars as any[]).every((c) => c.mood === 'good' && c.friend === null));
  for (const c of was.cars) c.x += 50; // another map
  assert.equal(next.load(was), false);
  next.tick(START + 60_000, drivers);
  assert.ok(next.flow.cars.length > 0);
});

test('two city servers: the page is told to call again, and the new one has everything', { timeout: 60_000 }, async () => {
  process.env.SESSION_SECRET ||= 'a secret for the tests, which nobody else has';
  const { PLAYER, seal } = await import('../lib/guard'), { stamp } = await import('../lib/city');
  const all: ChildProcess[] = [], base = 20_000 + (process.pid % 20_000);
  const start = async (port: number, from = '') => {
    const p = spawn(process.execPath, ['--import', 'tsx', 'server/index.ts'], { env: { ...process.env, DATABASE_URL: '', CITY_PORT: `${port}`, CITY_HOST: '127.0.0.1', CITY_FROM: from, CITY_LICENCES: '1', CITY_RADIO: '1' }, stdio: ['ignore', 'pipe', 'inherit'] });
    all.push(p);
    for (let text = ''; ; ) if ((text += (await once(p.stdout!, 'data'))[0]).includes(`:${port},`)) return text; // now it listens
  };
  const old = createServer((req, res) => { if (deaf) return; res.writeHead(req.url === '/city' ? 200 : 404).end(); }); // a city from before all this
  let deaf = false;
  const door = createServer((_, res) => void setTimeout(() => res.writeHead(503).end(), 4000)); // Caddy, when none of the cities it knows is open: it says so after trying for 4 s (lb_try_duration)
  const call = (port: number, path: string) => fetch(`http://127.0.0.1:${port}/city${path}`, { method: path ? 'POST' : 'GET', headers: { authorization: stamp() } });
  const page = async (port: number, id: string, what = 'join') => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/city`, { origin: 'http://127.0.0.1', headers: { cookie: `${PLAYER}=${seal(id, 'player')}` } }), got: any[] = [];
    ws.on('message', (d, binary) => binary || got.push(JSON.parse(String(d))));
    const closed = once(ws, 'close').then(([code]) => code);
    await once(ws, 'open');
    const say = (m: object) => ws.send(JSON.stringify(m));
    say({ t: what });
    return { say, closed, async hears(t: string) { for (let k = 0; k < 400; k++) { const m = got.find((m) => m.t === t); if (m) return m; await new Promise((ok) => setTimeout(ok, 20)); } assert.fail(`never heard ${t}`); } };
  };
  try {
    const blue = base, green = base + 1;
    await start(blue);
    assert.equal((await (await call(blue, '')).json()).open, true);
    const a = await page(blue, 'a'), ear = await page(blue, 'c', 'listen'); // who listens to the radio from the menu
    assert.equal((await ear.hears('set')).radio, 1);
    await new Promise((ok) => setTimeout(ok, 500));
    a.say({ t: 'take' }); // the grace after a start still lasts: this only shows that nobody gets around it
    assert.match(await start(green, `http://127.0.0.1:${blue}`), /waits/);
    assert.equal((await (await call(green, '')).json()).open, false); // healthy, but not the city yet
    assert.deepEqual([(await fetch(`http://127.0.0.1:${blue}/city/open`)).status, (await fetch(`http://127.0.0.1:${green}/city/open`)).status], [200, 503]); // what a door on another machine asks: only one of them is the city
    assert.equal((await fetch(`http://127.0.0.1:${green}/city/look`, { method: 'POST' })).status, 404); // not for everybody
    assert.equal((await call(green, '/begin')).status, 200);
    assert.equal(await a.closed, 1012);
    assert.equal(await ear.closed, 1012);
    const now = await (await call(green, '')).json();
    assert.deepEqual([now.open, now.waiting + now.offered + now.driving], [true, 1]);
    assert.equal((await (await call(blue, '')).json()).open, false); // never two
    assert.deepEqual([(await fetch(`http://127.0.0.1:${blue}/city/open`)).status, (await fetch(`http://127.0.0.1:${green}/city/open`)).status], [503, 200]);
    const b = await page(green, 'a');
    assert.equal((await b.hears('wait')).place, 1);
    assert.equal((await (await page(green, 'c', 'listen')).hears('set')).radio, 1); // hears it there as well. Without the word «radio» the page would take the button away
    assert.equal((await (await call(green, '')).json()).waiting, 1); // and still stands in nobody's way
    // and after one that cannot hand over
    old.listen(base + 2, '127.0.0.1');
    assert.match(await start(base + 3, `http://127.0.0.1:${base + 2}`), /waits/);
    assert.equal((await call(base + 3, '/begin')).status, 503);
    deaf = true; // it is being stopped, and does not say no any more
    const asks = call(base + 3, '/begin'), from = Date.now();
    await new Promise((ok) => setTimeout(ok, 200));
    assert.equal((await call(base + 3, '/begin/alone')).status, 200);
    assert.ok(Date.now() - from < 2000);
    await asks;
    assert.equal((await (await call(base + 3, '')).json()).open, true);
    // and behind a door on another machine that has nobody behind it: it opens by itself, as after a crash
    door.listen(base + 4, '127.0.0.1');
    assert.match(await start(base + 5, `http://127.0.0.1:${base + 4}`), /is open/);
  } finally {
    door.close(), door.closeAllConnections();
    old.close(), old.closeAllConnections();
    for (const p of all) p.kill();
  }
});

test('at its own name the city takes a pass from the web in place of the cookie, from pages of the game alone', { timeout: 60_000 }, async () => {
  process.env.SESSION_SECRET ||= 'a secret for the tests, which nobody else has';
  const { PLAYER, seal } = await import('../lib/guard'), { stamp } = await import('../lib/city'), { pass, passed, hostOf } = await import('../lib/straight');
  const port = 20_000 + ((process.pid + 7) % 20_000), site = 'https://www.game.example';
  const p = spawn(process.execPath, ['--import', 'tsx', 'server/index.ts'], { env: { ...process.env, DATABASE_URL: '', SITE_URL: site, CITY_PORT: `${port}`, CITY_HOST: '127.0.0.1', CITY_FROM: '', CITY_LICENCES: '1' }, stdio: ['ignore', 'pipe', 'inherit'] });
  try {
    for (let text = ''; ; ) if ((text += (await once(p.stdout!, 'data'))[0]).includes(`:${port},`)) break;
    const ring = async (path: string, origin: string, headers = {}) => {
      const ws = new WebSocket(`ws://127.0.0.1:${port}${path}`, { origin, headers: { host: 'athens.city.game.example', ...headers } });
      return Promise.race([once(ws, 'open').then(() => (ws.close(), 'in')), once(ws, 'unexpected-response').then(([, r]) => r.statusCode), once(ws, 'error').then(() => 'error')]);
    };
    const who = encodeURIComponent(pass('a'));
    assert.deepEqual([hostOf('athens', site), hostOf('athens', site, true)], ['athens.city.game.example', 'athens-city.game.example']);
    assert.deepEqual([passed(pass('a')), passed(pass('a', Date.now() - 2 * 86400e3)), passed(pass('a') + 'x'), passed(seal('a 99999999999999', 'player'))], ['a', null, null, null]);
    assert.equal(await ring(`/city?who=${who}`, site), 'in');
    const short = (await (await fetch(`http://127.0.0.1:${port}/city/brief`, { headers: { authorization: stamp() } })).json()) as Brief;
    assert.deepEqual([short.driving, short.waiting, short.blocks, short.lines!.own <= short.lines!.all, short.runs!.commit, Date.now() - short.runs!.since < 120e3], [0, 0, 0, true, null, true]);
    assert.doesNotMatch(JSON.stringify(short), /"id"|drivers/);
    assert.equal((await fetch(`http://127.0.0.1:${port}/city/brief`)).status, 404);
    assert.equal(await ring(`/city?who=${who}`, 'https://elsewhere.example'), 403); // another site's page, with a pass that it got somehow
    assert.equal(await ring(`/city?who=${who}`, 'https://athens.city.game.example'), 403); // nor one at our own name: there is no page there
    assert.equal(await ring(`/city?who=${encodeURIComponent(pass('a', Date.now() - 2 * 86400e3))}`, site), 403); // from the day before yesterday
    assert.equal(await ring('/city?who=', site), 403);
    assert.equal(await ring('/city', site, { cookie: `${PLAYER}=${seal('a', 'player')}` }), 403); // the cookie does not count from another name than the page's
    assert.equal(await ring(`/city/look?who=${who}`, site), 404);
  } finally {
    p.kill();
  }
});
