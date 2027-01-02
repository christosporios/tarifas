// What the workers lay over the map of Larissa. See ../athens/ground.js.
import { ARROWS, CINEMAS, ENDS, GUIDES, OVER, WAYS } from './avenues-map.js';
import * as digs from './digs.js';
import * as squares from './squares.js';
import { MARCHES, MARKETS } from './closed.js';
import { RAILS } from './dividers.js';
import { GREENS } from './greens-map.js';
import { RAILSIDE } from './railside-map.js';
import { GROVES, LINES, SCHOOLS, TAUGHT } from './yards-map.js';
import { STANDS } from './stands-map.js';
import { FUEL } from './fuel-map.js';
import { TURN_SIGNS } from './turn-signs.js';
import { GARAGES } from './garages-map.js';
import { SALONS } from './salons-map.js';
import { LOCAL, TRADES } from './trades.js';

/** How the noise barrier of Λαττάμυας looks in photographs: green panels below, clear ones above between green posts. Nothing here is transparent, so thin pale bars stand for those. 9002 is the guard rail of Διακλάδωση, 423 the white wall that holds the yard of Άγιος Αχίλλιος above the street. */
const LOOKS = { 9001: { base: 1.8, wall: 0x2c7a55, cap: 0x3f8a66, rail: 1.5, iron: 0xb4c4c0, pillars: 3.4 }, 9002: { beam: 0.74, iron: 0xa3a8aa, posts: 4 }, 423: { base: 1.8, wall: 0xdedacd, cap: 0xcfc8ba } };

export default {
  stands: STANDS, fuel: FUEL, garages: GARAGES, salons: SALONS, turnSigns: TURN_SIGNS,
  gone: { '16_17': [[24118, 0]] }, known: {}, // the lifts of the car park under Πλατεία Μπλάνα, one storey high, which the map takes for a block of flats: they are in squares-plan.js
  rim: {}, seen: {},
  levels: '',
  shut: [...MARKETS, ...MARCHES],
  quarters: false, trades: TRADES, local: LOCAL,
  says: { 'Αθήνα · Μύκονος': 'Λάρισα · Αγιόκαμπος', 'Acropolis view, almost': 'Olympus view, almost', 'Πειραιάς · Λονδίνο': 'Λάρισα · Λονδίνο' },
  /** How many of ten mulberries of the map are something else: winters are too cold here for rows of bitter oranges. */
  trees: { orange: 0.04, privet: 0.25 },
  rails: RAILS, greens: GREENS, stairs: {}, bollards: {}, free: {}, yards: { GROVES, LINES: [...LINES, ...RAILSIDE], LOOKS, SCHOOLS, TAUGHT }, arrows: ARROWS, over: OVER, ways: WAYS, ends: ENDS, guides: GUIDES, cinemas: CINEMAS,
  works: { NAMES: [], RINGS: [], LINES: [], BOARDS: [], THINGS: [], SPRAYS: [], WORDS: [] },
  sites: [digs, squares],
};
