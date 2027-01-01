import assert from 'node:assert/strict';
import test from 'node:test';
import { chrome, closed, named, other, outside, handed, posted, said, system, tuck, untuck } from './where.js';

test('an app is called by its name on Android too, where all of them say that they are a web view', () => {
  const android = (more) => `Mozilla/5.0 (Linux; Android 14; SM-A546B Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 ${more}`;
  const apple = (more) => `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22H20 ${more}`;
  assert.deepEqual(
    [android('musical_ly_2024200030 JsSdk/1.0 AppName/musical_ly BytedanceWebview/d8a21c6'), android('Instagram 410.0.0.0 Android'), android('[FB_IAB/FB4A;FBAV/540.0.0.0;]'), android(''), apple('musical_ly_42.0.0 BytedanceWebview/d8a21c6'), apple('Version/18.7 Safari/604.1')].map(named),
    ['musical_ly', 'Instagram', 'FBAV', '; wv)', 'musical_ly', undefined],
  );
});
test('the code from a letter waits in the address, and goes along to Chrome, where it is taken', () => {
  const at = (to) => ((globalThis.location = new URL('https://www.tarifas.cab' + to)), [posted(), chrome().replace(/#.*/, '')]);
  assert.deepEqual(['/#code=AEHK-3479', '/?q=light#code=AEHK-3479', '/?code=AEHK-3479', '/#x', '/'].map(at), [
    ['AEHK-3479', 'intent://www.tarifas.cab/?code=AEHK-3479'], ['AEHK-3479', 'intent://www.tarifas.cab/?q=light&code=AEHK-3479'], ['', 'intent://www.tarifas.cab/?code=AEHK-3479'], ['', 'intent://www.tarifas.cab/'], ['', 'intent://www.tarifas.cab/'],
  ]);
});
test('a code leaves the address before others can read it there, and waits for the menu', () => {
  globalThis.history = { state: null, replaceState: (state, title, to) => (globalThis.location = new URL(to, location)) };
  for (const [from, to, code, move] of [['/?q=light#code=AEHK-3479', '/?q=light', 'AEHK-3479', ''], ['/skg#move=ABC234', '/skg', '', 'ABC234'], ['/?move=ABC234', '/', '', 'ABC234'], ['/?q=light', '/?q=light', '', '']]) {
    globalThis.location = new URL('https://www.tarifas.cab' + from);
    tuck();
    assert.deepEqual([String(location), posted(), handed()], ['https://www.tarifas.cab' + to, code, move]);
    untuck();
    assert.deepEqual([posted(), handed()], ['', '']);
  }
});
test('the way out of X and Instagram takes along what the address says, and which app it was', () => {
  globalThis.location = new URL('https://www.tarifas.cab/?sent=AB12&browser=&fbclid=x1#code=AEHK-3479');
  const at = (app) => `https://www.tarifas.cab/?sent=AB12&code=AEHK-3479&app=${app}`;
  assert.deepEqual([outside('Twitter', false), outside('Instagram', false), outside('Instagram', true)].map(({ plain, to }) => [plain, to]), [
    [at('Twitter'), 'x-safari-' + at('Twitter')],
    [at('Instagram'), 'instagram://extbrowser/?url=' + encodeURIComponent(at('Instagram'))],
    [at('Instagram'), at('Instagram').replace('https', 'intent') + '#Intent;scheme=https;package=com.android.chrome;end'],
  ]);
});
test('a pass that was bought inside an app goes along', () => {
  globalThis.location = new URL('https://www.tarifas.cab/');
  assert.equal(outside('GSA', false, 'AEHK-3479').to, 'x-safari-https://www.tarifas.cab/?code=AEHK-3479&app=GSA');
});
test('with a code for all that they have, the pass comes with the rest and not by itself', () => {
  globalThis.location = new URL('https://www.tarifas.cab/thessaloniki');
  const out = outside('Chrome', false, 'AEHK-3479'), all = out.all('K7M2PX');
  assert.deepEqual([all.to, all.name, all.code], ['x-safari-https://www.tarifas.cab/thessaloniki?move=K7M2PX&app=Chrome', out.name, 'AEHK-3479']);
});
test('whoever plays on a computer in a browser made of Chrome is told where its graphics card is switched on', () => {
  const pc = (more = '') => `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36${more}`;
  assert.deepEqual([system(pc()), system(pc(' Edg/159.0.0.0')), system(pc(' OPR/142.0.0.0')), system(pc(), {})], ['chrome', 'edge', 'opera', 'brave'].map((b) => b + '://settings/system'));
  const others = ['Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15', 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'];
  assert.deepEqual(others.map((ua) => system(ua)), ['', '', '']);
});
test('the other browsers on an iPhone have a name, Safari and those elsewhere have none', () => {
  const apple = (what) => `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${what} Mobile/15E148 Safari/604.1`;
  assert.deepEqual([...['CriOS/159.0', 'FxiOS/140.0', 'EdgiOS/143.0', 'OPT/6.0', 'Version/26.1'].map(apple), 'Mozilla/5.0 (Linux; Android 10; K) Chrome/143.0.0.0 Mobile Safari/537.36'].map(other), ['Chrome', 'Firefox', 'Edge', 'Opera', undefined, undefined]);
});
test('a closed microphone is known before anybody pays, also in a browser that does not tell', async () => {
  const seen = [await closed()];
  said(true), seen.push(await closed());
  said(false), seen.push(await closed());
  assert.deepEqual(seen, [false, true, false]);
});
