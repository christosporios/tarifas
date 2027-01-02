// The glow of hazard lights, of the blue ones on a police car, and of the red ones at the back of everybody. The lamps themselves are a few centimetres large, and somebody who stands at the kerb has to be understood from down the street.
import * as THREE from 'three';
import { MOTO, VAN } from '../game/flow.js';

const MOST = 24; // cars at once. Those of the traffic are 250 metres apart from each other, but drivers put theirs on where they like
const TAILS = 160, ALL = MOST * 4 + TAILS; // red lamps at once, and all of them together
const SEEN = 170; // metres: from further away the red ones are left out
const DIM = 0.3, BRIGHT = [0.55, 1]; // how much a red one glows at night, and while they brake: by day, at night
const BLUE = [[0, 0.1], [0.15, 0.25], [0.5, 0.6], [0.65, 0.75]]; // when they flash, in parts of a turn: the left one twice, then the right one
const _p = new THREE.Vector3(), _at = new THREE.Matrix4(), _bar = new THREE.Matrix4(), _blue = new THREE.Color();

/** Where the red lamps are on a shape that does not say (models.js): how far back, how high, and how far to the side, 0 for the one of a motorbike. */
const usual = (c) => [0.05 - c.len / 2, c.kind === MOTO ? 0.78 : c.kind < 2 ? 0.81 : c.kind === VAN ? 1.05 : 0.95, c.kind === MOTO ? 0 : c.hw * 0.84];

export class Hazards {
  constructor(scene) {
    const g = new THREE.BufferGeometry();
    this.at = new THREE.BufferAttribute(new Float32Array(ALL * 4), 4).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ALL * 3), 3));
    g.setAttribute('at', this.at);
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      // adds light and leaves the picture's cover alone, as in cab/fumes.js. Only the red ones take some away too: red added to a white car is a white car
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      // each stands where its lamp is, and is drawn a little nearer to the eye, or the bodywork would cover it
      // at.w: 1 for amber, -1 for blue, and 2 and more for red, the brighter the more
      vertexShader: `attribute vec4 at; varying float vK; void main(){
        vec4 v = viewMatrix * vec4(at.xyz, 1.); v.xyz *= 1. - .3 / max(length(v.xyz), 1.); vK = at.w; gl_Position = projectionMatrix * v; float k = projectionMatrix[1][1] / -v.z;
        gl_PointSize = at.w == 0. ? 0. : at.w > 1.5 ? clamp(k * 170., 5., 70.) * (.6 + .4 * (at.w - 2.)) : clamp(k * 280., 9., 110.) * (at.w < 0. ? 2.4 : 1.); }`,
      fragmentShader: `varying float vK; void main(){
        float r = max(1. - length(gl_PointCoord - .5) * 2., 0.), k = (.4 * r * r + 4. * pow(r, 9.)) * (vK > 1.5 ? vK - 2. : abs(vK));
        gl_FragColor = vK > 1.5 ? vec4(vec3(1., .02, .008) * k, min(k * 1.6, .9)) : vec4((vK < 0. ? vec3(.05, .22, 1.3) : vec3(1., .3, .01)) * k, 0.); }`,
    }));
    this.points.frustumCulled = this.points.visible = false;
    scene.add(this.points);
    this.bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.31, 0.135, 0.66), new THREE.MeshBasicMaterial(), 16);
    this.bars.frustumCulled = false;
    this.bars.setColorAt(0, new THREE.Color());
    this.bars.count = this.used = 0;
    scene.add(this.bars);
    this.n = this.tails = 0;
  }
  /** The red lamps of whoever drives away from the eye: at night always, and by day while they brake. lamp: where they are on its shape, if that says. far: metres from here. */
  tail(c, matrix, lamp, eye, far) {
    if (!(c.lights || c.brake) || far > SEEN || this.tails + 2 > TAILS || (c.x - eye.x) * Math.cos(c.h) + (c.z - eye.z) * Math.sin(c.h) < 0) return;
    const [x, y, z] = lamp || usual(c), k = 2 + (c.brake ? BRIGHT[c.lights ? 1 : 0] : DIM);
    for (const side of z ? [-1, 1] : [0]) {
      _p.set(x, y, side * z).applyMatrix4(matrix);
      this.at.setXYZW(this.n++, _p.x, _p.y, _p.z, k), this.tails++;
    }
  }
  /** One car whose lamps are lit just now, and where it stands. */
  add(c, matrix) {
    if (this.n + 4 > ALL) return;
    const low = c.kind < 2; // a saloon or a small car: round at the corners, with the front lamps under the bonnet
    for (const end of [-1, 1]) for (const side of [-1, 1]) {
      _p.set(end * (c.len / 2 - (low ? 0.16 : 0)), end > 0 ? (low ? 0.65 : 0.8) : c.kind === VAN ? 1.55 : low ? 0.81 : 0.9, side * c.hw * 0.87).applyMatrix4(matrix);
      this.at.setXYZW(this.n++, _p.x, _p.y, _p.z, 1);
    }
  }
  /** The light bar on the roof of an ambulance, even between flashes. */
  rescue(matrix, time) {
    if (this.used + 2 > 16) return;
    for (const side of [-1, 1]) {
      const on = Math.sin(time * 10) * side > 0.12;
      this.bars.setMatrixAt(this.used, _bar.multiplyMatrices(matrix, _at.makeTranslation(0.08, 2.44, side * 0.34)));
      this.bars.setColorAt(this.used++, _blue.setRGB(0.012, on ? 0.8 : 0.055, on ? 9 : 0.39));
      if (on && this.n < ALL) {
        _p.set(0.08, 2.54, side * 0.43).applyMatrix4(matrix);
        this.at.setXYZW(this.n++, _p.x, _p.y, _p.z, -1);
      }
    }
  }
  /** The bar on the roof of a police car that has stopped somebody. */
  flash(matrix, time) {
    const t = (time * 1.1) % 1, k = BLUE.findIndex(([a, b]) => t >= a && t < b);
    if (k < 0 || this.n >= ALL) return;
    _p.set(-0.1, 1.56, k < 2 ? -0.42 : 0.42).applyMatrix4(matrix);
    this.at.setXYZW(this.n++, _p.x, _p.y, _p.z, -1);
  }
  /** All of them are in. */
  show() {
    this.bars.count = this.used;
    if (this.used) this.bars.instanceColor.needsUpdate = this.bars.instanceMatrix.needsUpdate = true;
    this.used = 0;
    const { at, points, n } = this;
    if (n || points.visible) {
      for (let i = n; i < at.count; i++) at.setW(i, 0);
      at.needsUpdate = true;
    }
    points.visible = n > 0;
    this.n = this.tails = 0;
  }
}
