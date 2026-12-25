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
const { Line } = await import('./line.js');
const settle = async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); };
async function up(what) {
  calls.length = 0;
  const heard = [], line = new Line((m) => heard.push(m.t), () => {}, what);
  line.known = true;
  line.join(), await settle(), calls[0].open();
  heard.length = 0;
  return { line, heard };
}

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
test('any other cut is one', async () => {
  const { heard } = await up();
  calls[0].cut(1006);
  assert.deepEqual([heard, calls.length], [['down'], 1]);
});
