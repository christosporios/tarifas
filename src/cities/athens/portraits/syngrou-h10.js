// Συγγρού 101, a block of flats with the club on its ground floor. Seen on street panoramas of October 2026; the widths are fitted between the ends that the map gives.
// Only the outside is here, and it stays that way: no figures, nothing of what goes on inside. The letters of the sign are our own, not those of the house. Nothing in the game speaks of it, no list and no news.
import { BIG, OFFICE, ground } from './draw.js';

const AT = [-1290, 1846], LONG = 31.44;
const CREAM = 0xe6cfa9, SLAB = 0xd8d3c7, INK = 0x17181a, STEEL = 0xb9bec2, CONCRETE = 0xaaa69b;
const OCHRE = 0xb98430, BLUE = 0x2f5a9c;

/** The letters as tubes on a grid two wide and four high: each a list of lines that are drawn without lifting the pen. */
const TUBES = {
  A: [[0, 4, 0, 1, 1, 0, 2, 1, 2, 4], [0, 2.4, 2, 2.4]], L: [[0, 0, 0, 4, 2, 4]], C: [[2, 0.7, 1.3, 0, 0.7, 0, 0, 0.7, 0, 3.3, 0.7, 4, 1.3, 4, 2, 3.3]],
  T: [[0, 0, 2, 0], [1, 0, 1, 4]], R: [[0, 4, 0, 0, 1.4, 0, 2, 0.6, 2, 1.5, 1.4, 2.1, 0, 2.1], [1, 2.1, 2, 4]], Z: [[0, 0, 2, 0, 0, 4, 2, 4]],
};
/** Lines of light: a wide dim one, the tube, and its white heart. */
function tubes(g, lines, col, wide) {
  g.lineCap = g.lineJoin = 'round';
  for (const [k, c, a] of [[3.6, col, 0.16], [2.2, col, 0.3], [1, col, 1], [0.36, '#fff1ec', 0.9]]) {
    (g.strokeStyle = c), (g.globalAlpha = a), (g.lineWidth = wide * k), g.beginPath();
    for (const l of lines) for (let q = 0; q < l.length; q += 2) g[q ? 'lineTo' : 'moveTo'](l[q], l[q + 1]);
    g.stroke();
  }
  g.globalAlpha = 1;
}
function sign(g, w, h) {
  ground(g, w, h, '#101114');
  const a = h * 0.135, x0 = w * 0.13, step = (w * 0.77) / 8, y0 = h * 0.23;
  tubes(g, [...'ALCATRAZ'].flatMap((c, k) => TUBES[c].map((l) => l.map((v, q) => (q % 2 ? y0 + v * a : x0 + step * (k + 0.16) + (v * step * 0.68) / 2)))), '#ff2f3c', h * 0.042);
  // a barred window at each end
  for (const x of [w * 0.035, w * 0.925]) tubes(g, [0, 1, 2].map((k) => [x + k * w * 0.02, y0, x + k * w * 0.02, y0 + 4 * a]).concat([[x - w * 0.008, y0 + 2 * a, x + w * 0.048, y0 + 2 * a]]), '#4fc3ff', h * 0.032);
}
const slats = (g, w, h) => { ground(g, w, h, '#0c0d0e'); for (let y = 2; y < h; y += 9) (g.fillStyle = '#34373a'), g.fillRect(0, y, w, 4), (g.fillStyle = '#50545a'), g.fillRect(0, y, w, 1); };
const panels = (g, w, h) => { ground(g, w, h, '#1d1f22'); for (let k = 0; k <= 7; k++) (g.fillStyle = '#0c0d0e'), g.fillRect((w * k) / 7 - 1.5, 0, 3, h); };
/** Dark glass that one does not see through, in frames of brass. */
function doors(g, w, h) {
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#2b3036'), f.addColorStop(0.5, '#0f1114'), f.addColorStop(1, '#23282d'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  g.fillStyle = '#8d7440'; for (const x of [0, 0.3, 0.5, 0.7, 1]) g.fillRect(Math.min(w - 5, Math.max(0, w * x - 2.5)), 0, 5, h);
  g.fillRect(0, h * 0.24, w, 5), g.fillRect(0, 0, w, 5); for (const x of [0.475, 0.515]) g.fillRect(w * x, h * 0.5, w * 0.01, h * 0.22);
}
const tube = (col) => [8, 60, (g, w, h) => ground(g, w, h, col)];

const club = {
  name: 'syngrou-h10 club', at: AT, seed: 30181, levels: 5, gf: 4.6, fh: 3.05, back: 0, first: 1, sun: false, paint: CREAM, slab: [0.2, SLAB], worn: 0.15,
  flats: { rail: 'bars', iron: 0x3b3a38, cloth: OCHRE, stripes: false },
  ring: [[26.76, -9.8, 2], [25.72, -8.16, 2], [29.84, -5.68, 2], [20.88, 1.94, 2], [17.82, -1.12, 2], [8.74, 6.86, 2], [15.7, 13.56, 0], [6.62, 23.18, 2], [-14.94, -0.06, 1], [7.68, -21.9, 2]],
  frames: { S: { wall: 8 }, side: { wall: 7 }, end: { wall: 9 }, left: { wall: 8, from: [7, 0.12], to: [12.8, 1.7] }, right: { wall: 8, from: [19.8, 1.7], to: [23.4, 0.12] }, door: { wall: 8, from: [13.3, 0.9], to: [19.3, 0.9] } },
  storeys: { 8: [[0.4, 'blind'], [7.6, 'flats', { deep: 1.3, cloth: BLUE }], [15.4, 'flats', { deep: 1.3 }], [23.2, 'flats', { deep: 1.3 }], [31, 'flats', { deep: 1.3 }], [LONG, 'blind']] },
  plain: [['S', 0, null, -0.8, 4.6, 0, INK], ['side', 0, null, -0.8, 4.6, 0, 0x2a2b2d], ['end', 0, null, -0.8, 4.6, 0, CONCRETE], ['left', 0, null, -0.8, 4.5, 0, INK], ['right', 0, null, -0.8, 4.5, 0, INK], ['door', 0, null, -0.8, 4, 0, INK]],
  panes: [['S', 2.2, 5.6, 0.05, 2.9, 0.05, BIG, OFFICE, 2]],
  boxes: [
    // the portal of steel, and what it carries
    ['S', 12.8, 13.4, -0.8, 5.15, 0, 2.3, STEEL], ['S', 19.2, 19.8, -0.8, 5.15, 0, 2.3, STEEL], ['S', 13.4, 19.2, 3.75, 5.15, 0, 2.3, STEEL],
    ['S', 13.42, 19.18, -0.8, 0.08, 0.9, 2.25, 0x202123],
    // the porch over the way to the yard
    ['S', 0.1, 6.9, 3.35, 4.05, 0, 2.3, CONCRETE], ['S', 0.1, 0.6, -0.8, 3.35, 1.8, 2.3, CONCRETE], ['S', 6.5, 6.9, -0.8, 3.35, 0, 0.4, CONCRETE],
    ['S', 23.4, 31.3, 4.3, 4.6, 0, 0.3, 0x2b2d30],
  ],
  boards: [
    ['S', 13.15, 19.45, 3.82, 5.08, 2.33, 'sign', 2],
    ['S', 13.36, 13.44, 0.1, 3.7, 2.33, 'red', 1.8], ['S', 19.16, 19.24, 0.1, 3.7, 2.33, 'red', 1.8],
    ['door', 0, 6, 0.08, 3.75, 0.05, 'doors', 0.1],
    ['left', 0, 6.01, 0, 4.4, 0.04, 'slats'], ['right', 0, 3.93, 0, 4.4, 0.04, 'slats'], ['S', 23.5, 31.2, 0, 4.25, 0.05, 'panels'],
  ],
  pictures: { sign: [640, 128, sign], red: tube('#ff3a44'), doors: [300, 184, doors], slats: [120, 200, slats], panels: [260, 140, panels] },
  glows: [['S', 16.3, 3.6, 4.2, 4.2, 1, 1]],
  stops: [['S', 12.8, 19.8, 2.3], ['S', 0.1, 0.6, 2.3]],
  street: [['clear', 'S', 16.3, 3.6, 3.4], ['clear', 'S', 3.6, 3.4, 2.6, 'stuff'], ...[8.2, 11, 21.6, 24.4, 27.2].map((u) => ['bollard', 'S', u, 5])],
};

/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '12_34': { 30181: club } };
