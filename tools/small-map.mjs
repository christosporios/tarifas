// The whole of a city as a picture of a few kilobytes, with its big streets: `small` in its description.
// It says where everybody drives, on the front page and in /admin (src/ui/cabs.js). And the coast for the map in the game (coast.js in the city's folder). Run after tools/build-map.mjs:
//   node tools/small-map.mjs    CITY_ID=thessaloniki node tools/small-map.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { CITY } from '#here';
import { ATTICA, CELL, COAST, pointInRing } from './geo.mjs';
import { QUAYS } from '../src/cities/athens/quays-map.js';
import { inPublic, whole } from './whole.mjs';

const { small: BOX } = CITY;
/** How the coast goes on beyond the last square, on the map: metres to the south for each to the west, and [x, z] from the southern edge. */
const { west, south } = { athens: { west: -0.1, south: [33_000, 60_000] }, thessaloniki: { west: 0.35, south: [0, 700] }, patra: { west: 0.6, south: [0, 0] }, volos: { west: 0, south: [0, 9000] } }[CITY.id] || {}; // nothing for a city without a sea
const LINE = 9; // where a street keeps its points
const SEA = 7; // in cover.bin
const metres = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2] / 10, flat[i * 2 + 1] / 10]);
const path = (p) => 'M' + p[0].join(' ') + p.slice(1).map((q, i) => `l${q[0] - p[i][0]} ${q[1] - p[i][1]}`).join('');

/** Drops the points that a straight line passes within `slack` units of. */
function thin(p, slack) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
  let far = 0, k = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const d = l ? Math.abs((p[i][0] - a[0]) * dy - (p[i][1] - a[1]) * dx) / l : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]);
    if (d > far) (far = d), (k = i);
  }
  return far > slack ? [...thin(p.slice(0, k + 1), slack).slice(0, -1), ...thin(p.slice(k), slack)] : [a, b];
}

/** Streets of these classes, joined end to end while the name stays the same. at: from metres to units of the picture. short: units, those below it are left out. */
function streets(edges, classes, at, short = 6) {
  const left = new Set(edges.filter((e) => classes.includes(e[2]))), by = new Map(), pairs = (e) => metres(e[LINE]).map(at);
  for (const e of left) for (const n of [e[0], e[1]]) by.set(n, [...(by.get(n) || []), e]);
  const lines = [];
  for (const first of left) {
    left.delete(first);
    const line = pairs(first);
    for (let n = first[1], next; (next = by.get(n).find((e) => left.has(e) && e[3] === first[3])); ) {
      left.delete(next);
      const p = pairs(next);
      line.push(...(next[0] === n ? p : p.reverse()));
      n = next[0] === n ? next[1] : next[0];
    }
    const slim = thin(line, 1.2);
    if (slim.length > 1 && Math.hypot(slim[0][0] - slim.at(-1)[0], slim[0][1] - slim.at(-1)[1]) > short) lines.push(path(slim));
  }
  return lines.join('');
}

/** Around all the squares of a grid of which this is true, with them on the right: a ring for each piece of them, and one the other way round for each hole. A corner of the grid is a whole number,
    and the rings go through the middle of the sides between two corners, which rounds off the steps. Those around fewer squares than `least` are left out. */
function rings(is, nx, nz, least) {
  const next = new Map(), go = (a, b) => next.set(a.join(), [...(next.get(a.join()) || []), b]), in_ = (i, j) => i >= 0 && i < nx && j >= 0 && j < nz && is(i, j), out = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (is(i, j)) {
    if (!in_(i, j - 1)) go([i, j], [i + 1, j]);
    if (!in_(i + 1, j)) go([i + 1, j], [i + 1, j + 1]);
    if (!in_(i, j + 1)) go([i + 1, j + 1], [i, j + 1]);
    if (!in_(i - 1, j)) go([i, j + 1], [i, j]);
  }
  for (const [from, ends] of next) while (ends.length) {
    const ring = [from.split(',').map(Number)];
    for (let to = ends.pop(); to; to = next.get(to.join())?.pop()) ring.push(to);
    const mid = ring.slice(1).map(([c, d], k) => [(ring[k][0] + c) / 2, (ring[k][1] + d) / 2]), area = mid.reduce((sum, [a, b], k) => { const [c, d] = mid[(k + 1) % mid.length]; return sum + a * d - c * b; }, 0) / 2;
    if (Math.abs(area) >= least) out.push({ area, ring: [...mid, mid[0]] });
  }
  return out;
}

/** The sheet that has the coast, and in Athens what the one of Πέραμα adds to it in the west, with the quays that stand in the sea there (tools/perama.mjs). */
function coast() {
  const first = readFileSync(inPublic(`${CITY.south ? 'south' : 'map'}/cover.bin`)), more = CITY.id === 'athens' && ATTICA.find((s) => s.id === 'perama');
  if (!more) return [first, COAST];
  const x0 = Math.min(COAST.x0, more.x0), z0 = Math.min(COAST.z0, more.z0), nx = Math.round((COAST.x0 - x0) / CELL) + COAST.nx, nz = Math.round((COAST.z0 - z0) / CELL) + COAST.nz, out = new Uint8Array(nx * nz), second = readFileSync(inPublic('attica/perama/cover.bin')), quays = QUAYS.map((r) => Array.from({ length: r.length / 2 }, (_, k) => [r[k * 2], r[k * 2 + 1]]));
  const at = (s, c, x, z) => { const i = Math.round((x - s.x0) / CELL), j = Math.round((z - s.z0) / CELL); return i >= 0 && j >= 0 && i < s.nx && j < s.nz ? c[j * s.nx + i] : undefined; }, low = more.z0 + (more.nz - 1) * CELL;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * CELL, z = z0 + j * CELL; out[j * nx + i] = quays.some((r) => pointInRing(x, z, r)) ? 0 : at(COAST, first, x, z) ?? at(more, second, x, z) ?? (z > low ? SEA : 0); }
  return [out, { x0, z0, nx, nz }];
}
const [cover, { nx: NX, nz: NZ, x0: WEST, z0: NORTH }] = coast(), into = (v, n) => Math.min(Math.max(v, 0), n - 1);
/** Is this the sea? Beyond the edges it goes on as it is there, but the moles of a port at the western edge do not go on as strips of land. */
const wet = (i, j) => (i < 0 ? shore >= 0 && j >= shore : cover[into(j, NZ) * NX + into(i, NX)] === SEA);
const shore = Array.from({ length: NZ }, (_, j) => wet(0, j)).indexOf(true);
/** The sea for the maps in the game and in /admin, in metres: [x, z, x, z, ...] for each ring, and the holes in it are islands and moles. */
function sea() {
  const OUT = 60_000; // one more square all around, and that one is large
  const place = ([i, j]) => { const x = WEST + (i - 1.5) * CELL, z = NORTH + (j - 1.5) * CELL; return i < 0.5 ? [x - OUT, z + OUT * west] : j > NZ + 1.5 ? [x + south[0], z + south[1]] : [x, z]; };
  return rings((i, j) => wet(i - 1, j - 1), NX + 2, NZ + 2, 6).map(({ ring }) => thin(ring.map(place), 7).flat().map(Math.round));
}
/** The land that the game knows, as rings of metres: wherever there is a street nearby, down to the sea. What is empty inside, such as the old airport, belongs to it. */
function land(edges) {
  const S = 50, NEAR = 12, BACK = 10, LEAST = 60; // metres to a square; so many squares around a street are town, so many come off again at the edge of it, and an island of fewer squares than that is not drawn
  const n = Math.ceil(BOX.size / S), at = (i, j) => j * n + i, town = new Uint8Array(n * n), inSouth = (x, z) => x >= WEST && x < WEST + NX * CELL && z >= NORTH && z < NORTH + NZ * CELL;
  const mark = (x, z) => (town[at(Math.floor((x - BOX.x) / S), Math.floor((z - BOX.z) / S))] = 1);
  for (const e of edges) if (e[2] < 5) metres(e[LINE]).forEach(([x, z], k, l) => { const [a, b] = l[k + 1] || [x, z], m = Math.ceil(Math.hypot(a - x, b - z) / S) || 1; for (let i = 0; i < m; i++) mark(x + ((a - x) * i) / m, z + ((b - z) * i) / m); });
  const grown = (from, r, what) => { // every square with one of these within r of it
    const out = new Uint8Array(from.length), disc = [];
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) disc.push([i, j]);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (from[at(i, j)] === what) for (const [a, b] of disc) if (i + a >= 0 && i + a < n && j + b >= 0 && j + b < n) out[at(i + a, j + b)] = 1;
    return out;
  };
  const off = grown(grown(town, NEAR, 1), BACK, 0), X = (i) => BOX.x + i * S, Z = (j) => BOX.z + j * S;
  const dry = (i, j) => { const x = X(i + 0.5), z = Z(j + 0.5); return !off[at(i, j)] && !(inSouth(x, z) && wet(Math.round((x - WEST) / CELL), Math.round((z - NORTH) / CELL))); };
  return rings(dry, n, n, LEAST).filter((r) => r.area > 0).map((r) => r.ring.map(([i, j]) => [X(i), Z(j)]));
}

function write(side, ground, lines) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" width="${side}" height="${side}">
<path fill-opacity=".2" d="${ground}"/>
<g fill="none" stroke="#000" stroke-linejoin="round" stroke-linecap="round">
${lines.map(([opacity, width, d]) => `<path stroke-opacity="${opacity}" stroke-width="${width}" d="${d}"/>`).join('\n')}
</g>
</svg>
`;
  writeFileSync('public' + BOX.picture, svg);
  console.log(`${BOX.picture}, ${Math.round(svg.length / 1024)} KB`);
}
const STEP = 20; // metres to a unit of the picture
const onto = ([x, z]) => [Math.round((x - BOX.x) / STEP), Math.round((z - BOX.z) / STEP)];

const { edges } = whole().graph;
write(BOX.size / STEP, land(edges).map((r) => path(thin(r.map(onto), 2.4)) + 'z').join(''), [['.5', 2.6, streets(edges, [2], onto)], ['.8', 4.4, streets(edges, [0, 1], onto)]]);

const rim = CITY.river ? JSON.parse(readFileSync(inPublic('map/river.json'))).map((r) => [...r, r[0], r[1]]) : sea();
writeFileSync(`src/cities/${CITY.id}/coast.js`, `// Written by tools/small-map.mjs: the sea, or the river, for the map (src/ui/hud.js). Rings of x and z in metres; those inside another one are land.\nexport const SEA = ${JSON.stringify(rim)};\n`);
console.log(`coast.js, ${rim.length} rings, ${rim.flat().length / 2} points`);
