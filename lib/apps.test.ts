// What our own apps note: what gets in, what does not, and the sums by version.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import type { Note } from '../db/schema';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', APP_SECRET: 'x'.repeat(40) });
const { apps: table, logs, players, sessions } = await import('../db/schema'), { apps, choices, had, reached } = await import('./apps'), { bringOut } = await import('./releases'), { Log, keep } = await import('./log'), { forget, unlog, unvisit } = await import('./play'), { smooth } = await import('./smooth'), { rows } = await import('./db');
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, from = new Headers({ 'x-forwarded-for': '1.2.3.4' });
const told = (visit: string, items: unknown, player: string | null = null) => keep(Log.parse({ visit, items }), from, player);
const app = (more: object) => [0, 'app', { app: 'ios', version: '1.0', build: '1', model: 'iPhone17,1', system: 'iOS 27.2', ...more }], half = (more: object) => [30, 'app half', { secs: 30, fps: 60, ms: 16.7, end: 20, ...more }], air = (ms: number, more = {}) => [40, 'app air', { ms, route: 'speaker', gaps: 0, ...more }];
const notes = async (visit: string) => (await rows<{ items: Note[] }>(sql`select items from logs where visit = ${visit}`)).flatMap((r) => r.items);
const count = async () => (await rows<{ n: number }>(sql`select count(*)::int as n from apps`))[0].n;
let n = 100;
const shift = async (player: number, seconds: number, ...items: unknown[][]) => {
  const visit = id(n++);
  await (await fresh_).insert(sessions).values({ playerId: id(player), visit, touch: true, seconds });
  return await told(visit, items, id(player)), visit;
};
const fresh_ = fresh();

before(async () => {
  await (await fresh_).insert(players).values([1, 2, 3, 4, 5, 6].map((n) => ({ id: id(n) })));
  await shift(1, 3600, app({}), half({}), half({ fps: 20, ms: 50, heat: 2, memory: 900, late: 3 }), half({ fps: 40, ms: 25, heat: 0, memory: 700, late: 0 }), air(100), air(300, { route: 'bluetooth', gaps: 2 }));
  await shift(2, 7200, app({ version: '1.10', build: '12' }), half({ fps: 58, saver: true }), half({ fps: 59, saver: false }), air(200));
  await shift(2, 1800, app({ version: '1.10', build: '13' }), [1, 'app crash', { kind: 'signal', name: 'SIGSEGV', place: 'tarifas+0x1', frames: ['tarifas+0x1', 'UIKit+0x2'], ran: 60, version: '1.0', build: '1' }]);
  await shift(3, 600, app({ app: 'android', version: '1.2', model: 'SM-S918B' }), half({ fps: 30, ms: 33 }), [1, 'app crash', { kind: 'memory', version: '1.1' }]);
  await told(id(n++), [app({ version: '1.10', build: '13' }), [0, 'app crash', { kind: 'signal', name: 'SIGSEGV', place: 'tarifas+0x1', ran: 2 }]]); // never got as far as a shift
});

test('by version, the newest first: who, how long, how smooth, how hot, and the wireless', async () => {
  const { versions, routes } = await apps(7, 'ios');
  assert.deepEqual(versions.map((v) => [v.version, v.builds, v.players, v.visits, v.hours, v.halves, v.fps, v.crashes]), [['1.10', ['12', '13'], 1, 3, 2.5, 2, 58.5, 1], ['1.0', ['1'], 1, 1, 1, 3, 40, 1]]);
  const [b, a] = versions;
  assert.deepEqual([a.slow!.toFixed(2), a.hot, a.memory, a.most, a.ms, a.late, a.missed, a.saver, b.saver, b.hot, b.memory], ['0.33', 0.5, 800, 900, 25, 180, null, null, 0.5, null, null]);
  assert.deepEqual([a.uses, a.air, Math.round(a.air90!), a.gaps, b.uses, b.air], [2, 200, 280, 1, 1, 200]);
  assert.deepEqual(routes.map((r) => [r.route, r.uses, r.air]), [['speaker', 2, 150], ['bluetooth', 1, 300]]);
});
test('only the app, the version and the device that were asked for, and a crash belongs to the version that crashed', async () => {
  assert.deepEqual((await apps(7)).versions.map((v) => `${v.app} ${v.version} ${v.crashes}`), ['android 1.2 0', 'android 1.1 1', 'ios 1.10 1', 'ios 1.0 1']);
  const old = await apps(7, 'ios', '1.0'), [c] = old.crashes;
  assert.deepEqual([old.versions.length, old.versions[0].crashes, old.crashes.length, c.times, c.versions, c.builds, c.name, c.place, c.frames.length, c.ran], [1, 1, 1, 1, ['1.0'], ['1'], 'SIGSEGV', 'tarifas+0x1', 2, 60]);
  const [both] = (await apps(7, 'ios')).crashes;
  assert.deepEqual([both.times, both.players, both.versions], [2, 2, ['1.10', '1.0']]);
  assert.deepEqual((await apps(7, undefined, undefined, 'SM-S918B')).versions.map((v) => v.app), ['android', 'android']);
  assert.deepEqual(await apps(7, 'mac'), { versions: [], crashes: [], places: 0, routes: [] });
  assert.deepEqual(await choices(7), [{ app: 'android', versions: ['1.2'], models: [{ model: 'SM-S918B', visits: 1 }] }, { app: 'ios', versions: ['1.10', '1.0'], models: [{ model: 'iPhone17,1', visits: 4 }] }]);
});
test('what was long ago is not in the last days', async () => {
  const visit = await shift(5, 60, app({ app: 'linux', version: '0.1' }), half({}));
  await (await fresh_).execute(sql`update apps set at = now() - interval '8 days' where visit = ${visit}`);
  assert.deepEqual([(await apps(7, 'linux')).versions.length, (await apps(14, 'linux')).versions.length], [0, 1]);
});
test('a report with bad, unknown or far too many notes keeps what is right in it, and all that is not of an app', async () => {
  const v = id(n++), was = await count();
  await told(v, [app({ version: 7 }), [1, 'app half', { fps: 'fast', memory: -1 }], [1, 'app half', null], [1, 'app mood', { is: 'good' }], [2, 'paid', { stars: 5 }], ...Array(200).fill(air(5, { who: 'Maria' }))]);
  const list = await notes(v);
  assert.deepEqual([list.length, list[0], list[1], await count()], [31, [2, 'paid', { stars: 5 }], [40, 'app air', { ms: 5, route: 'speaker', gaps: 0 }], was]);
  const none = id(n++);
  await told(none, [[1, 'app mood', {}]]);
  assert.deepEqual(await notes(none), []);
  for (const bad of [{ visit: 'x', items: [app({})] }, { visit: v, items: [] }, { visit: v, items: Array(601).fill(app({})) }, { visit: v, items: [['0', 'app', {}]] }]) assert.equal(Log.safeParse(bad).success, false);
});
test('a visit is of one version, whatever a later report says', async () => {
  const v = id(n++);
  await told(v, [app({ app: 'mac', version: '3.0' })]), await told(v, [app({ app: 'mac', version: '9.9' })]);
  assert.deepEqual((await choices(7)).find((c) => c.app === 'mac')!.versions, ['3.0']);
  await unvisit(v);
});
test('no player gets in more than a day has, and their other notes still come', async () => {
  const v = id(n++);
  await told(v, [half({})], id(6));
  await (await fresh_).execute(sql`update usage set n = 4000 where key = ${`player:${id(6)}:app`}`);
  await told(v, [half({}), [3, 'paid', null]], id(6));
  assert.deepEqual((await notes(v)).map((i) => i[1]), ['app half', 'paid']);
});
test('switched off: all of theirs goes, also of a visit without a shift, and nobody else loses anything', async () => {
  const mine = await shift(4, 60, app({ app: 'windows' }), half({})), theirs = await shift(5, 60, app({ app: 'windows' }), half({})), early = id(n++), was = await count();
  await told(early, [app({ app: 'windows' }), [0, 'app crash', { kind: 'panic' }]]);
  await unlog(id(4)), await unvisit(early), await unvisit(theirs);
  assert.deepEqual([(await notes(mine)).length, (await notes(early)).length, (await notes(theirs)).length, await count()], [0, 0, 2, was - 1]);
  await forget(id(5));
  assert.deepEqual([(await notes(theirs)).length, (await choices(30)).some((c) => /windows|linux/.test(c.app))], [0, false]);
});
test('the smoothness of the web is that of browsers: no app is in it, nor the first ones, which said 16 ms whatever it took', async () => {
  for (const build of ['app', 'trial', 'e313c7e0d']) await shift(1, 300, [0, 'open', { build, system: 'iPhone' }], [30, 'speed', { ms: 16 }]);
  assert.deepEqual((await smooth(60, 'build')).filter((r) => r.device === 'phones' && r.counted).map((r) => [r.group, r.counted]), [['e313c7e0d', 1]]);
});
test('how far a new version has got: each player counts once, with what they had last, and who was told and pressed', async () => {
  const linux = (version: string) => app({ app: 'linux', version }), when = async (visit: string, ago: string) => void (await (await fresh_).execute(sql`update apps set at = now() - ${ago}::interval where visit = ${visit}`));
  await when(await shift(1, 60, linux('0.9.0')), '50 hours'), await when(await shift(1, 60, linux('0.10.0')), '1 hour');
  await when(await shift(2, 60, linux('0.9.0'), [9, 'newer', { to: '0.10.0', at: 'menu' }], [9, 'newer', { to: '0.10.0', at: 'menu', opened: true }]), '49 hours');
  await when(await shift(2, 60, linux('0.9.0'), [9, 'newer', { to: '0.10.0', at: 'street' }]), '2 hours'), await when(await shift(3, 60, linux('0.11.0')), '3 hours'), await when(await shift(6, 60, linux('0.8.0')), '30 days');
  await told(id(n++), [linux('0.9.0'), [1, 'newer', { to: '0.10.0', at: 'menu', must: true }]]); // shut out before a first shift
  const [f, none] = await reached([{ app: 'linux', version: '0.10.0', since: Date.now() - 3 * 86400e3 }, { app: 'mac', version: '0.2.0', since: Date.now() }]);
  assert.deepEqual([f.on, f.day, f.newDay, f.week, f.newWeek, f.saw, f.pressed], [[{ version: '0.11.0', day: 1, week: 1 }, { version: '0.10.0', day: 1, week: 1 }, { version: '0.9.0', day: 1, week: 1 }], 3, 2, 3, 2, 2, 1]);
  assert.deepEqual([f.days[0].players, f.days[0].new, f.days.reduce((k, d) => k + d.new, 0)], [f.days[0].players, 0, 2]);
  assert.deepEqual([none.on, none.week, none.days, none.saw], [[], 0, [], 0]);
  assert.equal((await had()).filter((r) => r.app === 'linux').length, 3);
  await bringOut('linux', { version: '0.11.0', url: 'https://example.com/a' });
  assert.match(((await bringOut('linux', { lowest: '0.11.0' })) as { error: string }).error, /ήταν 2 παίκτες/);
});
