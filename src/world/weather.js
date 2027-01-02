// Clouds roll in, it rains, the streets shine, then they dry.
import * as THREE from 'three';
import { U } from './materials.js';
import { roads } from './roads.js';
import { LOOK } from '#look';
import { airAt, skyAt, SLUSH } from '../game/clock.js';
import { aim, Flakes, SHINE, shines } from './flakes.js';
import { snow } from './snow.js';
import { FALLING } from '../picture/rebuild.js';

export class Weather {
  constructor(scene, city, nav, clock) {
    this.city = city;
    this.clock = clock;
    this.nav = roads.nav = nav; // wet and dry, the asphalt is worn along the lanes
    this.mode = 'auto'; // the city's. The others, 'clear', 'rain' and 'snow', are for tests
    this.cover = this.rain = this.wet = this.snow = this.lie = 0;
    this.felt = 0; // the rain on the cab itself: none under a roof
    this.target = { cover: 0, rain: 0, snow: 0, lie: 0 };
    this.snap();

    const N = 3200;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: N * 4 }, Math.random), 4));
    g.instanceCount = N;
    this.uni = { amt: U.rain, time: U.time, vel: { value: new THREE.Vector3() }, col: { value: new THREE.Color() }, res: { value: 900 }, ...shines() };
    this.drops = new THREE.Mesh(g, new THREE.ShaderMaterial({
      ...FALLING, uniforms: this.uni,
      vertexShader: /* glsl */ `
        attribute vec4 seed; uniform float amt, time, res; uniform vec3 vel, col; varying vec3 vC; varying float vA; varying vec2 vU;
        ${SHINE}
        const vec3 BOX = vec3(26., 15., 26.);
        void main(){
          vec3 fall = vec3(.9, -9.2 - seed.w * 2., .5);
          vec3 p = mod(seed.xyz * BOX + fall * time - cameraPosition, BOX) - BOX * .5 + cameraPosition;
          vec3 streak = (fall - vel) * .028;
          vec4 a = viewMatrix * vec4(p, 1.), b = viewMatrix * vec4(p + streak, 1.);
          vec2 d = normalize(b.xy / max(-b.z, .1) - a.xy / max(-a.z, .1) + 1e-5);
          vec4 v = mix(a, b, position.y);
          float w = max(.0032, -v.z * 1.1 / res);
          v.xy += vec2(d.y, -d.x) * position.x * w; // the other way round it shows its back, and is not drawn
          float dist = length(a.xyz);
          vA = step(seed.w, amt * 1.15) * smoothstep(1.9, 3.4, dist) * smoothstep(14., 7., dist);
          // Hidden is a whole drop or none of it. Beside the eye one end is before us and the other behind: with only that one hidden, a broken line runs across the picture.
          bool gone = vA < .01 || max(a.z, b.z) > -.1;
          vA *= min(1., .0032 * res / (-v.z * 1.1) + .25);
          vU = vec2(position.x, position.y);
          vC = col;
          if (!gone) vC += shine(p) * .6, vA *= unroofed(p);
          gl_Position = projectionMatrix * v;
          if (gone) gl_Position = vec4(2., 2., 2., 1.);
        }`,
      fragmentShader: 'varying vec3 vC; varying float vA; varying vec2 vU; void main(){ float a = vA * .34 * (1. - vU.x * vU.x) * smoothstep(0., .25, vU.y) * smoothstep(1., .7, vU.y); if (a < .02) discard; gl_FragColor = vec4(vC, a); }',
    }));
    this.drops.frustumCulled = false;
    this.drops.renderOrder = 5;

    // splashes where drops land
    this.M = 260;
    const s = new THREE.InstancedBufferGeometry();
    s.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
    s.setIndex([0, 1, 2, 0, 2, 3]);
    this.sp = new THREE.InstancedBufferAttribute(new Float32Array(this.M * 4), 4).setUsage(THREE.DynamicDrawUsage);
    s.setAttribute('spot', this.sp);
    s.instanceCount = this.M;
    this.splash = new THREE.Mesh(s, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.uni,
      vertexShader: 'attribute vec4 spot; varying vec2 vU; varying float vT; void main(){ vT = spot.w; vU = position.xy; vec4 v = viewMatrix * vec4(spot.xyz, 1.); float s = .05 + .07 * vT; v.xy += vec2(position.x * s, position.y * s * 1.3); gl_Position = projectionMatrix * v; }',
      fragmentShader: 'uniform vec3 col; varying vec2 vU; varying float vT; void main(){ float r = length(vec2(vU.x, vU.y * 1.1)); float ring = smoothstep(.22, 0., abs(r - .35 - vT * .5)) * step(.05, vU.y); float dots = step(.45, fract(atan(vU.y, vU.x) * 2.2)); gl_FragColor = vec4(col, ring * (.35 + .65 * dots) * (1. - vT) * .55); }',
    }));
    this.splash.frustumCulled = false;
    this.splash.renderOrder = 4;
    scene.add(this.drops, this.splash);
    this.flakes = snow.on ? new Flakes(scene, snow.felt) : null;
  }

  set(mode) {
    this.mode = mode;
    if (mode === 'clear') Object.assign(this.target, { cover: 0.05, rain: 0, snow: 0, lie: 0 });
    if (mode === 'rain') Object.assign(this.target, { cover: 1, rain: 0.85, snow: 0, lie: 0 });
    if (mode === 'snow') Object.assign(this.target, { cover: 1, rain: 0, snow: 0.9, lie: 1 });
  }
  /** As it is now, for somebody who was not here: the last minutes in a moment. The streets take that long to dry. */
  snap() {
    if (this.mode !== 'auto') return void Object.assign(this, { cover: this.target.cover, rain: this.target.rain, snow: this.target.snow, lie: this.target.lie, wet: this.target.rain > 0 ? 1 : this.target.lie > 0 ? SLUSH : this.wet });
    this.wet = 0;
    for (let s = 360; s >= 0; s--) this.follow(1, this.clock.frame - s * 1000);
  }
  follow(dt, now) {
    if (this.mode === 'auto') {
      this.target = skyAt(now);
      // only what one sees: the city server asks skyAt itself how wet the streets are, and has to hear the same everywhere
      if (LOOK.clouds) this.target.cover += (1 - this.target.cover) * LOOK.clouds;
    }
    const go = (a, b, r) => a + Math.max(-r * dt, Math.min(r * dt, b - a));
    this.cover = go(this.cover, this.target.cover, 1 / 28);
    // rain waits for the clouds
    this.rain = go(this.rain, this.cover > 0.8 ? this.target.rain : 0, 1 / 14);
    this.snow = go(this.snow, this.target.snow, 1 / 14);
    this.lie = this.target.lie;
    this.wet = go(this.wet, this.rain > 0.03 ? 1 : this.lie > 0 ? SLUSH : 0, this.rain > 0.03 ? this.rain / 22 : 1 / 150);
  }

  update(dt, car, sky) {
    this.follow(dt, this.clock.frame);
    sky.air = this.air ?? airAt(this.clock.frame, LOOK.airs); // air: for tests
    sky.snow = this.snow, sky.lie = this.lie;
    snow.lie.value = this.lie;
    snow.felt.value += ((car.roofed ? 0 : this.snow) - snow.felt.value) * Math.min(1, dt * 6);
    this.flakes?.update(car, sky, U.night.value);
    this.felt += ((car.roofed ? 0 : this.rain) - this.felt) * Math.min(1, dt * 6);
    U.rain.value = this.felt;
    U.wet.value = this.wet;
    this.drops.visible = this.splash.visible = this.felt > 0.01;
    if (!this.drops.visible) return;
    const c = Math.cos(car.h), s = Math.sin(car.h);
    this.uni.vel.value.set(c * car.v, 0, s * car.v);
    this.uni.res.value = U.tall.value * 0.9;
    this.uni.col.value.copy(sky.scene.fog.color).multiplyScalar(1.5).addScalar(0.02 + U.night.value * 0.05);
    aim(this.uni, car, U.night.value);
    const A = this.sp.array;
    for (let i = 0; i < this.M; i++) {
      const o = i * 4;
      A[o + 3] += dt * 4.5;
      if (A[o + 3] >= 1 || A[o + 3] === 0) {
        if (Math.random() > this.felt) {
          A[o + 1] = -999;
          A[o + 3] = Math.random() * 0.5;
          continue;
        }
        const d = 3 + Math.random() * Math.random() * 26, a = car.h + (Math.random() - 0.5) * 2.4;
        const x = car.x + Math.cos(a) * d + c * car.v * 0.2, z = car.z + Math.sin(a) * d + s * car.v * 0.2;
        A[o] = x;
        A[o + 1] = car.road(x, z) + (this.nav.offRoad(x, z) ? 0.15 : 0.01);
        A[o + 2] = z;
        A[o + 3] = Math.random() * 0.2;
      }
    }
    this.sp.needsUpdate = true;
  }
}
