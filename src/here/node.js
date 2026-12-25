// The city of this process: CITY_ID says which, and without it is Athens. For the city server, the tools and the tests. See page.js.
const id = process.env.CITY_ID || 'athens', part = async (name) => (await import(`../cities/${id}/${name}.js`)).default;

export const CITY = await part('city');
/** Here nobody has to: it is settled. */
export const settle = () => {};
