// Rain and snow are flat pieces that the card turns towards the eye. One that shows its back is not drawn at all, and nobody notices: there was no rain in the air for as long as nobody looked for it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), location: { search: '?q=high' } });
const { Flakes } = await import('./flakes.js'), { Weather } = await import('./weather.js');

const scene = new THREE.Scene(), weather = new Weather(scene, null, null, { frame: 0 }), flakes = new Flakes(scene, { value: 1 });

for (const [name, mesh] of [['drops', weather.drops], ['flakes', flakes.mesh]])
  test(`${name} show their face whichever way they fly`, () => {
    const { vertexShader, side } = mesh.material, across = vertexShader.match(/vec2\((-?)d\.(\w), (-?)d\.(\w)\) \* (?:position|vU)\.x/), at = mesh.geometry.attributes.position, index = mesh.geometry.index;
    assert.ok(across && side === THREE.FrontSide);
    for (let turn = 0; turn < 6.2; turn += 0.4) {
      const d = { x: Math.cos(turn), y: Math.sin(turn) }, [, a, i, b, j] = across, w = [(a ? -1 : 1) * d[i], (b ? -1 : 1) * d[j]];
      const spot = (n) => { const k = index.getX(n), x = at.getX(k) * 0.1, y = at.getY(k); return [w[0] * x + d.x * y, w[1] * x + d.y * y]; };
      for (let n = 0; n < index.count; n += 3) {
        const [p, q, r] = [spot(n), spot(n + 1), spot(n + 2)];
        assert.ok((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0, `turned by ${turn}`);
      }
    }
  });
test('both leave the mark by which the picture knows them', () => {
  for (const { material } of [weather.drops, flakes.mesh]) assert.ok(material.blending === THREE.CustomBlending && material.blendDstAlpha === THREE.ConstantAlphaFactor);
});
