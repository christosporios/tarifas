// What stands before the terminal of Athens' airport, on both levels: kerbs and islands, planters, lamps with banners, cubes of concrete, posts at the zebras, blue boards, railings, hedges, and the cars at the kerb.
// One of the `sites` (see ground.js). Where: forecourt-plan.js; the roads themselves are in the map (tools/forecourt.mjs), the terminal in tools/venizelos.mjs, and the barriers that move in src/game/barriers.js.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { shape } from '../../world/airport.js';
import { CAB } from '../../world/grounds.js';
import { type } from '../../world/letters.js';
import { A, ALONG, ARRIVALS, blocks, CROSSINGS, CUBES, DEPARTURES, DOORS, ENDS, GATES, ISLAND, ISLE, LAMPS, PARKED, place, PLANTERS, UP, uv, WAITING } from './forecourt-plan.js';

const KERB = 0.14, H0 = Math.atan2(ALONG[1], ALONG[0]), LAMP = 9.5, Q = 50;
const STONE = 0xb7b4ab, CAST = 0xc6c3ba, STEEL = 0xa9afb2, POST = 0xe8561c, BLUE = 0x17458f, LEAF = 0x5e6b45, DEEP = 0x49563a, OLEANDER = 0x3f5a2e, ROSE = 0xd98aa0, TRUNK = 0x6b5b48, WHITE = 0xf3f3ef, DARK = 0x2a2d30;
const inner = DEPARTURES.inner, outer = DEPARTURES.outer, low = ARRIVALS.outer, EDGE = outer.mid + outer.hw, FOOT = low.mid + low.hw; // v where the last lane ends, above and below
const HEAD = Math.round((Math.atan2(-ALONG[1], -ALONG[0]) + 2 * Math.PI) * 1000) % 6283; // where traffic goes
const piece = (u, v) => { const [x, z] = place(u, v); return `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`; };
const jitter = (k) => (((k * 48271) % 2147483647) % 1000) / 1000;

/** Everything by piece: [draw, u, v]. Long things are cut so that each part is drawn with the piece it lies in. */
const THINGS = new Map(), put = (u, v, draw) => { const k = piece(u, v); THINGS.has(k) || THINGS.set(k, []), THINGS.get(k).push(draw); };
const STEP = 11, along = (a, b, v, draw) => { for (let u = a; u < b - 0.1; u += STEP) { const e = Math.min(b, u + STEP); put((u + e) / 2, v, (s) => draw(s, u, e)); } };
const gaps = (half) => { const out = []; let a = ENDS[0]; for (const c of CROSSINGS) out.push([a, c - half]), (a = c + half); return [...out, [a, ENDS[1]]]; };

/** A round crown in two storeys of leaves; every one a little different. */
function crown(s, u, v, y, r, k, col = LEAF) {
  for (const [du, dv, up, m, c] of [[0, 0, 0, 1, col], [0.45, 0.25, 0.35, 0.7, DEEP], [-0.4, -0.3, 0.4, 0.72, col], [0.05, -0.1, 0.75, 0.6, col]]) {
    const R = r * m * (0.9 + 0.25 * jitter(k * 7 + up * 100)), at = y + up * r, n = s.fine ? 7 : 5, ring = (q, h, t) => Array.from({ length: n }, (_, i) => { const w = ((i + t) / n) * 6.2832, b = q * (0.85 + 0.3 * jitter(k * 31 + i * 17 + h * 91)); return [u + du * r + Math.cos(w) * b, v + dv * r + Math.sin(w) * b, h]; });
    const rings = [ring(R * 0.45, at - R * 0.55, 0), ring(R, at - R * 0.05, 0.5), ring(R * 0.62, at + R * 0.55, 0)], top = [u + du * r, v + dv * r, at + R * 0.78];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, w = ((i + 0.5) / n) * 6.2832, o = [Math.cos(w), Math.sin(w)]; for (const [a, b, lift] of [[rings[0], rings[1], -0.3], [rings[1], rings[2], 0.6]]) s.face(a[i], a[j], b[j], b[i], c, [...o, lift]); s.face(rings[2][i], rings[2][j], top, top, c, [o[0] * 0.4, o[1] * 0.4, 1]); }
  }
}

for (const up of [true, false]) {
  const [a, b] = up ? ISLAND.up : ISLAND.down, base = up ? UP : 0;
  // the island: kerbs, and level with the road where one crosses
  if (up) for (const [u0, u1] of gaps(2.1)) along(u0, u1, (a + b) / 2, (s, p, q) => s.box(p, q, a, b, base - 0.1, base + KERB, 0xa8a59c, STONE));
  // rubber humps on both sides of every zebra, in black and yellow (the yellow is paint), and orange posts on its corners
  for (const c of CROSSINGS) for (const r of Object.values(up ? DEPARTURES : ARRIVALS)) {
    for (const e of [-3.2, 3.2]) put(c + e, r.mid, (s) => s.box(c + e - 0.34, c + e + 0.34, r.mid - r.hw + 0.3, r.mid + r.hw - 0.3, base - 0.02, base + 0.045, DARK));
    for (const e of [-4.3, 4.3]) for (const v of [r.mid - r.hw + 0.35, r.mid + r.hw - 0.35]) for (const d of [0, Math.sign(e) * 1.5, Math.sign(e) * 3]) put(c + e + d, v, (s) => { s.box(c + e + d - 0.05, c + e + d + 0.05, v - 0.05, v + 0.05, base, base + 0.95, POST); for (const h of [0.5, 0.75]) s.box(c + e + d - 0.056, c + e + d + 0.056, v - 0.056, v + 0.056, base + h, base + h + 0.1, WHITE); });
  }
}
for (const [k, u] of PLANTERS.entries()) put(u, ISLAND.up[2], (s) => { const v = ISLAND.up[2], y = UP + KERB; s.box(u - 0.72, u + 0.72, v - 0.72, v + 0.72, y, y + 0.95, CAST, 0x6d6353), s.box(u - 0.62, u + 0.62, v - 0.735, v + 0.735, y + 0.1, y + 0.82, 0xbdb9af), s.box(u - 0.07, u + 0.07, v - 0.07, v + 0.07, y + 0.9, y + 2.2, TRUNK), crown(s, u, v, y + 2.5, 0.95 + 0.25 * jitter(k + 1), k); });
for (const u of LAMPS) put(u, ISLAND.up[2], (s) => {
  const v = ISLAND.up[2] , y = UP + KERB;
  s.box(u - 0.3, u + 0.3, v - 0.3, v + 0.3, y, y + 0.35, CAST), s.box(u - 0.09, u + 0.09, v - 0.09, v + 0.09, y, y + LAMP, STEEL), s.box(u - 0.06, u + 0.06, v - 1.9, v + 1.9, y + LAMP - 0.12, y + LAMP, STEEL);
  for (const e of [-1, 1]) s.box(u - 0.17, u + 0.17, v + e * 1.9 - 0.35, v + e * 1.9 + 0.35, y + LAMP - 0.1, y + LAMP + 0.06, 0xd7dbdc);
  for (const h of [3.1, 6.55]) s.box(u - 0.03, u + 0.03, v - 1.25, v + 1.25, y + h, y + h + 0.06, STEEL); // what the two banners hang on
  s.box(u + 0.6, u + 1, v - 0.2, v + 0.2, y, y + 1.05, 0x9da3a5); // the grey cabinet beside it
});
for (const u of CUBES) put(u, 18.1, (s) => s.box(u - 0.3, u + 0.3, 17.8, 18.4, UP + KERB, UP + KERB + 0.55, CAST, 0xd0cdc4));
// past the last bays: a pavement with a rail, and a roof of glass over it between the zebras
along(ENDS[0], ENDS[1], EDGE + 1.6, (s, p, q) => {
  s.box(p, q, EDGE + 0.02, EDGE + 3.3, UP - 0.75, UP + KERB, 0xaaa79e, STONE);
  for (const h of [0.35, 0.72, 1.08]) s.box(p, q, EDGE + 3.1, EDGE + 3.15, UP + KERB + h - 0.03, UP + KERB + h + 0.02, STEEL);
  for (let u = p; u < q; u += s.fine ? 2.2 : 5.5) s.box(u - 0.03, u + 0.03, EDGE + 3.08, EDGE + 3.16, UP + KERB, UP + KERB + 1.1, STEEL);
});
for (const [a, b] of [[75, 126], [141, 192], [207, 258]]) along(a, b, EDGE + 1.6, (s, p, q) => { s.box(p, q, EDGE + 0.9, EDGE + 3.2, UP + 2.75, UP + 2.87, 0x6f8793, 0x8ba3ae), s.box(p, q, EDGE + 0.86, EDGE + 0.96, UP + 2.66, UP + 2.92, 0x3c4347), s.box(p + 1, p + 1.14, EDGE + 2.6, EDGE + 2.74, UP + KERB, UP + 2.8, 0x3c4347), s.box(p + 6.5, p + 6.64, EDGE + 2.6, EDGE + 2.74, UP + KERB, UP + 2.8, 0x3c4347); });
// columns under the island of the upper road and its outer edge, on that of the lower one and beside its last lane
for (let u = -40; u <= 392; u += 12) for (const v of [ISLAND.down[2], FOOT + 1.1]) put(u, v, (s) => { s.box(u - 0.4, u + 0.4, v - 0.4, v + 0.4, 0, UP - 0.7, CAST); });
// below: the hedge of oleanders with a rail before the next street
for (const [u0, u1] of gaps(3)) along(u0, u1, FOOT + 4, (s, p, q) => {
  s.box(p, q, FOOT + 2.6, FOOT + 5.2, 0, 1.0, OLEANDER, 0x4b6a36);
  for (let k = 0; k < (s.fine ? 9 : 4); k++) { const r = jitter(p * 13 + k * 7), w = jitter(p * 5 + k * 29), u = p + r * (q - p), v = FOOT + 2.7 + w * 2.3; s.box(u - 0.5, u + 0.5, v - 0.45, v + 0.45, 0.7, 1.15 + 0.4 * w, k % 3 ? OLEANDER : 0x55743d); if (s.fine && k % 3 === 0) s.box(u - 0.14, u + 0.14, v - 0.14, v + 0.14, 1.2 + 0.4 * w, 1.34 + 0.4 * w, ROSE); }
  for (const h of [0.5, 1]) s.box(p, q, FOOT + 2.35, FOOT + 2.4, KERB + h - 0.03, KERB + h + 0.02, STEEL);
  for (let u = p; u < q; u += 2.75) s.box(u - 0.03, u + 0.03, FOOT + 2.33, FOOT + 2.41, 0, KERB + 1.02, STEEL);
});
// blue boards, as tall as two people: one at every zebra above, one at every door below
const TOTEMS = CROSSINGS.flatMap((c) => { const n = DOORS.indexOf(c) + 1; return [[c + 5.6, ISLAND.up[2], UP + KERB, n, true], [c + 5.4, ISLAND.down[2], KERB, n, false]]; });
for (const [u, v, y] of TOTEMS) put(u, v, (s) => s.box(u - 0.1, u + 0.1, v - 0.6, v + 0.6, y, y + 3.5, BLUE));
/** Round signs on posts: no stopping, except for getting in and out. */
const SIGNS = [...CROSSINGS.map((c) => [c - 9, ISLAND.up[2], UP + KERB]), ...CROSSINGS.map((c) => [c - 26, 18.1, UP + KERB]), ...[30, 100, 166, 232, 300, 350].map((u) => [u, 16.3, KERB])];
for (const [u, v, y] of SIGNS) put(u, v, (s) => s.box(u - 0.03, u + 0.03, v - 0.03, v + 0.03, y, y + 2.7, STEEL));
/** Where buses and cabs stop below: [u, v, two lines, colour]. */
const STOPS = [[29, 'X97', 'Ελληνικό'], [46, 'X95', 'Σύνταγμα'], [80.5, 'X93', 'ΚΤΕΛ Κηφισού'], [93, 'X96', 'Πειραιάς']];
for (const [u] of STOPS) put(u, 15.6, (s) => { s.box(u - 0.04, u + 0.04, 15.56, 15.64, KERB, 3, STEEL); });
put(212, 15.6, (s) => { s.box(211.95, 212.05, 15.55, 15.65, KERB, 3.4, STEEL); });

/** Between both lanes of a barrier: an island with two yellow machines, a camera on a post, and a small roof. The bars themselves move (src/street/barriers.js). */
const own2 = new Map();
for (const g of GATES) { const k = `${Math.floor((g.at[0] - X0) / CHUNK)}_${Math.floor((g.at[1] - Z0) / CHUNK)}`; own2.set(k, [...(own2.get(k) || []), g]); }
function gate(g, H, fine, quad) {
  const { box } = shape(g.at[0], H(...g.at) + g.deck, g.at[1], Math.atan2(g.way[1], g.way[0]), quad), m = (g.lanes[0] + g.lanes[1]) / 2;
  box(-6, 2.2, m - ISLE, m + ISLE, -0.1, 0.17, 0xe2b21e, STONE);
  for (const e of [-6.05, 2]) for (let k = 0; k < 3; k++) box(e, e + 0.25, m - ISLE + 0.02, m + ISLE - 0.02, 0.15 + k * 0.28, 0.43 + k * 0.28, k % 2 ? DARK : 0xf2c11c);
  box(-3.2, -2.75, m - 0.2, m + 0.2, 0.17, 1.35, 0xf2c11c), box(-3.24, -2.71, m - 0.23, m + 0.23, 1.35, 1.5, BLUE); // where the ticket comes out, or where one pays
  for (const e of [-1, 1]) box(-3.1, -2.85, m + e * 0.205 - 0.01, m + e * 0.205 + 0.01, 0.85, 1.2, 0x10171d);
  box(-0.22, 0.22, m - 0.2, m + 0.2, 0.17, 1.12, 0xe7e9e8, 0xd24a2a); // what moves both bars
  box(1.2, 1.3, m - 0.05, m + 0.05, 0.17, 2.9, STEEL), box(1.05, 1.45, m - 0.09, m + 0.09, 2.75, 2.92, WHITE); // the camera that reads number plates
  for (const e of [-3.9, 0.7]) box(e, e + 0.09, m - 0.045, m + 0.045, 0.17, 3.1, STEEL);
  box(-4.6, 1.4, m - 2.9, m + 2.9, 3.05, 3.2, 0xdfe3e3, 0xc2c7c7), box(-4.66, 1.46, m - 2.94, m + 2.94, 3.08, 3.17, BLUE);
  // nobody drives round them: low walls from the outer lane to the edge of the road
  for (const [a, b] of [[-g.hw + 0.1, m - 3.3], [m + 3.3, g.hw - 0.1]]) if (b - a > 0.25) for (let u = -5.4; u < 2; u += 1.5) box(u, u + 1.4, a, b, 0, 0.62, fine && Math.round(u / 1.5) % 2 ? 0xd9482b : WHITE);
}

const own = (i, j) => THINGS.get(`${i}_${j}`) || [];
/** As `draw` in athens/airfield.js. */
export function draw(i, j, H, fine, quad) {
  for (const g of own2.get(`${i}_${j}`) || []) gate(g, H, fine, quad);
  const all = own(i, j);
  if (!all.length) return;
  const s = { ...shape(A[0], H(...place(180, 30)), A[1], H0, quad), fine };
  for (const f of all) f(s);
}

// ---- pictures: every one is drawn once and used wherever it hangs
const centre = (g) => (g.textAlign = 'center');
/** The mark of the airport, as on the wall over the second entrance (photograph of March 2020, docs/airport.md): a white alpha on blue whose stroke ends in an aeroplane. x, y, a: where, and how wide the whole board is. */
export function logo(g, x, y, a) {
  g.save(), g.translate(x, y), g.scale(a / 100, a / 100);
  (g.fillStyle = '#f2f1ec'), g.fillRect(0, 0, 100, 150), (g.fillStyle = '#20306e'), g.fillRect(8, 8, 84, 90);
  (g.strokeStyle = '#f2f1ec'), (g.lineCap = 'butt'), (g.lineJoin = 'round');
  // the loop: thick on the left, and a leg that comes down to the right
  g.lineWidth = 9.5, g.beginPath(), g.moveTo(66, 96), g.bezierCurveTo(68, 78, 58, 42, 37, 43), g.bezierCurveTo(16, 44, 8, 68, 9, 82), g.bezierCurveTo(10, 97, 22, 100, 32, 90), g.stroke();
  g.lineWidth = 6, g.beginPath(), g.moveTo(29, 92.5), g.bezierCurveTo(44, 78, 56, 54, 76, 24), g.stroke();
  // and the aeroplane at its end
  g.translate(79, 19), g.rotate(0.53), (g.fillStyle = '#d9a032'), g.beginPath();
  for (const [p, q] of [[0, -12], [2.6, -8], [2.6, -3], [12, 4], [12, 7.5], [2.4, 4.5], [2.2, 10], [6, 13.5], [6, 16], [0, 14.4], [-6, 16], [-6, 13.5], [-2.2, 10], [-2.4, 4.5], [-12, 7.5], [-12, 4], [-2.6, -3], [-2.6, -8]]) g.lineTo(p, q);
  g.fill(), g.restore();
  g.save(), g.translate(x, y), g.scale(a / 100, a / 100), centre(g), (g.fillStyle = '#1b2a63');
  g.save(), g.translate(50, 122), g.transform(1, 0, -0.12, 1, 0, 0), (g.font = type('plain', 25, 900)), g.fillText('ATHENS', 0, 0, 86), (g.lineWidth = 1.1), (g.strokeStyle = '#1b2a63'), g.strokeText('ATHENS', 0, 0, 86), g.restore();
  (g.font = type('plain', 10, 500)), g.fillText('INTERNATIONAL AIRPORT', 50, 133.5, 85), g.fillText('ELEFTHERIOS VENIZELOS', 50, 145, 85), g.restore();
}
function plane(g, x, y, k, down) { g.save(), g.translate(x, y), g.rotate(down ? 2.3 : 0.75), g.scale(k, k), g.beginPath(); for (const [p, q] of [[0, -12], [2.4, -8], [2.4, -3], [12, 4], [12, 7], [2.2, 4.5], [2, 10], [5.5, 13], [5.5, 15.4], [0, 14], [-5.5, 15.4], [-5.5, 13], [-2, 10], [-2.2, 4.5], [-12, 7], [-12, 4], [-2.4, -3], [-2.4, -8]]) g.lineTo(p, q); (g.fillStyle = '#17458f'), g.fill(), g.restore(); }
function totem(g, n, up) {
  (g.fillStyle = '#17458f'), g.fillRect(0, 0, 128, 372), (g.fillStyle = '#ffffff'), g.fillRect(8, 10, 52, 52), plane(g, 34, 36, 1.7, !up);
  centre(g), (g.font = type('plain', 58, 800)), g.fillText(String(n), 92, 57), g.fillRect(8, 72, 112, 2), (g.textAlign = 'left'), (g.font = type('plain', 18, 700)), g.fillText(up ? 'Αναχωρήσεις' : 'Αφίξεις', 9, 96, 112), (g.font = type('plain', 16, 500)), g.fillText(up ? 'Departures' : 'Arrivals', 9, 115, 112);
  (g.fillStyle = '#c9d6ec'), (g.font = type('plain', 12, 500)); for (let k = 0; k < 11; k++) g.fillRect(9, 134 + k * 15, 50 + ((n * 37 + k * 53) % 58), 5);
  (g.fillStyle = '#ffffff'), g.fillRect(8, 308, 112, 2), g.fillText(up ? 'Έλεγχος εισιτηρίων' : 'Παραλαβή επιβατών', 9, 328, 112), g.fillText(up ? 'Check-in' : 'Meeting point', 9, 346, 112);
}
function forbidden(g) {
  g.beginPath(), g.arc(48, 48, 46, 0, 7), (g.fillStyle = '#c3202b'), g.fill(), g.beginPath(), g.arc(48, 48, 36, 0, 7), (g.fillStyle = '#1f4fa3'), g.fill(), (g.strokeStyle = '#c3202b'), (g.lineWidth = 10);
  for (const e of [-1, 1]) g.beginPath(), g.moveTo(48 - 27, 48 - e * 27), g.lineTo(48 + 27, 48 + e * 27), g.stroke();
}
function except(g) { (g.fillStyle = '#f4f4f0'), g.fillRect(0, 0, 80, 46), (g.fillStyle = '#1b1d1f'), centre(g), (g.font = type('plain', 14, 700)), g.fillText('Επιβίβαση', 40, 18, 74), g.fillText('Αποβίβαση', 40, 37, 74); }
function banner(g) { (g.fillStyle = '#e9ebe8'), g.fillRect(0, 0, 96, 264), logo(g, 12, 22, 72), (g.fillStyle = '#20306e'), centre(g), (g.font = type('plain', 15, 700)), g.fillText('Καλό ταξίδι', 48, 178, 84), (g.font = type('plain', 14, 500)), g.fillText('Have a nice trip', 48, 198, 84), (g.fillStyle = '#d9a032'), g.fillRect(0, 236, 96, 28); }
function stop(g, a, b) { (g.fillStyle = '#17458f'), g.fillRect(0, 0, 128, 96), (g.fillStyle = '#ffffff'), g.fillRect(5, 5, 118, 50), (g.fillStyle = '#17458f'), centre(g), (g.font = type('plain', 42, 800)), g.fillText(a, 64, 45, 112), (g.fillStyle = '#ffffff'), (g.font = type('plain', 18, 600)), g.fillText(b, 64, 80, 118); }
function rank(g) { (g.fillStyle = '#f2c11c'), g.fillRect(0, 0, 160, 96), (g.fillStyle = '#15171a'), centre(g), (g.font = type('plain', 54, 900)), g.fillText('TAXI', 80, 52, 150), (g.font = type('plain', 17, 700)), g.fillText('ΑΘΗΝΑ 50 € · 00-05 65 €', 80, 80, 152); }

const S = [-ALONG[0], -ALONG[1]], OUT = [-ALONG[1], ALONG[0]]; // towards larger u, seen from there; and away from the terminal
const DISC = Array.from({ length: 18 }, (_, k) => [Math.cos((k / 18) * 6.2832), Math.sin((k / 18) * 6.2832)]);
/** Signs lie across or along the road: r is to the right of whoever reads one. [u, v, y, key, w, h, draw, half wide, half high, faces, lit] */
const BOARDS = [];
const faces = { on: ALONG, back: S, out: OUT, home: [-OUT[0], -OUT[1]] }; // which way it looks
const board = (u, v, y, key, w, h, draw, hw, hh, look, lit = 0.5, pts) => BOARDS.push({ pts, u, v, y, key: `airport ${key}`, w, h, draw, hw, hh, n: faces[look], lit, home: piece(u, v) });
board(173.5, 1.42, UP + 10.1, 'logo', 300, 450, (g) => logo(g, 0, 0, 300), 1.5, 2.25, 'out', 0.9);
board(394, 1.95, UP + 7.6, 'logo', 300, 450, (g) => logo(g, 0, 0, 300), 2, 3, 'out', 0.9);
for (const [u, v, y, n, up] of TOTEMS) for (const e of [1, -1]) board(u + e * 0.11, v, y + 1.78, `door ${n} ${up}`, 128, 372, (g) => totem(g, n, up), 0.58, 1.69, e > 0 ? 'on' : 'back', 0.8);
for (const u of LAMPS) for (const d of [-0.7, 0.7]) for (const e of [1, -1]) board(u + e * 0.02, ISLAND.up[2] + d, UP + KERB + 4.83, 'banner', 96, 264, banner, 0.55, 1.6, e > 0 ? 'on' : 'back', 0.15);
for (const [u, v, y] of SIGNS) board(u + 0.05, v, y + 2.4, 'no stopping', 96, 96, forbidden, 0.3, 0.3, 'on', -8, DISC), board(u + 0.05, v, y + 1.93, 'except', 80, 46, except, 0.25, 0.144, 'on', -8);
for (const [u, a, b] of STOPS) for (const e of [1, -1]) board(u + e * 0.06, 15.6, 2.6, `bus ${a}`, 128, 96, (g) => stop(g, a, b), 0.5, 0.38, e > 0 ? 'on' : 'back', 0.5);
for (const e of [1, -1]) board(212 + e * 0.07, 15.6, 3, 'rank', 160, 96, rank, 0.75, 0.45, e > 0 ? 'on' : 'back', 0.9);

/** As `boards` in seafront.js. */
export function boards(i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, name = `${i}_${j}`;
  return BOARDS.filter((b) => b.home === name).map(({ pts, u, v, y, n, key, w, h, draw: d, hw, hh, lit }) => { const [x, z] = place(u, v); return { key, w, h, draw: d, x: x - ox, y: H(...place(180, 30)) + y, z: z - oz, r: [n[1], -n[0]], hw, hh, lit, pts, gap: 0 }; });
}

/** As `build` in grounds.js: nothing but the light, under the deck, in the porches and under the lamps of the upper road. */
export function build(P, i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, name = `${i}_${j}`, glows = [], light = (u, v, up, ...l) => { if (piece(u, v) !== name) return; const [x, z] = place(u, v); glows.push(x - ox, H(x, z) + up, z - oz, ...l); };
  for (const u of LAMPS) for (const v of [-4.5, 4.5]) light(u, ISLAND.up[2] + v, UP, 13, 5.6, 4.9, 3.6);
  for (const u of DOORS) for (const q of [-12, 0, 12]) light(u + q, 8, UP, 8, 5, 4.8, 4.3);
  for (let u = -30; u < 390; u += 24) for (const v of [9, 24, 36]) light(u, v, 0, 11, 4.4, 4.2, 3.6);
  return { glows, spots: [] };
}

/** The cars at the kerb go into the piece like any others. */
export function tend(c, i, j) {
  const name = `${i}_${j}`, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, more = [];
  for (const [u, v, look, up] of [...PARKED, ...WAITING]) {
    if (piece(u, v) !== name) continue;
    const [x, z] = place(u, v), a = Math.round((x - ox) * Q), b = Math.round((z - oz) * Q);
    more.push(a, b, HEAD, WAITING.some((w) => w[0] === u && w[1] === v) ? CAB : look);
    if (up) (c.high ??= new Map()).set(`${a},${b}`, UP);
  }
  if (more.length) c.s.cars = Uint16Array.from([...(c.s.cars || []), ...more]);
}
/** Whoever drives below runs into the islands of the barriers there; those on the deck are in src/street/barriers.js. */
export const walls = (i, j) => (own2.get(`${i}_${j}`) || []).filter((g) => !g.deck).flatMap((g) => blocks(g));
/** The arrivals are under the road to the departures: how dark it is there, from 0 at its edge. For the light in chunk.worker.js, and no rain falls there. */
export const roofs = (i, j) => i >= 91 && i <= 93 && j >= 42 && j <= 46;
export function under(x, z) {
  const [u, v] = uv(x, z), edge = Math.min(u - ENDS[0], ENDS[1] - u, EDGE + 1.6 - v);
  return v < -1 || edge < 0 ? 0 : Math.min(1, edge / 9) * 0.85;
}
