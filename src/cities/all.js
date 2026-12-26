// All cities at once, for the web, which is in none of them: src/here/page.js. Not for a page: it would download them all.
import athens from './athens/city.js';
import athensRoads from './athens/roads.js';
import athensTalk from './athens/talk.js';
import thessaloniki from './thessaloniki/city.js';
import thessalonikiRoads from './thessaloniki/roads.js';
import thessalonikiTalk from './thessaloniki/talk.js';
import heraklion from './heraklion/city.js';
import heraklionRoads from './heraklion/roads.js';
import heraklionTalk from './heraklion/talk.js';

export const CITIES = {
  athens: { ...athens, roads: athensRoads, talk: athensTalk },
  thessaloniki: { ...thessaloniki, roads: thessalonikiRoads, talk: thessalonikiTalk },
  heraklion: { ...heraklion, roads: heraklionRoads, talk: heraklionTalk },
};
