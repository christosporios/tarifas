// Where the city goes at night: of the rides between evening and dawn one in ten at least is to Μπουγάτσα Γιάννης, whoever drives and wherever they begin. The owner's wish, 26 Dec 2026.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'thessaloniki';
globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { everything } = await import('../../../tools/dividers.mjs'), { inPublic } = await import('../../../tools/whole.mjs'), only = { skip: !existsSync(inPublic('map/graph.json')) && 'its map is not here yet' };
const { Fares, RANKS } = await import('../../game/fares.js'), { Way } = await import('../../game/way.js'), { SPAWNS } = await import('./roads.js');
const HERE = 'Bougatsa Giannis';

test('one night ride in ten goes to Μπουγάτσα Γιάννης, and none by day beyond its share', only, async () => {
  const nav = everything();
  assert.ok(nav.places.famous.some((f) => f[1] === HERE), 'its street is where it was');
  const known = nav.places.famous.map((f) => [f[0], f[1], f[2] / 10, f[3] / 10]);
  /** Shifts of eight rides, each from where the last one ended. */
  const share = (hour, good, shifts) => {
    let all = 0, there = 0;
    for (let k = 0; k < shifts; k++) {
      const [, x, z] = SPAWNS[k % SPAWNS.length], car = { x, z, h: 0, v: 0 };
      const f = Object.assign(Object.create(Fares.prototype), { good, done: good, t: 100, lately: [], bound: null, known, ways: new Way(nav, known), g: { car, nav, clock: { hour }, sound: { recorded: () => true } } });
      for (let ride = 0; ride < 8; ride++) {
        const step = f.choosing(false, k % 9 === 8, 'stavros');
        let to; for (;;) { const { done, value } = step.next(); if (done) { to = value; break; } }
        if (!to) continue;
        if (to.seen) f.went(to.seen);
        all++, (there += to.en === HERE), (f.done = ++f.good && f.done + 1);
        const a = Math.random() * 6.28;
        (car.x = to.x + Math.cos(a) * 250), (car.z = to.z + Math.sin(a) * 250); // the next one waves a little further on
      }
    }
    return there / all;
  };
  for (const { from } of RANKS) {
    const night = share(1.5, from, 150), day = share(13, from, 60);
    console.log(from, 'night', night.toFixed(3), 'day', day.toFixed(3));
    assert.ok(night >= 0.1 && night < 0.25, `${night} of the night rides at ${from} good ones`);
    assert.ok(day < 0.06, `${day} by day`);
  }
});
