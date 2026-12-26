// The bus stops of Athens, drawn off the main thread: the blue pole with its two plates, and the shelter with its lit panel. Where they stand: tools/stops.mjs.
import { SHELTER } from '../../tools/stops.mjs';
import { lifted } from './free.js';
import { GROUND } from '#ground';
import { quarter } from './posters.js';

const SANS = '"Helvetica Neue", Arial, sans-serif', BLUE = 0x1f59a8, DARK = 0x33383b, CREAM = 0xd9d3c2, ORANGE = 0xe2661c;
const W = 1024, CELL = 256, NAME = 76, LIST = 176, GAP = 2; // of the picture with the plates, in pixels
const PLATE = 0.3; // half the width of the upper one, in metres

/**
 * Adds every stop of a chunk to its Props `P`. `ground(x, z)` is the height of the pavement and `L` the layers of the props texture. The plates have writing on
 * them and come back as a mesh with a picture of their own; `spots` and `glows` get what one bumps into and what shines.
 */
export function busStops(P, L, halts, ground, ox, oz, spots, glows) {
  if (!halts?.length) return null;
  const quads = [], across = Math.floor(W / CELL), CH = NAME + LIST + 2 * GAP;
  halts.forEach(([hx, hz, ha, n], i) => {
    const x = hx / 50, z = hz / 50, r = [Math.cos(ha / 1000), Math.sin(ha / 1000)], f = [-r[1], r[0]], y = ground(x, z);
    const at = (u, v, h) => [x + r[0] * u + f[0] * v, y + h, z + r[1] * u + f[1] * v];
    const box = (u, v, h, hu, hv, hh, layer, col) => P.box(at(u, v, h), r, f, hu, hv, hh, layer, col);
    const cu = (i % across) * CELL, cv = Math.floor(i / across) * CH, cells = { name: [cu, cv, CELL - GAP, NAME], only: [cu + 62, cv, CELL - GAP - 62, NAME], list: [cu, cv + NAME + GAP, LIST, LIST] };
    const sign = (cell, u, v, h, hw, hh, way, glow) => quads.push({ cell: cells[cell], at: at(u, v, h), r: way, hw, hh, glow });
    // the pole, with the plates on the side of the pavement, to be read by who comes along it
    const pu = n < 0 ? 0 : SHELTER.pole, pv = n < 0 ? 0 : -0.65, mid = pv + PLATE + 0.06;
    box(pu, pv, -0.2, 0.035, 0.035, 3.3, L.plain, BLUE);
    box(pu, mid, 2.68, 0.016, PLATE + 0.02, 0.22, L.plain, ORANGE), box(pu, mid - 0.03, 2.06, 0.016, PLATE - 0.01, 0.58, L.plain, ORANGE);
    for (const s of [1, -1]) sign('name', pu + s * 0.019, mid, 2.79, PLATE, 0.095, [-f[0] * s, -f[1] * s], 0), sign('list', pu + s * 0.019, mid - 0.03, 2.35, PLATE - 0.03, 0.27, [-f[0] * s, -f[1] * s], 0);
    spots.push(ox + at(pu, pv, 0)[0], oz + at(pu, pv, 0)[2], 0.12);
    if (n < 0) return;
    // the shelter: dark posts, glass at the back, a light roof that curves up towards the road
    for (const u of [-1.85, 0, 1.75]) box(u, 0.62, -0.2, 0.045, 0.045, 2.55, L.plain, DARK);
    box(-0.05, 0.64, 0.3, 1.78, 0.012, 1.75, L.glass, 0xaec4c8);
    const arc = [[0.85, 2.28], [0.55, 2.45], [0.12, 2.56], [-0.35, 2.6], [-0.7, 2.56]], [a, b] = [SHELTER.rear, SHELTER.front];
    for (let k = 1; k < arc.length; k++) {
      const [v0, h0] = arc[k - 1], [v1, h1] = arc[k], l = Math.hypot(v1 - v0, h1 - h0), s = (h1 - h0) / l, c = (v0 - v1) / l, up = [f[0] * s, c, f[1] * s];
      P.quad(at(b, v0, h0 + 0.05), at(a, v0, h0 + 0.05), at(a, v1, h1 + 0.05), at(b, v1, h1 + 0.05), up, L.plain, CREAM);
      P.quad(at(a, v0, h0), at(b, v0, h0), at(b, v1, h1), at(a, v1, h1), up.map((q) => -q), L.plain, 0xb9b8b0);
      for (const [u, q] of [[a, -1], [b, 1]]) P.quad(at(u, v0, h0 - 0.03), at(u, v1, h1 - 0.03), at(u, v1, h1 + 0.06), at(u, v0, h0 + 0.06), [r[0] * q, 0, r[1] * q], L.plain, CREAM);
    }
    box((a + b) / 2, -0.71, 2.46, (b - a) / 2, 0.02, 0.21, L.plain, DARK);
    sign('only', -0.1, -0.735, 2.565, 0.95, 0.085, [-r[0], -r[1]], 0.35);
    box(-0.45, 0.34, 0.43, 1.05, 0.19, 0.045, L.slats, 0xffffff);
    for (const u of [-1.3, 0.4]) box(u, 0.36, 0, 0.035, 0.15, 0.43, L.plain, DARK);
    // the panel at its front end, with a picture on each side. The colour says which: see `shown` in posters.js
    box(1.98, 0.05, -0.2, 0.09, 0.56, 0.5, L.plain, DARK), box(1.98, 0.05, 2.15, 0.09, 0.64, 0.35, L.plain, DARK);
    [[-1, 0], [1, 1]].forEach(([s, side]) => P.box(at(1.98 + s * 0.045, 0.05, 0.3), [-f[0] * s, -f[1] * s], [r[0] * s, r[1] * s], 0.6, 0.045, 1.85, L.plain, DARK, L.poster, (GROUND.quarters && quarter(ox + x, oz + z, side) << 16) | (side << 20) | n));
    for (const u of [-1.4, 0, 1.4]) { const p = at(u, 0.3, 0); spots.push(ox + p[0], oz + p[2], 0.75); }
    glows.push(x, y, z, 2.6, 1.6, 1.9, 2.1);
  });

  // ---- the plates
  const HH = Math.ceil(halts.length / across) * CH, cv = new OffscreenCanvas(W, HH), g = cv.getContext('2d');
  halts.forEach(([, , , , name, lines], i) => plates(g, (i % across) * CELL, Math.floor(i / across) * CH, name, lines ? lines.split(' ') : []));
  const pos = [], nrm = [], uv = [], glow = [], idx = [];
  for (const { cell: [cu, cw, w, h], at: [x, y, z], r, hw, hh, glow: lit } of quads) {
    const k = pos.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      pos.push(x + r[0] * hw * a, y + hh * b, z + r[1] * hw * a), nrm.push(-r[1] * 127, 0, r[0] * 127, 0), glow.push(lit);
      uv.push((cu + ((a + 1) / 2) * w) / W, 1 - (cw + ((1 - b) / 2) * h) / HH);
    }
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  return { image: lifted(cv), pos: Float32Array.from(pos), nrm: Int8Array.from(nrm), uv: Float32Array.from(uv), glow: Float32Array.from(glow), idx: Uint32Array.from(idx) };
}

/** As on the real ones: the name in white on slate violet, next to a bus, and below it the lines, blue for buses and ochre for trolleybuses. */
function plates(g, u, v, name, lines) {
  g.fillStyle = '#6f6a94';
  g.fillRect(u, v, CELL - GAP, NAME);
  g.fillStyle = '#f2f1ea';
  g.fillRect(u, v, 62, NAME);
  g.fillStyle = '#1f59a8';
  g.beginPath(), g.roundRect(u + 9, v + 16, 44, 36, 6), g.fill();
  for (const x of [20, 42]) g.beginPath(), g.arc(u + x, v + 54, 6, 0, 7), g.fill();
  g.fillStyle = '#f2f1ea';
  for (const x of [14, 28, 42]) g.fillRect(u + x, v + 22, x < 42 ? 11 : 6, 12);
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const words = (name || 'ΣΤΑΣΗ').toLocaleUpperCase('el').normalize('NFD').replace(/\u0301/g, '').split(' '), room = CELL - GAP - 76, mid = u + 62 + (CELL - GAP - 62) / 2;
  g.font = `700 30px ${SANS}`;
  let rows = [words.join(' ')];
  if (words.length > 1 && g.measureText(rows[0]).width > room) {
    // the break that leaves the two rows most alike
    const cut = words.map((_, k) => k).slice(1).sort((a, b) => Math.abs(words.slice(0, a).join(' ').length - words.slice(a).join(' ').length) - Math.abs(words.slice(0, b).join(' ').length - words.slice(b).join(' ').length))[0];
    rows = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
    g.font = `700 25px ${SANS}`;
  }
  rows.forEach((t, k) => g.fillText(t, mid, v + NAME / 2 + 1 + (k - (rows.length - 1) / 2) * 29, room));
  g.fillStyle = '#f4f1dc';
  g.fillRect(u, v + NAME + GAP, LIST, LIST);
  if (!lines.length) return;
  const cols = lines.length > 12 ? 3 : lines.length > 4 ? 2 : 1, some = lines.slice(0, 18), each = Math.ceil(some.length / cols), step = Math.min(40, (LIST - 16) / each);
  g.font = `700 ${Math.min(32, step * 0.92)}px ${SANS}`;
  some.forEach((l, k) => {
    g.fillStyle = l.endsWith('*') ? '#b98200' : '#1f59a8';
    g.fillText(l.replace('*', ''), u + (LIST / cols) * (Math.floor(k / each) + 0.5), v + NAME + GAP + LIST / 2 + ((k % each) - (each - 1) / 2) * step + 1, LIST / cols - 8);
  });
}
