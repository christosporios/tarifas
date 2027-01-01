// The parts of the cab that move on their own (the wheel, the needles, the mirror) wear the same as much that stands still. Drawn one by one they were a quarter of its calls,
// and every call costs a phone a tenth of a millisecond of our own time alone. Here all that wears the same becomes one mesh: each corner knows its part, and the shader where that is (`textured` in kit.js).
// The parts themselves stay where they are, for all who turn them or hide them; only the driver's eyes do not see them any more. The mirror sees them one by one: most of them are not in its view.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MOVED, PARTS } from './kit.js';
import { also, gone } from './pack.js';

const ALL = 28, EACH = 29; // layers: what the driver sees, and what the mirror does
const NONE = new THREE.Matrix4().makeScale(0, 0, 0), REST = new THREE.Matrix4(), AWAY = PARTS.value.length - 1; // the last place is nowhere: for what is hidden by itself, such as a hand that has let go of the wheel
PARTS.value[AWAY].copy(NONE);

/** Those that could be drawn together, by what they wear. */
function lots(scene) {
  const all = new Map();
  scene.traverse((m) => {
    if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.userData.loose || !m.visible || !m.material.userData?.parts) return;
    const key = [m.material.uuid, m.castShadow, m.receiveShadow, m.renderOrder, Object.keys(m.geometry.attributes).sort(), !!m.geometry.index].join();
    all.has(key) ? all.get(key).push(m) : all.set(key, [m]);
  });
  return [...all.values()].filter((lot) => lot.length > 1);
}
/** Before the first shader is made: which materials will need to know where the parts are. */
export const joins = (scene) => lots(scene).forEach(([m]) => (m.material.userData.joined = true));

const shade = new THREE.MeshDepthMaterial();
shade.onBeforeCompile = (s) => {
  s.uniforms.uParts = PARTS;
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${MOVED.has}`).replace('#include <project_vertex>', `${MOVED.at}\n#include <project_vertex>`);
};

/** eyes: the driver's camera, mirror: the one that looks back. Again, once the parts have other triangles. Returns how many calls are left of how many. */
export function joined(scene, eyes, mirror) {
  scene.userData.apart?.();
  const parts = new Map(), was = [], made = [], number = (m) => {
    m.updateWorldMatrix(true, false);
    if (m.parent === scene && m.matrixWorld.equals(REST)) return 0;
    const o = m.matrix.equals(REST) ? m.parent : m; // pack() leaves them where their group is
    if (!parts.has(o) && parts.size < AWAY - 1) parts.set(o, parts.size + 1);
    return parts.get(o);
  };
  for (const lot of lots(scene)) {
    if (!lot[0].material.userData.joined) continue;
    const of = lot.map((m) => [m, number(m)]).filter(([, k]) => k !== undefined), shapes = of.map(([{ geometry: g }, k]) => {
      const out = new THREE.BufferGeometry().setIndex(g.index);
      for (const [name, a] of Object.entries(g.attributes)) out.setAttribute(name, a);
      return out.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1));
    });
    const g = of.length > 1 && mergeGeometries(shapes);
    if (!g) continue;
    g.userData.whole = true; // lean.js knows the parts, and not this
    const one = new THREE.Mesh(g, lot[0].material);
    for (const k of ['castShadow', 'receiveShadow', 'renderOrder']) one[k] = lot[0][k];
    one.customDepthMaterial = shade;
    one.frustumCulled = false;
    one.userData.loose = true;
    one.layers.set(ALL);
    let from = 0;
    for (const [m, k] of of) {
      const { count } = m.geometry.attributes.position;
      also(m.geometry, g, from), m.geometry.dispose(), was.push({ m, k, parent: m.parent, at: g.attributes.aPart, from, count, shown: true });
      from += count;
    }
    scene.add(one), made.push(one);
  }
  eyes.layers.enable(ALL), mirror.layers.enable(EACH);
  const apart = (scene.userData.apart = () => {
    for (const m of made) gone(m.geometry), m.geometry.dispose(), m.removeFromParent();
    for (const { m } of was) m.layers.set(0);
    scene.onBeforeRender = () => {};
    scene.userData.apart = null;
  });
  scene.onBeforeRender = (r, _, camera) => {
    if (camera !== eyes) return;
    for (const w of was) {
      const { m, k, parent, at, from, count } = w;
      if (m.parent !== parent) return apart(); // somebody has taken it away: from now on each is drawn by itself again
      if (m.layers.mask & 1) m.layers.set(EACH);
      if (m.visible === w.shown) continue;
      w.shown = m.visible;
      at.array.fill(w.shown ? k : AWAY, from, from + count), at.addUpdateRange(from, count), (at.needsUpdate = true);
    }
    for (const [o, k] of parts) {
      let q = o;
      while (q && q !== scene && q.visible) q = q.parent;
      PARTS.value[k].copy(q === scene ? o.matrixWorld : NONE);
    }
  };
  return [made.length, was.length];
}
