// Boards over the lanes, and what stands at the nose between two roads: a cushion with a board, or a small post. A city says in one of its `sites` (src/cities/<id>/ground.js) where they are and what they say:
// athens/delta.js, thessaloniki/airport.js. The numbers come from tools/delta-signs.mjs, which says what they mean.
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { type } from './letters.js';

const PLAIN = 0, STEEL = 0x9a9fa1, DARK = 0x6c7174;
const LOW = 5.4, THICK = 0.12; // metres: from the road to the lower edge of a board, and between its two sides
const M = 78, ROOM = 340, ROW = 62, TWO = 92, MORE = 46, ARROWS = 74, EDGE = 5; // pixels: to a metre of a board, how wide it is at least for Greek and Latin side by side, a place in one line and in two, each further word in Greek, the arrows under them, the white rim
const HIGH = 1.62, BACK = { 1: 6, 2: 2.2, 3: 5 }; // metres: from the ground to the lower edge of the board at a nose, and how far behind the nose it is, with a cushion before it and without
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
const size = (wide, lines, m, room) => {
  const w = Math.round((wide / 100) * m), beside = w > room;
  return { w, beside, h: 2 * EDGE + 16 + lines.reduce((s, l) => s + row(l, beside), 0) + ARROWS };
};
/** How high one place is: on a narrow board each word of it has a line of its own. */
const row = ([greek, latin], beside) => (beside ? ROW : (latin ? TWO : ROW) + MORE * (long(greek).length - 1));
const long = (greek) => (greek.length > 11 ? greek.replace(/\. /g, '.\u00a0').split(' ') : [greek]); // «Λ. Βουλιαγμένης» stays in one piece
/** Both boards of a gantry are as high as the higher one. */
const height = (panels, m, room) => Math.max(...panels.map(([, wide, lines]) => size(wide, lines, m, room).h));

/** The part of the city with these: `walls`, `build` and `boards` as in src/cities/athens/garden.js. m, room: M and ROOM of its boards; more pixels to a metre make a board less high.
    ground: the colour of the boards, green on motorways.
    A gantry may say after its panels which legs it has: 1 only the left one, 2 only the right one. */
export function overhead(GANTRIES, NOSES, m = M, room = ROOM, ground = BLUE) {
  const legs = ([left, right, , has = 3]) => [has & 1 && -left / 100, has & 2 && right / 100].filter((v) => v !== 0);
  /** What stops a cab: the posts and the cushions. Not up on a bridge: whoever drives below would run into them. */
  function walls(i, j) {
    const out = [], block = (o, u, v, long, wide) => { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => o.at(u + a * long, v + b * wide)); q.forEach((a, k) => out.push([...a, ...q[(k + 1) % 4]])); };
    for (const o of standing(GANTRIES, i, j)) if (o.up < 1) for (const v of legs(o.more)) block(o, 0, v, 0.2, 0.2);
    for (const o of standing(NOSES, i, j)) if (o.up < 1) o.more[0] === 2 ? block(o, BACK[2], 0, 0.1, 0.95) : o.more[0] === 3 ? block(o, 1, 0, 1, 0.75) : block(o, 1, 0, o.more[0] ? 1.2 : 0.15, o.more[0] ? 0.55 : 0.15);
    return out;
  }

  /** The steel: as `build` in grounds.js. */
  function build(P, i, j, H, fine) {
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    for (const o of standing(GANTRIES, i, j)) {
      const [left, right, panels] = o.more, y = H(o.x, o.z) + o.up, high = height(panels, m, room) / m, mid = LOW + high / 2, box = (u, v, h, ...size) => { const [x, z] = o.at(u, v); P.box([x - ox, y + h, z - oz], o.r, o.f, ...size); };
      const a = -left / 100, b = right / 100, chords = [mid - 0.5, mid + 0.5];
      for (const v of legs(o.more)) {
        const foot = o.up ? 0 : Math.min(0, H(...o.at(0, v)) - y) - 0.1;
        box(0, v, foot, 0.16, 0.16, mid + 0.85 - foot, PLAIN, STEEL), box(0, v, foot, 0.3, 0.3, 0.22 - foot, PLAIN, 0xb9b5aa);
      }
      for (const h of chords) box(0, (a + b) / 2, h - 0.08, (b - a) / 2, 0.08, 0.16, PLAIN, STEEL);
      for (let v = a + 1.1; v < b - 0.5; v += fine ? 1.1 : 2.2) box(0, v, chords[0], 0.04, 0.04, 1, PLAIN, STEEL);
      for (const [at, wide] of panels) box(-0.17, at / 100, LOW, wide / 200 - 0.02, THICK / 2 - 0.02, high, PLAIN, DARK);
    }
    for (const o of standing(NOSES, i, j)) {
      const y = H(o.x, o.z) + o.up + (o.up ? 0 : 0.03), box = (u, v, h, ...size) => { const [x, z] = o.at(u, v); P.box([x - ox, y + h, z - oz], o.r, o.f, ...size); };
      if (o.more[0] === 3) {
        // at an exit of a motorway: a drum, a little narrower to the front, and the board on two posts behind it
        for (const [u, v, l, h] of [[0.28, 0.5, 0.28, 1], [0.8, 0.68, 0.3, 1.05], [1.45, 0.74, 0.4, 1.05]]) box(u, 0, -0.1, v, l, h + 0.1, PLAIN, 0x1d5c3c);
        fine && box(0.8, 0, 1.05, 0.6, 0.5, 0.06, PLAIN, 0xe8e8e4);
        if (o.more[1]) { for (const v of [-0.7, 0.7]) box(BACK[3], v, -0.2, 0.045, 0.045, HIGH + 1.5, PLAIN, STEEL); box(BACK[3], 0, HIGH, 1.05, 0.03, 1.3, PLAIN, DARK); }
      } else if (o.more[0]) {
        // a cushion in three parts, as high as a rail, where people come fast, and two posts for the board behind it
        for (let k = 0; k < 3 && o.more[0] === 1; k++) box(0.25 + k * 0.76, 0, -0.1, 0.5 - 0.04 * (2 - k), 0.34, 0.95, PLAIN, k ? 0xd9b11c : 0xe3bb22), fine && box(0.63 + k * 0.76, 0, -0.1, 0.44, 0.04, 0.9, PLAIN, 0x2a2c2e);
        for (const v of [-0.85, 0.85]) box(BACK[o.more[0]], v, -0.2, 0.045, 0.045, HIGH + 1.9, PLAIN, STEEL);
        box(BACK[o.more[0]], 0, HIGH, 1.3, 0.03, 1.72, PLAIN, DARK);
      } else box(1, 0, -0.2, 0.05, 0.05, 1.9, PLAIN, STEEL), box(1, 0, 0.55, 0.3, 0.02, 1.1, PLAIN, DARK);
    }
    return { glows: [], spots: [] };
  }

  /** As `boards` in seafront.js. Headlights light them from afar (lit below 0). */
  function boards(i, j, H) {
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [];
    const put = (o, u, v, y, key, w, h, hw, hh, lit, draw) => { const [x, z] = o.at(u, v); out.push({ key, w, h, draw, x: x - ox, y, z: z - oz, r: o.r, hw, hh, lit, gap: 0 }); };
    for (const o of standing(GANTRIES, i, j)) {
      const panels = o.more[2], h = height(panels, m, room), y = H(o.x, o.z) + o.up + LOW + h / m / 2;
      for (const [at, wide, lines, on] of panels) { const { w, beside } = size(wide, lines, m, room); put(o, -0.17 - THICK / 2, at / 100, y, `over ${JSON.stringify([wide, h, lines, on])}${ground === BLUE ? '' : ground}`, w, h, wide / 200, h / m / 2, 0.42, (g) => paintOver(g, w, h, lines, on, beside, m, ground)); }
    }
    for (const o of standing(NOSES, i, j)) {
      const [room, left, right] = o.more, y = H(o.x, o.z) + o.up;
      if (room === 3) {
        put(o, -0.02, 0, y + 0.5, 'drum', 96, 96, 0.5, 0.48, -12, (g) => wedge(g, 96, 96));
        left && put(o, BACK[3] - 0.05, 0, y + HIGH + 0.65, `exit ${left}`, 210, 130, 1.05, 0.65, 0.34, (g) => paintExit(g, 210, 130, left));
      } else if (!room) put(o, 0.96, 0, y + 1.1, 'nose', 48, 88, 0.3, 0.55, -12, (g) => chevrons(g, 48, 88));
      else room === 1 && put(o, -0.1, 0, y + 0.45, 'cushion', 72, 72, 0.42, 0.4, -12, (g) => chevrons(g, 72, 72)), put(o, BACK[room] - 0.05, 0, y + HIGH + 0.86, `nose ${left[0]} ${right[0]}`, 256, 170, 1.3, 0.86, 0.3, (g) => paintNose(g, 256, 170, left, right));
    }
    return out;
  }
  return { walls, build, boards };
}

/** Text that is no wider than it may be; returns how wide it is. */
export function write(g, text, x, y, size, most, col, weight = 700) {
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
function paintOver(g, W, H, lines, on, beside, m, ground) {
  (g.fillStyle = WHITE), g.fillRect(0, 0, W, H), (g.fillStyle = ground), g.fillRect(EDGE, EDGE, W - 2 * EDGE, H - 2 * EDGE);
  let next = EDGE + (H - 2 * EDGE - ARROWS - lines.reduce((s, l) => s + row(l, beside), 0)) / 2;
  for (const [greek, latin, brown] of lines) {
    const y = next, high = row([greek, latin], beside);
    next += high;
    if (brown) (g.fillStyle = WHITE), g.fillRect(14, y + 2, W - 28, high - 4), (g.fillStyle = BROWN), g.fillRect(17, y + 5, W - 34, high - 10);
    if (beside) {
      g.textAlign = 'left', (g.font = type('plain', 47));
      const a = Math.min(W * 0.58, g.measureText(greek).width), b = latin ? ((g.font = type('plain', 33, 500)), Math.min(W * 0.32, g.measureText(latin).width)) : -18, x = (W - a - b - 18) / 2;
      write(g, greek, x, y + ROW * 0.76, 47, W * 0.58, YELLOW), latin && write(g, latin, x + a + 18, y + ROW * 0.76, 33, W * 0.32, WHITE, 500);
    } else (g.textAlign = 'center'), long(greek).forEach((word, k) => write(g, word, W / 2, y + 46 + k * MORE, 46, W - 36, YELLOW)), latin && write(g, latin, W / 2, y + high - 14, 31, W - 36, WHITE, 500);
  }
  const y = H - EDGE - ARROWS / 2 - 2;
  if (on === -1) arrow(g, W / 2, y, 0, 1.15);
  else if (on === 1) arrow(g, W / 2, y, Math.PI / 4, 1.15);
  else for (const v of on) arrow(g, W / 2 + (v / 100) * m, y, Math.PI, 1.1);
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
/** The board at an exit of a motorway, with the arrow to its side. */
function paintExit(g, W, H, side) {
  (g.fillStyle = WHITE), g.fillRect(0, 0, W, H), (g.fillStyle = '#0a5a34'), g.fillRect(5, 5, W - 10, H - 10);
  const x = W / 2 - side * 22;
  (g.textAlign = 'center'), write(g, 'ΕΞΟΔΟΣ', x, 58, 36, W - 76, YELLOW), write(g, 'EXIT', x, 100, 32, W - 76, WHITE, 500), arrow(g, W / 2 + side * (W / 2 - 34), H / 2, (side * Math.PI) / 4, 1.15);
}
/** White on green, as on the drums of Αττική Οδός: pass on either side. */
function wedge(g, W, H) {
  (g.fillStyle = '#0f6a3f'), g.fillRect(0, 0, W, H), (g.fillStyle = WHITE), g.beginPath(), g.moveTo(W / 2, H * 0.08);
  for (const [x, y] of [[0.94, 0.9], [0.66, 0.9], [0.5, 0.5], [0.34, 0.9], [0.06, 0.9]]) g.lineTo(W * x, H * y);
  g.fill();
}
/** Black on yellow, pointing up in the middle: pass on either side. */
function chevrons(g, W, H) {
  (g.fillStyle = '#e9bd1f'), g.fillRect(0, 0, W, H), (g.strokeStyle = BLACK), (g.lineWidth = W * 0.2);
  for (let y = -W * 0.1; y < H + W; y += W * 0.46) g.beginPath(), g.moveTo(-4, y + W / 2 + 4), g.lineTo(W / 2, y), g.lineTo(W + 4, y + W / 2 + 4), g.stroke();
}
