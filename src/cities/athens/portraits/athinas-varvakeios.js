// The arcade of the coffee house Mokka on Αθηνάς, beside the meat market. Mapillary 507833361018258 (2022), 785377073243672 (2023), 800340086361978 (2025).
// The map has the house longer than it is, up to under the canopy of the market: the arches go on to its end, or a gap would be left.
import { ground, says } from './draw.js';

const AT = [-654, -590], LONG = 20.34, BAY = LONG / 7, OCHRE = 0xc9935c, IRON = 0x2b302e;

function arch(g, w, h) {
  const m = w / 2, r = w * 0.37, y = h * 0.33;
  ground(g, w, h, '#c08a55');
  g.fillStyle = '#8f908c', g.fillRect(0, y, w * 0.13, h), g.fillRect(w * 0.87, y, w * 0.13, h);
  g.fillStyle = '#787a77'; for (let k = 1; k < 5; k++) for (const x of [0, w * 0.87]) g.fillRect(x, y + ((h - y) * k) / 5, w * 0.13, 2);
  const hole = (q, col) => { (g.fillStyle = col), g.beginPath(), g.arc(m, y, q, Math.PI, 0), g.lineTo(m + q, h), g.lineTo(m - q, h), g.fill(); };
  hole(r + w * 0.075, '#e6dfd0'), hole(r + w * 0.02, '#b9b1a0'), hole(r, '#1c1f1f');
  g.fillStyle = '#e6dfd0', g.fillRect(0, y - h * 0.012, w * 0.15, h * 0.03), g.fillRect(w * 0.85, y - h * 0.012, w * 0.15, h * 0.03);
  g.strokeStyle = '#565a58', g.lineWidth = 3;
  for (const x of [-0.5, 0, 0.5]) g.beginPath(), g.moveTo(m + r * x, h), g.lineTo(m + r * x, y - r * Math.sqrt(1 - x * x)), g.stroke();
  for (const q of [y - r * 0.45, y + h * 0.03, y + h * 0.19]) g.beginPath(), g.moveTo(m - r, q), g.lineTo(m + r, q), g.stroke();
  const warm = g.createLinearGradient(0, h * 0.55, 0, h); warm.addColorStop(0, 'rgba(226,170,96,0)'), warm.addColorStop(1, 'rgba(226,170,96,.42)'), (g.fillStyle = warm), g.fillRect(m - r, h * 0.55, r * 2, h * 0.45);
}
function mokka(g, w, h) {
  ground(g, w, h, '#0f0f10'), (g.fillStyle = '#d9a640');
  g.beginPath(), g.moveTo(w * 0.42, h * 0.5), g.quadraticCurveTo(w * 0.3, h * 0.3, w * 0.52, h * 0.1), g.quadraticCurveTo(w * 0.5, h * 0.26, w * 0.66, h * 0.32), g.quadraticCurveTo(w * 0.68, h * 0.46, w * 0.56, h * 0.5), g.fill();
  says(g, 'MOKKA', w / 2, h * 0.7, w * 0.86, 'round', h * 0.27, '#f4f1ea');
}
const stripes = (g, w, h) => { ground(g, w, h, '#ece9e1'), (g.fillStyle = '#1d1e20'); for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 8, h); };
const bays = [0, 1, 2, 3, 4, 5, 6].map((k) => k * BAY);

const coffee = {
  name: 'athinas-varvakeios coffee', at: AT, seed: 28042, levels: 2, gf: 7, fh: 4.4, back: 0, first: 9, paint: 0xdcc7a2, worn: 0.3,
  ring: [[-2.1, -8.4, 0], [19.3, -4.2, 0], [19.6, -5.5, 0], [24.6, -4.5, 0], [23, 3.6, 0], [7.7, 0.6, 0], [4.8, 14.3, 2], [-5.8, 11.6, 1]],
  frames: { W: { wall: 7 }, S: { wall: 6 } },
  storeys: { 7: [[LONG, 'blind']], 6: [[10.94, 'blind']] },
  plain: [['W', 0, null, -0.8, 7, 0, OCHRE], ['S', 0, null, -0.8, 7, 0, OCHRE]],
  panes: [['S', 1.2, 4.6, 0.1, 3, 0.05, 21, 3, 2], ['S', 6, 9.6, 0.1, 3, 0.05, 21, 3, 2], ...[2.2, 6.2, 10.2, 14.2, 18.1].map((u) => ['W', u - 0.6, u + 0.6, 7.6, 10.2, 0.05, 2, 0, 1, 1])],
  boxes: [
    ...[2.2, 6.2, 10.2, 14.2, 18.1].flatMap((u) => [['W', u - 0.8, u + 0.8, 10.2, 10.45, 0, 0.18, 0xefe6d2], ['W', u - 0.8, u + 0.8, 7.4, 7.55, 0, 0.18, 0xefe6d2]]),
    ['W', 0, LONG, 11, 11.4, 0, 0.35, 0xefe6d2],
    // the iron canopy, on brackets from the wall: nothing stands on the pavement
    ['W', 0, LONG, 6.45, 6.6, 0, 4, IRON], ['W', 0, LONG, 6.3, 6.85, 3.9, 4, IRON], ...bays.map((u) => ['W', u, u + 0.08, 6.1, 6.45, 0, 3.8, IRON]),
  ],
  boards: [
    ...bays.map((u) => ['W', u, u + BAY, 0, 6, 0.04, 'arch']),
    ...bays.slice(1, 6).map((u) => ['W', u + BAY / 2 - 0.36, u + BAY / 2 + 0.36, 3.3, 4.02, 0.12, 'mokka', 0.45]),
    ...bays.slice(1, 6).map((u) => ['W', u + 0.35, u + BAY - 0.35, 2.75, 3.1, 0.95, 'stripes', 0, 0.8]),
  ],
  pictures: { arch: [230, 474, arch], mokka: [100, 100, mokka], stripes: [208, 34, stripes] },
  glows: [['W', 5.8, 1.6, 3.4, 2.4, 1.8, 1.1], ['W', 13, 1.6, 3.4, 2.4, 1.8, 1.1]],
};

export const PORTRAITS = { '15_24': { 28042: coffee } };
