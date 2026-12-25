// What the workers lay over the map of Thessaloniki. See ../athens/ground.js.
import { ARROWS, CINEMAS, OVER } from './avenues-map.js';
import { RAILS } from './dividers.js';
import { GREENS } from './greens-map.js';
import { GROVES, LINES, SCHOOLS, TAUGHT } from './yards-map.js';

export default {
  gone: {}, known: {}, rim: {},
  levels: '',
  quarters: false, says: { 'Αθήνα · Μύκονος': 'Θεσσαλονίκη · Χαλκιδική', 'Acropolis view, almost': 'Sea view, almost', 'Πειραιάς · Λονδίνο': 'Θεσσαλονίκη · Λονδίνο' },
  rails: RAILS, greens: GREENS, yards: { GROVES, LINES, SCHOOLS, TAUGHT }, arrows: ARROWS, over: OVER, cinemas: CINEMAS,
  works: { BOARDS: [], LINES: [], NAMES: [], RINGS: [], SPRAYS: [], THINGS: [] },
  sites: [],
};
