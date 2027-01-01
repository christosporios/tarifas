// Ways of OpenStreetMap that touch each other, joined to rings: the shores of lakes and the edges of parks.
import * as G from '../geo.mjs';

const P = (p) => [G.toX(p.lon), G.toZ(p.lat)], same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05;
export function rings(ways) {
  const list = ways.map((w) => w.map(P)), done = [];
  while (list.length) {
    let r = list.pop();
    for (let i = 0; i < list.length && !same(r[0], r.at(-1)); i++) { const w = list[i], e = r.at(-1); if (!same(w[0], e) && !same(w.at(-1), e)) continue; (r = r.concat((same(w[0], e) ? w : w.slice().reverse()).slice(1))), list.splice(i, 1), (i = -1); }
    if (r.length > 3) done.push(r);
  }
  return done;
}
