// Somebody on a bicycle, for LOOK.cycle (src/actors/vehicles.js): side on along +x, like the scooters. The frame and the jacket have the colour of the instance. rider: riderGeometry of src/world/scooters.js, handed in because that file asks for the look of the city itself. No make, and no scheme of bicycles for hire that exists.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const PAINT = [1.5, 1.5, 1.5], BLACK = 0x121315, STEEL = 0x8f9498, R = 0.335, BACK = -0.52, FRONT = 0.52, SADDLE = [-0.2, 0.93], CRANK = [-0.1, 0.29], HEAD = [0.36, 0.86];

function coloured(g, colour) {
  const c = Array.isArray(colour) ? colour : new THREE.Color(colour).toArray();
  g.deleteAttribute('uv');
  return g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => c[i % 3]), 3));
}
/** A tube from one place to another, each [x, y] or [x, y, z]. */
function tube([ax, ay, az = 0], [bx, by, bz = 0], r, colour, sides) {
  const a = new THREE.Vector3(ax, ay, az), d = new THREE.Vector3(bx, by, bz).sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), sides, 1, sides < 5);
  return coloured(g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())).translate(ax + d.x / 2, ay + d.y / 2, az + d.z / 2), colour);
}

/** A cyclist's helmet: it sits on top of the head, longer than it is wide, with ribs from the front to the back and a strap under the chin. */
function helmet(lite) {
  const shell = new THREE.SphereGeometry(1, lite ? 8 : 18, lite ? 3 : 7, 0, Math.PI * 2, 0, Math.PI * 0.52), out = [], P = shell.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = Math.max(P.getY(i), 0), z = P.getZ(i); P.setXYZ(i, x * (x < 0 ? 0.142 : 0.132), y * 0.118 - (x < 0 ? 0.018 * x * x : -0.006 * x), z * 0.108); } // lower behind than in front
  shell.computeVertexNormals();
  out.push(coloured(shell, [1.3, 1.3, 1.3]));
  if (!lite) {
    for (const z of [-0.066, -0.023, 0.023, 0.066]) { // the openings between the ribs
      const slit = new THREE.TorusGeometry(1, 0.045, 4, 12, Math.PI * 0.62).rotateZ(Math.PI * 0.19), k = Math.sqrt(1 - (z / 0.108) ** 2);
      out.push(coloured(slit.scale(0.137 * k, 0.12 * k, 0.17).translate(0, 0, z), BLACK));
    }
    for (const s of [-1, 1]) out.push(tube([0.03, 0, s * 0.092], [0.05, -0.15, s * 0.045], 0.005, BLACK, 4));
  }
  return out.map((g) => g.rotateZ(-0.06).translate(0.01, 1.668, 0));
}

const POSE = { lean: 0.42, grip: [0.32, 0.48], thigh: 0.95, knee: 1.0, wide: 0.02, hands: 0.24 };
/** The shoulder, in the middle between the two: round it an arm swings up. */
const SHOULDER = [SADDLE[0] + 0.02 + 0.48 * Math.sin(POSE.lean), SADDLE[1] - 0.81 + 0.9 + 0.48 * Math.cos(POSE.lean)], ASIDE = 0.16;
/** The arm of somebody who waves from a bicycle, straight up from a shoulder at 0, 0, 0. side: of z. at: where that shoulder is. */
export function waver(rider, side) {
  const at = [SHOULDER[0], SHOULDER[1], side * ASIDE];
  return { at, arm: rider(false, { ...POSE, grip: [0.09, -0.53], hands: 0.19, arm: [side, true], top: () => [] }).translate(SADDLE[0] - at[0], SADDLE[1] - at[1], -at[2]) };
}

/** bare: without a helmet, as many in London. off: the side of z on which they have taken their hand off the bar, to wave. */
export function cycle(lite, rider, bare, off = 0) {
  const n = lite ? 3 : 6, parts = [], bar = (a, b, r, c) => parts.push(tube(a, b, r, c, n)), block = (w, h, d, x, y, c, z = 0) => parts.push(coloured(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c));
  for (const x of [BACK, FRONT]) {
    parts.push(coloured(new THREE.TorusGeometry(R - 0.018, 0.018, lite ? 3 : 6, lite ? 10 : 22).translate(x, R, 0), BLACK));
    for (let k = 0; k < (lite ? 2 : 7); k++) { const a = (k / (lite ? 2 : 7)) * Math.PI, c = Math.cos(a) * (R - 0.03), s = Math.sin(a) * (R - 0.03); parts.push(tube([x - c, R - s], [x + c, R + s], 0.0035, STEEL, 3)); }
  }
  const seat = [SADDLE[0], SADDLE[1] - 0.1];
  bar(CRANK, seat, 0.017, PAINT), bar(CRANK, [HEAD[0] + 0.02, HEAD[1] - 0.14], 0.02, PAINT), bar([seat[0] + 0.01, seat[1] - 0.07], HEAD, 0.017, PAINT), bar(HEAD, [FRONT, R], 0.015, PAINT);
  for (const z of lite ? [0] : [-0.05, 0.05]) bar([...CRANK, z * 0.6], [BACK, R, z], 0.009, PAINT), bar([...seat, z * 0.4], [BACK, R, z], 0.009, PAINT);
  bar(HEAD, [HEAD[0] - 0.03, 1.0], 0.014, STEEL), bar([HEAD[0] + 0.03, 1.02, -0.27], [HEAD[0] + 0.03, 1.02, 0.27], 0.013, BLACK), block(0.25, 0.05, 0.13, SADDLE[0], SADDLE[1] - 0.02, BLACK);
  // pedals: one up and one down, where the feet are
  bar([...CRANK, 0.07], [CRANK[0] + 0.12, CRANK[1] + 0.12, 0.07], 0.01, STEEL), bar([...CRANK, -0.07], [CRANK[0] - 0.12, CRANK[1] - 0.12, -0.07], 0.01, STEEL), block(0.09, 0.02, 0.09, CRANK[0] + 0.12, CRANK[1] + 0.12, BLACK, 0.12), block(0.09, 0.02, 0.09, CRANK[0] - 0.12, CRANK[1] - 0.12, BLACK, -0.12);
  block(0.05, 0.05, 0.05, HEAD[0] + 0.08, 0.96, 0xf4f1e2), block(0.03, 0.05, 0.05, SADDLE[0] - 0.14, 0.78, 0xb0151a);
  parts.push(rider(lite, { ...POSE, ...(off && { arm: [off, false] }), top: bare ? () => [] : helmet }).translate(SADDLE[0], SADDLE[1], 0));
  return mergeGeometries(parts);
}
