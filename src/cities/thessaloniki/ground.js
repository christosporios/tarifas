// What the workers lay over the map of Thessaloniki. See ../athens/ground.js.
import * as airport from './airport.js';
import * as castle from './castle.js';
import * as digs from './digs.js';
import * as folk from './upper.js';
import { ARROWS, CINEMAS, ENDS, GUIDES, OVER, WAYS } from './avenues-map.js';
import centre from './centre.js';
import * as corners from './corners.js';
import { MARCHES, MARKETS } from './closed.js';
import { RAILS } from './dividers.js';
import * as egnatia from './egnatia.js';
import { GREENS } from './greens-map.js';
import { stop } from './halts.js';
import * as kalamaria from './kalamaria.js';
import { measured } from '../../world/portraits/pieces.js';
import * as sold from './portraits/sold.js';
import * as seafront from './seafront.js';
import * as works from './works-map.js';
import yannis from './yannis.js';
import { GROVES, LINES, SCHOOLS, TAUGHT } from './yards-map.js';
import { GONE } from './gone.js';
import * as olives from './olives.js';
import { STANDS } from './stands-map.js';
import { FUEL } from './fuel-map.js';
import { TURN_SIGNS } from './turn-signs.js';
import { GARAGES } from './garages-map.js';
import { SALONS } from './salons-map.js';
import { STAIRS } from './stairs-map.js';
import { BOLLARDS, FREE } from './bollards-map.js';

export default {
  stands: STANDS, stop, fuel: FUEL, garages: GARAGES, salons: SALONS, turnSigns: TURN_SIGNS,
  gone: { ...GONE, '23_26': [[10446, 0]] }, // the last is a part of the grounds of Αγία Σοφία, which the map has as a house before the church
  known: {}, rim: {}, seen: {}, portraits: measured(() => import('./portraits/index.js')),
  levels: '',
  shut: [...MARKETS, ...MARCHES],
  quarters: false, says: { 'Αθήνα · Μύκονος': 'Θεσσαλονίκη · Χαλκιδική', 'Acropolis view, almost': 'Sea view, almost', 'Πειραιάς · Λονδίνο': 'Θεσσαλονίκη · Λονδίνο' },
  /** Shops that are common here only, written as those in src/world/signs.js. The bougatsa is brought to a driver who stops outside (street/bougatsa.js), so there is one in most neighbourhoods. */
  trades: [['ΜΠΟΥΓΑΤΣΑ|ΜΠΟΥΓΑΤΣΑ|ΜΠΟΥΓΑΤΣΑ|ΜΠΟΥΓΑΤΣΑΤΖΙΔΙΚΟ', 'κρέμα · τυρί · κιμάς', 'cream yellow azure rosso', 'wt', 1.5, 'word', 'brush slab fat soft']],
  /** How many of ten mulberries of the map are something else. Of the 45,000 trees in the streets most lose their leaves, 1,350 are bitter oranges, and of the evergreen ones the commonest is privet. */
  trees: { orange: 0.05, privet: 0.4 },
  rails: RAILS, greens: GREENS, stairs: STAIRS, bollards: BOLLARDS, free: FREE, yards: { GROVES, LINES, SCHOOLS, TAUGHT }, arrows: ARROWS, over: OVER, ways: WAYS, ends: ENDS, guides: GUIDES, cinemas: CINEMAS,
  works: {
    ...works,
    WORDS: [
      ['FLYOVER', 'ΠΕΤΑΜΕ ΤΟΝ ΜΑΪΟ ΤΟΥ 2027'], ['ΧΑΛΑΡΑ', 'ΕΡΓΑΖΟΜΑΣΤΕ'], ['ΕΥΧΑΡΙΣΤΟΥΜΕ ΓΙΑ ΤΗΝ ΥΠΟΜΟΝΗ', 'ΘΑ ΧΡΕΙΑΣΤΕΙ ΚΙ ΑΛΛΗ'], ['ΕΔΩ Ο ΔΡΟΜΟΣ ΘΑ ΠΕΤΑΕΙ', 'ΕΣΕΙΣ ΟΧΙ ΑΚΟΜΑ'],
      ['ΣΗΜΕΡΑ ΦΑΙΝΕΤΑΙ Ο ΟΛΥΜΠΟΣ', 'ΤΟ ΤΕΛΟΣ ΤΩΝ ΕΡΓΩΝ ΟΧΙ'],
    ],
  },
  folk,
  sites: [
    sold, // before the others: some move into what a shop leaves
    seafront, // the quay along Νίκης and the new promenade
    egnatia,
    corners, // railings, low walls, stone cubes and the like at the large junctions
    olives, // the trees before the shop halls of the Fair
    centre, // Αριστοτέλους and its columns
    yannis, // the bougatsa shop
    kalamaria,
    castle, // fountains, the tomb and the terrace of the Άνω Πόλη
    airport, // boards over its roads
    digs, // the floors of the palace of Galerius and of the Agora, below the streets
  ],
};
