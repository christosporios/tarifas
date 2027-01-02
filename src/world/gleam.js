// Rain at night: every lamp, kiosk, traffic light and car draws a long streak of its own colour on the wet street.
// The street's own mirror (streetMirror in materials.js) only knows what the last picture shows, and a lamp is nearly always above its edge.
// So each light gets a narrow strip of ground between itself and the eye, and there we work out what wet asphalt makes of it.
// A few hundred triangles in one go, and only the strips cost pixels.
import * as THREE from 'three';
import { U } from './materials.js';
import { SMALL } from '../level.js';
import { ROAD_GLSL, roads } from './roads.js';
import { snow } from './snow.js';
import { carLights, height, LAMP, SHOWN } from './lights.js';

const MOST = SMALL ? 36 : 80, FAR = SMALL ? 75 : 110, PARTS = 7;
const LIFT = 0.16; // over the pavement too: a kerb is this high

export class Gleam {
  constructor(scene, city) {
    this.city = city;
    this.lamps = [];
    this.at = [1e9, 1e9];
    const g = new THREE.InstancedBufferGeometry(), pos = [], idx = [];
    for (let i = 0; i <= PARTS; i++) pos.push(-1, i / PARTS, 0, 1, i / PARTS, 0);
    for (let i = 0; i < PARTS; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    const own = (n) => new THREE.InstancedBufferAttribute(new Float32Array(MOST * n), n).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('light', (this.light = own(4))); // where it is, and how wide
    g.setAttribute('tone', (this.tone = own(3)));
    g.setAttribute('ground', (this.ground = own(4))); // how high the street is under the eye, at a third, at two thirds of the way and under the light
    g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { tNoise: U.noise, uWet: U.wet, uRain: U.rain, uNight: U.night, uTime: U.time, prevDepth: U.prevDepth, prevVP: U.prevVP, clip: U.clip, ...(snow.on && { ...roads.uniforms, uLie: snow.lie }) },
      vertexShader: /* glsl */ `
        attribute vec4 light, ground; attribute vec3 tone; varying vec3 vP, vL, vTone; varying vec2 vAt; flat varying float vWide;
        uniform highp sampler2D prevDepth; uniform mat4 prevVP; uniform vec2 clip; uniform float uWet, uNight;
        /** Whether anything stood before it in the last picture. Over the edge of that we go by what stands at the edge. */
        float seen(vec3 p) {
          vec4 c = prevVP * vec4(p, 1.);
          if (c.w < 1.) return 0.;
          vec2 q = c.xy / c.w * .5 + .5; float n = 0.;
          for (int i = 0; i < 4; i++) {
            vec2 u = clamp(q + vec2(i < 2 ? -.004 : .004, (i & 1) == 0 ? -.006 : .006), .01, .99);
            float d = textureLod(prevDepth, u, 0.).r;
            n += step(c.w - 1.6, clip.x * clip.y / (clip.y - d * (clip.y - clip.x)));
          }
          return n * .25;
        }
        void main(){
          vec3 E = cameraPosition, L = light.xyz; vec2 way = L.xz - E.xz; float D = max(length(way), .1); way /= D;
          float e = max(E.y - ground.x, .3), h = max(L.y - ground.w, .2), mid = e / (e + h);
          float from = max(min(2.2 / D, .8), mid * .16), s = from * pow(min(1., mid + (1. - mid) * .92) / from, position.y);
          float g = s * 3., y = g < 1. ? mix(ground.x, ground.y, g) : g < 2. ? mix(ground.y, ground.z, g - 1.) : mix(ground.z, ground.w, g - 2.);
          float dE = length(vec2(s * D, e)), dL = length(vec2((1. - s) * D, h));
          // as far to the side as rough water still turns the light our way
          float wide = .34 * (e / dE + h / dL) / (1. / dE + 1. / dL) + light.w;
          vP = vec3(E.x + way.x * s * D - way.y * position.x * wide, y + ${LIFT}, E.z + way.y * s * D + way.x * position.x * wide);
          vL = L; vAt = position.xy; vWide = light.w;
          vTone = tone * uNight * smoothstep(.05, .7, uWet) * seen(L);
          gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
          if (max(vTone.r, max(vTone.g, vTone.b)) < .01) gl_Position = vec4(2., 2., 2., 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D tNoise; uniform float uWet, uRain, uTime; varying vec3 vP, vL, vTone; varying vec2 vAt; flat varying float vWide;${snow.on ? `uniform float uLie; ${ROAD_GLSL}` : ''}
        void main(){
          vec2 p = vP.xz; vec3 a = texture2D(tNoise, p * .0113).rgb, b = texture2D(tNoise, p * .047 + .3).rgb;
          // the same puddles as in the street itself
          float pud = smoothstep(.70 - .115 * uWet, .73 - .075 * uWet, a.r * .55 + b.r * .45) * uWet;
          vec2 grit = texture2D(tNoise, p * .83).rg - .5, drops = texture2D(tNoise, p * 1.7 + vec2(uTime * .9, -uTime * .7)).rg - .5;
          vec3 N = normalize(vec3(grit * mix(.16, .015, pud) + drops * uRain * .07, 1.).xzy);
          vec3 V = cameraPosition - vP, L = vL - vP; float d2 = dot(L, L), dL = sqrt(d2); V = normalize(V); L /= dL;
          vec3 H = normalize(V + L); float nh = max(dot(N, H), 0.), nl = max(L.y, .01), nv = max(V.y, .01);
          float r = mix(.12, .03, pud), k = r + vWide / (2. * dL + 1.), q = nh * nh * (k * k - 1.) + 1., D = r * r / (3.1416 * q * q), far = 1. - max(dot(V, H), 0.);
          float F = .03 + .97 * far * far * far * far * far, G = .5 / (nl * sqrt(nv * nv * (1. - r * r) + r * r) + nv * sqrt(nl * nl * (1. - r * r) + r * r));
          vec3 c = vTone * (.45 * D * F * G * nl / d2);
          float most = max(c.r, max(c.g, c.b)), side = 1. - vAt.x * vAt.x;
          ${snow.on ? 'road(p); c *= mix(1., rOn, uLie); /* snow beside the street does not shine */' : ''}gl_FragColor = vec4(c / (1. + most * .4) * side * side * smoothstep(0., .12, vAt.y) * smoothstep(1., .9, vAt.y), 1.);
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
    scene.add(this.mesh);
  }

  /** The lamps and windows round here. They stand still, so we ask only once in a while. */
  look(x, z) {
    if (this.version === this.city.version && Math.hypot(x - this.at[0], z - this.at[1]) < 12) return;
    this.version = this.city.version;
    this.at = [x, z];
    this.lamps.length = 0;
    for (const { d } of [...this.city.around(x, z, FAR), { d: this.city.dressing }, { d: this.city.south }, { d: this.city.dytika }, ...(this.city.round || []).map((d) => ({ d }))]) {
      const L = d?.glows;
      if (!L) continue;
      for (let k = 0; k < L.length; k += 7) {
        const far = Math.hypot(L[k] - x, L[k + 2] - z);
        if (far > FAR + 12) continue;
        const r = L[k + 3], big = r > LAMP, power = r * r * (big ? 1 : 1.5);
        this.lamps.push({ x: L[k], z: L[k + 2], y: L[k + 1] + height(r), foot: L[k + 1], wide: big ? 0.12 : 0.7, tone: [L[k + 4] * power, L[k + 5] * power, L[k + 6] * power] });
      }
    }
  }

  /** eye: the camera. cars: what is drawn of the traffic. below: it is under a street, where nothing is wet. */
  update(eye, cars, signals, below) {
    const g = this.mesh.geometry, { x, z } = eye.position, H = this.city.H;
    this.mesh.visible = U.wet.value > 0.05 && U.night.value > 0.05 && !below;
    if (!this.mesh.visible) return;
    this.look(x, z);
    eye.getWorldDirection(_d);
    const all = (this.all ??= []), flat = Math.hypot(_d.x, _d.z) || 1, fx = _d.x / flat, fz = _d.z / flat, wide = Math.tan((eye.fov * Math.PI) / 360) * Math.max(1, eye.aspect) + 0.1;
    all.length = 0;
    // a streak runs from the light straight to the eye: what is out of sight to the side has its own out of sight as well
    const add = (px, py, pz, foot, size, r, gr, b, weight) => {
      const dx = px - x, dz = pz - z, u = dx * fx + dz * fz, far = Math.hypot(dx, dz);
      if (u < 2 || far > FAR || Math.abs(dz * fx - dx * fz) > u * wide + 2) return;
      const fade = Math.min(1, (FAR - far) / 18);
      all.push({ px, py, pz, foot, size, r: r * fade, g: gr * fade, b: b * fade, first: far / weight });
    };
    for (const l of this.lamps) add(l.x, l.y, l.z, l.foot, l.wide, ...l.tone, l.wide < 0.5 ? 1.3 : 0.8);
    for (const list of cars) for (const c of list) {
      if (c.deck < -1 || Math.abs(c.x - x) > FAR || Math.abs(c.z - z) > FAR) continue;
      for (const [px, pz, h, r, gr, b] of carLights(c, x, z, _l)) { const y = H(px, pz) + (c.deck || 0); add(px, y + h, pz, y, 0.1, r, gr, b, 1.2); }
    }
    signals.lit(x, z, FAR, (px, py, pz, foot, state) => add(px, py, pz, foot, 0.1, ...SHOWN[state].map((v) => v * 9), 1.6));
    if (all.length > MOST) all.sort((a, b) => a.first - b.first).length = MOST;
    const under = H(x, z);
    all.forEach((l, i) => {
      this.light.array.set([l.px, l.py, l.pz, l.size], i * 4);
      this.tone.array.set([l.r, l.g, l.b], i * 3);
      this.ground.array.set([under, H(x + (l.px - x) / 3, z + (l.pz - z) / 3), H(x + ((l.px - x) * 2) / 3, z + ((l.pz - z) * 2) / 3), l.foot], i * 4);
    });
    g.instanceCount = all.length;
    this.light.needsUpdate = this.tone.needsUpdate = this.ground.needsUpdate = true;
  }
}
const _d = new THREE.Vector3(), _l = [];
