// Where London is paved from wall to wall: the City, the West End, Westminster, Bloomsbury and Chelsea. For the map (`paved` in tools/cities/london.mjs) and for the workers (`stone` in ground.js).
import { district } from './districts.js';
export const central = (x, z) => /^(EC|WC|W1$|SW1$|SW3$)/.test(district(x, z)[0]);
