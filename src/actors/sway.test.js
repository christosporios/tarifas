import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pack, sway } from './sway.js';

/** As the shader reads them. */
const unpack = ([x, y]) => {
  const mod = (a, b) => a - b * Math.floor(a / b), both = Math.floor(y * 0.5), roll = Math.floor((both + 128) / 256);
  return { lights: mod(x, 2), brake: mod(y, 2), steer: Math.floor(x * 0.5) / 400, dip: (both - 256 * roll) / 3000, roll: roll / 3000 };
};
test('the lamps, the front wheels and the springs of a car share two numbers, and none of them gets lost', () => {
  for (const lights of [0, 1]) for (const brake of [0, 1]) for (const steer of [-0.55, -0.1, 0, 0.003, 0.55]) for (const dip of [-0.042, 0, 0.02, 0.042]) for (const roll of [-0.042, -0.001, 0, 0.03]) {
    const said = pack(lights, brake, steer, dip, roll), out = unpack(said.map(Math.fround));
    assert.deepEqual([out.lights, out.brake], [lights, brake]);
    assert.ok(Math.abs(out.steer - steer) < 0.002 && Math.abs(out.dip - dip) < 0.0003 && Math.abs(out.roll - roll) < 0.0003, `${JSON.stringify(out)} for ${[steer, dip, roll]}`);
  }
  const wild = unpack(pack(1, 1, 0, 9, -9));
  assert.ok(wild.brake === 1 && Math.abs(wild.dip) < 0.05 && Math.abs(wild.roll) < 0.05, 'too much of one runs over into the other');
  // a parked car says nothing about any of it
  for (const n of [0, 1]) { const { steer, dip, roll } = unpack([n, n]); assert.deepEqual([steer, dip, roll], [0, 0, 0]); }
});
test('a car dips when it brakes, leans out of the bend, and comes to rest', () => {
  const c = { kind: 0, h: 0, v: 10 }, run = (secs, dv, dh) => { let b; for (let k = 0; k < secs * 30; k++) (c.v = Math.max(0, c.v + dv / 30)), (c.h += dh / 30), (b = sway(c, 1 / 30)); return { ...b }; };
  assert.ok(Math.abs(run(1, 0, 0).dip) < 1e-9);
  const brakes = run(1, -3, 0), bend = run(1.5, 0, 0.5);
  assert.ok(brakes.dip > 0.012 && brakes.dip < 0.035 && Math.abs(brakes.roll) < 1e-9 && Math.abs(brakes.steer) < 1e-9, `${brakes.dip}`);
  assert.ok(bend.roll > 0.012 && bend.roll < 0.04 && bend.steer > 0.1 && bend.steer < 0.3, `${bend.roll} ${bend.steer}`);
  const rest = run(4, -9, 0);
  assert.ok(Math.abs(rest.dip) < 0.001 && Math.abs(rest.roll) < 0.001);
  // something that only stands there, without a speed or a past
  assert.deepEqual([sway({ kind: 0, h: 1 }, 0.03)].map((b) => [b.dip, b.roll, b.steer].map(Math.abs)), [[0, 0, 0]]);
});
