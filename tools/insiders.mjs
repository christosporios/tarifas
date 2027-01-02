// What the tests of every city ask about its ROADS.insider (src/cities/<id>/doors.js).
import { everything } from './dividers.mjs';
import { INSIDER } from '../src/game/doors.js';
import { Way } from '../src/game/way.js';

/** Everything that is wrong with them, in words. bans: turns that signs forbid there. */
export function amiss(bans) {
  const nav = everything(), { famous, landmarks, insider } = nav.places, ways = new Way(nav), { route } = ways, wrong = [];
  let broken = false;
  ways.heed(bans);
  ways.route = function (from, h, dest, b = this.bans) { broken ||= !b; return route.call(this, from, h, dest, b); }; // with no way that keeps to the signs it goes on without them, and nobody would notice
  const at = ([to, , x, z, i, px, pz]) => { const e = nav.edges[i], hit = nav.nearest(x / 10, z / 10, 25, (q) => q === e); return { name: to, x: x / 10, z: z / 10, px: px / 10, pz: pz / 10, e, s: hit ? hit.s : e.len / 2 }; };
  const goes = (a, b) => { const [, , dx, dz] = nav.at(a.e, a.s, 1), r = ((broken = false), ways.route(a, Math.atan2(dz, dx), b)); if (!r || broken) wrong.push(`no way: ${a.name} - ${b.name}`); };
  const from = famous.filter((_, k) => k % Math.ceil(famous.length / 3) === 0).map(at), there = new Set(insider.map((f) => f[1]));
  for (const [to, en] of INSIDER) if (!there.has(en)) wrong.push(`no such street at its stop: ${to}`);
  for (const f of insider) {
    const to = at(f);
    if (Math.hypot(to.x - to.px, to.z - to.pz) > 82) wrong.push(`far from its door: ${f[0]}`);
    for (const a of from) goes(a, to), goes(to, a);
  }
  const bare = (s) => s.replace(/^στ\S* /, '').split(',')[0], others = new Set([...famous.map((f) => bare(f[0])), ...landmarks.filter((l) => l[2] !== 'station').map((l) => l[0])]);
  for (const [to, en, , , , , , open] of INSIDER) {
    if (INSIDER.filter((f) => f[0] === to || f[1] === en).length > 1) wrong.push(`twice: ${to}`);
    if (!to.includes(',') && others.has(bare(to))) wrong.push(`takes the name of another place: ${to}`);
    if (famous.some((f) => f[0] === to || f[1] === en)) wrong.push(`asked for by everybody already: ${to}`);
    if (to.split(',').length > 2 || !/^στ(ο|ον|η|ην|α|ις|ου|') /.test(to)) wrong.push(`nobody says it like that: ${to}`);
    if (open && !(open.length === 2 && open.every((h) => h >= 0 && h <= 24))) wrong.push(`hours: ${to}`);
  }
  return { wrong, many: insider.length };
}
