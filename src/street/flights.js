// Aeroplanes that land and take off, where a city has a runway for it (ROADS.runway; in Athens 03R, towards the north-east). One comes in and one leaves in every two and a half minutes.
// By the clock on the wall, so that everybody sees the same ones. Nothing but two meshes and one batch of points: what stands on the apron belongs to the map (src/world/airport.js).
import * as THREE from 'three';
import { ROADS } from '#here';
import { aloft, DOWN } from '../game/flights.js';
import { EYES } from '../picture/quad.js';
import { aeroplane, LIVERIES } from '../world/airport.js';
import { U } from '../world/materials.js';

const NEAR = 9000; // metres from the runway: further away nobody sees or hears them
const KIND = (n) => (n % 7 === 3 ? 20 : 0) + (((n * 5) % LIVERIES.length) + LIVERIES.length) % LIVERIES.length; // now and then a large one
/** An aeroplane with its nose at 0 that looks along x, and whether with wheels. */
function body(look, gear) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  aeroplane(0, 0, 0, 0, look, false, (a, b, d, e, n, paint) => {
    const low = Math.min(a[1], b[1], d[1], e[1]), high = Math.max(a[1], b[1], d[1], e[1]);
    if (!gear && (high < 1.07 || (low < 1.02 && low > 0.65 && paint === 0xa7adb1))) return;
    c.setHex(paint);
    for (const p of [a, b, d, a, d, e]) pos.push(...p), nor.push(...n), col.push(c.r, c.g, c.b);
  });
  const g = new THREE.BufferGeometry();
  for (const [k, v] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(v), 3));
  return g;
}
const LAMPS = [ // on an aeroplane 38 m long: along, to the right, up, colour, how bright by day, and how it blinks
  [-4, 0, 1.6, [1, 0.95, 0.85], 1, 'land'], [-16, 2.5, 2.6, [1, 0.95, 0.85], 0.8, 'land'], [-16, -2.5, 2.6, [1, 0.95, 0.85], 0.8, 'land'],
  [-22, -17.6, 3.6, [1, 0.05, 0.03], 0.1, 'on'], [-22, 17.6, 3.6, [0.05, 1, 0.25], 0.1, 'on'], [-37, 0, 4.5, [1, 1, 1], 0.1, 'on'],
  [-22, -17.6, 3.6, [1, 1, 1], 0.7, 'strobe'], [-22, 17.6, 3.6, [1, 1, 1], 0.7, 'strobe'], [-18, 0, 5.8, [1, 0.06, 0.03], 0.4, 'beacon'], [-18, 0, 1.2, [1, 0.06, 0.03], 0.4, 'beacon'],
];

export class Flights {
  constructor(street) {
    const { g } = street, { at, to } = ROADS.runway, l = Math.hypot(to[0] - at[0], to[1] - at[1]);
    Object.assign(this, { st: street, g, d: [(to[0] - at[0]) / l, (to[1] - at[1]) / l], l, made: new Map(), ms: null });
    this.h = Math.atan2(this.d[1], this.d[0]);
  }
  /** Made when one first comes near: most drives never do. */
  make() {
    const { scene, mats, city } = this.g, { at } = ROADS.runway, [dx, dz] = this.d;
    const mat = mats.lit('aeroplane', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, side: THREE.DoubleSide }), null, { moves: true });
    this.ms = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.visible = false, m.rotation.order = 'YZX', scene.add(m); return m; });
    // the lights of the runway stay where they are, those of both aeroplanes come first
    const still = [], put = (s, o, c, up = 0.4) => { const x = at[0] + dx * s - dz * o, z = at[1] + dz * s + dx * o; still.push([x, city.H(x, z) + up, z, ...c]); };
    const { lit = this.l } = ROADS.runway;
    for (let s = 0; s <= lit; s += 60) for (const o of [-24, 24]) put(s, o, s > this.l - 600 ? [1, 0.7, 0.2, 0.5] : [1, 0.93, 0.8, 0.5]);
    for (let o = -21; o <= 21; o += 6) put(-3, o, [0.1, 1, 0.3, 0.6]), lit < this.l || put(this.l + 3, o, [1, 0.06, 0.03, 0.6]);
    for (let s = -30; s >= -720; s -= 30) for (const o of s === -300 ? [-15, -10, -5, 0, 5, 10, 15] : [-1.5, 1.5]) put(s, o, [1, 0.95, 0.85, 0.7], 1);
    for (let k = 0; k < 4; k++) put(DOWN, -38 - 9 * k, k < 2 ? [1, 0.05, 0.03, 1.2] : [1, 1, 1, 1.2], 0.8); // two red, two white: just right
    const n = LAMPS.length * 2 + still.length, geo = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3), (this.col = new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    still.forEach((v, k) => (this.pos.array.set(v.slice(0, 3), (k + LAMPS.length * 2) * 3), this.col.array.set(v.slice(3), (k + LAMPS.length * 2) * 4)));
    geo.setAttribute('position', this.pos), geo.setAttribute('glow', this.col);
    this.uni = { high: { value: 900 }, exposure: { value: 1 }, fog: { value: 0 }, night: U.night, tEyes: U.eyes };
    this.points = new THREE.Points(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.uni, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      // glow.w: how bright; above 10 it is as bright by day
      vertexShader: /* glsl */ `attribute vec4 glow; uniform float high, exposure, fog, night; varying vec3 vC; ${EYES}
        void main(){ vec4 v = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; float far = length(v.xyz), day = step(10., glow.w), b = glow.w - 10. * day;
          b *= mix(day, 1., smoothstep(.15, .6, night)) * exp(-fog * fog * far * far * .3);
          float px = (.5 + .6 * b) * projectionMatrix[1][1] * high / max(-v.z, 1.), least = 2.2 + 1.6 * b; gl_PointSize = clamp(px, least, high * .08);
          vC = glow.rgb * b * 2.4 / (exposure * eyes().x); if (b < .01) gl_Position = vec4(2., 2., 2., 1.); }`,
      fragmentShader: 'varying vec3 vC; void main(){ float r = length(gl_PointCoord * 2. - 1.); gl_FragColor = vec4(vC * smoothstep(1., .1, r), 0.); }',
    }));
    const size = new THREE.Vector4();
    Object.assign(this.points, { frustumCulled: false, renderOrder: 2, onBeforeRender: (r) => ((this.uni.high.value = r.getCurrentViewport(size).w / 2), (this.uni.exposure.value = r.toneMappingExposure)) });
    scene.add(this.points);
  }
  shape(look, gear) {
    const k = `${look} ${gear}`;
    if (!this.made.has(k)) {
      if (this.made.size > 5) for (const [old, geo] of this.made) if (!this.ms.some((m) => m.geometry === geo)) { geo.dispose(), this.made.delete(old); break; }
      this.made.set(k, body(look, gear));
    }
    return this.made.get(k);
  }
  update(now = Date.now() / 1000) {
    const { car, scene, city } = this.g, { at } = ROADS.runway, [dx, dz] = this.d, s = (car.x - at[0]) * dx + (car.z - at[1]) * dz, near = Math.abs((car.z - at[1]) * dx - (car.x - at[0]) * dz) < NEAR && s > -NEAR && s < this.l + NEAR;
    if (!near) { if (this.ms) for (const m of [...this.ms, this.points]) m.visible = false; return; }
    if (!this.ms) this.make();
    this.points.visible = true, (this.uni.fog.value = scene.fog.density);
    const all = aloft(now).sort((a, b) => b[1].v - a[1].v).slice(0, 2); // who taxies is the first one not to be seen
    this.ground ??= [at, [at[0] + dx * this.l, at[1] + dz * this.l]].map((p) => city.H(...p) + 0.15);
    this.ms.forEach((m, k) => {
      const [n, p] = all[k] || [];
      m.visible = !!p;
      for (let q = 0; q < LAMPS.length; q++) this.col.array[(k * LAMPS.length + q) * 4 + 3] = 0;
      if (!p) return;
      const a = this.h - p.turn, look = KIND(n), t = now + n * 0.37, S = p.s + ROADS.runway.off;
      m.geometry = this.shape(look, p.gear);
      m.position.set(at[0] + dx * S + dz * p.left, this.ground[0] + (this.ground[1] - this.ground[0]) * Math.max(0, Math.min(1, S / this.l)) + p.up, at[1] + dz * S - dx * p.left), m.rotation.set(0, -a, p.nose), m.updateMatrixWorld();
      LAMPS.forEach(([u, v, w, c, day, how], q) => {
        const i = k * LAMPS.length + q, big = look > 9 ? 1.65 : 1;
        _v.set(u * big, w * big, v * big).applyMatrix4(m.matrixWorld).toArray(this.pos.array, i * 3);
        const ahead = how === 'land' ? Math.max(0, Math.cos(Math.atan2(car.z - m.position.z, car.x - m.position.x) - a)) ** 2 * (p.v > 20 ? 2.6 : 0.6) : how === 'strobe' ? (t % 1.1 < 0.07 ? 2 : 0) : how === 'beacon' ? (t % 1 < 0.14 ? 1.1 : 0) : 0.5;
        this.col.array.set([...c, ahead ? ahead * (day > 0.3 ? day : 1) + (day > 0.3 ? 10 : 0) : 0], i * 4);
      });
      this.st.sounds.keep('jet', m.position.x, m.position.z, 0.5 * p.power, 420);
    });
    this.pos.needsUpdate = this.col.needsUpdate = true;
  }
}
const _v = new THREE.Vector3();
