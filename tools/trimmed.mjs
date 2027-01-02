// What still reaches over a kerb round Athens after aside.mjs: OpenStreetMap draws houses and streets from different pictures, and a house between two others has nowhere to go. It is cut back to the edge of the road instead.
// And the parked cars that stand in a wall, of a house or of a famous building, drive away.
//   node tools/trimmed.mjs        works on public/attica, after more.mjs, suburbs.mjs and aside.mjs, before poles.mjs; may run as often as one likes. src/world/trimmed.test.js looks at the result.
// (The owner, 2 Jan 2027: the old market of Κηφισιά stood on the road, with a car in its wall.)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHUNK, Hash, pointInRing, ringArea, X0, Z0 } from './geo.mjs';
import { BLUNT, clean, ctDifference, op, OPEN, ribbons, SC, toC } from './clip.mjs';
import { outlines } from './cleared.mjs';
import { whole } from './halfup.mjs';
import { MODELLED } from './landmarks.mjs';
import { open, write } from './patch.mjs';
import { inCity, inPublic, says } from './whole.mjs';
import { liftAt, onStreet } from '../src/game/decks.js';

const Q = 50, CHURCH = 4, { hypot, max, min, round, floor, ceil, abs } = Math;
const OVER = 0.15, GAP = 0.3; // metres: so much over the kerb nobody sees; and how far behind it a wall stands that was cut back
const LEAST = 12, SHARE = 0.35; // square metres, and how much of itself a house keeps, or it is not worth keeping
const UNDER = 4.4, END = 0.1, CAR = [1.9, 0.75], LOW = 300; // metres: how deep a street in a tunnel lies; where a street ends, which is nobody's lane; half a car; centimetres over the ground: what begins higher up stops no car

/** Is that street on the ground, where a house so high would be in its way? */
const level = (e, s, high) => { const up = liftAt(e, s); return up > -UNDER && up < high - 1; };
/** How many metres a place is inside the kerbs of a street that somebody drives in, and which one. */
export function inside(nav, x, z, high = 9) {
  let most = -9, who = null;
  for (const { e } of nav.hash.query(x - 16, z - 16, x + 16, z + 16)) {
    if (!e || e.cls > 5) continue;
    const [d, s] = onStreet(e, x, z);
    if (s > END && s < e.len - END && e.hw - d > most && level(e, s, high)) (most = e.hw - d), (who = e);
  }
  return [most, who];
}
const box = (r) => [min(...r.map((p) => p[0])), min(...r.map((p) => p[1])), max(...r.map((p) => p[0])), max(...r.map((p) => p[1]))];
/** Every half metre along an outline. */
export const along = (r) => r.flatMap((a, k) => { const b = r[(k + 1) % r.length], n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) * 2)); return Array.from({ length: n }, (_, m) => [a[0] + ((b[0] - a[0]) * m) / n, a[1] + ((b[1] - a[1]) * m) / n]); });
/** The walls of famous buildings that a car could stand in, as outlines: of more-attica.json. */
export function famous() {
  const out = new Hash(30);
  for (const l of JSON.parse(fs.readFileSync(inCity('more-attica.json'), 'utf8'))) for (const [y0, y1, shape, , , , , , rings] of l.parts) {
    if (shape === 9 || y0 > LOW || y1 < 60) continue;
    let x = 0, z = 0;
    const r = Array.from({ length: rings[0].length / 2 }, (_, k) => [(x += rings[0][k * 2]) / 100 + l.x, (z += rings[0][k * 2 + 1]) / 100 + l.z]);
    out.insert(...box(r), { name: l.name, r, high: (y1 - y0) / 100 + 1 });
  }
  return out;
}
/** The corners of a parked car and its middle. */
export const corners = (x, z, a) => [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0]].map(([u, v]) => [x + Math.cos(a) * CAR[0] * u - Math.sin(a) * CAR[1] * v, z + Math.sin(a) * CAR[0] * u + Math.cos(a) * CAR[1] * v]);
/** A house without what of it lies on a road: its outline, or null if too little is left. The roads end flat, and if that leaves a corner of it where two of them meet, they end round. */
export function cut(nav, ring, high) {
  for (const end of [BLUNT, OPEN]) {
    const left = without(nav, ring, high, end);
    if (!left || !along(left).some(([x, z]) => inside(nav, x, z, high)[0] > OVER)) return left;
  }
  return null;
}
function without(nav, ring, high, end) {
  const [x0, z0, x1, z1] = box(ring), roads = new Map(), o = [x0, z0];
  for (const { e } of nav.hash.query(x0 - 12, z0 - 12, x1 + 12, z1 + 12)) if (e && e.cls <= 5 && !roads.has(e)) roads.set(e, along(ring).some(([x, z]) => { const [d, s] = onStreet(e, x, z); return e.hw - d > -GAP && level(e, s, high); }));
  const strips = [...roads].filter(([, yes]) => yes).map(([e]) => [toC(e.pts, ...o), e.hw + GAP]);
  if (!strips.length) return ring;
  const left = clean(op(ctDifference, [toC(ring, ...o)], ribbons(strips, end))).map((r) => r.map((p) => [p.X / SC + o[0], p.Y / SC + o[1]])).filter((r) => ringArea(r) * ringArea(ring) !== 0).sort((a, b) => abs(ringArea(b)) - abs(ringArea(a)))[0];
  if (!left || abs(ringArea(left)) < max(LEAST, SHARE * abs(ringArea(ring)))) return null;
  return ringArea(left) * ringArea(ring) > 0 ? left : left.slice().reverse();
}
const onWall = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))), q = [a[0] + dx * t, a[1] + dz * t]; return [hypot(q[0] - p[0], q[1] - p[1]), q]; };
const nearest = (p, r) => r.map((a, k) => [...onWall(p, a, r[(k + 1) % r.length]), k]).sort((a, b) => a[0] - b[0])[0];

/** What is wrong: houses that reach over a kerb, by piece, and cars in walls. */
export async function faults(nav = whole()) {
  const { GONE = {} } = await says('gone.js'), dir = inPublic('attica/c'), walls = famous(), out = [], all = new Hash(30);
  const pieces = fs.readdirSync(dir).map((f) => { const key = f.slice(0, -4), [i, j] = key.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, c = open(`${dir}/${f}`), gone = new Set((GONE[key] || []).map(([seed]) => seed)); return { f: `${dir}/${f}`, ox, oz, c, houses: outlines(c.s.bld || [], ox, oz).filter((h) => h.style !== MODELLED && !gone.has(h.seed)) }; });
  for (const p of pieces) {
    p.over = p.houses.filter((h) => h.style !== CHURCH && along(h.rings[0]).some(([x, z]) => inside(nav, x, z, h.high)[0] > OVER));
    for (const h of p.houses) all.insert(...box(h.rings[0]), h);
  }
  for (const p of pieces) {
    p.cars = [];
    const S = p.c.s.cars || [];
    for (let k = 0; k < S.length; k += 4) if (corners(p.ox + S[k] / Q, p.oz + S[k + 1] / Q, S[k + 2] / 1000).some(([x, z]) => [...walls.query(x, z, x, z)].some((w) => pointInRing(x, z, w.r)) || [...all.query(x, z, x, z)].some((h) => !p.over.includes(h) && pointInRing(x, z, h.rings[0]) && !h.rings.slice(1).some((r) => pointInRing(x, z, r))))) p.cars.push(k);
    if (p.over.length || p.cars.length) out.push(p);
  }
  const posts = new Map();
  for (const w of walls.query(-1e5, -1e5, 1e5, 1e5)) for (const [x, z] of along(w.r)) { const [d] = inside(nav, x, z, w.high); if (d > OVER && !(posts.get(w.name)?.[0] >= d)) posts.set(w.name, [+d.toFixed(2), round(x), round(z)]); }
  return { pieces: out, posts };
}

/** Puts it right. How many houses were cut, how many taken away, and how many cars left. */
async function trim(nav) {
  const { pieces, posts } = await faults(nav), sum = { cut: 0, gone: 0, cars: 0 };
  for (const { f, ox, oz, c, over, cars } of pieces) {
    const B = [...(c.s.bld || [])], L = c.s.lamps || [];
    for (const h of over.sort((a, b) => b.from - a.from)) {
      const old = h.rings[0], now = cut(nav, old, h.high);
      if (!now) { B.splice(h.from, h.to - h.from), sum.gone++; continue; }
      if (now === old) continue;
      const flags = old.map((_, k) => B[h.from + 7 + k * 3 + 2]), street = flags.find((v) => (v & 3) === 1) ?? 1;
      // each wall keeps what it was, and the new one looks at the street
      const ring = now.flatMap((a, k) => { const b = now[(k + 1) % now.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [d, , n] = nearest(m, old); return [round((a[0] - ox) * Q), round((a[1] - oz) * Q), d < 0.12 ? flags[n] : street & 15]; });
      const holes = h.rings.slice(1).filter((r) => r.every((p) => pointInRing(...p, now)));
      const rest = holes.flatMap((r) => [r.length, ...r.flatMap(([x, z]) => [round((x - ox) * Q), round((z - oz) * Q), 2])]);
      B.splice(h.from + 4, h.to - h.from - 4, min(32000, round(abs(ringArea(now)))), 1 + holes.length, now.length, ...ring, ...rest), sum.cut++;
      for (const s of c.shops || []) { const p = [ox + s[0] / Q, oz + s[1] / Q], [d] = nearest(p, old), [e, q] = nearest(p, now); if (d < 0.6 && e > 0.1 && e < 8) (s[0] = round((q[0] - ox) * Q)), (s[1] = round((q[1] - oz) * Q)); }
      for (let k = 0; k < L.length; k += 4) if (L[k + 3] === 2) { const p = [ox + L[k] / Q, oz + L[k + 1] / Q], [d] = nearest(p, old), [e, q] = nearest(p, now); if (d < 1.2 && e > 1.2 && e < 8) (L[k] = round((q[0] - ox) * Q)), (L[k + 1] = round((q[1] - oz) * Q)); }
    }
    if (over.length) c.s.bld = Int16Array.from(B);
    if (cars.length) { const S = [...c.s.cars]; for (const k of cars.sort((a, b) => b - a)) S.splice(k, 4), sum.cars++; c.s.cars = c.s.cars.constructor.from(S); }
    write(f, c);
  }
  console.log(JSON.stringify(sum), posts.size ? `famous buildings over a kerb: ${JSON.stringify([...posts])}` : '');
  return sum.cut + sum.gone + sum.cars;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const nav = whole(); for (let k = 0; k < 3 && (await trim(nav)); k++); }
