// Streets that are stairs: their steps go up, lie on the ground, leave the houses and the streets alone, and cost a phone little.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pointInRing } from '../../tools/geo.mjs';
import { piece } from '../../tools/greens.mjs';
import { ground } from '../../tools/whole.mjs';
import { STAIRS } from '../cities/athens/stairs-map.js';
import { build, stairs, tend } from './stairs.js';

const NAMES = Object.keys(STAIRS).map((k) => k.split('_').map(Number)), H = ground();
/** What is built in a piece: [corners, normal] of every quad. */
function built(i, j, fine) {
  const out = [];
  build({ quad: (p, q, r, s, n) => out.push([[p, q, r, s], n]), box: (o, r, n) => { for (let k = 0; k < 5; k++) out.push([[o], [r[0], 0, n[0]]]); } }, i, j, H, fine);
  return out;
}

// the tool takes those that climb LEAST metres; where the streets around a short one are levelled later (tools/camber.mjs) it may keep only a step or two
test('every stair climbs from its foot to its top, and stands in no house and on no street', () => {
  for (const [i, j] of NAMES) {
    const map = piece(i, j), ways = [...map.tris('asphalt'), ...map.house].map((r) => ({ r, w: Math.min(...r.map((p) => p[0])), e: Math.max(...r.map((p) => p[0])) }));
    for (const { line, half } of stairs(i, j)) {
      const [foot, top] = [line[0], line.at(-1)];
      assert.ok(half >= 0.9 && half <= 2.6, `${half} m`);
      assert.ok(H(...top) - H(...foot) > -0.01 && line.reduce((s, p, k) => (k ? s + Math.abs(H(...p) - H(...line[k - 1])) : 0), 0) >= 0.15, `${i}_${j}: ${foot} to ${top} is flat: node tools/stairs.mjs`);
      for (const [x, z] of line.slice(1, -1)) assert.ok(!ways.some(({ r, w, e }) => x > w && x < e && pointInRing(x, z, r)), `${x}, ${z}: node tools/stairs.mjs`);
    }
  }
});

test('one sees every step from above, none hangs in the air, and phones have half of it', () => {
  let fine = 0, phone = 0, most = 0;
  for (const [i, j] of NAMES) {
    const all = built(i, j, true), few = built(i, j, false);
    for (const [corners, n] of [...all, ...few]) {
      assert.ok([...corners.flat(), ...n].every(Number.isFinite), `${i}_${j}`);
      assert.ok(n[1] > -0.01, `${i}_${j}: a step that looks down`);
    }
    (fine += all.length), (phone += few.length), (most = Math.max(most, few.length));
  }
  assert.ok(phone < fine * 0.55 && most < 2600, `${fine} on a computer, ${phone} on a phone, ${most} at most in a piece`);
});

test('nothing stands on them', () => {
  const [i, j] = NAMES.find(([i, j]) => stairs(i, j).some(({ line }) => line.length > 1)), { line } = stairs(i, j)[0], map = piece(i, j), m = [(line[0][0] + line[1][0]) / 2, (line[0][1] + line[1][1]) / 2];
  const at = m.map((v, k) => Math.round((v - [map.ox, map.oz][k]) * 50)), c = { s: { trees: Int16Array.from([...at, 2, 100, 5, 5, 2, 100]), stuff: Int16Array.from([...at, 0, 1]) } };
  tend(c, i, j);
  assert.deepEqual([...c.s.trees], [5, 5, 2, 100]);
  assert.equal(c.s.stuff.length, 0);
});
