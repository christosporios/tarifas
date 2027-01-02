// Falling snow: one crowd of little discs, some near the eye and some further on, that the card moves by itself. It is there on New Year's Day only, see snow.js.
import * as THREE from 'three';
import { LIGHT, SMALL } from '../level.js';
import { NEW } from '../look.js';
import { FALLING } from '../picture/rebuild.js';
import { ambient, AMBIENT_GLSL } from './ambient.js';
import { BEAM } from './headlights.js';
import { LAMP_GLSL } from './lamplight.js';
import { lamplight, U } from './materials.js';

const N = LIGHT ? 1500 : SMALL ? 2200 : 3400, NEAR = Math.round(N * 0.5);
const ROOFS = NEW && !LIGHT; // none in a tunnel that one looks into

/** What falls through the light of lamps and of the cab's own headlights: shine(place), and unroofed(place), 0 in a tunnel. */
export const SHINE = /* glsl */ `uniform vec3 beamTo, beamCol; uniform vec4 beamAt; ${LAMP_GLSL}${ROOFS ? AMBIENT_GLSL : ''}
        vec3 shine(vec3 p){
          vec3 on = p - beamAt.xyz; float ahead = max(dot(on, beamTo), .01), x = dot(on, vec3(-beamTo.z, 0., beamTo.x)) / ahead, y = on.y / ahead;
          return beamCol * beamAt.w * step(.05, ahead) * exp(-3.6 * x * x) * mix(.05, 1., smoothstep(.05, -.03, y)) / (1. + ahead * ahead * .02) + lampLight(p, vec3(0.)) * 1.9;
        }
        float unroofed(vec3 p){ ${ROOFS ? 'ambientAt(p, vec3(0.)); return 1. - aBore * ambK;' : 'return 1.;'} }`;
export const shines = () => ({
  beamAt: { value: new THREE.Vector4() }, beamTo: { value: new THREE.Vector3() }, beamCol: { value: new THREE.Color() },
  tLamp: lamplight.map, uLampAt: lamplight.at, uLampFar: lamplight.far, uLampEye: lamplight.eye, uLampOn: U.night, ...(ROOFS && ambient.uniforms),
});
export function aim(uni, car, lights) {
  const c = Math.cos(car.h), s = Math.sin(car.h);
  uni.beamAt.value.set(car.x + c * 1.9, car.y + 0.72, car.z + s * 1.9, lights), uni.beamTo.value.set(c, 0, s), uni.beamCol.value.setRGB(1, 0.88, 0.7).multiplyScalar(BEAM * 0.12);
}

export class Flakes {
  constructor(scene, amt) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: N * 4 }, Math.random), 4));
    g.instanceCount = N;
    this.uni = {
      amt, time: U.time, vel: { value: new THREE.Vector3() }, col: { value: new THREE.Color() }, res: { value: 900 }, ...shines(),
    };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      ...FALLING, uniforms: this.uni,
      vertexShader: /* glsl */ `
        attribute vec4 seed; uniform float amt, time, res; uniform vec3 vel, col; varying vec3 vC; varying float vA, vL; varying vec2 vU;
        ${SHINE}
        void main(){
          bool near = gl_InstanceID < ${NEAR}; float own = fract(seed.w * 57.), other = fract(seed.w * 91.);
          vec3 BOX = near ? vec3(14., 9., 14.) : vec3(46., 22., 46.);
          // the box lies before the eye, wherever it looks: behind it nobody counts them
          vec3 mid = cameraPosition - vec3(viewMatrix[0].z, 0., viewMatrix[2].z) * BOX.x * .42 + vec3(0., BOX.y * .2, 0.);
          vec3 fall = vec3(.55, -1.15 - .75 * own, .3);
          vec3 to = mod(seed.xyz * BOX + fall * time - mid, BOX) - BOX * .5, p = to + mid;
          float a = time * (.7 + own) + seed.x * 40., b = time * (.5 + .8 * other) + seed.z * 40.;
          p += vec3(sin(a) + .5 * sin(b * 2.3), .35 * sin(b), cos(b) + .5 * sin(a * 1.7)) * .16;
          p += vec3(sin(p.z * .21 + time * .5), 0., cos(p.x * .19 + time * .43)) * .22; // gusts, which take all of a place along
          vec4 v0 = viewMatrix * vec4(p, 1.), v1 = viewMatrix * vec4(p + (fall - vel) * .016, 1.);
          float dist = length(v0.xyz), r = near ? mix(.010, .027, own * own) : mix(.018, .045, own), px = -v0.z / res, wide = max(r, px * .95);
          vec3 rim = abs(to / BOX);
          vA = step(seed.w, amt) * smoothstep(.5, .4, max(rim.x, max(rim.y, rim.z))) * (near ? smoothstep(1.5, 2.2, dist) : smoothstep(5., 8., dist));
          bool gone = vA < .01 || max(v0.z, v1.z) > -.4;
          vec2 way = v1.xy / max(-v1.z, .1) * -v0.z - v0.xy; float len = length(way); vec2 d = len > 1e-4 ? way / len : vec2(0., 1.);
          vL = len / wide;
          vA *= .92 * min(1., r / wide * 1.5) * pow(1. / (1. + .6 * vL), .7);
          vU = vec2(position.x, mix(-1., vL + 1., position.y));
          vec4 v = v0; v.xy += d * vU.y * wide + vec2(d.y, -d.x) * vU.x * wide;
          vC = col;
          if (!gone) {
            vC += shine(p);
            vA *= unroofed(p);
          }
          gl_Position = gone ? vec4(2., 2., 2., 1.) : projectionMatrix * v;
        }`,
      fragmentShader: 'varying vec3 vC; varying float vA, vL; varying vec2 vU; void main(){ float a = vA * smoothstep(1., .3, length(vec2(vU.x, vU.y - clamp(vU.y, 0., vL)))); if (a < .06) discard; gl_FragColor = vec4(vC, a); }',
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    scene.add(this.mesh);
  }
  update(car, sky, lights) {
    this.mesh.visible = this.uni.amt.value > 0.01;
    if (!this.mesh.visible) return;
    const c = Math.cos(car.h), s = Math.sin(car.h), { uni } = this;
    uni.vel.value.set(c * car.v, 0, s * car.v);
    uni.res.value = U.tall.value * 0.9;
    uni.col.value.copy(sky.scene.fog.color).multiplyScalar(1.25);
    aim(uni, car, lights);
  }
}
