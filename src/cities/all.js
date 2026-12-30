// All cities at once, for the web, which is in none of them: src/here/page.js. Not for a page: it would download them all.
import athens from './athens/city.js';
import athensRoads from './athens/roads.js';
import athensTalk from './athens/talk.js';
import patra from './patra/city.js';
import patraRoads from './patra/roads.js';
import patraTalk from './patra/talk.js';
import katerini from './katerini/city.js';
import kateriniRoads from './katerini/roads.js';
import kateriniTalk from './katerini/talk.js';
import larissa from './larissa/city.js';
import larissaRoads from './larissa/roads.js';
import larissaTalk from './larissa/talk.js';
import thessaloniki from './thessaloniki/city.js';
import thessalonikiRoads from './thessaloniki/roads.js';
import thessalonikiTalk from './thessaloniki/talk.js';

export const CITIES = {
  athens: { ...athens, roads: athensRoads, talk: athensTalk },
  thessaloniki: { ...thessaloniki, roads: thessalonikiRoads, talk: thessalonikiTalk },
  patra: { ...patra, roads: patraRoads, talk: patraTalk },
  athens2: { ...athens, roads: athensRoads, talk: athensTalk }, // the same city, see signs.js
  thessaloniki2: { ...thessaloniki, roads: thessalonikiRoads, talk: thessalonikiTalk },
  larissa: { ...larissa, roads: larissaRoads, talk: larissaTalk },
  katerini: { ...katerini, roads: kateriniRoads, talk: kateriniTalk },
};
