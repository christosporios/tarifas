import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

/** The page's line, and the sockets it opens. */
const calls = [];
class Socket {
  constructor(at) { this.at = at; this.said = []; calls.push(this); }
  send(m) { this.said.push(JSON.parse(m)); }
  close() {}
  open() { this.onopen(); }
  cut(code) { this.onclose({ code }); }
}
Object.assign(globalThis, { location: { protocol: 'https:', host: 'x' }, addEventListener() {}, document: { addEventListener() {} }, WebSocket: Socket });
mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
const { Line, identify } = await import('./line.js');
const settle = async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); };
async function up(what) {
  calls.length = 0;
  const heard = [], line = new Line((m) => heard.push(m.t), () => {}, what);
  line.known = true;
  line.join(), await settle(), calls[0].open();
  heard.length = 0;
  return { line, heard };
}

test('an app says which version it is, so that the city can refuse one that is too old, and a browser says nothing', async () => {
  for (const shell of [undefined, { app: 'mac', version: '0.2.0', model: 'Mac16,1' }]) {
    globalThis.shell = shell;
    calls.length = 0;
    const line = new Line(() => {}, () => {});
    line.known = true, line.join(), await settle(), calls[0].open();
    assert.deepEqual(calls[0].said[0].app, shell && { app: 'mac', version: '0.2.0' });
  }
  delete globalThis.shell;
});
test('each city has an address of its own, and a page that is in none calls the first', async () => {
  const { CITY } = await import('#here'), { id } = CITY;
  const at = async (...of) => { calls.length = 0; const line = new Line(() => {}, () => {}, 'listen', ...of); line.known = true, line.join(), await settle(); return calls[0].at; };
  assert.deepEqual([await at(), await at('thessaloniki')], ['wss://x/city', 'wss://x/city/thessaloniki']);
  delete CITY.id; // the panel: nobody has said yet where it is
  assert.equal(await at(), 'wss://x/city');
  CITY.id = id;
});
test('when the city has moved the page is there at once, and nobody notices', async () => {
  const { line, heard } = await up();
  calls[0].cut(1012), await settle();
  assert.equal(calls.length, 2);
  line.say({ t: 'take' }), line.say([1, 2, 3]);
  calls[1].open();
  assert.deepEqual(calls[1].said.map((m) => m.t), ['join', 'take']); // what was said on the way arrives, and where the cab was does not
  mock.timers.tick(5000);
  assert.deepEqual(heard, ['up']);
});
test('if it is not there after a moment the page says so, and goes on calling', async () => {
  const { line, heard } = await up();
  calls[0].cut(1012), await settle(), calls[1].cut(1006);
  mock.timers.tick(1400);
  assert.deepEqual(heard, []);
  mock.timers.tick(200), await settle();
  assert.deepEqual(heard, ['down']);
  line.say({ t: 'take' });
  assert.ok(calls.length > 2);
  calls.at(-1).open();
  assert.deepEqual(calls.at(-1).said.map((m) => m.t), ['join']);
});
test('who only listens goes along, and still only listens', async () => {
  const { heard } = await up('listen');
  calls[0].cut(1012), await settle(), calls[1].open();
  mock.timers.tick(5000);
  assert.deepEqual([calls[1].said.map((m) => m.t), heard], [['listen'], ['up']]);
});
/** The web, which answers when it is told to. */
function web() {
  const asks = [];
  globalThis.fetch = () => new Promise((ok, no) => asks.push({ says: (m, status = 200) => ok({ ok: status < 400, status, json: async () => m }), fails: () => no(new Error('silent')) }));
  return asks;
}
function stranger() {
  calls.length = 0;
  const heard = [], line = new Line((m) => heard.push(m.why || m.t), () => {});
  return { line, heard };
}
test('the city is called when the web has said who we are', async () => {
  const asks = web(), { line } = stranger();
  line.join(), await settle();
  assert.deepEqual([asks.length, calls.length], [1, 0]);
  asks[0].says({ paid: 'pass' }), await settle(), calls[0].open();
  assert.equal(calls[0].said[0].paid, 'pass');
  mock.timers.tick(20_000), await settle();
  assert.deepEqual([asks.length, calls.length], [1, 1]);
});
test('if the web does not answer the city is called all the same, and hears of the pass later', async () => {
  const asks = web(), { line, heard } = stranger();
  line.join(), mock.timers.tick(2400);
  assert.equal(calls.length, 0);
  mock.timers.tick(200), calls[0].open();
  assert.deepEqual([calls[0].said[0].t, calls[0].said[0].paid], ['join', undefined]);
  asks[0].fails(), await settle(), mock.timers.tick(5100);
  assert.deepEqual([asks.length, calls.length], [2, 1], 'asked again, and nobody has hung up');
  asks[1].says({ paid: 'pass' }), await settle(), mock.timers.tick(1000);
  calls[1].open();
  assert.deepEqual([calls.length, calls[1].said[0].paid, heard], [2, 'pass', ['up', 'down', 'up']]);
});
test('and whoever has none notices nothing', async () => {
  const asks = web(), { line, heard } = stranger();
  line.join(), mock.timers.tick(2600), calls[0].open();
  asks[0].says({}), await settle(), mock.timers.tick(20_000);
  assert.deepEqual([asks.length, calls.length, heard], [1, 1, ['up']]);
});
test('somebody new is sent away by the city until the web has answered', async () => {
  const asks = web(), { line } = stranger();
  line.join(), mock.timers.tick(2600), calls[0].cut(1006);
  mock.timers.tick(1000);
  assert.deepEqual([asks.length, calls.length], [1, 1], 'the same question is still on its way');
  asks[0].says({}), await settle();
  assert.equal(calls.length, 2, 'and with the answer we call at once');
});
test('a button pressed early asks at once, and the answer is used one time only', async () => {
  const asks = web(), { line } = stranger();
  identify(), asks[0].says({ paid: 'pass' }), await settle();
  line.join(), await settle(), calls[0].open();
  assert.deepEqual([asks.length, calls[0].said[0].paid], [1, 'pass']);
  line.leave(), (line.known = false), line.join();
  assert.equal(asks.length, 2);
  line.stop();
});
test('an early question that failed is asked again', async () => {
  const asks = web(), { line } = stranger();
  identify(), asks[0].fails(), await settle();
  line.join(), await settle(), mock.timers.tick(1000);
  assert.equal(asks.length, 2);
  asks[1].says({}), await settle();
  assert.equal(calls.length, 1);
});
test('a code that comes while we ask is asked about once more', async () => {
  const asks = web(), { line } = stranger();
  line.join(), line.renew();
  asks[0].says({}), await settle();
  assert.deepEqual([asks.length, calls.length], [2, 0]);
  asks[1].says({ paid: 'pass' }), await settle(), calls[0].open();
  assert.equal(calls[0].said[0].paid, 'pass');
});
test('too many new ones from one address: that is said, and nobody calls', async () => {
  const asks = web(), { line, heard } = stranger();
  line.join(), asks[0].says({}, 429), await settle(), mock.timers.tick(20_000);
  assert.deepEqual([heard, asks.length, calls.length], [['crowd'], 1, 0]);
});
test('any other cut is one', async () => {
  const { heard } = await up();
  calls[0].cut(1006);
  assert.deepEqual([heard, calls.length], [['down'], 1]);
});
test('the web says on which server of the city there is room, and there we call', async () => {
  const asks = web(), { line } = stranger();
  line.join(), asks[0].says({ room: 'athens2' }), await settle();
  assert.deepEqual([calls.length, calls[0].at, line.city], [1, 'wss://x/city/athens2', 'athens2']);
  line.leave(), (line.known = false);
});
test('from one queue into the other: out of this one first, and without its ticket', async () => {
  const { line } = await up();
  calls[0].onmessage({ data: JSON.stringify({ t: 'ticket', ticket: 'T' }) });
  line.over('athens2'), await settle();
  assert.deepEqual([calls[0].said.at(-1).t, calls.length, calls[1].at, line.ticket], ['leave', 2, 'wss://x/city/athens2', undefined]);
  line.leave();
});
test('a listener stays with the city that it was made for', async () => {
  const { line } = await up('listen');
  assert.equal(line.city, 'athens');
  line.stop();
});
test('a city with a door of its own is called there, with what the web gave us to show', async () => {
  const asks = web(), { line } = stranger();
  line.join(), await settle();
  asks[0].says({ doors: { athens: 'athens.city.x' }, me: 'a b.c' }), await settle();
  assert.equal(line.ws.at, 'wss://athens.city.x/city?who=a%20b.c');
  const first = line.ws;
  first.open(), first.cut(1012), await settle(); // and again after it has moved
  assert.deepEqual([line.ws !== first, line.ws.at], [true, 'wss://athens.city.x/city?who=a%20b.c']);
  line.stop();
});
test('two calls there that do not get through, one of them only silent, and we go by the front as before, for five minutes', async () => {
  const asks = web(), { line } = stranger();
  line.join(), await settle();
  asks[0].says({ doors: { athens: 'athens.city.x' }, me: 'me' }), await settle();
  line.ws.cut(1006), await settle(); // refused
  mock.timers.tick(1000), await settle();
  assert.equal(line.ws.at, 'wss://athens.city.x/city?who=me');
  mock.timers.tick(4000), await settle(); // nobody answers, and nothing says so
  mock.timers.tick(1000), await settle();
  assert.equal(line.ws.at, 'wss://x/city');
  line.ws.open(), line.ws.cut(1012), await settle();
  assert.equal(line.ws.at, 'wss://x/city'); // still
  line.stop();
});
test('a city without one is called by the front, also when another one has it', async () => {
  const asks = web(), { line } = stranger();
  line.join(), await settle();
  asks[0].says({ doors: { athens2: 'athens2.city.x' }, me: 'me' }), await settle();
  assert.equal(line.ws.at, 'wss://x/city');
  line.stop();
});
test('a line of the panel says that it is somebody of its own, and asks for another word once that one is no good any more', async () => {
  const asks = web(), { line } = stranger(), words = ['one', 'two'];
  line.asks = async () => ({ badge: words.shift() });
  line.join(), await settle();
  assert.deepEqual([asks.length, line.ws.at], [0, 'wss://x/city?who=one']);
  line.ws.open(), line.ws.cut(1012), await settle();
  assert.equal(line.ws.at, 'wss://x/city?who=one', 'a new city server knows it as well');
  for (let i = 0; i < 3; i++) line.ws.cut(1006), mock.timers.tick(6000), await settle();
  assert.equal(line.ws.at, 'wss://x/city?who=two');
  line.stop();
});
