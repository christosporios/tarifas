// The walls of the old city, from the raw map to a small file that the landmarks are built from: standing lines with a gap wherever a street goes through.
// CITY_ID=thessaloniki node tools/planet/walls.mjs <lines.json> <graph.json> > tools/cities/thessaloniki-walls.json
// lines.json: [[id, ruins 0/1/2 (2: only its foot is left), [[x, z], …]], …] in metres; graph.json: the streets of a map built before.
import fs from 'node:fs';

const [lines, graph] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f)));
const roads = graph.edges.map((e) => Array.from({ length: e[9].length / 2 }, (_, k) => [e[9][k * 2] / 10, e[9][k * 2 + 1] / 10])), cells = new Map();
for (const r of roads) for (let k = 1; k < r.length; k++) for (const c of new Set([r[k - 1], r[k]].map((p) => `${Math.floor(p[0] / 50)},${Math.floor(p[1] / 50)}`))) (cells.get(c) ?? cells.set(c, []).get(c)).push([r[k - 1], r[k]]);
const near = (p) => [-1, 0, 1].flatMap((i) => [-1, 0, 1].flatMap((j) => cells.get(`${Math.floor(p[0] / 50) + i},${Math.floor(p[1] / 50) + j}`) ?? []));
const off = ([x, z], [a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const GAP = 5.2, out = [];
let cut = 0;
for (const [, ruins, pts] of lines) {
  let run = [];
  const end = () => { if (run.length > 1) out.push([ruins, run.map((p) => p.map((v) => Math.round(v * 10) / 10))]); run = []; };
  for (let k = 0; k < pts.length; k++) {
    const a = pts[k], b = pts[k + 1], free = (p) => near(p).every((s) => off(p, s) > GAP);
    if (free(a)) run.push(a); else end();
    if (!b) break;
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5);
    let was = free(a);
    for (let i = 1; i < n; i++) { const p = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], is = free(p); if (was && !is) run.push(p), end(), cut++; if (!was && is) run.push(p); was = is; }
  }
  end();
}
const len = (r) => r.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]) : 0), 0), kept = out.filter(([, r]) => len(r) > 2.5);
console.error(`${kept.length} lines, ${Math.round(kept.reduce((s, [, r]) => s + len(r), 0))} m, ${cut} gaps for streets`);
console.log(`[\n${kept.map((l) => JSON.stringify(l)).join(',\n')}\n]`);
