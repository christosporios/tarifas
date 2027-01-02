// The small iron fan that the street seller and the garages have: clamped high on the pillar at the window of whoever sits beside the driver, where it hides no more of the street than the pillar does. It turns to and fro between the two of them.
// Fetched with the rest of what one only looks at (dress.js). It wears the shaders the cab has already, so nothing has to be compiled for it.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SMALL } from '../level.js';
import { post } from './body.js';
import { lined, mesh, rbox, skin, sm, stuff, tube } from './kit.js';
import { lathe } from './star.js';

const HIGH = 0.78; // where on the pillar, from its foot to its top
const CAGE = 0.076, WING = 0.064, AHEAD = 0.046; // how far its wires reach and its blades, and how far those are before the middle of the motor, round which it turns
const TURNS = 3; // rounds of the blades in a second: with more of them they would seem to stand still, or to go backwards, in thirty pictures a second
const MIDDLE = -2.22, SWEEP = 0.36, ROUND = 9; // which way it looks, how far to either side it turns (radians), and in how many seconds to and fro
const TAU = Math.PI * 2;

/** One of its four blades, wider outside and set at a slant like a propeller, to be seen from both sides. */
function blade() {
  const n = SMALL ? 5 : 9, m = SMALL ? 4 : 7;
  return lined(skin(Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1), r = 0.01 + (WING - 0.01) * t, half = 0.3 + 0.3 * sm(0, 0.6, t) - 0.2 * sm(0.75, 1, t) ** 2;
    return Array.from({ length: m }, (_, k) => { const u = (k / (m - 1)) * 2 - 1, a = u * half; return [Math.cos(a) * r, Math.sin(a) * r, u * 0.0085 + (1 - u * u) * 0.002]; });
  })));
}
/** The wires before the blades, and behind them. All of them bend back to the one that goes round the outside. */
function cage() {
  const wires = [], few = SMALL, sides = few ? 4 : 5, ring = (r, z, thick) => wires.push(new THREE.TorusGeometry(r, thick, sides, few ? 28 : 56).translate(0, 0, z));
  const spokes = (n, z, from) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU, at = (r, h) => [Math.cos(a) * r, Math.sin(a) * r, h]; wires.push(tube([at(from, z), at(CAGE * 0.62, z * 0.97), at(CAGE * 0.92, z * 0.6), at(CAGE, 0)], 0.0008, few ? 5 : 8, false, sides)); } };
  spokes(few ? 16 : 24, 0.022, 0.014), spokes(few ? 8 : 12, -0.018, 0.02);
  ring(CAGE, 0, 0.0021), ring(CAGE * 0.62, 0.0214, 0.0009);
  return mergeGeometries(wires);
}

export function* fan() {
  const all = new THREE.Group(), head = new THREE.Group(), blades = new THREE.Group(), few = SMALL, n = few ? 16 : 36;
  const iron = stuff({ color: 0x3d4643, metalness: 0.55, roughness: 0.42 }), steel = stuff({ color: 0xc2c6c8, metalness: 1, roughness: 0.26 }), wire = stuff({ color: 0xd6d9db, metalness: 1, roughness: 0.16 });
  const { W, e, w, n: out, thick } = post(1, HIGH), foot = W.clone().addScaledVector(e, w / 2).addScaledVector(out, thick), up = new THREE.Vector3().crossVectors(out, e);
  // the clamp: a plate across the pillar that grips it at both edges, and the screw that holds it
  const clamp = new THREE.Group();
  clamp.position.copy(foot), clamp.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(e, up, out));
  all.add(clamp);
  mesh(rbox(w + 0.036, 0.03, 0.006, 0.002).translate(0, 0, 0.005), iron, clamp);
  for (const s of [-1, 1]) mesh(rbox(0.005, 0.03, 0.026, 0.002).translate(s * (w / 2 + 0.0165), 0, -0.006), iron, clamp);
  mesh(lathe([[0.011, 0.007], [0.011, 0.012], [0.007, 0.015], [0.006, 0.024], [0.0001, 0.024]], n).rotateX(Math.PI / 2), steel, clamp);
  yield;
  // an arm from there to under the motor
  head.position.copy(foot).addScaledVector(out, 0.066), (head.position.y += 0.012), (head.rotation.order = 'YXZ');
  const { x, y, z } = head.position, from = foot.clone().addScaledVector(out, 0.022), low = y - 0.046;
  mesh(tube([from.toArray(), [from.x * 0.6 + x * 0.4, low - 0.003, from.z * 0.6 + z * 0.4], [x, low, z], [x, y - 0.03, z]], 0.0045, few ? 10 : 24, false, few ? 6 : 10), iron, all);
  mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.012, n).translate(x, y - 0.032, z), steel, all);
  all.add(head);
  // the motor, round at the back, with a rim where its two halves meet
  mesh(lathe([[0.0001, -0.036], [0.01, -0.035], [0.02, -0.029], [0.0255, -0.018], [0.027, -0.004], [0.0285, -0.003], [0.0285, 0.002], [0.027, 0.003], [0.026, 0.016], [0.02, 0.025], [0.0001, 0.026]], n).rotateX(Math.PI / 2), iron, head);
  mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.03, 8).rotateX(Math.PI / 2).translate(0, 0, AHEAD - 0.012), steel, head, false);
  yield;
  mesh(cage().translate(0, 0, AHEAD), wire, head, false);
  mesh(lathe([[0.0155, -0.001], [0.0155, 0.001], [0.013, 0.0026], [0.006, 0.0036], [0.0001, 0.0038]], n).rotateX(Math.PI / 2).translate(0, 0, AHEAD + 0.0215), iron, head, false); // the button in the middle of its wires
  yield;
  blades.position.z = AHEAD;
  head.add(blades);
  mesh(mergeGeometries([0, 1, 2, 3].map((k) => blade().rotateZ((k / 4) * TAU))), steel, blades, false);
  mesh(lathe([[0.0125, -0.008], [0.0125, 0.006], [0.01, 0.0085], [0.0001, 0.0095]], n).rotateX(Math.PI / 2), iron, blades, false);
  Object.assign(all.userData, { head, blades, t: 0 });
  blow(all, 0);
  return all;
}
/** dt: seconds since the last picture. */
export function blow({ userData: f }, dt) {
  f.t += dt;
  f.blades.rotation.z = (f.t * TURNS * TAU) % TAU;
  f.head.rotation.set(0.06, MIDDLE + SWEEP * Math.sin((f.t / ROUND) * TAU), 0);
}
