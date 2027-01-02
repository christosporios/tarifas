// Βουλής 8-10, the arcade of the merchants with the old shop of the cheese pies. Mapillary 1517422869541088 and 1544409233502866 (December 2025).
// The board has two more lines, left out here: the upper one cannot be read on any photograph, and the other is the name of a person.
import { BAKERY, BIG, OFFICE, SHOP, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [-189, -136], LONG = 13.94, SAND = 0xb79f78, OCHRE = 0xc09a4c, GREY = 0xa79d8b, G = 7, F = 3.1;
const up = (make) => [1, 2, 3, 4, 5].flatMap((k) => make(G + F * k, k));

function ariston(g, w, h) {
  ground(g, w, h, '#e9e9e6');
  for (const [text, y, size, col] of [['ΑΡΙΣΤΟΝ', 0.4, 0.5, '#c8262b'], ['Από το 1910 Βουλής 10', 0.82, 0.18, '#27407f']]) says(g, text, w * 0.45, h * y, w * 0.78, 'round', h * size, col);
  g.fillStyle = '#27407f', g.fillRect(w * 0.89, 0, 2, h);
  g.translate(w * 0.94, h / 2), g.rotate(-Math.PI / 2), says(g, 'ΤΥΡΟΠΙΤΕΣ', 0, 0, h * 0.82, 'plain', w * 0.052, '#27407f');
}
function passage(g, w, h) {
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#4a4238'), f.addColorStop(0.45, '#17140f'), f.addColorStop(1, '#5e5445'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a251d', g.beginPath(), g.moveTo(0, 0), g.lineTo(w * 0.32, h * 0.34), g.lineTo(w * 0.32, h * 0.74), g.lineTo(0, h), g.moveTo(w, 0), g.lineTo(w * 0.68, h * 0.34), g.lineTo(w * 0.68, h * 0.74), g.lineTo(w, h), g.fill();
  g.fillStyle = '#e8e2cd'; for (const [y, d] of [[0.1, 0.16], [0.22, 0.1], [0.3, 0.06]]) g.fillRect(w * (0.5 - d), h * y, w * d * 2, h * 0.014);
}
const grille = (g, w, h) => { ground(g, w, h, '#57544d'), (g.strokeStyle = '#8d8a80'), (g.lineWidth = 1.5); for (let x = -h; x < w; x += 11) g.beginPath(), g.moveTo(x, 0), g.lineTo(x + h, h), g.moveTo(x + h, 0), g.lineTo(x, h), g.stroke(); };

const arcade = {
  name: 'voulis-h8 arcade', at: AT, seed: 23029, levels: 7, gf: G, fh: F, back: 1, first: 9, paint: SAND, worn: 0.55,
  ring: [[-28.7, -2, 2], [-26.4, -15.7, 0], [4.9, -10.4, 1], [2.6, 3.3, 0]], frames: { E: { wall: 2 } },
  storeys: { 2: [[LONG, 'blind']] },
  plain: [['E', 0, null, -0.8, G, 0, SAND]],
  panes: [
    ['E', 0.35, 1.7, 0.5, 2.9, 0.05, SHOP, BAKERY], ['E', 1.8, 3, 0, 2.9, 0.05, BIG, BAKERY], ['E', 3.1, 4.5, 0.5, 2.9, 0.05, SHOP, BAKERY], ['E', 4.8, 5.8, 0.6, 2.6, 0.05, SHOP, BAKERY],
    ['E', 10.8, 13.2, 0.4, 2.6, 0.05, SHOP, SMALL], ...[1.4, 5.3, 6.6, 8, 11.2].map((u) => ['E', u, u + 1.1, 5.3, 6.6, 0.04, WINDOW, OFFICE]),
    ...up((y, k) => [['E', 1.3, 2.5, y + 0.8, y + 2.4, 0.04, WINDOW, OFFICE, 1, k + 1], ['E', 4.2, 9.8, y + 0.5, y + 2.6, 0.04, BIG, OFFICE, 4, k + 1], ['E', 11.3, 12.5, y + 0.8, y + 2.4, 0.04, WINDOW, OFFICE, 1, k + 1]]).slice(0, 12),
  ],
  boxes: [
    ['E', 0, LONG, 4.55, 4.8, 0, 2.4, 0x3a3d3b], ['E', 5.85, 6.1, -0.6, 4.5, 0, 0.3, GREY], ['E', 8.9, 9.15, -0.6, 4.5, 0, 0.3, GREY], ['E', 13.6, LONG, -0.6, 4.5, 0, 0.12, GREY],
    ['E', 0.4, 2.9 + 0.5, G + 0.1, G + F * 5.6, 0, 0.05, OCHRE], ['E', 10.5, 13.5, G + 0.1, G + F * 5.6, 0, 0.05, OCHRE],
    ['E', 3.9, 10.1, G + 0.2, G + 0.5, 0, 0.9, GREY], ...[4, 5.4, 6.85, 8.3, 9.7].map((u) => ['E', u, u + 0.28, G + 0.5, G + F * 5, 0, 0.7, 0xcfc8b8]), ['E', 0, LONG, G - 0.15, G, 0, 0.14, GREY],
  ],
  boards: [
    ['E', 0.15, 4.85, 3.05, 4.4, 0.16, 'ariston', 0.55], ['E', 6.1, 8.9, 0, 3.6, 0.03, 'passage', 0.12], ['E', 6.1, 8.9, 3.7, 4.3, 0.1, 'stoa', 0.2], ['E', 9.3, 10.6, 0.5, 2.6, 0.04, 'grille'],
  ],
  pictures: { ariston: [470, 135, ariston], passage: [180, 230, passage], stoa: plate(260, 56, '#5b5343', [['ΣΤΟΑ ΕΜΠΟΡΩΝ', 0.54, 'round', 30, '#e8dfc6']]), grille: [120, 190, grille] },
  glows: [['E', 2.5, 1.4, 3.2, 2.6, 1.9, 1.1]],
};

export const PORTRAITS = { '17_26': { 23029: arcade } };
