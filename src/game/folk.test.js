import assert from 'node:assert/strict';
import fs from 'node:fs';
import { before, test } from 'node:test';
import { FOLK, SHIRT, one } from './folk.js';

// what the modules want of a browser before they load
const G = globalThis;
G.location ??= new URL('http://localhost/?q=light');
G.localStorage ??= { getItem: () => null, setItem() {} };
G.matchMedia ??= () => ({ matches: false, addEventListener() {} });
G.document ??= { createElement: () => ({ style: {}, getContext: () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ data: new Uint8ClampedArray(4 << 16), addColorStop() {} })), set: (t, k, v) => ((t[k] = v), true) }) }) };

let folk, character;
before(async () => { ({ folk } = await import('../actors/people.js')), ({ character } = await import('../cab/passenger.js')); });

test('a follower looks like the picture they chose, in every season, with their name on a T-shirt', () => {
  FOLK.forEach((f, i) => {
    assert.ok(fs.existsSync(`public/photo/folk/${i}.webp`), `${f.is} has no picture: node tools/portraits.mjs folk`);
    const look = folk(i, 'maria_k'), is = character(look, true);
    assert.deepEqual(character(look, false), is, 'the same face in summer');
    assert.deepEqual([is.wear, is.scarf, look.name, look.kind[3]], ['tee', null, 'maria_k', SHIRT]);
  });
});
test('what a page says about it may be anything', () => {
  assert.deepEqual([2, 99, -1, 1.5, '3', null, undefined].map(one), [2, 0, 0, 0, 0, 0, 0]);
});
