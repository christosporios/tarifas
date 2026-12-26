// The parked cars down the street, of which there are hundreds in a picture: a car in 48 triangles. Windows, lamps and doors are drawn on it by the same shader as on the others, so all it has to get right is its outline.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { dress, rail } from './coat.js';

const FLOOR = 0.27, WHEEL = 0.325, OUT = 0.012; // metres: how high the sills are, the middle of a wheel, and how far a wheel stands out of the side, or the two would flicker
const TYRE = [0.018, 0.018, 0.019], CORNERS = 6, RIM = WHEEL / Math.cos(Math.PI / CORNERS); // so that it stands on the ground with one of its flat sides

/** A flat piece with these corners, each as [x, y, z]. All of them look away from the middle of the car. */
function plane(...corners) {
  const g = new THREE.BufferGeometry(), [a, b, c] = corners.map((p) => new THREE.Vector3(...p)), n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(), mid = corners.reduce((s, p) => s.add(new THREE.Vector3(...p)), new THREE.Vector3()).divideScalar(corners.length);
  if (n.dot(mid.sub(new THREE.Vector3(0, 0.55, 0))) < 0) n.negate(), corners.reverse();
  g.setAttribute('position', new THREE.Float32BufferAttribute(corners.flat(), 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(corners.flatMap(() => n.toArray()), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(corners.flatMap(() => [0, 0]), 2));
  g.setIndex(Array.from({ length: corners.length - 2 }, (_, k) => [0, k + 1, k + 2]).flat());
  return g;
}

/** S: how a kind of car is shaped (vehicles.js). lower, cabin: what the shader calls these parts. */
export function shell(S, { lower, cabin }) {
  const deck = rail(S.deck), half = rail(S.half), roof = rail(S.roof), parts = [], lines = (x) => [roof(x), deck(x)];
  const paint = (kind) => ({ paint: 1, rough: 0.36, kind, lines });
  // from the bumper to where the bonnet begins, along the side, and to the bumper at the back
  const xs = [S.deck[0][0], S.deck[0][0] - 0.3, S.deck.at(-1)[0] + 0.25, S.deck.at(-1)[0]], ring = xs.map((x, k) => {
    const end = k % 3 === 0, w = half(x) * (end ? 1.04 : 0.99), y = deck(x) - (end ? 0 : 0.03);
    return [[x, FLOOR, w], [x, y, w * (end ? 0.97 : 0.95)], [x, y, -w * (end ? 0.97 : 0.95)], [x, FLOOR, -w]];
  });
  for (let k = 1; k < ring.length; k++) for (const c of [0, 1, 2]) parts.push(dress(plane(ring[k - 1][c], ring[k][c], ring[k][c + 1], ring[k - 1][c + 1]), paint(lower)));
  for (const k of [0, 3]) parts.push(dress(plane(...ring[k]), paint(lower)));
  // the cabin: narrower at the top, and its screens lean
  const [F, R] = [S.roof[0][0], S.roof.at(-1)[0]], tall = Math.max(...S.roof.map((p) => p[1])), high = S.roof.filter((p) => p[1] > tall - 0.07), top = [high[0][0], high.at(-1)[0]];
  const at = (x, up) => { const w = half(x) * 0.925 - (up ? 0.19 : 0), y = up ? roof(x) : deck(x) - 0.03; return [[x, y, w], [x, y, -w]]; };
  const [a, b, c, d] = [at(F), at(top[0], true), at(top[1], true), at(R)];
  for (const [p, q] of [[a, b], [b, c], [c, d]]) parts.push(dress(plane(p[0], q[0], q[1], p[1]), paint(cabin)));
  for (const s of [0, 1]) parts.push(dress(plane(a[s], b[s], c[s], d[s]), paint(cabin)));
  for (const x of [S.wf, S.wr]) for (const s of [1, -1]) {
    const z = s * (half(x) * 0.99 + OUT), rim = Array.from({ length: CORNERS }, (_, k) => { const t = ((k + 0.5) / CORNERS) * Math.PI * 2; return [x + Math.sin(t) * RIM, WHEEL - Math.cos(t) * RIM, z]; });
    parts.push(dress(plane(...rim), { color: TYRE, rough: 0.9 }));
  }
  return mergeGeometries(parts);
}
