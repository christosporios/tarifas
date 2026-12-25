// Every street of the map can be driven both ways: a cab that stands on its steepest metre gets away uphill, forwards and backwards.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { Car } from './drive.js';
import { liftAt } from '../game/decks.js';
import { LIFTS } from '../game/lifts.js';
import { makeHeight } from '../../tools/geo.mjs';
import { gentle, readHeights, STEEPEST, streetsOf } from '../../tools/gentle.mjs';

const map = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../public/map');
const heights = readHeights(`${map}/height.bin`), ground = makeHeight(heights), graph = JSON.parse(fs.readFileSync(`${map}/graph.json`, 'utf8')), streets = streetsOf(graph), lifts = new Map(LIFTS.map(([i, up]) => [i, up.map((v) => v / 100)]));

test('nobody gets stuck on a hill', () => {
  const stuck = [], around = () => [];
  let steep = 0, tilt = 0, ramp = 0;
  streets.forEach(([pts], i) => {
    const up = lifts.get(i), len = up && pts.reduce((sum, p, k) => (k ? sum + Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0), 0);
    for (let k = 1, from = 0; k < pts.length; k++) {
      const [ax, az] = pts[k - 1], l = Math.hypot(pts[k][0] - ax, pts[k][1] - az), c = (pts[k][0] - ax) / l, s = (pts[k][1] - az) / l, begins = from;
      const H = up ? (x, z) => ground(x, z) + liftAt({ up, len }, begins + (x - ax) * c + (z - az) * s) : ground; // on a bridge, in a tunnel, or on the way there
      from += l;
      for (let d = 0; d < l; d += 5) {
        const x = ax + c * d, z = az + s * d, slope = (H(x + c, z + s) - H(x - c, z - s)) / 2;
        tilt = Math.max(tilt, Math.abs(ground(x - s, z + c) - ground(x + s, z - c)) / 2);
        if (up) ramp = Math.max(ramp, Math.abs(slope));
        if (Math.abs(slope) < 0.15) continue;
        steep++;
        for (const way of [1, -1]) {
          const car = new Car({ H, around }, null), to = Math.sign(slope) * way;
          car.place(x, z, Math.atan2(s * to, c * to));
          for (let t = 0; t < 2; t += 0.03) car.update(0.03, { gas: way > 0 ? 1 : 0, brake: way > 0 ? 0 : 1, steer: 0 }, 0, []);
          if (car.v * way < 0.4) stuck.push(`${graph.names[graph.edges[i][3]][0]} ${Math.round(x)},${Math.round(z)} ${way > 0 ? 'forwards' : 'backwards'}`);
        }
      }
    }
  });
  assert.ok(steep > 500, 'Athens has hills');
  assert.deepEqual(stuck, []);
  assert.ok(ramp <= STEEPEST, `ramps of tunnels and bridges are no steeper than hills: ${ramp}`);
  assert.ok(tilt <= STEEPEST, `and the houses do not look tilted from a street that falls to the side: ${tilt}`);
});

test('the map has been through tools/gentle.mjs', () => assert.equal(gentle(heights.slice(), streets), 0));
