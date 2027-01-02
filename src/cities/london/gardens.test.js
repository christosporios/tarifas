// The gardens before houses that stand back from the street (terrace.js): they leave the pavement free, and no shop has one.
import assert from 'node:assert/strict';
import test from 'node:test';
import { CHUNK } from '../../../tools/geo.mjs';
import * as terrace from './terrace.js';

/** Draws the front of one house, ten metres wide, with so much room before it, and says how far out anything low stands. */
function front(seed, room, { ends = room, shop = false, x = -3000, z = -3500, height = 11, area = 90, edge = 60 } = {}) {
  const ring = [[0, 0, 1, shop ? 2 : 0], [-10, 0, 0, 0], [-10, -9, 0, 0], [0, -9, 0, 0]].map(([u, v, ...more]) => [u + 60, v + edge, ...more]), b = { style: 1, levels: 3, area, height, seed, y: 0, rings: [ring] };
  terrace.mark(b, false, x, z);
  terrace.ready(b, null, ([px]) => (px === 50 || px === 60 ? ends : room));
  Object.assign(b, { tint: 0x8a6a50, fh: 3, top: b.height });
  let out = 0, drawn = 0;
  const see = (o, y) => { drawn++; if (y < 1.5) out = Math.max(out, o); };
  const P = { quad: (...a) => a.slice(0, 4).forEach((p) => see(p[2], p[1])), box: (c, R, F, w, d) => see(c[2] + d, c[1]), thin: (p) => see(p[2], p[1]) };
  terrace.timber(P, b, { i: 0, len: 10, flag: 1, at: (u, o, y = 0) => [u, y, o], R: [1, 0], F: [0, 1], N3: [0, 0, 1], R3: [1, 0, 0], LL: [-1, 0, 0], UP: [0, 1, 0], DN: [0, -1, 0], fine: true, ground: () => 0 });
  return { out, drawn, folk: b.folk };
}

test('a garden fills the room before a house and leaves two metres of pavement', () => {
  let many = 0;
  for (let seed = 1; seed < 300; seed++) {
    const { out, folk } = front(seed, 7);
    if (folk.w === terrace.SHED) continue;
    assert.ok(out <= 7 - 2, `house ${seed}: something stands ${out} m out`);
    if (out > 4) many++;
  }
  assert.ok(many > 250, `${many} gardens`);
});

test('where the kerb comes nearer at one end, the garden is no deeper than that end allows', () => {
  for (let seed = 1; seed < 200; seed++) assert.ok(front(seed, 7, { ends: 4.5 }).out <= 4.5 - 1.2, `house ${seed}`);
});

test('by the edge of a piece of the map, where the kerb may be in the next one, nothing reaches over that edge', () => {
  for (let seed = 1; seed < 200; seed++) assert.ok(front(seed, 20, { edge: CHUNK - 4 }).out <= 3, `house ${seed}`);
});

test('no garden before a shop, and none on a narrow pavement', () => {
  for (let seed = 1; seed < 200; seed++) {
    assert.equal(front(seed, 7, { shop: true }).folk.yard[0], 0);
    assert.equal(front(seed, 3).folk.yard[0], 0);
  }
});
