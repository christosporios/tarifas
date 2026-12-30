// The day it snows: when and how hard, the same for page and server, and nothing at all in the shaders of any other day.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { skyAt, slick } from '../game/clock.js';
import { LIFE, shells, snowAt, snowy } from '../game/season.js';
import { settle, snow } from './snow.js';

const at = (s) => Date.parse(s + '+02:00'), NEW_YEAR = at('2027-01-01T00:00:00'), MIN = 60e3, DAY = 24 * 60 * MIN;
const day = (step = 10e3) => Array.from({ length: DAY / step }, (_, i) => NEW_YEAR + i * step);

test('it snows on the first of January and on no other day, in summer time neither', () => {
  for (let t = at('2026-06-01T00:00:00'); t < at('2028-03-01T00:00:00'); t += 47 * MIN) {
    const { y, m, d } = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Athens', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(t).map((p) => [{ year: 'y', month: 'm', day: 'd' }[p.type], +p.value]));
    assert.equal(!!snowAt(t), m === 1 && d === 1, `${y}-${m}-${d}`);
    if (!snowAt(t)) assert.deepEqual([skyAt(t).snow, skyAt(t).lie], [0, 0]);
  }
});
test('it begins when the last spark is out, not before, and nobody has to wait for it', () => {
  assert.equal(snowAt(NEW_YEAR - 1), null);
  const out = Math.max(...shells([[0, 0, 0], [0, 0, 0]]).map((s) => s.at + s.up + LIFE)) * 1000, after = (s) => snowAt(NEW_YEAR + out + s * 1000);
  for (let t = 0; t <= out; t += 500) assert.deepEqual(snowAt(NEW_YEAR + t), { sky: 0, fall: 0, lie: 0 });
  assert.ok(after(12).fall > 0 && after(35).fall > 0.2 && after(80).fall > 0.6, [12, 35, 80].map((s) => after(s).fall).join());
  for (let s = 60; s < 600; s += 5) assert.ok(after(s).fall > 0.4, `${s} s after it`);
  for (const t of day(1e3)) if (snowAt(t).fall > 0.02) assert.ok(snowAt(t).sky > 0.08, 'no snow out of a clear sky');
});
test('it begins and ends softly, and is gone at midnight', () => {
  let was = { sky: 0, fall: 0, lie: 0 };
  for (const t of day(1e3)) {
    const now = snowAt(t);
    for (const k of ['sky', 'fall', 'lie']) assert.ok(now[k] >= 0 && now[k] <= 1 && Math.abs(now[k] - was[k]) < 0.05, `${k} at ${(t - NEW_YEAR) / MIN} min`);
    was = now;
  }
  const last = snowAt(NEW_YEAR + DAY - 1000);
  assert.ok(last.sky === 0 && last.fall === 0 && last.lie === 0);
  assert.ok(snowAt(NEW_YEAR + 32 * MIN).lie === 1 && snowAt(NEW_YEAR + 12 * MIN).lie < 0.35);
});
test('all day it goes on: lighter, thicker, and short breaks', () => {
  const falls = day().filter((t) => t > NEW_YEAR + 25 * MIN && t < NEW_YEAR + DAY - 40 * MIN).map((t) => snowAt(t).fall), share = (f) => falls.filter(f).length / falls.length;
  assert.ok(share((v) => v === 0) > 0.03 && share((v) => v === 0) < 0.2, `none ${share((v) => v === 0)}`);
  assert.ok(share((v) => v > 0.75) > 0.12, `thick ${share((v) => v > 0.75)}`);
  let dry = 0, longest = 0;
  for (const v of falls) longest = Math.max(longest, (dry = v ? 0 : dry + 10));
  assert.ok(longest < 5 * 60, `${longest} s without a flake`);
});
test('it never rains that day, and the traffic of the server finds the streets as slippery as the page does', () => {
  for (const t of day()) assert.equal(skyAt(t).rain, 0), assert.equal(slick(skyAt(t)) > 0, skyAt(t).lie > 0);
  assert.equal(slick({ rain: 0.8, lie: 0 }), 0.8), assert.equal(slick({ rain: 0, lie: 0 }), 0);
});
test('a page is ready for it from the day before', () => {
  assert.ok(!snowy(NEW_YEAR - DAY - 1) && snowy(NEW_YEAR - DAY) && snowy(NEW_YEAR + DAY - 1) && !snowy(NEW_YEAR + DAY));
  assert.equal(snow.on, false);
});
test('it goes into a shader once, before the light is worked out, and only where snow can lie', () => {
  const { vertexShader, fragmentShader } = THREE.ShaderLib.standard, make = () => ({ uniforms: {}, vertexShader, fragmentShader });
  for (const name of ['building', 'ground', 'car', 'leaf']) {
    const s = make();
    settle(name, s);
    assert.equal(s.fragmentShader.split('float sCover = 0.;').length, 2), assert.equal(s.fragmentShader.split('uniform sampler2D tNoise').length, 2);
    assert.ok(s.fragmentShader.indexOf('sCover = smoothstep') < s.fragmentShader.indexOf('#include <lights_physical_fragment>')), assert.equal(s.uniforms.uLie, snow.lie);
  }
  const people = make();
  settle('people', people);
  assert.equal(people.fragmentShader, fragmentShader);
});
