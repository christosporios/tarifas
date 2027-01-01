// Lights that got the other green by hand.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CITY } from '#here';
import { lightState, Nav } from '../../game/nav.js';
import { Pieces } from '../../game/pieces.js';
import { cut } from '../../../tools/pieces.mjs';
import { swaps } from '../../../tools/swaps.mjs';
import { whole } from '../../../tools/whole.mjs';
import { PLACE } from '../../../tools/cities/index.mjs';

test('at 32 junctions one of the big streets has the other green, in the centre and in the south, and the pieces that a page loads say so', { skip: CITY.id !== 'athens' }, async () => {
  const { graph, places, stops } = whole(), nav = new Nav().read(graph, places), files = cut(graph, places, stops);
  assert.deepEqual(graph.swap, swaps({ graph, places }, PLACE.swaps), 'node tools/swaps.mjs, then relight, pieces and avenues');
  assert.equal(new Set(graph.swap.map(([i, dir]) => nav.edges[i].stop[dir].cl)).size, 32);
  for (const [x, z] of [PLACE.swaps[0], PLACE.swaps[4]]) { // Πειραιώς, and Ανδρέα Παπανδρέου in Glyfada
    const page = new Pieces(new Nav(), async (k) => JSON.parse(JSON.stringify(files.get(k)))), says = (e) => [e.i, e.wary, e.after, ...[1, -1].map((d) => e.stop?.[d]?.ph)];
    await page.begin({ x, z, wide: 700, side: 700 });
    const near = nav.edges.filter((e) => page.nav.edges[e.i]);
    assert.ok(near.some((e) => [1, -1].some((d) => e.stop?.[d]?.swapped)));
    for (const e of near) assert.deepEqual(says(page.nav.edges[e.i]), says(e));
  }
});

test('where Αθηνών meets Θηβών nobody has green while others drive straight across their way', { skip: CITY.id !== 'athens' }, () => {
  const { graph, places } = whole(), nav = new Nav().read(graph, places), at = (s) => nav.at(s.e, s.s, s.dir);
  const near = nav.stops.filter((s) => Math.hypot(at(s)[0] + 4340, at(s)[1] + 2880) < 60), mine = near.filter((s) => s.cl === near[0].cl);
  assert.ok(near.length === mine.length && mine.length >= 10, `${near.length} lights, ${mine.length} of them of one junction`);
  /** Every two metres of the ways straight over the junction: x, z and which way. Whoever turns off waits for a gap, as everywhere. */
  const straight = (s) => nav.onward(Object.assign(s, { from: at(s).slice(2) })).flatMap(({ pts }) => {
    const steps = pts.slice(1).flatMap(([x, z], k) => { const [a, b] = pts[k], l = Math.hypot(x - a, z - b); return Array.from({ length: Math.ceil(l / 2) }, (_, q) => [a + ((x - a) * q * 2) / l, b + ((z - b) * q * 2) / l, (x - a) / l, (z - b) / l]); });
    return steps.every(([, , dx, dz]) => dx * s.from[0] + dz * s.from[1] > 0.7) ? steps : [];
  });
  const ways = new Map(mine.map((s) => [s, straight(s)])), cross = (a, b) => ways.get(a).some(([x, z, dx, dz]) => ways.get(b).some(([u, w, ex, ez]) => Math.hypot(u - x, w - z) < 2 && Math.abs(dx * ez - dz * ex) > 0.5));
  const green = (s, t) => lightState(s.cl, s.ph, t) < 2, round = Array.from({ length: 92 }, (_, t) => t / 2);
  const pairs = mine.flatMap((a, k) => mine.slice(k + 1).filter((b) => cross(a, b)).map((b) => [a, b]));
  assert.ok(pairs.length >= 4, `${pairs.length} pairs that cross`);
  assert.deepEqual(pairs.filter(([a, b]) => round.some((t) => green(a, t) && green(b, t))).map((p) => p.map((s) => `${nav.names[s.e.name][0]} ${s.e.i}`).join(' x ')), []);
});
