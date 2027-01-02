// The city of this page, or of this worker. Each city has its own way into the game (src/cities/<id>/game.js, map.js, worker.js), whose first import puts the city in here: so whoever
// drives in one downloads nothing of another, and what comes after may read all of it as soon as it is loaded.
// Three files stand for '#here' (package.json): this one in the browser, node.js for the city server, the tools and the tests, web.js on the web.
import { hand } from './hand.js';

/** The facts: src/cities/<id>/city.js.
    @type {typeof import('../cities/athens/city.js').default} */
export const CITY = {};
hand.of = CITY;
/** What one needs to drive: src/cities/<id>/roads.js. A worker has none.
    @type {typeof import('../cities/athens/roads.js').default} */
export const ROADS = {};
export const settle = (city, roads) => void (Object.assign(CITY, city), Object.assign(ROADS, roads));
