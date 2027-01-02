// Where one sees into a tram (room.js): through every window and door, and as far as the part goes that the window belongs to.
import assert from 'node:assert/strict';
import { test } from 'node:test';

Object.assign(globalThis, { location: { search: '?q=high' }, matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: () => null, setItem() {} }, document: { createElement: () => ({ getContext: () => null }) } });
const { build } = await import('./trams.js');
const { ROOM } = await import('../world/build.js');
const { PARTS } = await import('../game/tram.js');

for (const kind of ['sirio', 'citadis']) test(`windows of the ${kind}`, () => {
  const { info, position, skinIndex } = build(kind, 'Σύνταγμα', { at: () => [0, 0], cell: () => [[0, 0], [1, 0], [1, 1], [0, 1]] }).attributes, seeds = new Set();
  for (let i = 0; i < info.count; i++) {
    if (info.getZ(i) !== ROOM) continue;
    const bone = skinIndex.getX(i), part = bone < 5 ? bone : (bone - 5) >> 2, front = info.getX(i), back = info.getY(i), half = PARTS[part] / 2;
    assert.ok(front <= half && back >= -half && front - back > 3, `part ${part}: ${back} to ${front}`);
    assert.ok(Math.abs(position.getZ(i)) > 1.17, 'outside the wall that is drawn behind it');
    assert.ok(Math.abs(front * 100 - Math.round(front * 100)) < 1e-3, 'a whole number, which tells who is in it');
    seeds.add(part + ':' + front.toFixed(2));
  }
  assert.equal(seeds.size, PARTS.length);
});
