// The number that tools/cities/london-known.mjs gives to a house: when it was built, what it is for, its grade if it is listed (1, 2 for II*, 3 for II), and whether its roof is pitched.
export const ERAS = { georgian: 1, victorian: 2, between: 3, postwar: 4, modern: 5 };
export const USES = { house: 1, semi: 2, flats: 3, shop: 4, office: 5, hotel: 6, civic: 7, works: 8, garage: 9 };
export const told = (n = 0) => ({ era: n % 10, use: Math.floor((n % 200) / 10), grade: Math.floor((n % 1000) / 200), pitched: n >= 1000 });
