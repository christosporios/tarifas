// Ηπείρου 48, the hall of Κύτταρο. Mapillary 2165445143606416 (April 2022).
// Its small boards are of drinks, and its posters of concerts that are over: of both only the colours are here.
import { ground, says } from './draw.js';

const AT = [-750, -1690], LONG = 14.41, DARK = 0x35363a, BLACK = 0x17181a;

function big(g, w, h) {
  ground(g, w, h, '#47484a'), (g.fillStyle = '#e59a83'), g.beginPath(), g.arc(w * 0.165, h * 0.43, h * 0.34, 0, 7), g.fill();
  g.strokeStyle = '#2a2a2c', g.lineWidth = h * 0.035, g.beginPath(), g.moveTo(w * 0.13, h * 0.3), g.lineTo(w * 0.19, h * 0.36), g.quadraticCurveTo(w * 0.215, h * 0.5, w * 0.18, h * 0.56), g.stroke(), (g.fillStyle = '#2a2a2c'), g.beginPath(), g.arc(w * 0.128, h * 0.28, h * 0.055, 0, 7), g.fill();
  says(g, 'LIVE', w * 0.165, h * 0.67, w * 0.07, 'round', h * 0.12, '#f3e9c4'), says(g, 'ΚΥΤΤΑΡΟ', w * 0.585, h * 0.49, w * 0.58, 'fat', h * 0.62, '#efe3ac');
}
function truss(g, w, h) {
  ground(g, w, h, '#232427'), (g.strokeStyle = '#c3c6c8'), (g.lineWidth = 3);
  const d = h * 0.12;
  g.strokeRect(2, 2, w - 4, h - 4), g.strokeRect(d, d, w - 2 * d, h - 2 * d), g.beginPath();
  for (let x = 0, k = 0; x < w; x += d, k++) for (const y of [0, h - d]) g.moveTo(x, y + (k % 2 ? 0 : d)), g.lineTo(x + d, y + (k % 2 ? d : 0));
  for (let y = 0, k = 0; y < h; y += d, k++) for (const x of [0, w - d]) g.moveTo(x + (k % 2 ? 0 : d), y), g.lineTo(x + (k % 2 ? d : 0), y + d);
  g.stroke();
}
const badge = (g, x, y, r) => { (g.fillStyle = '#d8412f'), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(), says(g, 'ΚΥΤΤΑΡΟ', x, y, r * 2.3, 'fat', r * 0.8, '#f2d95a'); };
function strip(g, w, h) { ground(g, w, h, '#141416'), badge(g, w * 0.05, h / 2, h * 0.34), badge(g, w * 0.93, h / 2, h * 0.34); ['#d23b3b', '#3f9d58', '#d7d3c6', '#8a8d92', '#c9a13a', '#c97a3a', '#3f62b0'].forEach((c, k) => ((g.fillStyle = c), g.fillRect(w * (0.13 + k * 0.107), h * 0.32, w * 0.062, h * 0.36))); }
function front(g, w, h) { ground(g, w, h, '#111113'), says(g, 'Ζωντανοί στο', w * 0.13, h * 0.5, w * 0.2, 'brush', h * 0.42, '#e8d24a'), badge(g, w * 0.36, h / 2, h * 0.36), says(g, 'Since 1970', w * 0.55, h * 0.5, w * 0.17, 'brush', h * 0.42, '#e8d24a'), (g.fillStyle = '#b3262b'), g.fillRect(w * 0.68, h * 0.1, w * 0.3, h * 0.8); }
function posters(g, w, h) { ground(g, w, h, '#1b1b1d'), badge(g, w / 2, h * 0.16, h * 0.13); ['#d8b53c', '#4a5a86', '#c2502f', '#5f8a5a', '#8e3d5c'].forEach((c, k) => { (g.fillStyle = c), g.fillRect(w * (0.03 + k * 0.19), h * 0.36, w * 0.17, h * 0.56), (g.fillStyle = 'rgba(20,20,22,.5)'), g.fillRect(w * (0.05 + k * 0.19), h * 0.44, w * 0.13, h * 0.2); }); }
function upright(g, w, h) { ground(g, w, h, '#1f2022'), g.translate(w / 2, h / 2), g.rotate(-Math.PI / 2), says(g, 'ΚΥΤΤΑΡΟ', 0, 0, h * 0.9, 'fat', w * 0.72, '#d9d3bd'); }

const hall = {
  name: 'ipeirou-h48 hall', at: AT, seed: 19676, levels: 2, gf: 3.9, fh: 3.4, back: 0, first: 9, paint: DARK, worn: 0.3,
  ring: [[-7.2, -10.9, 2], [7.2, -10.3, 0], [6.4, 10.1, 1], [-8, 9.5, 0]], frames: { S: { wall: 2 }, back: { wall: 0 } },
  storeys: { 2: [[LONG, 'blind']] },
  plain: [['S', 0, null, -0.8, 3.9, 0, DARK], ['back', 0, null, -0.8, 3.9, 0, 0x8b8780]],
  boxes: [['S', 7.6, 14.2, 3.45, 4.1, 0, 0.75, BLACK], ['S', 1.6, 7.5, 3.5, 4, 0, 0.3, BLACK], ['S', 2.95, 4, 0, 2.3, 0, 0.05, 0x9a9b9b], ['S', 9.4, 10.9, 0, 2.5, 0, 0.05, 0x4c4d50], ...[2.9, 5.6, 8.3, 11.2].map((u) => ['S', u, u + 0.5, 7.7, 7.95, 1, 1.3, 0x8f9294])],
  boards: [
    ['S', 1.15, 13.4, 4.15, 7.45, 0.3, 'truss', 0.05], ['S', 1.65, 12.9, 4.55, 6.95, 0.36, 'big', 0.6], ['S', 1.6, 7.5, 3.52, 3.98, 0.36, 'strip', 0.4], ['S', 7.6, 14.2, 3.47, 4.08, 0.81, 'front', 0.6],
    ['S', 4.1, 5.7, 2.35, 3.4, 0.08, 'posters', 0.2], ['S', 5.75, 7.35, 2.35, 3.4, 0.08, 'posters', 0.2], ['S', 11, 11.4, 0.2, 2.6, 0.08, 'upright', 0.2],
  ],
  pictures: { big: [620, 132, big], truss: [560, 150, truss], strip: [440, 34, strip], front: [500, 46, front], posters: [200, 130, posters], upright: [40, 240, upright] },
  glows: [['S', 10, 1.6, 3.4, 2.4, 1.6, 1.1]],
};

export const PORTRAITS = { '14_20': { 19676: hall } };
