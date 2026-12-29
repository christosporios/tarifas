// What is said in the city of this process, for the tools and the tests. See talk.js and node.js.
import { mapOf } from '../cities/signs.js';

export const TALK = (await import(`../cities/${mapOf(process.env.CITY_ID || 'athens')}/talk.js`)).default;
export const speak = () => {};
