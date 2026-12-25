// Photographed surfaces (CC0, from ambientCG and Poly Haven), packed by tools/photo-pack.py into the same
// layered layout as the painted ones: colour in one array; normal xy, roughness and height in the other.
import * as THREE from 'three';
import { LEVEL, LEVELS } from '../level.js';
import { load, whole } from '../files.js';
import { breathe } from '../breathe.js';
import { free, once } from './free.js';

const { tile, walls, sheet: MOST = Infinity } = LEVELS[LEVEL];
/** Megabits a second, by what the page itself has come with: less than the line gives, as that much is hardly enough to get up to speed. Infinity if it came from the browser's own store. */
export const MBPS = (() => {
  const all = (globalThis.performance?.getEntriesByType?.('resource') || []).filter((e) => e.transferSize > 0 && /\.js/.test(e.name)), sum = (f) => all.reduce((n, e) => n + f(e), 0);
  const bytes = sum((e) => e.transferSize), ms = Math.max(...all.map((e) => e.responseEnd)) - Math.min(...all.map((e) => e.startTime));
  return bytes > 3e5 && ms > 0 ? (bytes * 8) / 1000 / ms : Infinity;
})();
/** Pixels across. All of them are sixteen megabytes, and the small ones four: on a slow line that is the difference between a street and a closed tab. */
const N = tile ?? (MBPS < 7 ? 512 : 1024);
const GROUND = ['asphalt', 'walk', 'ped', 'grass', 'forest', null, null, 'rock', 'plain', 'kerb', 'asphalt_cracked', 'asphalt_worn'];
const WALL = ['roughcast', 'stucco', 'plaster_cracked', 'plaster_mottled', 'weathered', 'ruined', 'concrete', 'marble_slabs', 'marble', 'travertine', 'granite', 'shutter', 'wood', 'tiles', 'roof'];
/** What some houses are faced with (tools/walls.py). They follow the others in the same picture, and cost a computer sixty megabytes of its card: only the strong ones have them. */
export const FACED = walls && N > 512;
const FACES = FACED ? [
  ['mosaic', 1.1, new URL('./walls/mosaic.avif', import.meta.url), new URL('./walls/mosaic_m.avif', import.meta.url)],
  ['brick', 1, new URL('./walls/brick.avif', import.meta.url), new URL('./walls/brick_m.avif', import.meta.url)],
  ['brick_pale', 2, new URL('./walls/brick_pale.avif', import.meta.url), new URL('./walls/brick_pale_m.avif', import.meta.url)],
  ['panels', 2.6, new URL('./walls/panels.avif', import.meta.url), new URL('./walls/panels_m.avif', import.meta.url)],
  ['terrazzo', 1.6, new URL('./walls/terrazzo.avif', import.meta.url), new URL('./walls/terrazzo_m.avif', import.meta.url)],
  ['render', 1.8, new URL('./walls/render.avif', import.meta.url), new URL('./walls/render_m.avif', import.meta.url)],
] : [];
/** Metres covered by one photograph. */
export const GROUND_SIZE = [2.2, 2.4, 2.0, 2.0, 3.2, 5, 9, 4.3, 2.6, 1.1, 3.0, 2.4];
export const WALL_SIZE = [2.4, 2.0, 2.6, 2.6, 3.0, 2.4, 2.7, 1.9, 1.5, 1.3, 0.9, 2.0, 1.0, 2.5, 3.0, ...FACES.map((f) => f[1])];

const address = (name) => (N > 512 ? `photo/${name}.jpg` : `photo/512/${name}.avif`); // JPEG is larger, but AVIF takes several times as long to open: at this size that hardly shows
const heights = (kind, names) => Array.from({ length: Math.ceil(names.length / 3) }, (_, i) => `${kind}_h${i}`);
/** What there is to download, for files.js. */
export const PHOTOS = [...['decals', 'leaf0', 'leaf1', 'clouds'].map((n) => `photo/${n}.avif`), ...[['g', GROUND], ['w', WALL]].flatMap(([kind, names]) => [...names.filter(Boolean).flatMap((n) => [`${kind}_${n}`, `${kind}_${n}_m`]), ...heights(kind, names)]).map(address)];

async function pixels(name) {
  return dots(await load(address(name), 'blob'));
}
async function dots(r) {
  const b = await createImageBitmap(r, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const g = new OffscreenCanvas(N, N).getContext('2d', { willReadFrequently: true });
  await breathe();
  g.drawImage(b, 0, 0, N, N);
  b.close();
  const all = new Uint32Array(g.getImageData(0, 0, N, N).data.buffer);
  free(g);
  return all;
}

/** A picture no wider than this machine should have to keep. The other one is gone then. */
export function fit(image) {
  if (image.width <= MOST) return image;
  const c = document.createElement('canvas');
  c.width = MOST;
  c.height = Math.round((image.height * MOST) / image.width);
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(image, 0, 0, c.width, c.height);
  empty(image);
  return c;
}

/** Ground layers that come as photographs. */
export const photographed = (l) => !!GROUND[l];

/** The two pictures as they will be, and `full`: when everything is in them. Until then there is nothing to draw with, but all the rest can be made. */
function stack(kind, names, painted, faces = []) {
  const S = N * N, L = names.length + faces.length, col = new Uint32Array(S * L), mat = new Uint32Array(S * L), map = layers(col, L, true), more = layers(mat, L, false);
  return { map, mat: more, full: Promise.all([fill(kind, names, painted, col, mat), ...faces.map(([, , ...urls], i) => face(urls, names.length + i, col, mat))]).then(() => (map.needsUpdate = more.needsUpdate = true)) };
}
/** One of those that some houses are faced with. Without it they are simply painted. */
async function face(urls, l, col, mat) {
  const S = N * N;
  try {
    const [c, m] = await Promise.all(urls.map(async (u) => dots(await whole(u.href))));
    col.set(c, l * S), mat.set(m, l * S), free(c, m);
  } catch {
    col.fill(0xffbcbcbc, l * S, (l + 1) * S), mat.fill(0xffd88080, l * S, (l + 1) * S);
  }
}
async function fill(kind, names, painted, col, mat) {
  const S = N * N, L = names.length;
  await Promise.all(names.map(async (n, l) => {
    if (n) {
      const [c, m] = await Promise.all([pixels(`${kind}_${n}`), pixels(`${kind}_${n}_m`)]);
      return col.set(c, l * S), mat.set(m, l * S), free(c, m);
    }
    // layers without a photograph keep the painted picture, enlarged
    const P = 512, k = P * P, z = N / P;
    const c = new Uint32Array(painted.map.image.data.buffer, l * k * 4, k), m = new Uint32Array(painted.mat.image.data.buffer, l * k * 4, k);
    for (let y = 0; y < N; y++, await breathe()) for (let x = 0; x < N; x++) (col[l * S + y * N + x] = c[Math.floor(y / z) * P + Math.floor(x / z)]), (mat[l * S + y * N + x] = m[Math.floor(y / z) * P + Math.floor(x / z)]);
  }));
  // heights come three to a picture and go into alpha
  await Promise.all(heights(kind, names).map(async (name, i) => {
    const h = await pixels(name);
    for (let q = 0; q < 3; q++, await breathe()) {
      const l = i * 3 + q;
      if (l < L && names[l]) for (let k = 0, o = l * S; k < S; k++, o++) mat[o] = (mat[o] & 0xffffff) | (((h[k] >> (8 * q)) & 255) << 24);
    }
    free(h);
  }));
  free(painted?.map.image.data, painted?.mat.image.data); // nothing is drawn with these two
}

function layers(data, L, srgb) {
  const t = new THREE.DataArrayTexture(new Uint8Array(data.buffer), N, N, L);
  t.format = THREE.RGBAFormat;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  return once(t);
}

/** Everything the photographed look needs. full: when it has all arrived. */
export function loadPhotos(painted) {
  const { full: a, ...ground } = stack('g', GROUND, painted), { full: b, ...wall } = stack('w', WALL, null, FACES);
  return { ground, wall, full: Promise.all([a, b]) };
}

/** The browser lets go of a picture now, and not some day. */
export function empty(image) {
  if (image.close) image.close();
  else image.width = image.height = 0;
}
/** Nobody draws on this picture any more: once the card has it, the browser's own copy can go. Phones count that against the page as well. */
export function spent(t) {
  t.onUpdate = () => ((t.onUpdate = null), empty(t.image));
  return t;
}

async function picture(name, colour) {
  const b = await createImageBitmap(await load(`photo/${name}.avif`, 'blob'), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const t = new THREE.Texture(fit(b));
  t.flipY = false;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  if (colour) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return spent(t);
}

/** Clouds from a photographed sky: r how solid, g how bright (square root). One turn across, horizon to zenith. */
export async function cloudPhoto() {
  const t = await picture('clouds', false);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

/** Graffiti, posters, stains and litter: 8 x 8 cells, counted from the top left (tools/photo-decals.py). */
export const streetSheet = () => picture('decals', true);

/** Sprays of photographed leaves: 0 bitter orange, 1 broad-leaved trees (tools/photo-leaves.py). */
export const leafPhotos = () => Promise.all([picture('leaf0', true), picture('leaf1', true)]);
