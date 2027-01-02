// Streets that cross do it at a junction, or one above the other. All sheets together, for it was where two of them meet that nobody had looked (30 Dec 2026).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CITY } from '#here';
import { liftAt, onStreet } from '../../game/decks.js';
import { HALF } from '../../game/flow.js';
import { Nav } from '../../game/nav.js';
import { CLEAR, crossings } from '../../../tools/bridges.mjs';
import { DECK_WALL } from '../../../tools/decks.mjs';
import { unders } from '../../../tools/unders.mjs';
import { PLACE } from '../../../tools/cities/index.mjs';
import { whole } from '../../../tools/whole.mjs';

/** Where cars still drive through each other, one place for each: nobody has said yet how these really run. Take out what is mended, and add nothing. */
const LEFT = { 'Στρατηγού Μακρυγιάννη and the Κηφισός': [-5110, 731, 45], 'slip roads of the Κηφισός at Αθηνών': [-3532, -2298, 20], 'Ιωνίας and Τσούντα': [-262, -4957, 20] };

const all = CITY.id === 'athens' && whole(), nav = all && new Nav().read(all.graph, all.places), only = { skip: !nav };
test('no two streets of Athens with traffic cross on one level without a junction, but for three places', only, () => {
  const found = new Map(Object.keys(LEFT).map((k) => [k, 0])), wrong = [], driven = nav.edges.filter((e) => e.main && e.cls < 6);
  const list = crossings(driven.map(({ i, a, b, pts }, k) => ({ i, a, b, pts, floor: k + 1 }))); // it looks only for those on different floors
  for (const { up, low, x, z, du, dl } of list) {
    const [e, f] = [nav.edges[up.i], nav.edges[low.i]];
    if (Math.abs(liftAt(e, du) - liftAt(f, dl)) > CLEAR / 2) continue;
    const place = Object.entries(LEFT).find(([, [u, v, far]]) => Math.hypot(u - x, v - z) < far)?.[0];
    if (place) found.set(place, found.get(place) + 1);
    else wrong.push(`${[e, f].map((o) => `${nav.names[o.name][0]} ${o.i}`).join(' x ')} at ${Math.round(x)}, ${Math.round(z)}`);
  }
  assert.ok(list.length > 300, `${list.length}`);
  assert.deepEqual(wrong, [], 'see `unders` in tools/cities/athens.mjs, or `viaducts`');
  for (const [place, n] of found) assert.ok(n, `${place}: nothing crosses there any more, so take it out of the list`);
});
test('both ways of Αθηνών run under the whole junction with Θηβών, and the road to Λαμία under Βρυούλων, and come up again without a step: node tools/unders.mjs', only, () => {
  const mine = unders(nav), streets = nav.edges.filter((e) => e.main && e.cls < 6), under = crossings(streets.map(({ i, a, b, pts }) => ({ i, a, b, pts, floor: mine.some((e) => e.i === i) ? -1 : 0 })));
  assert.ok(mine.every((e, k) => under.filter((c) => c.low.i === e.i).length >= (k < 2 ? 5 : 1)), 'all that crosses there'); // the first two are those of Αθηνών
  for (const { up, low, dl } of under) assert.ok(liftAt(nav.edges[low.i], dl) < 0.1 - CLEAR, `${nav.names[nav.edges[up.i].name][0]} ${up.i} is only ${-liftAt(nav.edges[low.i], dl)} m above`);
  for (const e of mine) for (const [end, node] of [[0, e.a], [e.len, e.b]]) {
    const [o, ...more] = nav.nodes[node].all.filter((o) => o !== e), at = (n, q = o) => liftAt(q, n === q.a ? 0 : q.len);
    if (!liftAt(e, end)) { assert.ok([o, ...more].every((q) => Math.abs(at(node, q)) < 0.05), `a step at the end of ${e.i}`); continue; } // it came up before its end
    assert.ok(!more.length && Math.abs(at(node) - liftAt(e, end)) < 0.05, `a step between ${e.i} and ${o.i}`);
    assert.equal(at(node === o.a ? o.b : o.a), 0, `${o.i} does not come up again`);
  }
});
test('the bridge of Κύμης in Γαλάτσι has no step where one of its streets goes on in the next, and is down again at every junction on the ground', only, () => {
  const mine = [...PLACE.overs, ...PLACE.raised].map(([x, z]) => nav.nearest(x, z, 6, (o) => { const [u, v] = nav.at(o, o.len / 2); return o.main && Math.hypot(u - x, v - z) < 3; }).e);
  for (const e of mine) for (const [end, node] of [[0, e.a], [e.len, e.b]]) for (const o of nav.nodes[node].all) assert.ok(Math.abs(liftAt(e, end) - liftAt(o, node === o.a ? 0 : o.len)) < 0.1, `a step between ${e.i} and ${o.i}`);
});
test('its walls stand in no lane of the roads beside it', only, () => {
  const ramps = unders(nav).flatMap((e) => [e, ...[e.a, e.b].flatMap((n) => nav.nodes[n].all.filter((o) => o !== e))]), tight = [];
  let n = 0;
  for (const f of ramps) for (let t = 0; t < f.len; t += 2) {
    if (liftAt(f, t) > -0.3) continue;
    const [x, z] = nav.at(f, t);
    for (const e of nav.edges) {
      if (e.cls > 5 || ramps.includes(e) || !e.pts.some(([u, v]) => Math.hypot(u - x, v - z) < 250)) continue;
      const [d, s] = onStreet(e, x, z), [mx, mz, dx, dz] = nav.at(e, s), [, , fx, fz] = nav.at(f, t);
      if (d > 14 || s <= 0 || s >= e.len || Math.abs(dx * fx + dz * fz) < 0.97) continue; // not those that cross it
      const off = (z - mz) * dx - (x - mx) * dz, room = Math.min(...e.fwd.map((o) => Math.abs(o - off))) - f.hw - DECK_WALL - HALF[0];
      n++;
      if (room < -0.1) tight.push(`${nav.names[e.name][0]} ${e.i}, ${Math.round(s)} m along: ${room.toFixed(2)} m`);
    }
  }
  assert.ok(n > 100, `${n}`);
  assert.deepEqual(tight, []);
});
