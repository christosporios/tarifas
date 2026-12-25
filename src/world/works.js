// The building sites of metro line 4 (15 stations, begun in 2021): hoardings round the squares and corners that the works have taken, gantry cranes, drilling rigs and silos behind them, and boards that say
// which station it will be and when it opens. That day moves back by a month every day. The worker lays all this over the pieces of the map, as airfield.js does. Where things stand is
// worked out by tools/works.mjs; the tower cranes are landmarks (tools/more.mjs).
import { CHUNK, X0, Z0, inRing as inside, rnd } from '../../tools/geo.mjs';
import { HUTS as AIR_HUTS, BIG_HEAP as AIR_HEAP, SIZE as AIR, shapes, split, thing } from './sites.js';
import { type } from './letters.js';
import { spray } from './quarters.js';
import { GROUND } from '#ground';

const { BOARDS, LINES, NAMES, RINGS, SPRAYS, THINGS } = GROUND.works;

const Q = 1 / 50, KERB = 0.14, HIGH = 2.5;
const SHEET = 0xdcdedb, ORANGE = 0xdf7a1c, CONCRETE = 0xaaa79f, BACK = 0x8d9294, POST = 0xc3c6c4, YELLOW = 0xe0a81c, DARK = 0x2a2e31, STEEL = 0x8f9496;
export const [GANTRY, SILOS, RIG, HUTS, BIG_HEAP] = [0, 1, 2, 3, 4];
/** Half as long and half as wide as each is. */
export const SIZE = [[2.7, 7.6], [4.2, 1.4], [5.2, 1.7], AIR[AIR_HUTS], AIR[AIR_HEAP]];

const here = (x, z, ox, oz) => x >= ox && x < ox + CHUNK && z >= oz && z < oz + CHUNK;
const rings = RINGS.map((r) => ({ r, b: r.reduce((b, v, k) => { b[k % 2] = Math.min(b[k % 2], v), b[2 + (k % 2)] = Math.max(b[2 + (k % 2)], v); return b; }, [1e9, 1e9, -1e9, -1e9]) }));
const meets = (b, ox, oz) => b[0] < ox + CHUNK && b[2] > ox && b[1] < oz + CHUNK && b[3] > oz;

/** Changes a piece of the map as it comes in: what stood where the hoardings are now is gone. */
export function tend(c, i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, own = rings.filter(({ b }) => meets(b, ox, oz));
  if (own.length) for (const name of ['stuff', 'trees', 'lamps']) if (c.s[name]) c.s[name] = c.s[name].filter((_, k, S) => !own.some(({ r }) => inside(r, ox + S[k - (k % 4)] * Q, oz + S[k - (k % 4) + 1] * Q)));
}

/** The stretches of hoarding whose middle is in this piece. */
function stretches(i, j, f) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  for (const [kind, ...line] of LINES) split(line, (a, e, ux, uz) => { if (here((a[0] + e[0]) / 2, (a[1] + e[1]) / 2, ox, oz)) f(kind, a, e, ux, uz); });
}
/** What stops a cab: [ax, az, bx, bz]. */
export function walls(i, j) {
  const out = [];
  stretches(i, j, (kind, a, e) => out.push([...a, ...e]));
  return out;
}

/** Draws them, into the mesh of the houses. quad: as in chunk.worker.js. */
export function draw(i, j, H, fine, quad) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  stretches(i, j, (kind, a, e, ux, uz) => {
    // the street is on the left of who walks from a to e
    const ya = H(...a) + KERB, ye = H(...e) + KERB, n = [uz, 0, -ux], at = (t, y, o) => [a[0] + (e[0] - a[0]) * t + n[0] * o, ya + (ye - ya) * t + y, a[1] + (e[1] - a[1]) * t + n[2] * o], long = Math.hypot(e[0] - a[0], e[1] - a[1]);
    const front = (o, y0, y1, col, s = 0, t = 1, lean = 0) => quad(at(t, y0, o), at(s, y0, o), at(s, y1, o - lean), at(t, y1, o - lean), lean ? [n[0] * 0.8, 0.6, n[2] * 0.8] : n, col);
    quad(at(0, -0.4, -0.02), at(1, -0.4, -0.02), at(1, HIGH, -0.02), at(0, HIGH, -0.02), [-n[0], 0, -n[2]], BACK);
    if (kind) {
      // two leaves of sheet metal in a frame
      front(0.03, -0.4, HIGH, STEEL), front(0.06, 0.1, HIGH - 0.12, 0x5d6a72, 0.03, 0.49), front(0.06, 0.1, HIGH - 0.12, 0x5d6a72, 0.51, 0.97);
      return;
    }
    front(0.03, 0.3, HIGH, SHEET), front(0.05, HIGH - 0.42, HIGH - 0.02, ORANGE), front(0.22, -0.4, 0.42, CONCRETE), front(0.22, 0.42, 0.6, CONCRETE, 0, 1, 0.19);
    if (fine) for (let k = 0, m = Math.max(1, Math.round(long / 2.4)); k < m; k++) front(0.075, 0.55, HIGH + 0.04, POST, (k + 0.5) / m - 0.035 / long, (k + 0.5) / m + 0.035 / long);
  });
  for (const [sort, x, z, h] of THINGS) if (here(x, z, ox, oz)) tall(sort, x, H(x, z) + KERB, z, h / 100, rnd(x, z, 8), fine, quad);
}
function tall(sort, x, y, z, h, q, fine, quad) {
  if (sort === HUTS || sort === BIG_HEAP) return thing(sort === HUTS ? AIR_HUTS : AIR_HEAP, x, y, z, h, q, fine, quad);
  const { at, turn, box } = shapes(x, y, z, h, quad);
  if (sort === GANTRY) {
    // two frames on rails, and a bridge across
    for (const v of [-7, 7]) {
      box(-2.7, 2.7, v - 0.3, v + 0.3, 0.1, 0.6, DARK), box(-1.3, 1.3, v - 0.2, v + 0.2, 5, 5.35, YELLOW);
      for (const u of [-1.6, 1.6]) box(u - 0.2, u + 0.2, v - 0.2, v + 0.2, 0.6, 8.7, YELLOW);
    }
    for (const u of [-1.6, 1.6]) box(u - 0.28, u + 0.28, -9.2, 9.2, 8.7, 9.7, YELLOW, 0xc9951a);
    const v = -4 + 8 * q;
    box(-2.1, 2.1, v - 1, v + 1, 9.7, 10.5, 0xb4402e), box(-0.05, 0.05, v - 0.05, v + 0.05, 5.2, 9.7, DARK), box(-0.35, 0.35, v - 0.25, v + 0.25, 4.6, 5.2, 0xb4402e), box(1.2, 2.6, 5.2, 6.6, 6.6, 8.5, 0xeceae2, YELLOW);
  } else if (sort === SILOS) {
    const n = fine ? 10 : 7, R = 1.3, p = Array.from({ length: n }, (_, k) => [Math.cos((k / n) * 6.2832), Math.sin((k / n) * 6.2832)]);
    // what they stand on is behind the hoarding: phones leave it out
    for (const [k, u] of [-2.8, 0, 2.8].entries()) {
      const col = q < 0.5 ? 0xe4e6e3 : k === 1 ? 0x3f6f9a : 0xe4e6e3;
      for (let e = 0; e < n; e++) {
        const [a, b] = [p[e], p[(e + 1) % n]], m = turn((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), g = (c, r, up) => at(u + c[0] * r, c[1] * r, up);
        quad(g(b, R, 2.4), g(a, R, 2.4), g(a, R, 8.2), g(b, R, 8.2), m, col), quad(g(b, R, 8.2), g(a, R, 8.2), g(a, 0.25, 9), g(b, 0.25, 9), [m[0] * 0.55, 0.83, m[2] * 0.55], col);
        if (fine) quad(g(b, 0.25, 1), g(a, 0.25, 1), g(a, R, 2.4), g(b, R, 2.4), [m[0] * 0.7, -0.7, m[2] * 0.7], STEEL);
      }
      if (fine) for (const s of [-0.95, 0.95]) for (const v of [-0.95, 0.95]) box(u + s - 0.08, u + s + 0.08, v - 0.08, v + 0.08, 0, 2.8, STEEL);
    }
    if (fine) box(-3.9, 3.9, -0.06, 0.06, 9, 9.1, YELLOW), box(-3.9, 3.9, 0.5, 0.56, 8.9, 9.6, YELLOW);
  } else {
    // a drill on tracks: what one sees over the hoarding is its mast
    for (const v of [-1.5, 0.9]) box(-3, 2, v, v + 0.6, 0, 1, DARK);
    box(-3.4, 1.4, -1.4, 1.4, 1.1, 2.9, 0xb4402e, 0x8f3324), box(0.2, 1.8, -1.4, -0.3, 1.5, 3.5, DARK, 0xeceae2);
    box(3, 3.7, -0.4, 0.4, 0.6, 17, 0xe6e3da), box(3.8, 4.15, -0.17, 0.17, 1.5, 15.4, DARK), box(3.7, 4.7, -0.6, 0.6, 5 + 5 * q, 6.6 + 5 * q, YELLOW), box(2.7, 4.5, -0.5, 0.5, 17, 17.7, 0xb4402e), box(3.55, 4.4, -0.55, 0.55, 0, 1.4, 0x55524c);
    box(-0.6, 3.1, -0.15, 0.15, 2.7, 3.1, 0xb4402e, 0xb4402e, 5.6);
  }
}

/** What is printed on the hoardings: a promise, and what is left of it. The first only where there was a square. */
const WORDS = [
  ['ΕΞΟΔΟΣ ΠΡΟΣ ΠΛΑΤΕΙΑ', 'ΟΤΑΝ ΞΑΝΑΓΙΝΕΙ'], ['ΤΟ ΜΕΤΡΟ ΕΡΧΕΤΑΙ', 'ΕΩΣ ΤΟΤΕ, ΤΑΞΙ'], ['ΒΡΕΘΗΚΑΝ ΑΡΧΑΙΑ', 'Η ΠΡΩΤΗ ΜΕΛΕΤΗ'], ['ΠΡΟΣΟΧΗ ΣΤΟ ΚΕΝΟ', '28 ΜΕΤΡΑ'],
  ['ΓΟΥΔΗ - ΚΥΨΕΛΗ ΣΕ 13 ΛΕΠΤΑ', 'ΚΑΙ ΔΕΚΑ ΧΡΟΝΙΑ'], ['Ο ΜΕΤΡΟΠΟΝΤΙΚΑΣ', 'ΕΠΕΣΕ ΣΕ ΚΙΝΗΣΗ'], ['ΕΠΟΜΕΝΟΣ ΣΤΑΘΜΟΣ', 'Η ΕΠΟΜΕΝΗ ΓΕΝΙΑ'],
];
const MONTHS = ['ΙΑΝ', 'ΦΕΒ', 'ΜΑΡ', 'ΑΠΡ', 'ΜΑΪ', 'ΙΟΥΝ', 'ΙΟΥΛ', 'ΑΥΓ', 'ΣΕΠ', 'ΟΚΤ', 'ΝΟΕ', 'ΔΕΚ'];
/** What was promised at first, yesterday, and today. At Christmas of 2026 it was September 2032; since then it is a month later every day. */
export function opening(now = Date.now()) {
  const day = Math.max(0, Math.floor((now + 2 * 36e5) / 864e5) - 20812), month = (n) => `${MONTHS[n % 12]} ${Math.floor(n / 12)}`;
  return ['ΙΟΥΝ 2029', month(2032 * 12 + 8 + day), month(2032 * 12 + 9 + day)];
}
/** As `boards` in seafront.js. */
export function boards(i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  return BOARDS.filter(([, x, z]) => here(x, z, ox, oz)).map(([k, x, z, h]) => {
    const n = [Math.cos(h / 1000), Math.sin(h / 1000)], [w, high, hw, hh, up, draw] = k > 99 ? [512, 256, 2.6, 1.3, 1.95, (g) => station(g, NAMES[k - 100])] : k === 99 ? [256, 128, 1.3, 0.65, 1.35, warning] : [512, 128, 3.4, 0.72, 1.32, (g) => promise(g, ...WORDS[k])];
    return { key: `works${k}`, w, h: high, draw, x: x - ox + n[0] * 0.13, y: H(x, z) + KERB + up, z: z - oz + n[1] * 0.13, r: [n[1], -n[0]], hw, hh, lit: k > 99 ? 0.3 : 0.12, gap: 0 };
  });
}
/** What others have written on the hoardings, and the light in front of the boards at night. As `build` in yards.js. */
export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, glows = [];
  for (const [k, x, z, h] of SPRAYS) if (here(x, z, ox, oz)) {
    const n = [Math.cos(h / 1000), 0, Math.sin(h / 1000)], w = 2.4 + 0.3 * rnd(x, z, 9), up = 0.75 + 0.35 * rnd(x, z, 10), at = (u, y) => { const q = [x + n[2] * u, z - n[0] * u]; return [q[0] - ox + n[0] * 0.09, H(...q) + KERB + up + y, q[1] - oz + n[2] * 0.09]; };
    spray(P, fine, k, [at(-w, 0), at(w, 0), at(w, w * 0.32), at(-w, w * 0.32)], n, rnd(x, z, 11));
  }
  for (const [k, x, z, h] of BOARDS) if (k > 98 && here(x, z, ox, oz)) glows.push(x + Math.cos(h / 1000) * 1.6 - ox, H(x, z) + KERB, z + Math.sin(h / 1000) * 1.6 - oz, 4.2, 4.4, 3.4, 2.1);
  return { glows, spots: [] };
}
/** Is a place behind the hoardings, or within m metres of them? */
export const taken = (x, z, m = 0) => rings.some(({ r, b }) => x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m && (inside(r, x, z) || (m > 0 && edge(r, x, z) < m)));
function edge(r, x, z) {
  let d = 1e9;
  for (let k = 0; k < r.length; k += 2) { const [ax, az, bx, bz] = [r[k], r[k + 1], r[(k + 2) % r.length], r[(k + 3) % r.length]], vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1))); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); }
  return d;
}
const plate = (g, w, h, col) => ((g.fillStyle = col), g.fillRect(0, 0, w, h), (g.textAlign = 'center'), (g.textBaseline = 'alphabetic'));
function promise(g, a, b) {
  plate(g, 512, 128, '#f3f1ea'), (g.fillStyle = '#df7a1c'), g.fillRect(0, 0, 14, 128), (g.fillStyle = '#22282c');
  (g.font = type('plain', 48)), g.fillText(a, 263, 60, 472), (g.font = type('plain', 33, 500)), g.fillText(b, 263, 104, 472);
}
function warning(g) {
  plate(g, 256, 128, '#e8b01e'), (g.fillStyle = '#17181a'), (g.font = type('plain', 44)), g.fillText('ΠΡΟΣΟΧΗ', 128, 60, 220), (g.font = type('plain', 25, 500)), g.fillText('ΕΞΟΔΟΣ ΦΟΡΤΗΓΩΝ', 128, 102, 220);
}
/** Which station it will be, and since when it was to be open: every date is struck out but the last, which somebody pasted over it. */
function station(g, name) {
  const [first, before, today] = opening();
  plate(g, 512, 256, '#f3f1ea'), (g.fillStyle = '#df7a1c'), g.fillRect(0, 0, 512, 62), (g.fillStyle = '#fff'), (g.textAlign = 'left');
  (g.font = type('plain', 34)), g.fillText('ΜΕΤΡΟ', 22, 43), (g.textAlign = 'right'), g.fillText('ΓΡΑΜΜΗ 4', 490, 43);
  (g.fillStyle = '#22282c'), (g.textAlign = 'center'), (g.font = type('plain', 62)), g.fillText(name, 256, 132, 470);
  (g.textAlign = 'left'), (g.font = type('plain', 27, 500)), g.fillText('ΑΝΟΙΓΕΙ', 22, 178);
  (g.font = type('plain', 29)), (g.strokeStyle = '#c4261c'), (g.lineWidth = 5);
  for (const [k, d] of [first, before].entries()) { const y = 178 + k * 46, x = k ? 22 : 150, w = Math.min(150, g.measureText(d).width); g.fillText(d, x, y + (k ? 4 : 0), 150), g.beginPath(), g.moveTo(x - 6, y - 4), g.lineTo(x + w + 6, y - 15), g.stroke(); }
  g.save(), g.translate(384, 204), g.rotate(-0.05), (g.fillStyle = '#ffe9a0'), g.fillRect(-112, -40, 224, 78), (g.fillStyle = '#1c2f7a'), (g.textAlign = 'center'), (g.font = type('comic', 42)), g.fillText(today, 0, 15, 208), g.restore();
}
