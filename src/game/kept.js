// The names under which the browser keeps what belongs to one city: where the shift stopped, which streets one knows there. Money, stars and what is in the cab go along to the next.
import { CITY } from '#here';
import { FIRST } from '../cities/signs.js';

/** That of the first city is as it was before there were others. */
export const kept = (name, city = CITY.id) => (city === FIRST ? name : `${name}-${city}`);
