// The driver's hands, sleeves and watch as they were until 25 Dec 2026, unchanged, for whoever loses the graphics with the new ones: level.js says who, and why. hands.js and fingers.js beside this are the files of
// that day, with three poses more for the open palm. Once somebody finds the cause this folder goes, and with it make(), hurry() and finish() of the hands and all that waits for them.
import * as THREE from 'three';
import { curve, lerp, oval, puff, skin, sm, stuff, sweep, textured, V } from '../kit.js';
import { Fingers as Bare } from './fingers.js';
import { buildHands as build, dress, FOREARM, WRIST } from './hands.js';

/** All of these are asked for as those of ../fingers.js and ../sleeve.js are. */
export const buildHands = (_, grain) => build(grain, textured);
export const clothe = (hands, woman) => hands.forEach((h) => dress(h, woman));
export class Fingers extends Bare {
  constructor(group, few, twin) {
    super(group, group.userData.grain, textured, few, twin);
  }
}
export class Sleeve {
  constructor(s, z) {
    this.s = s;
    this.home = this.elbow = V(-0.06, 0.78, z + s * 0.265);
    // denim-blue sleeve, folds bunching towards the elbow
    const g = (this.geometry = skin(Array.from({ length: 40 }, (_, i) => {
      const t = i / 39, r = lerp(0.0375, 0.055, t ** 0.8) * (t < 0.03 ? 0.93 : 1);
      return Array.from({ length: 33 }, (_, k) => {
        const a = (k / 32) * Math.PI * 2;
        const f = Math.sin(t * 34 + Math.sin(a * 2 + s) * 1.8 + Math.sin(a + t * 9) * 1.2) * 0.0022 * sm(0.12, 0.7, t) + Math.sin(t * 13 + a * 3) * 0.0012;
        const rr1 = r + f + (t < 0.16 ? 0.0012 * sm(0.16, 0.13, t) : 0);
        return [Math.cos(a) * rr1, -t, Math.sin(a) * rr1 * 1.08];
      });
    })));
    // rest pose, bent around the elbow every time the wheel moves
    this.p = g.attributes.position.array.slice();
    this.n = g.attributes.normal.array.slice();
    // what never moves: the upper arm and the elbow
    this.still = [sweep(curve([[-0.42, 1.04, z + s * 0.2], [-0.3, 0.92, z + s * 0.25], [-0.06, 0.78, z + s * 0.26]], 16), () => oval(0.055, 0.055, 18)), puff(0.0565, 0.0575, 0.0575, 1, 1, 24, 16).translate(-0.06, 0.78, z + s * 0.262)];
  }
  reach() {
    return this.home.clone();
  }
  /** Leaves the wrist in line with the hand, then curves back to the elbow. */
  pose(wrist) {
    const { s, p, n, home: e } = this, P = this.geometry.attributes.position, N = this.geometry.attributes.normal, a = V(), dir = V(), c = V(), T = V(), X = V(), Z = V();
    wrist.getWorldPosition(a);
    dir.set(s * FOREARM.x, FOREARM.y, FOREARM.z).applyQuaternion(wrist.getWorldQuaternion(new THREE.Quaternion()));
    const L = e.distanceTo(a), b = a.clone().addScaledVector(dir, L * 0.42);
    for (let i = 0; i < P.count; i++) {
      const t = -p[i * 3 + 1], u = 1 - t;
      c.set(0, 0, 0).addScaledVector(a, u * u).addScaledVector(b, 2 * u * t).addScaledVector(e, t * t);
      T.set(0, 0, 0).addScaledVector(b, 2 * u - 2 * t).addScaledVector(a, -2 * u).addScaledVector(e, 2 * t).normalize();
      X.set(0, 0, 1).addScaledVector(T, -T.z).normalize();
      Z.crossVectors(T, X);
      c.addScaledVector(X, p[i * 3]).addScaledVector(Z, p[i * 3 + 2]);
      P.setXYZ(i, c.x, c.y, c.z);
      // (the rest pose is one unit long, the arm L)
      c.set(0, 0, 0).addScaledVector(X, n[i * 3]).addScaledVector(T, -n[i * 3 + 1] / L).addScaledVector(Z, n[i * 3 + 2]).normalize();
      N.setXYZ(i, c.x, c.y, c.z);
    }
    P.needsUpdate = N.needsUpdate = true;
  }
}
export class Watch {
  constructor(M, add) {
    const g = (this.group = new THREE.Group()), up = V(-FOREARM.x, FOREARM.y, FOREARM.z);
    g.position.set(-(WRIST.x + FOREARM.x * 0.055), WRIST.y + FOREARM.y * 0.055, WRIST.z + FOREARM.z * 0.055).addScaledVector(up, -0.02);
    g.quaternion.setFromUnitVectors(V(0, 1, 0), up);
    add(new THREE.TorusGeometry(0.0268, 0.0022, 8, 48).rotateX(Math.PI / 2).scale(0.88, 3.6, 1.18), M.leather, g);
    add(new THREE.CylinderGeometry(0.0175, 0.0185, 0.008, 48).rotateZ(Math.PI / 2).translate(-0.0262, 0, 0), M.chrome, g);
    add(new THREE.CylinderGeometry(0.0152, 0.0152, 0.0006, 48).rotateZ(Math.PI / 2).translate(-0.0304, 0, 0), stuff({ color: 0xf1efe8, roughness: 0.3, clearcoat: 1 }), g);
  }
  /** Its hands never move. */
  set() {}
}
