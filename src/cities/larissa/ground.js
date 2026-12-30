// What the workers lay over the map of Larissa. See ../athens/ground.js.
import { ARROWS, CINEMAS, ENDS, GUIDES, OVER, WAYS } from './avenues-map.js';
import * as digs from './digs.js';
import * as squares from './squares.js';
import { MARCHES, MARKETS } from './closed.js';
import { RAILS } from './dividers.js';
import { GREENS } from './greens-map.js';
import { POSTS } from './lanes-map.js';
import { GROVES, LINES, SCHOOLS, TAUGHT } from './yards-map.js';
import { STANDS } from './stands-map.js';
import { FUEL } from './fuel-map.js';
import { GARAGES } from './garages-map.js';
import { LOCAL, TRADES } from './trades.js';

export default {
  stands: STANDS, fuel: FUEL, garages: GARAGES,
  gone: { '16_17': [[24118, 0]] }, known: {}, // the lifts of the car park under Πλατεία Μπλάνα, one storey high, which the map takes for a block of flats: they are in squares-plan.js
  rim: {}, seen: {},
  levels: '',
  /** The lights of junctions with greens of their own (tools/lanes.mjs), in place of those in the pieces of the map. */
  posts: POSTS,
  shut: [...MARKETS, ...MARCHES],
  quarters: false, trades: TRADES, local: LOCAL,
  says: { 'Αθήνα · Μύκονος': 'Λάρισα · Αγιόκαμπος', 'Acropolis view, almost': 'Olympus view, almost', 'Πειραιάς · Λονδίνο': 'Λάρισα · Λονδίνο' },
  /** How many of ten mulberries of the map are something else: winters are too cold here for rows of bitter oranges. */
  trees: { orange: 0.04, privet: 0.25 },
  rails: RAILS, greens: GREENS, stairs: {}, bollards: {}, free: {}, yards: { GROVES, LINES, SCHOOLS, TAUGHT }, arrows: ARROWS, over: OVER, ways: WAYS, ends: ENDS, guides: GUIDES, cinemas: CINEMAS,
  works: { NAMES: [], RINGS: [], LINES: [], BOARDS: [], THINGS: [], SPRAYS: [], WORDS: [] },
  sites: [digs, squares],
};
