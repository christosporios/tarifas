// Where Συγγρού meets the coast road: at every fork the lanes go on without a jump, the boards say where each of them leads, nothing stands in the way, and the passenger says which side to keep to.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { arrows, everything, FORKS, forks, SLIGHT, write } from '../../../tools/delta-signs.mjs';
import { liftAt, onStreet } from '../../game/decks.js';
import { Way } from '../../game/way.js';
import { boards, build, walls } from './delta.js';
import { GANTRIES, NOSES } from './delta-map.js';

const nav = everything(), all = forks(nav), PIECES = [];
for (let i = 0; i < 8; i++) for (let j = 38; j < 50; j++) PIECES.push([i, j]);
/** How far a place is from the lanes of the nearest road at that height; below 0: on it. */
const kerb = (x, z, up = 0) => Math.min(...nav.edges.filter((e) => e && e.cls < 6 && e.pts.some(([a, b]) => Math.hypot(a - x, b - z) < 300)).map((e) => { const [d, s] = onStreet(e, x, z); return Math.abs(liftAt(e, s) - up) > 3 ? 99 : d - e.hw; }));

test('what the page loads is what the tool makes of the map as it is now', () => {
  assert.equal(write(nav), fs.readFileSync(new URL('./delta-map.js', import.meta.url), 'utf8')); // else: node tools/delta-signs.mjs, then dividers.mjs and avenues.mjs
});

test('at every fork the two roads begin side by side, where the lanes of the one before them end', () => {
  assert.equal(all.length, 7);
  for (const { stem, L, R } of all) {
    const at = (e, s, w) => { const [x, z, dx, dz] = nav.at(e, s); return [x - dz * w, z + dx * w]; }, from = stem.fwd.map((w) => at(stem, stem.len, w)), to = [L, R].flatMap((e) => e.fwd.map((w) => at(e, 0, w)));
    // a ramp with one lane is as wide as one and a half, and lies along the kerb
    for (const e of [L, R]) for (const w of e.fwd) assert.ok(Math.min(...from.map((q) => Math.hypot(at(e, 0, w)[0] - q[0], at(e, 0, w)[1] - q[1]))) < (e.fwd.length > 1 ? 0.65 : 1.3), `${stem.i} ${e.i} ${w}`);
    if (to.length === from.length) for (let k = 1; k < to.length; k++) assert.ok(Math.hypot(to[k][0] - to[k - 1][0], to[k][1] - to[k - 1][1]) > 1.7, 'two lanes in one place');
  }
});

test('a board hangs over the lanes that it is for, high enough for a bus, and its posts and the cushions leave the road free', () => {
  for (const [X, Z, a, up, left, right, panels] of GANTRIES) {
    const x = X / 10, z = Z / 10, f = [Math.cos(a / 1000), Math.sin(a / 1000)], hw = nav.nearest(x, z, 9, (e) => e.cls === 0 && Math.abs(liftAt(e, onStreet(e, x, z)[1]) - up / 100) < 1).e.hw;
    if (!up) for (const o of [-left, right]) assert.ok(kerb(x - (f[1] * o) / 100, z + (f[0] * o) / 100) > 0.4, `post at ${x}, ${z}`);
    panels.forEach(([mid, wide], k) => { assert.ok(mid - wide / 2 > -left - 60 && mid + wide / 2 < right + 60 && Math.abs(mid) < hw * 100), k && assert.ok(mid - wide / 2 > panels[k - 1][0] + panels[k - 1][1] / 2); });
  }
  for (const [i, j] of PIECES) for (const [ax, az, bx, bz] of walls(i, j)) assert.ok(kerb((ax + bx) / 2, (az + bz) / 2) > 0.15, `${ax | 0}, ${az | 0}`);
  const low = [];
  for (const [i, j] of PIECES) for (const b of boards(i, j, () => 0)) if (b.key.startsWith('over')) low.push(b.y - b.hh);
  assert.equal(low.length, GANTRIES.reduce((s, g) => s + g[6].length, 0)), assert.ok(Math.min(...low) > 5.2);
});

test('every place on the boards is one that the fork has, and the arrows on the lanes point the same way', () => {
  for (const [, , , , , , [[, , left], [, , right]]] of GANTRIES) assert.ok(FORKS.some((f) => JSON.stringify([f.left, f.right]) === JSON.stringify([left, right])));
  assert.equal(NOSES.length, FORKS.length - 1); // where one goes up to the bridge at Καλλιθέα there is a wall between the two
  for (const [, , , , kinds] of arrows(nav)) assert.match(kinds, new RegExp(`^${SLIGHT[0]}+${SLIGHT[1]}+$`));
});

test('the passenger says which side to keep to', () => {
  const way = new Way(nav, [['x', 'x', 9e6, 9e6]]);
  for (const { stem, L, R } of all) for (const [e, side] of [[L, -1], [R, 1]]) {
    const s = Math.min(e.len * 0.9, 60), [px, pz] = nav.at(e, s), { e: from, s: d } = all.find((f) => f.stem === stem).before(Math.min(50, stem.len)), [x, z, dx, dz] = nav.at(from, d);
    const w = way.plan({ x, z, h: Math.atan2(dz, dx), deck: liftAt(from, d) }, { x: px, z: pz, px, pz, e, s, en: '' }), says = w.turns[0];
    if (!says) { assert.equal(side, -1); continue; } // the left one may be where everybody goes on
    if (says.kind !== 'bridge' && says.kind !== 'under') assert.equal(says.side, side, `${nav.names[stem.name]?.[0]}: ${JSON.stringify(says)}`);
  }
});

test('it is cheap to draw', () => {
  let quads = 0, pixels = 0;
  const P = { box: () => (quads += 6), quad: () => quads++ };
  for (const [i, j] of PIECES) {
    build(P, i, j, () => 0, false);
    const seen = new Set();
    for (const b of boards(i, j, () => 0)) seen.has(b.key) || (seen.add(b.key), (pixels += b.w * b.h));
  }
  assert.ok(quads < 1600 && pixels < 2.5e6, `${quads} ${pixels}`);
});
