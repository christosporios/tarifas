// The web serves all cities at once, so there is no city that it is in. Whatever needs one there is told which: src/cities/all.js. See page.js.
const nowhere = new Proxy({}, { get(_, what) { throw new Error(`The web is in no city: whose ${String(what)}?`); } });
export { nowhere as CITY, nowhere as GROUND, nowhere as LOOK, nowhere as ROADS, nowhere as TALK };
export const settle = () => {}, lay = () => {}, wear = () => {}, speak = () => {};
