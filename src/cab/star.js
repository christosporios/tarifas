// The star at the end of the bonnet, for every Mercedes in the garage (boards.js), and what polished metal in the cab sees, which the finer pass (fine.js) needs as well.
// It wears the shaders the cab has already, so nothing has to be compiled for it.
import * as THREE from 'three';
import { STAR } from '../actors/logos.js';
import { SMALL } from '../level.js';
import { U } from '../world/materials.js';
import { deck } from './body.js';
import { mesh, V } from './kit.js';
import { pack } from './pack.js';

/** Of the same shader as m, and another colour. */
export function like(m, more) {
  const c = new m.constructor().copy(m);
  c.onBeforeCompile = m.onBeforeCompile;
  c.setValues(more);
  return c;
}
export const lathe = (points, n) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), n);

/** What polished gold sees in here, made once: by day the windows between their pillars, by night a street with its lamps, all the way round, so that they can stream past. x: ahead, y: up, z: right. */
export function mirrored(cabin, night) {
  const made = (cabin.gleams ??= {});
  if (made[night]) return made[night];
  const scene = new THREE.Scene(), ball = new THREE.Mesh(new THREE.SphereGeometry(5, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d;
      float in2(float x, float a, float b, float s){ return smoothstep(a - s, a + s, x) * smoothstep(b + s, b - s, x); }
      void main(){
        vec3 n = normalize(d), c; ${night ? `
        float a = atan(n.y, n.x) * 4. / 3.14159, k = abs(fract(a) - .5), side = abs(n.z); // eight pairs of lamps
        c = vec3(.008, .009, .016) + vec3(.035, .021, .01) * in2(side, .35, .9, .2);
        c += vec3(9., 5.2, 2.1) * smoothstep(.13, .03, length(vec2(k, (side - .42 - .1 * sin(floor(a) * 2.4)) * 1.9)));
        c += vec3(1.5, 1.1, .7) * in2(side, .72, .8, .015) * in2(k, .1, .3, .02) * step(.4, fract(sin(floor(a) * 12.98) * 43.7)); // and a lit window here and there` : `
        float az = atan(n.z, n.x), side = abs(az), up = n.y; // 0: ahead, a half turn: behind
        float glass = in2(up, -.12 - .1 * cos(side), .5, .025) * (1. - in2(side, .92, 1.12, .02)) * (1. - in2(side, 1.82, 1.96, .02)) * (1. - in2(side, 2.42, 2.72, .02));
        vec3 out_ = mix(vec3(1.05, .9, .72), vec3(1.75, 1.9, 2.1), smoothstep(.0, .34, up)); // houses, then sky
        out_ = mix(vec3(.4, .37, .33), out_, smoothstep(-.06, .03, up)); // and the street
        c = mix(vec3(.05, .036, .026) + vec3(.2, .185, .165) * smoothstep(.35, .8, up), out_, glass);
        c += vec3(1.1, .62, .08) * in2(up, -.34, -.2, .02) * smoothstep(.75, .5, side); // its own yellow, ahead`}
        gl_FragColor = vec4(c, 1.);
      }`,
  }));
  scene.add(ball);
  const { texture } = cabin.pmrem.fromScene(scene, 0, 0.1, 20, { size: 128 }); // as large as the cabin's own: of the same shader
  ball.geometry.dispose(), ball.material.dispose();
  return (made[night] = texture);
}

/** Five points, as on the badge (actors/logos.js), upright on a small foot. x: ahead, y: up from the paint, z: right. It is seen from behind, two metres and a half away. */
export function star(cabin) {
  const g = new THREE.Group(), few = SMALL, R = 0.05, FOOT = 0.013, mid = FOOT + R * 0.72, mat = like(cabin.mat.chrome, { roughness: 0.07 });
  // every point is a ridge that falls off to both sides. The foot goes in between the two lowest
  const n = STAR.points * 2, at = (k) => { const a = (k * Math.PI * 2) / n, r = R * (k % 2 ? STAR.in : STAR.out); return V(0, mid + Math.cos(a) * r, Math.sin(a) * r); }, p = [];
  for (const s of [-1, 1]) for (let k = 0; k < n; k++) {
    const three = [V(s * 0.0085, mid, 0), at(k), at(k + 1)];
    for (const q of s < 0 ? three : three.reverse()) p.push(q.x, q.y, q.z);
  }
  const arms = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
  arms.computeVertexNormals(); // no corner is shared, so every face stays flat
  mesh(arms, mat, g, false);
  mesh(lathe([[0.0001, -0.003], [0.0135, -0.003], [0.0135, 0.0012], [0.0125, 0.0024], [0.0075, 0.0042], [0.005, 0.0075], [0.0046, mid - R * STAR.in * 0.9]], few ? 12 : 28), mat, g, false);
  pack([g]);
  g.position.set(2.06, deck(2.06, 0), 0);
  return { star: g, chrome: mat };
}
/** It stands outside, in the same light as the paint around it, and at night under the lamps of the street. travel: metres driven. */
export function shines(cabin, chrome, travel) {
  const n = U.night.value, dark = n > 0.5;
  chrome.envMap = dark ? mirrored(cabin, true) : cabin.mat.paint.envMap;
  chrome.envMapIntensity = dark ? n * 3 : 2.2;
  chrome.envMapRotation.z = dark ? (travel * 0.045) % (Math.PI * 2) : 0;
}
