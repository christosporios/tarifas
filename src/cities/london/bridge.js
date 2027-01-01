// The two halves of Tower Bridge that go up for a ship, the barriers before them, and what a cab may not do meanwhile. When, says src/game/bascule.js.
import * as THREE from 'three';
import { ask, by, LASTS, onSpan, open, since, SPAN, STEPS } from '../../game/bascule.js';
import { Build, Frame, IRON, PLAIN } from '../../world/build.js';

const { abs, floor, max, min, PI } = Math, BLUE = 0x6fa6c6, PALE = 0xe7ecea, ROAD = 0x3b3d3f, STEEL = 0x54707f, DARK = 0x2b3338;
const HALF = SPAN.long / 2, WIDE = 4.25, LEAN = 1.25, SEEN = 1500; // metres, and radians that a half goes up
const BOOMS = [-26.5, SPAN.long + 34.5], GATES = [-1.2, SPAN.long + 1.2]; // metres along the road: the barriers just behind the lights, and where the road ends while it is open
/** What a passenger says to it. */
const SAYS = [
  ['Κοιτάξτε, ανοίγει! Τριάντα χρόνια εδώ, και πρώτη φορά το πετυχαίνω.', 'Oh look, it’s going up! Thirty years here, and I’ve never once caught it.'],
  ['Ένα καράβι έχει προτεραιότητα απ’ όλους μας. Σωστό μου φαίνεται.', 'One ship, and all of us wait. Seems fair, actually.'],
  ['Τουλάχιστον αυτή η κίνηση έχει και πανιά.', 'Well, at least this traffic jam comes with sails.'],
];
const F = new Frame(0, 0, 0);

/** One half, from its hinge at 0 to the middle. y(u): how high the road is there, above the hinge. */
function half(y) {
  const B = new Build(), n = 14, L = HALF - 0.04, at = (k) => (L * k) / n, deep = (u) => 1.1 + 2.9 * (1 - u / L) ** 1.7; // the girders are an arch from below
  const strip = (u0, u1, v0, v1, up, col, kind = PLAIN) => B.quad([u0, y(u0) + up, v0], [u1, y(u1) + up, v0], [u1, y(u1) + up, v1], [u0, y(u0) + up, v1], [0, 1, 0], col, kind);
  for (let k = 0; k < n; k++) {
    const u0 = at(k), u1 = at(k + 1), a = y(u0), b = y(u1);
    strip(u0, u1, -WIDE, WIDE, 0, ROAD);
    for (const d of [-1, 1]) strip(u0, u1, d * (WIDE - 0.72) - 0.06, d * (WIDE - 0.72) + 0.06, 0.012, 0xb03a30);
    if (k % 2 === 0) strip(u0 + 0.3, u0 + 2.3, -0.06, 0.06, 0.012, 0xdcdcd6);
    B.quad([u0, a - 0.5, -WIDE], [u1, b - 0.5, -WIDE], [u1, b - 0.5, WIDE], [u0, a - 0.5, WIDE], [0, -1, 0], STEEL, IRON);
    for (const d of [-1, 1]) {
      const v = d * WIDE, w = d * (WIDE - 0.22), q = (v, lo0, lo1, hi0, hi1, n, col) => B.quad([u0, a + lo0, v], [u1, b + lo1, v], [u1, b + hi1, v], [u0, a + hi0, v], [0, 0, n], col, IRON);
      q(v, -deep(u0), -deep(u1), 0.1, 0.1, d, BLUE), q(w, -deep(u0), -deep(u1), -0.5, -0.5, -d, STEEL);
      B.quad([u0, a - deep(u0), v], [u1, b - deep(u1), v], [u1, b - deep(u1), w], [u0, a - deep(u0), w], [0, -1, 0], STEEL, IRON);
      // the parapet: a pale field in a blue frame
      q(v, 0.1, 0.1, 1.05, 1.05, d, PALE), q(w, 0, 0, 1.05, 1.05, -d, PALE), strip(u0, u1, min(v, w), max(v, w), 1.05, BLUE);
      for (const u of [u0 + 0.02]) B.box(F, u, u + 0.22, d > 0 ? WIDE - 0.3 : -WIDE - 0.08, d > 0 ? WIDE + 0.08 : -WIDE + 0.3, a, a + 1.22, BLUE, IRON);
    }
    for (const v of [-2.1, 0, 2.1]) B.quad([u0, a - deep(u0) * 0.8, v], [u1, b - deep(u1) * 0.8, v], [u1, b - 0.5, v], [u0, a - 0.5, v], [0, 0, 1], STEEL, IRON), B.quad([u0, a - deep(u0) * 0.8, v], [u1, b - deep(u1) * 0.8, v], [u1, b - 0.5, v], [u0, a - 0.5, v], [0, 0, -1], STEEL, IRON);
    B.box(F, u0, u0 + 0.16, -WIDE + 0.22, WIDE - 0.22, a - deep(u0) * 0.8, a - 0.5, STEEL, IRON);
  }
  B.quad([L, y(L) - 1.1, -WIDE], [L, y(L) - 1.1, WIDE], [L, y(L), WIDE], [L, y(L), -WIDE], [1, 0, 0], DARK, IRON);
  return B.geometry();
}
/** A barrier that lies across half of the road: red and white, with a weight behind its post. */
function boom() {
  const B = new Build();
  for (let k = 0; k < 6; k++) B.box(F, 0.3 + k * 0.62, 0.3 + (k + 1) * 0.62, -0.05, 0.05, -0.07, 0.07, k % 2 ? 0xf0efe9 : 0xc8242b, PLAIN, { skip: '' });
  B.box(F, -0.7, 0.3, -0.1, 0.1, -0.13, 0.13, DARK, IRON, { skip: '' });
  B.box(F, 3.6, 3.72, -0.07, 0.07, 0.07, 0.2, 0xff2a20, PLAIN, { light: 6 });
  return B.geometry();
}
const post = () => { const B = new Build(); return B.box(F, -0.2, 0.2, -0.22, 0.22, 0, 1.15, DARK, IRON), B.geometry(); };

export class Bridge {
  solid = [];
  constructor({ scene, city, nav, mat }) {
    Object.assign(this, { scene, city, nav, mat, made: null, told: 0, pushed: false });
  }
  /** s metres along the road from the first hinge, o to its side: where that is, and how high the road is. */
  place(s, o = 0) {
    const u = SPAN.x + SPAN.dx * s, w = SPAN.z + SPAN.dz * s, up = this.nav.decks.find(u, w, Math.atan2(SPAN.dz, SPAN.dx));
    return [u - SPAN.dz * o, this.city.H(u, w) + up, w + SPAN.dx * o];
  }
  make() {
    const g = (this.made = new THREE.Group()), ends = [0, SPAN.long].map((s) => this.place(s)), a = Math.atan2(SPAN.dz, SPAN.dx);
    this.halves = ends.map(([x, h, z], k) => {
      const m = new THREE.Mesh(half((u) => this.place(k ? SPAN.long - u : u)[1] - h), this.mat);
      m.position.set(x, h, z), (m.rotation.order = 'YXZ'), (m.rotation.y = -a + k * PI), (m.castShadow = m.receiveShadow = true);
      return g.add(m), m;
    });
    const arm = boom(), foot = post();
    this.booms = BOOMS.flatMap((s, k) => [-1, 1].map((d) => {
      // one comes from each side. Those who come towards the bridge are stopped first, and the others once everybody is off
      const [x, h, z] = this.place(s, d * (WIDE + 0.1)), m = new THREE.Mesh(arm, this.mat), f = new THREE.Mesh(foot, this.mat);
      m.position.set(x, h + 1, z), f.position.set(x, h, z), (m.rotation.order = 'YXZ'), (m.rotation.y = f.rotation.y = -Math.atan2(-SPAN.dx * d, SPAN.dz * d)), g.add(m, f);
      return { m, first: (k === 0) === d > 0, s, d, x, z };
    }));
    const h = a + PI / 2;
    this.walls = [...BOOMS, ...GATES].map((s, k) => { const [x, , z] = this.place(s), deck = this.nav.decks.find(x, z, a); return { x, z, h, len: 9, hw: k < 2 ? 0.15 : 0.5, v: 0, deck, boom: k < 2 }; });
    this.scene.add(g);
  }
  update(dt, car, t, { toast, word } = {}) {
    const far = Math.hypot(car.x - SPAN.x, car.z - SPAN.z), s = since(t), on = s >= 0 && s < LASTS;
    if (far > SEEN) { if (this.made) this.made.visible = false; return void (this.solid.length = 0); }
    if (!this.made) { if (!this.nav.decks.near(SPAN.x + SPAN.dx * 9, SPAN.z + SPAN.dz * 9) || !this.nav.decks.near(SPAN.x + SPAN.dx * (SPAN.long - 9), SPAN.z + SPAN.dz * (SPAN.long - 9))) return; this.make(); }
    this.made.visible = true;
    const k = open(t);
    for (const m of this.halves) m.rotation.z = k * LEAN;
    // the barriers
    const shut = STEPS.amber + STEPS.clear, down = (from) => (on ? max(0, min(1, (s - from) / 2.2, (LASTS - STEPS.after + 1.5 - s) / 2.2)) : 0);
    for (const b of this.booms) b.m.rotation.z = (1 - down(b.first ? STEPS.amber + 1.5 : shut - 2.2)) * 1.45;
    this.solid = on && s > shut - 0.4 && s < LASTS - STEPS.after ? this.walls : [];
    // whoever stands up there when it is time rolls off, to the nearer side
    const there = on && s > shut - 9 && s < LASTS - STEPS.after && onSpan(car.x, car.z, 7) && (car.deck || 0) > 1;
    if (there) {
      // measured by the clock and not by frames: a slow computer is off in time as well
      const [p] = by(car.x, car.z), d = p < HALF ? -1 : 1, left = (d < 0 ? p : SPAN.long - p) + 4, w = min(left, s > shut - 0.5 ? left : (left / (shut - 0.5 - s)) * min(1, max(0, t - (this.was ?? t))) * 1.25);
      (car.x += SPAN.dx * d * w), (car.z += SPAN.dz * d * w), (car.v *= 0.9);
    }
    this.was = t;
    if (on && far < 260 && this.told !== 1) (this.told = 1), toast?.('Ανοίγει η Tower Bridge: περνάει καράβι!', 6);
    if (on && far < 260 && s > shut + 3 && !this.spoke) (this.spoke = true), word?.(...SAYS[floor(s * 7 + t) % SAYS.length]);
    if (there && !this.pushed) (this.pushed = true), toast?.('Φύγετε από τη γέφυρα, ανοίγει!', 4);
    if (!on) (this.told = 0), (this.pushed = this.spoke = false);
  }
  open(t) { ask(t); }
}
