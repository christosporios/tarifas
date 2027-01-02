// The places that every driver there knows.
import assert from 'node:assert/strict';
import { test } from 'node:test';

Object.assign(globalThis, { location: new URL('http://localhost/?q=light'), matchMedia: () => ({ matches: false }), localStorage: { getItem: () => null, setItem() {} } });
const { amiss } = await import('../../../tools/insiders.mjs'), { BANS } = await import('./bans.js');

test('each has a name of its own, a door by its stop, and a way there and back that keeps to the signs', () => assert.deepEqual(amiss(BANS), { wrong: [], many: 87 }));
