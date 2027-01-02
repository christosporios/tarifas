// The tunnels round Athens are tunnels from one mouth to the other. bridges.mjs lets a road down only as far as a street above it needs, and so some of those under Υμηττός came back to the surface halfway and had no roof there.
//   node tools/deeper.mjs        after merges.mjs, before plazas.mjs; redeck.mjs then makes what it has changed
import fs from 'node:fs';
import { fast } from './motorway.mjs';
import { inTunnel } from './roofs.mjs';
import { ground, inPublic, whole } from './whole.mjs';
import { liftAt } from '../src/game/decks.js';
import { Nav } from '../src/game/nav.js';

const DEEP = 6.3, CLIMB = 0.06, LEVEL = 0.05, STEP = 6, ROOM = 120, CLEAR = 5.4, LEAST = 60; // metres: how deep it lies at least, how steep it goes there and is inside, from one place looked at to the next, from how far before the mouth, what two roads over each other need, and how long a tunnel has to be
const { graph, places } = whole(), nav = new Nav().read(graph, places), { all, main, from } = fast(nav), file = inPublic('attica/graph.json'), said = JSON.parse(fs.readFileSync(file, 'utf8')), bent = fs.existsSync(`${file}.bent`) ? JSON.parse(fs.readFileSync(`${file}.bent`, 'utf8')) : [], lifts = new Map(said.lifts);
const ours = new Set(all), H = ground(), tunnel = new Set(all.filter((e) => e.len > 20 && inTunnel(nav, e))), only = (e, end) => { const n = end ? e.b : e.a, l = nav.nodes[n].all.filter((o) => o !== e && o.cls < 7); return l.length === 1 && ours.has(l[0]) && (end ? l[0].a : l[0].b) === n ? l[0] : null; };
const done = new Set(), sum = { tunnels: 0, streets: 0, clash: 0 };
for (const first of tunnel) {
  if (done.has(first)) continue;
  const chain = [first];
  for (let o; (o = only(chain[0], 0)) && tunnel.has(o) && !chain.includes(o); ) chain.unshift(o);
  for (let o; (o = only(chain.at(-1), 1)) && tunnel.has(o) && !chain.includes(o); ) chain.push(o);
  chain.forEach((e) => done.add(e));
  if (chain.reduce((s, e) => s + e.len, 0) < LEAST || !chain.some((e) => main.has(e))) continue;
  // and the road before each mouth, as far as nothing else joins it
  const way = [...chain];
  let head = 0, tail = 0;
  for (let o; head < ROOM && (o = only(way[0], 0)) && !way.includes(o); head += o.len) way.unshift(o);
  for (let o; tail < ROOM && (o = only(way.at(-1), 1)) && !way.includes(o); tail += o.len) way.push(o);
  const long = way.reduce((s, e) => s + e.len, 0), a = Math.max(0, head - ROOM), b = long - Math.max(0, tail - ROOM), on = (far) => { let s = far; for (const e of way) { if (s <= e.len || e === way.at(-1)) return [e, Math.min(s, e.len)]; s -= e.len; } };
  const land = (far) => { const [e, s] = on(far); return H(...nav.at(e, s).slice(0, 2)); }, road = (far) => land(far) + liftAt(...on(far)), [u, v] = [road(a), road(b)], n = Math.max(2, Math.ceil((b - a) / STEP)), at = Array.from({ length: n + 1 }, (_, k) => a + ((b - a) * k) / n), low = at.map((s) => land(s) - DEEP);
  // so deep that it has a roof everywhere, and nowhere steeper than that: through a hill it runs straight, and from a mouth it goes down as fast as it may
  const deep = at.map((s) => Math.max(u - CLIMB * (s - a), v - CLIMB * (b - s), at.reduce((m, t, k) => Math.min(m, low[k] + LEVEL * Math.abs(t - s)), Infinity)));
  const want = (far) => { if (far <= a || far >= b) return Infinity; const t = ((far - a) / (b - a)) * n, k = Math.min(n - 1, Math.floor(t)); return deep[k] + (deep[k + 1] - deep[k]) * (t - k) - land(far); };
  const now = [];
  let begins = 0, clash = null;
  for (const e of way) {
    const n = Math.max(1, Math.ceil(e.len / 6)), up = Array.from({ length: n + 1 }, (_, k) => { const s = (k / n) * e.len; return Math.round(Math.min(liftAt(e, s), want(begins + s)) * 100) / 100; });
    if (up.some((y, k) => y < liftAt(e, (k / n) * e.len) - 0.05)) {
      now.push([e, up]);
      up.forEach((y, k) => {
        const s = (k / n) * e.len, [x, z] = nav.at(e, s), was = liftAt(e, s);
        if (y > was - 0.3) return;
        for (const { e: o } of nav.hash.query(x - 3, z - 3, x + 3, z + 3)) { if (way.includes(o) || o.cls > 6) continue; const r = nav.nearest(x, z, 4, (q) => q === o); if (!r) continue; const l = liftAt(o, r.s); if (l < was - 0.5 && l > y - CLEAR) clash ??= [Math.round(x), Math.round(z), o.i, l, y]; }
      });
    }
    begins += e.len;
  }
  if (!now.length) continue;
  const [x, z] = nav.at(first, first.len / 2).map(Math.round);
  if (clash) { sum.clash++, console.log('something runs under it', x, z, clash.join(' ')); continue; }
  for (const [e, up] of now) {
    if (!bent.some(([i]) => i === e.i - from)) bent.push([e.i - from, { pts: e.pts, cum: e.cum, len: e.len, up: e.up || [0, 0] }]);
    lifts.set(e.i, up.map((y) => Math.round(y * 100))), sum.streets++;
  }
  sum.tunnels++, console.log(nav.names[first.name]?.[0], x, z, Math.round(chain.reduce((s, e) => s + e.len, 0)), 'm');
}
fs.writeFileSync(file, JSON.stringify({ ...said, lifts: [...lifts].sort((a, b) => a[0] - b[0]) })), fs.writeFileSync(`${file}.bent`, JSON.stringify(bent));
console.log(JSON.stringify(sum));
