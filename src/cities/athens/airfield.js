// The old airport at Ελληνικό, where the map knows only of streets in an empty field: earth instead of lawns, tracks for lorries instead of streets with pavements, what is left of a runway, hoardings
// and gates along the streets, and huts, heaps and machines among the houses that are being built (tools/elliniko.mjs). The worker lays it over the pieces of the map, as grounds.js does.
// airfield-plan.js is drawn by hand, airfield-map.js is worked out from it by tools/airfield.mjs.
import { CHUNK, X0, Z0, rnd } from '../../../tools/geo.mjs';
import { lay, put } from '../../world/grounds.js';
import { type } from '../../world/letters.js';
import { along, frame, SIZE, split, thing } from '../../world/sites.js';
import { FIELDS, LAWNS, RUNWAY, SITE, TRACK, inside } from './airfield-plan.js';
import { BOARDS, LINES, ROADS, THINGS, TREES } from './airfield-map.js';

const Q = 1 / 50, KERB = 0.14, hyp = Math.hypot;
const ASPHALT = 0, WALK = 1, GRASS = 3, WHITE = 0, YELLOW = 1; // layers of the ground, and paints
const PINE = 2, CYPRESS = 3, PLANE = 5, BUSH = 6, THICKET = 7; // sorts of trees, as in grounds.js
const bound = (r) => { const b = [1e9, 1e9, -1e9, -1e9]; r.forEach((v, k) => { b[k % 2] = Math.min(b[k % 2], v), b[2 + (k % 2)] = Math.max(b[2 + (k % 2)], v); }); return b; };
const meets = (b, ox, oz, m = 0) => b[0] < ox + CHUNK + m && b[2] > ox - m && b[1] < oz + CHUNK + m && b[3] > oz - m;
const here = (x, z, ox, oz) => x >= ox && x < ox + CHUNK && z >= oz && z < oz + CHUNK;
const AREA = SITE.map(bound).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
const roads = ROADS.map(([hw, ...line]) => ({ hw, line, b: bound(line) })), lines = LINES.map(([kind, ...line]) => ({ kind, line, b: bound(line) }));


/** The track: two straights and two half circles, r from the middle of its bends. */
const oval = (r, n = 10) => { const [x, z, h] = TRACK, P = frame(x, z, h); return [1, -1].flatMap((s) => Array.from({ length: n + 1 }, (_, k) => { const w = -Math.PI / 2 + (Math.PI * k) / n; return P(s * (42.2 + r * Math.cos(w)), s * r * Math.sin(w)); })); };

/** Changes a piece of the map as it comes in. */
export function tend(c, i, j, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, { s } = c;
  if (!meets(AREA, ox, oz)) return;
  // the fields the map made up: earth here, and lawns where it is a park already
  const site = SITE.filter((r) => meets(bound(r), ox, oz)), lawns = LAWNS.filter((r) => meets(bound(r), ox, oz)), move = { site: [], grass: [] };
  for (const l of ['forest', 'grass', 'ground']) {
    const P = s[l + 'P'], I = s[l + 'I'], stay = [];
    if (P) for (let k = 0; k < I.length; k += 3) {
      const t = [0, 1, 2].map((e) => [P[I[k + e] * 2], P[I[k + e] * 2 + 1]]), x = ox + ((t[0][0] + t[1][0] + t[2][0]) / 3) * Q, z = oz + ((t[0][1] + t[1][1] + t[2][1]) / 3) * Q;
      const to = lawns.some((r) => inside(r, x, z)) ? 'grass' : site.some((r) => inside(r, x, z)) ? 'site' : l;
      to === l || (l === 'ground' && to === 'grass') ? stay.push(I[k], I[k + 1], I[k + 2]) : move[to].push(t);
    }
    if (P && stay.length < I.length) s[l + 'I'] = I.constructor.from(stay);
  }
  for (const l of ['site', 'grass']) if (move[l].length) put(c, l, move[l]);
  // tracks lie as deep as the street did, with a bank of earth on either side
  const near = roads.filter(({ b }) => meets(b, ox, oz, 6)), soft = [];
  for (const { hw, line } of near) along(line, (ax, az, bx, bz, ux, uz) => {
    const quad = (w, e) => [ax - ux * e - uz * w, az - uz * e + ux * w, bx + ux * e - uz * w, bz + uz * e + ux * w, bx + ux * e + uz * w, bz + uz * e - ux * w, ax - ux * e + uz * w, az - uz * e - ux * w];
    lay(c, ox, oz, 'track', [ASPHALT], quad(hw + 1.2, 1)), lay(c, ox, oz, 'site', [WALK], quad(hw + 3, 1.5));
  });
  const besides = (x, z, m) => near.some(({ hw, line, b }) => x > b[0] - 9 && x < b[2] + 9 && z > b[1] - 9 && z < b[3] + 9 && far(line, x, z) < hw + m), K = s.kerb || [], kerb = [];
  for (let k = 0; k < K.length; k += 4) (besides(ox + ((K[k] + K[k + 2]) / 2) * Q, oz + ((K[k + 1] + K[k + 3]) / 2) * Q, 1.3) ? soft : kerb).push(K[k], K[k + 1], K[k + 2], K[k + 3]);
  if (soft.length) (s.kerb = Int16Array.from([...kerb, ...soft])), (c.soft = soft.length / 4);
  if (near.length) for (const name of ['stuff', 'trees']) if (s[name]) s[name] = s[name].filter((_, k, S) => !besides(ox + S[k - (k % 4)] * Q, oz + S[k - (k % 4) + 1] * Q, 3.4));
  // the runway, and where aeroplanes stood
  for (const r of RUNWAY) if (meets(bound(r), ox, oz)) lay(c, ox, oz, 'tar', ['site'], r);
  // where people run
  const mark = [], line = (ax, az, bx, bz, wide, paint = WHITE) => { if (here((ax + bx) / 2, (az + bz) / 2, ox, oz)) mark.push(...[ax - ox, az - oz, bx - ox, bz - oz].map((v) => Math.round(v / Q)), wide, paint); };
  const round = oval(46.4);
  if (meets(bound(round.flat()), ox, oz)) {
    lay(c, ox, oz, 'run', [GRASS, 'site'], round.flat()), lay(c, ox, oz, 'pitch', ['run'], oval(36.5).flat());
    if (s.trees) s.trees = s.trees.filter((_, k, S) => !inside(round.flat(), ox + S[k - (k % 4)] * Q, oz + S[k - (k % 4) + 1] * Q));
    for (const r of fine ? [36.6, 39, 41.4, 43.8, 46.2] : [36.6, 46.2]) oval(r).forEach((p, k, l) => line(...p, ...l[(k + 1) % l.length], 8));
  }
  for (const [x, z, h, long, wide] of FIELDS) if (meets([x - 65, z - 65, x + 65, z + 65], ox, oz)) {
    const P = frame(x, z, h), L = long / 2, W = wide / 2, go = (...l) => { for (let k = 2; k < l.length; k += 2) line(...P(l[k - 2], l[k - 1]), ...P(l[k], l[k + 1]), 13); };
    go(-L, -W, L, -W, L, W, -L, W, -L, -W), go(0, -W, 0, W), go(...Array.from({ length: 13 }, (_, k) => [9.15 * Math.cos((k / 6) * Math.PI), 9.15 * Math.sin((k / 6) * Math.PI)]).flat());
    for (const e of [-1, 1]) go(e * L, -20.1, e * (L - 16.5), -20.1, e * (L - 16.5), 20.1, e * L, 20.1), go(e * L, -9.1, e * (L - 5.5), -9.1, e * (L - 5.5), 9.1, e * L, 9.1);
  }
  stripes(line);
  if (mark.length) s.mark = Int16Array.from([...(s.mark || []), ...mark]);
  const T = TREES[i + '_' + j];
  if (T) {
    // a phone gets one tall sort and one low one, those that the piece has anyway: each sort in each piece is drawn by itself
    const more = [], old = s.trees || [], most = (l) => l.map((v) => [v, old.reduce((n, q, k) => n + (k % 4 === 2 && q === v), 0)]).sort((a, b) => b[1] - a[1])[0][0], tall = most([PINE, CYPRESS, PLANE]), low = most([THICKET, BUSH]);
    for (let k = 0; k < T.length; k += 3) {
      const [x, z, v] = [0, 1, 2].map((e) => T.charCodeAt(k + e) - 40), at = (q, e) => Math.min(CHUNK / Q - 1, Math.round((q + 0.5 + 0.7 * (rnd(x, z, e + k) - 0.5)) * STEP));
      if (fine || k % 6) more.push(at(x, 0), at(z, 1), fine ? v % 10 : v % 10 < BUSH ? tall : low, 40 + 12 * Math.floor(v / 10));
    }
    s.trees = Int16Array.from([...(s.trees || []), ...more]);
  }
}
const STEP = CHUNK / Q / 80; // trees are kept by squares, eighty to a side: three letters each, for where it is and what it is
function far(line, x, z) {
  let d = 1e9;
  along(line, (ax, az, bx, bz, ux, uz, l) => { const t = Math.max(0, Math.min(l, (x - ax) * ux + (z - az) * uz)); d = Math.min(d, hyp(x - ax - ux * t, z - az - uz * t)); });
  return d;
}
/** What was painted on the runway: the dashes along its middle, its ends, and the crosses that tell a pilot not to. */
function stripes(line) {
  const [ax, az, bx, bz, cx, cz, dx, dz] = RUNWAY[0], a = [(ax + bx) / 2, (az + bz) / 2], b = [(cx + dx) / 2, (cz + dz) / 2], L = hyp(b[0] - a[0], b[1] - a[1]), h = Math.atan2(b[1] - a[1], b[0] - a[0]), P = frame(...a, h);
  const go = (u, v, w, q, wide, paint) => line(...P(u, v), ...P(w, q), wide, paint);
  for (let u = 70; u < L - 90; u += 50) if (rnd(u, 3, 1) > 0.15) go(u, 0, u + 30, 0, 75);
  for (const e of [0, 1]) for (let k = 0; k < 12; k++) { const v = (k - 5.5) * 3.6 + Math.sign(k - 5.5) * 1.5, u = e ? L - 38 : 8; go(u, v, u + 30, v, 170); }
  for (const v of [-28, 28]) for (let u = 4; u < L - 20; u += 21) if (rnd(u, v, 2) > 0.2) go(u, v, u + 18, v, 60);
  for (const u of [120, L / 2, L - 130]) go(u - 14, -14, u + 14, 14, 240, YELLOW), go(u - 14, 14, u + 14, -14, 240, YELLOW);
}

const HIGH = 2.4, WALL = 2.1; // metres
/** What stops a cab: [ax, az, bx, bz] of every hoarding, hut and heap in this piece. */
export function walls(i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [];
  if (!meets(AREA, ox, oz)) return out;
  for (const { line, b } of lines) if (meets(b, ox, oz)) split(line, (a, e) => { if (here((a[0] + e[0]) / 2, (a[1] + e[1]) / 2, ox, oz)) out.push([...a, ...e]); });
  for (const [sort, x, z, h] of THINGS) if (here(x, z, ox, oz)) {
    const [L, W] = SIZE[sort], P = frame(x, z, h / 100), q = [P(-L, -W), P(L, -W), P(L, W), P(-L, W)];
    q.forEach((a, k) => out.push([...a, ...q[(k + 1) % 4]]));
  }
  return out;
}

const HILLS = 0x5f8050, FAR_HILLS = 0x9db59a, SKY = 0xbfd3dc, BACK = 0x8d9294, OLD = 0xc9bfa9;
/** Draws them, into the mesh of the houses, so that they are seen from as far. quad(four corners, counter-clockwise from the front, its normal, its colour). */
export function draw(i, j, H, fine, quad) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  if (!meets(AREA, ox, oz)) return;
  for (const { kind, line, b } of lines) if (meets(b, ox, oz)) split(line, (a, e, ux, uz) => {
    if (!here((a[0] + e[0]) / 2, (a[1] + e[1]) / 2, ox, oz)) return;
    // the street is on the left of who walks from a to e
    const ya = H(...a) + KERB, ye = H(...e) + KERB, n = [uz, 0, -ux], at = (p, y, o, up) => [p[0] + n[0] * o, y + up, p[1] + n[2] * o];
    const front = (o, y0, y1, col) => quad(at(e, ye, o, y0), at(a, ya, o, y0), at(a, ya, o, y1), at(e, ye, o, y1), n, col), rear = (o, y0, y1, col) => quad(at(a, ya, o, y0), at(e, ye, o, y0), at(e, ye, o, y1), at(a, ya, o, y1), [-n[0], 0, -n[2]], col);
    if (kind) {
      const col = [OLD, 0xbdb39e, 0xd3cab6][Math.floor(rnd(a[0], a[1], 3) * 3)];
      front(0.1, -0.5, WALL, col), rear(-0.1, -0.5, WALL, col), quad(at(e, ye, 0.13, WALL), at(a, ya, 0.13, WALL), at(a, ya, -0.13, WALL), at(e, ye, -0.13, WALL), [0, 1, 0], 0xe0d8c6);
      return;
    }
    // printed all over with hills under a sky; from behind it is sheet metal
    front(0.04, -0.4, HIGH, SKY), rear(0, -0.4, HIGH, BACK);
    for (const [o, low, more, m, col] of fine ? [[0.055, 1.05, 0.95, 5, FAR_HILLS], [0.07, 0.5, 0.75, 6, HILLS]] : [[0.07, 0.6, 0.9, 6, HILLS]]) {
      const [p, q] = [a, e].map((v) => low + more * rnd(v[0] * 10, v[1] * 10, m));
      quad(at(e, ye, o, -0.4), at(a, ya, o, -0.4), at(a, ya, o, p), at(e, ye, o, q), n, col);
    }
    if (fine) front(0.085, HIGH - 0.1, HIGH + 0.03, 0xeceae2);
  });
  for (const [sort, x, z, h] of THINGS) if (here(x, z, ox, oz)) thing(sort, x, H(x, z) + KERB, z, h / 100, rnd(x, z, 8), fine, quad);
}
/** What is printed on the hoardings. The first is a warning beside a gate. */
const WORDS = [
  ['ΠΡΟΣΟΧΗ', 'ΕΞΟΔΟΣ ΦΟΡΤΗΓΩΝ'], ['ΕΔΩ ΘΑ ΓΙΝΕΙ ΠΑΡΚΟ', 'ΕΔΩ ΟΧΙ'], ['ΣΥΝΤΟΜΑ ΚΟΝΤΑ ΣΑΣ', 'ΑΠΟ ΤΟ 2001'], ['ΔΥΑΡΙΑ ΜΕ ΘΕΑ', 'ΤΑ ΑΠΕΝΑΝΤΙ ΔΥΑΡΙΑ'], ['Η ΠΟΛΗ ΤΩΝ 15 ΛΕΠΤΩΝ', 'ΑΝ ΔΕΝ ΕΧΕΙ ΚΙΝΗΣΗ'],
  ['Η ΘΑΛΑΣΣΑ ΕΙΝΑΙ ΠΙΣΩ', 'ΑΠΟ ΤΟΝ ΓΕΡΑΝΟ'], ['ΟΙ ΑΦΙΞΕΙΣ ΚΑΘΥΣΤΕΡΟΥΝ', '25 ΧΡΟΝΙΑ'], ['ΤΕΛΕΥΤΑΙΑ ΔΙΑΜΕΡΙΣΜΑΤΑ', 'ΤΑ ΠΡΩΤΑ ΣΕ ΛΙΓΟ'],
];
/** As `boards` in seafront.js. */
export function boards(i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  return BOARDS.filter(([, x, z]) => here(x, z, ox, oz)).map(([k, x, z, h]) => {
    const n = [Math.cos(h / 1000), Math.sin(h / 1000)], warn = k === 0;
    return { key: `site${k}`, w: warn ? 256 : 512, h: warn ? 128 : 128, draw: (g) => paint(g, ...WORDS[k], warn), x: x - ox + n[0] * 0.12, y: H(x, z) + KERB + 1.42, z: z - oz + n[1] * 0.12, r: [n[1], -n[0]], hw: warn ? 1.5 : 3.5, hh: warn ? 0.75 : 0.875, lit: 0.12, gap: 0 };
  });
}
function paint(g, a, b, warn) {
  const W = warn ? 256 : 512;
  (g.fillStyle = warn ? '#e8b01e' : '#f3f1ea'), g.fillRect(0, 0, W, 128), (g.fillStyle = warn ? '#17181a' : '#2c5a49'), warn || g.fillRect(0, 0, 14, 128);
  g.textAlign = 'center';
  (g.font = type('plain', warn ? 44 : 46)), g.fillText(a, W / 2 + (warn ? 0 : 7), 60, W - 40), (g.font = type('plain', warn ? 25 : 32, 500)), g.fillText(b, W / 2 + (warn ? 0 : 7), 102, W - 40);
}
