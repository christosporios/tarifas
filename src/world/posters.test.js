import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { ALL, MOST, PARTS, POSTERS, QUARTERS, SHELTERS, SOUTHERN, STEP, hang, quarter, shown, spread } from './posters.js';

const OWN = POSTERS.filter((p) => !p.share).map((p) => p.id), at = (on, n, side = 0, where = 0) => { const h = hang(on); return h.layers[shown(n, side, where, h)]; };
test('every advert gets its share of the panels, on either side, and no shelter shows the same one twice', () => {
  for (const on of [OWN, OWN.slice(3), [...OWN, 'a1'], [...OWN, 'a1', 'a2'], ['a1', 'a2', 'a3'], ['a1', 'a2']]) {
    const turns = on.filter((id) => id !== 'tzogo').sort();
    for (const side of [0, 1]) {
      const n = {};
      for (let s = 0; s < 917; s++) n[at(on, s, side)] = (n[at(on, s, side)] || 0) + 1;
      assert.deepEqual(Object.keys(n).sort(), turns);
      assert.ok(Math.max(...Object.values(n)) - Math.min(...Object.values(n)) <= 1);
    }
    for (let s = 0; s < 917; s++) assert.notEqual(at(on, s, 0), at(on, s, 1));
  }
});
test('Syntagma has the government and Exarchia their drink, for as long as they are on', () => {
  assert.deepEqual([quarter(76, 20, 0), quarter(60, -1000, 1), quarter(60, -600, 0), quarter(60, -600, 1), quarter(2000, 0, 0)], [1, 2, 2, 0, 0]);
  for (let s = 0; s < 40; s++) assert.deepEqual([at(OWN, s, 0, 1), at(OWN, s, 1, 2)], ['tzogo', 'exarchiada']);
  const without = OWN.filter((id) => id !== 'tzogo' && id !== 'exarchiada');
  for (const where of [1, 2]) assert.equal(new Set([...Array(40).keys()].map((s) => at(without, s, 0, where))).size, 10);
});
test('an empty panel, a single advert, and more of them than there is room for', () => {
  assert.deepEqual([at([], 5), at([], 5, 1), at([], 5, 0, 1), at([], 5, 1, 2)], ['', '', '', '']);
  assert.deepEqual([at(['tzogo'], 5), at(['tzogo'], 5, 1, 1), at(['a1'], 7, 1)], ['tzogo', 'tzogo', 'a1']);
  assert.equal(hang([...OWN, ...Array(30).keys()]).layers.length, MOST);
});
test('a percentage of the shelters is that many of them, on both sides, all over the city, and the others take turns at the rest', () => {
  const on = [...OWN, 'a1', 'a2'], parts = { a1: 20, sheep: 40, tzogo: 5 }, h = hang(on, parts), n = spread(on, parts);
  for (const [id, pc] of Object.entries(parts)) assert.ok(Math.abs(n[id] - (ALL * pc) / 100) < 3, `${id} ${n[id]}`);
  const mine = [...Array(SHELTERS).keys()].filter((s) => h.layers[shown(s, 0, 0, h)] === 'a1');
  for (const s of mine) for (const where of [0, 1, 2]) assert.equal(h.layers[shown(s, 1, where, h)], 'a1');
  for (let s = 0; s + 50 <= SHELTERS; s += 50) assert.ok(Math.abs(mine.filter((x) => x >= s && x < s + 50).length - 10) <= 3); // along every street
  const others = on.filter((id) => !parts[id] && id !== 'exarchiada').map((id) => n[id]);
  assert.ok(Math.max(...others) - Math.min(...others) < 25, String(others));
  assert.deepEqual([h.syntagma, spread(on, { a1: 100 }).sheep], [-1, 0]);
  for (const p of [{}, parts, { a1: 100 }]) assert.equal(Object.values(spread(on, p)).reduce((x, y) => x + y), ALL); // together as many as there are
});
test('without anybody to take the rest, those with a percentage share it', () => {
  const n = spread(['a1', 'a2'], { a1: 10, a2: 30 });
  assert.ok(n.a1 + n.a2 === ALL && Math.abs(n.a1 - ALL / 4) <= 3, String([n.a1, n.a2]));
  assert.deepEqual([spread(['a1'], {}), spread([], {})], [{ a1: ALL }, {}]);
});
test('in the southern suburbs a percentage is as much as in the centre', () => {
  const [from, many] = SOUTHERN, on = [...OWN, 'a1'], far = [...Array(many).keys()].map((i) => from + i);
  for (let a = 0; a < 60; a += 4) for (let pc = 1; a + pc <= 100; pc += 3) {
    const h = hang(on, { sheep: a, a1: pc }), n = far.filter((s) => h.layers[shown(s, 0, 0, h)] === 'a1').length;
    assert.ok(Math.abs((n / many) * 100 - pc) < 0.5, `${pc} % after ${a} %: ${n} of ${many}`);
  }
});
const RARE = Object.keys(PARTS), NUMBERS = [...Array(ALL).keys()].map((i) => (i < SHELTERS ? i : SOUTHERN[0] + i - SHELTERS)), all = [...OWN, ...RARE];
const street = (on, parts) => { const h = hang(on, parts); return NUMBERS.flatMap((s) => [0, 1].map((side) => h.layers[shown(s, side, QUARTERS.get(s)?.[side] || 0, h)])); };
test("one of the game's own that comes with a percentage hangs at so few shelters, and takes nobody else's place", () => {
  assert.deepEqual(PARTS, { opencouncil: 3 });
  assert.equal(spread(all, PARTS).opencouncil, 51);
  for (const [on, parts] of [[OWN, {}], [[...OWN, 'a1'], {}], [[...OWN, 'a1', 'a2'], { a1: 20, metro: 10 }]]) {
    const was = street(on, parts), is = street([...on, ...RARE], { ...parts, ...PARTS });
    is.forEach((id, i) => RARE.includes(id) ? assert.ok(!parts[was[i]]) : assert.equal(id, was[i]));
  }
  const sold = { a1: 60, a2: 40 };
  assert.deepEqual(street([...OWN, 'a1', 'a2', ...RARE], { ...sold, ...PARTS }), street([...OWN, 'a1', 'a2'], sold));
});
test('the shader finds the same advert as `shown`', () => {
  const text = fs.readFileSync(new URL('./materials.js', import.meta.url), 'utf8'), from = text.indexOf('ivec3 c = ivec3(tint.rgb'), glsl = text.slice(from, text.indexOf('vTint = vec3(1.);', from));
  // the few words of GLSL in those lines, in JavaScript: whole numbers divide without a rest there
  const js = glsl.replace('ivec3(tint.rgb * 255. + .5)', 'tint').replace('((turns + 1) / 2)', '((turns + 1) >> 1)').replace('${STEP}', STEP).replace('${SHELTERS}', SHELTERS).replace(/\b(ivec3|int|float) (?=\w+ =)/g, 'let ').replace(/\b(int|float)\(/g, 'Number(');
  const shader = new Function('tint', 'uAds', 'uCut', `let vAd; ${js} return vAd;`);
  for (const [on, parts] of [[all, PARTS], [[...OWN, 'a1', ...RARE], { a1: 20, ...PARTS }], [OWN, {}]]) {
    const h = hang(on, parts), uCut = Array.from({ length: MOST }, (_, l) => h.cut[l] || 0);
    for (const s of NUMBERS) for (const side of [0, 1]) for (const where of [0, 1, 2]) assert.equal(shader({ r: where | (side << 4), g: s >> 8, b: s & 255 }, { x: h.turns, y: h.syntagma, z: h.exarchia }, uCut), shown(s, side, where, h));
  }
});
/** Where the shelters of a map stand, by their number. */
function onMap(map) {
  const dir = new URL(`../../public/${map}/c/`, import.meta.url), found = new Map();
  for (const f of fs.readdirSync(dir)) {
    const text = fs.readFileSync(new URL(f, dir)), n = text.readUInt32LE(0), { halts } = JSON.parse(text.subarray(4, 4 + n)).d ?? JSON.parse(text.subarray(4, 4 + n)), [i, j] = f.match(/\d+/g).map(Number);
    for (const [x, z, , s] of halts || []) if (s >= 0) found.set(s, [X0 + i * CHUNK + x / 50, Z0 + j * CHUNK + z / 50]);
  }
  return found;
}
test('the shelters are those of the map', () => {
  const found = onMap('map'), south = onMap('south'), quarters = (l) => [...l].map(([s, [x, z]]) => [s, [0, 1].map((side) => quarter(x, z, side))]);
  assert.equal(found.size, SHELTERS);
  assert.deepEqual([Math.min(...south.keys()), Math.max(...south.keys()) - SOUTHERN[0] + 1, south.size, quarters(south).some(([, q]) => q[0] || q[1])], [...SOUTHERN, SOUTHERN[1], false]);
  assert.equal(new Set([...found.keys()].map((s) => (s * STEP) % SHELTERS)).size, SHELTERS);
  assert.deepEqual(quarters(found).filter(([, q]) => q[0] || q[1]).sort((a, b) => a[0] - b[0]), [...QUARTERS].sort((a, b) => a[0] - b[0]));
});
test('those few are here and there, not next to each other', () => {
  const h = hang(all, PARTS), at = ['map', 'south'].flatMap((map) => [...onMap(map)].filter(([s]) => h.layers[shown(s, 0, 0, h)] === 'opencouncil').map(([, at]) => at));
  assert.equal(at.length, 51);
  at.forEach((a, i) => at.slice(0, i).forEach((b) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 250, `${a} ${b}`)));
  for (const n of [at.filter(([x]) => x < 0).length, at.filter(([, z]) => z < 0).length]) assert.ok(n > 15 && n < 36, String(n));
});
