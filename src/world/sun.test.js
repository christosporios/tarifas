import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CSMShader } from 'three/examples/jsm/csm/CSMShader.js';
import { oneSun, RINGS } from './sun.js';

const fading = (text) => { const from = text.indexOf('defined( CSM_FADE )'); return text.slice(from, text.indexOf('#elif defined (USE_SHADOWMAP)', from)); };

test('the sun shines once, after its three rings of shadow are put together', () => {
  const text = oneSun(CSMShader.lights_fragment_begin), part = fading(text);
  assert.equal(part.match(/RE_Direct\(/g).length, 1);
  assert.ok(part.indexOf('RE_Direct(') > part.indexOf('unroll_loop_end'), 'the light is outside the loop');
  assert.ok(part.includes('getDirectionalLightInfo( directionalLight, directLight );'), 'materials.js looks for this line to add the contact shadow');
  assert.ok(RINGS.includes('float ringShadow('));
  assert.equal(text.match(/#if/g).length, text.match(/#endif/g).length);
});

test('three.js can still unroll the loop over the rings', () => {
  const loop = /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;
  const found = [...fading(oneSun(CSMShader.lights_fragment_begin)).replaceAll('NUM_DIR_LIGHT_SHADOWS', '3').matchAll(loop)];
  assert.equal(found.length, 1);
  assert.equal(found[0][3].match(/{/g).length, found[0][3].match(/}/g).length);
});

test('another text of CSM is refused, so that an update of three.js does not pass unseen', () => {
  assert.throws(() => oneSun('void main() {}'));
});
