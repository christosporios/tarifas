// The web serves all cities at once, so there is no city that it is in. Whatever needs one there is told which. See page.js.
export const CITY = new Proxy({}, { get(_, what) { throw new Error(`The web is in no city: whose ${String(what)}?`); } });
export const settle = () => {};
