// Μοναστηρίου and Αγίων Πάντων, with the church of Άγιοι Πάντες, measured on panoramas of 11 September 2026, a Friday (mapillary 1379903010895059, 1514623820374289, 2261597344605686, 2301627664001579, 2223335078239455, 1667474834711019, 884919644551564, 1620171256309795, 1760022231900864).
import { BIG, CAFE, OFFICE, PHARMACY, SHOP, SMALL, WINDOW, arcade, entrance, ground, plate, says } from './draw.js';

const AT = [-1293, -1450], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Letters that the photographs do not let one read. */
const glare = (back, col, wide = 220) => [wide, 60, (g, w, h) => { ground(g, w, h, back), (g.fillStyle = col); for (let k = 0; k < 8; k++) g.fillRect(w * (0.1 + k * 0.1), h * (0.36 + 0.06 * (k % 2)), w * 0.075, h * (0.34 - 0.08 * (k % 3))); }];
const slats = (g, x, y, w, h, col) => { (g.fillStyle = col), g.fillRect(x, y, w, h), (g.fillStyle = 'rgba(0,0,0,.2)'); for (let v = y + 4; v < y + h - 2; v += 5) g.fillRect(x + 2, v, w - 4, 1.8); };
const scrawl = (g, x0, wide, y0, high, col, thick) => { (g.strokeStyle = col), (g.lineWidth = thick), (g.lineJoin = g.lineCap = 'round'), g.beginPath(); for (let k = 0; k <= 26; k++) { const t = k * 1.35 + x0, x = x0 + (wide * k) / 26 + high * 0.35 * Math.sin(t), y = y0 + high * 0.5 * Math.cos(t * 1.1); g[k ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); };

// ---- Άγιοι Πάντες. The cab stops at the outline, so it is that of the ground floor, as high as the low roofs by the porch; the nave stands on it as boxes and roofs, higher than the tests allow a house without its name on their list. The tower is a house of its own on the map.
const storeysOf = (ring) => Object.fromEntries(ring.map((a, k) => { const b = ring[(k + 1) % ring.length]; return [k, [[Math.hypot(a[0] - b[0], a[1] - b[1]), 'blind']]]; })), named = (names) => Object.fromEntries(names.map((n, k) => [n, { wall: k }]));
const OUTLINE = [[50.8, -36.6], [64.3, -26.6], [42.2, 3.1], [38.2, 0.2], [37.1, 1.7], [30.8, -3], [31.8, -4.4], [28.6, -6.7]].map((p) => [...p, 1]);
const SPIRE = [[30.0, -8.95], [32.35, -12.3], [36.05, -9.7], [33.7, -6.35]].map((p) => [...p, 1]);
const STONE = 0xe4dccf, BRICK = '#85503f', RED = 0x80493a, TILE = 0x6f4330, MARBLE = 0xdedbd3, EAVE = 10.9, LOW = 5.1;
/** White stones with brown joints, s pixels high. */
const stones = (g, w, h, s = 9) => { const r = dice(77); ground(g, w, h, '#a98c7a'); for (let y = 0; y < h; y += s) for (let x = -s * 3 * r(); x < w; ) { const l = s * (2 + 1.6 * r()); (g.fillStyle = ['#ebe4d8', '#e4dccf', '#ded5c7', '#e8e2d8'][Math.floor(4 * r())]), g.fillRect(x + 0.6, y + 0.6, l - 1.2, s - 1.2), (x += l); } };
/** An arch with its foot at y: r wide to each side of x, straight for `high`. */
const arch = (g, x, y, r, high, col) => { (g.fillStyle = col), g.beginPath(), g.arc(x, y - high, r, Math.PI, 0), g.lineTo(x + r, y), g.lineTo(x - r, y), g.fill(); };
const ring = (g, x, y, r, high, thick) => { (g.strokeStyle = BRICK), (g.lineWidth = thick), g.beginPath(), g.moveTo(x - r, y), g.lineTo(x - r, y - high), g.arc(x, y - high, r, Math.PI, 0), g.lineTo(x + r, y), g.stroke(); };
/** Two arched windows with a white column between them. m: pixels to a metre. */
const twins = (g, x, y, m, high) => { for (const s of [-1, 1]) arch(g, x + s * 0.55 * m, y, 0.5 * m, high * m, BRICK), arch(g, x + s * 0.55 * m, y, 0.33 * m, high * m, '#2c2726'); (g.fillStyle = '#ded6c8'), g.fillRect(x - 0.13 * m, y - (high + 0.1) * m, 0.26 * m, (high + 0.1) * m), g.fillRect(x - 0.24 * m, y - (high + 0.2) * m, 0.48 * m, 0.16 * m); };
const lozenges = (g, w, y, m) => { (g.fillStyle = '#d6c6b0'), g.fillRect(0, y, w, 0.5 * m), (g.strokeStyle = BRICK), (g.lineWidth = 1.6), g.strokeRect(-3, y, w + 6, 0.5 * m); for (let x = 0; x < w; x += 0.5 * m) g.beginPath(), g.moveTo(x, y + 0.25 * m), g.lineTo(x + 0.25 * m, y + 0.06 * m), g.lineTo(x + 0.5 * m, y + 0.25 * m), g.lineTo(x + 0.25 * m, y + 0.44 * m), g.closePath(), g.stroke(); };
function bay(g, w, h) { const m = h / 9.3; stones(g, w, h, 8), ring(g, w / 2, h, w * 0.44, h - w * 0.44 - 0.25 * m, 0.3 * m), lozenges(g, w, h - 4.75 * m, m), twins(g, w / 2, h - 1 * m, m, 1.35), twins(g, w / 2, h - 5.6 * m, m, 1.5); }
function shaft(g, w, h) {
  const m = h / 17.4, x = w / 2; stones(g, w, h, 8);
  for (const [y, tall] of [[5.6, 3.1], [9.6, 2.9], [16.9, 5.2]]) ring(g, x, h - (y - tall) * m, w * 0.36, (tall - 1.35) * m, 0.26 * m);
  for (const y of [5.9, 9.8, 12.7]) lozenges(g, w, h - y * m, m);
  arch(g, x, h - 2.5 * m, 0.6 * m, 1.3 * m, BRICK), arch(g, x, h - 2.5 * m, 0.4 * m, 1.3 * m, '#2c2726'), twins(g, x, h - 6.6 * m, m, 1.25), twins(g, x, h - 10.3 * m, m, 1.25), twins(g, x, h - 13.2 * m, m, 1.7);
  // the hands of a painted clock would tell the wrong time all day
  (g.fillStyle = '#eeece6'), g.beginPath(), g.arc(x, h - 16 * m, 0.55 * m, 0, 7), g.fill(), (g.strokeStyle = '#6a625a'), (g.lineWidth = 2), g.stroke(), (g.fillStyle = '#3a3633'); for (let k = 0; k < 12; k++) g.fillRect(x + 0.42 * m * Math.sin(k * 0.5236) - 1, h - 16 * m - 0.42 * m * Math.cos(k * 0.5236) - 1, 2, 2);
}
function nave(g, w, h) {
  const m = h / 6.9, x = w / 2; stones(g, w, h, 8), ring(g, x, h, 2.95 * m, h - 3.25 * m, 0.32 * m), ring(g, x, h, 2.45 * m, h - 3.25 * m, 0.12 * m), lozenges(g, w, h - 1.05 * m, m);
  const a = x - 2 * m, b = h - 5.3 * m, c = 4 * m, d = 4.1 * m; (g.fillStyle = '#6d2f24'), g.fillRect(a, b, c, d), (g.fillStyle = '#b98a3c'), g.fillRect(a + 5, b + 5, c - 10, d - 10), (g.fillStyle = '#7d3a28'), g.fillRect(a + 10, b + 10, c - 20, d - 20);
  // all the saints, as rows of golden haloes
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) (g.fillStyle = '#d9ae55'), g.beginPath(), g.arc(a + 24 + ((c - 48) * k) / 5, b + 34 + r * d * 0.2, 9, 0, 7), g.fill(), (g.fillStyle = ['#5a2a20', '#2f4a63', '#8a5a34'][(r + k) % 3]), g.fillRect(a + 17 + ((c - 48) * k) / 5, b + 42 + r * d * 0.2, 14, d * 0.12);
  (g.fillStyle = '#e2bd66'), g.beginPath(), g.arc(x, b + d * 0.42, 24, 0, 7), g.fill(), (g.fillStyle = '#6a2430'), g.fillRect(x - 15, b + d * 0.5, 30, d * 0.36);
}
const blank = (g, w, h) => stones(g, w, h, 8);
const aisle = (g, w, h) => { const m = h / 5.6; stones(g, w, h, 8), ring(g, w * 0.42, h, 1.5 * m, h - 2.4 * m, 0.26 * m); };
const foot = (g, w, h) => { const m = h / 5; stones(g, w, h, 8), ring(g, w / 2, h, w * 0.38, h - w * 0.38 - 0.5 * m, 0.26 * m), arch(g, w / 2, h - 1.9 * m, 0.55 * m, 1.1 * m, BRICK), arch(g, w / 2, h - 1.9 * m, 0.38 * m, 1.1 * m, '#33302f'); };
const portal = (g, w, h) => { stones(g, w, h, 8), arch(g, w / 2, h, w * 0.33, h * 0.5, BRICK), arch(g, w / 2, h, w * 0.27, h * 0.5, '#2b211c'), (g.fillStyle = '#4b3728'), g.fillRect(w * 0.25, h * 0.45, w * 0.24, h * 0.55), g.fillRect(w * 0.51, h * 0.45, w * 0.24, h * 0.55), (g.fillStyle = '#a98a4c'); for (const x of [0.29, 0.55]) for (const y of [0.5, 0.72]) g.fillRect(w * x, h * y, w * 0.16, h * 0.03); (g.fillStyle = '#c8a25a'), g.beginPath(), g.arc(w / 2, h * 0.42, w * 0.15, Math.PI, 0), g.fill(); };
const booth = (g, w, h) => { ground(g, w, h, '#7d3029'), (g.fillStyle = 'rgba(40,8,6,.35)'); for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 1); for (const [x, r] of [[0.24, 0.12], [0.72, 0.14]]) arch(g, w * x, h * (r > 0.13 ? 1 : 0.72), w * r, h * (r > 0.13 ? 0.62 : 0.3), '#e3d9d0'), arch(g, w * x, h * (r > 0.13 ? 1 : 0.7), w * (r - 0.03), h * (r > 0.13 ? 0.6 : 0.26), '#2a2524'); };
const gable = (u0, u1, o0, o1, y0, y1) => { const m = (o0 + o1) / 2; return [{ path: [['L', u0], ['L', u1 + 0.25]], col: TILE, profile: [[o0 + 0.3, y0], [m, y1], [o1 - 0.3, y0]] }, { path: [['L', u0], ['L', u1 + 0.3]], col: STONE, profile: [[o0, y0 - 0.1], [m, y1 - 0.3], [o1, y0 - 0.1]] }]; };
const PORCH = 4, arches = arcade('T', 6.5, 12, 4.1, [[7.9, 10.6]], STONE, PORCH - 0.4, PORCH, 3.9), LEN = 37.17;
const church = {
  name: 'monastiriou-panton saints', at: AT, seed: 24980, levels: 1, gf: LOW, fh: LOW, back: 0, first: 9, paint: STONE,
  ring: OUTLINE,
  // T looks to Μοναστηρίου with the porch, L is the long side along Αγίων Πάντων
  frames: named(['B', 'E', 'R', 'MR', 'M', 'ML', 'T', 'L']), storeys: storeysOf(OUTLINE),
  plain: [['L', 0, 34.3, -0.8, EAVE, 0, STONE], ['L', 34.3, null, -0.8, LOW, 0, STONE], ['E', 2.9, null, -0.8, EAVE, 0, STONE], ['E', 0, 2.9, -0.8, LOW, 0, STONE], ['B', 0, null, -0.8, EAVE, 0, STONE], ...['R', 'MR', 'M', 'ML', 'T'].map((f) => [f, 0, null, -0.8, LOW, 0, STONE]), ['T', 0, 16.8, LOW - 0.4, EAVE, -2.9, STONE]],
  sweeps: [
    { path: [['L', -0.3], ['L', 34.6]], col: TILE, profile: [[0.45, EAVE - 0.1], [-4.1, 12.4]] }, { path: [['L', -0.3], ['L', 34.6]], col: TILE, profile: [[-11.8, 12.4], [-17.2, EAVE - 0.1]] }, { path: [['L', 0], ['L', 34.3]], col: STONE, profile: [[0, EAVE - 0.2], [-4.1, 12.2], [-11.8, 12.2], [-16.8, EAVE - 0.2]] },
    { path: [['L', -0.3], ['L', 34.7]], col: TILE, profile: [[-3.5, 13.7], [-8, 16.3], [-12.4, 13.7]] }, { path: [['L', -0.02], ['L', 34.33]], col: STONE, profile: [[-4, 13.6], [-8, 15.95], [-11.9, 13.6]] },
    { path: [['T', -0.2], ['T', 17]], col: TILE, profile: [[0.4, LOW - 0.05], [-2.9, 6.6]] }, { path: [['T', 3.8], ['T', 12]], col: TILE, profile: [[2.1, LOW - 0.05], [0, 6]] },
    ...gable(34.3, LEN, 0, -4, LOW, 6.9), ...gable(34.3, LEN + 1.75, -4, -6.6, LOW + 0.1, 6.5), ...gable(34.3, LEN + PORCH, -6.5, -12, 5.6, 7.7),
  ],
  boxes: [
    ['L', 0, 34.27, 12.2, 13.7, -11.9, -4, STONE], ['L', 0, 31, EAVE - 0.3, EAVE - 0.1, 0, 0.3, 0xb98873], ['L', 0, 31, 10.2, 10.35, 0, 0.12, RED],
    // the plinth along the garden, and the brick strips that run up the wall
    ['L', 3, 34.2, -0.4, 1.55, 0, 0.9, 0xcdb9a2], ['L', 3, 34.2, 1.55, 1.68, 0, 1, 0xdccdb8], ...[0.1, 30.1, 30.55].map((u) => ['L', u, u + 0.28, 1.6, 10.2, 0, 0.14, RED]), ...up(6, (k) => [['L', 4.15 + 4.35 * k, 4.4 + 4.35 * k, 1.6, 10.2, 0, 0.14, RED]]),
    // round steps to the side door
    ...up(4, (k) => [['L', 4.6 - 0.35 * k, 7.6 + 0.35 * k, -0.4, 0.95 - 0.2 * k, 0, 1.6 + 0.35 * k, MARBLE]]), ['L', 5.2, 7, 0.9, 3.3, 0.04, 0.12, 0x5a3b2a],
    ['T', 6.3, 12.2, -0.4, 1.65, 0, PORCH + 0.3, MARBLE], ...up(9, (k) => [['T', 5.8, 12.7, -0.4, 1.47 - 0.18 * k, 1.7, PORCH + 0.6 + 0.3 * k, k % 2 ? 0xd3cfc6 : MARBLE]]), ...arches.boxes, ['T', 6.5, 6.9, 4, 5.6, 1.7, PORCH, STONE], ['T', 11.6, 12, 4, 5.6, 1.7, PORCH, STONE], ['T', 6.5, 12, 5.5, 5.7, PORCH - 0.35, PORCH + 0.1, RED],
    ...[6.95, 7.75, 10.75, 11.55].flatMap((u) => [['T', u - 0.32, u + 0.32, 3.85, 4.1, PORCH - 0.5, PORCH + 0.05, 0xece8df], ['T', u - 0.3, u + 0.3, 1.65, 1.85, PORCH - 0.5, PORCH + 0.05, 0xece8df]]), ['T', 5.75, 5.85, 0.4, 2.4, PORCH + 2.6, PORCH + 2.7, 0x9c9d9c], ['T', 12.65, 12.75, 0.4, 2.4, PORCH + 2.6, PORCH + 2.7, 0x9c9d9c],
    ['T', 4.05, 4.3, 0, LOW, -0.1, 0.12, RED], ['T', 16.45, 16.8, 0, LOW, -0.1, 0.12, RED], ['T', 0, 0.28, 0, LOW, -0.1, 0.12, RED],
    // the red booth of the candles, before the foot of the tower
    ['T', -0.5, 2.9, -0.4, 2.55, 0.7, 3.1, 0x7d3029], ...up(3, (k) => [['T', -0.8 + 0.45 * k, 3.2 - 0.45 * k, 2.55 + 0.2 * k, 2.77 + 0.2 * k, 0.4 + 0.4 * k, 3.4 - 0.4 * k, k % 2 ? 0x7d4632 : 0x6f3c2c]]),
    // the cross over the nave
    ['T', 7.95, 8.05, 16.2, 17.5, -3.2, -3.1, 0x4a4238], ['T', 7.65, 8.35, 17, 17.1, -3.2, -3.1, 0x4a4238],
  ],
  rounds: [...[6.95, 7.75, 10.75, 11.55].map((u) => ['T', u, PORCH - 0.22, 0.21, 1.7, 3.95, 0xefebe3]), ['T', 6.95, 2.2, 0.21, 1.7, 3.95, 0xefebe3], ['T', 11.55, 2.2, 0.21, 1.7, 3.95, 0xefebe3]],
  boards: [
    ...up(6, (k) => [['L', 4.4 + 4.35 * k, 8.5 + 4.35 * k, 1.6, EAVE, 0.05, 'bay']]), ['L', 0.35, 4.15, 0, EAVE, 0.05, 'blank'],
    ['T', 4.1, 11.9, 6.6, 13.5, -2.85, 'nave'], ['T', 11.95, 16.75, 6.2, EAVE, -2.85, 'aisle'],
    ['T', 0.28, 3.95, 0, 5, 0.05, 'foot'], ['T', 4.35, 6.45, 0, 5, 1.76, 'foot'], ['T', 7.6, 10.9, 1.7, LOW, 1.76, 'portal'], ['T', 12.1, 16.4, 0, 5, 0.05, 'foot'], ['L', 34.4, 37, 0, 5, 0.05, 'foot'], ['T', -0.45, 2.85, 0, 2.5, 3.12, 'booth'], ['L', LEN + 0.75, LEN + 3.05, 0, 2.5, 0.52, 'booth'],
  ],
  pictures: { bay: [180, 408, bay], blank: [160, 440, blank], nave: [352, 311, nave], aisle: [170, 166, aisle], foot: [150, 200, foot], portal: [170, 176, portal], booth: [180, 140, booth] },
  street: [['clear', 'T', 5, 5, 6.5, 'tree'], ['clear', 'T', 6, 4, 7, 'stuff'], ['clear', 'L', 28, 6, 3, 'tree'], ['clear', 'L', 20, 6, 3, 'tree'], ['orange', 'L', 27.5, 2.6, 0.6], ['orange', 'L', 21.5, 2.6, 0.55], ['bush', 'L', 24.6, 2.4, 0.5]],
  glows: [['T', 9.2, 3.2, 4, 2.4, 1.8, 1.1]],
};
const tower = {
  name: 'monastiriou-panton tower', at: AT, seed: 29450, levels: 1, gf: 16.3, fh: 16.3, back: 0, first: 9, paint: STONE,
  // a hand wider than on the map, or its walls and those of the church lay in one plane
  ring: SPIRE, frames: named(['L', 'N', 'E', 'T']), storeys: storeysOf(SPIRE),
  plain: ['L', 'N', 'E', 'T'].map((f) => [f, 0, null, -0.8, 17.4, 0, STONE]),
  boxes: ['L', 'N', 'E', 'T'].flatMap((f) => { const l = 'LE'.includes(f) ? 4.09 : 4.52; return [[f, 0, 0.3, 1.6, 17.3, 0, 0.12, RED], [f, l - 0.3, l, 1.6, 17.3, 0, 0.12, RED]]; }).concat([['T', 2.2, 2.32, 18.9, 20.4, -2.1, -2, 0x4a4238], ['T', 1.85, 2.67, 19.8, 19.92, -2.1, -2, 0x4a4238]]),
  sweeps: [['T', 4.52, 4.09], ['L', 4.09, 4.52]].flatMap(([f, l, d]) => [{ path: [[f, -0.45], [f, l + 0.45]], col: TILE, profile: [[0.45, 17.35], [-d / 2, 18.95], [-d - 0.45, 17.35]] }, { path: [[f, -0.02], [f, l + 0.02]], col: STONE, profile: [[0, 17.3], [-d / 2, 18.6], [-d, 17.3]] }]),
  boards: ['L', 'N', 'E', 'T'].map((f) => [f, 0.3, ('LE'.includes(f) ? 4.09 : 4.52) - 0.3, 0, 17.4, 0.05, 'shaft']), pictures: { shaft: [150, 696, shaft] },
};

// ---- Hotel Rotonda: dark balconies all round, on pillars
const ASH = 0x85888b, COAL = 0x505358, G = 3.9, H = 3.1, y = (k) => G + H * k;
const letters = (g, w, h) => { ground(g, w, h, '#1c2040'), g.save(), g.translate(w * 0.5, h * 0.52), g.rotate(-Math.PI / 2), says(g, 'Hotel Rotonda', 0, 0, h * 0.86, 'black', w * 0.8, '#e9e9ee'), g.restore(); };
const rotonda = {
  name: 'monastiriou-panton rotonda', at: AT, seed: 1373, levels: 9, gf: G, fh: H, back: 0, first: 9, paint: 0x3b3e42,
  ring: [[-28.4, -5.4, 1], [-17.9, 1.97, 1], [-19.2, 3.8, 1], [-15.6, 6.3, 1], [-29.8, 26.5, 0], [-35.4, 22.5, 0], [-27.5, 11.2, 0], [-35.9, 5.3, 1]], frames: { N: { wall: 0 }, S: { wall: 1 }, C: { wall: 2 }, E: { wall: 3 }, W: { wall: 7 } },
  storeys: { 0: [[12.83, 'blind', { tint: 0xb9b2a4 }]], 1: [[2.24, 'blind']], 2: [[4.38, 'blind']], 3: [[17.6, 'blind', { tint: 0xa9a499 }], [24.69, 'blind']], 7: [[13.07, 'blind', { tint: 0x8f8c84 }]] },
  plain: [['N', 0, null, -0.8, G, 0, 0x3a3c3f], ['S', 0, null, -0.8, G, 0, COAL], ['C', 0, null, -0.8, G, 0, COAL], ['E', 0, null, -0.8, G, 0, 0x45474b], ['W', 0, null, -0.8, G, 0, 0x8f8c84], ['C', 0, null, G, y(8), 0.02, 0x4d5054], ['S', 0, null, G, y(8), 0.02, 0x4d5054], ['E', 17.6, null, G, y(8), 0.02, 0x4d5054]],
  panes: [['N', 0.7, 12.2, 0.1, 2.9, 0.05, BIG, CAFE, 4], ['C', 0.7, 3.7, 0.1, 2.7, 0.06, BIG, CAFE, 2], ['E', 1, 17, 0.4, 2.9, 0.05, BIG, OFFICE, 6], ['E', 19.2, 20.6, 0.8, 2.6, 0.05, BIG, OFFICE, 1], ...up(8, (k) => [['N', 0.8, 12, y(k) + 0.25, y(k) + 2.4, 0.05, BIG, 0, 4, k + 1], ['E', 1, 17.2, y(k) + 0.25, y(k) + 2.4, 0.05, BIG, 0, 6, k + 1], ['E', 19.3, 20.7, y(k) + 0.9, y(k) + 2.3, 0.05, BIG, 0, 1, k + 1]])],
  boxes: [
    ...up(8, (k) => [['N', -0.4, 12.9, y(k) - 0.25, y(k), 0, 1.75, 0x2a2b2d], ['N', -0.4, 12.9, y(k) - 0.25, y(k) + 1.05, 1.75, 1.9, ASH], ['N', -0.4, -0.25, y(k) - 0.25, y(k) + 1.05, 0, 1.75, ASH], ['N', 12.75, 12.9, y(k) - 0.25, y(k) + 1.05, 0, 1.75, ASH], ...[3.2, 6.3, 9.4].map((u) => ['N', u, u + 0.12, y(k), y(k) + 2.5, 0, 1.5, 0x4a3a34]),
      ['E', 0, 17.7, y(k) - 0.25, y(k), 0, 1.6, 0x2a2b2d], ['E', 0, 17.7, y(k) - 0.25, y(k) + 1.05, 1.6, 1.75, ASH], ['E', 17.55, 17.7, y(k) - 0.25, y(k) + 1.05, 0, 1.6, ASH], ['E', 19, 21, y(k) - 0.1, y(k) + 0.8, 0, 0.7, 0x5c5f63]]),
    ['N', -0.5, 13, y(8) - 0.25, y(8) + 0.25, -0.1, 1.95, 0x35373a], ['E', -0.1, 24.8, y(8) - 0.25, y(8) + 0.25, -0.1, 1.8, 0x35373a], ['C', -0.1, 4.4, y(8), y(8) + 0.25, -0.1, 0.5, 0x35373a],
    // the pillars under the front, white in the shade
    ...up(5, (k) => [['N', 0.05 + 3 * k, 0.6 + 3 * k, -0.4, G - 0.25, 0.9, 1.6, 0xd2cec6]]), ['N', -0.4, 12.9, G - 0.45, G - 0.2, 0, 1.9, 0xb9b5ad], ['C', 0, 4.38, 2.95, 3.2, 0, 2.6, 0x3a3c40], ['E', -0.1, 18, G - 0.6, G - 0.25, 0, 0.3, 0x35373a],
    // the sign stands out from the front, over the lane beside the house
    ['N', 12.95, 13.2, 5.2, 21.6, 1.2, 2.75, 0x1c2040],
  ],
  boards: [['W', -2.72, -1.22, 5.3, 21.5, 0.4, 'name', 0.6], ['S', 0.95 - 3.9, 2.45 - 3.9, 5.3, 21.5, -12.85, 'name', 0.6]], pictures: { name: [70, 756, letters] },
  glows: [['N', 6.4, 2.2, 5, 2.6, 2.1, 1.2], ['C', 2.2, 1.6, 3, 2.6, 2.2, 1.3]],
};

// ---- the brown offices over Alpha Bank
const MUD = 0x9c8874, G1 = 4.3, H1 = 2.95, y1 = (k) => G1 + H1 * k, row = (f, a, z) => up(6, (k) => { const v = y1(k + 1); return [[f, a, z, v + 0.05, v + 0.3, 0, 0.75, 0xa89380], [f, a, z, v + 0.3, v + 1.05, 0, 0.12, 0x8b7866], [f, a, z, v + 2.5, v + 2.95, 0, 0.2, 0x8b7866], ...Array.from({ length: Math.floor((z - a) / 3.4) }, (_, i) => [f, a + 1.2 + i * 3.4, a + 1.5 + i * 3.4, v - 0.2, v + 0.05, 0, 0.65, 0x8b7866])]; });
const offices = {
  name: 'monastiriou-panton offices', at: AT, seed: 25641, levels: 8, gf: G1, fh: H1, back: 0, first: 9, paint: MUD, worn: 0.35,
  ring: [[24.2, 39.1, 0], [14.6, 52.4, 0], [4.1, 45.2, 0], [-1.1, 52.7, 0], [-4.5, 50.3, 0], [-8.3, 55.8, 0], [-17.1, 49.8, 1], [-1.2, 26.8, 1], [2.8, 29.6, 1], [5.4, 25.9, 1]], frames: { W: { wall: 6 }, C: { wall: 7 }, D: { wall: 8 }, N: { wall: 9 } },
  storeys: { 6: [[27.96, 'blind']], 7: [[4.88, 'blind']], 8: [[4.52, 'blind']], 9: [[22.97, 'blind']] },
  plain: [['N', 0, null, -0.8, G1, 0, 0x3b3631], ['C', 0, null, -0.8, G1, 0, 0x857564], ['D', 0, null, -0.8, G1, 0, 0x857564], ['W', 0, null, -0.8, G1, 0, 0x857564, 0.6]],
  panes: [
    ...up(6, (k) => [['N', 1, 21.8, y1(k + 1) + 1.05, y1(k + 1) + 2.5, 0.06, BIG, OFFICE, 14, k + 2], ['W', 1.2, 21.2, y1(k + 1) + 1.05, y1(k + 1) + 2.5, 0.06, BIG, OFFICE, 14, k + 2]]), ['N', 0.8, 22.3, G1 + 0.55, G1 + 2.55, 0.62, BIG, OFFICE, 14, 1], ['W', 1.2, 21.2, G1 + 0.7, G1 + 2.4, 0.06, BIG, OFFICE, 14, 1],
    ['N', 15.3, 18.2, 0.1, 2.7, 0.07, BIG, OFFICE, 2], ['N', 2, 6.4, 0.2, 2.8, 0.07, BIG, SMALL, 2], ['W', 3, 9, 0.6, 2.9, 0.06, BIG, SMALL, 3],
  ],
  boxes: [
    ...row('N', 0.6, 22.2), ...row('W', 0.8, 21.6), ['N', 0, 0.65, G1, y1(7), 0, 0.5, 0xa08c78], ['N', 22.2, 22.97, G1, y1(7), 0, 0.5, 0xa08c78], ['N', -0.1, 23, y1(7) - 0.45, y1(7) + 0.3, 0, 0.55, 0xa08c78], ['W', 0, 22, y1(7) - 0.45, y1(7) + 0.3, 0, 0.5, 0xa08c78],
    // the first storey stands out under a lip of tin, with pale frames
    ['N', 0.5, 22.6, G1 - 0.2, G1 + 0.5, 0, 0.62, 0x8f8375], ['N', 0.4, 22.7, G1 + 2.55, G1 + 2.95, 0, 0.95, 0xaab0b0], ...up(15, (k) => [['N', 0.8 + 1.535 * k, 0.88 + 1.535 * k, G1 + 0.5, G1 + 2.55, 0.62, 0.7, 0xb9bdba]]),
    ...[0.2, 7, 13.9, 21.2].map((u) => ['N', u, u + 0.9, -0.4, G1 - 0.2, 0, 1.1, 0xa29a8d]), ['N', 0, 22.97, G1 - 0.55, G1 - 0.15, 0, 1.05, 0x7f7468], ['N', 18.4, 20.9, 0, 3, 0, 0.1, 0x8f8f8c],
    ...up(4, (k) => [['W', 5 + 5 * k, 5.6 + 5 * k, -0.4, G1, 0, 0.2, 0xa29a8d]]),
  ],
  boards: [['N', 15, 21, 2.75, 3.35, 0.2, 'alpha', 0.6], ['N', 19, 20.2, 0.6, 2.3, 0.14, 'atm', 0.8], ['N', 8, 13.6, 0, 3.2, 0.06, 'gate'], ['W', 10.6, 14.8, 0, 2.8, 0.06, 'gate']],
  pictures: { alpha: plate(480, 48, '#d3d5d6', [['ALPHA BANK', 0.54, 'round', 34, '#2a3a66']]), atm: [90, 128, (g, w, h) => { ground(g, w, h, '#25407c'), (g.fillStyle = '#dfe6ee'), g.fillRect(12, 14, w - 24, 44), (g.fillStyle = '#5a7fb5'), g.fillRect(18, 20, w - 36, 32), (g.fillStyle = '#c9ccd0'), g.fillRect(18, 70, w - 36, 40); }], gate: [280, 160, (g, w, h) => { slats(g, 0, 0, w, h, '#4b443e'); (g.fillStyle = '#2f2a27'), g.fillRect(w * 0.48, 0, w * 0.04, h); }] },
  street: [['kiosk', 'N', 21.5, 6.2, 3]], glows: [['N', 17, 1.6, 4, 2.6, 2.2, 1.6]],
};

// ---- the flats over BaristART and the spare parts of Μαραγκάκης
const CREAM = 0xd0c8b3, G2 = 5.3, H2 = 3, NAVY = 0x22335c, L2 = 23.79;
const barista = (g, w, h) => { ground(g, w, h, '#22335c'), says(g, 'Barist', w * 0.31, h * 0.46, w * 0.52, 'round', h * 0.68, '#dfe6f2'), says(g, 'ART', w * 0.76, h * 0.46, w * 0.36, 'black', h * 0.66, '#f4f7fb'), (g.fillStyle = '#dfe6f2'), g.fillRect(w * 0.04, h * 0.84, w * 0.62, h * 0.05); };
const flats = {
  name: 'monastiriou-panton barista', at: AT, seed: 26325, levels: 8, gf: G2, fh: H2, back: 0, first: 1, paint: CREAM, worn: 0.3, slab: [0.25, 0xd6cfbc], flats: { rail: 'glass', iron: 0x8d979c, cloth: 0x5f8f80, stripes: false },
  ring: [[-14.8, -26, 0], [-10.9, -37.7, 0], [-8.5, -35.5, 0], [-6.8, -38.1, 0], [-2.6, -35.3, 0], [6.8, -46.3, 0], [16.2, -38.9, 1], [1.5, -20.2, 1], [-2.5, -23, 1], [-4.8, -19.5, 1]], frames: { S: { wall: 6 }, K: { wall: 7 }, J: { wall: 8 }, W: { wall: 9 } },
  storeys: { 6: [[7.6, 'flats'], [10.4, 'blind'], [22.6, 'flats', { cloth: 0x2f8f86 }], [L2, 'blind']], 7: [[4.88, 'blind']], 8: [[4.19, 'blind']], 9: [[1.2, 'blind'], [11.93, 'flats']] },
  plain: [['S', 0, 11.7, -0.8, G2, 0, NAVY], ['S', 11.7, null, -0.8, G2, 0, 0xb9b3a4], ['K', 0, null, -0.8, G2, 0, NAVY], ['J', 0, null, -0.8, G2, 0, 0x2c3a5c], ['W', 0, null, -0.8, G2, 0, 0x35456c]],
  panes: [['S', 0.6, 5.2, 0.1, 3, 0.05, BIG, CAFE, 3], ['S', 5.4, 9.6, 0.1, 3, 0.05, BIG, CAFE, 3], ['K', 0.4, 4.4, 0.1, 3, 0.05, BIG, CAFE, 3], ['W', 6, 11, 0.1, 2.9, 0.05, BIG, CAFE, 3], ['S', 14.7, 17.6, 0.1, 2.5, 0.06, BIG, OFFICE, 3], ['S', 18.8, 22.8, 0.5, 2.7, 0.06, BIG, SMALL, 2], ['S', 12.1, 13.9, 3.2, 4.6, 0.05, BIG, 0, 2], ...up(7, (k) => [['S', 8.5, 9.5, G2 + H2 * k + 1, G2 + H2 * k + 2.3, 0.05, BIG, 0, 1, k + 1], ['K', 1.6, 3.2, G2 + H2 * k + 1, G2 + H2 * k + 2.3, 0.05, BIG, 0, 1, k + 1]])],
  boxes: [
    ...entrance('S', 12.2, 13.8, 2.6, { wood: 0xdadad6, glass: 0.3, light: 0.4, jamb: 0xb9b3a4 }).boxes, ['S', 14.05, 14.3, -0.4, G2, 0, 0.12, 0xa8a294], ['S', 23, L2, 0, 2.7, 0, 0.1, 0x33343a], ['S', 18, 18.8, 0, 2.7, 0, 0.1, 0x33343a], ['S', 13.7, 14.3, 2.9, 3.4, 0, 0.35, 0xd9dad6],
    ['S', -0.05, 11.7, 3.35, G2, 0, 0.16, NAVY], ['K', 0, 4.95, 3.35, G2, 0, 0.16, NAVY], ['S', 9.6, 11.7, 0, 3.4, 0, 0.14, 0x1a2542], ['S', 7.4, 11.7, 4, G2, 0.16, 0.2, 0x3b73b5],
    // the storeys over the corner stand on blue pillars
    ...[0.1, 3.7, 7.4, 10.9].map((u) => ['W', u, u + 0.95, -0.4, G2, 0, 0.75, u ? 0x2c4470 : 0x7ea3cc]), ['W', 0, 11.93, G2 - 0.6, G2, 0, 0.6, 0xcfc8b6], ['W', 1.5, 3.3, 2.2, 4.4, 0.05, 0.12, 0x5e93cc], ['J', 0, 0.8, -0.4, G2, 0, 0.2, 0x2c4470],
  ],
  cloths: [['S', 0, 9.6, 3.4, 2.3, 0.8, 0x4a558c, 0.18], ['K', 0.1, 4.9, 3.4, 1.8, 0.7, 0x4a558c, 0.18]],
  boards: [
    ['S', 0.8, 5.4, 4, 5.1, 0.24, 'barista', 0.9], ['K', 1.2, 4.6, 4, 4.9, 0.24, 'barista', 0.9], ['S', 9.8, 10.7, 1.7, 2.7, 0.16, 'bee', 0.6], ['S', 9.8, 10.7, 0.5, 1.5, 0.16, 'bee', 0.6], ['W', 4.9, 6.9, 0.7, 2.7, 0.1, 'bee', 0.6], ['W', 11.05, 11.8, 1, 3.2, 0.77, 'juice'],
    ['S', 14.4, 17.8, 3.4, 5.1, 0.14, 'family', 0.3], ['S', 14.4, 17.8, 2.6, 3.35, 0.14, 'insurance', 0.6], ['S', 18, L2, 4.7, 5.25, 0.14, 'makers', 0.4], ['S', 18, L2, 3.5, 4.7, 0.14, 'parts', 0.6], ['S', 18, L2, 2.7, 3.5, 0.16, 'marag', 0.8], ['S', 18.1, 18.7, 0.9, 2.5, 0.12, 'badges', 0.3],
  ],
  pictures: {
    barista: [430, 102, barista], bee: plate(90, 100, '#1a2542', [['B', 0.52, 'fat', 88, '#c9d2e2']]), juice: [80, 220, (g, w, h) => { ground(g, w, h, '#cfe3e6'), (g.fillStyle = '#e08a3a'), g.fillRect(18, 26, 44, 66), (g.fillStyle = '#c9574a'), g.fillRect(14, 134, 20, 62), (g.fillStyle = '#6a9a4a'), g.fillRect(44, 126, 20, 70); }],
    family: [320, 160, (g, w, h) => { ground(g, w, h, '#b39a80'); for (const [x, y, r, c] of [[0.3, 0.75, 0.3, '#e9e2d6'], [0.72, 0.72, 0.34, '#ddd3c6'], [0.5, 0.9, 0.2, '#efe9df']]) (g.fillStyle = c), g.beginPath(), g.ellipse(w * x, h * y, w * r * 0.6, h * r * 1.2, 0, 0, 7), g.fill(); for (const [x, c] of [[0.34, '#5a3c2a'], [0.7, '#4a3428']]) (g.fillStyle = c), g.beginPath(), g.arc(w * x, h * 0.32, 24, 0, 7), g.fill(); }],
    insurance: plate(320, 70, '#ddd3cd', [['ΑΣΦΑΛΙΣΤΙΚΟ ΓΡΑΦΕΙΟ', 0.36, 'plain', 26, '#a08a8a']]), makers: [560, 54, (g, w, h) => { ground(g, w, h, '#d8d2c8'), says(g, 'BOSCH', w * 0.3, h * 0.35, 90, 'fat', 20, '#b0403a'), says(g, 'HEPU', w * 0.47, h * 0.35, 80, 'fat', 20, '#3a3a40'), says(g, 'VDO', w * 0.63, h * 0.35, 70, 'fat', 20, '#5a5f70'), says(g, 'metelli', w * 0.55, h * 0.76, 100, 'round', 20, '#6a6a70'), (g.fillStyle = '#3f7f9a'), g.fillRect(8, 26, 66, 22), (g.fillStyle = '#8a8680'), g.fillRect(100, 34, 130, 10); }],
    parts: plate(580, 120, '#34373f', [['ΑΝΤΑΛΛΑΚΤΙΚΑ ΑΥΤΟΚΙΝΗΤΩΝ', 0.3, 'plain', 38, '#f0f0f0'], ['VW - AUDI - SEAT - SKODA', 0.72, 'plain', 38, '#f0f0f0']]), marag: [580, 80, (g, w, h) => { ground(g, w, h, '#ece9ea'), says(g, 'PARTS', w * 0.13, h * 0.5, 110, 'round', 30, '#5a5f70', 400), says(g, 'ΜΑΡΑΓΚΑΚΗΣ', w * 0.62, h * 0.46, w * 0.66, 'fat', 56, '#cf2340'); }],
    badges: [60, 160, (g, w, h) => { ground(g, w, h, '#33343a'), (g.strokeStyle = '#d9d9de'), (g.lineWidth = 3); for (let k = 0; k < 4; k++) g.beginPath(), g.arc(15 + k * 10, 24, 8, 0, 7), g.stroke(); says(g, 'Audi', w / 2, 48, 44, 'round', 16, '#c9404a'), says(g, 'ŠKODA', w / 2, 86, 50, 'round', 14, '#e0e0e4'), g.beginPath(), g.arc(w / 2, 126, 17, 0, 7), g.stroke(), says(g, 'VW', w / 2, 127, 26, 'round', 15, '#e0e0e4'); }],
  },
  street: [['clear', 'S', 1, 4, 2.5, 'tree'], ['clear', 'S', 6, 3, 2, 'tree'], ['clear', 'S', 13, 3, 2.5, 'tree'], ['clear', 'S', 19, 3, 2.5, 'tree'], ['mulberry', 'S', 8.5, 3.6, 1.25], ['bush', 'W', 1, 3, 0.4]],
  glows: [['S', 3, 1.6, 4, 2.8, 2.4, 1.8], ['S', 7.5, 1.6, 4, 2.8, 2.4, 1.8], ['S', 20.6, 1.4, 4, 2.4, 2.3, 1.9]],
};

// ---- the flats with round balconies, over the pharmacy and Pegasos
const BONE = 0xcfcabc, G3 = 5.4, H3 = 3, y3 = (k) => G3 + H3 * k, L3 = 21.62, AT3 = [-1266, -1502];
const BAYS = [[1.8, 6.2], [6.6, 11.6], [12, 15.4], [15.8, 18.2], [18.5, 21.2]], bowed = (k, i) => (i === 1 && (k === 1 || k === 4)) || (i === 4 && (k === 1 || k === 4));
const bows = {
  name: 'monastiriou-panton pegasos', at: AT3, seed: 26324, levels: 9, gf: G3, fh: H3, back: 0, first: 9, paint: BONE, worn: 0.3,
  ring: [[2.3, -4.1, 1], [-10.8, 13.1, 0], [-20.2, 5.7, 0], [-22.8, 4, 0], [-17.2, -3.2, 0], [-15, -1.5, 0], [-11.7, -5.9, 0], [-13.6, -7.4, 0], [-9.3, -13, 1]], frames: { S: { wall: 0 }, E: { wall: 8 } }, storeys: { 0: [[L3, 'blind']], 8: [[14.62, 'blind']] },
  plain: [['S', 0, null, -0.8, G3, 0, 0xb5b0a5], ['E', 0, null, -0.8, G3, 0, 0xc4beb1]],
  panes: [...up(8, (k) => BAYS.map(([a, z], i) => ['S', a + 0.5, z - 0.5, y3(k) + 0.15, y3(k) + 2.4, 0.05, BIG, 0, i < 2 ? 2 : 1, k + 1])), ['S', 17.4, 21.4, 0.1, 2.9, 0.06, BIG, SMALL, 3], ['S', 14.6, 16.7, 0.1, 2.9, 0.06, BIG, PHARMACY, 2], ['S', 11.2, 13.6, 3.6, 4.9, 0.05, BIG, 0, 2], ['E', 9.6, 14, 0.1, 2.9, 0.06, BIG, SMALL, 3]],
  boxes: [
    ...up(7, (k) => BAYS.flatMap(([a, z], i) => (bowed(k, i) ? [] : [['S', a, z, y3(k + 1) - 0.2, y3(k + 1), 0, 1.5, 0xd9d4c7], ['S', a, z, y3(k + 1), y3(k + 1) + ((k + i) % 3 ? 0.95 : 0.3), 1.38, 1.5, 0xd9d4c7], ['S', a, a + 0.1, y3(k + 1), y3(k + 1) + 0.95, 0, 1.4, 0xc9c4b7], ['S', z - 0.1, z, y3(k + 1), y3(k + 1) + 0.95, 0, 1.4, 0xc9c4b7]]))),
    ['S', 1, L3, G3 - 0.25, G3, 0, 1.3, 0xcfcabd], ['S', 1, L3, G3, G3 + 0.75, 1.18, 1.3, 0xbdb7a9], ['S', 0.1, 0.5, 0, y3(8), 0, 0.2, 0xc2bcaf], ['S', 1.2, 1.6, 0, y3(8), 0, 0.2, 0xc2bcaf],
    ['S', 0.1, 10.5, 4.95, 5.15, 0, 0.4, 0xb5452f], ['S', 0.1, 10.5, 3.35, 4.95, 0, 0.36, 0xe9e8e4], ['S', 0.1, 10.5, 3.15, 3.35, 0, 0.4, 0xb5452f], ['S', 7.4, 7.7, 0, 3.2, 0, 0.14, 0x4a4648], ['S', 10.7, 14.1, 3.1, 3.5, 0, 0.7, 0xe8e8e6],
    ...entrance('S', 11.3, 13, 2.7, { wood: 0xe4e4e0, glass: 0.4, light: 0, jamb: 0xb9b4aa }).boxes, ['S', 17.2, L3, 3, 4.9, 0, 0.55, 0xd3d1ca], ['E', 9.5, 14.62, 3, 4.9, 0, 0.55, 0xd3d1ca],
  ],
  rounds: up(7, (k) => BAYS.flatMap(([a, z], i) => (bowed(k, i) ? [['S', (a + z) / 2, 0.1, (z - a) / 2, y3(k + 1) - 0.35, y3(k + 1) + 0.15, 0xd9d4c7, -90, 90]] : []))),
  rails: [...up(7, (k) => BAYS.flatMap(([a, z], i) => (bowed(k, i) ? [['S', a + 0.5, z - 0.5, y3(k + 1) + 0.15, 0.85, 1.5, 'bars', 0x3a3430]] : (k + i) % 3 ? [] : [['S', a, z, y3(k + 1) + 0.3, 0.7, 1.44, 'bars', 0x3a3430]]))), ['S', 1, L3, G3 + 0.75, 0.4, 1.24, 'bars', 0x3a3430]],
  cloths: [[1, 0], [1, 1], [1, 2], [3, 0], [2, 2], [2, 3], [4, 1], [5, 3], [6, 0], [6, 2]].map(([k, i]) => ['S', BAYS[i][0], BAYS[i][1], y3(k) + 2.7, 1.4, 0.9, 0xe2e0d9, 0.05]),
  boards: [
    ['S', 0.2, 7.4, 0, 3.15, 0.08, 'shut'], ['S', 7.7, 10.5, 0, 3.15, 0.08, 'shut2'], ['S', 14.3, 16.9, 3.3, 4.8, 0.14, 'pharm', 0.5], ['S', 13.8, 14.25, 1, 2.9, 0.12, 'green', 0.9], ['S', 17.5, 21.3, 3.4, 4.7, 0.6, 'pegasos', 0.9], ['E', 10, 14.2, 3.4, 4.7, 0.6, 'pegasos', 0.9],
  ],
  pictures: {
    shut: [420, 184, (g, w, h) => { slats(g, 0, 0, w, h, '#37332f'), scrawl(g, 40, 130, h * 0.42, 60, '#9a9590', 6), scrawl(g, 240, 120, h * 0.3, 26, '#b3a63a', 5), scrawl(g, 260, 100, h * 0.62, 30, '#8d8780', 5); }], shut2: [170, 190, (g, w, h) => { slats(g, 0, 0, w, h, '#37332f'), scrawl(g, 30, 80, h * 0.3, 24, '#b3a63a', 5); }],
    pharm: [260, 150, (g, w, h) => { ground(g, w, h, '#ddd2bd'), (g.fillStyle = 'rgba(120,100,70,.25)'); for (let x = 0; x < w; x += 9) g.fillRect(x, 0, 2, h); says(g, 'ΦΑΡΜΑΚΕΙΟ', w / 2, h * 0.42, w * 0.94, 'fat', 42, '#b5432f'); }], green: [50, 210, (g, w, h) => { ground(g, w, h, '#1f8a52'), [...'ΦΑΡΜΑΚΕΙΟ'].forEach((c, k) => says(g, c, w / 2, 16 + k * 22, 30, 'fat', 21, '#e9f5ee')); }],
    pegasos: [400, 137, (g, w, h) => { ground(g, w, h, '#eceae8'), says(g, 'PEGASOS', w * 0.66, h * 0.36, w * 0.6, 'round', 50, '#2f3550'), (g.fillStyle = '#2f4f9a'), g.fillRect(w * 0.36, h * 0.8, w * 0.6, h * 0.09), (g.fillStyle = '#d5482f'), g.beginPath(), g.moveTo(24, 34), g.lineTo(104, 50), g.lineTo(84, 98), g.lineTo(54, 66), g.fill(), (g.fillStyle = '#2f3f7a'), g.beginPath(), g.moveTo(30, 60), g.lineTo(78, 78), g.lineTo(120, 60), g.lineTo(94, 112), g.lineTo(62, 100), g.fill(), says(g, 'SAFETY', w * 0.66, h * 0.66, w * 0.4, 'round', 18, '#5a5f70', 400); }],
  },
  street: [['clear', 'S', 5, 3, 3, 'tree'], ['clear', 'S', 14, 3, 3, 'tree'], ['orange', 'S', 9, 3.2, 1.15]], glows: [['S', 19.4, 1.5, 4, 2.7, 2.4, 1.8], ['S', 15.6, 1.4, 3, 2.7, 2.4, 1.8]],
};

// ---- the narrow house beside it on Μοναστηρίου, over its deep porch
const OLD = 0xd3cab4, side = {
  name: 'monastiriou-panton porch', at: AT, seed: 26320, levels: 6, gf: 5.2, fh: 3, back: 1, first: 1, paint: OLD, worn: 0.45, slab: [0.25, 0xcfc6b2], flats: { rail: 'bars', iron: 0xbab6aa, cloth: 0xc9c6b4, stripes: false },
  ring: [[-24.1, -31.9, 0], [-19.7, -45.2, 0], [-9.2, -42.3, 0], [-10.9, -37.7, 0], [-14.8, -26, 1]], frames: { W: { wall: 4 } }, storeys: { 4: [[10.4, 'flats'], [11.01, 'blind']] }, plain: [['W', 0, null, -0.8, 5.2, 0, 0xa89f8c, 0.6]],
  panes: [['W', 7, 10, 0.1, 2.5, 0.06, BIG, SMALL, 3], ['W', 4.9, 6.3, 2.8, 4.4, 0.05, BIG, 0, 2]],
  boxes: [['W', 0, 0.8, -0.4, 5.2, 0, 1.1, 0xb0a692], ['W', 10.2, 11, -0.4, 5.2, 0, 1.1, 0xb0a692], ['W', 0, 11, 4.6, 5.2, 0, 1.1, 0x93897a], ['W', 1, 4.4, 2.8, 3.4, 0, 0.3, 0xe0a22a], ['W', 1, 4.4, 2.5, 2.8, 0, 0.3, 0xc0392b], ...entrance('W', 4.9, 6.3, 2.5, { wood: 0xd6d5cf, glass: 0.3, light: 0, jamb: 0xb0a692 }).boxes],
  boards: [['W', 7, 10.1, 2.7, 3.6, 0.12, 'glare', 0.2], ['W', 1, 4.4, 0, 2.5, 0.06, 'shut'], ['W', 9.6, 10.6, 3, 5, 1.2, 'dab', 0.5]],
  pictures: { glare: glare('#d9d2c2', '#a8573f', 260), shut: [240, 170, (g, w, h) => slats(g, 0, 0, w, h, '#8c857a')], dab: [90, 180, (g, w, h) => { ground(g, w, h, '#dfe0cd'), (g.strokeStyle = '#7fa08a'), (g.lineWidth = 4), g.strokeRect(4, 4, w - 8, h - 8), [...'DAB'].forEach((c, k) => says(g, c, w / 2, 48 + k * 42, 50, 'round', 38, '#6f9a86')); }] },
  glows: [['W', 8.5, 1.5, 3, 2.5, 2.1, 1.4]],
};
export const PORTRAITS = { '15_21': { 24980: church, 29450: tower, 1373: rotonda, 25641: offices, 26325: flats, 26320: side }, '15_20': { 26324: bows } };
