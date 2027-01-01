// The turn of the year over the city: in Athens over the Acropolis and Lycabettus. Which shell goes up when, and what it becomes, is a list in season.js: from the city's
// clock everybody sees the same ones at the same moment. All of them are one batch of points that the card moves by itself; the page only says how
// old each shell is. The first salvo falls into the late afternoon, so it leaves coloured smoke; at night there is hardly any of it.
import * as THREE from 'three';
import { LOOK } from '#look';
import { aloft, KINDS, shells, until } from '../game/season.js';
import { EYES } from '../picture/quad.js';
import { U } from '../world/materials.js';

const SLOTS = 32, SOUND = 343; // shells at once, at most; metres a second
const SHELLS = shells(LOOK.life.rockets), LAST = SHELLS.length ? SHELLS.at(-1).at + 20 : -Infinity;

export class Fireworks {
  constructor(street) {
    const { k, g } = street, sparks = Math.round(110 + 130 * k), tail = k < 0.5 ? 3 : 5, SMOKE = 9;
    Object.assign(this, { st: street, g, count: null, heard: null });
    const n = SLOTS * (sparks * tail + SMOKE), dir = new Float32Array(n * 3), info = new Float32Array(n * 4);
    let i = 0;
    const put = (slot, d, a, b, c) => (dir.set(d, i * 3), info.set([slot, a, b, c], i * 4), i++);
    for (let s = 0; s < SLOTS; s++) {
      for (let j = 0; j < sparks; j++) {
        // spread evenly over the ball; every slot turned another way
        const y = 1 - (2 * (j + 0.5)) / sparks, r = Math.sqrt(1 - y * y), a = j * 2.39996 + s * 1.7, w = ((j * 0.7549 + s * 0.317) % 1 + 1) % 1;
        for (let t = 0; t < tail; t++) put(s, [Math.cos(a) * r, y, Math.sin(a) * r], t / tail, w, j / sparks);
      }
      for (let j = 0; j < SMOKE; j++) { const a = j * 2.4, y = 1 - (2 * (j + 0.5)) / SMOKE, r = Math.sqrt(1 - y * y); put(s, [Math.cos(a) * r, y, Math.sin(a) * r], -1, (j * 0.618) % 1, j / SMOKE); }
    }
    const geo = new THREE.BufferGeometry(), vecs = () => ({ value: Array.from({ length: SLOTS }, () => new THREE.Vector4(0, 0, 0, -99)) });
    geo.setAttribute('position', new THREE.BufferAttribute(dir, 3)), geo.setAttribute('info', new THREE.BufferAttribute(info, 4));
    this.uni = { from: vecs(), to: vecs(), hue: vecs(), hue2: vecs(), high: { value: 900 }, night: U.night, fog: { value: 0 }, exposure: { value: 1 }, tEyes: U.eyes };
    this.mesh = new THREE.Points(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.uni,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, // light adds, smoke covers
      vertexShader: /* glsl */ `
        attribute vec4 info; uniform vec4 from[${SLOTS}], to[${SLOTS}], hue[${SLOTS}], hue2[${SLOTS}]; uniform float high, night, fog, exposure; varying vec4 vC; varying float vSoft; ${EYES}
        // from.w: seconds since the burst, negative on the way up; to.w: how long it climbs; hue.w: which kind; hue2.w: how far it spreads
        void main(){
          int s = int(info.x + .5);
          vec4 F = from[s], T = to[s], A = hue[s], B = hue2[s];
          float kind = A.w, w = info.z, age = F.w - max(info.y, 0.) * (kind == 1. || kind == 3. ? .5 : .24), life = kind == 1. ? 4.3 : 2.3 + w * .7;
          vec3 d = position, p; float size = 0., lit = 0.; vC = vec4(0.); vSoft = 0.;
          if (info.y < 0.) { // smoke: it hangs there and drifts
            float t = max(F.w, 0.);
            p = T.xyz + d * B.w * (.3 + .4 * (1. - exp(-t * 1.6))) + vec3(3.2, -.8, 1.4) * t;
            size = B.w * (.34 + .16 * t); vSoft = 1.;
            float a = step(0., F.w) * smoothstep(0., .25, t) * smoothstep(4.5, 1.2, t) * mix(.8, .1, night);
            vC = vec4(mix(mix(vec3(.62), A.rgb, .8) * .9, mix(A.rgb, vec3(1.), .3) * .05, night) * a, a);
          } else if (F.w < 0.) { // on the way up: a spark with a short tail
            float t = 1. + (F.w - info.y * .3) / T.w; t = clamp(t, 0., 1.);
            p = mix(F.xyz, T.xyz, 1. - (1. - t) * (1. - t)) + d * .5;
            lit = info.w < .05 && F.w > -T.w ? (1. - info.y) * .3 : 0.; size = 1.8; // a dozen of them lie on one another
            vC = vec4(vec3(1., .74, .4), 0.);
          } else {
            float speed = .86 + .14 * w, k = 1.5, g = 9.;
            if (kind == 1.) speed = .4 + .42 * w, g = 11., k = 1.15;
            if (kind == 2.) { float a = info.w * 6.2832; vec3 u = normalize(vec3(T.w - 2., .55, .4)), v = normalize(cross(u, vec3(.3, .2, 1.))); d = normalize(u * cos(a) + v * sin(a)); speed = 1.; }
            if (kind == 3.) { float a = floor(info.w * 9.) * .7, b = .25 + .5 * fract(floor(info.w * 9.) * .618); d = normalize(vec3(cos(a) * b, .55 + .35 * b, sin(a) * b) * 1.4 + d * .07); speed = .55 + .5 * w; }
            float t = max(age, 0.);
            p = T.xyz + d * B.w * speed * (1. - exp(-k * t)) - vec3(0., g * t * t * .5, 0.);
            lit = step(0., age) * smoothstep(life, life * .45, F.w) * (1. - info.y * .75);
            if (kind == 4.) lit *= F.w > .9 ? 2.4 * step(.55, fract(sin(floor(F.w * 14.) * 12.9 + w * 311.) * 4375.5)) : 1.;
            vec3 c = mix(A.rgb, B.rgb, smoothstep(.5, 1.5, F.w) * step(.35, w)); c = pow(c, vec3(2.2)); // the film pales what is bright
            if (kind == 1.) c = vec3(1., .42, .07);
            if (kind == 4.) c = mix(c, vec3(1., .95, .8), .8 * smoothstep(.7, 1.1, F.w) * step(.6, w));
            vC = vec4(mix(c, vec3(1.), .8 * smoothstep(.2, 0., F.w)), 0.);
            size = 1.9 + .8 * w + 5. * smoothstep(.12, 0., F.w);
            // at first all of them are on one spot, a thousand lights in one: each is dimmer until they are apart, or the eye closes to that corner and a dark box stands round the burst (squint in view.js)
            float apart = 1. - exp(-k * F.w); lit *= clamp(apart * apart * 6., .004, 1.);
          }
          vec4 v = viewMatrix * vec4(p, 1.);
          gl_Position = projectionMatrix * v;
          float px = size * projectionMatrix[1][1] * high / max(-v.z, 1.), least = max(high * .0066, 1.7); // far away a spark is as small as a point may be, and dimmer
          gl_PointSize = min(max(px, least), high * .5);
          if (info.y >= 0.) vC = vec4(vC.rgb * lit * mix(2.1, 1.7, night) / (exposure * eyes().x) * clamp(px / least, .45, 1.), lit * mix(.7, 0., night));
          vC *= exp(-fog * fog * dot(v.xyz, v.xyz) * .3);
          if (max(vC.a, max(vC.r, max(vC.g, vC.b))) < .004) gl_Position = vec4(2., 2., 2., 1.);
        }`,
      fragmentShader: /* glsl */ `
        varying vec4 vC; varying float vSoft;
        void main(){ float r = length(gl_PointCoord * 2. - 1.); gl_FragColor = vC * mix(smoothstep(1., .25, r), pow(max(1. - r * r, 0.), 1.5), vSoft); }`,
    }));
    this.mesh.frustumCulled = false, this.mesh.renderOrder = 2, this.mesh.visible = false;
    const size = new THREE.Vector4();
    // the mirrors are smaller; and however far the eye has opened to the dark, red stays red
    this.mesh.onBeforeRender = (r) => ((this.uni.high.value = r.getCurrentViewport(size).w / 2), (this.uni.exposure.value = r.toneMappingExposure));
    g.scene.add(this.mesh);
  }

  update(playing) {
    const now = -until(this.g.clock.now), { hud } = this.g;
    // the last ten seconds, and the wish
    const count = playing && now > -10.95 && now < 7 ? (now < 0 ? Math.ceil(-now - 0.001) : 0) : null;
    if (count !== this.count && (count === null || count < 11)) hud.turn((this.count = count));
    if (now < -12 || now > LAST) return void (this.mesh.visible &&= this.st.frame < 4);
    if (playing && now > 0 && !this.noted) (this.noted = true), this.g.record.note('fireworks');
    this.hear(now);
    const up = aloft(SHELLS, now), { from, to, hue, hue2 } = this.uni, set = (v, a, w) => v.set(a[0], a[1], a[2], w);
    for (const v of from.value) v.w = -99;
    for (const s of up) {
      const i = s.n % SLOTS;
      set(from.value[i], s.from, now - s.at - s.up), set(to.value[i], s.to, s.up), set(hue.value[i], s.hue, KINDS.indexOf(s.kind)), set(hue2.value[i], s.hue2, s.size);
    }
    this.uni.fog.value = this.g.scene.fog.density;
    this.mesh.visible = up.length > 0;
  }
  /** Light is there at once, the bang takes a second for every 343 metres. */
  hear(now) {
    const { car } = this.g, was = this.heard ?? now;
    this.heard = now;
    if (now - was > 1 || now <= was) return; // the page was asleep
    for (const s of SHELLS) {
      if (now < s.at || now > s.at + 45) continue;
      const far = Math.hypot(s.to[0] - car.x, s.to[1], s.to[2] - car.z) / SOUND, up = s.at + far, burst = up + s.up;
      if (burst > was && burst <= now) this.bang(s, far);
      if (up > was && up <= now && far < 2.5) this.st.sounds.once(s.from[0], s.from[2], 0.16, (A, t, o) => this.st.sounds.note(A, t, o, 95, 0.22, 0.8, 'sine', 45), 420);
    }
  }
  bang({ to, kind, size, seed }, far) {
    const { sounds } = this.st, k = size / 105, dull = 1 / (1 + far * 0.55); // from afar only the low part arrives
    sounds.once(to[0], to[2], 0.6, (A, t, o) => {
      sounds.puff(A, t, o, 420 * dull + 90, 0.5, 0.9 + 0.5 * seed, k, 'lowpass', 45), sounds.note(A, t, o, 74 - 14 * seed, 0.7, 0.8 * k, 'sine', 30, 0.004);
      sounds.puff(A, t + 0.35 + seed * 0.4, o, 150, 0.5, 2.2, 0.2 * k, 'lowpass', 50); // off the houses
      if (kind === 'crackle') for (let i = 0; i < 26; i++) sounds.puff(A, t + 0.9 + i * 0.055 + 0.04 * Math.sin(i * 9), o, 2600 + 900 * Math.sin(i * 5), 1.4, 0.03, 0.5 * dull * (1 - i / 32));
    }, 900);
  }
}
