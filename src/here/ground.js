// What the workers lay over the map of the city that this worker is in: src/cities/<id>/ground.js. See page.js: the same, for what is too large for a page that only drives.
// Three files stand for '#ground' (package.json): this one in the browser, ground-node.js for the tools and the tests, and web.js.
/** @type {typeof import('../cities/athens/ground.js').default & { folk?: typeof import('../cities/thessaloniki/upper.js') }} */
export const GROUND = {};
export const lay = (ground) => void Object.assign(GROUND, ground);
