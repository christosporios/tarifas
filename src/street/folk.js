// People who sit, hold something up or simply stand there: the walkers' own body, bent into other poses.
import { posed, SEAT } from '../actors/body.js';
import { look, pool, write, flush } from '../actors/people.js';

class Pool {
  constructor(scene, geo, mat, max, drop = 0) {
    this.p = pool(geo, mat, max);
    this.max = max;
    this.drop = drop;
    this.who = new Set();
    scene.add(this.p.mesh);
  }
  /** Rewrites the ones near enough to matter; people here move so little that this runs a few times a second. */
  lay(x, z, far) {
    let n = 0;
    for (const w of this.who) {
      if (n >= this.max || w.off || (w.x - x) ** 2 + (w.z - z) ** 2 > far * far) continue;
      write(this.p, n++, w, w.y - this.drop * w.look.size);
    }
    flush(this.p, n);
    this.p.mesh.visible = n > 0;
  }
}

export class Folk {
  constructor(scene, people, k) {
    this.people = people;
    const { geometry: g, material: m } = people.pool.mesh;
    this.sit = new Pool(scene, posed(g, [[0.62, 0.95, 0.35], [0.5, 1.15, 0.15]], true), m, Math.round(56 * k), SEAT);
    // both hands held up in front: papers, poles, phones
    this.hold = new Pool(scene, posed(g, [[0.55, 1.25, 0.2], [0.55, 1.25, 0.2]]), m, Math.round(44 * k));
    this.single = 0;
  }
  /** pose: 'sit', 'hold', or nothing for somebody standing with the walkers. */
  add(pose, x, y, z, h, o) {
    const w = { x, y, z, h, look: look(), phase: Math.random() * 6, stride: 0, wave: 0, umbrella: false, ...o };
    if (pose) {
      if (pose === 'sit') (w.look.kind[2] = 0), (w.look.kind[3] = w.look.kind[3] > 3 ? 4 : 0);
      this[pose].who.add(w);
    } else {
      if (this.single >= 12) return null;
      this.single++;
      this.people.actors.push(w);
    }
    w.pose = pose;
    return w;
  }
  drop(w) {
    if (!w) return;
    if (w.pose) this[w.pose].who.delete(w);
    else (this.single--), (this.people.actors = this.people.actors.filter((q) => q !== w));
  }
  update(t, x, z, k) {
    for (const w of this.sit.who) w.stride = 0.1 + 0.1 * Math.sin(t * 0.7 + w.phase * 5), w.phase += w.talk || 0;
    this.sit.lay(x, z, 130 * k);
    this.hold.lay(x, z, 170 * k);
  }
}
