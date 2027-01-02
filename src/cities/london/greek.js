// Moscow Road and Queensway, where the Greeks of London buy their feta. The map and the register of kitchens only say that there is a café or a restaurant, and tools/cities/london-names.mjs wrote English names over them
// like everywhere else. Seven in ten get a Greek one here, of the same trade, before anything is made of the piece. The names are made up. One of the `sites` in ground.js.
import { rnd } from '../../../tools/geo.mjs';
import quarters, { GREEKS } from './quarters.js';

const MANY = 0.7;
const OURS = [
  [/FISH|TAKEAWAY|SANDWICH|LUNCH|HOT FOOD|BITE|KEBAB|CHICKEN|BURGER/, ['ΣΟΥΒΛΑΚΙ', 'ΨΗΣΤΑΡΙΑ Ο ΜΗΤΣΟΣ', 'ΓΥΡΟΣ', 'ΤΑ ΚΑΛΑΜΑΚΙΑ', 'SOUVLAKI & CHIPS']],
  [/BAKER|PIES|LOAF/, ['ΖΑΧΑΡΟΠΛΑΣΤΕΙΟ', 'ΦΟΥΡΝΟΣ', 'ΤΥΡΟΠΙΤΕΣ', 'GREEK PATISSERIE']],
  [/COFFEE|GRIND|CUP|BEAN|TEA ROOM/, ['ΚΑΦΕΝΕΙΟ Η ΟΜΟΝΟΙΑ', 'ΚΑΦΕΝΕΙΟ', 'GREEK COFFEE', 'ΚΑΦΕ ΠΑΤΡΙΔΑ']],
  [/CAFE|RESTAURANT|FORK|TABLE|BISTRO|PIZZ|CURRY|TANDOORI|POPPADOM|NOODLE|WOK|DUMPLING/, ['ΤΑΒΕΡΝΑ', 'ΤΑΒΕΡΝΑ Η ΣΟΥΛΑ', 'GREEK TAVERNA', 'Ο ΜΟΥΣΑΚΑΣ', 'ΤΑΒΕΡΝΑ ΤΟ ΝΗΣΙ', 'ΜΕΖΕΔΕΣ', 'ΕΣΤΙΑΤΟΡΙΟ Η ΑΘΗΝΑ']],
  [/NEWS|FOOD|LICENCE|CORNER|MARKET|GROCER|FRUIT|DELI/, ['ΠΑΝΤΟΠΩΛΕΙΟ', 'GREEK DELICATESSEN', 'ΦΕΤΑ & ΕΛΙΕΣ', 'ΤΑ ΚΑΛΑ ΤΟΥ ΧΩΡΙΟΥ', 'ΕΛΛΗΝΙΚΑ ΠΡΟΪΟΝΤΑ']],
  [/HAIR|BARBER/, ['ΚΟΥΡΕΙΟ', 'ΚΟΜΜΩΤΗΡΙΟ Η ΒΑΣΩ', 'ΚΟΥΡΕΙΟ Ο ΤΑΚΗΣ']],
  [/BOOK/, ['ΒΙΒΛΙΟΠΩΛΕΙΟ', 'GREEK BOOKS']],
];
const [, area] = quarters.find(([id]) => id === GREEKS), xs = area.map((p) => p[0]), zs = area.map((p) => p[1]), W = Math.min(...xs), E = Math.max(...xs), N = Math.min(...zs), S = Math.max(...zs);

/** What is written over a shop at x, z, in metres of the map. */
export function named(name, x, z) {
  if (!name || x < W || x > E || z < N || z > S || rnd(Math.round(x * 3), Math.round(z * 3), 5) > MANY) return name;
  const all = OURS.find(([words]) => words.test(name))?.[1];
  return all ? all[Math.floor(rnd(Math.round(x * 3), Math.round(z * 3), 6) * all.length)] : name;
}
export function tend(c) {
  if (c.shops && c.ox < E && c.ox + 400 > W && c.oz < S && c.oz + 400 > N) c.shops = c.shops.map((s) => { const n = named(s[4], c.ox + s[0] / 50, c.oz + s[1] / 50); return n === s[4] ? s : [...s.slice(0, 4), n, ...s.slice(5)]; });
}
