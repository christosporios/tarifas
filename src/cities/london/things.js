// What stands on the pavements of London: the signs of the Underground, red post boxes and red telephone boxes. One of the `sites` in ground.js; where they are: things-map.js.
// The sign is ours. The ring with a bar across it, its lettering and the map of the lines belong to Transport for London, and none of it is here.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { PHONES, POSTS, STATIONS } from './things-map.js';

const KERB = 0.14, PLAIN = 0, RED = 0xb01217, DARK = 0x17181a, IRON = 0x2a2d30, SANS = '"Helvetica Neue", Arial, sans-serif';
const place = ([x, z, a, name]) => ({ x, z, name, f: [Math.cos(a / 1000), Math.sin(a / 1000)], r: [-Math.sin(a / 1000), Math.cos(a / 1000)] });
const ALL = { station: STATIONS.map(place), post: POSTS.map(place), phone: PHONES.map(place) }, WIDE = { station: 0.12, post: 0.24, phone: 0.46 };
const standing = (kind, i, j) => { const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK; return ALL[kind].filter(({ x, z }) => x >= ox && x < ox + CHUNK && z >= oz && z < oz + CHUNK).map((o) => ({ ...o, ox, oz })); };

/** The four sides of something: which way is right for who looks at it, and which way it faces. */
const four = ({ f, r }) => { const no = (v) => [-v[0], -v[1]]; return [[no(r), f], [r, no(f)], [f, r], [no(f), no(r)]]; };

/** What a car runs into. */
export const walls = (i, j) => Object.keys(ALL).flatMap((kind) => standing(kind, i, j).flatMap(({ x, z, f, r }) => { const w = WIDE[kind]; return [f, r].map(([a, b]) => [x - a * w, z - b * w, x + a * w, z + b * w]); }));

export function build(P, i, j, H, fine) {
  const spots = [], glows = [], base = ({ x, z, ox, oz }, kind) => (spots.push(x, z, WIDE[kind] + 0.25), [x - ox, H(x, z) + KERB, z - oz]);
  for (const o of standing('station', i, j)) {
    const [x, y, z] = base(o, 'station');
    P.box([x, y - 0.1, z], o.r, o.f, 0.05, 0.05, 2.42, PLAIN, IRON), P.box([x, y - 0.05, z], o.r, o.f, 0.1, 0.1, 0.35, PLAIN, IRON);
P.box([x, y + 2.3, z], o.r, o.f, 0.69, 0.05, 0.3, PLAIN, 0x14306e);
    // the mouth of a tunnel over the plate with the name: red, and white inside
    const S = fine ? 14 : 7, ring = (r) => Array.from({ length: S + 1 }, (_, k) => [-Math.cos((k / S) * Math.PI) * r, 3.02 + Math.sin((k / S) * Math.PI) * r]), outer = [[-0.6, 2.6], ...ring(0.6), [0.6, 2.6]], inner = [[-0.415, 2.6], ...ring(0.415), [0.415, 2.6]];
    for (const [r, n] of four(o).slice(0, 2)) {
      const at = ([u, v], d) => [x + r[0] * u + n[0] * d, y + v, z + r[1] * u + n[1] * d], nor = [n[0], 0, n[1]];
      for (let k = 0; k + 1 < outer.length; k++) {
        P.quad(at(inner[k], 0.045), at(inner[k + 1], 0.045), at(outer[k + 1], 0.045), at(outer[k], 0.045), nor, PLAIN, 0xc8201c);
        const [a, b] = [inner[k], inner[k + 1]]; // the white: down from each piece of the curve
        if (Math.abs(a[0] - b[0]) > 0.01) P.quad(at([a[0], 2.6], 0.03), at([b[0], 2.6], 0.03), at(b, 0.03), at(a, 0.03), nor, PLAIN, 0xf4f2ec);
      }
    }
    for (let k = 0; k + 1 < outer.length; k++) { // its edge
      const [a, b] = [outer[k], outer[k + 1]], at = ([u, v], d) => [x + o.r[0] * u + o.f[0] * d, y + v, z + o.r[1] * u + o.f[1] * d], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nu = -(b[1] - a[1]) / l, nv = (b[0] - a[0]) / l;
      P.quad(at(a, -0.045), at(b, -0.045), at(b, 0.045), at(a, 0.045), [o.r[0] * nu, nv, o.r[1] * nu], PLAIN, 0xa81a17);
    }
    glows.push(x, y + 2.2, z, 2.4, 1.2, 1.35, 1.7);
  }
  for (const o of standing('post', i, j)) {
    // a pillar with eight sides, under a cap that stands out a little
    const [x, y, z] = base(o, 'post'), n = fine ? 12 : 6;
    for (const [y0, y1, a, b, col] of [[-0.05, 0.2, 0.24, 0.24, DARK], [0.2, 1.36, 0.22, 0.22, RED], [1.36, 1.46, 0.265, 0.265, RED], [1.46, 1.6, 0.25, 0.09, RED]]) for (let k = 0; k < n; k++) {
      const at = (q) => [Math.cos((q / n) * 2 * Math.PI), Math.sin((q / n) * 2 * Math.PI)], [p, q] = [at(k), at(k + 1)], up = (a - b) / (y1 - y0), l = Math.hypot(1, up), nor = (v) => [v[0] / l, up / l, v[1] / l], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      P.quad([x + q[0] * a, y + y0, z + q[1] * a], [x + p[0] * a, y + y0, z + p[1] * a], [x + p[0] * b, y + y1, z + p[1] * b], [x + q[0] * b, y + y1, z + q[1] * b], nor(m), PLAIN, col), P.bend(nor(q), nor(p));
    }
    P.quad([x - 0.09, y + 1.6, z + 0.09], [x + 0.09, y + 1.6, z + 0.09], [x + 0.09, y + 1.6, z - 0.09], [x - 0.09, y + 1.6, z - 0.09], [0, 1, 0], PLAIN, RED);
    P.quad([x + 0.265, y + 1.462, z - 0.265], [x - 0.265, y + 1.462, z - 0.265], [x - 0.265, y + 1.462, z + 0.265], [x + 0.265, y + 1.462, z + 0.265], [0, 1, 0], PLAIN, RED);
  }
  for (const o of standing('phone', i, j)) {
    const [x, y, z] = base(o, 'phone');
    P.box([x, y - 0.1, z], o.r, o.f, 0.46, 0.46, 0.2, PLAIN, 0x55575a), P.box([x, y + 0.1, z], o.r, o.f, 0.43, 0.43, 2.22, PLAIN, RED);
    P.box([x, y + 2.32, z], o.r, o.f, 0.48, 0.48, 0.09, PLAIN, RED), P.box([x, y + 2.41, z], o.r, o.f, 0.4, 0.4, 0.1, PLAIN, RED), P.box([x, y + 2.51, z], o.r, o.f, 0.25, 0.25, 0.06, PLAIN, RED);
    glows.push(x, y + 1.6, z, 2, 1.5, 1.4, 1.1);
  }
  return { glows, spots };
}

/** As `boards` in ../volos/seafront.js: pictures with their middle at x, y, z of the piece. */
export function boards(i, j, H) {
  const out = [], at = ({ x, z, ox, oz }, [a, b], out_, y) => ({ x: x - ox + a * out_, y: H(x, z) + KERB + y, z: z - oz + b * out_ });
  for (const o of standing('station', i, j)) for (const [r, n] of four(o).slice(0, 2)) {
    out.push({ ...at(o, n, 0.056, 2.45), key: `tube ${o.name}`, w: 270, h: 56, r, hw: 0.68, hh: 0.141, gap: 0, lit: 0.9, draw: (g) => sign(g, o.name) });
    out.push({ ...at(o, n, 0.036, 2.94), key: 'tube train', w: 100, h: 126, r, hw: 0.25, hh: 0.315, gap: 0, lit: 0.9, draw: train });
  }
  for (const o of standing('post', i, j)) out.push({ ...at(o, o.r.map((v) => -v), 0.226, 0.98), key: 'post', w: 40, h: 56, r: o.f.map((v) => -v), hw: 0.12, hh: 0.17, gap: 0, lit: 0, draw: letters });
  for (const o of standing('phone', i, j)) for (const [r, n] of four(o)) out.push({ ...at(o, n, 0.434, 1.22), key: 'phone', w: 96, h: 248, r, hw: 0.42, hh: 1.09, gap: 0, lit: 0.12, draw: phone });
  return out;
}

const fill = (g, c, x, y, w, h) => ((g.fillStyle = c), g.fillRect(x, y, w, h));
const words = (g, s, x, y, size, c, wide, weight = 700) => ((g.fillStyle = c), (g.textAlign = 'center'), (g.font = `${weight} ${size}px ${SANS}`), g.fillText(s, x, y, wide));
/** The name of the station. */
function sign(g, name) {
  fill(g, '#14306e', 0, 0, 270, 56), words(g, name, 135, 39, 31, '#f4f3ee', 250);
}
/** The front of a train that comes out of the tunnel. */
function train(g) {
  fill(g, '#f4f2ec', 0, 0, 100, 126);
  (g.fillStyle = g.strokeStyle = '#14306e'), g.beginPath(), g.roundRect(4, 4, 92, 102, [32, 32, 8, 8]), g.fill();
  (g.fillStyle = '#f4f2ec'), g.beginPath(), g.roundRect(16, 26, 68, 36, 8), g.fill();
  for (const x of [22, 78]) g.beginPath(), g.arc(x, 84, 7, 0, 7), g.fill();
  g.lineWidth = 6;
  for (const k of [-1, 1]) g.beginPath(), g.moveTo(50 + k * 26, 106), g.lineTo(50 + k * 38, 124), g.stroke();
}
function letters(g) {
  fill(g, '#b01217', 0, 0, 40, 56), fill(g, '#0b0b0c', 4, 5, 32, 7), fill(g, '#f1efe6', 9, 20, 22, 28);
  for (let y = 25; y < 45; y += 5) fill(g, '#5b5d60', 12, y, 16, 2);
}
function phone(g) {
  fill(g, '#b01217', 0, 0, 96, 248), fill(g, '#f1efe2', 10, 8, 76, 18), words(g, 'TELEPHONE', 48, 22, 13, '#17181a', 72);
  fill(g, '#8c0d12', 10, 34, 76, 206), fill(g, '#b01217', 12, 36, 72, 202);
  for (let k = 0; k < 8; k++) for (const [x, w] of [[16, 11], [30, 36], [69, 11]]) fill(g, k % 3 ? '#aeb9b8' : '#c3cbc8', x, 41 + k * 21, w, 17);
}
