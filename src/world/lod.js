// Detailed models only where they can be seen: instances near the player move from their chunk's light mesh
// into shared pools of better models, and back again as the player drives on.
import * as THREE from 'three';
import { casts, CLOSE, MIDDLE } from './rings.js';

/** So many metres the player drives before we look again who is near. */
export const STRIDE = 4;

export class Lod {
  /** steps: [model, how far it reaches, how many at most, for which of them], the best one first. The last is asked with a number for each, and is not needed when a model is for all.
      A step can have a number and a material of its own, [..., { of, mat }]: then add() is told for every instance which of the numbers it is, and only those steps are for it. Their models are not copied: somebody may still give them a finer shape.
      extras: per-instance attributes and their sizes; `color` means the mesh's own instance colour. shade: what draws their shadows, if not the usual. */
  constructor(scene, steps, mat, extras = {}, shade) {
    const best = Math.min(...steps.map((s) => s[1]));
    Object.assign(this, { reach: Math.max(...steps.map((s) => s[1])), groups: new Set(), dirty: true, x: 1e9, z: 1e9 });
    this.steps = steps.map(([geo, radius, cap, fits, { of = 0, mat: own = mat } = {}]) => {
      const g = own === mat ? geo.clone() : geo, mesh = new THREE.InstancedMesh(g, own, cap);
      const more = Object.entries(extras).map(([name, size]) => {
        const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * size), size).setUsage(THREE.DynamicDrawUsage);
        if (name === 'color') mesh.instanceColor = a;
        else g.setAttribute(name, a);
        return { name, size, a };
      });
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.count = 0;
      mesh.frustumCulled = false;
      casts(mesh, radius > best ? MIDDLE : CLOSE | MIDDLE).receiveShadow = true;
      mesh.customDepthMaterial = shade;
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, more, cap, fits, of, R2: radius * radius, n: 0 };
    });
    this.sorts = [];
    for (const s of this.steps) (this.sorts[s.of] ??= []).push(s);
  }

  /** mesh: light version standing in a chunk whose corner is (ox, oz); data: its values for each extra. */
  add(mesh, ox, oz, data = {}, which = null) {
    const g = { mesh, ox, oz, data, which, src: mesh.instanceMatrix.array.slice(), hid: false };
    this.groups.add(g);
    this.dirty = true;
    return () => (this.groups.delete(g), (this.dirty = true));
  }

  update(x, z) {
    if (!this.dirty && Math.hypot(x - this.x, z - this.z) < STRIDE) return;
    Object.assign(this, { dirty: false, x, z });
    const R = this.reach;
    for (const s of this.steps) s.n = 0;
    for (const g of this.groups) {
      const u = x - g.ox, v = z - g.oz, S = g.src, D = g.mesh.instanceMatrix.array, close = u > -R && v > -R && u < 250 + R && v < 250 + R;
      if (!close && !g.hid) continue;
      g.hid = false;
      for (let k = 0; k < S.length; k += 16) {
        const d2 = (S[k + 12] - u) ** 2 + (S[k + 14] - v) ** 2, to = close && (g.which ? this.sorts[g.which[k / 16]] : this.steps).find((s) => d2 < s.R2 && s.n < s.cap && (!s.fits || s.fits(k / 16 + Math.floor(S[k + 12]))));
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
