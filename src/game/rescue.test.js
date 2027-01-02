import assert from 'node:assert/strict';
import test from 'node:test';
import { Flow } from './flow.js';
import { Nav } from './nav.js';
import { AMBULANCE, spawnAmbulance } from './rescue.js';

function avenue() {
  const nodes = [[0, 0], [320, 0], [320, 320], [0, 320]];
  const nav = new Nav().read({
    names: [['', '']],
    boundary: [],
    nodes: nodes.map(([x, z]) => [x * 10, z * 10]),
    edges: [[0, 1], [1, 2], [2, 3], [3, 0]].map(([a, b]) => [a, b, 1, 0, 0, 74, 50, 1, 4, [...nodes[a], ...nodes[b]].map((n) => n * 10), 15, 0, 0]),
  });
  const flow = new Flow(nav, 40), driver = { x: 150, z: 4, h: 0, v: 0, has: 0, want: 0 };
  const advance = (secs) => {
    for (let k = 0; k < Math.round(secs * 10); k++) {
      flow.time += 0.1;
      flow.step(0.1, [driver], 0);
    }
  };
  return { flow, driver, advance };
}

test('an approaching ambulance opens a corridor between two lanes and indicators blink outward', () => {
  const { flow, driver, advance } = avenue();
  const van = spawnAmbulance(flow, driver);
  assert.ok(van && van.look === AMBULANCE && van.x < driver.x && van.v > 0);
  assert.equal(spawnAmbulance(flow, driver), null, 'no second ambulance right beside the first');

  const pair = [0, 1].map((k) => {
    const car = flow.make(flow.lane(flow.nav.edges[0], 1, k), van.s + 24, { v: 8 });
    flow.plan(car);
    flow.add(car);
    return car;
  });
  flow.sort();
  advance(1.4);
  assert.ok(pair[0].side < -0.25 && pair[1].side > 0.25, `${pair[0].side} vs ${pair[1].side}`);
  assert.ok(pair.every((c) => c.yieldUntil > flow.time));
  assert.equal(pair[0].blink, -1);
  assert.equal(pair[1].blink, 1);
});

test('no ambulance spawns when traffic is switched off', () => {
  const { flow, driver } = avenue();
  flow.usual = 0;
  assert.equal(spawnAmbulance(flow, driver), null);
});
