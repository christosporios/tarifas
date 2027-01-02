// What the traffic lights of London wear besides their three lamps: a black plate with a white edge behind them on the large roads, and for those on foot a man in red over one in green, with a yellow box and its button below.
// As in photographs of Bayswater Road, Bond Street and Oxford Street. Which post has what: `wears` in tools/posts.mjs. For src/world/signals.js, as `worn` in look.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const tinted = (g, colour) => { const c = new THREE.Color(colour), q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: q.attributes.position.count * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3)); };
const box = (w, h, d, x, y, z, colour) => tinted(new THREE.BoxGeometry(w, h, d).translate(x, y, z), colour);
/** A figure out of straight pieces, each [x, y, x, y, how stout], and a round head. */
function figure(head, ...limbs) {
  const parts = [new THREE.CircleGeometry(0.019, 10).translate(head[0], head[1], 0)];
  for (const [a, b, p, q, w] of limbs) parts.push(new THREE.PlaneGeometry(Math.hypot(p - a, q - b) + w * 0.6, w).rotateZ(Math.atan2(q - b, p - a)).translate((a + p) / 2, (b + q) / 2, 0));
  return mergeGeometries(parts.map((g) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; }));
}
const BLACK = 0x0b0c0e, UP = [2.47, 2.2], OUT = 0.3; // metres: the red one and the green one, and how far before the post they shine

/** All shapes look towards +x like the lights themselves, and the men towards +z: across the road. */
export default () => ({
  plate: mergeGeometries([box(0.012, 1.26, 0.64, 0.1, 2.95, 0, 0xd8d9d5), box(0.014, 1.19, 0.57, 0.104, 2.95, 0, BLACK)]),
  men: mergeGeometries([box(0.27, 0.56, 0.17, 0, 2.335, 0.2, BLACK), box(0.05, 0.05, 0.14, 0, 2.5, 0.08, BLACK), box(0.3, 0.02, 0.12, 0, 2.625, 0.32, BLACK), box(0.3, 0.02, 0.1, 0, 2.345, 0.32, BLACK),
    box(0.13, 0.29, 0.1, 0, 1.06, 0.1, 0xd9a511), box(0.09, 0.1, 0.012, 0, 1.13, 0.152, BLACK), box(0.045, 0.045, 0.02, 0, 1.0, 0.155, 0xb8bbbd)]),
  stands: figure([0, 0.082], [0, 0.05, 0, -0.01, 0.046], [-0.011, -0.01, -0.011, -0.095, 0.018], [0.011, -0.01, 0.011, -0.095, 0.018], [-0.03, 0.048, -0.032, -0.022, 0.013], [0.03, 0.048, 0.032, -0.022, 0.013]).translate(0, UP[0], OUT),
  walks: figure([0.008, 0.082], [0.004, 0.05, 0, -0.008, 0.036], [0, -0.01, 0.036, -0.088, 0.018], [0, -0.01, -0.034, -0.088, 0.018], [0.01, 0.045, 0.044, 0.004, 0.013], [-0.004, 0.045, -0.038, 0.0, 0.013]).translate(0, UP[1], OUT),
});
