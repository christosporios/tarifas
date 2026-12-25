// The city of this process: CITY_ID says which, and without it is Athens. For the city server, the tools and the tests. See page.js.
// Both files are written out: the build of the web looks at this one too, and would take in whatever a freer name could mean.
const id = process.env.CITY_ID || 'athens';

export const [CITY, ROADS] = (await Promise.all([import(`../cities/${id}/city.js`), import(`../cities/${id}/roads.js`)])).map((m) => m.default);
/** Here nobody has to: it is settled. */
export const settle = () => {};
