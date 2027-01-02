// The post at a petrol station with the price of today on it: what is painted once, in the signs of its piece of the map (station.js), and where the red digits go that change (street/petrol.js).
import { BRAND } from '../game/stations.js';
import { NAMES, word as sign } from './written.js';
import { type } from './letters.js';

/** Its board: half as wide and half as high as it is, how high its middle hangs, and half of how thick it is. */
export const TOTEM = { hw: 0.8, hh: 1.6, y: 3.25, thick: 0.13 };
/** The sign on a mast over it, higher than the trees along the street: a driver looks for that one. As above. */
export const MAST = { hw: 1.6, hh: 0.74, y: 8.5, thick: 0.12 };
/** The two rows: how high the middle of the digits is, from the middle of the board. */
export const ROWS = [0.26, -0.92];
/** One digit: how wide and high it is, from one to the next, how thick its strokes are, where the first of the four is, and how much room the point takes behind that. */
export const DIGIT = { w: 0.23, h: 0.44, step: 0.335, thick: 0.052, from: -0.53, point: 0.085 };

/** Which of its seven strokes each digit from 0 to 9 has: across at the top, in the middle, at the bottom, and up and down on the left and the right, above and below. */
export const STROKES = ['1011111', '0000101', '1110110', '1110101', '0101101', '1111001', '1111011', '1000101', '1111111', '1111101'];

export const CREAM = '#f1ead8', TEAL = `#${BRAND.paint.toString(16)}`;
/** The band along the edge of a roof: the name, and behind it, smaller, what they promise. */
export function paintBand(g, W, H, says = '') {
  (g.fillStyle = TEAL), g.fillRect(0, 0, W, H), (g.fillStyle = CREAM), g.fillRect(0, H * 0.8, W, H * 0.08);
  const big = type('slab', H * 0.64), small = type('plain', H * 0.4), wide = (font, t) => ((g.font = font), g.measureText(t).width), a = wide(big, NAMES.petrol), gap = says && H * 0.7, x = (W - a - gap - wide(small, says)) / 2;
  (g.textAlign = 'left'), (g.font = big), g.fillText(NAMES.petrol, x, H * 0.66), (g.font = small), g.fillText(says, x + a + gap, H * 0.6);
}

/** And that sign: nothing but the name. */
export function paintMast(g, W, H) {
  (g.fillStyle = TEAL), g.fillRect(0, 0, W, H), (g.fillStyle = CREAM), g.fillRect(0, H * 0.84, W, H * 0.06);
  (g.textAlign = 'center'), (g.font = type('slab', H * 0.74)), g.fillText(NAMES.petrol, W / 2, H * 0.7, W * 0.9);
}
/** What is painted on it, once for both sides. col: that of the station. */
export function paintTotem(g, W, H, col, cream) {
  const X = (x) => W / 2 + (x / TOTEM.hw) * (W / 2), Y = (y) => H / 2 - (y / TOTEM.hh) * (H / 2), m = W / 2 / TOTEM.hw;
  const say = (text, y, font, size) => ((g.fillStyle = cream), (g.font = type(font, size * m)), g.fillText(text, W / 2, Y(y), W * 0.91));
  (g.fillStyle = col), g.fillRect(0, 0, W, H), (g.textAlign = 'center'), (g.textBaseline = 'alphabetic');
  say(NAMES.petrol, 0.98, 'slab', 0.58);
  // the finer one pulls harder, and here is why
  [[sign('ΑΠΛΗ 95', 'UNLEADED 95'), ROWS[0], sign('ΛΙΓΟΤΕΡΟ ΝΕΡΟ', 'LESS WATER')], ['PREMIUM 100', ROWS[1], sign('ΧΩΡΙΣ ΝΕΡΟ', 'NO WATER')]].forEach(([word, y, why]) => {
    (g.fillStyle = '#0b0c0d'), g.fillRect(X(-0.71), Y(y + 0.31), 1.42 * m, 0.62 * m);
    say(word, y + 0.375, 'plain', 0.2), say(why, y - 0.47, 'plain', 0.18);
  });
}
