// What the workers lay over the map of Heraklion. See ../athens/ground.js.
// greens: tools/greens.mjs. arrows, over, cinemas: tools/avenues.mjs. poles: tools/poles.mjs, read by the workers from the map's poles.bin.
import { ARROWS, CINEMAS, OVER } from './avenues-map.js';
import { GREENS } from './greens-map.js';

export default {
  gone: {}, known: {}, rim: {},
  levels: '',
  quarters: false, says: { 'Αθήνα · Μύκονος': 'Ηράκλειο · Μάλια', 'Acropolis view, almost': 'θέα στον Ψηλορείτη', 'Πειραιάς · Λονδίνο': 'Ηράκλειο · Ρέθυμνο' },
  rails: {}, greens: GREENS, yards: { GROVES: [], LINES: [], SCHOOLS: [], TAUGHT: {} }, arrows: ARROWS, over: OVER, ways: {}, cinemas: CINEMAS,
  works: { BOARDS: [], LINES: [], NAMES: [], RINGS: [], SPRAYS: [], THINGS: [], WORDS: [] },
  sites: [],
};
