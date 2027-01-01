// Streets lie level from one side to the other (tools/camber.mjs), roads through a hill run straight (tools/tunnels.mjs), and no column of a famous building stands in a street.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { leans } from '../../tools/camber.mjs';
import { CENTRE, central, makeHeight, SOUTH } from '../../tools/geo.mjs';
import { readHeights } from '../../tools/gentle.mjs';
import { bores, straight } from '../../tools/tunnels.mjs';
import { inCity, inPublic, whole } from '../../tools/whole.mjs';
import { liftAt, onStreet } from '../game/decks.js';
import { Nav } from '../game/nav.js';

// what lies round Athens has ground of its own, and was not laid level
const OLD = JSON.parse(readFileSync(inPublic('attica/graph.json'), 'utf8')).after[2];
const { graph, places } = whole(), nav = new Nav().read(graph, places), [centre, south] = [['map', CENTRE], ['south', SOUTH]].map(([name, of]) => makeHeight(readHeights(inPublic(`${name}/height.bin`)), of)), H = (x, z) => (central(x, z) ? centre : south)(x, z);
const named = (name) => nav.edges.filter((e) => e.cls < 5 && nav.names[e.name]?.[0] === name);
/** Which part of these streets leans more than that. */
const share = (streets, most) => { let n = 0, over = 0; for (const e of streets) for (let s = 5; s < e.len; s += 10) n++, (over += Math.abs(leans(nav, H, e, s)) > most); return over / n; };

test('streets do not lean as the hill does on which they lie: node tools/camber.mjs', () => {
  const main = share(nav.edges.filter((e) => e.i < OLD && e.cls <= 3), 0.06), small = share(nav.edges.filter((e) => e.i < OLD && e.cls > 3 && e.cls < 6), 0.06), coast = share(named('Ακτή Θεμιστοκλέους'), 0.1);
  assert.ok(main < 0.04, `${(main * 100).toFixed(1)} % of the main streets lean more than 6 %: it was 13 before`);
  assert.ok(small < 0.1, `${(small * 100).toFixed(1)} % of the small ones: it was 18`);
  assert.ok(coast < 0.35, `${(coast * 100).toFixed(1)} % of Ακτή Θεμιστοκλέους lean more than 10 %: it was 77`);
});
test('the ring road goes through the hills of Κερατσίνι and Δραπετσώνα, not over them: node tools/tunnels.mjs', () => {
  const list = bores(nav);
  assert.equal(list.length, 4);
  for (const [e, up] of straight(nav, H, list)) up.forEach((v, k) => assert.ok(Math.abs(liftAt(e, (k / (up.length - 1)) * e.len) - v) < 0.1, `${e.i}, ${k * 5} m along it: ${v}`));
  for (const { all, ends } of list) for (const { e, begins } of all) for (let s = 0; s + 20 < e.len; s += 10) {
    if (begins + s < Math.min(...ends) || begins + s + 20 > Math.max(...ends)) continue;
    const y = (d) => H(...nav.at(e, d)) + liftAt(e, d);
    assert.ok(Math.abs(y(s + 20) - y(s)) / 20 < 0.05, `${e.i} climbs ${(((y(s + 20) - y(s)) / 20) * 100).toFixed(0)} % at ${s} m`);
  }
});
test('no column or mast of a famous building stands in a street', () => {
  const wrong = [];
  for (const f of [inPublic('map/landmarks.json'), inPublic('south/landmarks.json'), inCity('more.json'), inCity('more-south.json'), inCity('more-dytika.json'), inCity('more-attica.json')]) for (const l of JSON.parse(readFileSync(f, 'utf8'))) for (const [from, to, shape, , , , , , rings] of l.parts) {
    if (shape === 9 || from > 200 || to < 200) continue;
    const [xs, zs] = [0, 1].map((k) => rings[0].filter((_, i) => i % 2 === k)), [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    if (Math.max(x1 - x0, z1 - z0) > 300) continue;
    const x = l.x + (x0 + x1) / 200, z = l.z + (z0 + z1) / 200, at = nav.nearest(x, z, 15, (e) => e.main && e.cls < 6 && !e.up);
    if (!at) continue;
    const [d, s] = onStreet(at.e, x, z);
    if (d < at.e.hw - 0.6 && s > 0.5 && s < at.e.len - 0.5) wrong.push(`${l.name} ${x.toFixed(0)},${z.toFixed(0)}: ${(at.e.hw - d).toFixed(1)} m into ${nav.names[at.e.name]?.[0]}`);
  }
  assert.deepEqual(wrong, []);
});
