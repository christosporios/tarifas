// Γούναρη 39, the second house from Εγνατία, with the bookshop. Mapillary 2343773973114512 (August 2026), seen from the crossing: the board can be read, the storeys above it are hidden, and stay as the game makes them.
import { BIG, DOOR, SHOP, SMALL, ground, says } from './draw.js';

const AT = [889, 79], G = 5.6, LONG = 13.6;

function board(g, w, h) {
  ground(g, w, h, '#efeeea'), says(g, 'ΜΑΛΛΙΑΡΗΣ', w * 0.25, h * 0.4, w * 0.44, 'round', h * 0.42, '#2a4a9c'), says(g, 'ΠΑΙΔΕΙΑ', w * 0.74, h * 0.4, w * 0.44, 'soft', h * 0.62, '#d32a2c');
  // the lower line names what the shop sells and cannot be read
  g.fillStyle = '#8a8c90'; for (let k = 0; k < 9; k++) g.fillRect(w * (0.05 + k * 0.102), h * 0.83, w * (0.05 + (k % 3) * 0.015), h * 0.05);
}

const books = {
  name: 'gounari-h39 books', at: AT, seed: 13124, levels: 8, gf: G, fh: 3.05, back: 1, first: 1, paint: 0xcfc4ae, slab: [0.2, 0xd9d2c2], worn: 0.3,
  flats: { rail: 'bars', iron: 0x4a4a48, stripes: false },
  ring: [[-9.5, -0.5, 0], [-10.7, 1.2, 2], [-16.9, -3.3, 2], [-9.3, -13.6, 2], [-7.8, -12.6, 2], [-6.3, -14.5, 0], [7.9, -4.4, 2], [0, 6.6, 0]],
  frames: { E: { wall: 6 }, a: { wall: 1 }, b: { wall: 2 }, c: { wall: 3 }, d: { wall: 4 } },
  storeys: { 6: [[1, 'blind'], [6.6, 'flats'], [7.6, 'blind'], [12.8, 'flats'], [LONG, 'blind']] },
  plain: ['E', 'a', 'b', 'c', 'd'].map((f) => [f, 0, null, -0.8, G, 0, 0xb7ad9a]),
  panes: [['E', 0.5, 1.7, 0, 2.5, 0.04, DOOR], ['E', 2.4, 3.6, 0.3, 2.6, 0.05, SHOP, SMALL], ['E', 4.6, 7.4, 0.2, 2.7, 0.05, BIG, SMALL, 2], ['E', 7.7, 9.3, 0, 2.7, 0.05, BIG, SMALL], ['E', 9.6, 13, 0.2, 2.7, 0.05, BIG, SMALL, 2], ['E', 4.6, 13, 2.9, 3.7, 0.05, BIG, SMALL, 5]],
  boxes: [...[4.25, 7.42, 9.32, 13.05].map((u) => ['E', u, u + 0.26, -0.6, 3.8, 0, 0.1, 0xd9d6cc]), ['E', 4.2, 13.35, 3.85, 5.35, 0, 0.42, 0xd9d9d6]],
  boards: [['E', 4.25, 13.3, 3.9, 5.3, 0.55, 'board', 0.6]],
  pictures: { board: [680, 105, board] },
  glows: [['E', 6, 1.5, 3, 2.2, 2.1, 1.8], ['E', 11, 1.5, 3, 2.2, 2.1, 1.8]],
};

export const PORTRAITS = { '24_27': { 13124: books } };
