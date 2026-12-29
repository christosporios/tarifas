// The look of the city of this process, for the tools and the tests: without what somebody has built for it (dress.js). See look.js and node.js.
import { mapOf } from '../cities/signs.js';

export const LOOK = (await import(`../cities/${mapOf(process.env.CITY_ID || 'athens')}/look.js`)).default;
export const wear = () => {};
