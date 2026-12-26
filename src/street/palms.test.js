import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, location: { search: '' }, document: { body: { classList: { add() {} } }, createElement: () => ({ getContext: nothing, style: {} }), addEventListener() {} } });
const { palmModel, Palms } = await import('./palms.js'), { skinned, unpack } = await import('../cab/flesh.js');

/** Us at 0, 0 on the way to +x, among the cars of others. near: other players' cabs. */
function street(near, cars = []) {
  const things = { put: (name, x, y, z) => ({ name, x, y, z }), follow() {}, drop: () => things.dropped++, matrix: (it, m) => (it.m = m.clone()), dropped: 0 }, honks = [];
  const st = { t: 100, things, g: { car: { x: 0, z: 0, h: 0 }, traffic: { cars, onHonk: (c) => honks.push(c) }, others: { near } } }, P = new Palms(st);
  return { st, P, things, honks, go: (secs) => { for (let t = 0; t < secs - 1e-6; t += 0.05) (st.t += 0.05), P.update(0.05); } };
}

test('another player shows it at once, but not again and again', () => {
  const cab = { x: 20, z: 0, h: 0, taxi: true, licence: 7 }, s = street([cab]);
  s.P.show(cab), s.P.show(cab);
  assert.equal(s.P.arms.size, 1);
  s.go(2), s.P.show(cab);
  assert.deepEqual([s.P.arms.size, s.things.dropped, cab.stands], [0, 1, null]);
  s.go(4), s.P.show(cab);
  assert.equal(s.P.arms.size, 1);
  s.st.g.others.near.length = 0, s.go(0.1);
  assert.equal(s.P.arms.size, 0, 'gone with the cab');
});
test('it is out of the left window, and turned towards us', () => {
  const cab = { x: 20, z: 0, h: 0, taxi: true }, s = street([cab]);
  s.P.show(cab), cab.stands.identity(), s.go(0.8);
  const { elements: e } = s.P.arms.get(cab).it.m;
  assert.ok(e[13] > 0.5 && e[14] < -0.7, `${e.slice(12, 15)}`);
  assert.ok(e[0] < 0, 'the palm looks back at us');
});
test('one from far away is not shown', () => {
  const cab = { x: 200, z: 0, h: 0, taxi: true }, s = street([cab]);
  s.P.show(cab);
  assert.equal(s.P.arms.size, 0);
});
test('nobody in the traffic answers', () => {
  const s = street([], [{ x: 12, z: 1, h: 0, kind: 0, look: 5 }]);
  s.go(5);
  assert.deepEqual([s.P.arms.size, s.honks.length], [0, 0]);
});
test('the arm stands upright with its fingers apart, and is not too much to draw', () => {
  const b = readFileSync(new URL('../cab/hand/shape.bin', import.meta.url)), plain = unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), g = palmModel({ plain: skinned(plain), rest: plain.rest }), p = g.attributes.position;
  assert.ok(g.index.count / 3 < 4500, `${g.index.count / 3} triangles`);
  assert.ok(p.array.every(Number.isFinite) && g.boundingBox.max.y > 0.45 && g.boundingBox.max.y < 0.55, `${g.boundingBox.max.y} m`);
  // cut through above the little finger: three more with nothing between them, and the thumb stands off to the side
  const across = Array.from({ length: p.count }, (_, i) => i).filter((i) => Math.abs(p.getY(i) - 0.47) < 0.005).map((i) => p.getZ(i)).sort((a, b) => a - b), gaps = across.filter((z, i) => z - across[i - 1] > 0.008);
  assert.equal(gaps.length, 2, `${gaps}`);
  assert.ok(g.boundingBox.max.z > across.at(-1) + 0.03);
});
