// The page on which the first ride is only tried: nothing of it stays, and nothing goes out but the talk.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { depart, remember } from './cities/signs.js';
import { Memory, trying } from './trying.js';

const ID = /~[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/;
function page() {
  const went = [], has = new Map([['tarifas', 'mine'], ['tarifas-graphics', 'high']]), store = { getItem: (k) => has.get(k) ?? null, setItem: (k, v) => void has.set(k, v), removeItem: (k) => void has.delete(k) };
  const w = { location: new URL('https://game.example/?try=x'), navigator: { sendBeacon: () => assert.fail('it was sent') }, localStorage: store, sessionStorage: store, fetch: async (to, how) => (went.push([String(to), how?.headers?.['x-try']]), new Response('{"n":70}')) };
  trying('pass.signed', w);
  return { w, went, has, ask: (to, how) => w.fetch(to, how).then(async (r) => [r.status, await r.json()]) };
}
test('it knows nothing of who opens it, but for the picture they have chosen, and leaves theirs as it is', () => {
  const { w, has } = page();
  assert.deepEqual([w.localStorage.getItem('tarifas'), w.sessionStorage.getItem('tarifas'), w.localStorage.getItem('tarifas-graphics'), w.sessionStorage.getItem('tarifas-graphics')], [null, null, 'high', null]);
  w.localStorage.setItem('tarifas', 5), w.localStorage.setItem('tarifas-graphics', 'low');
  assert.deepEqual([w.localStorage.getItem('tarifas'), w.localStorage.length, w.localStorage.key(0), has.get('tarifas'), has.get('tarifas-graphics')], ['5', 1, 'tarifas', 'mine', 'low']);
  w.localStorage.removeItem('tarifas');
  assert.equal(w.localStorage.getItem('tarifas'), null);
  assert.equal(new Memory(undefined).getItem('tarifas-graphics'), null);
});
test('no shift is written down, nobody pays, and the talk says where it comes from', async () => {
  const { w, went, ask } = page(), post = { method: 'POST', headers: { a: 'b' } };
  const [status, start] = await ask('play/start', post);
  assert.deepEqual([status, start.tutorial, start.drivers, start.session.length], [200, 'on', 70, 36]);
  assert.deepEqual([await ask('play/save', post), await ask('/play/beat', post), (await ask('pay/start', post))[0], (await ask('/talk/join', post))[0], (await ask('talk/keys', post))[0], await ask('/updates', post)], [[200, { off: true }], [200, { off: true }], 403, 403, 403, [200, {}]]);
  assert.equal(w.navigator.sendBeacon('play/ride'), true);
  assert.deepEqual(went, [['/live', undefined]], 'and of all that nothing went out');
  await ask('talk/turn', post), await ask('talk/status'), await ask('prompts?city=athens'), await ask('https://voice.example/talk/x', post);
  const [turn, look, prompts, voice] = went.slice(1).map(([, pass]) => pass);
  assert.ok(turn.startsWith('pass.signed~') && ID.test(turn) && look === turn);
  assert.deepEqual([prompts, voice], [undefined, undefined], 'the pass is for nobody else');
});
test('nor does the page remember in which city it was', () => {
  globalThis.document = { cookie: 'tarifas_city=thessaloniki' }, globalThis.trying = true;
  remember('athens'), depart('athens', 'thessaloniki');
  assert.equal(document.cookie, 'tarifas_city=thessaloniki');
  delete globalThis.trying;
  remember('athens');
  assert.match(document.cookie, /^tarifas_city=athens;/);
});
test('with the passenger of an advertiser it is somebody who has driven before, and only our server says whose passenger that is', async () => {
  const went = [], store = { getItem: () => null, setItem: () => assert.fail('it was kept') };
  const open = (answer) => {
    const w = { location: new URL('https://game.example/?try=x&guest=kyrios'), navigator: {}, localStorage: store, sessionStorage: store, fetch: async (to) => (went.push(String(to)), answer()) };
    trying('pass.signed', w, 'kyrios');
    return w;
  };
  const start = async (w) => (await w.fetch('play/start', { method: 'POST' })).json(), w = open(() => new Response('[{"guest":"kyrios"}]')), is = await start(w);
  assert.deepEqual([is.sponsors, is.tutorial, JSON.parse(w.localStorage.getItem('tarifas')).done > 0], [[{ guest: 'kyrios' }], undefined, true]);
  assert.deepEqual(went, ['/admin/try?guest=kyrios']);
  assert.deepEqual((await start(open(() => new Response(null, { status: 401 })))).sponsors, [], 'for whoever is not in the panel nobody comes');
});
