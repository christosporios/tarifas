// Everybody's first ride in London: short, and to somewhere that people come to see.
import assert from 'node:assert/strict';
import { test } from 'node:test';
globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { CITY, ROADS } = await import('#here'), { everything } = await import('../../../tools/dividers.mjs'), { Fares } = await import('../../game/fares.js'), { Way } = await import('../../game/way.js');

test('whoever has driven for long elsewhere is not sent across all of London at once', { skip: CITY.id !== 'london' }, () => {
  const nav = everything(), known = nav.places.famous.map((f) => [f[0], f[1], f[2] / 10, f[3] / 10]), ways = new Way(nav, known), famous = new Set(known.map((k) => k[1]));
  const driver = (shift, x, z, h) => Object.assign(Object.create(Fares.prototype), { good: 60, done: 60, shift, t: 100, lately: [], outside: 0, known, ways, p: { voice: 'sloane' }, tourist: true, g: { car: { x, z, h, v: 0 }, nav, clock: { hour: 13 }, sound: { recorded: () => true, learn() {} } } });
  const go = (shift) => ROADS.spawns.flatMap(([, x, z]) => [1.57, -1.57].map((h) => [x, z, h])).flatMap(([x, z, h]) => Array.from({ length: 20 }, () => { const f = driver(shift, x, z, h), to = f.destination(); return { to, far: Math.hypot(to.x - x, to.z - z), road: ways.plan(f.g.car, to)?.dist ?? Infinity }; }));
  const first = go(0), later = go(1), half = (l, k) => l.map((q) => q[k]).sort((a, b) => a - b)[l.length >> 1];
  for (const { to, far } of first) assert.ok(famous.has(to.en), to.en), assert.ok(far < CITY.tour * 1.61, `${to.en}: ${far}`);
  assert.ok(half(first, 'road') < 3200, `${half(first, 'road')}`), assert.ok(half(later, 'road') > half(first, 'road') * 1.3, `${half(later, 'road')}`);
  assert.ok(new Set(first.map((q) => q.to.en)).size >= 7, `${[...new Set(first.map((q) => q.to.en))]}`);
});
