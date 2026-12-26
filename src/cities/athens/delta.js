// «Δέλτα Φαλήρου», where Συγγρού comes down to the coast road and splits up: the boards over the lanes, and what stands at the noses between two roads.
// Where they are and what they say: tools/delta-signs.mjs, which writes delta-map.js. The streets themselves: tools/delta.mjs. Guard rails: src/world/median.js, arrows on the lanes: src/world/avenues.js.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { type } from '../../world/letters.js';
import { GANTRIES, NOSES } from './delta-map.js';

const PLAIN = 0, KERB = 0.15, STEEL = 0x9a9fa1, DARK = 0x6c7174;
const LOW = 5.4, THICK = 0.12; // metres: from the road to the lower edge of a board, and between its two sides
const M = 78, ROW = 62, TWO = 92, MORE = 46, ARROWS = 74, EDGE = 5; // pixels: to a metre of a board, a place in one line and in two, each further word in Greek, the arrows under them, the white rim
const HIGH = 1.62; // metres: from the ground to the lower edge of the board at a nose
const BLUE = '#0b3f8c', BROWN = '#5f3413', YELLOW = '#f4c81d', WHITE = '#ffffff', BLACK = '#17181a';

const here = (x, z, ox, oz) => x >= ox && x < ox + CHUNK && z >= oz && z < oz + CHUNK;
/** What stands in a piece of the map: where, which way one drives there, how far above the ground. */
const standing = (all, i, j) => {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  return all.filter(([x, z]) => here(x / 10, z / 10, ox, oz)).map(([X, Z, a, up, ...more]) => {
    const x = X / 10, z = Z / 10, f = [Math.cos(a / 1000), Math.sin(a / 1000)], r = [-f[1], f[0]];
    return { x, z, f, r, up: up / 100, more, at: (u, v) => [x + f[0] * u + r[0] * v, z + f[1] * u + r[1] * v] };
  });
};
/** Pixels that a board over the lanes takes: wide, high, and whether Greek and Latin stand beside each other. */
const size = (wide, lines) => {
  const w = Math.round((wide / 100) * M), beside = w > 340;
  return { w, beside, h: 2 * EDGE + 16 + lines.reduce((s, l) => s + row(l, beside), 0) + ARROWS };
};
/** How high one place is: on a narrow board each word of it has a line of its own. */
const row = ([greek], beside) => (beside ? ROW : TWO + MORE * (long(greek).length - 1));
const long = (greek) => (greek.length > 11 ? greek.split(' ') : [greek]);
/** Both boards of a gantry are as high as the higher one. */
const height = (panels) => Math.max(...panels.map(([, wide, lines]) => size(wide, lines).h));

/** What stops a cab: the posts and the cushions. Not up on a bridge: whoever drives below would run into them. */
export function walls(i, j) {
  const out = [], block = (o, u, v, long, wide) => { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => o.at(u + a * long, v + b * wide)); q.forEach((a, k) => out.push([...a, ...q[(k + 1) % 4]])); };
  for (const o of standing(GANTRIES, i, j)) if (o.up < 1) block(o, 0, -o.more[0] / 100, 0.2, 0.2), block(o, 0, o.more[1] / 100, 0.2, 0.2);
  for (const o of standing(NOSES, i, j)) if (o.up < 1) block(o, 1, 0, o.more[0] ? 1.2 : 0.15, o.more[0] ? 0.55 : 0.15);
  return out;
}

/** The steel: as `build` in grounds.js. */
export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  for (const o of standing(GANTRIES, i, j)) {
    const [left, right, panels] = o.more, y = H(o.x, o.z) + o.up, high = height(panels) / M, mid = LOW + high / 2, box = (u, v, h, ...size) => { const [x, z] = o.at(u, v); P.box([x - ox, y + h, z - oz], o.r, o.f, ...size); };
    const a = -left / 100, b = right / 100, chords = [mid - 0.5, mid + 0.5];
    for (const v of [a, b]) {
      const foot = o.up ? 0 : Math.min(0, H(...o.at(0, v)) - y) - 0.1;
      box(0, v, foot, 0.16, 0.16, mid + 0.85 - foot, PLAIN, STEEL), box(0, v, foot, 0.3, 0.3, 0.22 - foot, PLAIN, 0xb9b5aa);
    }
    for (const h of chords) box(0, (a + b) / 2, h - 0.08, (b - a) / 2, 0.08, 0.16, PLAIN, STEEL);
    for (let v = a + 1.1; v < b - 0.5; v += fine ? 1.1 : 2.2) box(0, v, chords[0], 0.04, 0.04, 1, PLAIN, STEEL);
    for (const [m, wide] of panels) box(-0.17, m / 100, LOW, wide / 200 - 0.02, THICK / 2 - 0.02, high, PLAIN, DARK);
  }
  for (const o of standing(NOSES, i, j)) {
    const y = H(o.x, o.z) + o.up + (o.up ? 0 : 0.03), box = (u, v, h, ...size) => { const [x, z] = o.at(u, v); P.box([x - ox, y + h, z - oz], o.r, o.f, ...size); };
    if (o.more[0]) {
      // a cushion in three parts, as high as a rail, and two posts for the board behind it
      for (let k = 0; k < 3; k++) box(0.25 + k * 0.76, 0, -0.1, 0.5 - 0.04 * (2 - k), 0.34, 0.95, PLAIN, k ? 0xd9b11c : 0xe3bb22), fine && box(0.63 + k * 0.76, 0, -0.1, 0.44, 0.04, 0.9, PLAIN, 0x2a2c2e);
      for (const v of [-0.85, 0.85]) box(6, v, -0.2, 0.045, 0.045, HIGH + 1.9, PLAIN, STEEL);
      box(6, 0, HIGH, 1.3, 0.03, 1.72, PLAIN, DARK);
    } else box(1, 0, -0.2, 0.05, 0.05, 1.9, PLAIN, STEEL), box(1, 0, 0.55, 0.3, 0.02, 1.1, PLAIN, DARK);
  }
  return { glows: [], spots: [] };
}

/** As `boards` in seafront.js. Headlights light them from afar (lit below 0). */
export function boards(i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [];
  const put = (o, u, v, y, key, w, h, hw, hh, lit, draw) => { const [x, z] = o.at(u, v); out.push({ key, w, h, draw, x: x - ox, y, z: z - oz, r: o.r, hw, hh, lit, gap: 0 }); };
  for (const o of standing(GANTRIES, i, j)) {
    const panels = o.more[2], h = height(panels), y = H(o.x, o.z) + o.up + LOW + h / M / 2;
    for (const [m, wide, lines, on] of panels) { const { w, beside } = size(wide, lines); put(o, -0.17 - THICK / 2, m / 100, y, `over ${JSON.stringify([wide, h, lines, on])}`, w, h, wide / 200, h / M / 2, 0.42, (g) => paintOver(g, w, h, lines, on, beside)); }
  }
  for (const o of standing(NOSES, i, j)) {
    const [room, left, right] = o.more, y = H(o.x, o.z) + o.up;
    if (!room) put(o, 0.96, 0, y + 1.1, 'nose', 48, 88, 0.3, 0.55, -12, (g) => chevrons(g, 48, 88));
    else put(o, -0.1, 0, y + 0.45, 'cushion', 72, 72, 0.42, 0.4, -12, (g) => chevrons(g, 72, 72)), put(o, 5.95, 0, y + HIGH + 0.86, `nose ${left[0]} ${right[0]}`, 256, 170, 1.3, 0.86, 0.3, (g) => paintNose(g, 256, 170, left, right));
  }
  return out;
}

/** Text that is no wider than it may be; returns how wide it is. */
function write(g, text, x, y, size, most, col, weight = 700) {
  (g.font = type('plain', size, weight)), (g.fillStyle = col), g.fillText(text, x, y, most);
  return Math.min(most, g.measureText(text).width);
}
/** An arrow about 0, 0 that points up, turned by a. */
function arrow(g, x, y, a, s = 1) {
  g.save(), g.translate(x, y), g.rotate(a), g.scale(s, s), g.beginPath();
  for (const [p, q] of [[0, -26], [20, -3], [7, -3], [7, 26], [-7, 26], [-7, -3], [-20, -3]]) g.lineTo(p, q);
  (g.fillStyle = WHITE), g.fill(), g.restore();
}
/** A board over the lanes, as they are in Greece: Greek in yellow, Latin in white, brown for sights. on: where the lanes are that it is for, in cm from its middle; or -1: straight on, 1: off to the right. */
function paintOver(g, W, H, lines, on, beside) {
  (g.fillStyle = WHITE), g.fillRect(0, 0, W, H), (g.fillStyle = BLUE), g.fillRect(EDGE, EDGE, W - 2 * EDGE, H - 2 * EDGE);
  let next = EDGE + (H - 2 * EDGE - ARROWS - lines.reduce((s, l) => s + row(l, beside), 0)) / 2;
  for (const [greek, latin, brown] of lines) {
    const y = next, high = row([greek], beside);
    next += high;
    if (brown) (g.fillStyle = WHITE), g.fillRect(14, y + 2, W - 28, high - 4), (g.fillStyle = BROWN), g.fillRect(17, y + 5, W - 34, high - 10);
    if (beside) {
      g.textAlign = 'left', (g.font = type('plain', 47));
      const a = Math.min(W * 0.58, g.measureText(greek).width), b = ((g.font = type('plain', 33, 500)), Math.min(W * 0.32, g.measureText(latin).width)), x = (W - a - b - 18) / 2;
      write(g, greek, x, y + ROW * 0.76, 47, W * 0.58, YELLOW), write(g, latin, x + a + 18, y + ROW * 0.76, 33, W * 0.32, WHITE, 500);
    } else (g.textAlign = 'center'), long(greek).forEach((word, k) => write(g, word, W / 2, y + 46 + k * MORE, 46, W - 36, YELLOW)), write(g, latin, W / 2, y + high - 14, 31, W - 36, WHITE, 500);
  }
  const y = H - EDGE - ARROWS / 2 - 2;
  if (on === -1) arrow(g, W / 2, y, 0, 1.15);
  else if (on === 1) arrow(g, W / 2, y, Math.PI / 4, 1.15);
  else for (const v of on) arrow(g, W / 2 + (v / 100) * M, y, Math.PI, 1.1);
}
/** What the board at a nose says: one place to each side. */
function paintNose(g, W, H, ...both) {
  (g.fillStyle = WHITE), g.fillRect(0, 0, W, H);
  both.forEach(([greek, latin, brown], k) => {
    const h = H / 2, y = k * h, x = k ? W - 38 : 38, s = k ? 1 : -1;
    (g.fillStyle = brown ? BROWN : BLUE), g.fillRect(5, y + (k ? 2 : 5), W - 10, h - 7);
    arrow(g, x, y + h / 2, (s * Math.PI) / 4, 1.05), (g.textAlign = k ? 'right' : 'left');
    write(g, greek, x - s * 34, y + 42, 35, W - 92, YELLOW), write(g, latin, x - s * 34, y + 70, 24, W - 92, WHITE, 500);
  });
}
/** Black on yellow, pointing up in the middle: pass on either side. */
function chevrons(g, W, H) {
  (g.fillStyle = '#e9bd1f'), g.fillRect(0, 0, W, H), (g.strokeStyle = BLACK), (g.lineWidth = W * 0.2);
  for (let y = -W * 0.1; y < H + W; y += W * 0.46) g.beginPath(), g.moveTo(-4, y + W / 2 + 4), g.lineTo(W / 2, y), g.lineTo(W + 4, y + W / 2 + 4), g.stroke();
}
