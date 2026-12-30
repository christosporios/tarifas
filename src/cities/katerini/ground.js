// What the workers lay over the map of Katerini. See ../athens/ground.js.
import { ARROWS, CINEMAS, ENDS, GUIDES, OVER, WAYS } from './avenues-map.js';
import { MARCHES, MARKETS } from './closed.js';
import { RAILS } from './dividers.js';
import { GREENS } from './greens-map.js';
import { GROVES, LINES, SCHOOLS, TAUGHT } from './yards-map.js';
import { STANDS } from './stands-map.js';
import { FUEL } from './fuel-map.js';
import { GARAGES } from './garages-map.js';

export default {
  stands: STANDS, fuel: FUEL, garages: GARAGES,
  gone: {}, known: {}, rim: {}, seen: {}, portraits: () => [],
  levels: '',
  shut: [...MARKETS, ...MARCHES],
  quarters: false, says: { 'Αθήνα · Μύκονος': 'Κατερίνη · Σκιάθος', 'Acropolis view, almost': 'Olympus view, almost', 'Πειραιάς · Λονδίνο': 'Κατερίνη · Λονδίνο' },
  /** How many of ten mulberries of the map are something else. A guess, until somebody has looked. */
  trees: { orange: 0.05, privet: 0.2 },
  rails: RAILS, greens: GREENS, stairs: {}, bollards: {}, free: {}, yards: { GROVES, LINES, SCHOOLS, TAUGHT }, arrows: ARROWS, over: OVER, ways: WAYS, ends: ENDS, guides: GUIDES, cinemas: CINEMAS,
  works: { NAMES: [], RINGS: [], LINES: [], BOARDS: [], THINGS: [], SPRAYS: [], WORDS: [] },
  sites: [],
};
