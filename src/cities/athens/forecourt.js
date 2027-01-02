// What stands before the terminal of Athens' airport, on both levels: kerbs and islands, planters, lamps with banners, cubes of concrete, posts at the zebras, blue boards, railings, hedges, and the cars at the kerb.
// One of the `sites` (see ground.js). Where: forecourt-plan.js; the roads themselves are in the map (tools/forecourt.mjs), the terminal in tools/venizelos.mjs, and the barriers that move in src/game/barriers.js.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { shape } from '../../world/airport.js';
import { type } from '../../world/letters.js';
import { A, ALONG, ARRIVALS, blocks, CROSSINGS, CUBES, DEPARTURES, DOORS, ENDS, GATES, ISLAND, ISLE, LAMPS, PARKED, place, PLANTERS, UP, uv } from './forecourt-plan.js';

const KERB = 0.14, H0 = Math.atan2(ALONG[1], ALONG[0]), LAMP = 9.5, Q = 50;
const STONE = 0xb7b4ab, CAST = 0xc6c3ba, STEEL = 0xa9afb2, POST = 0xe8561c, BLUE = 0x17458f, OLEANDER = 0x3f5a2e, ROSE = 0xd98aa0, TRUNK = 0x6b5b48, WHITE = 0xf3f3ef, DARK = 0x2a2d30;
const inner = DEPARTURES.inner, outer = DEPARTURES.outer, low = ARRIVALS.outer, EDGE = outer.mid + outer.hw, FOOT = low.mid + low.hw; // v where the last lane ends, above and below
const HEAD = Math.round((Math.atan2(-ALONG[1], -ALONG[0]) + 2 * Math.PI) * 1000) % 6283; // where traffic goes
const piece = (u, v) => { const [x, z] = place(u, v); return `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`; };
const jitter = (k) => (((k * 48271) % 2147483647) % 1000) / 1000;

/** Everything by piece: [draw, u, v]. Long things are cut so that each part is drawn with the piece it lies in. */
const THINGS = new Map(), put = (u, v, draw) => { const k = piece(u, v); THINGS.has(k) || THINGS.set(k, []), THINGS.get(k).push(draw); };
const STEP = 11, along = (a, b, v, draw) => { for (let u = a; u < b - 0.1; u += STEP) { const e = Math.min(b, u + STEP); put((u + e) / 2, v, (s) => draw(s, u, e)); } };
const gaps = (half) => { const out = []; let a = ENDS[0]; for (const c of CROSSINGS) out.push([a, c - half]), (a = c + half); return [...out, [a, ENDS[1]]]; };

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
for (const u of PLANTERS) put(u, ISLAND.up[2], (s) => { const v = ISLAND.up[2], y = UP + KERB; s.box(u - 0.72, u + 0.72, v - 0.72, v + 0.72, y, y + 0.95, CAST, 0x6d6353), s.box(u - 0.62, u + 0.62, v - 0.735, v + 0.735, y + 0.1, y + 0.82, 0xbdb9af), s.box(u - 0.06, u + 0.06, v - 0.06, v + 0.06, y + 0.9, y + 2.1, TRUNK), s.box(u - 0.035, u + 0.25, v - 0.035, v + 0.035, y + 1.62, y + 1.7, TRUNK), s.box(u + 0.19, u + 0.25, v - 0.03, v + 0.03, y + 1.66, y + 2.3, TRUNK); }); // its crown is a tree of the map, see tend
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
// Under the upper road, as on the airport's own photographs: a ceiling in off-white with a beam across it at every row of columns and short strips of light, and round white columns that widen to a square at the top
const SOFFIT = UP - 0.94, PAINTED = 0xf4f3ee, TUBE = 0xffffff, ROW = 12;
const pillar = (s, u, v, r, y0, y1, col) => { const n = s.fine ? 12 : 6, at = (k, q) => [u + Math.cos((k * 2 * Math.PI) / n) * r, v + Math.sin((k * 2 * Math.PI) / n) * r, q]; for (let k = 0; k < n; k++) { const m = ((k + 0.5) * 2 * Math.PI) / n; s.face(at(k, y0), at(k + 1, y0), at(k + 1, y1), at(k, y1), col, [Math.cos(m), Math.sin(m), 0]); } };
for (let u = -40; u <= 392; u += ROW) for (const v of [ISLAND.down[2], FOOT + 1.1]) put(u, v, (s) => { pillar(s, u, v, 0.48, 0, SOFFIT - 0.75, PAINTED), s.box(u - 0.62, u + 0.62, v - 0.62, v + 0.62, SOFFIT - 0.78, SOFFIT - 0.3, PAINTED); });
for (let u = -40; u < 392; u += ROW) for (const [v0, v1] of [[-0.6, ISLAND.down[2]], [ISLAND.down[2], EDGE + 3.2]]) put(u + ROW / 2, (v0 + v1) / 2, (s) => {
  s.box(u, u + ROW, v0, v1, SOFFIT - 0.05, SOFFIT, PAINTED), s.box(u - 0.3, u + 0.3, v0, v1, SOFFIT - 0.34, SOFFIT, PAINTED);
  for (let v = v0 + 3; v < v1 - 1; v += 6) s.box(u + ROW / 2 - 0.11, u + ROW / 2 + 0.11, v, v + 1.5, SOFFIT - 0.16, SOFFIT - 0.06, TUBE);
});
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

/** Between both lanes of a barrier, as on the airport's own photographs of 2026: a low island with a yellow kerb, a black column that gives tickets, the board with the prices, a white cabinet with a black head for each bar,
    a hoop of steel before it and a camera on a post behind. The bars themselves move (src/street/barriers.js). */
const own2 = new Map(), PRICES = [-4.3, 1.62]; // where the board with the prices is: metres past the bar, and how high its middle
for (const g of GATES) { const k = `${Math.floor((g.at[0] - X0) / CHUNK)}_${Math.floor((g.at[1] - Z0) / CHUNK)}`; own2.set(k, [...(own2.get(k) || []), g]); }
function gate(g, H, fine, quad) {
  const { box } = shape(g.at[0], H(...g.at) + g.deck, g.at[1], Math.atan2(g.way[1], g.way[0]), quad), m = (g.lanes[0] + g.lanes[1]) / 2, KNOB = 0x23272a, CASE = 0xf1f1ee, HOOP = 0x8b9196;
  box(-6, 2.2, m - ISLE, m + ISLE, -0.1, 0.17, 0xe2b21e, STONE);
  if (!g.taxi) {
    box(-3.5, -3.05, m - 0.2, m + 0.2, 0.17, 1.75, KNOB, 0x2c3b52), box(-3.56, -3.5, m - 0.15, m + 0.15, 1.15, 1.6, 0x8fa6b8), box(-3.57, -3.5, m - 0.08, m + 0.08, 0.72, 0.84, 0xd9dcdd); // the screen, and the slot of the ticket
    box(PRICES[0] - 0.03, PRICES[0] + 0.03, m - 0.03, m + 0.03, 0.17, 2.5, STEEL), box(PRICES[0] - 0.02, PRICES[0] + 0.02, m - 0.24, m + 0.24, 0.72, 2.52, WHITE);
  }
  box(-0.2, 0.2, m - 0.19, m + 0.19, 0.17, 0.92, CASE), box(-0.23, 0.23, m - 0.21, m + 0.21, 0.92, 1.3, KNOB, 0x33383c);
  if (fine) for (const k of [0, 1, 2]) box(-0.215, -0.2, m - 0.05, m + 0.05, 0.45 + k * 0.14, 0.55 + k * 0.14, 0xc8231b);
  for (const e of [-0.2, 0.2]) box(-0.75, -0.65, m + e - 0.05, m + e + 0.05, 0.17, 0.62, HOOP); box(-0.74, -0.66, m - 0.2, m + 0.2, 0.54, 0.62, HOOP);
  box(0.72, 0.8, m - 0.04, m + 0.04, 0.17, 1.95, HOOP), box(0.55, 0.9, m - 0.07, m + 0.07, 1.02, 1.17, WHITE), box(0.5, 0.55, m - 0.06, m + 0.06, 1.03, 1.16, KNOB); // the camera that reads number plates
  // nobody drives round them: kerbs from the outer lane to the edge of the road, with posts on them
  for (const [a, b] of [[-g.hw + 0.1, m - 3.3], [m + 3.3, g.hw - 0.1]]) if (b - a > 0.25) { box(-5.4, 2, a, b, 0, 0.17, 0xe2b21e, STONE); for (let u = -5.2; u < 2; u += 1.75) box(u - 0.05, u + 0.05, (a + b) / 2 - 0.05, (a + b) / 2 + 0.05, 0.17, 1.1, POST), box(u - 0.055, u + 0.055, (a + b) / 2 - 0.055, (a + b) / 2 + 0.055, 0.8, 0.92, WHITE); }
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

/** The board with the prices, as on the photograph: what one does there, and what it costs in green, orange and red. */
function prices(g, up) {
  const box = (y, h, c) => { (g.strokeStyle = c), (g.lineWidth = 4), g.beginPath(), g.roundRect(6, y, 180, h, 9), g.stroke(); }, say = (t, x, y, px, c, w = 700, most = 170) => { (g.fillStyle = c), (g.font = type('plain', px, w)), g.fillText(t, x, y, most); }, NAVY = '#24409a', GREEN = '#2f8f5b', ORANGE = '#e08a3c', RED = '#c9252c';
  (g.fillStyle = '#f4f5f5'), g.fillRect(0, 0, 192, 720), (g.textAlign = 'left');
  box(8, 130, NAVY), (g.fillStyle = NAVY);
  for (const [x, y, r] of [[104, 38, 14], [130, 34, 14]]) g.beginPath(), g.arc(x, y, r, 0, 7), g.fill();
  g.beginPath(), g.roundRect(88, 54, 58, 48, 16), g.fill(), g.beginPath(), g.roundRect(28, 74, 46, 18, 6), g.fill(), g.beginPath(), g.roundRect(38, 62, 26, 16, 5), g.fill();
  for (const x of [38, 64]) g.beginPath(), g.arc(x, 93, 6, 0, 7), g.fill();
  say(up ? 'Αναχωρήσεις / Drop Off' : 'Αφίξεις / Pick Up', 16, 126, 16, NAVY, 700, 160);
  box(150, 152, GREEN), (g.fillStyle = GREEN), g.fillRect(18, 180, 14, 104), say("0'-10'", 42, 186, 30, GREEN, 800), say('Δωρεάν/Free', 42, 220, 25, NAVY, 800, 138), say('2 διελεύσεις/ημέρα', 42, 244, 14, NAVY, 500, 138), say('5€ από την 3η', 42, 284, 17, NAVY, 700, 138);
  box(314, 108, ORANGE), (g.fillStyle = ORANGE), g.fillRect(18, 332, 14, 74), say("10'-20'  5€", 42, 352, 26, ORANGE, 800, 138), say(">20'  1€/λεπτό", 42, 394, 24, ORANGE, 800, 138);
  box(434, 96, RED), (g.fillStyle = RED), g.fillRect(18, 448, 14, 68), say(">60'", 42, 472, 30, RED, 800), say('Μέγιστη παραμονή', 42, 496, 14, NAVY, 500, 138), say("Maximum stay 60'", 42, 514, 14, NAVY, 500, 138);
  box(542, 66, NAVY), say('Πληρωμή στην έξοδο', 16, 570, 17, NAVY, 700, 160), say('Pay on exit', 16, 594, 17, NAVY, 500, 160);
  logo(g, 66, 618, 62);
}

const S = [-ALONG[0], -ALONG[1]], OUT = [-ALONG[1], ALONG[0]]; // towards larger u, seen from there; and away from the terminal
const DISC = Array.from({ length: 18 }, (_, k) => [Math.cos((k / 18) * 6.2832), Math.sin((k / 18) * 6.2832)]);
/** Signs lie across or along the road: r is to the right of whoever reads one. [u, v, y, key, w, h, draw, half wide, half high, faces, lit] */
const BOARDS = [];
const faces = { on: ALONG, back: S, out: OUT, home: [-OUT[0], -OUT[1]] }; // which way it looks
const board = (u, v, y, key, w, h, draw, hw, hh, look, lit = 0.5, pts) => BOARDS.push({ pts, u, v, y, key: `airport ${key}`, w, h, draw, hw, hh, n: faces[look] || look, lit, home: piece(u, v) });
board(173.5, 1.42, UP + 10.1, 'logo', 300, 450, (g) => logo(g, 0, 0, 300), 1.5, 2.25, 'out', 0.9);
board(394, 1.95, UP + 7.6, 'logo', 300, 450, (g) => logo(g, 0, 0, 300), 2, 3, 'out', 0.9);
for (const [u, v, y, n, up] of TOTEMS) for (const e of [1, -1]) board(u + e * 0.11, v, y + 1.78, `door ${n} ${up}`, 128, 372, (g) => totem(g, n, up), 0.58, 1.69, e > 0 ? 'on' : 'back', 0.8);
for (const u of LAMPS) for (const d of [-0.7, 0.7]) for (const e of [1, -1]) board(u + e * 0.02, ISLAND.up[2] + d, UP + KERB + 4.83, 'banner', 96, 264, banner, 0.55, 1.6, e > 0 ? 'on' : 'back', 0.15);
for (const [u, v, y] of SIGNS) board(u + 0.05, v, y + 2.4, 'no stopping', 96, 96, forbidden, 0.3, 0.3, 'on', -8, DISC), board(u + 0.05, v, y + 1.93, 'except', 80, 46, except, 0.25, 0.144, 'on', -8);
for (const g of GATES) if (!g.taxi) { const m = (g.lanes[0] + g.lanes[1]) / 2, [c, n] = g.way, d = PRICES[0] - 0.035; board(...uv(g.at[0] + c * d - n * m, g.at[1] + n * d + c * m), g.deck + PRICES[1], `prices ${g.deck > 0} ${g.out}`, 192, 720, (x) => prices(x, g.deck > 0), 0.24, 0.9, [-c, -n], -8); }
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

const OLIVE = 7; // the kind in `trees` of a piece whose crown has leaves from the bottom up
/** The cars at the kerb go into the piece like any others, and so do the crowns in the planters. */
export function tend(c, i, j) {
  const name = `${i}_${j}`, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, more = [], green = [], spot = (u, v) => { const [x, z] = place(u, v); return [Math.round((x - ox) * Q), Math.round((z - oz) * Q)]; };
  for (const [u, v, look, up] of PARKED) {
    if (piece(u, v) !== name) continue;
    const [a, b] = spot(u, v);
    more.push(a, b, HEAD, look);
    if (up) (c.high ??= new Map()).set(`${a},${b}`, UP);
  }
  for (const [k, u] of PLANTERS.entries()) if (piece(u, ISLAND.up[2]) === name) { const [a, b] = spot(u, ISLAND.up[2]); green.push(a, b, OLIVE, 25 + Math.round(8 * jitter(k + 1))), (c.high ??= new Map()).set(`${a},${b}`, UP + KERB + 1.55); }
  if (more.length) c.s.cars = Uint16Array.from([...(c.s.cars || []), ...more]);
  if (green.length) c.s.trees = Int16Array.from([...(c.s.trees || []), ...green]);
}
/** Whoever drives below runs into the islands of the barriers there; those on the deck are in src/street/barriers.js. */
export const walls = (i, j) => (own2.get(`${i}_${j}`) || []).filter((g) => !g.deck).flatMap((g) => blocks(g));
/** The arrivals are under the road to the departures: how dark it is there, from 0 at its edge. For the light in chunk.worker.js, and no rain falls there. */
export const roofs = (i, j) => i >= 91 && i <= 93 && j >= 42 && j <= 46;
export function under(x, z) {
  const [u, v] = uv(x, z), edge = Math.min(u - ENDS[0], ENDS[1] - u, EDGE + 1.6 - v);
  return v < -1 || edge < 0 ? 0 : Math.min(1, edge / 9) * 0.85;
}
