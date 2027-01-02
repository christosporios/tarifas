// Gives a hill in the middle of a city back what the smoothing in tools/build-map.mjs took from it. PLACE.hill in tools/cities/<id>.mjs has { survey: its heights, yard: points that are level, spare: outlines of what lies in the ground and was built for it }.
// Only upwards, and only there: elsewhere in a city the survey is no better than our ground.
//   CITY_ID=larissa node tools/hill.mjs [--dry]        on the map as it is, and as often as one likes. After even.mjs and lower.mjs; then dividers, poles, greens and pieces
import { fileURLToPath } from 'node:url';
import { ease, putGround, still, theGround } from './camber.mjs';
import { PLACE } from './cities/index.mjs';
import * as G from './geo.mjs';
import { gentle, under } from './gentle.mjs';

const SAME = 1; // metres: less than that is what the streets needed
const C = G.CELL, NEAR = 20, FAR = 70; // metres from what was built for the ground as it is: up to where nothing moves, and from where on the hill is as high as it is

/** Metres that each point goes up. */
export function rise(base, sheet, { survey: { x0, z0, rows }, yard = [], spare = [] }) {
  const up = new Map(), at = (x, z) => ((z - sheet.z0) / C) * sheet.nx + (x - sheet.x0) / C;
  const off = (x, z) => spare.reduce((d, ring) => (G.pointInRing(x, z, ring) ? 0 : ring.reduce((m, [ax, az], k) => { const [bx, bz] = ring[(k + 1) % ring.length], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.min(m, Math.hypot(ax + dx * t - x, az + dz * t - z)); }, d)), 1e9);
  const put = (x, z, v) => { const k = at(x, z), more = (v / 10 - base[k]) * Math.min(1, Math.max(0, (off(x, z) - NEAR) / (FAR - NEAR))); up.set(k, Math.max(0, more)); };
  rows.forEach((row, j) => row.forEach((v, i) => put(x0 + i * C, z0 + j * C, v)));
  for (const [x, z, v] of yard) put(x, z, v);
  return up;
}

if (process.argv[1] === fileURLToPath(import.meta.url) && PLACE.hill) {
  const all = theGround(), { nav, sheet, base } = all, { fixed } = await still(all), up = rise(base, sheet, PLACE.hill), solid = base.slice(), streets = nav.edges.map((e) => [e.pts, e.hw]), stays = (k) => !up.has(k) || fixed[k] === 1;
  if ([...up].every(([k, v]) => stays(k) || v < SAME)) process.exit(console.log('the hill is as high as it is'));
  for (const [k, v] of up) if (!stays(k)) solid[k] = Math.round((base[k] + v) * 10) / 10;
  gentle(solid, streets, { sheet, still: stays, rounds: 300 }), ease(solid, base, under(streets, sheet), sheet.nx);
  for (const e of nav.edges) if (e.up) for (const [x, z] of e.pts) { const k = Math.round((z - sheet.z0) / C) * sheet.nx + Math.round((x - sheet.x0) / C); if (Math.abs(solid[k] - base[k]) > 0.05) throw new Error(`a bridge at ${x}, ${z} was built for the ground as it was: tools/even.mjs builds them again`); }
  putGround(all, solid, process.argv.includes('--dry'));
}
