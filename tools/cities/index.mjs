// What only the tools have to know about the city whose map they make (CITY_ID, see src/here/): the one of these files that is its own.
// Not for the page: whatever src/ imports from tools/ is told what it needs instead.
import { CITY } from '#here';

export const PLACE = (await import(`./${CITY.id}.mjs`)).default;
