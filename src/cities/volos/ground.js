// What the workers lay over the map of Volos. See ../athens/ground.js.
import { ARROWS, CINEMAS, ENDS, GUIDES, OVER, WAYS } from './avenues-map.js';
import { STAIRS } from './stairs-map.js';
import { BOLLARDS } from './bollards-map.js';
import { MARCHES, MARKETS } from './closed.js';
import { RAILS } from './dividers.js';
import { GREENS } from './greens-map.js';
import { GROVES, LINES, SCHOOLS, TAUGHT } from './yards-map.js';
import * as nameless from './nameless.js';
import * as seafront from './seafront.js';
import { shopsOf } from './shops.js';
import * as squares from './squares.js';
import { STANDS } from './stands-map.js';
import { FUEL } from './fuel-map.js';
import { TURN_SIGNS } from './turn-signs.js';
import { GARAGES } from './garages-map.js';
import { SALONS } from './salons-map.js';
import { LOCAL, TRADES } from './trades.js';

export default {
  stands: STANDS, fuel: FUEL, garages: GARAGES, salons: SALONS, turnSigns: TURN_SIGNS,
  gone: {}, known: {},
  rim: {}, seen: {},
  levels: '',
  shut: [...MARKETS, ...MARCHES],
  quarters: false, shops: shopsOf, trades: TRADES, local: LOCAL,
  says: { 'Αθήνα · Μύκονος': 'Βόλος · Σκιάθος', 'Acropolis view, almost': 'Argo view, almost', 'Πειραιάς · Λονδίνο': 'Βόλος · Λονδίνο' },
  rails: RAILS, greens: GREENS, stairs: STAIRS, bollards: BOLLARDS, free: {}, yards: { GROVES, LINES, SCHOOLS, TAUGHT }, arrows: ARROWS, over: OVER, ways: WAYS, ends: ENDS, guides: GUIDES, cinemas: CINEMAS,
  works: { NAMES: [], RINGS: [], LINES: [], BOARDS: [], THINGS: [], SPRAYS: [], WORDS: [] },
  sites: [nameless, seafront, squares],
};
