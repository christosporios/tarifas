// What the other players see when one of them gives the open palm (cab/moutza.js): an arm out of the window of that cab. Nobody else in the street takes any notice, on purpose.
import * as THREE from 'three';
import { ALONG, held, PIVOT } from '../cab/fingers.js';
import { Kit, V } from './kit.js';

const WINDOW = [0.12, 0.97, -0.8]; // the driver's, in a cab
const FAR = 90, REST = 5; // metres, and seconds between two palms of the same cab
const OUT = 0.2, SHOWN = 1.75, SLIDE = 0.95, LEAN = 0.8, BIG = 1.6, SHOVES = 3; // seconds, metres, radians. BIG: larger than life, or nobody would make out five fingers down the road
const BACK = [0.5, 0.27, 0.17], INNER = [0.62, 0.34, 0.25], SLEEVES = [0x27303e, 0x6d1f22, 0xd8d5cc, 0x3c4a35, 0x1b1c1f].map((c) => new THREE.Color(c));
const _a = new THREE.Matrix4(), _b = new THREE.Matrix4();

/** A left arm from the elbow up, with the palm towards +x: the driver's own hand (cab/flesh.js), without its pictures. */
export function palmModel(hand) {
  const k = new Kit(), g = held(hand, hand.plain, false, 'palm'), x = V(1, 0, 0), up = new THREE.Matrix4().makeBasis(x, ALONG, x.clone().cross(ALONG)).invert(), n = g.attributes.normal;
  g.applyMatrix4(up.multiply(new THREE.Matrix4().makeTranslation(PIVOT.clone().negate()))).translate(0, 0.31, 0);
  g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n.count }, (_, i) => BACK.map((c, j) => THREE.MathUtils.lerp(c, INNER[j], THREE.MathUtils.smoothstep(n.getX(i), -0.2, 0.5)))).flat(), 3));
  k.add(g, 0xffffff, { rough: 0.6 });
  k.tube([0, -0.02, 0], [0, 0.25, 0], 0.056, 0.036, 0xffffff, { rough: 0.9, paint: 1 }, 12);
  return k.done();
}

export class Palms {
  constructor(street) {
    this.st = street;
    this.g = street.g;
    this.arms = new Map(); // car -> { it, t, stands, way }
  }
  /** Where somebody is as another car sees it, metres in front of it and to its right. */
  static seen(c, p) {
    const dx = p.x - c.x, dz = p.z - c.z, cs = Math.cos(c.h), sn = Math.sin(c.h);
    return [dx * cs + dz * sn, dz * cs - dx * sn];
  }
  /** An arm out of the window of another player's cab. */
  show(c) {
    const { things, t } = this.st, { car } = this.g;
    if (this.arms.has(c) || t < (c.shown || 0) || Math.hypot(c.x - car.x, c.z - car.z) > FAR) return;
    const it = things.put('palm', c.x, -50, c.z, 0, { far: 120, tint: SLEEVES[(c.licence || 0) % SLEEVES.length] });
    if (!it) return;
    c.shown = t + REST;
    things.follow(it);
    this.arms.set(c, { it, t: 0, stands: (c.stands = new THREE.Matrix4().setPosition(c.x, -50, c.z)) }); // traffic.js says there how the car stands
  }
  update(dt) {
    const { others, car } = this.g, { things } = this.st;
    for (const [c, a] of this.arms) {
      a.t += dt;
      if (a.t > SHOWN || !others.near.includes(c)) {
        things.drop(a.it), this.arms.delete(c), (c.stands = null);
        continue;
      }
      a.it.x = c.x, a.it.z = c.z;
      const { t } = a, [x, z] = Palms.seen(c, car), out = Math.min(1, t / OUT, (SHOWN - t) / OUT), shove = Math.max(0, Math.sin(((t - OUT) / (SHOWN - 2 * OUT)) * Math.PI * 2 * SHOVES - 0.6)) * (out === 1 ? 1 : 0), d = Math.hypot(x, z) || 1, [wx, wy, wz] = WINDOW;
      _a.makeTranslation(wx + (x / d) * shove * 0.09, wy, wz + (z / d) * shove * 0.09);
      _a.multiply(_b.makeRotationX(-LEAN + 0.12 * shove)).multiply(_b.makeRotationY(Math.atan2(-z, x)));
      _a.multiply(_b.makeTranslation(0, -SLIDE * (1 - out * (2 - out)), 0)).multiply(_b.makeScale(BIG, BIG, BIG));
      things.matrix(a.it, _a.premultiply(a.stands));
    }
  }
}
