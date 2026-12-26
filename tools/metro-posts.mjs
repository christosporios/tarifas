// The tall signs of a metro, at the kerb where a driver sees them: src/cities/<id>/metro-posts.js. tools/rail.mjs puts a sign beside the stairs, and on a wide square those are far from any street.
// One for each way down, on the pavement of a main street close by, broadside to it, with no tree, lamp or kiosk before it. Where there is no such street, or no room, the sign stays where the map has it.
//   usage: CITY_ID=thessaloniki node tools/metro-posts.mjs   (after a new map)
import { readFileSync, writeFileSync } from 'node:fs';
import { around, off, within } from './around.mjs';
import { inCity, inPublic, whole } from './whole.mjs';

const { Nav } = await import('../src/game/nav.js'), { box, solid } = await import('./rail.mjs');
const HALF = 0.62, FAR = 34, APART = 26; // metres: half of its width, how far from the stairs it may stand, and from the next one
const nav = new Nav().read(whole().graph, null), { stations } = JSON.parse(readFileSync(inPublic('map/rail.json'), 'utf8')), hyp = Math.hypot;

const out = {};
let kept = 0;
for (const s of stations) {
  const { houses, kerbs, road, things } = around(s.x, s.z), stairs = s.ents.map(([x, z, a, w, l]) => solid({ x, z, a, w, l })), lifts = s.lifts.map(([x, z, a]) => box({ x, z, a }, -1.6, 1.6, -1.6, 1.6)), set = [];
  const clear = (x, z, a) => {
    const spots = [-HALF, 0, HALF].map((v) => [x - Math.sin(a) * v, z + Math.cos(a) * v]);
    if (things.some(([tx, tz, r]) => hyp(tx - x, tz - z) < r + 0.3)) return false;
    return spots.every(([px, pz]) => !road.some((t) => within(px, pz, t)) && !kerbs.some((k) => off(px, pz, k) < 0.4) && ![...houses, ...stairs, ...lifts].some((ring) => within(px, pz, ring) || ring.some((p, i) => off(px, pz, [...p, ...ring[(i + 1) % ring.length]]) < 0.5)));
  };
  s.ents.concat(s.ents.length ? [] : s.signs).forEach((e, k) => {
    const front = [e[0] - Math.cos(e[2]) * 1.5, e[1] - Math.sin(e[2]) * 1.5], found = [];
    for (const { e: street } of new Set(nav.hash.query(front[0] - FAR, front[1] - FAR, front[0] + FAR, front[1] + FAR))) {
      if (!street.main || street.cls > 4 || street.up) continue;
      for (let d = 2; d < street.len - 2; d += 1.5) for (const side of [1, -1]) for (const o of [1.15, 1.6, 2.2]) {
        const [px, pz, dx, dz] = nav.at(street, d, 1), x = px - dz * side * (street.hw + o), z = pz + dx * side * (street.hw + o), away = hyp(x - front[0], z - front[1]);
        if (away > FAR || set.some((q) => hyp(q[0] - x, q[1] - z) < APART)) continue;
        // on the right of whoever drives by it is nearer, and on a wider street more people do; what counts most is what they see of it from 35 metres away, on that side and on the other
        const hidden = [[-side, Math.min(street.hw, 4)], [side, street.hw + 2]].map(([to, lane]) => { const eye = [x + dx * to * 35 + dz * side * (o + lane), z + dz * to * 35 - dx * side * (o + lane), x, z]; return things.filter(([tx, tz, r]) => r > 1.6 && r < 5 && off(tx, tz, eye) < r).length; });
        found.push([away + street.cls * 2.5 + hidden[0] * 5 + hidden[1] * 2 + o, x, z, Math.atan2(dz, dx)]);
      }
    }
    found.sort((a, b) => a[0] - b[0]);
    const best = found.find(([, x, z, a]) => clear(x, z, a)), own = s.signs[k];
    if (best) set.push(best.slice(1).map((v, i) => Math.round(v * (i > 1 ? 1000 : 100)) / (i > 1 ? 1000 : 100)));
    else if (own) set.push(own), kept++;
  });
  out[s.name] = set;
  console.log(s.name.padEnd(20), set.map((q) => q.join(' ')).join(' | '));
}
writeFileSync(inCity('metro-posts.js'), `// Where the tall signs of the metro stand: [x, z, along the street]. Made by tools/metro-posts.mjs.\nexport default ${JSON.stringify(out).replace(/\],"/g, '],\n  "').replace('{"', '{\n  "').replace(/\]\}$/, '],\n}')};\n`);
console.log(Object.values(out).flat().length, 'signs,', kept, 'of them where the map has them');
