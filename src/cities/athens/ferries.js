// The two open ferries that go to and fro between Πέραμα and Παλούκια on Σαλαμίνα: those that lie there are in tools/perama.mjs. Where each one is follows from the clock of the traffic lights, so everybody sees the same.
// They have a ramp at either end and never turn round: whichever end is forward is the bow. Fetched once the city stands, and drawn only for who is near the water there.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LEAN, SMALL } from '../../level.js';
import { box, hull, PAINT, pole } from '../../world/boats.js';

const { hypot, min, sin } = Math, WHITE = 0xf1f1ec, GLASS = 0x1b262e, DECK = 0x5f6b66, IRON = 0x6d7272;
/** The way from the middle of a ferry at her ramp in Πέραμα to the middle of one at Παλούκια, as OpenStreetMap has it, and how far to her right each keeps out there. */
export const WAY = [[-15760, 1299], [-15793, 1420], [-15822, 1537], [-15864, 1598], [-15917, 1650], [-15993, 1693], [-16078, 1717], [-16996, 1770], [-17207, 1752], [-17478, 1695], [-17638, 1630], [-17733, 1525], [-17802, 1376], [-17878, 1240], [-17985, 1130]], ASIDE = 30;
const V = 5.5, STAY = 75, EASE = 25, WATER = 0.05, SEEN = SMALL ? 1500 : 2600; // m/s, seconds at the ramp, seconds to get under way, the height of the sea, and metres from which one sees them
const PAINTS = [0x2b5f9c, 0x2f6b57];

const cum = WAY.reduce((a, [x, z], k) => (a.push(k ? a[k - 1] + hypot(x - WAY[k - 1][0], z - WAY[k - 1][1]) : 0), a), []), LONG = cum.at(-1), OVER = LONG / V + EASE, ROUND = 2 * (STAY + OVER);
const place = (s) => { let k = 1; while (k < cum.length - 1 && cum[k] < s) k++; const t = (s - cum[k - 1]) / (cum[k] - cum[k - 1]), [a, b] = [WAY[k - 1], WAY[k]]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
/** How far she has come so many seconds after casting off: slow at both ends. */
const gone = (t) => { const e = EASE, r = OVER - t; return t < e ? (V * t * t) / (2 * e) : r < e ? LONG - (V * r * r) / (2 * e) : V * (t - e / 2); };
/** Where ferry n is at the time t: x, z, which way her first end looks, and whether she is at a ramp. */
export function ferry(n, t) {
  const u = (((t + (n * ROUND) / 2) % ROUND) + ROUND) % ROUND, back = u >= STAY + OVER, v = back ? u - STAY - OVER : u, sails = v > STAY, d = sails ? gone(v - STAY) : 0, s = back ? LONG - d : d;
  const [x, z] = place(s), [ax, az] = place(Math.max(0, s - 30)), [bx, bz] = place(min(LONG, s + 30)), l = hypot(bx - ax, bz - az) || 1, off = ASIDE * min(1, s / 400, (LONG - s) / 400) * (back ? 1 : -1);
  return { x: x + ((bz - az) / l) * off, z: z - ((bx - ax) / l) * off, h: Math.atan2(bz - az, bx - ax), moored: !sails };
}

const both = (f) => [-1, 1].flatMap((s) => f(s)), CARS = [0xdedfe0, 0x3b4046, 0x8f2f2a, 0xb9bec2, 0x2f4a6d];
/** One ferry, 76 m long and 16 m wide: a deck for the cars, and over the middle of it the saloon with its two funnels and the bridge. */
const parts = () => [
  ...hull(76, 16, [[0, 0.72, 2.3], [0.07, 0.96, 2.3], [0.12, 1, 2.3], [0.88, 1, 2.3], [0.93, 0.96, 2.3], [1, 0.72, 2.3]], DECK),
  ...both((s) => [box(-30, 30, 2.2, 3.9, 0.35, WHITE).translate(0, 0, s * 7.8), box(-15, 15, 2.3, 7.2, 1.7, WHITE).translate(0, 0, s * 7), box(-37.9, -37.3, 2.2, 5.6, 0.5, WHITE).translate(0, 0, s * 4.8), box(37.3, 37.9, 2.2, 5.6, 0.5, WHITE).translate(0, 0, s * 4.8)]),
  box(-44, -37.6, 1.5, 1.9, 9, IRON), box(37.6, 44, 1.5, 1.9, 9, IRON), // the ramps
  box(-20, 20, 7.2, 7.6, 16, WHITE), box(-17, 17, 7.6, 10.2, 15, WHITE), box(-16.4, 16.4, 8.3, 9.5, 15.1, GLASS), box(-19, 19, 10.2, 10.45, 16, WHITE), box(-4, 4, 10.45, 13.2, 8.8, WHITE), box(-4.06, 4.06, 11.4, 12.6, 8.4, GLASS), box(-4.5, 4.5, 13.2, 13.45, 10, PAINT), pole(0, 13.4, 19, 0.16, WHITE),
  ...[-11, 11].flatMap((x) => [box(x - 1.3, x + 1.3, 10.45, 13.7, 2.4, PAINT), box(x - 1.35, x + 1.35, 13.6, 14.8, 2.5, 0x23272a)]),
  ...(LEAN ? [] : both((s) => [box(-19, 19, 11.25, 11.35, 0.08, WHITE).translate(0, 0, s * 7.9), ...Array.from({ length: 16 }, (_, k) => pole(-19 + k * 2.53, 10.45, 11.3, 0.04, WHITE).translate(0, 0, s * 7.9)), ...Array.from({ length: 5 }, (_, k) => box(-14 + k * 6, -12 + k * 6, 10.45, 11.05, 0.7, 0xd9622b).translate(0, 0, s * 6.6))])),
  ...Array.from({ length: 10 }, (_, k) => [-2.6, 2.6].filter((v) => (k * 7 + (v > 0 ? 3 : 0)) % 5).flatMap((v) => { const x = -28 + k * 5.9, c = CARS[(k + (v > 0 ? 2 : 0)) % 5]; return [box(x - 2.1, x + 2.1, 2.55, 3.2, 1.75, c).translate(0, 0, v), box(x - 1.3, x + 1, 3.2, 3.8, 1.55, GLASS).translate(0, 0, v)]; })).flat(),
];

export class Afloat {
  constructor({ scene, mats }) { Object.assign(this, { scene, mats, mesh: null, M: new THREE.Matrix4(), turn: new THREE.Quaternion(), at: new THREE.Vector3(), one: new THREE.Vector3(1, 1, 1), E: new THREE.Euler(0, 0, 0, 'YXZ') }); }
  get solid() { return []; }
  update(dt, car, t) {
    const near = WAY.some(([x, z]) => hypot(x - car.x, z - car.z) < SEEN);
    if (this.mesh) this.mesh.visible = near;
    if (!near) return;
    if (!this.mesh) {
      const m = (this.mesh = new THREE.InstancedMesh(mergeGeometries(parts()), this.mats.gloss, PAINTS.length));
      PAINTS.forEach((p, n) => m.setColorAt(n, new THREE.Color(p))), (m.frustumCulled = false), (m.castShadow = !SMALL), (m.receiveShadow = true), this.scene.add(m);
    }
    PAINTS.forEach((_, n) => {
      const { x, z, h, moored } = ferry(n, t), sway = moored ? 0.3 : 1;
      this.E.set(sin(t * 0.5 + n * 2) * 0.008 * sway, -h, sin(t * 0.37 + n) * 0.005 * sway);
      this.mesh.setMatrixAt(n, this.M.compose(this.at.set(x, WATER + 0.06 * sin(t * 0.8 + n * 3), z), this.turn.setFromEuler(this.E), this.one));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  open() {}
}
