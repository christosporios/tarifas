// A city where nobody knows what an open palm means (TALK.greets, src/cities/<id>/talk.js): whoever sees one from the pavement takes it for a greeting, waves back and says hello. The driver knows better.
import { TALK } from '#talk';

const FAR = 34, MOST = 4, LATE = [0.35, 0.9], LONG = 2.3; // metres, how many of them, and seconds: until the first of them has understood it, from one to the next at most, and how long an arm is up
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export class Greets {
  constructor(game, chance = Math.random) {
    Object.assign(this, { g: game, chance, on: [], word: 0 });
  }
  /** Who sees it: in front of the cab, near, and not walking away from it. The nearest first. */
  who() {
    const { car, people } = this.g, cs = Math.cos(car.h), sn = Math.sin(car.h);
    return people.walkers
      .map((p) => { const dx = p.x - car.x, dz = p.z - car.z; return { p, d: Math.hypot(dx, dz), ahead: dx * cs + dz * sn, faces: -(dx * Math.cos(p.h) + dz * Math.sin(p.h)) }; })
      .filter((q) => q.d < FAR && q.ahead > 3 && q.faces > -0.3 * q.d && !this.on.some((o) => o.p === q.p))
      .sort((a, b) => a.d - b.d).slice(0, MOST);
  }
  /** The palm is out. */
  given() {
    if (!TALK.greets) return;
    let at = LATE[0];
    for (const { p } of this.who()) this.on.push({ p, t: -at }), (at += this.chance() * LATE[1]);
    if (!this.on.length) return;
    const all = TALK.greets, { hello } = this;
    do this.hello = all[Math.floor(this.chance() * all.length)]; while (all.length > 1 && this.hello === hello); // not the same twice running
  }
  update(dt) {
    if (!this.on.length) return;
    const { walkers } = this.g.people;
    this.on = this.on.filter((o) => {
      o.t += dt;
      const there = walkers.includes(o.p);
      o.p.wave = there ? smooth(o.t / 0.3) * smooth((LONG - o.t) / 0.4) * (1 + 0.14 * Math.sin(o.t * 13)) : 0;
      return there && o.t < LONG;
    });
  }
  /** Whose hello is to be read over their head: { p, says }, or nothing. */
  get says() {
    const o = this.on[0];
    return o && o.t > 0 ? { p: o.p, says: this.hello } : null;
  }
}
