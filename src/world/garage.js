// The petrol stations in the middle of the city, where nobody has a plot for a roof: the ground floor of a house, open to the street, under a band with the name, as such places are here. The pumps on the
// pavement before it and the post with the prices are in station.js. Where they are: tools/fuel.mjs.
import { GROUND } from '#ground';
import { BRAND, plan } from '../game/stations.js';
import { NAMES, word } from './written.js';
import { stretch } from './cinema.js';
import { beside } from './houses.js';
import { type } from './letters.js';
import { CREAM, paintBand, TEAL } from './totem.js';

const WIDE = 6.4, NEAR = 1.2; // metres: the front, and from the place in fuel-map.js to its wall
const DEEP = 0.95, HIGH = 0.66; // metres: how far the roof over it comes out, and how thick that is

/** Those whose wall may be in the piece of the map that starts at ox, oz: [x, z from there] of the middle of each. A house belongs to one piece as a whole and may reach into the next. */
export const garagesIn = (ox, oz, size) => (GROUND.fuel || []).filter((row) => row[5] === 1).flatMap((row) => { const s = plan(row), [x, z] = s.at(0, s.back); return x > ox - 60 && x < ox + size + 60 && z > oz - 60 && z < oz + size + 60 ? [[x - ox, z - oz]] : []; });
let here = [], of = ''; // those of one piece, asked for once per wall of it
/** Whether one of them hangs on the wall from a to b: that house has no arcade then, there would be only air behind the pumps. */
export function garaged(a, b, ox, oz, size) {
  if (of !== `${ox} ${oz}`) (of = `${ox} ${oz}`), (here = garagesIn(ox, oz, size));
  return here.some((p) => beside(p, a, b) < NEAR);
}
/** Its stretch of wall, as in cinema.js; null where that house is in another piece. */
export const front = (walls, x, z) => stretch(walls, x, z, WIDE, NEAR);

/** Puts it up. s: the entry of fronts() in chunk.worker.js. flat, want: as in signsMesh. */
export function forecourt(P, L, s, want, flat) {
  const { u0, u1, at, y, r, n, W } = s, m = u1 - u0, mid = (u0 + u1) / 2, p = (u, o, v) => { const [x, z] = at(u, o); return [x, y + v, z]; }, side = (e) => [-n[0] * e, -n[1] * e];
  const low = W.b.y - 0.4 - y, tall = 200, pw = Math.round((m / -low) * tall), bw = Math.round((m / HIGH) * 56);
  // the shop that the wall itself shows there is behind it, up to the floor above
  const top = Math.max(HIGH, W.b.y + W.b.gf - 0.03 - y), e0 = u0 - 0.07, e1 = u1 + 0.07;
  P.quad(p(e0, 0.05, low), p(e1, 0.05, low), p(e1, 0.05, top), p(e0, 0.05, top), [n[0], 0, n[1]], L.plain, 0xd6d2c6);
  flat(want('garage' + pw, pw, tall, (g) => inside(g, pw, tall)), ...p(mid, 0.07, low / 2), r, m / 2, -low / 2, 0.34);
  P.box(p(mid, DEEP / 2, 0), r, n, m / 2, DEEP / 2, HIGH, L.plain, BRAND.paint);
  flat(want('garage band' + bw, bw, 56, (g) => paintBand(g, bw, 56, NAMES.promise)), ...p(mid, DEEP + 0.012, HIGH / 2), r, m / 2, HIGH / 2, 0.42);
  for (const e of [-1, 1]) flat(want('garage side', 80, 56, (g) => paintBand(g, 80, 56)), ...p(mid + e * (m / 2 + 0.012), DEEP / 2, HIGH / 2), side(e), DEEP / 2, HIGH / 2, 0.42);
  // from below, with two rows of lamps
  const down = [0, -1, 0], sheet = (a, b, c, d, v, layer, col) => P.quad(p(a, c, v), p(b, c, v), p(b, d, v), p(a, d, v), down, layer, col);
  sheet(u0 + 0.05, u1 - 0.05, 0.02, DEEP - 0.05, -0.03, L.plain, 0xefece4);
  for (let k = 0; k < 3; k++) { const u = u0 + ((k + 0.5) * m) / 3; sheet(u - 0.5, u + 0.5, 0.35, 0.6, -0.06, L.globe, 0xffffff); }
}

/** What one sees under it: the open bay with a car's worth of tools and tyres, canisters on their shelves, the window where one pays. */
function inside(g, w, h) {
  const box = (x, y, bw, bh, col) => ((g.fillStyle = col), g.fillRect(x, y, bw, bh)), floor = h - 24;
  const say = (text, x, y, face, size, ink, most) => ((g.fillStyle = ink), (g.textAlign = 'center'), (g.font = type(face, size, 700)), g.fillText(text, x, y, most));
  // white tiles with a stripe in the colour of the station
  box(0, 0, w, h, '#dcd8cc'), box(0, floor, w, 24, '#77746c');
  for (let x = 0; x < w; x += 12) box(x, 0, 1, floor, 'rgba(60,60,50,.16)');
  for (let y = 4; y < floor; y += 12) box(0, y, w, 1, 'rgba(60,60,50,.16)');
  box(0, floor - 46, w, 13, TEAL), box(0, floor - 30, w, 3, TEAL);
  // the bay: its shutter is up
  const bw = Math.round(w * 0.5), bx = Math.round((w - bw) / 2), top = 20, light = g.createLinearGradient(0, top, 0, floor);
  light.addColorStop(0, '#8d918c'), light.addColorStop(0.35, '#5d615f'), light.addColorStop(1, '#2e302f');
  box(bx - 5, 6, bw + 10, floor - 6, '#8b8f90'), box(bx, top, bw, floor - top, light);
  for (let y = 7; y < top; y += 3) box(bx - 3, y, bw + 6, 1.4, '#6d7172');
  box(bx, floor - 16, bw, 16, '#3d3e3b'), box(bx + bw * 0.12, top + 9, bw * 0.32, 4, '#f6fbf4'), box(bx + bw * 0.56, top + 9, bw * 0.32, 4, '#f6fbf4');
  // on the left shelves with canisters, on the right tyres; the door to the back stands open between them, and whoever works here comes out of there
  const dx = bx + bw / 2 - 17;
  box(dx, floor - 88, 34, 74, '#191b1b'), box(dx + 3, floor - 85, 28, 69, '#d9b978'), box(dx + 3, floor - 40, 28, 24, '#a8874f');
  for (let k = 0; k < 3; k++) {
    const y = floor - 44 - k * 26, x0 = bx + 8, x1 = dx - 6;
    box(x0, y, x1 - x0, 3, '#b9bdbf');
    for (let x = x0 + 2, c = k; x + 9 < x1; x += 11, c++) box(x, y - 15, 8, 15, ['#b3261e', '#1f6b4a', '#2f6db0', '#e0a92e', '#e9e5da'][(c * 2 + k) % 5]), box(x + 1, y - 17, 3, 2, '#22262a'), box(x + 1.5, y - 10, 5, 5, 'rgba(255,255,255,.75)');
  }
  for (const [x, n] of [[dx + 58, 4], [dx + 84, 2]]) if (x + 14 < bx + bw) for (let k = 0; k < n; k++) box(x - 13, floor - 13 - k * 11, 26, 10, '#17181a'), box(x - 13, floor - 9 - k * 11, 26, 1.5, '#3a3c3e');
  // where one pays, to the right
  const px = bx + bw + 12, pw = w - px - 8;
  if (pw > 30) {
    box(px, 34, pw, 18, '#22262a'), say(word('ΤΑΜΕΙΟ', 'PAY HERE'), px + pw / 2, 48, 'tight', 14, CREAM, pw - 6);
    box(px, 54, pw, 62, '#8b8f90'), box(px + 3, 57, pw - 6, 56, '#ffe6b0'), box(px + 3, 92, pw - 6, 21, '#8a6a45');
    box(px + pw * 0.3, 78, 15, 16, '#3c4a5c'), box(px + pw * 0.62, 83, 12, 10, '#d8d4c8');
    say(word('ΟΧΙ ΒΕΡΕΣΕ', 'NO CREDIT'), px + pw / 2, 127, 'plain', 10, '#a81e28', pw - 4);
  }
  // and what else there is, to the left
  const lw = bx - 20;
  if (lw > 30) {
    box(8, 34, lw, 60, TEAL), box(11, 37, lw - 6, 54, CREAM);
    [word('ΛΑΔΙΑ', 'OIL'), word('ΠΑΓΟΣ', 'ICE'), word('ΑΕΡΑΣ', 'AIR')].forEach((t, k) => say(t, 8 + lw / 2, 52 + k * 17, 'plain', 13, '#22262a', lw - 12));
    box(8 + lw / 2 - 12, floor - 52, 24, 52, '#c9ccca'), box(8 + lw / 2 - 9, floor - 48, 18, 20, '#e7f1f5'), box(8 + lw / 2 - 9, floor - 24, 18, 18, '#aeb3b3');
  }
}
