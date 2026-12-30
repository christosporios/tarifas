import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, test } from 'node:test';
import { fresh } from './fresh';

// a database of its own, in memory
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'for the tests' });
const { eq } = await import('drizzle-orm'), { db } = await import('./db'), { players, rides, saves, sessions, usage } = await import('../db/schema'), S = await import('./saves'), { forget } = await import('./play'), { prune } = await import('./kept');
type Page = InstanceType<(typeof import('../src/game/save.js'))['Save']>;
Object.assign(globalThis, { document: { hidden: false, addEventListener() {} }, addEventListener() {} });
const { Save: Client, wipe } = await import('../src/game/save.js'), { Bought } = await import('../src/game/bought.js');

before(async () => {
  await fresh();
});

const state = (money: number, done = 1, stars = [5]) => JSON.stringify({ money, done, good: done, stars });
/** A browser with its memory and its cookie, and one page of the game in it at a time. */
class Browser {
  all = new Map<string, string>(); who: string | null; page!: Page; playing = false; told: string[] = []; sent: { keys: string[]; open?: boolean }[] = []; line = true; hears = true; full = false; knows = true;
  constructor(who: string | null = randomUUID(), from?: Browser) { this.who = who; if (from) this.all = new Map(from.all); }
  use() { Object.assign(globalThis, { localStorage: { getItem: (k: string) => this.all.get(k) ?? null, setItem: (k: string, v: string) => { if (this.full) throw new Error('full'); this.all.set(k, v); }, removeItem: (k: string) => void this.all.delete(k) } }); }
  /** A new page, as src/main.js makes it. */
  async open() {
    this.use();
    this.playing = false;
    this.page = new Client({ still: () => !this.playing, onTake: (why: string) => this.told.push(why === 'save' ? 'took' : why), onMoved: () => this.told.push('gone'), onGive: (ids: string[]) => void (this.knows && this.told.push(...new Bought().given(ids))) }, async (data: object) => {
      const q = JSON.parse(JSON.stringify(data)); // as it goes over the line
      this.sent.push({ keys: Object.keys({ ...q.items, ...q.streets }), open: q.open });
      if (!this.line) throw new Error('offline');
      const s = S.Save.parse(q);
      if (!this.who && !s.v.length && !Object.values({ ...s.items, ...s.streets }).some(Boolean)) return {};
      const id = this.who ?? randomUUID(), is = await S.save(id, s); // as app/play/[what]/route.ts
      if (is.who || is.v) this.who = is.who || id;
      if (!this.hears) throw new Error('closed');
      return JSON.parse(JSON.stringify(is));
    });
    await this.page.bring();
    if (this.told.at(-1) === 'took') { const [, ...rest] = this.told.reverse(); this.told = rest.reverse(); await this.open(); this.told.push('took'); }
    return this;
  }
  async bring(o = {}) { this.use(); await this.page.bring(o); return this; }
  set(k: string, v: string | null) { v === null ? this.all.delete(k) : this.all.set(k, v); return this; }
  get money() { return JSON.parse(this.all.get('tarifas') || '{}').money ?? 0; }
}
const kept = async (who: string) => (await (await db()).select().from(saves).where(eq(saves.playerId, who)))[0];
const money = async (who: string) => JSON.parse((await kept(who))?.items.tarifas || '{}').money ?? 0;

test('what a browser has from before is taken as it is, once, and stays there as well', async () => {
  const b = new Browser().set('tarifas', state(123.45, 12)).set('tarifas-bought', '{"has":["gps"]}').set('tarifas-streets', '{"on":"AAAAA"}').set('tarifas-streets-thessaloniki', '{"on":"BBBBB"}').set('tarifas-volume', '0.4').set('tarifas-last', '{"x":1}');
  await b.open();
  const k = await kept(b.who!);
  assert.deepEqual([Object.keys(k.items).sort(), k.streets, JSON.parse(k.items.tarifas).money], [['tarifas', 'tarifas-bought'], { 'tarifas-streets': '{"on":"AAAAA"}', 'tarifas-streets-thessaloniki': '{"on":"BBBBB"}' }, 123.45]);
  assert.deepEqual([b.money, b.told, b.all.get('tarifas-last')], [123.45, [], '{"x":1}']);
  await b.set('tarifas', state(130, 13)).bring();
  assert.deepEqual([b.sent.map((s) => s.keys), await money(b.who!)], [[['tarifas', 'tarifas-bought', 'tarifas-streets', 'tarifas-streets-thessaloniki'], ['tarifas']], 130]); // only what is new
  await b.bring(), assert.equal(b.sent.length, 2, 'nothing new, nothing sent');
  await b.set('tarifas-bought', null).bring(), assert.deepEqual(Object.keys((await kept(b.who!)).items), ['tarifas'], 'what is gone there is gone here');
  await b.open(), assert.deepEqual([b.money, b.told], [130, []]);
});
test('somebody new gets no cookie and no row until they have something', async () => {
  const b = new Browser(null);
  await b.open(), await b.bring();
  assert.deepEqual([b.who, b.all.size], [null, 0]);
  b.who = randomUUID(); // they drive
  await b.set('tarifas', state(0, 0)).bring(), assert.equal(await kept(b.who), undefined);
  await b.set('tarifas', state(7.5)).bring(), assert.equal(await money(b.who), 7.5);
});
test('a browser that has forgotten everything but the cookie gets it back', async () => {
  const b = await new Browser().set('tarifas', state(80, 9)).set('tarifas-streets', '{"on":"AAAAA"}').set('tarifas-driver', 'woman').open();
  b.all.clear(), await b.open();
  assert.deepEqual([b.money, b.all.get('tarifas-streets'), b.all.get('tarifas-driver'), b.told], [80, '{"on":"AAAAA"}', 'woman', ['took']]);
  await b.set('tarifas', state(90, 10)).bring(), assert.equal(await money(b.who!), 90);
});
test('one that has lost the cookie and nothing else keeps what it has, and the number from before has nothing any more', async () => {
  const b = await new Browser().set('tarifas', state(60, 9)).open(), was = b.who!;
  const old = new Browser(was, b);
  b.who = null;
  await b.set('tarifas', state(65, 10)).open();
  assert.ok(b.who && b.who !== was);
  assert.deepEqual([b.money, b.told, await money(b.who!), await money(was)], [65, [], 65, 0]);
  await old.open(), assert.deepEqual([old.money, old.told.at(-1)], [0, 'moved'], 'a copy with the old cookie is worth nothing');
});
test('it does not matter whether a page hears the answer, or whether there is a line', async () => {
  const b = new Browser().set('tarifas', state(20));
  b.hears = false, await b.open(), assert.equal(await money(b.who = b.who!), 20);
  b.set('tarifas', state(25)), b.hears = true, await b.open(), assert.deepEqual([b.money, b.told, await money(b.who)], [25, [], 25]);
  b.line = false, await b.set('tarifas', state(30)).bring(), await b.open(), await b.set('tarifas', state(35)).bring(), await b.open(), await b.set('tarifas', state(40)).bring();
  assert.equal(await money(b.who), 25);
  b.line = true, await b.open();
  assert.deepEqual([b.money, b.told, await money(b.who)], [40, [], 40]);
  b.hears = false, await b.set('tarifas', state(45)).bring({ leaves: true }); // the last thing a page does
  b.hears = true, await b.set('tarifas', state(46)).open(), assert.deepEqual([b.money, b.told], [46, []]);
});
test('two pages in one browser go on as ever: the last one counts', async () => {
  const b = await new Browser().set('tarifas', state(10)).open(), one = b.page;
  await b.open();
  const two = b.page;
  b.use(), b.set('tarifas', state(11)), await one.bring(), b.set('tarifas', state(12)), await two.bring(), b.set('tarifas', state(13)), await one.bring();
  assert.deepEqual([await money(b.who!), one.off, two.off, b.told], [13, false, false, []]);
});
test('a copy of the memory of a browser, put back later, does not count', async () => {
  const b = await new Browser().set('tarifas', state(100, 9)).open(), copy = new Browser(b.who, b);
  await b.open(), await b.set('tarifas', state(5, 9)).bring(); // a GPS
  await copy.open();
  assert.deepEqual([copy.money, await money(b.who!), copy.told], [5, 5, ['took']]);
  assert.equal(JSON.parse(JSON.parse(copy.all.get('tarifas-before')!).items.tarifas).money, 100, 'what was there can still be found');
  await copy.set('tarifas', state(9, 10)).bring(), await b.set('tarifas', state(50, 10)).bring();
  assert.deepEqual([await money(b.who!), b.page.off], [9, true], 'and of two that go on at once only one does');
});
test('nobody is taken out of a shift for it', async () => {
  const b = await new Browser().set('tarifas', state(100, 9)).open();
  b.all.clear(), b.line = false, await b.open(), b.playing = true, b.line = true;
  await b.set('tarifas', state(3)).bring(), assert.deepEqual([b.money, b.told, b.page.off, await money(b.who!)], [3, [], true, 100]);
  await b.open(), assert.deepEqual([b.money, b.told], [100, ['took']]);
});
test('a browser that keeps nothing is left alone', async () => {
  const b = await new Browser().set('tarifas', state(100, 9)).open();
  b.all.clear(), b.full = true, await b.open(), assert.deepEqual([b.told, b.page.off], [[], true]);
});
test('money that nobody can have made does not go along, and stays where it is', async () => {
  const b = await new Browser().set('tarifas', state(1e6, 50)).open();
  assert.deepEqual([b.money, await money(b.who!)], [1e6, 500]);
  const d = await db(), [s] = await d.insert(sessions).values({ playerId: b.who! } as never).returning();
  await d.insert(rides).values(Array.from({ length: 10 }, () => ({ id: randomUUID(), sessionId: s.id, playerId: b.who!, outcome: 'paid', fare: 30, tip: 5, story: 10, cut: 5 })) as never);
  await b.set('tarifas', state(1150, 51)).bring(), assert.equal(await money(b.who!), 1150);
  await b.set('tarifas', state(9000, 52)).bring(), assert.equal(await money(b.who!), 1200);
  assert.equal((await d.select().from(usage).where(eq(usage.key, 'save:cut')))[0].n, 2);
});
test('whatever a page sends, what is not of the game is left out and the rest counts', async () => {
  const who = randomUUID(), q = S.Save.parse({ me: randomUUID(), v: [], all: true, items: { tarifas: '{"money":-5,"done":"x","stars":[9,4,"a"]}', 'tarifas-bought': 'not json', 'tarifas-tales': 'x'.repeat(50_000), 'tarifas-keys': 'no', 'tarifas-driver': 'wo\0man' }, streets: { 'tarifas-streets': '{"on":"AAAAA"}' } });
  assert.ok((await S.save(who, q)).v);
  const k = await kept(who);
  assert.deepEqual([k.items, Object.keys(k.streets)], [{ tarifas: '{"money":0,"done":0,"good":0,"stars":[4]}', 'tarifas-bought': 'not json', 'tarifas-driver': 'woman' }, ['tarifas-streets']]);
  for (const bad of [{}, { me: 'x', v: [] }, { me: randomUUID(), v: ['x'] }]) assert.ok(!S.Save.safeParse(bad).success);
});
test('everything about them goes when they say so, here and there', async () => {
  const b = await new Browser().set('tarifas', state(33)).set('tarifas-volume', '1').open(), was = b.who!;
  await (await db()).insert(players).values({ id: was }).onConflictDoNothing();
  await forget(was), b.use(), wipe();
  assert.deepEqual([await kept(was), [...b.all.keys()]], [undefined, ['tarifas-volume']]);
});
test('a second page that was open all the time does not bring back what has gone', async () => {
  const b = await new Browser().set('tarifas', state(120, 14)).open(), second = b.page;
  await (await db()).update(saves).set({ items: {}, v: randomUUID(), moved: true }).where(eq(saves.playerId, b.who!)); // it goes to another device
  await b.open(), assert.deepEqual([b.money, b.told], [0, ['moved']]);
  b.set('tarifas', state(125, 15)), b.use(), await second.bring(); // a ride is paid in the other one
  assert.deepEqual([second.off, b.told, (await kept(b.who!)).items], [true, ['moved', 'took'], {}]);
  b.told = [], await b.open(), assert.deepEqual([b.money, (await kept(b.who!)).items], [0, {}]);
});
test('what somebody had before a new game stays with us for two weeks, and the most of it', async () => {
  const b = await new Browser().set('tarifas', state(87, 12)).set('tarifas-bought', '{"has":["gps"]}').open(), had = async () => (await kept(b.who!)).before;
  await b.set('tarifas', state(90, 13)).bring(), assert.equal(await had(), null);
  await b.set('tarifas', state(0, 0)).set('tarifas-bought', null).bring();
  assert.deepEqual([(await kept(b.who!)).items, await had()], [{ tarifas: state(0, 0) }, { tarifas: state(90, 13), 'tarifas-bought': '{"has":["gps"]}' }]);
  await b.set('tarifas', state(9, 1)).bring(), await b.set('tarifas', state(0, 0)).bring(), assert.equal(JSON.parse((await had())!.tarifas).done, 13); // and again
  await b.open(), assert.deepEqual([b.money, b.told], [0, []], 'nobody gets it by themselves');
  const { at: _, ...was } = (await S.before(b.who!))!;
  assert.deepEqual([was, await S.restore(randomUUID()), await S.restore(b.who!)], [{ money: 90, done: 13 }, false, true]);
  await b.open(), assert.deepEqual([b.money, b.told, b.all.get('tarifas-bought')], [90, ['took'], '{"has":["gps"]}'], 'somebody has given it back');
  await S.restore(b.who!), await b.open(), assert.equal(b.money, 0), b.told = [];
  await (await db()).update(saves).set({ beforeAt: new Date(Date.now() - 15 * 86400e3) }), await prune(), assert.equal(await had(), null);
});
const cab = (text?: string) => JSON.parse(text || '{}');
test('what an admin gives arrives in the middle of a shift, and nothing that is earned meanwhile is lost', async () => {
  const b = await new Browser().set('tarifas', state(30, 9)).set('tarifas-bought', '{"has":["dog"],"dirt":0.1}').open(), who = b.who!, ours = async () => cab((await kept(who)).items['tarifas-bought']);
  b.playing = true;
  assert.deepEqual([await S.things(who), await S.give(who, ['gps', 'dog', 'coffee']), await S.give(who, ['gps', 'dog']), await S.things(who)], [['dog'], ['gps'], 'has', ['dog', 'gps']]);
  await b.set('tarifas', state(38, 10)).set('tarifas-bought', '{"has":["dog"],"dirt":0.5}').bring(); // it writes before it has heard of it
  assert.deepEqual([b.told, cab(b.all.get('tarifas-bought')).has, cab(b.all.get('tarifas-bought')).dirt, await money(who), await S.things(who)], [['gps'], ['dog', 'gps'], 0.5, 38, ['dog', 'gps']]);
  await b.set('tarifas', state(44, 11)).bring();
  assert.deepEqual([(await ours()).has, (await ours()).given, await money(who), b.page.off, b.told], [['dog', 'gps'], undefined, 44, false, ['gps']], 'it has arrived');
  await b.bring({ ask: true }), await b.open(), assert.deepEqual([b.money, b.told, cab(b.all.get('tarifas-bought')).has], [44, ['gps'], ['dog', 'gps']]);
  await b.set('tarifas', state(0, 0)).set('tarifas-bought', null).bring(), await b.open(), assert.deepEqual([await S.things(who), b.told], [[], ['gps']], 'a new game is without it');
});
test('it also waits for a page that does not know of it yet, or is closed, and for a browser that has forgotten everything', async () => {
  const b = await new Browser().set('tarifas', state(30, 9)).open(), who = b.who!;
  b.playing = true, b.knows = false, await S.give(who, ['gps', 'brakes']);
  for (let i = 1; i < 4; i++) await b.set('tarifas', state(30 + i, 9 + i)).set('tarifas-bought', `{"has":["tree"],"dirt":0.${i}}`).bring();
  assert.deepEqual([b.told, await money(who), await S.things(who)], [[], 33, ['tree', 'brakes', 'gps']]);
  b.knows = true, await b.open(), assert.deepEqual([b.told, b.money, cab(b.all.get('tarifas-bought')).has], [['brakes', 'gps'], 33, ['tree', 'brakes', 'gps']]);
  await S.give(who, ['lights']), b.all.clear(), b.told = [], await b.open();
  assert.deepEqual([b.told, b.money, cab(b.all.get('tarifas-bought')).has], [['took'], 33, ['tree', 'brakes', 'gps', 'lights']]);
  await b.bring({ ask: true }), assert.equal(cab((await kept(who)).items['tarifas-bought']).given, undefined);
});
test('an admin who gives something in the same moment in which a page writes', async () => {
  for (let wait = 0; wait < 150; wait += 5) {
    const b = await new Browser().set('tarifas', state(30, 9)).open(), who = b.who!;
    const given = (async () => { for (let i = 0; i < wait; i++) await null; return S.give(who, ['gps']); })(); // each time a little later, so that it once falls between its look and its writing
    await b.set('tarifas', state(40, 10)).set('tarifas-bought', '{"has":["dog"]}').bring();
    assert.deepEqual([await given, await S.things(who), await money(who), b.page.off], [['gps'], ['dog', 'gps'], 40, false], `${wait}`);
  }
});
test('nothing is given to somebody of whom we have nothing', async () => {
  const b = await new Browser().set('tarifas', state(30, 9)).open(), who = b.who!;
  assert.deepEqual([await S.give(randomUUID(), ['gps']), await S.things(randomUUID())], ['none', null]);
  await (await db()).update(saves).set({ items: {}, v: randomUUID(), moved: true }).where(eq(saves.playerId, who)); // it is on another device now
  assert.deepEqual([await S.give(who, ['gps']), await S.things(who)], ['none', null]);
});
test('a new game is one with us as well, also if the page was closed before it could say so', async () => {
  const b = await new Browser().set('tarifas', state(87, 12)).set('tarifas-bought', '{"has":["gps"]}').open();
  b.line = false, await b.set('tarifas', state(0, 0)).set('tarifas-bought', '{"has":[]}').bring({ leaves: true });
  b.line = true, await b.open();
  assert.deepEqual([b.money, b.told, await money(b.who!), JSON.parse((await kept(b.who!)).before!.tarifas).money], [0, [], 0, 87]);
});
test('a row that is gone comes back whole', async () => {
  const b = await new Browser().set('tarifas', state(33)).set('tarifas-bought', '{"has":["dog"]}').open();
  await (await db()).delete(saves);
  await b.set('tarifas', state(34)).bring();
  assert.deepEqual([await money(b.who!), Object.keys((await kept(b.who!)).items)], [34, ['tarifas', 'tarifas-bought']]);
});
test('what has come from another device is there without pressing again, if only the answer was lost', async () => {
  const { ask, take } = await import('./moves'), { Moves } = await import('../src/game/moves.js');
  const a = await new Browser().set('tarifas', state(90, 9)).open(), b = await new Browser().set('tarifas', state(15, 2)).open(), is = await ask(a.who!);
  assert.ok(is.is === 'ok');
  const over = (arrives: boolean) => new Moves(b.page, async (q: { code: string }) => { if (arrives) await take(q.code, b.who!); throw new Error('closed'); });
  b.use();
  assert.deepEqual(await over(false).take(is.code), { is: 'failed' });
  await b.set('tarifas', state(17, 3)).bring();
  assert.deepEqual([b.money, b.told, await money(b.who!)], [17, [], 17], 'it never got there, and all is as it was');
  assert.deepEqual(await over(true).take(is.code), { is: 'failed' });
  await b.bring();
  assert.deepEqual([b.money, b.told, await money(b.who!)], [90, ['took'], 90]);
  await (await b.open()).set('tarifas', state(95, 10)).bring();
  assert.deepEqual([b.money, await money(b.who!)], [95, 95], 'and what they earn from then on counts');
});
test('the cabs they own go along, and a page from before there was a garage does not lose them', async () => {
  const mine = '{"cars":["prius3"],"car":"prius3","own":["wheels:gold"],"on":{}}';
  const a = await new Browser().set('tarifas', state(80, 12)).set('tarifas-car', mine).open(), who = a.who!;
  assert.equal((await kept(who)).items['tarifas-car'], mine);
  const b = await new Browser(who).set('tarifas', state(10, 2)).open(); // the same driver, elsewhere
  assert.equal(b.all.get('tarifas-car'), mine);
  // as an old page leaves it: it has heard of the item and kept nothing of it, and has not said how many it knows
  const { n, ...mark } = JSON.parse(b.all.get('tarifas-save')!);
  assert.ok(n > 0);
  b.set('tarifas-save', JSON.stringify(mark)).set('tarifas-car', null).line = false;
  await b.open(), assert.equal((await kept(who)).items['tarifas-car'], mine); // the answer never came
  b.line = true;
  await b.open(), assert.deepEqual([b.all.get('tarifas-car'), (await kept(who)).items['tarifas-car'], b.money], [mine, mine, 80]);
  await b.set('tarifas', state(0, 0)).set('tarifas-car', null).bring();
  assert.equal((await kept(who)).items['tarifas-car'], undefined, 'a new game is without it');
});
test('a code puts its things into the cab of whoever comes with it, once for each, and also when it is marked later', async () => {
  const { give, bring } = await import('./codes'), { claim, brought } = await import('./pay'), { passes } = await import('../db/schema'), has = (b: Browser) => cab(b.all.get('tarifas-bought')).has ?? [];
  const [code] = await give({ kind: 'press', name: 'x', hours: 24, things: ['potato', 'patatoulis'] }), a = await new Browser().set('tarifas', state(30, 9)).set('tarifas-bought', '{"has":["dog","potato"]}').open(), who = a.who!;
  a.playing = true;
  assert.equal(await claim(code, who), 'ok');
  assert.deepEqual((await brought(code, who, false))!.things, ['potato', 'patatoulis']);
  await a.set('tarifas', state(31, 10)).bring(), assert.deepEqual([a.told, has(a)], [['patatoulis'], ['dog', 'potato', 'patatoulis']]);
  await a.set('tarifas', state(32, 11)).bring(), await a.set('tarifas', state(0, 0)).set('tarifas-bought', null).bring(), await a.open();
  assert.deepEqual([a.told, await S.things(who)], [['patatoulis'], []], 'a new game is without them, and they do not come twice');
  // somebody new, with nothing of theirs here before the first ride
  const b = await new Browser().open();
  b.playing = true, assert.equal(await claim(code, b.who!), 'ok');
  await b.set('tarifas', state(8, 1)).bring(), await b.set('tarifas', state(9, 2)).bring();
  assert.deepEqual([b.told, has(b), await money(b.who!)], [['potato', 'patatoulis'], ['potato', 'patatoulis'], 9]);
  // one that is marked when somebody has it already, and one that was taken back
  const [plain, gone] = await give({ kind: 'gift', name: 'y', hours: 4, n: 2 }), [p, q] = await Promise.all([plain, gone].map(async (c) => (await (await db()).select().from(passes).where(eq(passes.code, c)))[0]));
  const c = await new Browser().set('tarifas', state(5)).open(), d = await new Browser().set('tarifas', state(5)).open();
  c.playing = d.playing = true, await claim(plain, c.who!), await claim(gone, d.who!), await (await db()).update(passes).set({ refundedAt: new Date() }).where(eq(passes.id, q.id));
  await c.set('tarifas', state(6)).bring(), assert.deepEqual(c.told, []);
  assert.deepEqual([await bring([p.id], ['potato']), await bring([q.id], ['potato']), await bring(['nothing'], ['potato'])], [1, 1, 0]);
  await c.set('tarifas', state(7)).bring(), await d.set('tarifas', state(7)).bring();
  assert.deepEqual([c.told, d.told], [['potato'], []]);
  await forget(c.who!), assert.equal((await (await db()).select().from(passes).where(eq(passes.id, p.id)))[0].thingsTo, null);
});
test('what was bought for the cab goes along when a pass goes to another browser by its code, and stays where it was', async () => {
  const { give } = await import('./codes'), { claim, brought } = await import('./pay'), has = (b: Browser) => cab(b.all.get('tarifas-bought')).has ?? [];
  const [code] = await give({ kind: 'gift', name: 'x', hours: 168 }), a = await new Browser().set('tarifas', state(30, 9)).set('tarifas-bought', '{"has":["brakes","gps","potato","nuts"],"nuts":3}').open(), b = await new Browser().open();
  a.playing = b.playing = true;
  assert.equal(await claim(code, a.who!), 'ok');
  assert.equal((await brought(code, a.who!, false))!.things, undefined, 'the first who types it in brings nothing from anywhere');
  // to a phone of which we have nothing yet: it waits there for the first ride
  assert.equal(await claim(code, b.who!), 'ok');
  assert.deepEqual((await brought(code, b.who!, false))!.things, ['brakes', 'gps'], 'neither what is eaten nor what only we give');
  await b.set('tarifas', state(8, 1)).bring(), await b.set('tarifas', state(9, 2)).bring();
  assert.deepEqual([b.told, has(b), await money(b.who!), await S.things(a.who!), await money(a.who!)], [['brakes', 'gps'], ['brakes', 'gps'], 9, ['brakes', 'gps', 'potato'], 30]);
  // and back, with what was bought on the phone meanwhile
  await b.set('tarifas-bought', '{"has":["brakes","gps","dog"]}').bring();
  assert.equal(await claim(code, a.who!), 'ok');
  await a.set('tarifas', state(31, 10)).bring();
  assert.deepEqual([a.told, (await S.things(a.who!))!.toSorted(), await money(a.who!)], [['dog'], ['brakes', 'dog', 'gps', 'potato'], 31]);
});
