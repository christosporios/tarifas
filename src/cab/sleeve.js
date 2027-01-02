// What the driver's arms are in: a shirt's cuff around the wrist, folds that get deeper towards the elbow, and the upper arm. And the watch on the left one, by which one tells the time as it is: on the other hand it is turned round twice, by that hand and by the picture (cabin.js).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FOREARM, WRIST } from './hands.js';
import { canvas, curve, lerp, oval, puff, skin, sm, stuff, sweep, V } from './kit.js';

const CUFF = 0.2; // how much of the way to the elbow it takes
const FUR = 0.085; // where the middle of a fur cuff is, on that way
const MOST = 0.3; // metres: as far as a wrist gets from its elbow. Whoever reaches further brings the elbow along
/** How far the cloth stands off the arm's middle, t: from the cuff's edge to the elbow, a: around. s: which arm, whose folds are its own. */
function cloth(t, a, s) {
  const out = t - CUFF;
  if (out < 0) return lerp(0.0335, 0.0352, t / CUFF) - 0.0011 * (sm(0.011, 0, Math.abs(t - 0.026)) + sm(0.011, 0, Math.abs(out + 0.024))) + 0.0005 * Math.sin(a * 2 + s); // stitched along both edges
  const loose = sm(0, 0.12, out), ridge = (x) => (1 - Math.abs(Math.sin(x))) ** 1.6; // a fold is round on top and sharp at its foot, or the other way around
  const pleats = (0.0019 * Math.sin(a * 11 + s * 2) + 0.0013 * Math.sin(a * 7 + 1)) * sm(0, 0.02, out) * sm(0.2, 0.03, out); // where it is gathered into the cuff
  const patch = (x) => 0.25 + 0.75 * sm(-0.5, 0.7, Math.sin(x)); // no fold goes all the way round
  const folds = 0.0075 * ridge(t * 7.3 + Math.sin(a + s) * 1.5 + a * 0.5) * patch(a - t * 4 + s) * sm(0.03, 0.35, out) + 0.0042 * ridge(t * 14.5 - Math.sin(a * 2 - s) * 1.1 - a) * patch(a * 2 + t * 6 - 1) * loose;
  return lerp(0.0362, 0.0455, loose) + 0.012 * sm(0.3, 0.8, t) + pleats - folds - 0.0016 * (1 - sm(0, 0.014, out));
}
function shape(s, few) {
  const round = few ? 24 : 44, rows = [];
  const row = (t, r) => rows.push(Array.from({ length: round + 1 }, (_, k) => {
    const a = (k / round) * Math.PI * 2, R = r ?? cloth(t, a, s);
    return [Math.cos(a) * R, -t, Math.sin(a) * R * 1.06];
  }));
  row(0.14, 0.029), row(0.03, 0.0304), row(0.006, 0.0308); // the inside of the cuff, as far as anyone sees into it
  row(0, 0.0316), row(0.0015, 0.0328);
  const long = few ? 24 : 50;
  for (let i = 0; i <= long; i++) row(lerp(0.006, 1, (i / long) ** 1.25));
  return skin(rows);
}

export class Sleeve {
  /** s: -1 for the left arm, 1 for the right one. z: of the driver's middle. */
  constructor(s, z, few) {
    this.s = s;
    this.home = V(-0.06, 0.78, z + s * 0.265); // the elbow, while the hand is on the wheel
    this.elbow = this.home.clone();
    const g = shape(s, few), arm = sweep(curve([[-0.42, 1.04, z + s * 0.2], [-0.3, 0.92, z + s * 0.25], [-0.06, 0.78, z + s * 0.26]], 16), () => oval(0.055, 0.055, 18));
    const ball = puff(0.0565, 0.0575, 0.0575, 1, 1, 24, 16).translate(-0.06, 0.78, z + s * 0.262), n = arm.attributes.position.count;
    // the upper arm goes along with the elbow, its shoulder does not
    this.along = Float32Array.from({ length: n + ball.attributes.position.count }, (_, i) => (i < n ? sm(-0.42, -0.06, arm.attributes.position.getX(i)) : 1));
    this.count = g.attributes.position.count;
    this.geometry = mergeGeometries([g, arm, ball].map((q) => (q.index ? q : q.setIndex([...Array(q.attributes.position.count).keys()]))));
    this.p = this.geometry.attributes.position.array.slice();
    this.n = this.geometry.attributes.normal.array.slice();
  }
  /** The elbow goes where a wrist at p needs it: home if that is near enough, or else as far along as it takes. */
  reach(p) {
    const { home, elbow } = this, d = home.distanceTo(p);
    return elbow.copy(home).lerp(p, d > MOST ? 1 - MOST / d : 0);
  }
  /** Leaves the wrist in line with the hand, then curves back to the elbow. wrist: an object there. */
  pose(wrist) {
    const { s, p, n, elbow: e } = this, P = this.geometry.attributes.position, N = this.geometry.attributes.normal, a = V(), dir = V(), c = V(), T = V(), X = V(), Z = V();
    wrist.getWorldPosition(a);
    dir.set(s * FOREARM.x, FOREARM.y, FOREARM.z).applyQuaternion(wrist.getWorldQuaternion(new THREE.Quaternion()));
    const L = e.distanceTo(a), b = a.clone().addScaledVector(dir, L * 0.42);
    for (let i = 0; i < this.count; i++) {
      const t = -p[i * 3 + 1], u = 1 - t;
      c.set(0, 0, 0).addScaledVector(a, u * u).addScaledVector(b, 2 * u * t).addScaledVector(e, t * t);
      T.set(0, 0, 0).addScaledVector(b, 2 * u - 2 * t).addScaledVector(a, -2 * u).addScaledVector(e, 2 * t).normalize();
      X.set(0, 0, 1).addScaledVector(T, -T.z).normalize();
      Z.crossVectors(T, X);
      c.addScaledVector(X, p[i * 3]).addScaledVector(Z, p[i * 3 + 2]);
      P.setXYZ(i, c.x, c.y, c.z);
      // (the rest pose is one unit long, the arm L)
      c.set(0, 0, 0).addScaledVector(X, n[i * 3]).addScaledVector(T, -n[i * 3 + 1] / L).addScaledVector(Z, n[i * 3 + 2]).normalize();
      N.setXYZ(i, c.x, c.y, c.z);
    }
    if (this.fur) {
      const t = FUR, u = 1 - t;
      T.set(0, 0, 0).addScaledVector(b, 2 * u - 2 * t).addScaledVector(a, -2 * u).addScaledVector(e, 2 * t).normalize();
      X.set(0, 0, 1).addScaledVector(T, -T.z).normalize();
      Z.crossVectors(T, X);
      this.fur.matrix.makeBasis(X, c.copy(T).negate(), Z).setPosition(V().addScaledVector(a, u * u).addScaledVector(b, 2 * u * t).addScaledVector(e, t * t));
      this.fur.matrixWorldNeedsUpdate = true;
    }
    c.copy(e).sub(this.home);
    if (this.off?.equals(c)) return void (P.needsUpdate = N.needsUpdate = true);
    this.off = c.clone();
    for (let i = this.count; i < P.count; i++) {
      const w = this.along[i - this.count];
      P.setXYZ(i, p[i * 3] + c.x * w, p[i * 3 + 1] + c.y * w, p[i * 3 + 2] + c.z * w);
    }
    P.needsUpdate = N.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- the watch
/** Around the wrist of the left hand, in its space. add(shape, material, parent). */
export class Watch {
  constructor(M, add) {
    const g = (this.group = new THREE.Group()), y = V(-FOREARM.x, FOREARM.y, FOREARM.z), x = V(1, 0, 0).addScaledVector(y, -y.x).normalize();
    // y runs up the arm, x to where the palm looks
    g.position.set(-WRIST.x, WRIST.y, WRIST.z).addScaledVector(y, 0.033).addScaledVector(x, -0.003);
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, V().crossVectors(x, y)));
    const W = 0.0213, H = 0.0262, round = 48, section = [[0, -1], [0.7, -1], [1, -0.86], [1, 0.86], [0.7, 1], [0, 1]];
    add(skin(Array.from({ length: round + 1 }, (_, i) => {
      const a = (i / round) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), n = V(c / W, 0, s / H).normalize(), wide = lerp(0.0078, 0.0098, sm(-0.2, -0.9, c)); // wider at the case
      return section.map(([out, along]) => [c * W + n.x * out * 0.0022, along * wide, s * H + n.z * out * 0.0022]);
    })), M.leather, g);
    const lathe = (rows) => new THREE.LatheGeometry(rows.map(([r, h]) => new THREE.Vector2(r, h)), 48).rotateZ(Math.PI / 2);
    add(lathe([[0.0182, 0], [0.0192, 0.0015], [0.0192, 0.0052], [0.0186, 0.0064], [0.0172, 0.0072], [0.0166, 0.0068], [0.0164, 0.0062]]).translate(-W, 0, 0), M.chrome, g);
    add(new THREE.CylinderGeometry(0.0019, 0.0019, 0.0032, 12).translate(-W - 0.0036, -0.0205, 0), M.chrome, g); // the crown looks at the hand
    for (const s of [-1, 1]) for (const z of [-1, 1]) add(new THREE.CapsuleGeometry(0.0014, 0.006, 3, 8).rotateX(z * 0.5).translate(-W - 0.0018, s * 0.0115, z * 0.0163), M.chrome, g);
    this.dial = canvas(256, 256);
    const face = add(new THREE.CircleGeometry(0.0166, 40).rotateY(-Math.PI / 2).rotateX(Math.PI / 2).translate(-W - 0.0062, 0, 0), stuff({ map: this.dial.t, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.04 }), g);
    face.castShadow = false;
    this.set('11:00');
  }
  /** clock: as the dashboard has it, 21:07. */
  set(clock) {
    const { g, t } = this.dial, [h, m] = clock.split(':').map(Number), now = h * 60 + m;
    g.setTransform(1, 0, 0, 1, 0, 0), (g.fillStyle = '#efece2'), g.fillRect(0, 0, 256, 256), g.translate(128, 128), (g.lineCap = 'butt');
    const hand = (turns, from, to, wide, ink) => {
      g.save(), g.rotate(turns * Math.PI * 2), (g.strokeStyle = ink), (g.lineWidth = wide), g.beginPath(), g.moveTo(0, -from), g.lineTo(0, -to), g.stroke(), g.restore();
    };
    for (let i = 0; i < 60; i++) hand(i / 60, i % 5 ? 113 : i % 15 ? 97 : 90, 119, i % 5 ? 1.6 : i % 15 ? 5 : 8, '#23262b');
    hand(now / 720, -14, 62, 9, '#1c2127'), hand((now % 60) / 60, -16, 96, 6, '#1c2127'), hand(0.62, -24, 104, 2, '#a8321f');
    (g.fillStyle = '#a8321f'), g.beginPath(), g.arc(0, 0, 5, 0, 7), g.fill();
    t.needsUpdate = true;
  }
}
