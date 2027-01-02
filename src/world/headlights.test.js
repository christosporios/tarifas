import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { CSMShader } from 'three/examples/jsm/csm/CSMShader.js';
import { BEAM, Headlights, lowBeam } from './headlights.js';

test('the low beam takes the place of the round cone of three.js, once', () => {
  const text = lowBeam(CSMShader.lights_pars_begin);
  assert.equal(text.match(/void getSpotLightInfo\(/g).length, 1);
  assert.ok(!text.includes('getSpotAttenuation( spotLight'), 'the cone is gone');
  assert.equal(text.match(/#if/g).length, text.match(/#endif/g).length);
  assert.equal(text.match(/{/g).length, text.match(/}/g).length);
  assert.ok(text.indexOf('float fThrown') > text.indexOf('NUM_SPOT_LIGHTS > 0'), 'only where there is a spotlight: signs and cars ask for the same');
});

test('another text of three.js is refused, so that an update does not pass unseen', () => {
  assert.throws(() => lowBeam('void main() {}'));
});

test('the headlights stand before the cab, follow the slope of the road and nod with it', () => {
  const car = { x: 100, y: 50, z: 200, h: Math.PI / 2, road: (x, z) => (z - 200) * 0.1, springs: { nod: 0 } }, h = new Headlights(new THREE.Scene()), { light } = h;
  const slope = () => (light.target.position.y - light.position.y) / light.target.position.distanceTo(light.position);
  h.update(car, 1);
  assert.equal(light.intensity, BEAM);
  assert.ok(Math.abs(light.position.x - 100) < 1e-6 && light.position.z > 201 && light.position.y > 50.5);
  const up = slope();
  assert.ok(up > 0.07 && up < 0.12, `${up} on a street that climbs 10 %`);
  car.springs.nod = -0.05, h.update(car, 0);
  assert.ok(slope() < up - 0.03);
  assert.equal(light.intensity, 0);
});

test('high beams extend range and light even by day, and return to the dipped beam when switched off', () => {
  const car = { x: 0, y: 0, z: 0, h: 0, road: () => 0, springs: { nod: 0 }, highBeam: true };
  const beam = new Headlights(new THREE.Scene());
  beam.update(car, 0);
  assert.ok(beam.light.distance > 100 && beam.light.intensity > 0);
  car.highBeam = false;
  beam.update(car, 0);
  assert.equal(beam.light.distance, 0);
  assert.equal(beam.light.intensity, 0);
});
