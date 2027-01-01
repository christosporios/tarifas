// What hangs in the shelters of London in place of the adverts that the game has of its own, which are in Greek: for LOOK.posters (src/world/ads.js). Nothing in them is a real firm.
import { COND, H, W, box, disc, put, shade, shape } from '../../world/posters.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const line = (g, color, wide, ...pts) => { (g.strokeStyle = color), (g.lineWidth = wide), g.beginPath(), pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))), g.stroke(); };
const foot = (g, back, ink, a, b) => { box(g, 0, 640, W, H - 640, back), put(g, a, 256, 698, 38, ink, { weight: 700 }), b && put(g, b, 256, 746, 25, ink, { weight: 500 }); };

/** It is announced like a concert. */
function sun(g) {
  shade(g, [0, '#8d99a3'], [0.6, '#c3cbcf'], [1, '#dde1e0']);
  for (let k = 0; k < 24; k++) { const a = (k / 24) * 2 * Math.PI, at = (r, d) => [256 + Math.cos(a + d) * r, 412 + Math.sin(a + d) * r]; shape(g, '#f2b632', at(150, -0.07), at(205, 0), at(150, 0.07)); }
  disc(g, 256, 412, 136, '#f7c948'), disc(g, 256, 412, 118, '#fbd973');
  for (const [x, y, r] of [[330, 500, 46], [386, 484, 60], [446, 506, 44], [400, 524, 40]]) disc(g, x, y, r, '#f1f3f3');
  put(g, 'THE SUN', 256, 138, 118, '#1d2a36', { font: COND, weight: 800, wide: 440 }), put(g, 'LIVE IN LONDON', 256, 194, 40, '#1d2a36', { font: COND, weight: 700 });
  foot(g, '#1d2a36', '#fbe9b4', 'One day only', 'Weather permitting.');
}
/** Taped to the glass by somebody who misses it. */
function umbrella(g) {
  shade(g, [0, '#7f8f86'], [1, '#64756d']), box(g, 32, 36, 448, 716, '#fbf9f1', 3);
  put(g, 'LOST', 256, 162, 128, '#b3201c', { font: COND, weight: 800 }), put(g, 'ONE UMBRELLA', 256, 236, 62, '#17181a', { font: COND, weight: 800, wide: 400 });
  (g.fillStyle = '#17181a'), g.beginPath(), g.moveTo(106, 440), g.bezierCurveTo(120, 290, 392, 290, 406, 440), g.quadraticCurveTo(381, 412, 356, 440), g.quadraticCurveTo(331, 412, 306, 440), g.quadraticCurveTo(256, 408, 206, 440), g.quadraticCurveTo(181, 412, 156, 440), g.quadraticCurveTo(131, 412, 106, 440), g.fill();
  line(g, '#17181a', 9, [256, 300], [256, 318]), line(g, '#17181a', 9, [256, 424], [256, 540]), (g.strokeStyle = '#8a5a2c'), (g.lineWidth = 13), g.beginPath(), g.moveTo(256, 536), g.arc(232, 540, 24, 0, Math.PI), g.stroke();
  put(g, 'Black. Answers to Gerald.', 256, 636, 34, '#17181a', { wide: 400 }), put(g, 'Last seen in every cab in London.', 256, 690, 26, '#44433e', { weight: 500, wide: 400 });
}
/** In its fortieth year. */
function queue(g) {
  shade(g, [0, '#f0e6d2'], [1, '#e2d3b4']);
  put(g, 'THE QUEUE', 256, 150, 104, '#7c1d1b', { font: SERIF, weight: 700, wide: 440 }), put(g, 'Now in its fortieth year', 256, 204, 32, '#3a2b22', { font: SERIF, weight: 400 });
  ['#23313f', '#7c1d1b', '#2f4a3b', '#4a4038', '#23313f', '#8a6a2c'].forEach((c, k) => {
    const s = 1 - k * 0.085, x = 92 + k * 68, y = 600 - k * 14, high = 250 * s;
    disc(g, x, y - high - 24 * s, 27 * s, '#c89a78'), (k % 2 ? box(g, x - 30 * s, y - high - 56 * s, 60 * s, 20 * s, c, 6) : (box(g, x - 21 * s, y - high - 78 * s, 42 * s, 38 * s, '#17181a', 8), box(g, x - 36 * s, y - high - 46 * s, 72 * s, 9 * s, '#17181a', 4)));
    box(g, x - 34 * s, y - high, 68 * s, high * 0.72, c, 18 * s), box(g, x - 22 * s, y - high * 0.3, 19 * s, high * 0.3, '#1b1c1e'), box(g, x + 3 * s, y - high * 0.3, 19 * s, high * 0.3, '#1b1c1e');
  });
  foot(g, '#7c1d1b', '#f6ecd6', 'The same pavement, every night', 'Please stand behind this poster.');
}
function swan(g) {
  shade(g, [0, '#2b5d52'], [0.66, '#3c7a6b'], [0.661, '#2a5260'], [1, '#1b3a46']);
  (g.fillStyle = '#f7f7f3'), g.beginPath(), g.moveTo(132, 520), g.bezierCurveTo(150, 430, 300, 420, 404, 452), g.quadraticCurveTo(440, 430, 452, 398), g.quadraticCurveTo(470, 520, 372, 556), g.lineTo(196, 556), g.quadraticCurveTo(142, 552, 132, 520), g.fill();
  (g.strokeStyle = '#f7f7f3'), (g.lineWidth = 42), (g.lineCap = 'round'), g.beginPath(), g.moveTo(160, 506), g.bezierCurveTo(110, 430, 236, 380, 196, 306), g.stroke(), (g.lineCap = 'butt');
  disc(g, 186, 296, 32, '#f7f7f3'), shape(g, '#e08427', [160, 284], [104, 318], [164, 316]), shape(g, '#17181a', [172, 276], [150, 286], [164, 300]), disc(g, 184, 288, 5, '#17181a');
  for (const y of [574, 596, 616]) line(g, '#6fa0ab', 4, [70 + (y % 3) * 20, y], [430 - (y % 5) * 18, y]);
  put(g, 'DO NOT CALL', 256, 126, 78, '#f7f2dc', { font: COND, weight: 800 }), put(g, 'IT A DUCK', 256, 204, 78, '#f7f2dc', { font: COND, weight: 800 });
  foot(g, '#12272f', '#f7f2dc', 'It can hear you', 'The Society of Friends of the Swan');
}
function tea(g) {
  shade(g, [0, '#e9c9b4'], [1, '#d99f83']);
  disc(g, 430, 430, 62, '#fbf7ee'), disc(g, 430, 430, 36, '#dfae95');
  (g.fillStyle = '#c8c0b2'), g.beginPath(), g.ellipse(256, 580, 214, 30, 0, 0, 7), g.fill(), (g.fillStyle = '#fbf7ee'), g.beginPath(), g.ellipse(256, 570, 206, 27, 0, 0, 7), g.fill();
  g.beginPath(), g.moveTo(96, 350), g.quadraticCurveTo(104, 560, 256, 566), g.quadraticCurveTo(408, 560, 416, 350), g.fill(), (g.fillStyle = '#e5ddcd'), g.beginPath(), g.ellipse(256, 350, 160, 34, 0, 0, 7), g.fill(), (g.fillStyle = '#8f4a22'), g.beginPath(), g.ellipse(256, 356, 142, 26, 0, 0, 7), g.fill();
  for (const x of [196, 256, 316]) (g.strokeStyle = 'rgba(255,255,255,.6)'), (g.lineWidth = 9), g.beginPath(), g.moveTo(x, 318), g.bezierCurveTo(x - 26, 292, x + 26, 276, x, 246), g.stroke();
  put(g, 'TEA.', 256, 190, 168, '#4c1f14', { font: SERIF, weight: 700 });
  foot(g, '#4c1f14', '#fbe8d8', 'It will not fix it.', 'Have one anyway.');
}
function sorry(g) {
  shade(g, [0, '#15356b'], [1, '#0e2448']), box(g, 30, 30, W - 60, H - 60, '#f6f5ef'), box(g, 42, 42, W - 84, H - 84, '#15356b');
  put(g, 'SORRY', 256, 244, 150, '#ffffff', { font: COND, weight: 800, wide: 400 });
  ['for the inconvenience', 'caused by', 'this apology'].forEach((s, k) => put(g, s, 256, 370 + k * 58, 44, '#ffffff', { weight: 600, wide: 400 }));
  line(g, '#ffffff', 4, [150, 556], [362, 556]), put(g, 'A further apology', 256, 628, 32, '#c9d6ee', { weight: 500 }), put(g, 'will follow shortly.', 256, 670, 32, '#c9d6ee', { weight: 500 });
}

const turns = [sun, umbrella, queue, swan, tea, sorry];
/** By the names of those that they stand in for: POSTERS in src/world/posters.js. */
export const posters = Object.fromEntries(['tzogo', 'exarchiada', 'perama', 'listen', 'rent', 'sheep', 'metro', 'locals', 'queue', 'university', 'planter', 'bus'].map((id, k) => [id, turns[k % turns.length]]));
