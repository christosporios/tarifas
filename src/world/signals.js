import * as THREE from 'three';
import { casts, CLOSE, MIDDLE } from './rings.js';
import { LOOK } from '#look';
import { U } from './materials.js';
import { lightState } from '../game/nav.js';
import { AHEAD, LEFT, lightKey, ofKey, RIGHT } from '../game/turns.js';

const ON = [new THREE.Color(0.08, 5, 1.5), new THREE.Color(6, 2.4, 0.05), new THREE.Color(7, 0.1, 0.04)];
const OFF = [new THREE.Color(0.002, 0.012, 0.006), new THREE.Color(0.016, 0.009, 0.001), new THREE.Color(0.02, 0.002, 0.001)];
const MOST = 360; // drawn at once: only round Omonoia there are ever more within reach
const FEW = 60; // heads with an arrow
const HURRY = 5; // seconds before the cars may go on that the green man goes out
const TURNED = { [LEFT]: new THREE.Matrix4().makeRotationX(Math.PI / 2), [AHEAD]: new THREE.Matrix4(), [RIGHT]: new THREE.Matrix4().makeRotationX(-Math.PI / 2) };

/** Traffic lights near the player. */
export class Signals {
  constructor(scene, city, mats) {
    this.city = city;
    const g = city.signal, mesh = (geo, mat, max = MOST) => {
      const m = new THREE.InstancedMesh(geo, mat, max);
      m.frustumCulled = false;
      m.count = 0;
      scene.add(m);
      return m;
    };
    this.lift = g.lift;
    this.post = mesh(g.post, mats.metal);
    this.mast = mesh(g.mast, mats.metal);
    this.arm = mesh(g.arm, mats.metal);
    this.head = mesh(g.head, mats.lamps, MOST * 2);
    this.head.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 6).fill(1), 3);
    // three for each head, and all of them one call: red, amber, green
    this.lens = mesh(g.lens, new THREE.MeshBasicMaterial({ color: 0xffffff }), MOST * 6);
    this.lens.setColorAt(0, ON[0]);
    this.lensAt = g.lensAt;
    this.arrow = mesh(g.arrow, this.lens.material, FEW * 3); // in their place, where a light is only for those who go one way
    this.arrow.setColorAt(0, ON[0]);
    if (LOOK.worn) { // plates, and red and green men: src/cities/london/lights.js
      const w = LOOK.worn();
      (this.plate = mesh(w.plate, mats.lamps)), (this.men = mesh(w.men, mats.lamps, MOST * 2)), (this.stands = mesh(w.stands, this.lens.material, MOST * 2)), (this.walks = mesh(w.walks, this.lens.material, MOST * 2));
      for (const m of [this.stands, this.walks]) m.setColorAt(0, ON[0]);
    }
    for (const m of [this.post, this.mast, this.arm]) casts(m, CLOSE | MIDDLE);
    casts(this.head, CLOSE);
    this.key = '';
  }
  /** Puts them where they stand: the nearest ones, should there ever be too many. */
  build(x, z) {
    const all = [...this.city.signals.values()].flat();
    this.full = all.length > MOST;
    this.at = [x, z];
    if (this.full) all.sort((a, b) => Math.hypot(a[0] - x, a[2] - z) - Math.hypot(b[0] - x, b[2] - z)).length = MOST;
    const m = new THREE.Matrix4(), long = new THREE.Matrix4(), one = new THREE.Matrix4(), kinds = new Map(), drawn = [this.post, this.mast, this.arm, this.head, this.lens, this.arrow, ...(this.men ? [this.plate, this.men, this.stands, this.walks] : [])];
    this.feet = []; // which of the kinds below every man goes by
    const add = (mesh, m) => mesh.setMatrixAt(mesh.count++, m);
    for (const q of drawn) q.count = 0;
    this.shows = []; // which of the kinds below every head shows
    this.heads = []; // and where it hangs: x, y, z, which way it looks, and the ground under it
    this.lamps = []; // and which are its own: discs or arrows, and the number of the first
    const head = (cl, ph, way) => {
      const key = lightKey(cl, ph), kind = kinds.get(key) ?? (kinds.set(key, kinds.size), kinds.size - 1);
      const turned = this.arrow.count < FEW * 3 && TURNED[way], lens = turned ? this.arrow : this.lens;
      add(this.head, m);
      this.lamps.push([lens, lens.count]);
      if (turned) one.multiplyMatrices(m, turned); else one.copy(m);
      for (const y of this.lensAt) add(lens, one.setPosition(m.elements[12], m.elements[13] + y, m.elements[14]));
      this.shows.push(kind);
      this.heads.push([m.elements[12], m.elements[13], m.elements[14], facing, foot]);
    };
    let facing = 0, foot = 0;
    for (const [px, y, pz, a, cl, ph, bare, arm, way, ph2 = ph, way2 = way, wears = 0] of all) { // the last two: what the one at the end of the arm shows
      m.makeRotationY(-a).setPosition(px, y, pz);
      (facing = a), (foot = y);
      if (!bare) add(arm ? this.mast : this.post, m);
      if (!(wears & 8)) head(cl, ph, way);
      if (wears) {
        if (wears & 1) add(this.plate, m);
        for (const [bit, more] of [[2, 0], [4, Math.PI]]) if (wears & bit) {
          for (const q of [this.men, this.stands, this.walks]) add(q, one.makeRotationY(more - a).setPosition(px, y, pz));
          this.feet.push(kinds.get(lightKey(cl, ph)) ?? (kinds.set(lightKey(cl, ph), kinds.size), kinds.size - 1));
        }
      }
      if (!arm) continue;
      add(this.arm, long.copy(m).scale(new THREE.Vector3(1, 1, arm)));
      m.setPosition(px - Math.sin(a) * (arm - 0.1), y + this.lift, pz + Math.cos(a) * (arm - 0.1));
      head(cl, ph2, way2);
    }
    for (const q of drawn) q.instanceMatrix.needsUpdate = true;
    this.kinds = [...kinds.keys()].map(ofKey);
    this.last = null;
  }
  /** Tells of every light within r metres that looks towards (x, z): place, ground, and 0 green, 1 amber, 2 red. */
  lit(x, z, r, tell) {
    this.heads?.forEach(([px, py, pz, a, foot], i) => {
      const dx = x - px, dz = z - pz, cs = Math.cos(a), sn = Math.sin(a), state = this.now?.[this.shows[i]];
      if (Math.abs(dx) > r || Math.abs(dz) > r || dx * cs + dz * sn < 2 || !(state >= 0 && state < 3)) return;
      tell(px + cs * 0.35, py + 2.65 + state * 0.3, pz + sn * 0.35, foot, state);
    });
  }
  update(time, x, z) {
    const key = [...this.city.signals.keys()].join();
    if (key !== this.key || (this.full && Math.hypot(x - this.at[0], z - this.at[1]) > 30)) (this.key = key), this.build(x, z);
    if (!this.kinds?.length) return;
    this.lens.material.color.setScalar(0.4 + 0.6 * U.night.value); // as bright as at night they would be white by day
    const now = (this.now = this.kinds.map(([cl, ph]) => lightState(cl, ph, time))), both = LOOK.amber && this.kinds.map(([cl, ph], k) => now[k] === 2 && lightState(cl, ph, time + LOOK.amber) === 0), go = this.feet.length && this.kinds.map(([cl, ph], k) => now[k] === 2 && lightState(cl, ph, time + HURRY) === 2), said = now.join('') + (both || '') + (go || ''); // both: red and amber together, for so many seconds before green
    if (said === this.last) return;
    this.last = said;
    this.shows.forEach((kind, i) => {
      const [lens, first] = this.lamps[i];
      for (let st = 0; st < 3; st++) lens.setColorAt(first + 2 - st, now[kind] === st || (st === 1 && both?.[kind]) ? ON[st] : OFF[st]); // the first is red (state 2)
    });
    this.feet.forEach((kind, i) => (this.stands.setColorAt(i, go[kind] ? OFF[2] : ON[2]), this.walks.setColorAt(i, go[kind] ? ON[0] : OFF[0])));
    if (this.feet.length) this.stands.instanceColor.needsUpdate = this.walks.instanceColor.needsUpdate = true;
    this.lens.instanceColor.needsUpdate = this.arrow.instanceColor.needsUpdate = true;
  }
}
