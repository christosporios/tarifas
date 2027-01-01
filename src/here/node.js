// The city of this process: CITY_ID says which, and without it is Athens. For the city server, the tools and the tests. See page.js.
// Both files are written out: the build of the web looks at this one too, and would take in whatever a freer name could mean.
import { mapOf } from '../cities/signs.js';
import { hand } from './hand.js';

const own = process.env.CITY_ID || 'athens', id = mapOf(own); // a second Athens has the files of Athens, and a name of its own

export const [CITY, ROADS] = (await Promise.all([import(`../cities/${id}/city.js`), import(`../cities/${id}/roads.js`)])).map((m, i) => (i ? m.default : { ...m.default, id: own }));
hand.of = CITY;
/** Here nobody has to: it is settled. */
export const settle = () => {};
