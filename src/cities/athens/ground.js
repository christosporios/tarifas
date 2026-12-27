// What the workers lay over the map of Athens, for them, the tools and the tests: shared code knows it as GROUND from '#ground'. Whoever drives never needs it as a whole, so the page does not load it.
import * as airfield from './airfield.js';
import * as boards from './boards.js';
import * as delta from './delta.js';
import { ARROWS, CINEMAS, ENDS, GUIDES, OVER, WAYS } from './avenues-map.js';
import { MARCHES, MARKETS } from './closed.js';
import { RAILS } from './dividers.js';
import * as garden from './garden.js';
import { GONE } from './gone.js';
import { GREENS } from './greens-map.js';
import { KNOWN } from './known.js';
import { PIECES } from './lifts.js';
import * as marks from './marks.js';
import { masts, pave } from './quay.js';
import { RIM } from './rim-map.js';
import { portraitsOf } from './portraits/index.js';
import { SEEN } from './street-facts.js';
import * as seafront from './seafront.js';
import * as works from './works-map.js';
import { GROVES, LINES, SCHOOLS, TAUGHT } from './yards-map.js';
import { STREETS } from './lines-map.js';
import { STANDS } from './stands-map.js';
import { FUEL } from './fuel-map.js';

export default {
  /** Taxi ranks, where nobody parks (tools/stands.mjs). */
  stands: STANDS,
  /** Petrol stations (tools/fuel.mjs, src/world/station.js). */
  fuel: FUEL,
  /** By piece of the map: houses that a famous building stands in for (tools/more.mjs), houses whose sort the map does not have right (tools/known.mjs), houses at its rim that it was made without (tools/rim.mjs), and what photographs say of a house (src/world/seen.js). */
  gone: GONE, known: KNOWN, rim: RIM, seen: SEEN, portraits: portraitsOf,
  /** Are the quarters with an advert of their own (src/world/posters.js) in this city? And second lines on shop signs that say something else here than in signs.js. */
  quarters: true, says: {},
  /** Pieces that have been made once more, with their bridges and underpasses, and lie in levels/ (tools/levels.mjs). */
  levels: PIECES,
  /** Where a bridge passes over a street with trolleybuses, and their wires hang lower (src/world/wires.js): x, z, and how far round it in metres. */
  under: [[-4691, 2236, 15], [-5372, 2308, 41], [-2600, -2902, 34], [4854, -5345, 8]],
  /** Streets that are closed at times: no bins stand down on the road there (src/world/kerbs.js). */
  shut: [...MARKETS, ...MARCHES],
  /** How streets are marked and paved (tools/lines.mjs, src/world/streets.js), guard rails (tools/dividers.mjs), trees on open ground (tools/greens.mjs), schools, fences and groves (tools/yards.mjs), arrows, boards over the lanes, what else the boards say, and cinemas (tools/avenues.mjs), the building sites of the metro (tools/works.mjs). */
  streets: STREETS, rails: RAILS, greens: GREENS, yards: { GROVES, LINES, SCHOOLS, TAUGHT }, arrows: ARROWS, over: OVER, ways: WAYS, ends: ENDS, guides: GUIDES, cinemas: CINEMAS,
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
      boards(i, j, H) are its signs, masts(ox, oz, H) its floodlights. They import nothing that asks '#ground'. */
  sites: [garden, { ...seafront, masts, tend: (c, i, j, fine) => pave(c, c.ox, c.oz, fine) }, airfield, delta, boards, marks],
};
