// Shared constants and helpers for the map pipeline: where the city lies, and what grid.mjs has for all of them. Which city: see src/here/.
// World space: x = metres east, z = metres SOUTH (north is -z), y = up. Origin: the middle of the city, in Athens Syntagma.
import { CITY } from '#here';
import { CELL, CHUNK, rnd } from './grid.mjs';
export * from './grid.mjs';

export const LAT0 = CITY.lat;
export const LON0 = CITY.lon;
const phi = (LAT0 * Math.PI) / 180;
export const M_LAT = 111132.92 - 559.82 * Math.cos(2 * phi) + 1.175 * Math.cos(4 * phi);
export const M_LON = 111412.84 * Math.cos(phi) - 93.5 * Math.cos(3 * phi);

export const toX = (lon) => (lon - LON0) * M_LON;
export const toZ = (lat) => -(lat - LAT0) * M_LAT;
export const toLon = (x) => x / M_LON + LON0;
export const toLat = (z) => -z / M_LAT + LAT0;

export const X0 = CITY.x0;
export const Z0 = CITY.z0;

/** The map comes in one sheet or two, counted in chunks from the same corner: the centre, which everybody loads, and in Athens the southern suburbs down to
    the sea, for whoever drives there. They overlap: see tools/south.mjs. A city with one sheet has no SOUTH.
    at: how its far.bin counts, to fit 16 bits: from where in x and z, and so many steps to the metre. */
export const sheet = ([i0, j0, ni, nj], far) => ({ i0, j0, ni, nj, x0: X0 + i0 * CHUNK, z0: Z0 + j0 * CHUNK, nx: (ni * CHUNK) / CELL + 1, nz: (nj * CHUNK) / CELL + 1, at: far });
export const CENTRE = sheet(CITY.centre.sheet, CITY.centre.far);
export const SOUTH = CITY.south ? sheet(CITY.south.sheet, CITY.south.far) : null;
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
/** How far the ground goes on round the city, in metres, as high as it is at its edge: see brim() in src/world/hills-shape.js. */
export const BRIM = 500;
/** Where one goes by the centre: outside it by the south, if that is there. Where they overlap both say the same. West of the centre and north of
    the south there is no map, and many a street ends a few steps into it: there the ground goes on as it is at the nearer edge. As far as the brim of the centre goes, that one. */
export const central = (x, z) => {
  if (!SOUTH) return true;
  const west = CENTRE.x0 - x;
  return z <= CENTRE.z0 + (CENTRE.nz - 1) * CELL && (west <= 0 || (z < SOUTH.z0 && (west <= BRIM || west <= SOUTH.z0 - z)));
};

/** Piecewise-linear terrain height: every cell is split along its x+z diagonal. */
export function makeHeight(grid, { x0, z0, nx, nz } = CENTRE) {
  return (x, z) => {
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
export const TINTS = [
  0xece6d9, 0xe6dcc6, 0xdfd3ba, 0xe9e4dc, 0xd9cdb8, 0xf0ebe0, 0xd8d5cd, 0xe3d2b0, 0xcfc8bb, 0xe8ddd0, 0xd6c4a4, 0xc9c6c0,
  0xe2b98a, 0xd99c74, 0xe8c98f, 0xd8a9a0, 0xb9c4c2, 0xf3efe6, // neoclassical ochres, terracotta, pink
  0xd9caac, 0xcbbb9c, 0xe0d2b4, 0xc6bca8, // cut stone
  0xc4b196, 0xb7ab97, 0xd8b897, 0xbfc1bb, 0xaaa59b, 0xdfc793, 0xcf9c78, 0xc9b9ab, // the colourful minority of apartment blocks
];
export const tintIndex = (seed, style) =>
  style === 1 ? 12 + Math.floor(rnd(seed, 40) * 6) : style === 4 ? 5 : style === 7 ? 18 + Math.floor(rnd(seed, 42) * 4) : rnd(seed, 43) < 0.32 ? 22 + Math.floor(rnd(seed, 44) * 8) : Math.floor(rnd(seed, 41) * 12);
