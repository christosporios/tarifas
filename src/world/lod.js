// Detailed models only where they can be seen: instances near the player move from their chunk's light mesh
// into shared pools of better models, and back again as the player drives on.
import * as THREE from 'three';
import { casts, CLOSE, MIDDLE } from './rings.js';

export class Lod {
  /** steps: [model, how far it reaches, how many at most, for which of them], the best one first. The last is asked with a number for each, and is not needed when a model is for all.
      extras: per-instance attributes and their sizes; `color` means the mesh's own instance colour. */
  constructor(scene, steps, mat, extras = {}) {
    Object.assign(this, { reach: Math.max(...steps.map((s) => s[1])), groups: new Set(), dirty: true, x: 1e9, z: 1e9 });
    this.steps = steps.map(([geo, radius, cap, fits], k) => {
      const g = geo.clone(), mesh = new THREE.InstancedMesh(g, mat, cap);
      const more = Object.entries(extras).map(([name, size]) => {
        const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * size), size).setUsage(THREE.DynamicDrawUsage);
        if (name === 'color') mesh.instanceColor = a;
        else g.setAttribute(name, a);
        return { name, size, a };
      });
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.count = 0;
      mesh.frustumCulled = false;
      casts(mesh, radius < this.reach ? CLOSE | MIDDLE : MIDDLE).receiveShadow = true;
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, more, cap, fits, R2: radius * radius, n: 0 };
    });
  }

  /** mesh: light version standing in a chunk whose corner is (ox, oz); data: its values for each extra. */
  add(mesh, ox, oz, data = {}) {
    const g = { mesh, ox, oz, data, src: mesh.instanceMatrix.array.slice(), hid: false };
    this.groups.add(g);
    this.dirty = true;
    return () => (this.groups.delete(g), (this.dirty = true));
  }

  update(x, z) {
    if (!this.dirty && Math.hypot(x - this.x, z - this.z) < 4) return;
    Object.assign(this, { dirty: false, x, z });
    const R = this.reach;
    for (const s of this.steps) s.n = 0;
    for (const g of this.groups) {
      const u = x - g.ox, v = z - g.oz, S = g.src, D = g.mesh.instanceMatrix.array, close = u > -R && v > -R && u < 250 + R && v < 250 + R;
      if (!close && !g.hid) continue;
      g.hid = false;
      for (let k = 0; k < S.length; k += 16) {
        const d2 = (S[k + 12] - u) ** 2 + (S[k + 14] - v) ** 2, to = close && this.steps.find((s) => d2 < s.R2 && s.n < s.cap && (!s.fits || s.fits(k / 16 + Math.floor(S[k + 12]))));
        for (let i = 0; i < 11; i++) D[k + i] = to ? 0 : S[k + i];
        if (!to) continue;
        g.hid = true;
        const out = to.mesh.instanceMatrix.array, n = to.n++;
        for (let i = 0; i < 16; i++) out[n * 16 + i] = S[k + i];
        out[n * 16 + 12] += g.ox;
        out[n * 16 + 14] += g.oz;
        for (const { name, size, a } of to.more) for (let i = 0; i < size; i++) a.array[n * size + i] = g.data[name][(k / 16) * size + i];
      }
      g.mesh.instanceMatrix.needsUpdate = true;
    }
    for (const { mesh, more, n } of this.steps) {
      mesh.count = n;
      mesh.visible = n > 0;
      mesh.instanceMatrix.needsUpdate = true;
      for (const { a } of more) a.needsUpdate = true;
    }
  }
}
