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

export function cycle(lite, rider) {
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
  parts.push(rider(lite, { lean: 0.42, grip: [0.5, 0.3], thigh: 0.95, knee: 1.0, wide: 0.02, hands: 0.24, helmet: 0.7 }).translate(SADDLE[0], SADDLE[1], 0));
  return mergeGeometries(parts);
}
