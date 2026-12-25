import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { LampLight } from './lamplight.js';
import { streetLight } from './lights.js';

const N = 256, flat = () => 0, lamp = (x, z) => [x, 0, z, ...streetLight(x, z, true)];
/** How bright it is at a place near the cab, which stands at 0, 0, and in the map for what is further on. */
const near = (l, x, z) => THREE.DataUtils.fromHalfFloat(l.half[((z + N / 2) * N + x + N / 2) * 4]);
const far = (l, x, z) => THREE.DataUtils.fromHalfFloat(l.half[(N + Math.floor(z / 4) + N / 2) * N * 4 + (Math.floor(x / 4) + N / 2) * 4]);
const finish = (l, x, z, lamps, version) => { for (let n = 0; n < 1000 && (n < 1 || l.work); n++) l.further(x, z, () => lamps, version, flat, 410); };

test('a lamp at the end of the street lights the street there, long before the cab arrives', () => {
  const l = new LampLight(), lamps = [lamp(300, 0), lamp(20, 0)];
  l.update(0, 0, [{ d: { glows: lamps[1] } }], 1, flat);
  finish(l, 0, 0, lamps, 1);
  assert.ok(near(l, 20, 0) > 2 && near(l, 100, 0) === 0);
  assert.ok(far(l, 300, 0) > 2 && far(l, 20, 0) > 2 && far(l, 200, 0) === 0);
  assert.equal(l.eye.value.w, 410, 'nothing is lit where no tree is shown yet');
});

test('it is drawn anew after some way or when a piece of the city has come, not in every picture', () => {
  const l = new LampLight();
  let asked = 0;
  const go = (x, version) => { for (let n = 0; n < 1000 && (n < 1 || l.work); n++) l.further(x, 0, () => (asked++, [lamp(300, 0)]), version, flat, 410); };
  go(0, 1), go(30, 1);
  assert.equal(asked, 1);
  go(60, 1), go(60, 2);
  assert.equal(asked, 3);
  assert.ok(far(l, 240, 0) > 2, 'its middle is where the cab is now');
});

test('before the details of a piece are there, its street lamps shine all the same', () => {
  const l = new LampLight();
  l.update(0, 0, [{ lights: lamp(60, 0) }, {}], 1, flat);
  assert.ok(near(l, 60, 0) > 2);
});

test('whoever does without the second map has the first one alone, and a shader that knows of no other', () => {
  const l = new LampLight(false);
  l.update(0, 0, [{ d: { glows: lamp(20, 0) } }], 1, flat);
  l.further(0, 0, () => assert.fail('nobody needs the lamps'), 1, flat, 410);
  assert.ok(near(l, 20, 0) > 2 && l.tex.image.height === N && l.half.length === N * N * 4);
  assert.ok(!l.glsl.includes('textureLod') && new LampLight().glsl.includes('textureLod'));
});
