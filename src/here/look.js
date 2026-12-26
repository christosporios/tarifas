// How the city of this page looks, apart from its map: src/cities/<id>/look.js. See page.js: the same, for what neither the workers nor the city server ask for.
// Three files stand for '#look' (package.json): this one in the browser, look-node.js for the tools and the tests, and web.js.
/** @type {typeof import('../cities/athens/look.js').default & { dress?: typeof import('../cities/athens/dress.js').dress, folk?: typeof import('../cities/thessaloniki/upper-look.js'), setts?: typeof import('../cities/thessaloniki/setts.js') }} */
export const LOOK = {};
export const wear = (look) => void Object.assign(LOOK, look);
