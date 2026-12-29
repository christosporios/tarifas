// Πλατεία Αμερικής: Πατησίων with Κύπρου, measured on panoramas of April and July 2022 (Mapillary 959711635427024, 523884569505584, 439978744734827, 110804011643730, 303277045329261, 391042723114738, 1039724166687344, 431761232322828, 530664441759595, 5921387354541983, 1256409005101480, 3110316515857986).
import { BIG, CLOTHES, DOOR, OFFICE, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [-20, -3188];
/** A bay with a door to the balcony, in the wall shader. */
const BALCONY = 3;
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** All pictures of a corner lie on one sheet: a little smaller than they were drawn, and none may paint over its edge. */
const LESS = 0.9;
const kept = (all) => Object.fromEntries(Object.entries(all).map(([k, [w, h, draw]]) => { const [W, H] = [Math.round(w * LESS), Math.round(h * LESS)]; return [k, [W, H, (g) => { g.save(), g.beginPath(), g.rect(0, 0, W, H), g.clip(), g.scale(W / w, H / h), draw(g, w, h), g.restore(); }]]; }));
const blob = (g, x, y, rx, ry, col, turn = 0) => ((g.fillStyle = col), g.beginPath(), g.ellipse(x, y, rx, ry, turn, 0, 7), g.fill());
/** A roller shutter that somebody has sprayed on. */
const shutter = (seed, col, line, tag) => (g, w, h) => {
  ground(g, w, h, col);
  for (let y = 0; y < h; y += 6) (g.fillStyle = line), g.fillRect(0, y, w, 1.6), (g.fillStyle = 'rgba(255,255,255,.1)'), g.fillRect(0, y + 2, w, 1.4);
  if (!tag) return;
  const r = dice(seed); g.lineJoin = g.lineCap = 'round';
  for (let k = 0; k < tag; k++) {
    const x = w * (0.08 + (0.86 * k) / tag), q = (0.8 * w) / tag, y = h * 0.42, t = h * 0.42;
    for (const [col2, wide] of [['#15161a', 11], ['#c9c9c4', 4]]) (g.strokeStyle = col2), (g.lineWidth = wide), g.beginPath(), g.moveTo(x, y + t), g.bezierCurveTo(x - 6, y + t * 0.3, x + q * 0.2, y - 12, x + q * 0.55, y + 8 + 14 * (k % 2)), g.bezierCurveTo(x + q * 1.2, y + t * 0.2, x + q * 0.7, y + t * 0.5, x + q, y + t * 0.95), g.stroke();
  }
  for (let k = 0; k < 9; k++) { let x = w * r(), y = h * (0.2 + 0.75 * r()); (g.strokeStyle = ['#17181b', '#b4552f'][k % 5 ? 0 : 1]), (g.lineWidth = 2), g.beginPath(), g.moveTo(x, y); for (let q = 0; q < 4; q++) g.quadraticCurveTo(x + 16 * r(), y + 24 * (r() - 0.5), (x += 9 * r()), (y += 14 * (r() - 0.5))); g.stroke(); }
};

/** Bills pasted one over the other, too far gone to read. */
const bills = (seed, back) => (g, w, h) => {
  ground(g, w, h, back); const r = dice(seed);
  for (let k = 0; k < w / 2; k++) {
    const x = w * r() - 12, y = h * (0.05 + 0.85 * r()), a = 18 + 20 * r(), b = a * (1.1 + 0.4 * r());
    (g.fillStyle = ['#a9a7a0', '#9a9892', '#77778f', '#a89a4a', '#5a7488', '#8d918a', '#93584a', '#b5b2aa'][Math.floor(8 * r())]), g.fillRect(x, y, a, b), (g.fillStyle = 'rgba(40,40,46,.6)'), g.fillRect(x + 3, y + 3, a - 6, 5);
    for (let q = 12; q < b - 4; q += 4) (g.fillStyle = 'rgba(50,50,56,.35)'), g.fillRect(x + 3, y + q, (a - 6) * (0.6 + 0.4 * r()), 1.5);
  }
  for (let k = 0; k < 5; k++) (g.fillStyle = back), g.beginPath(), g.moveTo(w * r(), h * r()), g.lineTo(w * r(), h * r()), g.lineTo(w * r(), h * r()), g.fill();
};
const ledge = (path, y, deep, high, col) => ({ path, col, profile: [[0, y - 0.18], [deep, y - 0.18], [deep, y + high], [deep - 0.1, y + high], [deep - 0.1, y + 0.02], [0, y + 0.02]] });

// ---- the corner house of Κύπρου: grey plaster, an arcade along Πατησίων, shops behind it
const CEMENT = 0x87827f, POST = 0x85827f, SOOT = 0x5a5653, YM = [0, 1, 2, 3, 4].map((k) => 4.5 + 2.95 * k), DEEP = -4.75;
const wares = (seed, back, cols) => (g, w, h) => { ground(g, w, h, back); const r = dice(seed); for (let q = 0; q < 6; q++) { (g.fillStyle = 'rgba(225,220,205,.5)'), g.fillRect(0, h * (0.2 + q * 0.14), w, 2); for (let x = 3; x < w - 8; x += 11) (g.fillStyle = cols[Math.floor(cols.length * r())]), g.fillRect(x, h * (0.2 + q * 0.14) - h * (0.05 + 0.05 * r()), 9, h * 0.06); } (g.fillStyle = '#15120f'), g.fillRect(w * 0.4, h * 0.18, w * 0.24, h * 0.82), (g.fillStyle = '#fff2cf'), g.fillRect(w * 0.1, h * 0.06, w * 0.8, 3); };
const grey = {
  name: 'plateia-amerikis stoa', at: AT, seed: 2143, levels: 6, gf: 4.5, fh: 2.95, back: 0, first: 9, sun: true, paint: CEMENT,
  ring: [[-43.8, -16.3, 2], [-37.5, -15.8, 2], [-36.7, -21.1, 2], [-38.5, -21.4, 2], [-38, -24.4, 2], [-29.7, -24.5, 2], [-29.6, -26.2, 2], [-22.8, -26.5, 2], [-23.1, -25.2, 2], [-19.6, -25.5, 2], [-19.5, -27.1, 0], [-4.1, -26.3, 1], [-7.8, -4.8, 1], [-12.5, -5.6, 1], [-13, -1.7, 1], [-44.5, -4, 0]],
  frames: { E: { wall: 11 }, U: { wall: 12 }, V: { wall: 13 }, S: { wall: 14 }, K: { wall: 11, from: [0, DEEP], to: [18.2, DEEP] }, end: { wall: 11, from: [18.2, DEEP], to: [18.2, 0] } },
  storeys: { 11: [[21.82, 'blind']], 12: [[4.77, 'blind']], 13: [[3.93, 'blind']], 14: [[31.58, 'blind']] },
  plain: [['E', 18.2, null, -0.8, 4.5, 0, SOOT], ['E', 0, 18.2, 4.1, 4.5, 0, CEMENT], ['U', 0, null, 4.1, 4.5, 0, CEMENT], ['V', 0, null, -0.8, 4.5, 0, SOOT], ['S', 0, null, -0.8, 4.5, 0, 0x8b8379], ['K', 0, null, -0.8, 4.5, 0, SOOT], ['end', 0, null, -0.8, 4.5, 0, SOOT]],
  panes: [['K', 7, 8.6, 0, 3, 0.05, DOOR], ['S', 21.6, 23.6, 0, 2.6, 0.05, DOOR], ['S', 3, 5.6, 0.2, 2.8, 0.05, BIG, SMALL],
    ...YM.flatMap((y, k) => [['E', 0.6, 5, y, y + 2.8, 0.03, BALCONY, 0, 2, k + 1], ['E', 6.5, 12.1, y, y + 2.8, 0.03, BALCONY, 0, 2, k + 1], ['E', 13.7, 18, y, y + 2.8, 0.03, BALCONY, 0, 2, k + 1], ['E', 18.8, 21.4, y, y + 2.8, 0.03, WINDOW, 0, 1, k + 1], ['V', 0.7, 3.6, y, y + 2.8, 0.03, BALCONY, 0, 1, k + 1], ['U', 0.3, 2.9, y, y + 2.8, 0.03, BALCONY, 0, 1, k + 1], ['S', 1, 19, y, y + 2.8, 0.03, BALCONY, 0, 6, k + 1], ['S', 21, 29.6, y, y + 2.8, 0.03, BALCONY, 0, 3, k + 1]])],
  boxes: [
    ...[0, 3, 6, 9.05, 12, 14.9, 17.75].map((u) => ['E', u, u + 0.5, -0.8, 4.12, -0.55, 0.03, POST]), ['V', 0, 0.45, -0.8, 4.5, 0, 0.12, POST], ['V', 3.55, 3.93, -0.8, 4.5, 0, 0.1, POST], ['S', 31, 31.58, -0.8, 4.5, 0, 0.12, POST], ['S', 27.6, 28.1, -0.8, 4.5, 0, 0.1, POST], ['S', 23.9, 24.4, -0.8, 4.5, 0, 0.1, POST],
    // walls that stand forward between the balconies, from the arcade to the eaves
    ...[[0, 0.35], [5.35, 6.1], [12.55, 13.35], [18.1, 18.5]].map(([a, z]) => ['E', a, z, 4.5, 19.25, 0, 0.22, 0x928d8a]), ['U', 3.6, 4.77, 4.5, 19.25, 0, 0.12, 0x978d88], ['S', 30.6, 31.58, 4.5, 19.25, 0, 0.12, 0x978d88], ['S', 19.4, 20.4, 4.5, 19.25, 0, 0.16, 0x7f7a76],
    ['E', 18.3, 21.82, 2.95, 3.85, 0, 0.35, 0xc9c4ba], ['K', 8.95, 11.75, 3.1, 4, 0, 0.3, 0xd08a2c], ['K', 11.95, 14.2, 3.1, 4, 0, 0.22, 0x2b2c2e], ['K', 14.45, 17, 3.1, 4, 0, 0.25, 0xa3241f],
    ...[[5.5, 0], [12.7, 1], [5.5, 3], [12.7, 2]].map(([u, k]) => ['E', u, u + 0.75, YM[k] + 1.6, YM[k] + 2.2, 0.22, 0.55, 0xdad8d2]),
  ],
  sweeps: [
    // iron rails at the corner, white balusters in the middle, a white wall at the end
    ...YM.flatMap((y, k) => [ledge([['E', 0.3], ['E', 5.4]], y, 1.2, 0.04, 0x98938e), ledge([['E', 6], ['E', 12.65]], y, 1.35, 0.22, 0xd3cfc8), ledge([['E', 13.3], ['E', 18.15]], y, 1.25, k ? 0.06 : 0.95, k ? 0x98938e : 0xd6d2ca), ledge([['V', 0.25], ['V'], ['U', 3.5]], y, 1.15, 0.04, 0x98938e), ledge([['S', 0.4], ['S', 19.4]], y, 1.2, 0.06, 0x98938e), ledge([['S', 20.4], ['S', 30.6]], y, 1.2, 0.06, 0x98938e)]),
    { path: [['S', 0.2], ['S'], ['V'], ['U'], ['E', 18.5]], col: 0x8a8279, profile: [[0, 19.1], [1.2, 19.2], [1.2, 19.4], [0, 19.5]] },
  ],
  rails: YM.flatMap((y, k) => [['E', 0.3, 5.4, y + 0.04, 1, 1.13, 'bars', 0x55524e], ['E', 6, 12.65, y + 0.22, 0.8, 1.28, 'bars', 0xe6e2da], ...(k ? [['E', 13.3, 18.15, y + 0.06, 1, 1.18, 'bars', 0x55524e]] : []), ['V', 0.25, 2.8, y + 0.04, 1, 1.1, 'bars', 0x55524e], ['U', 1.13, 3.5, y + 0.04, 1, 1.1, 'bars', 0x55524e], ['S', 0.4, 19.4, y + 0.06, 1, 1.15, 'bars', 0x6a6660], ['S', 20.4, 30.6, y + 0.06, 1, 1.15, 'bars', 0x6a6660]]),
  floors: [['E', [[0, 0], [18.2, 0], [18.2, DEEP], [0, DEEP]], 4.1, false, 0x9d9894]],
  cloths: [['E', 13.4, 18, YM[1] + 2.5, 1.35, 1.5, 0x27406f], ['E', 13.4, 18, YM[2] + 2.5, 1.35, 1.25, 0x2c4a80], ['E', 13.4, 16, YM[3] + 2.5, 1.2, 1.5, 0x243a66], ['S', 21, 28, YM[1] + 2.5, 1.2, 1.2, 0x35507f], ['S', 6, 12, YM[0] + 2.5, 1.3, 0.8, 0xb9b9b4], ['S', 2, 9, YM[2] + 2.5, 1.2, 1.1, 0x6a7a94]],
  boards: [['V', 0.5, 3.5, 0.1, 3.1, 0.05, 'bills'], ['K', 0.2, 3.1, 0.1, 3, 0.05, 'billsB'], ['K', 3.5, 6.4, 0.1, 3, 0.05, 'bills'], ['S', 28.2, 30.9, 0.4, 3.4, 0.05, 'glass'], ['S', 24.5, 27.5, 0.2, 3, 0.05, 'billsB'], ['S', 16, 20.6, 0.1, 3, 0.05, 'shut'], ['S', 8, 13.8, 0.1, 3, 0.05, 'shut'],
    ['K', 9, 11.7, 0.05, 3.05, 0.06, 'momo', 0.45], ['K', 11.95, 14.2, 0.05, 3.05, 0.06, 'gadgets', 0.45], ['K', 14.5, 17, 0.05, 3.05, 0.06, 'threads', 0.4], ['K', 9, 11.7, 3.12, 3.98, 0.32, 'momoSign', 0.5], ['K', 11.98, 14.18, 3.12, 3.98, 0.24, 'centre', 0.4], ['K', 14.5, 16.98, 3.12, 3.98, 0.27, 'threadSign', 0.4],
    ['E', 18.32, 21.8, 2.98, 3.82, 0.37, 'sprayed'], ['E', 18.5, 20, 0.05, 2.9, 0.05, 'shut'], ['E', 20.3, 21.7, 0.05, 2.9, 0.05, 'shut'],
    ...[3, 9.05, 14.9].map((u) => ['E', u + 0.04, u + 0.46, 0.9, 2.3, 0.05, 'post'])],
  pictures: kept({ bills: [300, 300, bills(7, '#7d776f')], billsB: [290, 290, bills(29, '#6b665f')], post: [42, 130, bills(5, '#8a8680')], shut: [230, 220, shutter(9, '#4a4948', '#333231', 4)],
    glass: [220, 250, (g, w, h) => { ground(g, w, h, '#4c5a56'); const r = dice(3); g.lineCap = 'round'; for (let k = 0; k < 40; k++) (g.strokeStyle = ['rgba(200,215,205,.18)', 'rgba(30,38,36,.3)', 'rgba(190,80,50,.35)'][k % 7 ? k % 2 : 2]), (g.lineWidth = 3 + 9 * r()), g.beginPath(), g.moveTo(w * r(), h * r()), g.quadraticCurveTo(w * r(), h * r(), w * r(), h * r()), g.stroke(); (g.strokeStyle = '#8f8b84'), (g.lineWidth = 8), g.strokeRect(0, 0, w, h); }],
    momo: [250, 270, wares(3, '#3a2a22', ['#c9452c', '#e0b23a', '#d9d4c8', '#7a2c34', '#3a7a5a'])], gadgets: [210, 270, wares(14, '#26262a', ['#c42a2c', '#e6e4de', '#3a4a8a', '#8f9296', '#e0b23a'])], threads: [230, 270, wares(27, '#4a2420', ['#d9d4c8', '#c9452c', '#e8c25a', '#6a8a4a', '#8a4a7a'])],
    momoSign: [270, 86, (g, w, h) => { ground(g, w, h, '#d9882a'); (g.fillStyle = '#8a3418'), g.fillRect(0, h * 0.78, w, h * 0.22); says(g, 'MoMo', w * 0.54, h * 0.4, w * 0.6, 'fat', h * 0.6, '#f7ead0'); for (const x of [0.1, 0.9]) blob(g, w * x, h * 0.4, 16, 20, '#a8482a'), blob(g, w * x, h * 0.35, 8, 9, '#f0c878'); }],
    centre: [220, 86, (g, w, h) => { ground(g, w, h, '#26272a'); (g.fillStyle = '#e4e2dc'), g.fillRect(4, 4, w - 8, h * 0.62); says(g, 'ΝΕΟ', w * 0.5, h * 0.16, w * 0.3, 'plain', h * 0.17, '#33343a'), says(g, 'ΕΠΙΚΕΝΤΡΟ', w * 0.5, h * 0.46, w * 0.88, 'plain', h * 0.36, '#33343a'), says(g, 'e-shop', w * 0.5, h * 0.85, w * 0.5, 'plain', h * 0.18, '#d9d8d2'); }],
    threadSign: plate(240, 86, '#9c211c', [['ΨΙΛΙΚΑ', 0.36, 'plain', 42, '#e8b43a'], ['ΚΑΛΤΣΕΣ - ΕΙΔΗ ΔΩΡΩΝ', 0.8, 'plain', 16, '#f0dfc0']]),
    sprayed: [330, 80, (g, w, h) => { ground(g, w, h, '#c9c5bc'); (g.fillStyle = '#8f8c86'), g.fillRect(w * 0.06, h * 0.3, w * 0.22, h * 0.35); g.strokeStyle = '#c4281f', g.lineWidth = 7, g.lineCap = g.lineJoin = 'round'; for (let k = 0; k < 6; k++) { const x = w * (0.38 + k * 0.1); g.beginPath(), g.moveTo(x, h * 0.75), g.lineTo(x + 6, h * 0.25), g.quadraticCurveTo(x + 26, h * (k % 2 ? 0.2 : 0.6), x + 12, h * 0.5), g.lineTo(x + 26, h * 0.78), g.stroke(); } }] }),
  glows: [['K', 10.3, 1.6, 3, 2.8, 1.9, 1.1], ['K', 13.1, 1.6, 2.8, 2.4, 2.2, 2], ['K', 15.7, 1.6, 2.8, 2.6, 1.9, 1.3]],
};

// ---- Κωτσόβολος: brown brick and white bands over a deep, dark arcade
const SLATE = 0x3b3940, EARTH = 0x7d6457, BAND = 0xc6c2ba, YK = [1, 2, 3, 4].map((k) => 5.6 + 2.85 * k), IN = -4.9;
const slats = (g, w, h) => { ground(g, w, h, '#4a4038'); (g.fillStyle = '#c2a37e'); for (let k = 0; k < 6; k++) g.fillRect(0, h * (0.05 + 0.16 * k), w, h * 0.085); for (let x = 0; x <= w; x += w / 4) g.fillRect(x - 2.5, 0, 5, h); };
const electric = {
  name: 'plateia-amerikis electric', at: AT, seed: 10315, levels: 6, gf: 5.6, fh: 2.85, back: 0, first: 9, sun: true, paint: EARTH,
  ring: [[-26.2, 30.3, 2], [-25.8, 28.7, 2], [-28, 28.4, 2], [-28.5, 30, 0], [-35.4, 28.8, 2], [-35.3, 28, 2], [-36.9, 27.7, 2], [-34.9, 18.8, 2], [-45.5, 16.4, 0], [-44.2, 2.7, 1], [-14.2, 4.3, 1], [-15.4, 7.7, 1], [-10.2, 8.9, 1], [-16.3, 31.9, 0]],
  frames: { N: { wall: 9 }, V: { wall: 10 }, U: { wall: 11 }, E: { wall: 12 }, K: { wall: 12, from: [0, IN], to: [23.7, IN] }, end: { wall: 12, from: [0, 0], to: [0, IN] } },
  storeys: { 9: [[30.04, 'blind']], 10: [[3.61, 'blind']], 11: [[5.34, 'blind']], 12: [[23.8, 'blind']] },
  plain: [['E', 0, null, 4.6, 5.6, 0, SLATE], ['U', 0, null, 4.6, 5.6, 0, SLATE], ['K', 0, null, -0.8, 5.6, 0, 0x45434a], ['V', 0, null, -0.8, 5.6, 0, SLATE], ['N', 0, null, -0.8, 5.6, 0, SLATE], ['end', 0, null, -0.8, 5.6, 0, 0x5a554f]],
  panes: [['K', 9.2, 11.4, 0.1, 3, 0.05, BIG, SMALL], ['K', 1.2, 4.6, 0.1, 3, 0.05, BIG, SMALL], ['N', 10, 13.4, 1.8, 3.6, 0.05, BIG, OFFICE], ['N', 14, 17.4, 1.8, 3.6, 0.05, BIG, OFFICE],
    ...[5.6, ...YK].flatMap((y, k) => [['E', 0.6, 23.2, y, y + 2.75, 0.03, BALCONY, 0, 7, k + 1], ['V', 0.6, 3, y, y + 2.75, 0.03, WINDOW, 0, 1, k + 1], ['N', 1.6, 29.4, y, y + 2.75, 0.03, BALCONY, 0, 9, k + 1]])],
  boxes: [
    ...[2.2, 7, 11.8, 16.6, 22.9].map((u) => ['E', u, u + 0.75, -0.8, 4.62, -0.8, -0.02, 0x4a474e]), ['V', 3.3, 3.61, -0.8, 5.6, 0, 0.06, 0x54515a],
    ...[1.2, 2.4, 3.6].flatMap((y) => [['N', 0, 30, y, y + 0.04, 0, 0.02, 0x2a282e], ['V', 0, 3.61, y, y + 0.04, 0, 0.02, 0x2a282e]]), ['K', 11.9, 14.6, 3.2, 3.7, 0, 0.14, 0xb01a2c],
    // the shutters are built and not drawn: as pictures they came out beige, and these are nearly black
    ...[['K', 5.2, 8.6, 3], ['K', 11.8, 14.8, 3.1], ['K', 15.4, 18.6, 3.1], ['K', 19.4, 22.8, 3.1], ['V', 0.3, 3.2, 3.6]].flatMap(([f, a, b, top]) => [[f, a, b, -0.8, top, 0, 0.05, 0x2b2a30], ...Array.from({ length: 12 }, (_, k) => [f, a, b, 0.1 + ((top - 0.1) * k) / 12, 0.16 + ((top - 0.1) * k) / 12, 0.05, 0.075, 0x3a3940])]),
    // white bands on the blind corner
    ...YK.map((y) => ['U', 0, 5.34, y - 0.35, y + 0.35, 0, 0.1, BAND]),
  ],
  sweeps: [
    // the broad edge over the arcade, which carries the sign
    { path: [['E', 0], ['E'], ['U', 5.2]], col: 0x4d4b55, profile: [[0, 4.6], [1.2, 4.62], [1.2, 5.85], [1.05, 5.85], [0, 5.8]] },
    ...YK.flatMap((y) => [ledge([['E', 0.2], ['E', 23.6]], y, 1.35, 0.42, BAND), ledge([['V', 0.4], ['V', 3]], y, 0.8, 0.45, 0x9c938a), ledge([['N', 0.6], ['N', 29.8]], y, 1.3, 0.42, BAND)]), ledge([['V', 0.4], ['V', 3]], 5.6, 0.8, 0.45, 0x9c938a), ledge([['N', 0.6], ['N', 29.8]], 5.6, 1.3, 0.42, BAND),
    { path: [['E', 0.2], ['E'], ['U'], ['V'], ['N', 29.8]], col: BAND, profile: [[0, 19.75], [0.9, 19.8], [0.9, 20.1], [0, 20.15]] },
  ],
  rails: [...YK.map((y) => ['E', 0.2, 23.6, y + 0.42, 0.55, 1.28, 'bars', 0xa9a59e]), ...YK.map((y) => ['N', 0.6, 29.8, y + 0.42, 0.55, 1.23, 'bars', 0xa9a59e])],
  floors: [['E', [[0, 0], [23.8, 0], [23.8, IN], [0, IN]], 4.6, false, 0x3f3d43]],
  cloths: [['E', 1, 15, 8.1, 1.4, 1.35, 0x1f5a4c], ['E', 0.6, 11, 10.95, 1.4, 1.3, 0x246052], ['E', 16, 22, 13.8, 1.35, 0.7, 0x246052], ['E', 5, 12, 16.6, 1.35, 0.6, 0x2c6a5a], ['V', 0.6, 2.8, 13.8, 0.8, 1.6, 0x1f5a4c]],
  boards: [['E', 0.3, 5.4, 4.8, 5.68, 1.23, 'slats'], ['E', 5.8, 10.9, 4.8, 5.68, 1.23, 'slats'], ['E', 11.3, 16.5, 4.65, 5.95, 1.28, 'name', 0.5], ['E', 17, 22.9, 4.8, 5.68, 1.23, 'slats'], ['E', 23.3, 24.7, 4.75, 5.3, 1.23, 'number'], ['U', -1.05, -0.2, 4.75, 5.3, 1.23, 'number'], ['U', 0.2, 5.1, 4.8, 5.68, 1.23, 'slats'],
    ['K', 11.92, 14.58, 3.22, 3.68, 0.16, 'name', 0.5],
    ['U', 0.05, 0.65, 2, 4.4, 0.03, 'flag', 0.4], ['E', 11.85, 12.5, 2, 4.4, 0.03, 'flag', 0.4], ['N', 2.6, 3.7, 1.4, 3.3, 0.05, 'offer', 0.1], ['N', 5, 6.1, 1.4, 3.3, 0.05, 'offer', 0.1]],
  pictures: kept({ slats: [300, 52, slats], number: plate(80, 38, '#4d4b55', [['181', 0.54, 'plain', 28, '#d8d6d2']]), name: [620, 150, (g, w, h) => { ground(g, w, h, '#c4182f'); says(g, 'ΚΩΤΟΒΟΛΟΣ', w / 2, h * 0.54, w * 0.88, 'slab', h * 0.74, '#dcdcdc'); }],
    flag: [66, 260, (g, w, h) => { ground(g, w, h, '#c4182f'); g.translate(w / 2, h / 2), g.rotate(-Math.PI / 2), says(g, 'ΚΩΤΟΒΟΛΟΣ', 0, 3, h * 0.88, 'slab', w * 0.62, '#e4e2e0'); }],
    offer: [90, 150, (g, w, h) => { ground(g, w, h, '#b81c30'); (g.fillStyle = '#d9d6cc'), g.fillRect(8, 8, w - 16, h - 16), blob(g, w / 2, h * 0.42, 24, 24, '#e0a82c'), blob(g, w / 2, h * 0.42, 15, 15, '#3a8a9a'), (g.fillStyle = '#b81c30'), g.fillRect(16, h * 0.7, w - 32, 7), g.fillRect(22, h * 0.8, w - 44, 5); }] }),
  glows: [['K', 13.2, 2, 3.4, 2.4, 1.1, 1.2], ['E', 13.9, 1.8, 3, 2, 0.6, 0.7]],
};

// ---- Αγλαία: a pale front on pillars, the shop set back behind them, and at its end one with telephones
const PLASTER = 0xcdbcab, STONE = 0xddd0b8, YA = [0, 1, 2, 3, 4].map((k) => 4.2 + 3 * k), RECESS = -4.43;
const script = (g, w, h) => { ground(g, w, h, '#ddd0b8'); (g.fillStyle = '#c9b99c'); for (let y = 0; y < h; y += 14) g.fillRect(0, y, w, 1.2); says(g, 'Αγλαία', w * 0.52, h * 0.52, w * 0.72, 'lady', h * 0.72, '#24211f'); (g.strokeStyle = '#24211f'), (g.lineWidth = 4), (g.lineCap = 'round'), g.beginPath(), g.moveTo(w * 0.14, h * 0.8), g.quadraticCurveTo(w * 0.24, h * 0.5, w * 0.3, h * 0.16), g.stroke(); };
const davee = (g, w, h) => { const f = g.createLinearGradient(0, 0, w, 0); f.addColorStop(0, '#c4241c'), f.addColorStop(0.35, '#d8481c'), f.addColorStop(1, '#f0a81c'), (g.fillStyle = f), g.fillRect(0, 0, w, h); says(g, 'TOP DAVEE', w * 0.56, h * 0.26, w * 0.7, 'fat', h * 0.3, '#2a1712'), says(g, 'MOBILES & SERVICES', w * 0.56, h * 0.51, w * 0.6, 'plain', h * 0.13, '#2a1712'), says(g, 'ΕΠΙΣΚΕΥΕΣ ΚΙΝΗΤΩΝ - ΑΞΕΣΟΥΑΡ', w * 0.56, h * 0.75, w * 0.8, 'plain', h * 0.13, '#2a1712'); };
const phones = (g, w, h) => { ground(g, w, h, '#4a3a2e'); const r = dice(19); for (let y = 6; y < h * 0.95; y += 17) for (let x = 4; x < w - 10; x += 11) (g.fillStyle = ['#e0ddd4', '#c9452c', '#e8b43a', '#3a6aa0', '#2a2c30', '#8ab0a0'][Math.floor(6 * r())]), g.fillRect(x, y, 8, 13); (g.fillStyle = '#1c1715'), g.fillRect(w * 0.38, h * 0.12, w * 0.3, h * 0.88), (g.fillStyle = '#fff0c0'), g.fillRect(0, 0, w, 5); };
const timber = (g, w, h) => { ground(g, w, h, '#a85a24'); (g.strokeStyle = '#7a3c14'), (g.lineWidth = 4), g.strokeRect(2, 2, w - 4, h - 4), g.beginPath(), g.moveTo(w / 2, 0), g.lineTo(w / 2, h), g.stroke(); for (const x of [0.08, 0.56]) for (const [y, t] of [[0.06, 0.28], [0.38, 0.28], [0.7, 0.24]]) (g.fillStyle = y < 0.6 ? '#3f3a34' : '#8f4a1c'), g.fillRect(w * x, h * y, w * 0.36, h * t); };
const aglaia = {
  name: 'plateia-amerikis aglaia', at: AT, seed: 15418, levels: 6, gf: 4.2, fh: 3, back: 0, first: 1, sun: true, paint: PLASTER, slab: [0.22, 0xb3a898],
  ring: [[12.2, 8.8, 1], [12.6, 5.6, 1], [33.8, 8.6, 0], [31.8, 22.3, 2], [22.8, 21, 2], [22.9, 20.2, 2], [20.2, 19.8, 2], [20, 20.9, 0], [6.2, 18.9, 1], [7.8, 8.2, 1]],
  frames: { C: { wall: 0 }, N: { wall: 1 }, W: { wall: 8 }, Z: { wall: 9 }, X: { wall: 8, from: [0, RECESS], to: [6.4, RECESS] }, D: { wall: 8, from: [6.4, -0.9], to: [10.82, -0.9] }, side: { wall: 8, from: [6.4, RECESS], to: [6.4, -0.9] } },
  storeys: { 0: [[3.22, 'blind']], 1: [[9.4, 'flats', { deep: 1.6 }], [9.9, 'blind'], [14.3, 'flats', { deep: 1.2 }], [21.41, 'blind']], 8: [[4.7, 'blind'], [10.3, 'flats', { deep: 1.2 }], [10.82, 'blind']], 9: [[4.44, 'blind']] },
  plain: [['C', 0, null, -0.8, 4.2, 0, STONE], ['N', 0, 11.6, -0.8, 4.2, 0, 0xb9b3a8], ['N', 11.6, null, -0.8, 4.2, 0, STONE], ['X', 0, null, -0.8, 4.2, 0, STONE], ['D', 0, null, -0.8, 4.2, 0, 0xc9b9a6], ['side', 0, null, -0.8, 4.2, 0, 0xb8301c], ['W', 0, null, 3.9, 4.2, 0, PLASTER], ['Z', 0, null, 3.9, 4.2, 0, PLASTER]],
  panes: [['N', 17.65, 19.15, 0.25, 2.8, 0.05, BIG, CLOTHES], ['N', 19.65, 20.98, 0.25, 2.8, 0.05, BIG, CLOTHES], ['C', 0.45, 2.8, 0.25, 2.8, 0.05, BIG, CLOTHES], ['X', 2.05, 3.75, 0.25, 2.8, 0.05, BIG, CLOTHES], ['X', 4.2, 6.1, 0, 2.7, 0.05, DOOR], ['N', 8, 9.8, 0, 2.8, 0.05, DOOR], ['N', 0.8, 3.6, 0.2, 2.8, 0.05, BIG, OFFICE], ['N', 4.2, 7.2, 0.2, 2.8, 0.05, BIG, SMALL],
    ...YA.flatMap((y, k) => [['W', 0.9, 3.9, y, y + 2.9, 0.03, 1, 0, 1, k + 1], ['N', 14.7, 16.5, y, y + 2.9, 0.03, WINDOW, 0, 1, k + 1], ['N', 16.6, 18.4, y, y + 2.9, 0.03, WINDOW, 0, 1, k + 1], ['N', 19, 21.2, y, y + 2.9, 0.03, BALCONY, 0, 1, k + 1], ['C', 0.4, 2.8, y, y + 2.9, 0.03, BALCONY, 0, 1, k + 1]])],
  boxes: [
    ...[0, 5.2].map((u) => ['W', u, u + 0.45, -0.8, 3.92, -0.45, 0, 0xc9bba9]), ['W', 10.4, 10.82, -0.8, 3.92, -0.85, 0, 0xc9bba9], ['W', 6.4, 10.4, 2.93, 3.92, -0.85, 0.1, 0xc23a1c], ['D', 0, 0.45, -0.8, 2.93, 0, 0.5, 0xc4241c],
    // the shop's own cornice and pilasters
    ['N', 17.2, 21.5, 2.85, 3.1, 0, 0.22, 0xe8dcc6], ['C', -0.2, 3.22, 2.85, 3.1, 0, 0.22, 0xe8dcc6], ['X', 0, 4, 2.85, 3.1, 0, 0.22, 0xe8dcc6], ...[17.2, 19.2, 21.02].map((u) => ['N', u, u + 0.4, -0.8, 2.85, 0, 0.12, 0xe8dcc6]), ['C', 0, 0.4, -0.8, 2.85, 0, 0.12, 0xe8dcc6], ['C', 2.85, 3.22, -0.8, 2.85, 0, 0.12, 0xe8dcc6], ['X', 1.65, 2, -0.8, 2.85, 0, 0.12, 0xe8dcc6], ['X', 3.8, 4.1, -0.8, 2.85, 0, 0.12, 0xe8dcc6],
    ...[12.8, 14.3, 15.9].flatMap((u) => [['N', u - 0.42, u + 0.42, 1.2, 2.9, 0, 0.06, 0x9a6a3c], ['N', u - 0.32, u + 0.32, 1.3, 2.8, 0.02, 0.09, 0x3c4746]]),
    ...[[14.55, 1], [18.3, 2], [14.55, 3], [18.3, 4]].map(([u, k]) => ['N', u, u + 0.7, YA[k] + 0.5, YA[k] + 1.05, 0.03, 0.4, 0xd9d6cf]),
    ['W', 0, 10.82, 19.2, 20, -0.2, 0.02, PLASTER], ['Z', 0, 4.44, 19.2, 20, -0.2, 0.02, PLASTER],
  ],
  sweeps: YA.map((y) => ledge([['N', 18.75], ['N'], ['C', 3.1]], y, 1.1, 0.05, 0xb3a898)),
  rails: YA.flatMap((y) => [['N', 18.75, 22.45, y + 0.05, 1, 1.05, 'bars', 0x5a5650], ['C', -1.05, 3.1, y + 0.05, 1, 1.05, 'bars', 0x5a5650]]),
  floors: [['W', [[0, 0], [10.82, 0], [10.82, RECESS], [0, RECESS]], 3.9, false, 0xb9ab9a]],
  cloths: [['C', -0.9, 3, YA[1] + 2.6, 1.05, 1.6, 0x1d6a55], ['N', 18.9, 22.2, YA[1] + 2.6, 1.05, 1.3, 0x1d6a55], ['C', -0.9, 3, YA[2] + 2.6, 1, 1.2, 0x23745e], ['N', 18.9, 22.2, YA[4] + 2.6, 1.2, 0.9, 0x24324a], ['N', 18.9, 22.2, YA[0] + 2.6, 1.2, 1.1, 0x1b5b52], ['W', 4.9, 10.2, YA[4] + 2.7, 1.2, 0.8, 0x2a8468], ['W', 4.9, 10.2, YA[3] + 2.7, 1.3, 1.35, 0x25805f], ['W', 4.9, 10.2, YA[2] + 2.7, 1.25, 1.2, 0x2a8468]],
  boards: [['C', -0.6, 2.9, 5.1, 6.9, 1.12, 'tents'], ['N', 18.9, 20.9, 3.2, 4.05, 0.05, 'script'], ['C', 0.5, 2.7, 3.2, 4.05, 0.05, 'script'], ['X', 0.2, 1.6, 0, 2.7, 0.06, 'timber'],
    ['W', 6.42, 10.38, 2.95, 3.9, 0.13, 'davee', 0.4], ['D', 0.5, 4, 0, 2.9, 0.05, 'phones', 0.5], ['side', 0.4, 3.2, 0.3, 2.85, 0.05, 'phones', 0.3], ['D', 0.02, 0.43, 0.2, 2.85, 0.52, 'upright', 0.3]],
  pictures: kept({ tents: [300, 155, (g, w, h) => { ground(g, w, h, '#1c4f49'); for (let x = 0; x < w; x += 24) (g.fillStyle = 'rgba(0,0,0,.12)'), g.fillRect(x, 0, 9, h); says(g, 'ΤΕΝΤΕΣ', w / 2, h * 0.32, w * 0.8, 'thin', h * 0.36, '#d3ddd6'), says(g, '000 0000', w / 2, h * 0.7, w * 0.8, 'thin', h * 0.36, '#d3ddd6'); }], script: [220, 92, script], timber: [130, 270, timber], davee: [420, 118, davee], phones: [260, 250, phones],
    upright: [44, 300, (g, w, h) => { ground(g, w, h, '#c4241c'); (g.fillStyle = '#f0a81c'), g.fillRect(0, h * 0.62, w, h * 0.38); [...'TOPDAVEE'].forEach((c, k) => says(g, c, w / 2, h * (0.06 + k * 0.066), w, 'fat', 20, '#f7e6c8')); }] }),
  glows: [['X', 2.6, 1.3, 2.8, 2.2, 1.9, 1.3], ['D', 2.4, 1.6, 3.2, 3, 2.4, 1.4], ['N', 19.4, 1.2, 2.6, 2.2, 1.9, 1.3]],
};

/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '17_14': { 2143: grey, 10315: electric, 15418: aglaia } };
