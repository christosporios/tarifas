// Joins still parts that share a material, or whose materials differ in nothing but numbers (`joins` in kit.js), so the cab is drawn in tens of calls instead of hundreds.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { atOnce } from '../breathe.js';
import { BARE, GRAIN, lined, textured, wear, worn } from './kit.js';

/** Two materials for all that differ only in what `worn` writes into the corners: one of them has lacquer. */
const shared = [];
const common = (m) => {
  if (!GRAIN.has(m)) return m;
  const k = +(m.clearcoat > BARE);
  return (shared[k] ??= textured(k ? new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.05 }) : new THREE.MeshStandardMaterial(), {}));
};
/** Where the corners are that came from each of them: [shape, first, how many]. */
const places = new Map();
/** Its colour or its gloss is another one now. */
export const again = (m) => places.get(m)?.forEach(([g, from, count]) => wear(g, m, from, count));

/** The corners of g are also in another shape, from there on (joined.js). And that is gone again. */
export const also = (g, to, at) => { for (const all of places.values()) for (const [h, from, count] of [...all]) if (h === g) all.push([to, from + at, count]); };
export const gone = (to) => { for (const [m, all] of places) places.set(m, all.filter(([h]) => h !== to)); };

/** A part that somebody bends, so it is never joined: one call, but with the material of the others, which is two thirds of what a call costs. */
const alone = (m) => {
  const was = m.material, wears = common(was);
  if (wears === was || Object.keys(m.geometry.attributes).some((k) => !/^(position|normal|uv)$/.test(k))) return;
  worn(m.geometry, was), (m.material = wears);
  places.set(was, [...(places.get(was) ?? []), [m.geometry, 0, m.geometry.attributes.position.count]]);
};
/** roots: groups that move on their own; parts are joined inside each of them, never across. one: also front and back of the car, for a card to which a call costs more than what it draws. */
export const pack = (roots, one) => atOnce(packing(roots, one));
export function* packing(roots, one = false) {
  const stop = new Set(roots), rel = new THREE.Matrix4(), box = new THREE.Box3();
  for (const root of roots) {
    root.updateWorldMatrix(true, true);
    const inv = root.matrixWorld.clone().invert(), lots = new Map();
    function* walk(o) {
      for (const c of o.children) if (!stop.has(c)) yield* walk(c), take(c), yield;
    }
    const take = (c) => {
      if (!c.isMesh || c.isInstancedMesh || c.children.length) return;
      if (c.userData.loose) return alone(c);
      const g = c.geometry.clone().applyMatrix4(rel.multiplyMatrices(inv, c.matrixWorld));
      for (const k of Object.keys(g.attributes)) if (!/^(position|normal|uv)$/.test(k)) return;
      if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
      // front and back of the car stay apart: only one of them is in view
      const back = !one && root.isScene && box.setFromBufferAttribute(g.attributes.position).getCenter(new THREE.Vector3()).x < -0.4;
      const wears = common(c.material);
      if (wears !== c.material) worn(g, c.material);
      const key = [wears.uuid, c.castShadow, c.receiveShadow, c.renderOrder, back, c.geometry.userData.whole].join();
      lots.has(key) ? lots.get(key).push([c, g]) : lots.set(key, [[c, g]]);
    };
    yield* walk(root);
    for (const lot of lots.values()) {
      const [first] = lot[0], wears = common(first.material), joined = mergeGeometries(lot.map((q) => q[1])), m = new THREE.Mesh(wears.userData.sheer ? lined(joined) : joined, wears);
      let from = 0;
      const own = (joined.userData.runs = []); // lean.js leaves corners out, and then they lie elsewhere
      if (wears !== first.material) for (const [{ material }, { attributes: { position } }] of lot) own.push([joined, from, position.count]), places.set(material, [...(places.get(material) ?? []), own.at(-1)]), (from += position.count);
      if (first.geometry.userData.whole) m.geometry.userData.whole = true;
      if (first.geometry.userData.thin && lot.length === 1) m.geometry.userData.thin = first.geometry.userData.thin; // of a hand, for hands.js
      for (const k of ['castShadow', 'receiveShadow', 'renderOrder']) m[k] = first[k];
      m.onBeforeRender = first.onBeforeRender;
      for (const [c] of lot) c.removeFromParent();
      root.add(m);
      yield;
    }
  }
}
