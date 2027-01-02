// What is written on the cabs of whoever has it from us. First the logo of Wealthyhood, who advertise in the game: only on what we give to them (GIFTS in game/bought.js), never on anything for sale. It is theirs, so it is not ours to redraw: traced from the banners that they sent, all in one colour.
// Here for whoever draws it on a cab (finery.js) or into one (cab/trinkets.js).

import { picture } from '../facing.js';

/** How large it is, in the numbers of the outlines below. The mark stands at its left end. */
export const LOGO = { w: 2304, h: 384, mark: 468 };
export const MARK = 'M0 0a130 130 0 0 1 130 130v254a130 130 0 0 1-130-130zM169 140a130 130 0 0 1 130 130v114a130 130 0 0 1-130-130zM468 0v254a130 130 0 0 1-130 130v-254a130 130 0 0 1 130-130z';
export const NAME = 'M588 301l-15-46-13-50-12-47-10-46 0-6 41 0 6 2 17 89 10 42 1 2 3-3 6-18 15-52 11-42 32 0 6 1 14 53 16 52 3 6 2 3 14-63 13-72 40 0 6 1-9 40-13 58-9 31-19 65-3 1-9 0-23 0-7-1-17-50-18-59-2-5-5 13-20 68-13 34-33 0-5 0zM871 306l-14-3-16-5-10-6-10-10-8-10-5-10-4-17-2-13 1-13 2-13 4-12 7-14 6-8 14-12 15-8 12-2 12-1 15 1 13 4 13 8 11 11 7 10 4 10 3 20 1 17-2 10-2 1-92 1 1 6 2 4 3 5 4 4 7 4 6 3 12 2 12 0 17-2 15-5 3 1 4 27 0 5-1 2-12 4-11 2-17 2zM901 211l-2-10-3-7-7-6-4-3-9-1-10 1-4 1-5 3-6 7-3 8-2 7 0 1 5 0zM1016 305l-13-2-16-5-6-4-7-7-4-5-3-8-2-12 0-11 2-11 3-7 4-5 6-5 8-5 13-6 12-2 23 0 15 2 1-5-1-7-3-7-4-3-5-3-7-3-26 1-22 4-2-5-4-27 5-3 8-2 19-2 18-1 20 1 10 3 9 3 10 7 9 11 4 11 1 9 1 8 0 96-17 3-18 3-21 1zM1052 271l1-15-1-16-9-2-20 0-9 4-6 6-1 5 0 8 3 5 5 4 13 2 15 0zM1179 304l-18-3-10-4-7-5-6-8-3-6-2-7-1-10 0-172 37-7 4 0 0 6 1 140 1 30 3 6 5 4 6 1 7 1-6 33-3 2zM1268 306l-12-3-11-3-6-4-6-6-5-6-4-7-3-11-2-15-1-135 7-2 29-4 5 0 2 1 1 41 47 1 2 1 1 1 0 33-51 1 1 56 0 10 3 6 5 5 5 3 20 1 15-4 1 1 2 7 4 23-2 3-19 4-17 2zM1346 302l0-213 36-7 6 0 1 71 0 0 2-1 10-2 13 0 13 0 9 2 11 5 8 6 6 6 7 11 4 12 1 14 1 96-42 0 0-89-2-12-2-6-6-6-6-3-10-1-11 1-7 2 0 114zM1510 354l-14-2-4-2-2-1 1-6 6-26 2-1 6 2 13 1 7 0 6-2 5-4 5-5 4-7 1-5-15-34-17-39-18-51-4-13 0-6 37 0 7 1 10 38 8 24 13 34 2-5 10-29 18-62 29-1 12 1 1 2-13 42-16 46-22 53-14 28-7 9-8 8-5 5-9 4-14 3zM1662 302l1-213 1-1 39-6 1 7 1 63 13-2 19 0 16 2 6 2 9 5 8 7 4 6 6 12 3 16 1 8 0 94-41 0-1-80-1-18-3-10-4-4-4-3-9-2-13 1-9 3-1 113zM1878 305l-16-5-11-7-10-9-8-12-7-14-3-16-1-20 1-12 5-17 6-11 9-11 12-10 13-7 10-3 11-1 21 1 14 4 15 8 12 12 6 10 7 13 2 10 1 17-2 23-3 13-7 14-7 9-12 11-12 6-13 4-15 1zM1904 269l7-4 5-5 4-5 2-6 2-10 0-26-5-14-8-8-10-5-15 1-4 1-6 4-5 7-4 7-2 12-1 7 1 11 1 10 6 12 7 8 4 2 8 2 10 0zM2050 305l-15-5-12-7-11-10-10-14-4-10-3-15-1-29 2-9 5-15 8-14 8-8 12-10 12-5 12-3 23-1 10 2 13 4 9 5 12 10 6 8 4 7 5 13 4 17 0 19-3 19-5 12-6 11-9 11-10 8-12 6-13 3-15 1zM2076 269l7-4 4-4 4-6 3-7 1-8 1-7 0-16-2-7-3-10-4-6-5-4-9-4-15 0-5 2-7 6-4 6-4 8-1 9-1 11 1 10 1 8 6 12 4 5 5 4 7 3 11 0zM2226 305l-15-3-7-3-10-6-12-11-8-13-4-7-2-9-2-9-1-13 1-23 4-16 6-13 9-11 9-8 13-7 13-3 19 0 8 1 13 4 1-58 1-8 10-3 30-4 1 56 0 159-9 3-20 4-21 2zM2256 269l4-1 0-6 0-51 0-20-6-3-8-2-14 0-5 1-7 4-6 6-5 13-1 4 0 14 3 19 4 9 3 4 4 4 5 3 13 3z';

/** The logo into a canvas, w wide, from x and y on, in the colour that is set. only: the mark alone, and then that is w wide. */
export function logo(g, x, y, w, only = false) {
  g.save();
  picture(g.translate(x, y) ?? g, w), g.scale(w / (only ? LOGO.mark : LOGO.w), w / (only ? LOGO.mark : LOGO.w));
  g.fill(new Path2D(only ? MARK : MARK + NAME), 'evenodd');
  g.restore();
}

// And the name of TipSoolCS, who plays the game on Twitch, for whoever comes with one of his codes. These letters are ours and no logo of his.
const LETTERS = { T: 'M0 0h10v3h-3.5v11h-3v-11h-3.5z', I: 'M0 0h3v14h-3z', P: 'M0 0h8l2 2v5l-2 2h-5v5h-3zM3 3v3h4v-3z', S: 'M2 0h8v3h-7v2.5h5l2 2v4.5l-2 2h-8v-3h7v-2.5h-5l-2-2v-4.5z', O: 'M2 0h6l2 2v10l-2 2h-6l-2-2v-10zM3 3v8h4v-8z', L: 'M0 0h3v11h7v3h-10z', C: 'M2 0h8v3h-7v8h7v3h-8l-2-2v-10z' };
/** How large it is, in the numbers of LETTERS, and where its CS begins. */
export const TIP = { w: 97, h: 14, cs: 74.25 };
/** Into a canvas, w wide, from x and y on, in the colour that is set. */
export function tip(g, x, y, w) {
  g.save();
  picture(g.translate(x, y) ?? g, w), g.scale(w / TIP.w, w / TIP.w);
  for (const [i, c] of [...'TIPSOOLCS'].entries()) {
    if (i === 7) g.translate(2, 0); // a little room before CS
    g.fill(new Path2D(LETTERS[c]), 'evenodd');
    g.translate(c === 'I' ? 4.5 : 11.5, 0);
  }
  g.restore();
}
