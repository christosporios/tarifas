// What is said in the city of this page and nowhere else: src/cities/<id>/talk.js. See page.js: the same, for what only the game asks for, and neither the workers nor the city server nor the map in the panel.
// Three files stand for '#talk' (package.json): this one in the browser, talk-node.js for the tools and the tests, and web.js. How it is laid over what is said everywhere: src/game/local.js.
/** @type {typeof import('../cities/athens/talk.js').default & Partial<typeof import('../cities/thessaloniki/talk.js').default>} */
export const TALK = {};
export const speak = (talk) => void Object.assign(TALK, talk);
