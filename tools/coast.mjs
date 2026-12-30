// The sea, and the ground beside it: for the south of Athens and for Thessaloniki.
import fs from 'node:fs';
import path from 'node:path';
import ClipperLib from 'clipper-lib';
import * as G from './geo.mjs';
import { CITY } from '#here';

/** The sea, as one ring round all of it and the islands in it. The coast is one long line from Keratsini to Voula; it is closed far away. */
export function sea(raw, P) {
  const elements = JSON.parse(fs.readFileSync(path.join(raw, 'coast.json'), 'utf8')).elements, lines = elements.filter((e) => e.tags?.natural === 'coastline').map((e) => e.geometry.map(P));
  const key = (p) => p.map((v) => v.toFixed(3)).join(), chains = [];
  while (lines.length) {
    let c = lines.shift();
    for (let grew = true; grew; ) {
      grew = false;
      for (let i = 0; i < lines.length && !grew; i++) {
        if (key(lines[i][0]) === key(c.at(-1))) (c = c.concat(lines[i].slice(1))), (grew = true);
        else if (key(lines[i].at(-1)) === key(c[0])) (c = lines[i].concat(c.slice(1))), (grew = true);
        if (grew) lines.splice(i, 1);
      }
    }
    chains.push(c);
  }
  const closed = (c) => key(c[0]) === key(c.at(-1)), FAR = 60000, long = (c) => Math.hypot(c[0][0] - c.at(-1)[0], c[0][1] - c.at(-1)[1]) > 6000, open = chains.filter((c) => !closed(c)).sort((a, b) => b.length - a.length);
  // Patra lies on a strait: there is a second coast across it, which comes from the west and leaves in the east, where the first one begins
  const across = CITY.strait && open.slice(1).find(long), main = across ? [...across, ...open[0]] : open[0];
  const ways = (test) => elements.filter((e) => e.type === 'way' && e.geometry && test(e.tags || {})).map((e) => ({ pts: e.geometry.map(P), area: e.nodes[0] === e.nodes.at(-1) && e.geometry.length > 3 }));
  return {
    // three corners in every city: whoever wants the coast alone leaves out the last three. In Katerini the sea lies in the east, and its coast comes from the south
    ring: [...main, ...(CITY.east ? [[main.at(-1)[0], -FAR], [FAR, -FAR], [FAR, main[0][1]]] : [[main.at(-1)[0], FAR], [-FAR, FAR], [-FAR, main[0][1]]])],
    islands: chains.filter(closed).map((c) => c.slice(0, -1)),
    piers: ways((t) => /^(pier|breakwater|groyne|quay)$/.test(t.man_made)),
    marinas: ways((t) => t.leisure === 'marina').filter((w) => w.area).map((w) => w.pts.slice(0, -1)),
    beaches: ways((t) => /^(beach|sand)$/.test(t.natural)).filter((w) => w.area).map((w) => w.pts.slice(0, -1)),
  };
}

const SC = 100, { ptSubject, ptClip } = ClipperLib.PolyType, { ctIntersection, ctDifference } = ClipperLib.ClipType, NZ = ClipperLib.PolyFillType.pftNonZero;
const toC = (r) => { const c = r.map((p) => ({ X: Math.round(p[0] * SC), Y: Math.round(p[1] * SC) })); return ClipperLib.Clipper.Area(c) > 0 ? c : c.reverse(); };
/** The water within a box, as rings in metres that a chunk can take for one of its surfaces: outlines one way round, islands the other. */
export function water({ ring, islands }) {
  const run = (type, subj, clip) => { const c = new ClipperLib.Clipper(), out = new ClipperLib.Paths(); c.AddPaths(subj, ptSubject, true); c.AddPaths(clip, ptClip, true); c.Execute(type, out, NZ, NZ); return out; };
  const all = toC(ring), isles = islands.map(toC);
  return (x0, z0, x1, z1) => {
    const got = run(ctIntersection, [all], [toC([[x0, z0], [x1, z0], [x1, z1], [x0, z1]])]);
    return (got.length && isles.length ? run(ctDifference, got, isles) : got).map((r) => r.map((p) => [p.X / SC, p.Y / SC]));
  };
}

/** Which points of a grid lie in the water. */
export function soak({ ring, islands }, { x0, z0, nx, nz }) {
  const wet = new Uint8Array(nx * nz);
  const fill = (r, v) => {
    for (let j = 0; j < nz; j++) {
      const z = z0 + j * G.CELL, xs = [];
      for (let a = r.length - 1, b = 0; b < r.length; a = b++) if (r[a][1] > z !== r[b][1] > z) xs.push(r[a][0] + ((r[b][0] - r[a][0]) * (z - r[a][1])) / (r[b][1] - r[a][1]));
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) for (let i = Math.max(0, Math.ceil((xs[k] - x0) / G.CELL)); i < nx && x0 + i * G.CELL <= xs[k + 1]; i++) wet[j * nx + i] = v;
    }
  };
  fill(ring, 1);
  for (const r of islands) fill(r, 0);
  return wet;
}
const QUAY = 1.4; // metres above the sea: no land is lower, but for the edge of a beach
// The source has seen the roofs, and round a small harbour it takes the land for ten metres higher than it is. So many metres from the water it is no higher than this:
const RISE = (d) => 1.8 + d * 0.05 + (d / 45) ** 2, INLAND = 500;
const STEEP = 0.055; // how much the land rises in a metre behind what is level
/** That, at the furthest place from the water where it counts. */
export const CEILING = RISE(INLAND);
const segment = (x, z, [ax, az], [bx, bz]) => {
  const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(ax + dx * t - x, az + dz * t - z);
};
/** How far the points of a grid are from the coast, in metres, up to INLAND. */
function fromCoast({ ring, islands }, { x0, z0, nx, nz }) {
  const out = new Float32Array(nx * nz).fill(INLAND), C = G.CELL;
  for (const r of [ring.slice(0, -3), ...islands.map((r) => [...r, r[0]])])
    for (let n = 1; n < r.length; n++) {
      const [ax, az] = r[n - 1], [bx, bz] = r[n], dx = bx - ax, dz = bz - az, ll = dx * dx + dz * dz || 1;
      for (let j = Math.max(0, Math.ceil((Math.min(az, bz) - INLAND - z0) / C)); j < nz && z0 + j * C < Math.max(az, bz) + INLAND; j++)
        for (let i = Math.max(0, Math.ceil((Math.min(ax, bx) - INLAND - x0) / C)); i < nx && x0 + i * C < Math.max(ax, bx) + INLAND; i++) {
          const x = x0 + i * C - ax, z = z0 + j * C - az, t = Math.min(1, Math.max(0, (x * dx + z * dz) / ll)), k = j * nx + i;
          out[k] = Math.min(out[k], Math.hypot(x - t * dx, z - t * dz));
        }
    }
  return out;
}

/** The ground by the sea. mounds: see cities/athens.mjs. inland: the highest that land away from the coast can be. The south of Athens was made with 150 m, and its map stays as it is.
    flats: what is level in truth: [line, metres, how far to either side it is so, and over how many metres more the land behind it takes to become as steep as it may be]. Further away the hills are as they were.
    Changes `h`; `sand` after it, when everything else about the heights is settled. */
export function shore(h, { grid, wet, coast, mounds = [], flats = [], inland = Infinity }) {
  const { x0, z0, nx } = grid, d = fromCoast(coast, grid);
  for (let k = 0; k < h.length; k++) if (h[k] || !wet[k]) h[k] = Math.max(Math.min(h[k], wet[k] ? RISE(0) : d[k] < INLAND ? RISE(d[k]) : inland), QUAY);
  for (const [line, y, flat, reach] of mounds)
    for (let k = 0; k < h.length; k++) {
      const x = x0 + (k % nx) * G.CELL, z = z0 + Math.floor(k / nx) * G.CELL;
      if (wet[k] || Math.abs(x - line[0][0]) > 600 || Math.abs(z - line[0][1]) > 600) continue;
      const far = Math.min(...line.slice(1).map((b, i) => segment(x, z, line[i], b))), t = Math.min(1, Math.max(0, (reach - far) / (reach - flat)));
      h[k] = Math.max(h[k], h[k] + (y - h[k]) * t * t * (3 - 2 * t));
    }
  for (const [line, y, flat, soft] of flats)
    for (let k = 0; k < h.length; k++) {
      const x = x0 + (k % nx) * G.CELL, z = z0 + Math.floor(k / nx) * G.CELL, off = Math.max(0, Math.min(...line.slice(1).map((b, i) => segment(x, z, line[i], b))) - flat);
      const rise = STEEP * (off < soft ? (off * off) / 2 / soft : off - soft / 2) + (Math.max(0, off - 280) / 45) ** 2, top = y + rise, was = Math.max(h[k], y - rise), blend = Math.min(4, off * 0.03), near = Math.max(0, blend - Math.abs(was - top));
      h[k] = Math.min(was, top) - (near && near ** 3 / 6 / blend ** 2); // the water too, or the edge of the quay would hang. Where it meets the hill behind, the bend is a soft one
    }
}
/** Sand goes down into the water. */
export function sand(h, { grid: { x0, z0, nx, nz }, wet, coast }) {
  for (const r of coast.beaches) {
    const [ax, az, bx, bz] = r.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]).map((v, i) => Math.round((v - (i % 2 ? z0 : x0)) / G.CELL));
    for (let j = Math.max(0, az - 1); j <= Math.min(nz - 1, bz + 1); j++)
      for (let i = Math.max(0, ax - 1); i <= Math.min(nx - 1, bx + 1); i++) {
        const x = x0 + i * G.CELL, z = z0 + j * G.CELL;
        if (wet[j * nx + i] && r.some((p) => Math.hypot(p[0] - x, p[1] - z) < 45)) h[j * nx + i] = -1;
      }
  }
}
