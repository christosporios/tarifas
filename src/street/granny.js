// The γιαγιά on a plastic chair at her door, in the low quarters west of the port. She cleans her beans and watches who passes, and nobody passes unseen. When it rains, and at night,
// she is inside, and the chair stays where it is: it is her place. Which doors there are: chunk.worker.js, by tools/infill.mjs.
import * as THREE from 'three';
import { rnd } from '../../tools/grid.mjs';
import { Kit } from './kit.js';

const SHARE = 0.4, MOST = 2, APART = 60, VIEW = [9, 4.5]; // of the doors; how many in a piece of the map, how far from one to the next, and metres ahead and to each side without a parked car: she would not see a thing
const SUMMER = [8.5, 22.5], WINTER = [9.5, 17.5], WET = 0.08; // hours when she is out, and how much rain sends her in
const NEAR = 45, TURN = 0.38; // metres: whom she looks at, and how far she turns on her chair
const PLASTIC = [0xf3f1ea, 0xf3f1ea, 0xf3f1ea, 0x2f6b4a, 0x7a2f2a].map((c) => new THREE.Color(c)), BLACK = [0x141416, 0x141416, 0x1b1d2a, 0x2a2024].map((c) => new THREE.Color(c)), HAIR = [0xc9c5bf, 0xb8b4ae, 0x8d8983];

/** The chair that every house has six of, cast in one piece: x is forward. */
function chair() {
  const k = new Kit(), t = { rough: 0.38, paint: 1 }, W = 0xffffff;
  k.slab(0.43, 0.025, 0.44, 0, 0.405, 0, 0.06, W, t);
  for (const s of [-1, 1]) {
    k.tube([0.17, 0.41, s * 0.18], [0.235, 0, s * 0.235], 0.021, 0.017, W, t, 6), k.tube([-0.18, 0.41, s * 0.18], [-0.255, 0, s * 0.225], 0.021, 0.017, W, t, 6);
    k.rod([[0.19, 0.41, s * 0.215], [0.2, 0.6, s * 0.25], [0.12, 0.645, s * 0.26], [-0.1, 0.65, s * 0.25], [-0.235, 0.67, s * 0.2]], 0.017, W, t, 10, 5); // the arm
  }
  for (let i = -2; i < 3; i++) k.rod([[-0.2, 0.42, i * 0.075], [-0.235, 0.6, i * 0.082], [-0.285, 0.8, i * 0.078]], 0.02, W, t, 4, 4);
  k.rod([[-0.2, 0.42, -0.2], [-0.24, 0.66, -0.215], [-0.29, 0.8, -0.17], [-0.3, 0.845, 0], [-0.29, 0.8, 0.17], [-0.24, 0.66, 0.215], [-0.2, 0.42, 0.2]], 0.022, W, t, 16, 5);
  return k.done();
}
/** What a seated walker lacks to be her, all in one: the skirt over her knees, the scarf tied under her chin, and the basin on her lap with the beans that she cleans. Sizes as in body.js. */
function skirt() {
  const s = new THREE.Shape([[-0.17, 0.72], [0.04, 0.74], [0.16, 0.64], [0.34, 0.6], [0.45, 0.565], [0.5, 0.47], [0.515, 0.2], [0.4, 0.19], [0.33, 0.41], [-0.17, 0.42]].map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelThickness: 0.05, bevelSize: 0.035, bevelOffset: -0.02, bevelSegments: 2 }).translate(0, 0, -0.15), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) * (P.getX(i) > 0.3 ? 1.08 : 0.94)); // wider at the knees
  g.computeVertexNormals();
  const k = new Kit(), cloth = { rough: 0.95, paint: 1 }, W = 0xffffff;
  k.add(g, W, cloth);
  k.add(new THREE.SphereGeometry(1, 16, 7, 0, 2 * Math.PI, 0.94, Math.PI - 0.94).rotateZ(-Math.PI / 2 - 0.16).scale(0.13, 0.152, 0.112).translate(-0.004, 1.196, 0), W, cloth); // open round the face
  k.add(new THREE.ConeGeometry(0.13, 0.24, 8).rotateX(Math.PI).scale(0.42, 1, 1).rotateZ(-0.12).translate(-0.108, 1.03, 0), W, cloth); // its corner on her back
  k.ball(0.085, 1.052, 0, 0.026, 0.02, 0.026, W, cloth, 6);
  for (const s of [-1, 1]) k.tube([0.09, 1.05, s * 0.01], [0.125, 0.965, s * 0.05], 0.012, 0.022, W, cloth, 5);
  k.at(0.32, 0.03, 0.02).lathe([[0.001, 0.64], [0.105, 0.64], [0.152, 0.745], [0.162, 0.748], [0.148, 0.738], [0.12, 0.69]], 0x2f78b0, { rough: 0.4 }, 16);
  k.ball(0, 0.69, 0, 0.13, 0.035, 0.13, 0x3f6b22, { rough: 0.8 }, 8);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.03 + 0.008 * i, b = i * 1.7, x = r * Math.cos(a), z = r * Math.sin(a), l = 0.045; k.tube([x - l * Math.cos(b), 0.722, z - l * Math.sin(b)], [x + l * Math.cos(b), 0.732, z + l * Math.sin(b)], 0.006, 0.005, i % 3 ? 0x5a8f33 : 0x74a544, { rough: 0.7 }, 4); }
  return k.done();
}
export const grannyModels = () => ({ plastic: chair(), skirt: skirt() });

/** Whether she is out. month: from 0. */
export const outside = (hour, month, rain) => { const [from, till] = month > 9 || month < 3 ? WINTER : SUMMER; return hour > from && hour < till && rain < WET; };
/** Which of the places beside the doors of a piece have a chair. S: [x, z, which way the wall looks in x and z], one after another; cars: [x, z, heading]. */
export function chosen(S, cars = []) {
  const out = [];
  for (let k = 0; k < (S?.length || 0) && out.length < MOST; k += 4) {
    const x = S[k], z = S[k + 1], n = Math.round(x * 7) * 31 + Math.round(z * 7);
    let open = true;
    for (let q = 0; q < cars.length && open; q += 3) { const dx = cars[q] - x, dz = cars[q + 1] - z, ahead = dx * S[k + 2] + dz * S[k + 3]; open = ahead < 0 || ahead > VIEW[0] || Math.abs(dx * S[k + 3] - dz * S[k + 2]) > VIEW[1]; }
    if (open && rnd(n, 3) < SHARE && out.every((o) => Math.hypot(o.x - x, o.z - z) > APART)) out.push({ x, z, h: Math.atan2(S[k + 3], S[k + 2]), n });
  }
  return out;
}
/** What she wears over what `look` in people.js has made up: black since 1987. */
export function dressed(who, n) {
  const pick = (a, k) => a[Math.floor(rnd(n, k) * a.length)];
  who.top.set(pick(BLACK, 4)), who.legs.set(0x2a2320), who.hair.set(pick(HAIR, 5));
  who.size = 0.88 + 0.05 * rnd(n, 6), who.kind = [0.895 + 0.02 * rnd(n, 7), 0, 0, 0];
  return who;
}

export class Grannies {
  constructor(street) {
    this.st = street;
    this.of = new Map(); // detail of a piece -> those in it
  }
  get all() { return [...this.of.values()].flat(); }
  update(dt, frame) {
    const { st } = this, { city, car, weather, clock } = st.g;
    if (city.version !== this.version) {
      this.version = city.version;
      const now = new Set();
      for (const c of city.chunks.values()) if (c.detail === 'on' && c.d.seats?.length) now.add(c.d), this.of.has(c.d) || this.of.set(c.d, this.chairs(c));
      for (const [d, list] of this.of) if (!now.has(d)) list.forEach((q) => (this.inside(q), st.things.drop(q.chair))), this.of.delete(d);
    }
    if (!this.of.size) return;
    const out = frame % 30 ? null : outside(clock.hour, st.month, weather.rain);
    for (const list of this.of.values()) for (const q of list) {
      if (out !== null && out !== !!q.who) out ? this.sits(q) : this.inside(q);
      if (!q.who) continue;
      const dx = car.x - q.x, dz = car.z - q.z, near = dx * dx + dz * dz < NEAR * NEAR, a = Math.atan2(dz, dx) - q.h, to = near ? Math.max(-TURN, Math.min(TURN, Math.atan2(Math.sin(a), Math.cos(a)))) : 0, by = (to - q.turn) * Math.min(1, dt * 1.6);
      if (Math.abs(by) < 1e-4) continue;
      q.who.h = q.h + (q.turn += by);
      if (q.skirt) (q.skirt.h = q.who.h), st.things.set(q.skirt);
    }
  }
  chairs(c) {
    const { places, things } = this.st, out = [];
    for (const { x, z, h, n } of chosen(c.d.seats, c.d.solid)) {
      if (!places.clear(x, z, 0.32, 0.3) || !places.nav.offRoad(x, z)) continue;
      const y = places.y(x, z), a = h + 0.3 * (rnd(n, 8) - 0.5), chair = things.put('plastic', x, y, z, a, { tint: PLASTIC[Math.floor(rnd(n, 9) * PLASTIC.length)], blob: [0.75, 0.7], far: 85 });
      if (chair) places.spot(c, x, z, 0.34), out.push({ x, y, z, h: a, n, chair, turn: 0 });
    }
    return out;
  }
  sits(q) {
    const { folk, things } = this.st;
    q.who = folk.add('sit', q.x, q.y, q.z, q.h, { talk: 0 }), dressed(q.who.look, q.n), (q.turn = 0);
    q.skirt = things.put('skirt', q.x, q.y, q.z, q.h, { tint: q.who.look.top, s: q.who.look.size, far: 85 });
  }
  inside(q) {
    if (!q.who) return;
    this.st.folk.drop(q.who), this.st.things.drop(q.skirt), (q.who = q.skirt = null);
  }
}
