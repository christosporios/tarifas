// All cities at once, for the web, which is in none of them: src/here/page.js. Not for a page: it would download them all.
import athens from './athens/city.js';
import athensRoads from './athens/roads.js';
import thessaloniki from './thessaloniki/city.js';
import thessalonikiRoads from './thessaloniki/roads.js';

export const CITIES = {
  athens: { ...athens, roads: athensRoads },
  thessaloniki: { ...thessaloniki, roads: thessalonikiRoads },
};
