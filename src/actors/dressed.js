// What a rare passenger wears that no plain figure has, while they wait at the kerb and get in: a bearskin, a raven on the shoulder, a whole dinosaur. So one sees from afar that this is not just anybody.
// The shapes are those of the cab (OUTSIDE in src/cab/costumes-london.js), in their own colours and without the fine work of its surface. Each is made when its wearer first comes near, and thrown away once they are gone: whoever has met them will not meet them again.
import * as THREE from 'three';
import { CUFF, OUTSIDE } from '../cab/costumes-london.js';
import { LOOKS } from '../cab/guests.js';
import { Pile } from '../cab/passenger.js';
import { FUR, STRAND } from '../cab/shapes.js';
import { followParts } from '../picture/motion.js';
import { casts, CLOSE, MIDDLE } from '../world/rings.js';
import { sink } from './gait.js';

const EYES = [0.088, 1.572]; // of the plain figure: how far forward, how far up
const NEAR = 90; // metres: further away one sees nothing of it
/** How far it is from the middle of the head to its skin. */
const reach = (d) => 1 / Math.hypot(d.x / 0.104, d.y / 0.112, d.z / 0.084);

/** One of them as a shape, standing at the origin and looking towards +x. */
export function shape(id) {
  const out = new Pile(), { look, who } = LOOKS[id], dye = [look.top, who.under, who.wrap || look.top];
  let s = 7;
  OUTSIDE[id](out, reach, () => (s = (s * 48271) % 2147483647) / 2147483647);
  const n = out.along.length, rgb = new Float32Array(n * 3), c = new THREE.Color(), at = new Float32Array(out.p);
  for (let i = 0; i < n; i++) {
    const [kind, a, b, d] = out.part.slice(i * 4, i * 4 + 4), slot = Math.floor(kind + 0.01);
    if (slot === CUFF) {
      c.copy(dye[Math.round(b)]).multiplyScalar(0.55 + 0.35 * a);
      if (who.checks && (Math.sin(out.p[i * 3 + 2] * 130) > 0.2) !== (Math.sin(out.p[i * 3] * 130) > 0.2)) c.lerp(who.wrap, 0.6);
    } else if (slot === STRAND) c.copy(Math.floor(a) === FUR ? who.wrap : look.hair).multiplyScalar(0.6 + 0.6 * (a % 1));
    else c.setRGB(Math.abs(a), b, d);
    c.toArray(rgb, i * 3);
    (at[i * 3] += EYES[0]), (at[i * 3 + 1] += EYES[1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(at, 3)).setAttribute('normal', new THREE.BufferAttribute(new Float32Array(out.n), 3)).setAttribute('color', new THREE.BufferAttribute(rgb, 3)).setIndex(out.idx);
  return g;
}

export class Dressed {
  constructor(scene, mats) {
    Object.assign(this, { scene, worn: new Map() });
    this.mat = mats.lit('dressed', new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide, vertexColors: true }), null, { moves: true });
  }
  /** Who is there in this picture: [who, how high the ground is]. */
  update(all, cab) {
    const here = new Set();
    for (const [p, y] of all) {
      const id = p.look.guest;
      if (!OUTSIDE[id] || Math.hypot(p.x - cab.x, p.z - cab.z) > NEAR) continue;
      here.add(id);
      let m = this.worn.get(id);
      if (!m) {
        m = new THREE.Mesh(shape(id), this.mat);
        (m.name = 'dressed'), casts(m, CLOSE | MIDDLE).receiveShadow = true;
        const mesh = m;
        m.rest = followParts(1, ([to]) => to.copy(mesh.matrixWorld) && mesh.geometry);
        this.scene.add(m), this.worn.set(id, m);
      }
      m.position.set(p.x, y + sink(p) * p.look.size, p.z), m.rotation.set(0, -p.h, -(p.lean || 0), 'YXZ'), m.scale.setScalar(p.look.size);
    }
    for (const [id, m] of this.worn) if (!here.has(id)) m.rest(), this.scene.remove(m), m.geometry.dispose(), this.worn.delete(id);
  }
}
