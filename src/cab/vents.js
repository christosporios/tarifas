// The key of the air in every dashboard: where it is, the small light on it while the air is on (game/climate.js), blue when it cools and orange when it warms.
import * as THREE from 'three';
import { panel, stuff } from './kit.js';

const FRONT = [0.509, 0.712, 0, 0.1]; // the plate that all of the middle is printed on: ahead, up, to the right, and how far it leans back
/** By the car: the plate, and the middle of the key on it, to the right and up. It is where boards.js has the print, and cabin.js for the first car. Those with a screen have it there. */
export const KEYS = {
  octavia2: [FRONT, -0.068, -0.1035],
  prius3: [[0.451, 0.642, 0, 1.085], 0.083, 0],
  octavia: [FRONT, -0.085, -0.1175],
  e211: [[0.513, 0.812, 0, 0.16], 0.064, 0.0145],
  e212: [FRONT, -0.034, -0.0755],
  e213: [FRONT, -0.0181, -0.0265],
  modely: [FRONT, 0.06, -0.008],
  bmw5g30: [FRONT, -0.01525, -0.0185],
  e214: [FRONT, 0.06, 0.002],
};
const UP = 0.0045, OUT = 0.0032; // metres from the middle of the key to its light: up, and out of it
const COOL = 0x0a8cff, WARM = 0xff6a10;

export class Vents {
  constructor({ cabin, climate }, inside) {
    Object.assign(this, { climate, inside, car: null });
    this.key = new THREE.Group();
    this.light = new THREE.Mesh(panel(0.011, 0.0019, 0.0008), stuff({ color: 0x050505, roughness: 0.5, emissive: COOL, emissiveIntensity: 1 }));
    this.light.position.set(0, UP, OUT);
    this.light.castShadow = this.light.visible = false; // nothing is drawn before that
    this.key.add(this.light), cabin.scene.add(this.key);
  }
  update() {
    const { on, warms } = this.climate, { on: car } = this.inside;
    if (car !== this.car) {
      const [[ahead, up, right, lean], x, y] = KEYS[(this.car = car)] ?? KEYS.octavia2, { key } = this;
      key.position.set(ahead, up, right), key.rotation.set(0, -Math.PI / 2, 0, 'YXZ'), key.rotateX(-lean), key.translateX(x), key.translateY(y);
    }
    if (on && !this.light.visible) this.light.material.emissive.setHex(warms ? WARM : COOL);
    this.light.visible = on;
  }
}
