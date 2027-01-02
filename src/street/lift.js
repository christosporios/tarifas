// A removal with a lift as one sees it. Where and when is in src/game/lift.js: here a place for it is looked for in a square of the map, at a kerb where nobody has parked, before a straight front that is high enough.
// Only what is the same on every page may decide that: the map, its trees and its parked cars, and not what else somebody's computer puts on the pavement.
import * as THREE from 'three';
import { rnd } from '../../tools/grid.mjs';
import { walk } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { beware } from '../game/carols.js';
import { does, due, SAY, turn, VOICES } from '../game/lift.js';
import { Kit } from './kit.js';
import { dice } from './paper.js';

const REACH = 150, BYE = 190; // metres: nearer than that it is there, and beyond that no longer
const LADDER = 13.6, HINGE = 1.12; // metres: how long the ladder is, and how high it begins
const TALL = 16; // metres that the front has to go up at least
const RAIL = 1.25; // metres that a balcony comes out of the front: the ladder leans on its railing
const DEEP = [2.9, 8]; // metres from the middle of the lorry to the front, at least and at most
const LONG = 5.7, HALF = 0.95, STRIP = 1.9, BINS = 5; // of the lorry, how wide the strip for parked cars has to be, and how far along it the next bin is at least: the cones stand in between
const ENDS = 16, EDGE = 9; // metres from a crossing, and from the edge of the square: beyond that lie others that may not be there yet
const HEARD = 30, REST = 16, SLOW = 9; // metres, seconds from one call to the next, and m/s: whoever drives faster would not hear it

// ---------------------------------------------------------------- models
const RED = 0xb5382a, STEEL = 0xaab0b4;
const NAME = [818 / 1024, 774 / 1024, 204 / 1024, 32 / 1024]; // of «mover» on the printed sheet (kit.js) only its first line
/** A flat lorry, nose towards +x, with the foot of the ladder at the back of it. */
function lorry() {
  const k = new Kit(), glass = { rough: 0.06 }, body = { rough: 0.45 };
  k.slab(1.55, 1.05, 1.78, 2.0, 0.42, 0, 0.1, 0xe9e6dc, body).slab(1.15, 0.72, 1.66, 1.86, 1.44, 0, 0.12, 0xe9e6dc, body);
  k.box(0.02, 0.56, 1.5, 2.44, 1.46, 0, 0x121a20, glass), k.box(0.1, 0.2, 1.8, 2.78, 0.36, 0, 0x2b2c2e);
  for (const z of [-1, 1]) {
    k.box(0.7, 0.44, 0.02, 1.95, 1.5, z * 0.83, 0x121a20, glass).ball(2.78, 0.82, z * 0.62, 0.03, 0.1, 0.13, 0xf5f1e2, { rough: 0.1 }, 8).box(0.03, 0.12, 0.26, -2.83, 0.66, z * 0.72, 0xa3161a, { rough: 0.3 });
    k.add(new THREE.PlaneGeometry(1.75, 0.28).rotateY(z < 0 ? Math.PI : 0).translate(0.05, 0.7, z * 0.945), 0xffffff, { pic: NAME, rough: 0.6 });
    for (const x of [1.85, -1.75]) k.at(x, 0.36, z * 0.8, 0, 0, Math.PI / 2).tube([0, -0.11, 0], [0, 0.11, 0], 0.36, 0.36, 0x141414, { rough: 0.9 }, 14).tube([0, -0.115, 0], [0, 0.115, 0], 0.19, 0.19, 0x8c8f91, { rough: -0.4 }, 8).at();
  }
  k.box(4.05, 0.12, 1.86, -0.82, 0.84, 0, 0x55585c, { rough: 0.7 }).box(3.9, 0.2, 0.7, -0.8, 0.62, 0, 0x25272a);
  k.box(0.05, 0.98, 1.72, 1.12, 0.96, 0, 0x55585c).add(new THREE.PlaneGeometry(1.6, 0.44).rotateY(-Math.PI / 2).translate(1.09, 1.45, 0), 0xffffff, { pic: 'mover', rough: 0.6 }); // whoever comes from behind reads it
  k.tube([-1.9, 0.96, 0], [-1.9, 1.1, 0], 0.42, 0.38, RED, { rough: 0.5 }, 16);
  for (const z of [-1, 1]) k.tube([-2.6, 0.9, z * 0.86], [-2.6, 0.03, z * 0.93], 0.045, 0.045, STEEL, { rough: -0.4 }, 6).box(0.24, 0.03, 0.24, -2.6, 0, z * 0.93, 0x3a3c40); // it stands on its feet
  return k.done();
}
/** From the hinge along +x. */
function ladder() {
  const k = new Kit(), o = { rough: -0.45 };
  for (const z of [-0.32, 0.32]) k.box(LADDER, 0.1, 0.05, LADDER / 2, 0, z, STEEL, o).box(LADDER, 0.03, 0.03, LADDER / 2, -0.24, z * 0.9, STEEL, o);
  for (let x = 0.2; x < LADDER; x += 0.42) k.box(0.035, 0.035, 0.6, x, 0.02, 0, STEEL, o);
  for (let x = 0.2; x < LADDER - 0.9; x += 0.84) for (const z of [-0.3, 0.3]) k.tube([x, 0.02, z], [x + 0.42, -0.22, z * 0.95], 0.011, 0.011, STEEL, o, 4).tube([x + 0.42, -0.22, z * 0.95], [x + 0.84, 0.02, z], 0.011, 0.011, STEEL, o, 4);
  return k.box(0.2, 0.16, 0.86, LADDER, -0.03, 0, 0x1c1d1f, { rough: 0.9 }).done();
}
/** The tray, level whatever the ladder does; the front of the house is towards +x. */
const tray = () => { const k = new Kit().box(1.0, 0.05, 1.9, -0.45, 0, 0, RED, { rough: 0.5 }).box(0.04, 0.34, 1.9, -0.95, 0.05, 0, RED, { rough: 0.5 }); for (const z of [-0.3, 0.3]) k.tube([0, 0, z], [-0.75, -0.42, z], 0.022, 0.022, STEEL, { rough: -0.4 }, 5); return k.done(); };
/** Things stand along z, as they lie on the tray. */
const sofa = () => {
  const k = new Kit(), o = { rough: 0.95 }, C = 0x7d4a2c;
  k.box(0.78, 0.26, 1.74, 0, 0.1, 0, C, o).slab(0.22, 0.62, 1.78, -0.32, 0.18, 0, 0.07, C, o);
  for (const z of [-0.84, 0.84]) k.slab(0.8, 0.48, 0.19, 0, 0.1, z, 0.06, C, o);
  for (const z of [-0.38, 0.38]) k.box(0.56, 0.13, 0.72, 0.08, 0.36, z, 0x8f5936, o);
  for (const x of [-0.32, 0.32]) for (const z of [-0.78, 0.78]) k.box(0.05, 0.1, 0.05, x, 0, z, 0x2a1c12);
  return k.done();
};
const cartons = () => { const k = new Kit(), o = { rough: 0.9 }; for (const [x, y, z, w, h, d, c] of [[0, 0, -0.5, 0.5, 0.42, 0.56, 0xb08a5c], [0.03, 0, 0.12, 0.54, 0.5, 0.52, 0xa9835a], [-0.02, 0.42, -0.46, 0.42, 0.34, 0.5, 0xba9566], [0, 0, 0.62, 0.36, 0.3, 0.4, 0xb08a5c]]) k.box(w, h, d, x, y, z, c, o).box(w + 0.004, 0.004, 0.06, x, y + h, z, 0xd9cfb4, o); return k.done(); };
const fridge = () => new Kit().slab(0.6, 1.62, 0.6, 0, 0.02, 0, 0.03, 0xe8e8e3, { rough: 0.3 }).box(0.012, 0.012, 0.58, -0.302, 1.1, 0, 0x8d9092).box(0.03, 0.3, 0.025, -0.315, 0.72, 0.22, 0x9a9ea1, { rough: -0.4 }).box(0.03, 0.2, 0.025, -0.315, 1.18, 0.22, 0x9a9ea1, { rough: -0.4 }).box(0.62, 0.05, 0.62, 0, 0.5, 0, 0x2f5f9a).done();
export const liftModels = () => ({ lorry: lorry(), ladder: ladder(), liftTray: tray(), sofa: sofa(), cartons: cartons(), fridge: fridge() });

// ---------------------------------------------------------------- where
/** A place for it in a square of the map, or null: { x, z, h: which way the lorry looks, nx, nz: towards the front, d: metres up to it }. n: which removal it is, so that the next one is before another house. */
export function* place({ city, nav, places }, c, n) {
  const { x: ox, z: oz } = c.group.position, all = [], S = c.solid || [], B = c.d?.bins || [], bins = Array.from({ length: B.length / 5 }, (_, i) => [B[i * 5], B[i * 5 + 2]]), met = new Set();
  for (const { e } of nav.hash.query(ox, oz, ox + 250, oz + 250)) {
    if (!e.main || e.up || e.cls > 4 || e.len < ENDS * 2 || met.has(e)) continue;
    met.add(e);
    for (const g of [1, -1]) {
      if ((g > 0 ? e.hw - 1 - e.free[1] : e.free[0] + e.hw - 1) < STRIP || nav.halts?.has(g > 0 ? e.i : -1 - e.i)) continue; // no strip for parked cars, or a bus stops there
      for (let s = ENDS; s < e.len - ENDS; s += 3) { const [x, z] = nav.at(e, s, 1); all.push({ e, g, s, rank: rnd(Math.round(x * 4) + (g > 0), Math.round(z * 4), n) }); } // by where it is: streets do not have the same numbers on every page
    }
  }
  all.sort((a, b) => a.rank - b.rank);
  for (const [k, { e, g, s }] of all.entries()) {
    if (k % 12 === 11) yield null;
    const [cx, cz, dx, dz] = nav.at(e, s, 1), o = g * (e.hw - 1), x = cx - dz * o, z = cz + dx * o, nx = -dz * g, nz = dx * g;
    if (x < ox + EDGE || z < oz + EDGE || x > ox + 250 - EDGE || z > oz + 250 - EDGE) continue;
    if ([-4.4, -2.2, 0, 2.2, 4.4].some((u) => places.parked(x + dx * u, z + dz * u))) continue;
    if (bins.some(([bx, bz]) => Math.abs((bx - x) * dx + (bz - z) * dz) < BINS && Math.abs((bx - x) * nx + (bz - z) * nz) < 2)) continue;
    const y = city.H(x, z), front = (u) => { let d = 1e9, top = 0; places.stage.walls(x + dx * u, z + dz * u, nx, nz, DEEP[1], (t, up) => (t < d && ((d = t), (top = up)), false)); return top - y > TALL ? d : 1e9; };
    const d = front(-1.9), a = front(-3.1), b = front(-0.7);
    if (d < DEEP[0] || d > DEEP[1] || Math.abs(a - d) > 0.3 || Math.abs(b - d) > 0.3) continue;
    let tree = false;
    for (let i = 0; i < S.length && !tree; i += 3) if (S[i + 2] > 0.2) { const u = (S[i] - x) * dx + (S[i + 1] - z) * dz, v = (S[i] - x) * nx + (S[i + 1] - z) * nz; tree = Math.abs(u + 1.9) < 3 && v > -1 && v < d; }
    if (tree) continue;
    return { x, z, y, h: Math.atan2(dz, dx), dx, dz, nx, nz, d, e };
  }
  return undefined;
}

// ---------------------------------------------------------------- what one sees
export class Lift {
  constructor(street) {
    Object.assign(this, { st: street, g: street.g, known: new Map(), jobs: [], solid: [], frame: 0, search: null });
  }
  update(dt) {
    const { city, clock, car } = this.g, now = clock.now, n = turn(now), far = (p) => Math.hypot(p.x - car.x, p.z - car.z), { closed } = this.st;
    if (this.frame++ % 30 === 0) {
      for (const [d, k] of this.known) if (k.n !== n || k.c.d !== d) this.known.delete(d);
      for (const c of n < 0 ? [] : city.around(car.x, car.z, REACH)) if (c.detail === 'on' && !this.known.has(c.d) && due(c.i, c.j, n)) this.known.set(c.d, { c, n, at: undefined, find: place({ ...this.g, places: this.st.places }, c, n) });
      for (const j of this.jobs) if (far(j.at) > BYE || (!this.now(j) && !closed.seen(j.at.x, j.at.z, 110))) this.leave(j);
      this.jobs = this.jobs.filter((j) => !j.gone);
      for (const k of this.known.values()) if (k.at && far(k.at) < REACH && !this.jobs.some((j) => j.at === k.at) && !closed.seen(k.at.x, k.at.z, 90)) this.jobs.push(this.come(k));
    }
    for (const k of this.known.values()) if (k.find) { const { done, value } = k.find.next(); if (done) (k.at = value), (k.find = null); break; } // a little in every picture
    this.solid.length = 0;
    for (const j of this.jobs) this.play(j, now, dt);
  }
  now(j) { return this.known.get(j.k.c.d) === j.k; }

  come(k) {
    const { things, places } = this.st, { city, people } = this.g, { at } = k, on = (u, v) => [at.x + at.dx * u + at.nx * v, at.z + at.dz * u + at.nz * v], put = (name, u, v, o) => { const [x, z] = on(u, v); return things.put(name, x, city.H(x, z), z, at.h, { far: 170, ...o }); };
    const lean = Math.acos((at.d - RAIL) / LADDER), [hx, hz] = on(-1.9, 0), front = Math.atan2(at.nz, at.nx), j = { k, at, on, lean, front, hx, hz, called: -99, says: 0, lorry: put('lorry', 0, 0, { blob: [5.9, 2.1] }), cones: [] };
    j.ladder = things.put('ladder', hx, at.y + HINGE, hz, front, { p: lean, far: 170 });
    j.tray = things.put('liftTray', hx, at.y, hz, front, { far: 170 });
    for (const [u, v] of [[-4.2, -0.9], [-4.4, 0.1], [3.9, -0.9], [4.1, 0.1]]) j.cones.push({ it: put('cone', u, v, { far: 110, blob: [0.7, 0.7] }), vx: 0, vz: 0, down: 0 });
    // he who stands below and tells them what to do
    const seed = Math.round(at.x * 3 + at.z * 7), spot = [[0.6, 1.9], [1.8, 1.9], [-4.2, 1.9], [0.6, 2.6], [3, 1.6]].map((p) => on(...p)).find((p) => places.clear(...p, 0.3, 0.3)), l = look(dice(seed));
    for (let i = 1; l.kind[0] < 0.94 && i < 30; i++) Object.assign(l, look(dice(seed + i))); // the voices are of men
    if (spot) people.actors.push((j.man = { x: spot[0], z: spot[1], h: 0, look: l, phase: 0, stride: 0, wave: 0, umbrella: false, v: 0, voice: VOICES[seed & 1] }));
    return j;
  }
  leave(j) {
    const { things } = this.st, { people } = this.g;
    for (const it of [j.lorry, j.ladder, j.tray, j.load, ...j.cones.map((c) => c.it)]) things.drop(it);
    if (j.man) people.actors = people.actors.filter((p) => p !== j.man);
    j.gone = true;
  }

  play(j, now, dt) {
    const { things, police } = this.st, { car } = this.g, { at, man } = j, w = does(now), l = 0.9 + (LADDER - 1.3) * w.up, out = l * Math.cos(j.lean), high = at.y + HINGE + l * Math.sin(j.lean) + 0.3;
    Object.assign(j.tray, { x: j.hx + at.nx * out, z: j.hz + at.nz * out, y: high }), things.set(j.tray);
    if (j.what !== w.n) things.drop(j.load), (j.what = w.n), (j.load = things.put(w.what, 0, -50, 0, j.front, { far: 170 }));
    // from the bed of the lorry onto the tray, and at the top over the railing into the flat
    const [bx, bz] = j.on(0.1, 0), push = -0.45 + w.in * (RAIL + 1.6), tx = j.tray.x + at.nx * push, tz = j.tray.z + at.nz * push, gone = w.in > 0.995;
    Object.assign(j.load, { x: bx + (tx - bx) * w.on, z: bz + (tz - bz) * w.on, y: at.y + 0.97 + (high + 0.06 - at.y - 0.97) * w.on + 0.35 * Math.sin(Math.PI * w.on) * (w.up ? 0 : 1) + 0.5 * Math.sin(Math.PI * w.in) });
    things.set(j.load), j.load.on !== !gone && things.show(j.load, !gone);
    const near = Math.hypot(at.x - car.x, at.z - car.z);
    if (near < 14) this.solid.push({ x: at.x, z: at.z, h: at.h, v: 0, len: LONG, hw: HALF, is: 'parked' });
    if (!dt) return;
    for (const c of j.cones) police.knock(c, dt);
    if (!man) return;
    const to = Math.atan2(j.tray.z - man.z, j.tray.x - man.x) - man.h, cs = Math.cos(car.h), sn = Math.sin(car.h), { push: aside } = beware((man.x - car.x) * cs + (man.z - car.z) * sn, (man.z - car.z) * cs - (man.x - car.x) * sn, car.v, dt);
    (man.h += Math.atan2(Math.sin(to), Math.cos(to)) * Math.min(1, dt * 5)), (man.x -= sn * aside), (man.z += cs * aside);
    if (near < HEARD && Math.abs(car.v) < SLOW && w.moves && this.st.t - j.called > REST) this.say(j, near);
    man.wave += ((this.st.t - j.called < 3 ? 1 : 0) - man.wave) * Math.min(1, dt * 5);
    walk(man, dt);
  }
  say(j, near) {
    const { sound, hud, fares } = this.g, { voice } = j.man, [el, en] = SAY[(j.says + j.what) % SAY.length];
    if (sound.listening || sound.left > 0.1 || fares.hush > 0.5) return; // whoever is talking in the cab goes first
    (j.called = this.st.t), j.says++;
    sound.say(el, voice === fares.ride?.p.voice ? VOICES.find((v) => v !== voice) : voice, Math.max(0.3, 1 - near / HEARD));
    hud.subtitle(el, 'Από το πεζοδρόμιο', 0, en);
  }
}
