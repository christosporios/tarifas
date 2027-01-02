// Who is in the parks of London: people on their way through, some who run, some with a dog, and a few on the benches. Everybody is where the clock has them, so that all drivers see them in the same place.
// The pavements of the streets have walkers of their own (src/actors/people.js), and those know nothing of a path. Fetched by afloat.js, in London only; where they walk: walks-map.js.
import * as THREE from 'three';
import { posed, SEAT } from '../../actors/body.js';
import { walk } from '../../actors/gait.js';
import { flush, look, pool, write } from '../../actors/people.js';
import { rnd } from '../../../tools/grid.mjs';
import { out, Paths, RUNS } from './paths.js';
import { SEATS } from './walks-map.js';

const { abs, atan2, cos, floor, hypot, min, sin } = Math;
const SEEN = 150, CLOSE = 26, KERB = 0.15, AGAIN = 0.6; // metres; seconds after which it is asked again who is near
const DOGS = 0.14, SIT = 0.16; // how many of them have a dog, and how many benches are taken

/** A dog of middle size: 0.6 m long, looks along x. */
function dog() {
  const parts = [[0, 0.36, 0, 0.5, 0.19, 0.17], [0.3, 0.5, 0, 0.17, 0.16, 0.14], [0.41, 0.47, 0, 0.12, 0.08, 0.08], [0.25, 0.6, 0.05, 0.04, 0.08, 0.04], [0.25, 0.6, -0.05, 0.04, 0.08, 0.04], [-0.3, 0.47, 0, 0.18, 0.04, 0.04], ...[[0.19, 0.06], [0.19, -0.06], [-0.19, 0.06], [-0.19, -0.06]].map(([x, z]) => [x, 0.14, z, 0.05, 0.28, 0.05])].map(([x, y, z, a, b, c]) => new THREE.BoxGeometry(a, b, c).translate(x, y, z));
  const pos = [], nor = [], idx = [];
  for (const g of parts) { const from = pos.length / 3; pos.push(...g.attributes.position.array), nor.push(...g.attributes.normal.array), idx.push(...[...g.index.array].map((i) => i + from)), g.dispose(); }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)).setIndex(idx);
}
const COATS = [0x2a211b, 0xa9793f, 0xd9c9a6, 0x4b3526, 0xe8e4da, 0x191817].map((c) => new THREE.Color(c));
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

export class Walks {
  /** people: whose bodies and clothes they have, and whose number says what this machine can take. */
  constructor({ scene, city, people, mats }) {
    const { pool: near, lite, count } = people, mat = near.mesh.material;
    Object.assign(this, { city, paths: new Paths(), most: Math.round(min(70, count * 0.7)), here: new Map(), sitting: [], next: 0 });
    this.near = pool(near.geo, mat, 16), this.far = pool(lite.geo, mat, this.most, 2), this.sit = pool(posed(lite.geo, [[0.62, 0.95, 0.35], [0.5, 1.15, 0.15]], true), mat, 16, 2);
    this.dogs = new THREE.InstancedMesh(dog(), mats.lit('dogs', new THREE.MeshStandardMaterial({ roughness: 0.9 })), 16), this.dogs.frustumCulled = false, this.dogs.count = 0;
    COATS.forEach((c, k) => this.dogs.setColorAt(k, c));
    for (const m of [this.near.mesh, this.far.mesh, this.sit.mesh, this.dogs]) scene.add(m);
  }
  /** Who is near: asked now and then, for it goes through every path there is. */
  gather(x, z, t, hour) {
    const busy = out(hour), found = new Map();
    for (const w of this.paths.near(x, z)) for (let k = 0; k < w.many; k++) {
      if (rnd(w.n, k, 960) > busy) continue;
      const [a, b] = this.paths.who(w, k, t), d = hypot(a - x, b - z);
      if (d < SEEN) found.set(`${w.n}_${k}`, [d, w, k]);
    }
    const kept = new Map([...found].sort((a, b) => a[1][0] - b[1][0]).slice(0, this.most));
    for (const key of this.here.keys()) if (!kept.has(key)) this.here.delete(key);
    for (const [key, [, w, k]] of kept) if (!this.here.has(key)) {
      let n = 0;
      const p = { w, k, look: look(() => rnd(w.n * 31 + k, n++, 970)), phase: rnd(w.n, k, 965) * 6, stride: 1, wave: 0, umbrella: false, dog: rnd(w.n, k, 966) < DOGS && rnd(w.n, k, 961) >= RUNS, coat: COATS[floor(rnd(w.n, k, 967) * COATS.length)] };
      this.here.set(key, p);
    }
    this.sitting = [];
    for (let n = 0; n < SEATS.length && this.sitting.length < 16; n++) {
      const [a, b, h] = SEATS[n], X = a / 10, Z = b / 10;
      if (abs(X - x) > 100 || abs(Z - z) > 100 || rnd(n, 1, 968) > SIT * busy) continue;
      let q = 0;
      const o = (rnd(n, 2, 968) - 0.5) * 0.8, a2 = h / 100;
      this.sitting.push({ x: X + cos(a2) * o + sin(a2) * 0.02, z: Z + sin(a2) * o, h: a2 - Math.PI / 2, look: look(() => rnd(n, q++, 969)), phase: n, stride: 0, wave: 0, umbrella: false });
    }
    for (const w of this.sitting) (w.y = this.city.H(w.x, w.z) + KERB), (w.look.kind[2] = 0), (w.look.kind[3] = 0);
  }
  update(dt, car, t, hour) {
    const { x, z } = car, { H } = this.city;
    if ((this.next -= dt) < 0) (this.next = AGAIN), this.gather(x, z, t, hour);
    if (!this.here.size && !this.sitting.length && !this.near.mesh.count && !this.far.mesh.count && !this.sit.mesh.count) return;
    let n = 0, f = 0, d = 0;
    for (const p of this.here.values()) {
      const [a, b, h, runs] = this.paths.who(p.w, p.k, t), turn = atan2(sin(h - (p.h ?? h)), cos(h - (p.h ?? h)));
      (p.x = a), (p.z = b), (p.h = (p.h ?? h) + turn * min(1, dt * 6)), (p.lean = runs ? 0.08 : 0);
      walk(p, dt);
      const y = H(a, b) + KERB, close = hypot(a - x, b - z) < CLOSE && n < 16;
      if (close) write(this.near, n++, p, y); else if (f < this.most) write(this.far, f++, p, y);
      if (!p.dog || d >= 16) continue;
      const u = 0.9 + 0.5 * sin(t * 0.31 + p.phase), v = 0.75, X = a + cos(h) * u - sin(h) * v, Z = b + sin(h) * u + cos(h) * v;
      this.dogs.setMatrixAt(d, _m.compose(_p.set(X, H(X, Z) + KERB + 0.015 * abs(sin(t * 9 + p.phase)), Z), _q.setFromAxisAngle(UP, -p.h), _s.setScalar(0.8 + 0.4 * rnd(p.w.n, p.k, 971)))), this.dogs.setColorAt(d++, p.coat);
    }
    flush(this.near, n), flush(this.far, f);
    (this.dogs.count = d), (this.dogs.visible = d > 0);
    if (d) (this.dogs.instanceMatrix.needsUpdate = true), (this.dogs.instanceColor.needsUpdate = true);
    this.sitting.forEach((w, k) => write(this.sit, k, w, w.y - SEAT * w.look.size)), flush(this.sit, this.sitting.length);
  }
}
