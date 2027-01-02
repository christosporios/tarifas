// Shared constants and helpers for the map pipeline: where the city lies, and what grid.mjs has for all of them. Which city: see src/here/.
// World space: x = metres east, z = metres SOUTH (north is -z), y = up. Origin: the middle of the city, in Athens Syntagma.
// Where they drive on the left (CITY.left) x = metres WEST: the city lies there as in a mirror, see src/side.js. Whoever goes through toX and toLon need not know.
import { CITY } from '#here';
import { CELL, CHUNK, rnd } from './grid.mjs';
export * from './grid.mjs';

export const LAT0 = CITY.lat;
export const LON0 = CITY.lon;
const phi = (LAT0 * Math.PI) / 180;
export const M_LAT = 111132.92 - 559.82 * Math.cos(2 * phi) + 1.175 * Math.cos(4 * phi);
export const M_LON = 111412.84 * Math.cos(phi) - 93.5 * Math.cos(3 * phi);

const EAST = CITY.left ? -1 : 1;
export const toX = (lon) => EAST * (lon - LON0) * M_LON;
export const toZ = (lat) => -(lat - LAT0) * M_LAT;
export const toLon = (x) => (EAST * x) / M_LON + LON0;
export const toLat = (z) => -z / M_LAT + LAT0;

export const X0 = CITY.x0;
export const Z0 = CITY.z0;

/** The map comes in one sheet or two, counted in chunks from the same corner: the centre, which everybody loads, and in Athens the southern suburbs down to
    the sea, for whoever drives there. They overlap: see tools/south.mjs. A city with one sheet has no SOUTH.
    at: how its far.bin counts, to fit 16 bits: from where in x and z, and so many steps to the metre. */
export const sheet = ([i0, j0, ni, nj], far) => ({ i0, j0, ni, nj, x0: X0 + i0 * CHUNK, z0: Z0 + j0 * CHUNK, nx: (ni * CHUNK) / CELL + 1, nz: (nj * CHUNK) / CELL + 1, at: far });
export const CENTRE = sheet(CITY.centre.sheet, CITY.centre.far);
export const SOUTH = CITY.south ? sheet(CITY.south.sheet, CITY.south.far) : null;
/** The ground that was added to the centre later, west of it and as far south as where the south begins: its heights and what grows there follow after the centre's own in height.bin and cover.bin. See west.mjs. */
export const WEST = CITY.west ? sheet(CITY.west) : null;
/** The third sheet, west of the centre and north of the south: see dytika.mjs. */
export const DYTIKA = CITY.dytika ? sheet(CITY.dytika.sheet, CITY.dytika.far) : null;
/** Where one goes by its ground, while it is there, before anybody asks `central`: all that lies between the other two, but for what was added to the centre. */
export const dytika = (x, z) => !!DYTIKA && x < CENTRE.x0 && z < SOUTH.z0 && z >= Z0 - BRIM && !(x >= WEST.x0 && z >= WEST.z0);
/** What lies round all of these in parts: see attica.mjs. Each: a sheet as the others, its id, and whether its ground is there already (bare). */
export const ATTICA = (CITY.attica || []).map(({ id, sheet: of, far, bare }) => ({ id, bare, ...sheet(of, far) }));
/** The corners of everything that there was before them. */
const OLD = SOUTH ? [Math.min(SOUTH.x0, DYTIKA?.x0 ?? SOUTH.x0), CENTRE.z0, SOUTH.x0 + (SOUTH.nx - 1) * CELL, SOUTH.z0 + (SOUTH.nz - 1) * CELL] : [];
/** Whether a place lies outside all that, where only ATTICA can have ground of its own. */
export const outside = (x, z) => x < OLD[0] || x > OLD[2] || z < OLD[1] || z > OLD[3];
const has = (s, x, z) => x >= s.x0 && z >= s.z0 && x <= s.x0 + (s.nx - 1) * CELL && z <= s.z0 + (s.nz - 1) * CELL;
/** How far a place is from a sheet, 0 on it. */
export const offSheet = (s, x, z) => Math.hypot(Math.max(0, s.x0 - x, x - s.x0 - (s.nx - 1) * CELL), Math.max(0, s.z0 - z, z - s.z0 - (s.nz - 1) * CELL));
/** Which of ATTICA has the ground at a place, out of those that are `here`: the one that it lies on, or else the nearest within `by` metres, where the ground goes on as it is at the edge. */
export const partAt = (x, z, here = ATTICA, by = BRIM) => {
  if (!here.length || !outside(x, z)) return null;
  let best = null, far = by;
  for (const s of here) { if (s.bare) continue; if (has(s, x, z)) return s; const d = offSheet(s, x, z); if (d < far) (far = d), (best = s); }
  return best;
};
/** The one that the sea is on. */
export const COAST = SOUTH || CENTRE;
export const NCX = CENTRE.ni; // chunks in x
export const NCZ = CENTRE.nj; // chunks in z
export const HNX = CENTRE.nx;
export const HNZ = CENTRE.nz;
/** Where land with nothing on it is a yard and not a square. On the edges of pieces. */
export const { yard } = CITY;
/** Both in one. */
export const WHOLE = SOUTH ? sheet([SOUTH.i0, CENTRE.j0, SOUTH.ni, SOUTH.j0 + SOUTH.nj]) : CENTRE;
/** And with all that lies round them. */
export const ALL = (() => { const l = [WHOLE, DYTIKA, ...ATTICA].filter(Boolean), i = Math.min(...l.map((s) => s.i0)), j = Math.min(...l.map((s) => s.j0)); return sheet([i, j, Math.max(...l.map((s) => s.i0 + s.ni)) - i, Math.max(...l.map((s) => s.j0 + s.nj)) - j]); })();
/** How far the ground goes on round the city, in metres, as high as it is at its edge: see brim() in src/world/hills-shape.js. */
export const BRIM = 500;
/** Where one goes by the centre: outside it by the south, if that is there. Where they overlap both say the same. West of the centre and north of
    the south there is no map, and many a street ends a few steps into it: there the ground goes on as it is at the nearer edge. As far as the brim of the centre goes, that one; beside WEST there is a slant from its corner on. */
export const central = (x, z) => {
  if (!SOUTH) return true;
  const west = (WEST && z >= WEST.z0 && z < SOUTH.z0 ? WEST : CENTRE).x0 - x;
  return z <= CENTRE.z0 + (CENTRE.nz - 1) * CELL && (west <= 0 || (z < SOUTH.z0 && ((west <= BRIM && !(WEST && z >= WEST.z0)) || west <= SOUTH.z0 - z)));
};

/** Piecewise-linear terrain height: every cell is split along its x+z diagonal. */
export function makeHeight(grid, sheet = CENTRE) {
  const { x0, z0, nx, nz } = sheet, more = sheet === CENTRE && WEST && grid.length > nx * nz ? makeHeight(grid.slice(nx * nz), WEST) : null;
  return (x, z) => {
    if (more && x < x0 && z < SOUTH.z0 && (z >= WEST.z0 || x < x0 - BRIM)) return more(x, z); // round it the ground goes on as it is at its edge, but the brim of the centre comes first
    let fx = (x - x0) / CELL;
    let fz = (z - z0) / CELL;
    fx = Math.min(Math.max(fx, 0), nx - 1.0001);
    fz = Math.min(Math.max(fz, 0), nz - 1.0001);
    const i = Math.floor(fx);
    const j = Math.floor(fz);
    fx -= i;
    fz -= j;
    const k = j * nx + i;
    const a = grid[k], b = grid[k + 1], c = grid[k + nx], d = grid[k + nx + 1];
    return fx + fz <= 1 ? a + fx * (b - a) + fz * (c - a) : d + (1 - fx) * (c - d) + (1 - fz) * (b - d);
  };
}

// Facade colours seen around Athens: off-whites, creams, ochres, greys.
// As in photos of 82 streets of Athens: of a hundred houses 45 are white and 29 cream, and the sun of the game is warm enough by itself. Exactly thirty: their number is in a shader (city.js), and what is on file for the houses far away are places in this list.
export const TINTS = [
  0xf2f1ee, 0xede9e0, 0xe9dfca, 0xeef0f0, 0xe6dac2, 0xf5f3ee, 0xe6e6e3, 0xebdcbd, 0xeeebe5, 0xf0e6d6, 0xe3d5b8, 0xe9ebea,
  0xe9c79c, 0xdfa985, 0xedd3a0, 0xe0b8ae, 0xc6d0ce, 0xf3efe6, // neoclassical ochres, terracotta, pink
  0xd9caac, 0xcbbb9c, 0xe0d2b4, 0xc6bca8, // cut stone
  0xefd9cb, 0xc4c2bc, 0xe6c4a8, 0xcdd6d0, 0xb3b0a8, 0xe9d49e, 0xd9a688, 0xd2c1a6, // the colourful minority of apartment blocks
];
export const tintIndex = (seed, style) =>
  style === 1 ? 12 + Math.floor(rnd(seed, 40) * 6) : style === 4 ? 5 : style === 7 ? 18 + Math.floor(rnd(seed, 42) * 4) : rnd(seed, 43) < 0.32 ? 22 + Math.floor(rnd(seed, 44) * 8) : Math.floor(rnd(seed, 41) * 12);
/** How far x, z is from the line between two places. Here and not in halfup.mjs, because what more.mjs builds needs it too: halfup.mjs waits for the city's own file, and that one waits for more.mjs. */
export const far = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z); };
