// The jets of the fountains of Volos, white foam that never stands still, after ../larissa/water.js. The basins are in squares-plan.js. How the ones on Πλατεία Ελευθερίας go is a guess; those of the roundabout at the town hall are from
// photographs (volosinfo.gr).
import * as THREE from 'three';
import { U } from '../../world/materials.js';
import { SQUARES } from './squares-plan.js';

/** a: [from side to side, up, metres wide, metres high]. A jet has all its corners at its foot and turns to whoever looks. */
const water = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: U.time, uDay: U.day, uNight: U.night },
  vertexShader: /* glsl */ `attribute vec4 a; attribute float own; varying vec4 vA; varying float vOwn;
    void main(){
      vA = a; vOwn = own; vec4 w = modelMatrix * vec4(position, 1.);
      vec2 to = normalize(cameraPosition.xz - w.xz + 1e-4); w.xyz += vec3(to.y, 0., -to.x) * a.x * a.z * 1.7 + vec3(0., a.y * a.w * 1.25, 0.);
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: /* glsl */ `uniform float uTime, uDay, uNight; varying vec4 vA; varying float vOwn;
    float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
    void main(){
      float t = uTime * 3.2, h = 1. + .1 * sin(uTime * 2.3 + vOwn * 9.) + .22 * (noise(vec2(uTime * 2.1, vOwn * 31.)) - .5), y = vA.y * 1.25 / h, x = vA.x * 1.7;
      vec2 p = vec2(x * 2.6 + vOwn * 17., vA.y * vA.w * 3.6 - t);
      float n = noise(p) * .6 + noise(p * 2.7) * .4, wide = mix(1.05, .3, clamp(y, 0., 1.)) * (.62 + .75 * n);
      float body = smoothstep(wide, wide * .55, abs(x)) * smoothstep(1.02, .82, y + .3 * (n - .5));
      float drops = step(.83, noise(vec2(x * 11. + vOwn * 53., vA.y * vA.w * 11. - t * 2.))) * smoothstep(1.5, .6, abs(x)) * smoothstep(1.25, .7, y);
      float alpha = max(body * .93, drops * .6);
      if (alpha < .02) discard;
      gl_FragColor = vec4((vec3(.95, .98, 1.) * (.88 * uDay + .05) + vec3(.62, .68, .72) * uNight * .85) * (.74 + .4 * (n - .3) + .1 * y), alpha);
    }`,
});

export function dress(scene, city) {
  for (const { x, z, r, high, jets } of Object.values(SQUARES).flatMap((s) => s.basins || [])) {
    const p = [], a = [], own = [], index = [];
    for (const [k, [u, v, up, wide]] of jets.entries()) {
      for (const [side, top] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) p.push(u, 0, v), a.push(side, top, wide, up), own.push((k * 0.37) % 1);
      index.push(...[0, 1, 2, 0, 2, 3].map((e) => k * 4 + e));
    }
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)).setAttribute('a', new THREE.Float32BufferAttribute(a, 4)).setAttribute('own', new THREE.Float32BufferAttribute(own, 1)).setIndex(index);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), r + 3); // the jets have no size before the shader gives them one
    const m = new THREE.Mesh(g, water);
    m.position.set(x, city.H(x, z) + 0.14 + high - 0.2, z);
    scene.add(m);
  }
}
