// Πλατεία Εσταυρωμένου in Αιγάλεω: its church for tools/more.mjs, and its paving and trees for tools/build-map.mjs --dytika. What stands about on it is in src/cities/athens/marks.js.
// The outlines are the map's. The church is by Georgios Nomikos, 1945-65, after Δαφνί (a dome as wide as the nave) and the Παντάνασσα of Mystras (small domes over the corners, a tall bell tower).
// That much is written down (palmosaegaleocity.blogspot.com, 2016). We have no photograph of it: heights, colours, and on which side the tower stands are guesses.
import { ARCHED, MARBLE, ROUGH, SLABS, circle, grow, range } from './site.mjs';
import { STADIUM } from './egaleo-stadium.mjs';
import { OPEN } from './open-air.mjs';
import { across, dome, facing, light, mid, roofed } from './more.mjs';

/** Between Ιερά Οδός and Σμύρνης, and from there to the houses behind the church. The pavements round them are the map's. */
export const COURTS = [
  [[-4688, -1787], [-4617, -1766], [-4592, -1856], [-4662, -1876]],
  [[-4659, -1884], [-4590, -1865], [-4567, -1943], [-4640, -1962]],
];
/** Planes in the middle, cypresses by the church, poplars (as slim as those) along Σμύρνης: which sorts there are is said by those who know the square, where each stands is not. */
const planes = [[-4668, -1800], [-4654, -1797], [-4637, -1793], [-4623, -1789], [-4664, -1816], [-4615, -1804], [-4661, -1832], [-4611, -1820], [-4656, -1849], [-4606, -1838], [-4650, -1864], [-4603, -1851], [-4649, -1895], [-4644, -1912], [-4588, -1893], [-4582, -1912]];
const slim = [[-4640, -1938], [-4637, -1946], [-4625, -1941], [-4612, -1941], [-4596, -1938], [-4585, -1933], [-4632, -1889], [-4619, -1885], [-4606, -1881], [-4637, -1868], [-4622, -1863]];
export const trees = ({ PLANE, CYPRESS }) => [...planes.map((p) => [...p, PLANE]), ...slim.map((p) => [...p, CYPRESS])];

const WALL = 0xd2ba95, BAND = 0xa9694c, TRIM = 0xeadfca, TILE = 0x9c5d42;
export function estavromenos(S, [b]) {
  const R = b.rings[0], c = mid(R), F = S.face(R[3], R[4], c), m = F.L / 2, o = { pat: [ROUGH, 0.8, 0.45] }, A = 7.4, v = -21.4;
  const bands = (q, ys) => { for (const y of ys) S.prism(grow(q, 0.05), y, y + 0.22, BAND); };
  S.flood = 0.55;
  S.prism(grow(R, 0.5), 0, 0.5, MARBLE, { pat: [SLABS, 1.2, 0.5] }), S.prism(R, 0.4, A, WALL, o), bands(R, [1.6, 4.4, 6.4]), S.prism(grow(R, 0.35), A - 0.1, A + 1.1, TILE, { shape: 6, rh: 1 });
  for (const E of S.around(R)) if (E.L > 4.5) for (const u of E.L > 9 ? [0.18, 0.5, 0.82] : [0.5]) if (E.n[0] * F.n[0] + E.n[1] * F.n[1] < 0.9) light(E, E.L * u, 1.1, 2.3, 5.4, { frame: BAND, rim: 0.24 });
  // the cross: the nave from the front to the altar, and the arms to the north and the south
  const nave = F.quad(m - 4.4, m + 4.4, -28, -0.3), arm = F.quad(m - 12, m + 12, v - 4.2, v + 4.2);
  roofed(S, nave, A - 0.1, 11.6, 2.4, WALL, TILE, across(F), o), roofed(S, arm, A - 0.1, 11.6, 2.4, WALL, TILE, across(F, 90), o);
  for (const E of [S.face(F.at(m - 4.4, -0.3), F.at(m + 4.4, -0.3), c), S.face(F.at(m - 12, v - 4.2), F.at(m - 12, v + 4.2), c), S.face(F.at(m + 12, v + 4.2), F.at(m + 12, v - 4.2), c)]) for (const [d, h] of [[-1.9, 11], [0, 12.3], [1.9, 11]]) light(E, E.L / 2 + d, 1.15, A + 1.4, h, { v: 0.05, frame: BAND, rim: 0.26, lit: 0.6 });
  // the great dome, on eight sides, and small ones over the corners; before the northern one of the front stands the tower
  S.prism(F.quad(m - 5.6, m + 5.6, v - 5.6, v + 5.6), 11, 14, WALL, o), S.prism(grow(F.quad(m - 5.6, m + 5.6, v - 5.6, v + 5.6), 0.3), 13.9, 14.9, TILE, { shape: 6, rh: 0.9 });
  dome(S, facing(F.at(m, v), 5.3, 16, F), 14.4, 4.2, 4.3, { wall: WALL, trim: BAND, tiles: TILE, side: 2.07, cross: 1.9, round: 36, lit: 0.7 });
  const small = (u, w) => dome(S, facing(F.at(u, w), 1.75, 8, F), A + 0.7, 3, 1.7, { wall: WALL, trim: BAND, tiles: TILE, side: 1.34, cross: 0.9, round: 20, lit: 0.6 });
  // where the outline lets the tower and each of them stand
  const tower = [m + 7.2, -2.6];
  for (const [u, w] of [[m - 7, -2.8], [m - 7, -13.2], [m + 7, -13.2]]) small(u, w);
  const t = F.quad(tower[0] - 2.3, tower[0] + 2.3, tower[1] - 2.3, tower[1] + 2.3);
  S.prism(t, A - 0.2, 21.5, WALL, o), bands(t, [10.9, 11.6, 15.9, 16.6, 21.2]);
  for (const E of S.faces(t)) for (const [y, h] of [[12.2, 15.2], [17.4, 20.6]]) for (const d of [-0.95, 0.95]) light(E, E.L / 2 + d, 1.1, y, h, { v: 0.03, frame: TRIM, rim: 0.2, lit: 0.8 });
  dome(S, facing(F.at(...tower), 1.7, 8, F), 21.4, 2.6, 1.8, { wall: WALL, trim: BAND, tiles: TILE, side: 1.3, cross: 1.2, round: 20, lit: 0.8 });
  // three doors under a porch of four columns, and the steps up to them
  for (const [u, w, h] of [[m, 2.2, 4.1], [m - 5, 1.5, 3.4], [m + 5, 1.5, 3.4]]) light(F, u, w, 0.5, h, { v: 0.05, frame: TRIM, door: true, glass: 0x4a3024, rim: 0.35 });
  F.columns(range(m - 4.2, m + 4.2, 4), 2.6, 0.24, 0.5, 4.3, MARBLE, 10), roofed(S, F.quad(m - 4.7, m + 4.7, 0, 3), 4.3, 5.1, 1.3, WALL, TILE, across(F), o);
  S.block(F.quad(m - 6, m + 6, 0, 4.2)); // nobody drives up them
  F.box(m - 6, m + 6, 0, 3.2, 0, 0.5, MARBLE), F.steps(m - 6, m + 6, 3.2, 3, MARBLE, 0.16, 0.32);
  // the apse, as high as the arms
  const apse = (r) => circle(...F.at(m - 1.1, -27.3), r, 20);
  S.prism(apse(3.1), A - 0.2, 10.6, WALL, { pat: [ARCHED, 1.6, 2.6], from: A + 0.4, lit: 0.5 }), S.prism(apse(3.4), 10.5, 12.4, TILE, { shape: 5, rh: 1.8 });
}
/** For the sheet of the western suburbs, public/dytika: as MORE in more.mjs. */
export const DYTIKA = [['Ναός Εσταυρωμένου Αιγάλεω', [-4611, -1918], ['w82482959'], estavromenos, 2600], ...STADIUM, ...OPEN];
