// What a closed street (shut.js) means for the driver and the passenger: nobody waits for a cab in it, a ride finds a way round it,
// and the screen says why, once for each street. In writing, so that nobody's story is cut short.
const EVERY = 0.8, NEAR = 170; // seconds between two looks around, and metres from a closed street at which whoever has no ride hears of it

export class Detour {
  constructor(fares) {
    this.f = fares;
    this.told = new Set(); // which ones we have heard of
    this.turn = -1;
    this.wait = 0;
  }
  tell(o, more) {
    this.told.add(o.id);
    this.f.g.hud.toast(`${o.title} ${o.where}. ${more}`, 7);
  }
  update(dt) {
    const { nav, car } = this.f.g, { shut } = nav;
    if (shut.turn !== this.turn) (this.turn = shut.turn), this.changed();
    if (!shut.on.length || (this.wait -= dt) > 0) return;
    this.wait = EVERY;
    const o = shut.on.find((o) => !this.told.has(o.id) && nav.under(car, NEAR, (e) => o.edges.has(e)));
    if (o) this.tell(o, 'Περάστε από αλλού.');
  }
  /** A street has closed, or opened again. */
  changed() {
    const { f } = this, { nav } = f.g, { shut } = nav, R = f.state === 'ride' ? f.ride : null;
    for (const p of f.hail) {
      const e = nav.nearest(p.x, p.z, 30, (q) => q.main && q.name)?.e;
      if (e && shut.has(e)) p.away = true;
    }
    if (!R) return;
    const D = R.dest, off = (o) => Math.hypot(o.mid.x - D.x, o.mid.z - D.z);
    const there = shut.why(D.e) ?? (shut.cut(D.e, true) ? [...shut.on].sort((a, b) => off(a) - off(b))[0] : null), on = R.plan?.legs.find((l) => shut.has(l.e));
    if (there) this.corner(R, there), this.tell(there, 'Ο πελάτης κατεβαίνει στη γωνία.');
    else if (on) this.tell(shut.why(on.e), 'Πάμε από αλλού.');
    else return;
    const w = f.way(R), more = w ? Math.max(0, w.dist - R.left) : 0; // the longer way is nobody's fault
    (R.dist += more), (R.expect += more / f.level.pace), (R.left = R.best = w?.dist ?? R.left), (R.off = 0);
    if (w && R.lead && R.next) f.follow(R, w), f.guideTo(R, w);
  }
  /** The street that somebody is going to has closed, or nothing leads there but one that has: they get out at the nearer end of it that a cab can still get to. */
  corner(R, o) {
    const { nav, map } = this.f.g, D = R.dest, at = (n) => Math.hypot(nav.nodes[n].x - D.x, nav.nodes[n].z - D.z);
    const { shut } = nav, all = [o.first, o.last].sort((a, b) => at(a) - at(b)).flatMap((n) => nav.nodes[n].all.filter((e) => e.main && e.cls < 5 && e.len > 8 && !shut.has(e) && !shut.cut(e, true)).sort((a, b) => a.cls - b.cls || b.len - a.len).map((e) => [n, e]));
    const [n, e] = all.find(([, e]) => !shut.cut(e)) ?? all[0] ?? []; // best where the cab can go on from
    if (!e) return;
    const from = Math.min(14, e.len / 2), s = e.a === n ? from : e.len - from, [x, z] = nav.at(e, s, 1);
    R.dest = { ...D, x, z, px: x, pz: z, e, s, radius: Math.max(D.radius, 45), more: 0, walk: null };
    if (R.start) map.ride(R.start, { x, z });
  }
}
