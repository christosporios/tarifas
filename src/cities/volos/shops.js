// Which of the real shops are on a piece of the map: `shops` in ground.js. The list comes with the first piece that has any.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { SILENCE, soon } from '../../world/portraits/pieces.js';

/** The pieces that have some, from column and row to column and row: whoever drives elsewhere never loads the list. */
export const [I0, J0, I1, J1] = [12, 18, 16, 21];
export const shopsOf = async (piece) => {
  const [i, j] = piece.split('_').map(Number);
  if (i < I0 || i > I1 || j < J0 || j > J1) return [];
  return ((await soon(() => import('./shops-list.js'), SILENCE))?.SHOPS || []).filter(([x, z]) => Math.floor((x - X0) / CHUNK) === i && Math.floor((z - Z0) / CHUNK) === j);
};
