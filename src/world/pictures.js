// Pictures for the houses, painted at start-up like all the others (textures.js): aerials, washing, balcony furniture, murals, old adverts,
// the marks of houses that were torn down. All of them our own. N is 512; what is left clear is cut out.
import { LOOK } from '#look';

const N = 512;
const TAU = Math.PI * 2;

/** Works on one part of the picture, from its top left corner: column and row count from the bottom, as in houses.js. */
function part(g, col, row, cols, rows, draw) {
  const w = N / cols, h = N / rows;
  g.save();
  g.translate(col * w, N - (row + 1) * h);
  g.beginPath(), g.rect(0, 0, w, h), g.clip();
  draw(w, h);
  g.restore();
}
const line = (g, color, width, ...pts) => {
  (g.strokeStyle = color), (g.lineWidth = width), (g.lineCap = 'round'), (g.lineJoin = 'round'), g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))), g.stroke();
};
const shape = (g, color, ...pts) => ((g.fillStyle = color), g.beginPath(), pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))), g.closePath(), g.fill());
const disc = (g, color, x, y, r, s = r, a = 0) => ((g.fillStyle = color), g.beginPath(), g.ellipse(x, y, r, s, a, 0, TAU), g.fill());
/** A closed line through these points, round like a brush makes it. */
const blob = (g, color, pts) => {
  g.fillStyle = color, g.beginPath();
  const n = pts.length, mid = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  g.moveTo(...mid(0));
  for (let i = 1; i <= n; i++) g.quadraticCurveTo(...pts[i % n], ...mid(i));
  g.fill();
};

function aerial(g) {
  /** Rods across a boom from (x, y), shorter towards the station. */
  const yagi = (x, y, dx, dy, n, long, w = 4) => {
    line(g, '#8a8f92', w + 2, [x, y], [x + dx, y + dy]);
    for (let i = 0; i < n; i++) { const t = i / (n - 1), l = long * (1 - 0.45 * t); line(g, '#a2a8aa', w, [x + dx * t - l * 0.24, y + dy * t - l], [x + dx * t + l * 0.24, y + dy * t + l]); }
  };
  part(g, 0, 0, 2, 1, (w, h) => {
    line(g, '#8b8f91', 13, [128, h], [128, 34]);
    line(g, 'rgba(90,92,94,.9)', 3, [128, 150], [30, h - 10]), line(g, 'rgba(90,92,94,.9)', 3, [128, 150], [230, h - 10]);
    yagi(34, 60, 190, -20, 6, 40), yagi(200, 172, -140, 12, 4, 56);
  });
  part(g, 1, 0, 2, 1, (w, h) => {
    line(g, '#958e80', 13, [120, h], [124, 210], [136, 56]);
    line(g, '#75797b', 5, [60, 96], [206, 96]);
    for (let i = 0; i < 5; i++) line(g, '#a2a8aa', 4, [66 + i * 34, 68], [66 + i * 34, 124]);
    g.strokeStyle = '#a2a8aa', g.lineWidth = 4;
    for (let i = 0; i < 4; i++) g.strokeRect(150 + i * 3, 176 + i * 17, 74, 8);
    yagi(118, 256, -92, -14, 3, 30);
  });
}

function shirt(g, x, y, w, h, col, dark = 'rgba(0,0,0,.16)') {
  shape(g, col, [x - w * 0.22, y], [x + w * 0.22, y], [x + w * 0.62, y + h * 0.3], [x + w * 0.46, y + h * 0.44], [x + w * 0.34, y + h * 0.34], [x + w * 0.36, y + h], [x - w * 0.36, y + h], [x - w * 0.34, y + h * 0.34], [x - w * 0.46, y + h * 0.44], [x - w * 0.62, y + h * 0.3]);
  shape(g, dark, [x + w * 0.1, y + h * 0.2], [x + w * 0.36, y + h], [x + w * 0.12, y + h]);
}
function trousers(g, x, y, w, h, col) {
  shape(g, col, [x - w / 2, y], [x + w / 2, y], [x + w * 0.46, y + h], [x + w * 0.08, y + h], [x, y + h * 0.3], [x - w * 0.08, y + h], [x - w * 0.46, y + h]);
  shape(g, 'rgba(0,0,0,.18)', [x, y], [x + w * 0.12, y], [x + w * 0.1, y + h], [x + w * 0.02, y + h * 0.4]);
}
function cloth(g) {
  part(g, 0, 0, 2, 2, () => {
    for (const s of [-1, 1]) line(g, '#e8e8e4', 5, [128 - s * 88, 252], [128 + s * 70, 96]);
    line(g, '#e8e8e4', 6, [14, 96], [242, 96]), line(g, '#e8e8e4', 4, [20, 112], [236, 112]);
    shirt(g, 52, 96, 62, 86, '#5b86ad'), trousers(g, 112, 98, 42, 118, '#2f3b52'), shirt(g, 164, 96, 56, 78, '#e9e3d6'), shape(g, '#b7443e', [192, 98], [236, 98], [236, 176], [192, 172]);
  });
  part(g, 1, 0, 2, 2, () => {
    line(g, '#d9d9d2', 3, [0, 50], [128, 58], [256, 50]);
    const wear = [['#e7e4da', 0], ['#c7565a', 0], ['#3d4a63', 1], ['#d9b45c', 0], ['#7f9a82', 0]];
    wear.forEach(([c, kind], i) => { const x = 32 + i * 48, y = 53 + 4 * Math.sin(i * 0.8); kind ? trousers(g, x, y, 38, 140, c) : shirt(g, x, y, 46, 74 + (i % 3) * 14, c); for (const s of [-9, 9]) line(g, '#c98a3a', 4, [x + s, y - 5], [x + s, y + 6]); });
  });
  part(g, 0, 1, 2, 2, () => {
    // a runner, a quilt and a rug over the rail
    g.fillStyle = '#8c2f2f', g.fillRect(6, 0, 66, 236), g.fillStyle = '#d8c194', g.fillRect(12, 0, 6, 236), g.fillRect(60, 0, 6, 236);
    for (let i = 0; i < 6; i++) shape(g, i % 2 ? '#d8c194' : '#2f4a5e', [39, 8 + i * 38], [54, 26 + i * 38], [39, 44 + i * 38], [24, 26 + i * 38]);
    g.fillStyle = '#d6dde2', g.fillRect(84, 0, 92, 200);
    g.fillStyle = 'rgba(70,104,140,.55)'; for (let i = 0; i < 5; i++) g.fillRect(84, 12 + i * 40, 92, 13);
    g.fillStyle = 'rgba(60,70,84,.2)'; for (const x of [104, 131, 158]) g.fillRect(x, 0, 5, 200);
    g.fillStyle = '#b9854b', g.fillRect(188, 0, 62, 174), g.fillStyle = '#6b3c26'; for (let i = 0; i < 4; i++) g.fillRect(188, 10 + i * 44, 62, 10);
    g.fillStyle = '#eee3cc'; for (let i = 0; i < 9; i++) g.fillRect(8 + i * 7.4, 236, 3, 9), g.fillRect(190 + i * 6.7, 174, 3, 8);
  });
  part(g, 1, 1, 2, 2, () => {
    for (const [x, w, h, c] of [[6, 116, 232, '#f0eee8'], [130, 58, 150, '#8fb3c4'], [196, 54, 164, '#e2b8a6']]) {
      g.fillStyle = c, g.fillRect(x, 0, w, h);
      for (let i = 0; i < w; i += 19) (g.fillStyle = `rgba(50,54,66,${0.05 + 0.1 * ((i * 7) % 3)})`), g.fillRect(x + i, 0, 9, h);
    }
  });
}

function things(g) {
  part(g, 0, 0, 2, 2, () => {
    const chair = (x, s) => {
      shape(g, '#efeeea', [x - 26, 122], [x + 26, 122], [x + 23, 186], [x - 23, 186]), (g.fillStyle = '#c9c8c2');
      for (let i = 0; i < 4; i++) g.fillRect(x - 17 + i * 10, 130, 4, 48);
      (g.fillStyle = '#dddcd6'), g.fillRect(x - 29, 186, 58, 10);
      for (const u of [-24, 22]) line(g, '#d6d5cf', 6, [x + u, 192], [x + u * 1.12, 254]);
      line(g, '#efeeea', 6, [x - s * 28, 160], [x - s * 30, 192]);
    };
    chair(42, -1), chair(214, 1);
    (g.fillStyle = '#e4e2da'), g.fillRect(78, 172, 100, 9), line(g, '#c8c6be', 8, [128, 180], [128, 250]), line(g, '#c8c6be', 6, [100, 253], [156, 253]);
    disc(g, '#b1443a', 112, 163, 9, 9), (g.fillStyle = '#f5f3ee'), g.fillRect(138, 154, 14, 18);
  });
  part(g, 1, 0, 2, 2, () => {
    // aluminium cupboard, broom and mop, bottles
    (g.fillStyle = '#d7d8d5'), g.fillRect(24, 34, 112, 218), (g.fillStyle = '#b8bab8'), g.fillRect(78, 34, 4, 218), g.fillRect(24, 34, 112, 5), g.fillRect(24, 140, 112, 4);
    for (let i = 0; i < 9; i++) (g.fillStyle = 'rgba(70,74,78,.35)'), g.fillRect(32, 52 + i * 8, 40, 3), g.fillRect(88, 52 + i * 8, 40, 3);
    line(g, '#b98a50', 5, [160, 250], [168, 60]), shape(g, '#c9a24c', [146, 226], [176, 226], [184, 254], [138, 254]);
    line(g, '#4c78a8', 5, [196, 216], [190, 50]), (g.fillStyle = '#c23b3b'), g.fillRect(180, 216, 36, 36);
    for (let i = 0; i < 3; i++) (g.fillStyle = '#9fc6d8'), g.fillRect(222 + (i % 2) * 14, 222 - (i >> 1) * 30, 11, 30);
    (g.fillStyle = '#a58b62'), g.fillRect(40, 8, 70, 26);
  });
  part(g, 0, 1, 2, 2, () => {
    g.lineWidth = 7, g.strokeStyle = '#1d1f21';
    for (const x of [62, 184]) g.beginPath(), g.arc(x, 200, 48, 0, TAU), g.stroke();
    line(g, '#2f7a6b', 8, [62, 200], [98, 126], [164, 126], [122, 200], [62, 200]), line(g, '#2f7a6b', 8, [98, 126], [122, 200]), line(g, '#2f7a6b', 8, [184, 200], [160, 106]);
    line(g, '#2a2c2e', 8, [78, 112], [108, 112]), line(g, '#2a2c2e', 7, [160, 106], [184, 98]);
    (g.fillStyle = '#b08a58'), g.fillRect(4, 60, 60, 74), (g.fillStyle = '#8a6b43'), g.fillRect(4, 92, 60, 5), line(g, '#7d8082', 5, [8, 134], [8, 252]), line(g, '#7d8082', 5, [60, 134], [60, 156]), (g.fillStyle = '#7d8082'), g.fillRect(2, 133, 64, 6);
  });
  part(g, 1, 1, 2, 2, () => {
    line(g, '#7d8082', 10, [128, 252], [128, 150], [150, 134]);
    disc(g, '#c9cbc9', 134, 116, 92, 100, -0.3), disc(g, '#e6e7e4', 128, 114, 84, 92, -0.3), disc(g, 'rgba(120,124,128,.25)', 146, 140, 60, 58, -0.3);
    line(g, '#6d7072', 7, [150, 196], [70, 130]), disc(g, '#4d5052', 66, 126, 15, 11);
  });
}

function crest(g) {
  g.fillStyle = '#fff', g.fillRect(0, N - 70, N, 70);
  for (let i = 0; i < 4; i++) {
    const x = 64 + i * 128;
    shape(g, '#f4efe2', [x - 40, N - 60], [x - 34, 210], [x, 60], [x + 34, 210], [x + 40, N - 60]);
    for (const [a, h] of [[-0.55, 150], [-0.28, 210], [0, 260], [0.28, 210], [0.55, 150]]) disc(g, a ? '#fff' : '#ece4d0', x + Math.sin(a) * h * 0.4, 330 - Math.cos(a) * h * 0.52, 9, h * 0.42, a * 0.55);
    disc(g, '#d9cdb2', x, 372, 22, 40);
  }
}

// ---- walls to look at. Two upright pictures side by side in each.
/** Wear: flakes gone through to the wall, and the colour washed out from above. */
function worn(g, rough, gone, wash) {
  const im = g.getImageData(0, 0, N, N), d = im.data;
  for (let i = 0; i < N * N; i++) {
    const o = i * 4, r = rough[i];
    if (r > gone) d[o + 3] = 0;
    const k = wash * (0.5 + r);
    for (let c = 0; c < 3; c++) d[o + c] += (214 - 16 * c - d[o + c]) * k;
  }
  g.putImageData(im, 0, 0);
}

function murals(g) {
  // an owl, awake
  part(g, 0, 0, 2, 1, (w, h) => {
    (g.fillStyle = '#16343f'), g.fillRect(0, 0, w, h);
    disc(g, '#e8b445', 128, 128, 104), disc(g, '#f2cf73', 128, 128, 84);
    for (let i = 0; i < 9; i++) shape(g, i % 2 ? '#1f5561' : '#1a4653', [0, 512 - i * 34], [w, 470 - i * 34], [w, 440 - i * 34], [0, 484 - i * 34]);
    blob(g, '#7d4a32', [[128, 92], [222, 110], [232, 260], [214, 420], [128, 470], [42, 420], [24, 260], [34, 110]]);
    blob(g, '#c98549', [[128, 210], [186, 236], [190, 380], [128, 448], [66, 380], [70, 236]]);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6 - (j % 2); i++) { const x = 78 + (i + (j % 2) / 2) * 20, y = 256 + j * 25; (g.fillStyle = (i + j) % 3 ? '#f0d9a8' : '#e58b3b'), g.beginPath(), g.arc(x, y, 10, 0, Math.PI), g.fill(); }
    for (const s of [-1, 1]) {
      shape(g, '#5b3424', [128 + s * 34, 116], [128 + s * 100, 60], [128 + s * 92, 150]);
      for (let k = 0; k < 5; k++) shape(g, k % 2 ? '#2f8c8a' : '#e9efe6', [128 + s * (62 + k * 2), 236 + k * 36], [128 + s * 108, 226 + k * 38], [128 + s * (104 - k * 5), 270 + k * 38], [128 + s * (66 - k), 268 + k * 34]);
      disc(g, '#f3ead0', 128 + s * 44, 168, 43), disc(g, '#e58b3b', 128 + s * 44, 168, 32), disc(g, '#10181c', 128 + s * 44, 168, 20), disc(g, '#fff', 128 + s * 44 - 7, 160, 6);
      for (let k = -1; k < 2; k++) line(g, '#e8b445', 8, [128 + s * 34 + k * 13, 456], [128 + s * 34 + k * 17, 486]);
    }
    shape(g, '#e8b445', [128, 176], [146, 204], [128, 238], [110, 204]);
    (g.fillStyle = '#0f262e'), g.fillRect(0, 484, w, 14);
  });
  // the cab that got away: a yellow one under balloons, over the roofs
  part(g, 1, 0, 2, 1, (w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#6fb0c9'), sky.addColorStop(0.7, '#f0d2a8'), sky.addColorStop(1, '#eaa772');
    (g.fillStyle = sky), g.fillRect(0, 0, w, h);
    for (const [x, y, s] of [[50, 250, 1], [206, 210, 0.8], [176, 330, 0.6]]) for (const [a, b, r] of [[-26, 4, 18], [0, -6, 26], [28, 4, 19]]) disc(g, '#f7efe2', x + a * s, y + b * s, r * s);
    const cols = ['#d6453d', '#2f7f79', '#efb23c', '#f3ead6', '#36588c', '#e07f3a', '#b7446c'];
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = Math.sqrt(i) * 21, x = 128 + Math.cos(a) * r, y = 98 + Math.sin(a) * r * 0.95; line(g, 'rgba(50,44,40,.8)', 1.6, [x, y + 24], [128, 296]), disc(g, cols[i % 7], x, y, 24, 29), disc(g, 'rgba(255,255,255,.35)', x - 8, y - 10, 6, 9); }
    shape(g, '#f3b51b', [40, 356], [52, 330], [84, 326], [104, 296], [172, 296], [192, 328], [218, 336], [222, 362], [40, 362]);
    shape(g, '#294552', [96, 326], [111, 303], [134, 303], [134, 326]), shape(g, '#294552', [142, 326], [142, 303], [166, 303], [180, 326]);
    (g.fillStyle = '#f7f3e6'), g.fillRect(122, 284, 34, 12), (g.fillStyle = '#c98a10'), g.fillRect(40, 350, 182, 5);
    for (const x of [82, 184]) disc(g, '#1b1c1e', x, 362, 19), disc(g, '#cfd2d2', x, 362, 9);
    for (let i = 0; i < 9; i++) { const x = i * 30 - 6, t = 424 + ((i * 37) % 40); (g.fillStyle = ['#e9e0cd', '#cdb692', '#dcc7a6'][i % 3]), g.fillRect(x, t, 32, h); (g.fillStyle = '#5a4f45'); for (let y = t + 10; y < h; y += 19) g.fillRect(x + 6, y, 7, 10), g.fillRect(x + 19, y, 7, 10); line(g, '#5a4f45', 2, [x + 22, t], [x + 22, t - 16]), line(g, '#5a4f45', 2, [x + 15, t - 13], [x + 29, t - 13]); }
  });
}
function murals2(g) {
  // a cat asleep on its own balcony
  part(g, 0, 0, 2, 1, (w, h) => {
    (g.fillStyle = '#d9604a'), g.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; shape(g, '#e27a58', [128, 170], [128 + Math.cos(a) * 420, 170 + Math.sin(a) * 420], [128 + Math.cos(a + 0.26) * 420, 170 + Math.sin(a + 0.26) * 420]); }
    blob(g, '#26262e', [[60, 250], [120, 190], [206, 214], [240, 300], [214, 372], [110, 384], [34, 356], [30, 296]]);
    blob(g, '#33333d', [[96, 236], [150, 214], [204, 246], [214, 304], [150, 320], [104, 296]]);
    blob(g, '#26262e', [[18, 292], [40, 236], [94, 232], [124, 284], [104, 344], [44, 352], [16, 326]]);
    shape(g, '#26262e', [30, 262], [26, 208], [66, 238]), shape(g, '#26262e', [78, 236], [112, 206], [116, 266]), shape(g, '#e08c7a', [36, 250], [34, 222], [56, 238]), shape(g, '#e08c7a', [88, 238], [106, 222], [108, 254]);
    for (const x of [48, 92]) (g.strokeStyle = '#f0c24b'), (g.lineWidth = 5), g.beginPath(), g.arc(x, 290, 12, 0.2, Math.PI - 0.2), g.stroke();
    shape(g, '#e08c7a', [64, 306], [78, 306], [71, 315]);
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) line(g, '#f3ead6', 2, [70 + s * 12, 316], [70 + s * 60, 316 + k * 13]);
    line(g, '#26262e', 26, [226, 350], [246, 430], [206, 470], [180, 448]);
    (g.fillStyle = '#f3ead6'), g.fillRect(0, 384, w, 16);
    for (let i = 0; i < 9; i++) (g.fillStyle = '#1f5561'), g.fillRect(8 + i * 29, 400, 9, 84);
    (g.fillStyle = '#1f5561'), g.fillRect(0, 484, w, 12);
    for (const [x, s] of [[36, 1], [214, 0.8]]) { shape(g, '#b4653f', [x - 18, 60], [x + 18, 60], [x + 12, 92], [x - 12, 92]); for (let k = 0; k < 9; k++) disc(g, k % 2 ? '#2f7f5a' : '#3f9a6c', x + Math.sin(k * 2.2) * 26 * s, 42 - (k % 4) * 11, 15, 8, k); }
  });
  // sea, sun and three fish
  part(g, 1, 0, 2, 1, (w, h) => {
    (g.fillStyle = '#f2e6cd'), g.fillRect(0, 0, w, h);
    disc(g, '#e2603f', 172, 104, 66), disc(g, '#ef8a4e', 172, 104, 46);
    for (let j = 0; j < 9; j++) { (g.fillStyle = ['#0f4c66', '#16708a', '#2f9aa6', '#8ccabf'][j % 4]), g.beginPath(), g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, 190 + j * 36 + Math.sin(x * 0.05 + j * 1.3) * 12); g.lineTo(w, h), g.fill(); }
    for (const [x, y, s, c, e] of [[92, 270, 1, '#f2b63c', '#d6453d'], [170, 366, -1.15, '#f3ead6', '#36588c'], [82, 452, 0.9, '#e2603f', '#f2e6cd']]) {
      g.save(), g.translate(x, y), g.scale(s, Math.abs(s));
      shape(g, e, [-44, 0], [-84, -26], [-74, 0], [-84, 26]), blob(g, c, [[-56, 0], [-20, -34], [40, -26], [66, 0], [40, 26], [-20, 34]]);
      for (let k = 0; k < 4; k++) (g.strokeStyle = e), (g.lineWidth = 4), g.beginPath(), g.arc(-34 + k * 17, 0, 15, -1.1, 1.1), g.stroke();
      disc(g, '#fff', 42, -6, 8), disc(g, '#14202a', 44, -6, 4), g.restore();
    }
  });
}

function adverts(g, rough) {
  const said = LOOK.adverts || {}, text = (s, x, y, size, col, font = 'Georgia, "Times New Roman", serif', wide = 236, weight = 700) => ((g.fillStyle = col), (g.textAlign = 'center'), (g.font = `${weight} ${size}px ${font}`), g.fillText(said[s] ?? s, x, y, wide)), sans = '"Arial Narrow", "Helvetica Neue", Arial, sans-serif';
  part(g, 0, 0, 2, 2, () => {
    (g.fillStyle = '#2c5f86'), g.fillRect(0, 0, 256, 256), (g.strokeStyle = '#e9e2cc'), (g.lineWidth = 7), g.strokeRect(12, 12, 232, 232);
    text('ΨΥΓΕΙΑ', 128, 76, 52, '#e9e2cc', sans), text('ΠΑΓΟΒΟΥΝΟ', 128, 128, 40, '#f0c04a', sans), shape(g, '#e9f0ee', [60, 214], [96, 158], [118, 184], [146, 146], [198, 214]), shape(g, '#a9c6cf', [96, 158], [106, 214], [60, 214]), shape(g, '#a9c6cf', [146, 146], [160, 214], [118, 214], [118, 184]);
    text('5 έτη εγγύησις', 128, 236, 18, '#e9e2cc');
  });
  part(g, 1, 0, 2, 2, () => {
    (g.fillStyle = '#d9c79a'), g.fillRect(0, 0, 256, 256), (g.fillStyle = '#8e2f2a'), g.fillRect(0, 0, 256, 96), g.fillRect(0, 226, 256, 30);
    text('ΣΑΠΟΥΝΙ', 128, 42, 34, '#efe3bf', sans), text('Η ΜΠΟΥΓΑΔΑ', 128, 82, 34, '#efe3bf', sans);
    for (const [x, y, r] of [[60, 160, 34], [104, 182, 26], [92, 130, 18]]) disc(g, '#f3ecd6', x, y, r), disc(g, 'rgba(110,150,170,.35)', x + 5, y + 5, r * 0.7), disc(g, '#fff', x - r * 0.35, y - r * 0.35, r * 0.18);
    shape(g, '#5f8a4e', [146, 144], [226, 134], [232, 186], [150, 198]), text('αγνό', 190, 176, 26, '#efe3bf', undefined, 70, 400), text('από ελαιόλαδον', 128, 248, 20, '#efe3bf');
  });
  part(g, 0, 1, 2, 2, () => {
    (g.fillStyle = '#e4dcc4'), g.fillRect(0, 0, 256, 256), (g.fillStyle = '#23405e');
    text('ΦΡΟΝΤΙΣΤΗΡΙΟΝ', 128, 58, 33, '#23405e', sans), text('ΞΕΝΩΝ ΓΛΩΣΣΩΝ', 128, 96, 30, '#23405e', sans), g.fillRect(24, 112, 208, 5);
    text('ΑΓΓΛΙΚΑ · ΓΑΛΛΙΚΑ', 128, 150, 22, '#8e2f2a', sans), text('ΓΕΡΜΑΝΙΚΑ · ΙΤΑΛΙΚΑ', 128, 180, 22, '#8e2f2a', sans), text('2ος όροφος', 128, 226, 26, '#23405e', undefined, 236, 400);
  });
  part(g, 1, 1, 2, 2, () => {
    (g.fillStyle = '#c98f2e'), g.fillRect(0, 0, 256, 256), (g.fillStyle = '#3d2a1b'), g.fillRect(0, 168, 256, 88);
    for (let i = 0; i < 9; i++) line(g, '#6b4a1c', 5, [128, 160], [128 + (i - 4) * 22, 36 + Math.abs(i - 4) * 8]);
    for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) disc(g, '#f0d58c', 128 + (i - 4) * (22 - k * 2) + (k % 2 ? 5 : -5), 36 + Math.abs(i - 4) * 8 + k * 12, 5, 9, (i - 4) * 0.12);
    text('ΜΑΚΑΡΟΝΙΑ', 128, 206, 38, '#f0d58c', sans), text('«Το Στάχυ»', 128, 242, 30, '#f5ead0');
  });
  worn(g, rough, 0.7, 0.36);
}

function glazing(g) {
  (g.fillStyle = '#e9e9e4'), g.fillRect(0, 0, N, N);
  for (let i = 0; i < 3; i++) {
    const x = 14 + i * 168;
    (g.fillStyle = '#27323a'), g.fillRect(x, 26, 148, 454), (g.fillStyle = '#8a8e8c'), g.fillRect(x + 148, 0, 6, N);
    if (i !== 1) { (g.fillStyle = '#c9c4b6'), g.fillRect(x + 4, 30, 140, 448); for (let k = 0; k < 9; k++) (g.fillStyle = k % 2 ? 'rgba(60,54,48,.22)' : 'rgba(255,255,255,.2)'), g.fillRect(x + 4 + k * 16, 30, 8, 448); }
    const gr = g.createLinearGradient(x, 0, x + 148, N);
    gr.addColorStop(0, 'rgba(190,214,226,.5)'), gr.addColorStop(0.45, 'rgba(190,214,226,.06)'), gr.addColorStop(1, 'rgba(190,214,226,.25)');
    (g.fillStyle = gr), g.fillRect(x, 26, 148, 454);
  }
}

function ghosts(g, rough) {
  const rooms = (floors, stairs) => (w, h) => {
    const fh = h / floors.length;
    floors.forEach((row, j) => {
      let x = 0;
      for (const [share, c] of row) {
        const y = j * fh;
        (g.fillStyle = c), g.fillRect(x, y, share * w, fh);
        if (c === '#e7eae6') for (let u = 0; u < share * w; u += 9) for (let v = fh * 0.4; v < fh; v += 9) (g.fillStyle = 'rgba(110,130,130,.5)'), g.fillRect(x + u, y + v, 8, 1), g.fillRect(x + u, y + v, 1, 8);
        (g.fillStyle = 'rgba(60,44,34,.75)'), g.fillRect(x + share * w - 5, y, 7, fh); // where a wall met this one
        x += share * w;
      }
      (g.fillStyle = '#6b5038'), g.fillRect(0, (j + 1) * fh - 9, w, 11);
      for (let u = 8; u < w; u += 26) (g.fillStyle = '#2c2018'), g.fillRect(u, (j + 1) * fh - 8, 9, 9); // sockets of the beams
    });
    const y0 = h - 6, pts = [];
    for (let k = 0; k <= 16; k++) pts.push([stairs + k * 5.5, y0 - k * (fh / 16)], [stairs + (k + 1) * 5.5, y0 - k * (fh / 16)]);
    line(g, '#5a4634', 5, ...pts);
    (g.fillStyle = '#1d1714'), g.fillRect(w * 0.62, 0, 13, h); // the chimney
    for (let v = 0; v < h; v += 15) disc(g, 'rgba(24,18,16,.35)', w * 0.62 + 6, v, 15, 15);
  };
  part(g, 0, 0, 2, 1, rooms([[[0.45, '#8fb0b8'], [0.55, '#d8b394']], [[0.3, '#e7eae6'], [0.7, '#c9a9a0']], [[0.55, '#b9c49a'], [0.45, '#d9cba0']]], 20));
  part(g, 1, 0, 2, 1, rooms([[[0.6, '#d6a48c'], [0.4, '#a9bcc4']], [[0.68, '#d9d0b4'], [0.32, '#e7eae6']], [[0.4, '#9fb59c'], [0.6, '#c6b0c0']]], 130));
  worn(g, rough, 0.6, 0.3);
}

function scaffold(g) {
  const r = (k) => ((k * 7919) % 997) / 997;
  // green net, thin enough to see through
  for (let y = 0; y < N; y += 8) for (let x = 0; x < N; x += 8) if ((x / 8 + y / 8) % 2) (g.fillStyle = `rgb(${84 + 30 * r(x + y * 3)},${122 + 30 * r(x * 5 + y)},${106 + 24 * r(y)})`), g.fillRect(x, y, 8, 8);
  (g.fillStyle = '#7ba292'); for (let i = 0; i < 7; i++) g.fillRect(i * 74 + 40 * r(i + 3), 0, 6 + 16 * r(i), N);
  line(g, '#a9aeb0', 11, [6, 0], [6, N]), line(g, '#a9aeb0', 8, [6, N - 10], [N, 20]);
  (g.fillStyle = '#b5894f'), g.fillRect(0, N - 34, N, 34), (g.fillStyle = '#9aa0a2'), g.fillRect(0, N - 190, N, 9), g.fillRect(0, N - 290, N, 9);
}

/** In the order of PICTURES in houses.js. rough: noise from 0 to 1. all: also the ones for machines with room. */
export function housePictures(rough, all) {
  const less = [aerial, cloth, things, crest, (g) => (murals(g), worn(g, rough, 0.9, 0.12)), (g) => adverts(g, rough)];
  return all ? [...less, glazing, (g) => (murals2(g), worn(g, rough, 0.9, 0.12)), (g) => ghosts(g, rough), scaffold] : less;
}
