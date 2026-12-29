// The ground of the city of this process, for the tools and the tests. The city server has no use for it. See ground.js and node.js.
import { mapOf } from '../cities/signs.js';

export const GROUND = (await import(`../cities/${mapOf(process.env.CITY_ID || 'athens')}/ground.js`)).default;
export const lay = () => {};
