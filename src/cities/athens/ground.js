// What the workers lay over the map of Athens, for them, the tools and the tests: shared code knows it as GROUND from '#ground'. Whoever drives never needs it as a whole, so the page does not load it.
import * as airfield from './airfield.js';
import * as boards from './boards.js';
import * as cuts from './cuts.js';
import * as carparks from './carparks.js';
import * as gates from './campus-gates.js';
import { LOOKS } from './campus-looks.js';
import { FENCES } from './campus-map.js';
import * as campus from './campus-grounds.js';
import * as delta from './delta.js';
import { ARROWS, CINEMAS, ENDS, GUIDES, OVER, WAYS } from './avenues-map.js';
import { MARCHES, MARKETS } from './closed.js';
import { RAILS } from './dividers.js';
import { GRASS, LOTS, ROADS, ROWS } from './edge-map.js';
import * as garden from './garden.js';
import { GONE } from './gone.js';
import { GREENS } from './greens-map.js';
import { ISLANDS } from './islands.js';
import { SLOPES } from './slopes-map.js';
import { STAIRS } from './stairs-map.js';
import { BOLLARDS, FREE } from './bollards-map.js';
import { KNOWN } from './known.js';
import { POSTS } from './lanes-map.js';
import { PIECES } from './lifts.js';
import * as avenue from './avenue.js';
import * as marks from './marks.js';
import * as airport from '../../world/airport.js';
import * as forecourt from './forecourt.js';
import * as motorway from '../../world/motorway.js';
import * as overhead from './motorway.js';
import { masts, pave } from './quay.js';
import { RIM } from './rim-map.js';
import { measured } from '../../world/portraits/pieces.js';
import { SEEN } from './street-facts.js';
import { shopsOf } from './shops/index.js';
import * as seafront from './seafront.js';
import { TUNNELS } from './tunnels.js';
import * as warMuseum from './war-museum.js';
import * as works from './works-map.js';
import * as zea from './zea.js';
import * as votsalakia from './votsalakia.js';
import { GROVES, LINES, SCHOOLS, TAUGHT } from './yards-map.js';
import { STREETS } from './lines-map.js';
import { STANDS } from './stands-map.js';
import { FUEL } from './fuel-map.js';
import { TURN_SIGNS } from './turn-signs.js';
import { GARAGES } from './garages-map.js';
import { SALONS } from './salons-map.js';

export default {
  tunnels: TUNNELS,
  /** Streets and grounds past the end of the map (tools/edge.mjs, src/world/edge.js), and what the lists of houses have in the grounds of ΟΑΚΑ, where there is none. */
  edge: { ROADS, GRASS, LOTS, ROWS, GONE: { '35_0': [[24714, 0.5], [22567, 0.5]], '36_0': [[4929, 0.5], [10172, 0.5], [5823, 0.5], [4399, 0.5]] } },
  /** Taxi ranks, where nobody parks (tools/stands.mjs). */
  stands: STANDS,
  /** Signs that forbid a turn (tools/turn-signs.mjs, src/world/turn-signs.js). */
  turnSigns: TURN_SIGNS,
  /** Where whatever is left between the houses is paved, though its quarter has gardens (GARDEN in src/world/quarters.js): the middle of Κηφισιά with its shops, and that of Νέα Ερυθραία. */
  stone: (x, z) => (x > 6600 && x < 7270 && z > -11040 && z < -10380) || (x > 6950 && x < 7500 && z > -12800 && z < -12350),
  /** Petrol stations (tools/fuel.mjs, src/world/station.js). */
  fuel: FUEL,
  /** Garages (tools/garages.mjs, src/world/mechanic.js). */
  garages: GARAGES,
  /** Nail salons: src/game/salons.js. */
  salons: SALONS,
  /** By piece of the map: houses that a famous building stands in for (tools/more.mjs), houses whose sort the map does not have right (tools/known.mjs), houses at its rim that it was made without (tools/rim.mjs), and what photographs say of a house (src/world/seen.js). */
  gone: GONE, known: KNOWN, rim: RIM, seen: SEEN, portraits: measured(() => import('./portraits/index.js')),
  /** Shops that photographs show along the great roads (src/world/keepers.js). */
  shops: shopsOf,
  /** Are the quarters with an advert of their own (src/world/posters.js) in this city? And second lines on shop signs that say something else here than in signs.js. */
  quarters: true, says: {},
  /** Pieces that have been made once more, with their bridges and underpasses, and lie in levels/ (tools/levels.mjs). */
  levels: PIECES,
  /** Where a bridge passes over a street with trolleybuses, and their wires hang lower (src/world/wires.js): x, z, and how far round it in metres. */
  under: [[-4691, 2236, 15], [-5372, 2308, 41], [-2600, -2902, 34], [4854, -5345, 8], [-5062, -95, 60], [-5937, -92, 45]],
  /** Streets that are closed at times: no bins stand down on the road there (src/world/kerbs.js). */
  shut: [...MARKETS, ...MARCHES],
  /** Junctions where a light has a direction: all their posts (tools/lanes.mjs). */
  posts: POSTS,
  /** How streets are marked and paved (tools/lines.mjs, src/world/streets.js), guard rails (tools/dividers.mjs), trees on open ground (tools/greens.mjs), hills that are no woods (tools/slopes.mjs), stairs (tools/stairs.mjs) and the bollards before them (tools/bollards.mjs), schools, fences and groves (tools/yards.mjs, tools/campus-edge.mjs), arrows, boards over the lanes, what else the boards say, and cinemas (tools/avenues.mjs), the building sites of the metro (tools/works.mjs). */
  streets: STREETS, islands: [...ISLANDS, ...gates.ISLANDS], rails: RAILS, greens: GREENS, slopes: SLOPES, stairs: STAIRS, bollards: BOLLARDS, free: FREE, yards: { GROVES, LINES: [...LINES, ...FENCES], LOOKS, SCHOOLS, TAUGHT }, arrows: ARROWS, over: OVER, ways: WAYS, ends: ENDS, guides: GUIDES, cinemas: CINEMAS,
  /** Rows of trees in the hedge between the two sides of an avenue (src/world/median.js), where the map has none already: from which x, z to which, their kind (treeKinds in src/world/props.js), metres between two, their least size and how much larger some are.
      On Αλεξάνδρας palms along the park, and tall slender trees further east, as photographs show. */
  planted: [[[-120, -1780, 255, -1680], 4, 14, [0.5, 0.16]], [[669, -1615, 851, -1560], 3, 9, [0.72, 0.24]]],
  works: {
    ...works,
    /** What is printed on the hoardings: a promise, and what is left of it. The first only where there was a square. */
    WORDS: [
      ['ΕΞΟΔΟΣ ΠΡΟΣ ΠΛΑΤΕΙΑ', 'ΟΤΑΝ ΞΑΝΑΓΙΝΕΙ'], ['ΤΟ ΜΕΤΡΟ ΕΡΧΕΤΑΙ', 'ΕΩΣ ΤΟΤΕ, ΤΑΞΙ'], ['ΒΡΕΘΗΚΑΝ ΑΡΧΑΙΑ', 'Η ΠΡΩΤΗ ΜΕΛΕΤΗ'], ['ΠΡΟΣΟΧΗ ΣΤΟ ΚΕΝΟ', '28 ΜΕΤΡΑ'],
      ['ΓΟΥΔΗ - ΚΥΨΕΛΗ ΣΕ 13 ΛΕΠΤΑ', 'ΚΑΙ ΔΕΚΑ ΧΡΟΝΙΑ'], ['Ο ΜΕΤΡΟΠΟΝΤΙΚΑΣ', 'ΕΠΕΣΕ ΣΕ ΚΙΝΗΣΗ'], ['ΕΠΟΜΕΝΟΣ ΣΤΑΘΜΟΣ', 'Η ΕΠΟΜΕΝΗ ΓΕΝΙΑ'],
    ],
  },
  /** Parts of the city that somebody has drawn by hand. Each has some of these, all of them for piece i, j of the map:
      tend(c, i, j, fine) changes the piece as it comes in; walls(i, j) says what stops a cab there; draw(i, j, H, fine, quad) goes into the mesh of the houses, and build(P, i, j, H, fine, edge) into the props;
      boards(i, j, H) are its signs, masts(ox, oz, H) its floodlights, and raise(x, z) how far its rock lifts what grows there. They import nothing that asks '#ground'. */
  sites: [garden, airport, forecourt, motorway, overhead, { ...seafront, masts, tend: (c, i, j, fine) => pave(c, c.ox, c.oz, fine) }, airfield, delta, boards, marks, avenue, cuts, carparks, gates, campus, warMuseum, zea, votsalakia],
};
