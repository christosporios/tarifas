// What stands on the roof of a cab: «ΤΑΞΙ», or the number of a player, put together from its figures. Until 30 Dec 2026 the picture had every number that there can be: with 1100 of them it
// would be 7,900 pixels high, more than many phones take, and 89 MB on the card.

import { turn } from '../side.js';

const ACROSS = 11, WIDE = 192, HIGH = 72, PITCH = 0.25, TIGHT = 0.23; // cells in a row, their size in pixels, and how far it is from one figure to the next, in cells: a little more than in the font, where they are all equally wide, and a little less where there are four
export const CELLS = 2; // rows: the figures, then the word, and in the last place of all what a police car says, where vehicles.js looks for it. The figures are not in the second, because what comes below that is black and from afar would run into them

/** Into the first rows of the picture, which are white. */
export function written(x, police = 'ΑΣΤΥΝΟΜΙΑ') {
  const put = (s, col, row, down, wide) => x.fillText(s, (col + 0.5) * WIDE, row * HIGH + down, wide);
  x.fillStyle = '#111', x.textAlign = 'center';
  x.font = '900 84px Arial';
  for (let i = 0; i < 10; i++) put(i, i, 0, 66, PITCH * WIDE);
  x.font = '800 57px "Arial Narrow", Arial', put('ΤΑΞΙ', 0, 1, 56, 177);
  x.font = '800 45px "Arial Narrow", Arial', put(police, ACROSS - 1, 1, 52, 177);
}

/** Where the picture is turned round (src/side.js) each figure is drawn that way already, and the first one is put where the last one was. */
const TURNED = turn() < 0 ? '      left = k;\n' : '';
/** roofSign(map, rows, no, u): how white the sign is at u, from 0 to 1 across it and up. no: the number of the cab, 0 for the word. rows: of the picture.
    A figure is not next to its neighbour in the picture, so the card has to be told how fast u changes: from pixel to pixel it would see a jump there and take the coarsest version, a grey line between the figures. */
export const ROOF_GLSL = /* glsl */ `
  float roofSign(sampler2D map, float rows, float no, vec2 u){
    vec2 size = vec2(${ACROSS}., rows), dx = dFdx(u) / size, dy = dFdy(u) / size, cell = vec2(0., rows - 2.);
    u = clamp(u, .02, .98);
    if (no > .5) {
      int n = int(no + .5), many = n > 999 ? 4 : n > 99 ? 3 : n > 9 ? 2 : 1;
      float pitch = many > 3 ? ${TIGHT} : ${PITCH}, x = (u.x - .5) / pitch + float(many) * .5;
      int k = int(floor(x)), left = many - 1 - k;
      if (k < 0 || left < 0) return 1.;
${TURNED}      int figure = n / (left > 2 ? 1000 : left > 1 ? 100 : left > 0 ? 10 : 1) % 10;
      cell = vec2(float(figure), rows - 1.);
      u.x = .5 + (x - float(k) - .5) * ${PITCH};
    }
    return textureGrad(map, (cell + u) / size, dx, dy).r;
  }`;
