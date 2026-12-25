// The city of this page, or of this worker. Each city has its own way into the game (src/cities/<id>/game.js, worker.js, map.js), whose first import puts the city in here: so whoever
// drives in one downloads nothing of another, and what comes after may read CITY as soon as it is loaded.
// Three files stand for '#here' (package.json): this one in the browser, node.js for the city server, the tools and the tests, web.js on the web.
/** The facts: src/cities/<id>/city.js. */
export const CITY = {};
export const settle = (city) => void Object.assign(CITY, city);
