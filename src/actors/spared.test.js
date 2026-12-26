// A machine that goes without the number plates and badges (level.js): its car shaders have nothing of them left.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

Object.assign(globalThis, {
  location: { search: '?q=phone&without=plates' }, matchMedia: () => ({ matches: false, addEventListener() {} }),
  document: { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }) },
});
const { HANDS, PLATES, REAL_CARS } = await import('../level.js');
const { Vehicles } = await import('./vehicles.js');
const { heavyMaterial } = await import('./heavy.js');

const texts = {};
const mats = {
  lit(name, m, patch) {
    const s = { uniforms: {}, vertexShader: THREE.ShaderLib.physical.vertexShader, fragmentShader: THREE.ShaderLib.physical.fragmentShader };
    patch(s);
    texts[name] = s.vertexShader + s.fragmentShader;
    return m;
  },
};

test('cars without number plates and badges', () => {
  assert.deepEqual([PLATES, HANDS, REAL_CARS], [false, true, '']); // the real cars have the plates in their one shader: the cars of before stand in
  const info = { signY: 1.5, L0: 1, L1: -1, mid: 0, belt: 0.9 };
  [{}, { tall: true }, { tall: true, goods: true }].forEach((I, k) => Vehicles.prototype.paint.call({ mats }, k, { ...info, ...I }, null));
  heavyMaterial(mats);
  assert.equal(Object.keys(texts).length, 4);
  for (const [name, t] of Object.entries(texts)) {
    assert.match(t, /float plate = /, name);
    assert.match(t, /vPaint = iPaint;/, name); // the number of the plate travels in the paint, and nobody would take it out again
    assert.doesNotMatch(t, /plateOf|plateNo|makeOf|badgeOf|undefined/, name);
  }
});
