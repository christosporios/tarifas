// Numbers that are put together from parts, in a city whose picture is turned round (src/side.js): they have to be put together from the other end.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

process.env.CITY_ID = 'london'; // before anything asks which city it is
await import('../here/node.js');
const { ROOF_GLSL } = await import('./roofsign.js'), { plate, plates } = await import('../world/numbers.js');

test('the number on a roof begins at the right end, which is the left one in the picture', () => assert.match(ROOF_GLSL, /return 1\.;\s+left = k;/));

test('and so does that of a house, whose parts meet without a line', () => {
  const at = (u) => [u, 0], hung = [], P = { quad: (a, b) => (hung.push([a[0], b[0]]), { part() {} }) };
  plate(P, 123, 0, 2, at, [0, 0, 1]);
  const [[one, to], [from, end]] = hung; // the 1, then the 23
  assert.ok(Math.abs(end - one) < 1e-9 && from < end && one < to, '23 ends where the 1 begins');
  const drawn = new Map(), g = new Proxy({}, { get: (o, k) => (k === 'fillText' ? (text) => drawn.set(`${text} ${o.textAlign}`, 1) : k in o ? o[k] : () => {}), set: (o, k, v) => ((o[k] = v), true) });
  plates(g);
  assert.ok(drawn.has('00 right') && drawn.has('1 left'));
});

test('what a cab has from the garage is drawn here too, on British plates and the right way round', async () => {
  // On 2 January 2027 the first drivers of London had an error instead: the plain coat asks for the plate behind in yellow, and finery.js looked for the Greek line
  Object.assign(globalThis, { location: { search: '?q=high' }, matchMedia: () => ({ matches: false, addEventListener() {} }), Path2D: class {} });
  const canvas = new Proxy({}, { get: () => () => {}, set: () => true });
  globalThis.document = { createElement: () => ({ getContext: () => canvas }) };
  const { coat } = await import('./models.js'), { refine } = await import('./finery.js'), { SIZES } = await import('./fits.js');
  for (const size of Object.values(SIZES)) coat({ lit(name, material, patch) {
    const { vertexShader, fragmentShader } = THREE.ShaderLib.physical, s = { uniforms: {}, vertexShader, fragmentShader };
    patch(s);
    assert.match(s.fragmentShader, /deedNo < 0 \? vLin\.z : 1024\.\) \+ \(p\.x < 0\. \? \.25 : 0\.\), q, qx, qy\)/);
    assert.match(s.fragmentShader, /abs\(q\.y\) > \.36\) return c; q\.x = -q\.x;/); // the name that the shader writes itself
    assert.match(s.fragmentShader, /q\.x -= \.16 \* q\.y; q\.x = -q\.x;/);
    assert.match(s.fragmentShader, /float fitLogo\(vec2 q, vec2 px, float wide\)\{\n/); // and the picture of the logo is turned already, in brand.js
    assert.doesNotMatch(s.fragmentShader, /undefined|NaN|\$\{/);
    return material;
  } }, null, { rows: 20, width: 2112 }, (s) => refine(s, size));
});
