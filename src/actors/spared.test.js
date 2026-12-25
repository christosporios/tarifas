// The phones that are spared the number plates and badges (ELDER in level.js): their car shaders have nothing of them left.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

const kept = {};
Object.assign(globalThis, {
  location: { search: '?q=phone&elder' }, matchMedia: () => ({ matches: false, addEventListener() {} }),
  localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v) },
  document: { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }) },
});
const { ELDER } = await import('../level.js');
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
  assert.ok(ELDER);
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

test('who is spared', async () => {
  let n = 0;
  const says = (system, version) => `Mozilla/5.0 (iPhone; CPU iPhone OS ${system} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${version} Mobile/15E148 Safari/604.1`;
  const elder = async (vendor, anchors, search = '?q=phone', userAgent = says('18_7', 'Version/27.0')) => {
    Object.defineProperty(globalThis, 'navigator', { value: { vendor, platform: 'iPhone', userAgent }, configurable: true });
    globalThis.CSS = { supports: (k) => k === 'anchor-name' && anchors };
    location.search = search;
    return (await import(`../level.js?elder${n++}`)).ELDER;
  };
  assert.equal(await elder('Apple Computer, Inc.', false), true); // Safari before 26, and Chrome on such an iPhone
  assert.equal(await elder('Apple Computer, Inc.', true), false);
  assert.equal(await elder('Apple Computer, Inc.', false, '?q=phone&elder=0'), false);
  assert.equal(await elder('Google Inc.', false, '?q=high'), false);
  const phone = (...what) => elder('Apple Computer, Inc.', true, '?q=phone', says(...what));
  assert.deepEqual([await phone('18_7', 'Version/26.2'), await phone('26_5_0', 'CriOS/159.0'), await phone('18_7', 'Version/18.7'), await phone('18_7', 'GSA/400.0')], [true, true, true, true]);
  assert.deepEqual([await phone('27_2_0', 'CriOS/159.0'), await phone('27_0_1', 'Version/27.0'), await phone('18_7', 'Version/30.1')], [false, false, false]);
  assert.equal(await elder('Apple Computer, Inc.', true, '?q=high', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.1 Safari/605.1.15'), false); // a Mac
  (await import('../level.js')).doubt(); // lost its graphics just after the start
  assert.equal(await elder('Apple Computer, Inc.', true), true);
  const { spent } = await import(`../level.js?spent`);
  assert.equal(spent, true); // a moment ago, so the phone may give nothing yet
  kept['tarifas-elder'] = Date.now() - 660e3;
  assert.deepEqual([await elder('Apple Computer, Inc.', true), (await import(`../level.js?spent2`)).spent], [true, false]);
  kept['tarifas-elder'] = Date.now() - 31 * 86400e3;
  assert.equal(await elder('Apple Computer, Inc.', true), false);
});
