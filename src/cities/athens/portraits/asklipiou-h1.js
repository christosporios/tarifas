// Ασκληπιού 1-3, offices over the bookshop. Mapillary 966525644305478 and 177366334850186 (August 2022).
import { BIG, DOOR, OFFICE, SMALL, ground, says } from './draw.js';

const AT = [-21, -699], LONG = 18.48, WHITE = 0xc4c4bf, STONE = 0x9b8f80, BEAM = 0x5c4a45, G = 5.7, F = 3.15;
const floors = [0, 1, 2, 3, 4, 5].map((k) => G + F * k);

function fascia(g, w, h) {
  ground(g, w, h, '#cfc9b8');
  g.fillStyle = '#23262b', g.fillRect(w * 0.03, h * 0.56, w * 0.29, h * 0.3);
  says(g, 'ΒΙΒΛΙΟΠΩΛΕΙΟ', w * 0.175, h * 0.72, w * 0.26, 'plain', h * 0.24, '#f0eee6'), says(g, 'Πολιτεία', w * 0.62, h * 0.52, w * 0.56, 'slab', h * 0.86, '#27305c');
}
const awning = (g, w, h) => { ground(g, w, h, '#8d908f'), (g.fillStyle = 'rgba(40,44,46,.25)'); for (const x of [0.12, 0.3, 0.71, 0.9]) g.fillRect(w * x, 0, 3, h); says(g, 'Πολιτεία', w * 0.52, h * 0.55, w * 0.3, 'slab', h * 0.72, '#2b3a7c'); };

const books = {
  name: 'asklipiou-h1 books', at: AT, seed: 21261, levels: 7, gf: G, fh: F, back: 0, first: 9, paint: WHITE, worn: 0.35,
  ring: [[10.1, -2.2, 1], [-5.5, 7.7, 0], [-11.7, -2.1, 2], [3.8, -12, 0]], frames: { E: { wall: 0 }, back: { wall: 2 } },
  storeys: { 0: [[LONG, 'blind']] },
  plain: [['E', 0, null, -0.8, G, 0, STONE], ['back', 0, null, -0.8, G, 0, WHITE]],
  panes: [
    ...[1.6, 4.7, 7.8, 10.9].flatMap((u) => [['E', u, u + 2.7, 0.1, 2.6, 0.05, BIG, SMALL, 2], ['E', u, u + 2.7, 3.35, 4.3, 0.05, BIG, OFFICE, 3]]),
    ['E', 14.5, 16.8, 0, 2.5, 0.05, DOOR], ['E', 14.3, 17, 3.4, 4.3, 0.05, BIG, OFFICE, 2], ...floors.map((y, k) => ['E', 0, LONG, y + 1.4, y + 3.05, 0.04, BIG, OFFICE, 12, k + 1]),
  ],
  boxes: [
    ...[1.25, 4.35, 7.45, 10.55, 13.65].map((u) => ['E', u, u + 0.32, -0.6, 4.5, 0, 0.3, 0xa89a88]), ['E', 0, LONG, 4.5, 5.7, 0, 0.35, 0x7d7b76],
    ...floors.map((y) => ['E', 0, LONG, y, y + 1.38, 0, 0.35, WHITE]), ...[3.1, 7.6, 12.1, 16.6].map((u) => ['E', u, u + 0.16, G - 0.1, G + F * 6, 0.35, 0.55, BEAM]),
  ],
  boards: [...[1.6, 4.7, 7.8, 10.9].map((u) => ['E', u, u + 2.7, 2.68, 3.24, 0.1, 'fascia', 0.4]), ['E', 0.2, 6.7, 4.75, 5.35, 1.2, 'awning', 0.08, 0.6], ['E', 6.9, 14.6, 4.75, 5.35, 1.2, 'awning', 0.08, 0.6]],
  pictures: { fascia: [330, 68, fascia], awning: [600, 56, awning] },
  glows: [['E', 4.5, 1.5, 3.2, 2.2, 2.1, 1.8], ['E', 10.5, 1.5, 3.2, 2.2, 2.1, 1.8]],
};

export const PORTRAITS = { '17_24': { 21261: books } };
