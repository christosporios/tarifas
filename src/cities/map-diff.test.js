import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compare, joined, svg, told } from '../../tools/map-diff.mjs';

const street = (a, b, flat, { name = 1, one = 0, hw = 40, lanes = 1 } = {}) => [a, b, 2, name, one, hw, 50, 1, lanes, flat, 20, 0, 0];
const names = [['', ''], ['Σόλωνος', 'Solonos'], ['Σίνα', 'Sina']];
const map = (edges, nodes = [[0, 0], [1000, 0], [2000, 0]], places = {}) => joined([{ graph: { names, nodes, edges }, places, stops: [] }]);
const said = (d) => d.streets.map((s) => [s.what, s.name, Math.round(s.metres)]);

test('a new junction in a street that stays where it is changes nothing', () => {
  const d = compare(map([street(0, 2, [0, 0, 1000, 0, 2000, 0])]), map([street(0, 1, [0, 0, 1000, 0]), street(1, 2, [1000, 0, 2000, 0])]));
  assert.deepEqual(said(d), []);
});
test('streets that come, go, turn round and move are told apart, whichever end they are written down from', () => {
  const was = map([street(0, 1, [0, 0, 1000, 0], { one: 1 }), street(1, 2, [1000, 0, 2000, 0], { name: 2 })]);
  assert.deepEqual(said(compare(was, map([street(1, 0, [1000, 0, 0, 0], { one: 1 }), was.edges[1]]))), [['one-way the other way round', 'Σόλωνος', 100]]);
  assert.deepEqual(said(compare(was, map([street(0, 1, [0, 30, 1000, 30], { one: 1 }), was.edges[1]]))), [['moved', 'Σόλωνος', 100]]);
  assert.deepEqual(said(compare(was, map([street(1, 0, [1000, 30, 0, 30], { one: 1 }), was.edges[1]]))).map(([what]) => what).sort(), ['moved', 'one-way the other way round']);
  assert.deepEqual(said(compare(was, map([was.edges[0], street(1, 2, [1000, 0, 1000, 500], { name: 2 })]))), [['gone', 'Σίνα', 100], ['new', 'Σίνα', 50]]);
  assert.deepEqual(said(compare(was, map([street(0, 1, [0, 0, 1000, 0], { hw: 50, lanes: 2 }), was.edges[1]]))).map(([what]) => what).sort(), ['lanes 1 → 2', 'two-way now', 'wider']);
});
test('lights and places have names, a light that moves a little is the same one, and what is written is Markdown', () => {
  const edges = [street(0, 1, [0, 0, 1000, 0]), street(1, 2, [1000, 0, 2000, 0], { name: 2 })], church = (name) => ({ churches: [[0, 0, 9, name]] });
  const d = compare(map(edges, [[0, 0, 7, 1], [1000, 0], [2000, 0]], church('Άγιος')), map(edges, [[20, 0, 7, 1], [1000, 0, 8, 1], [2000, 0]], church('Α[γ]ία')));
  assert.deepEqual([d.lights.new.map((l) => l.name), d.lights.gone], [['Σίνα × Σόλωνος'], []]);
  const text = told('patra', d, { squares: [[1, 2]], others: [] });
  assert.match(text, /New lights: 1\*\*\n\n- Σίνα × Σόλωνος \(100, 0\)/);
  assert.match(text, /- Α\\\[γ\\\]ία \(church\)/);
  assert.match(svg(d, [[1, 2]], { x0: 0, z0: 0 }), /^<svg [^]*<circle [^]*<\/svg>\n$/);
});
