// The rare scenes in the streets are those of Greece. London has none of them, neither by chance nor when one is called up.
import assert from 'node:assert/strict';
import test from 'node:test';
process.env.CITY_ID = 'london'; // before anything asks which city it is
await import('#here');
const { call, called, SELDOM } = await import('../../game/seldom.js'), { pops } = await import('../../game/minute.js'), { due } = await import('../../game/lift.js');
const { Tours } = await import('../../game/tourists.js'), { Wedding } = await import('../../game/wedding.js'), { Nav } = await import('../../game/nav.js'), { sheet } = await import('../../../tools/whole.mjs');

const { graph, places, stops } = sheet('map'), nav = new Nav().read(graph, places, stops);
for (const name of ['', ...Object.keys(SELDOM)])
  test(`none of them in London${name && `, not even when ${name} is called up`}`, () => {
    call(name);
    assert.ok(!called(name || 'wedding'));
    for (let k = 0; k < 1024; k++) assert.ok(!pops(k) && !due(k, k * 7, k % 500), `${k}`);
    const tours = new Tours(nav), wedding = new Wedding({ time: 0 }), none = wedding.who;
    for (let t = 0; t < 86400; t += 7200) assert.deepEqual(tours.now(t), []);
    for (let t = 0; t < 86400; t += 60) (wedding.flow.time = t), wedding.update((t / 3600) % 24, [{ id: 1 }]), assert.equal(wedding.who, none);
  });
