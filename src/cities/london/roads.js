// What one needs to drive in London. See ../athens/roads.js.
import { CAUSES, MARCHES, MARKETS, WEEK } from './closed.js';
import { DARK } from './dark.js';
import { FUEL } from './fuel-map.js';
import { GARAGES } from './garages-map.js';
import { NARROW } from './narrow.js';
import { DOORS, EXTRA, GUARDED, HAUNTS, PLACES, SIGHTS, SOUTHERN, TOWARDS } from './doors.js';
import { STANDS } from './stands-map.js';
import { SALONS } from './salons-map.js';
import { LINES } from './lines.js';
import { swift } from './swift.js';

/** Where a shift may start. x is WEST: src/side.js. */
export const SPAWNS = [['Moscow Road', 2104, -245]];

export default {
  start: { x: 2104, z: -245, street: 'Moscow Road' },
  spawns: SPAWNS,
  lifts: [], streets: 0, narrow: NARROW, dark: DARK,
  abreast: 2,
  /** Before the lights of the larger streets there is a box for bicycles, so many metres long: cars wait behind it. */
  bikes: 4,
  beyond: {},
  level: null,
  bans: () => import('./bans.js'),
  markets: MARKETS, week: WEEK, marches: MARCHES, causes: CAUSES,
  /** The police have better things to do: no αλκοτέστ and no bloka in London. */
  checks: [],
  stands: STANDS, fuel: FUEL, garages: GARAGES, salons: SALONS,
  doors: DOORS, places: PLACES, haunts: HAUNTS, southern: SOUTHERN, guarded: GUARDED, towns: {}, sights: SIGHTS, extra: EXTRA, towards: TOWARDS,
  middle: 1300,
  south: null,
  lines: LINES,
  /** Tower Bridge: the lights before it are red only while it opens for a ship. See src/game/bascule.js. */
  bascule: { lights: [[-5778.4, 565.7], [-5831.7, 439.7]], span: [[-5820, 466.4], [-5792.7, 531.4]], every: 9000 },
  /** So many of a hundred on two wheels pedal, and with them there are more on two wheels. */
  cyclists: 0.75, swift,
  /** Up to so many of those who drive are buses: there are more of them here than in Greece. */
  buses: 0.16,
  /** Fuller streets than in Greece, also on the bridges and round the parks, where there are few streets to fill. */
  throng: { more: 1.5, least: 0.8, most: 1.3 },
};
