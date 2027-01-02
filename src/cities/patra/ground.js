// What the workers lay over the map of Patra. See ../athens/ground.js.
import { ARROWS, CINEMAS, ENDS, GUIDES, OVER, WAYS } from './avenues-map.js';
import { MARCHES, MARKETS } from './closed.js';
import { RAILS } from './dividers.js';
import { GREENS } from './greens-map.js';
import { POSTS } from './lanes-map.js';
import * as works from './works-map.js';
import { GROVES, LINES, SCHOOLS, TAUGHT } from './yards-map.js';
import { GONE } from './gone.js';
import { STANDS } from './stands-map.js';
import { FUEL } from './fuel-map.js';
import { TURN_SIGNS } from './turn-signs.js';
import { GARAGES } from './garages-map.js';
import { SALONS } from './salons-map.js';
import { STAIRS } from './stairs-map.js';
import { BOLLARDS, FREE } from './bollards-map.js';
import { carparks } from '../../world/carparks.js';
import * as lots from './carparks-map.js';
import * as georgiou from './georgiou.js';
import * as molos from './molos.js';
import * as tolls from './tolls.js';

export default {
  stands: STANDS, fuel: FUEL, garages: GARAGES, salons: SALONS, turnSigns: TURN_SIGNS,
  gone: GONE,
  known: {}, rim: {}, seen: {}, portraits: () => [],
  levels: '',
  shut: [...MARKETS, ...MARCHES],
  quarters: false, says: { 'Αθήνα · Μύκονος': 'Πάτρα · Κεφαλονιά', 'Acropolis view, almost': 'Bridge view, almost', 'Πειραιάς · Λονδίνο': 'Πάτρα · Μπάρι' },
  /** Hardly a mulberry: the streets of the centre are lined with bitter oranges. */
  trees: { orange: 0.75, privet: 0 },
  /** The lights of junctions with greens of their own (tools/lanes.mjs), in place of those in the pieces of the map. */
  posts: POSTS,
  rails: RAILS, greens: GREENS, stairs: STAIRS, bollards: BOLLARDS, free: FREE, yards: { GROVES, LINES, SCHOOLS, TAUGHT }, arrows: ARROWS, over: OVER, ways: WAYS, ends: ENDS, guides: GUIDES, cinemas: CINEMAS,
  works: { ...works, WORDS: [['ΧΑΛΑΡΑ', 'ΕΡΓΑΖΟΜΑΣΤΕ'], ['ΤΟ ΤΡΕΝΟ ΕΡΧΕΤΑΙ', 'ΔΕΝ ΕΙΠΑΜΕ ΠΟΤΕ']] },
  sites: [carparks(lots), georgiou, molos, tolls],
};
