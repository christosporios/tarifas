import * as THREE from 'three';
import { U } from './materials.js';
import { NEW } from '../look.js';
import { LIGHT } from '../level.js';
import { EYES } from '../picture/quad.js';
import { sunAt } from '../game/clock.js';
import { cloudPhoto } from './photo.js';
import { turn } from '../side.js';

const HOME = [[0, 0.36], [1, 0.24], [2.5, 0.12], [5, 0.08], [6.5, 0.3], [8, 0.4], [17, 0.4], [20, 0.6], [22.5, 0.56], [24, 0.36]];
/** The share of homes with a light on: most at supper time, very few before dawn. */
export function awake(hour) {
  const k = Math.max(1, HOME.findIndex(([h]) => h >= hour)), [[h0, a0], [h1, a1]] = [HOME[k - 1], HOME[k]];
  return a0 + ((a1 - a0) * (hour - h0)) / (h1 - h0);
}

const c = (h) => new THREE.Color(h);
/** The density of three.js's own fog on a clear day. */
export const CLEAR = 0.00013;
// sun elevation (deg): zenith, horizon, sun colour, sun strength, ambient, exposure
const KEYS = [
  [-18, c(0x050a16), c(0x141a28), c(0x8fa6d8), 0.2, 0.7, 1.4],
  [-9, c(0x091226), c(0x20263c), c(0x8fa6d8), 0.2, 0.7, 1.35],
  [-4, c(0x17264c), c(0x655a72), c(0xd08a72), 0.05, 0.6, 1.12],
  [0, c(0x35507f), c(0xe0946a), c(0xff8f4d), 0.8, 0.8, 1.15],
  [5, c(0x4a74a6), c(0xf0bd8c), c(0xffa45c), 4.0, 0.9, 1.1],
  [14, c(0x4580bd), c(0xdcd4c2), c(0xffd7a8), 5.4, 0.95, 1.0],
  [35, c(0x3a78bd), c(0xb9d0e0), c(0xffebcf), 6.4, 1.0, 0.94],
  [70, c(0x3474bd), c(0xaecbe2), c(0xfff2de), 6.6, 1.0, 0.92],
];

/** The sky in a direction, for whoever draws it and for the sea, which mirrors it. soft: as rough water sees it, without the sun's own disc and the stars, and clouds from this
    step between the sizes of their picture. */
export const heaven = (soft) => /* glsl */ `
uniform vec3 zenith, horizon, sunCol, sunDir; uniform float night, time, glow, cover; uniform sampler2D tNoise;
${NEW ? '#define PHOTO\n uniform sampler2D tCloud; uniform float dim, dusk; ' + EYES : ''}
float hash(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
vec3 heaven(vec3 d){
  float up = max(d.y, 0.);
  vec3 col = mix(horizon, zenith, pow(smoothstep(0., .75, up), .55));
  float s = max(dot(d, sunDir), 0.);
  #ifdef PHOTO
  float west = 0., rose = 0.;
  if (dusk > .01) {
    // what Athens was called violet-crowned for: gold low in the west, rose above it, and in the east a pink belt over the blue shadow of the earth
    float side = dot(normalize(d.xz + 1e-5), normalize(sunDir.xz)), away = smoothstep(.25, -.75, side) * dusk, lum = dot(mix(horizon, zenith, .3), vec3(.3, .5, .2));
    west = pow(max(side * .5 + .5, 0.), 3.) * dusk; // a power of less than nothing is no number, and rounding is enough for that
    rose = smoothstep(.02, .2, up) * smoothstep(.62, .2, up);
    col = mix(col, vec3(1.9, .62, .16) * lum, west * .85 * exp(-up * 7.));
    col = mix(col, vec3(1.55, .62, .74) * lum, (west * .6 + .07 * dusk) * rose * (.3 + .7 * glow));
    col = mix(col, vec3(1.42, .78, 1.02) * lum, away * .75 * smoothstep(.03, .14, up) * smoothstep(.42, .16, up));
    col = mix(col, vec3(.62, .64, 1.06) * lum, away * .7 * smoothstep(.13, .02, up));
  }
  #endif
  col += sunCol * (pow(s, 6.) * .10 + pow(s, 60.) * .28) * glow;
  DISC
  #ifdef PHOTO
  if (d.y > 0. && cover < .99) {
    // clouds photographed over Kloofendal, turned so that their bright side is towards our sun
    float az = atan(d.z, d.x) - atan(sunDir.z, sunDir.x); vec2 q = vec2(az / 6.28318 + .5947 + time * .00004, 1. - asin(clamp(d.y, 0., 1.)) / 1.5708);
    CLOUD float b = k.g * k.g * 2.4;
    vec3 white = vec3(dot(mix(horizon, zenith, .35), vec3(.3, .5, .2)));
    vec3 cc = (white * vec3(.95, .98, 1.06) * (.35 + .62 * b) + sunCol * glow * .34 * b) * (1. - .93 * night) + vec3(.03, .024, .02) * night;
    cc += dusk * (vec3(.62, .20, .10) * west + vec3(.13, .05, .07)) * (.3 + .7 * glow) * (.25 + .75 * b); // lit from below
    col = mix(col, mix(cc, horizon * 1.1, .55 * smoothstep(.2, .0, d.y)), k.r * .94 * (1. - cover));
  }
  #else
  // thin high cloud
  if (d.y > .02) {
    vec2 p = d.xz / (d.y + .18);
    float n = texture2D(tNoise, p * .06 + time * .0004).r * .6 + texture2D(tNoise, p * .19 + .4).g * .4;
    float cl = smoothstep(.5, .78, n) * smoothstep(.02, .22, d.y) * .55;
    vec3 cc = mix(horizon * 1.25 + sunCol * .12 * glow, vec3(.03, .035, .05), night * .85);
    col = mix(col, cc, cl);
  }
  #endif
  if (cover > .01) {
    // rolling rain cloud: darker bellies, thinner towards the horizon
    vec2 p = d.xz / (max(d.y, 0.) + .22);
    float n = texture2D(tNoise, p * .05 + time * .0016).r * .55 + texture2D(tNoise, p * .13 - time * .0011).r * .3 + texture2D(tNoise, p * .37).g * .15;
    float lum = dot(mix(horizon, zenith, .4), vec3(.3, .5, .2));
    vec3 grey = mix(vec3(.74, .78, .84), vec3(1., .74, .52), night * .6) * (lum * .95 + night * .018);
    vec3 cc = grey * mix(.62, 1.22, smoothstep(.34, .68, n)) * mix(1.12, .86, smoothstep(0., .6, up));
    col = mix(col, cc, cover * smoothstep(-.05, .04, d.y) * mix(smoothstep(.62 - .5 * cover, .8 - .5 * cover, n), 1., cover));
  }
  STARS
  col += vec3(.052, .034, .022) * night * exp(-up * 5.); // the city's own glow
  if (d.y < 0.) col = mix(horizon * .9, vec3(.30, .28, .25) * (.25 + horizon) * .8, smoothstep(0., .3, -d.y));
  #ifdef PHOTO
    col *= pow(max(1., eyes().x), -.55 * dim); // as a camera's graduated filter would
  #endif
  return col;
}`.replace('DISC', soft ? '' : 'col += sunCol * smoothstep(.99985, .99995, s) * 40. * glow * step(0., d.y);')
  .replace('STARS', soft ? '' : `vec3 g = floor(d * 620.);
  col += step(.9994, hash(g)) * (1. - cover) * night * smoothstep(.15, .6, d.y) * .16 * hash(g + 3.);`)
  .replace('CLOUD', soft ? `vec3 k = textureLod(tCloud, q, ${soft.toFixed(1)}).rgb;` : `vec2 gx = dFdx(q), gy = dFdy(q); gx.x -= floor(gx.x + .5); gy.x -= floor(gy.x + .5);
    vec3 k = textureGrad(tCloud, q, gx, gy).rgb;`);

export class Sky {
  constructor(renderer, scene, csm) {
    this.renderer = renderer;
    this.scene = scene;
    this.csm = csm;
    this.sun = new THREE.Vector3(0, 1, 0);
    this.dusk = { value: 0 }; // 1 while the sun stands on the horizon
    this.uniforms = {
      zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() },
      sunDir: { value: this.sun }, cover: { value: 0 }, night: U.night, tNoise: U.noise, time: U.time, glow: { value: 1 },
      tCloud: { value: null }, dim: { value: 1 }, tEyes: U.eyes, dusk: this.dusk,
    };
    if (NEW) cloudPhoto().then((t) => ((this.uniforms.tCloud.value = t), (this.lastElev = 999)));
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.uniforms,
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position.z = gl_Position.w; }',
      fragmentShader: /* glsl */ `
        varying vec3 vD; ${heaven()}
        void main(){ gl_FragColor = vec4(heaven(normalize(vD)), 1.); }`,
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat);
    this.dome.frustumCulled = false;
    this.dome.renderOrder = 100; // after all that is solid, and behind it: so only those dots are worked out where one sees the sky. Before the houses it was the whole picture, two milliseconds on a small card
    scene.add(this.dome);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xa89878, 0.3);
    // Light bounced between pale facades: what keeps Athenian side streets bright in the shade.
    this.bounce = new THREE.AmbientLight(0xffecd2, 0.3);
    scene.add(this.hemi, this.bounce);
    this.cover = 0;
    scene.fog = new THREE.FogExp2(0xffffff, 0.00022);

    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.envScene = new THREE.Scene();
    this.envDome = new THREE.Mesh(this.dome.geometry, mat);
    this.envDome.frustumCulled = false;
    this.envScene.add(this.envDome);
    this.snow = this.lie = 0; // how hard it snows and how much of it lies: weather.js
    this.air = 1; // how thick it is today: airAt in weather.js
    this.lastElev = 999;
    this.lastCover = 0;
    this.tmp = { a: new THREE.Color(), b: new THREE.Color() };
  }

  /** hour: 0-24, as clocks show it there. */
  set(hour, cover = this.cover) {
    this.cover = cover;
    this.hour = hour;
    const { up: e, way: az } = sunAt(hour);
    const elev = THREE.MathUtils.radToDeg(e);
    this.elev = elev;
    // azimuth is measured from north towards east; north is -z
    this.sun.set(turn() * Math.cos(e) * Math.sin(az), Math.sin(e), -Math.cos(e) * Math.cos(az));

    let k = 0;
    while (k < KEYS.length - 2 && elev > KEYS[k + 1][0]) k++;
    const A = KEYS[k], B = KEYS[k + 1];
    const t = THREE.MathUtils.clamp((elev - A[0]) / (B[0] - A[0]), 0, 1);
    const u = this.uniforms;
    u.zenith.value.lerpColors(A[1], B[1], t);
    u.horizon.value.lerpColors(A[2], B[2], t);
    u.sunCol.value.lerpColors(A[3], B[3], t);
    if (this.lie || this.snow) {
      // clouds full of snow are pale and not grey as before rain, and at night they and the white ground throw the lamps of the city to and fro
      const k = 1 + Math.max(this.lie, this.snow) * cover * (0.7 + 1.15 * (1 - THREE.MathUtils.smoothstep(elev, -6, 6)));
      u.zenith.value.multiplyScalar(k), u.horizon.value.multiplyScalar(k);
    }
    u.glow.value = THREE.MathUtils.smoothstep(elev, -7, 1) * (1 - 0.97 * cover);
    u.cover.value = cover;
    this.dusk.value = THREE.MathUtils.smoothstep(elev, -10, -3) * (1 - THREE.MathUtils.smoothstep(elev, 3, 14)) * (1 - cover);
    // lights come on earlier under heavy cloud
    U.night.value = Math.max(1 - THREE.MathUtils.smoothstep(elev, -5, 4), cover * 0.75 * (1 - THREE.MathUtils.smoothstep(elev, 4, 24)));
    U.awake.value = awake(hour);
    const lerp = (i) => A[i] + (B[i] - A[i]) * t;

    // After dusk the same shadow-casting lights stand in for the moon.
    const moon = elev < -4;
    const dir = moon ? new THREE.Vector3(0.45, 0.8, 0.35).normalize() : this.sun.clone().setY(Math.max(this.sun.y, 0.045)).normalize();
    this.csm.lightDirection.copy(dir).negate();
    U.sun.value.copy(dir);
    for (const l of this.csm.lights) {
      l.color.copy(u.sunCol.value);
      l.intensity = lerp(4) * (1 - 0.93 * cover);
    }
    const day = THREE.MathUtils.smoothstep(elev, -6, 12);
    this.day = day;
    U.day.value = day * (1 - 0.35 * cover);
    this.hemi.color.copy(u.zenith.value).lerp(u.horizon.value, 0.6);
    this.hemi.intensity = lerp(5) * (0.5 + 0.55 * cover + 0.9 * (1 - day));
    this.bounce.intensity = 0.3 * day * (1 - 0.2 * cover) + 0.05;
    const fog = this.scene.fog;
    fog.color.copy(u.horizon.value).lerp(u.zenith.value, 0.25);
    const lum = fog.color.r * 0.3 + fog.color.g * 0.5 + fog.color.b * 0.2;
    fog.color.lerp(this.tmp.a.setRGB(0.74, 0.78, 0.84).multiplyScalar(lum * 0.92), cover);
    fog.density = CLEAR + 0.0011 * cover * cover + 0.0011 * this.snow;
    this.haze = (0.00016 + 0.0003 * (1 - THREE.MathUtils.smoothstep(elev, 4, 30))) * (1 - 0.4 * cover) * this.air;
    this.exposure = lerp(6) * (1 + 0.62 * day) * (1 + 0.1 * cover);
    if (this.lie) this.exposure *= 1 + 0.4 * this.lie * day; // whoever takes a picture of snow gives it more light, or it comes out grey
    this.renderer.toneMappingExposure = this.exposure;
    // waits: the light that is there will do for now
    if (!(this.waits && this.env) && (Math.abs(elev - this.lastElev) > Math.max(1.2, Math.abs(elev) / 10) || // high up, or deep in the night, it changes little
      Math.abs(cover - this.lastCover) > 0.07)) {
      this.lastElev = elev;
      this.lastCover = cover;
      const old = this.env;
      u.dim.value = 0; // the light that falls on things has nothing to do with eyes
      this.env = this.pmrem.fromScene(this.envScene, 0, 0.1, 10);
      u.dim.value = 1;
      this.scene.environment = this.env.texture;
      this.scene.environmentIntensity = 0.42;
      old?.dispose();
    }
  }
}
