import assert from 'node:assert/strict';
import test from 'node:test';
import { chrome, named, posted, system } from './where.js';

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
test('whoever plays on a computer in a browser made of Chrome is told where its graphics card is switched on', () => {
  const pc = (more = '') => `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36${more}`;
  assert.deepEqual([system(pc()), system(pc(' Edg/159.0.0.0')), system(pc(' OPR/142.0.0.0')), system(pc(), {})], ['chrome', 'edge', 'opera', 'brave'].map((b) => b + '://settings/system'));
  const others = ['Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15', 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'];
  assert.deepEqual(others.map((ua) => system(ua)), ['', '', '']);
});
