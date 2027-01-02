// The road signs from one city to the next: all that one city knows of another. Small, and every page has it.
// sign: as the state writes it, in capital letters. is, in: the name in a sentence, «είναι στην …». short: its airport, for an address that one can say, tarifas.cab/skg (app/to). him: the name after «στον», for a city that is a man in Greek, «στον Βόλο»; without it a city is a woman.
export const SIGNS = {
  athens: { sign: 'ΑΘΗΝΑ', latin: 'ATHINA', is: 'Αθήνα', path: '/', short: 'ath' },
  thessaloniki: { sign: 'ΘΕΣΣΑΛΟΝΙΚΗ', latin: 'THESSALONIKI', is: 'Θεσσαλονίκη', path: '/thessaloniki', short: 'skg' },
  patra: { sign: 'ΠΑΤΡΑ', latin: 'PATRA', is: 'Πάτρα', path: '/patra', short: 'gpa' }, // the airport at Άραξος
  athens2: { sign: 'ΔΕΥΤΕΡΗ ΑΘΗΝΑ', latin: 'DEFTERI ATHINA', is: 'Δεύτερη Αθήνα', path: '/', short: 'ath2', like: 'athens' }, // like: the same streets and the same page once more, with a city server, drivers, a queue and a wireless of its own (src/game/room.js)
  thessaloniki2: { sign: 'ΔΕΥΤΕΡΗ ΘΕΣΣΑΛΟΝΙΚΗ', latin: 'DEFTERI THESSALONIKI', is: 'Δεύτερη Θεσσαλονίκη', path: '/thessaloniki', short: 'skg2', like: 'thessaloniki' }, // new ones go to the end: the ports go by the order
  larissa: { sign: 'ΛΑΡΙΣΑ', latin: 'LARISA', is: 'Λάρισα', path: '/larissa', short: 'lra' },
  volos: { sign: 'ΒΟΛΟΣ', latin: 'VOLOS', is: 'Βόλος', him: 'Βόλο', path: '/volos', short: 'vol' },
  london: { sign: 'ΛΟΝΔΙΝΟ', latin: 'LONDON', is: 'Λονδίνο', it: true, path: '/london', short: 'lon', left: true }, // it: after «στο», neither a man nor a woman. The road there is long and has two ships in it
};
export const FIRST = 'athens'; // the one at the address of the game itself
/** «στην Αθήνα», «στη Θεσσαλονίκη», «στον Βόλο». */
export const where = (city) => { const { is, him, it } = SIGNS[city] || SIGNS.athens; return him ? `στον ${him}` : it ? `στο ${is}` : `στη${/^[ΑΕΗΙΟΥΩΚΠΤΞΨ]/.test(is) ? 'ν' : ''} ${is}`; };
/** «στην αληθινή Αθήνα», «στον αληθινό Βόλο». */
export const real = (city) => { const { is, him, it } = SIGNS[city]; return him ? `στον αληθινό ${him}` : it ? `στο αληθινό ${is}` : `στην αληθινή ${is}`; };
/** After «σε»: «Αλλαγή σε Αθήνα», «σε Βόλο». */
export const into = (city) => SIGNS[city].him || SIGNS[city].is;
/** «Η Αθήνα», «Ο Βόλος». */
export const the = (city) => `${SIGNS[city].him ? 'Ο' : SIGNS[city].it ? 'Το' : 'Η'} ${SIGNS[city].is}`;
export const isCity = (id) => Object.hasOwn(SIGNS, id);
/** Whose map, page, passengers and words a city has: its own, or for a second Athens those of Athens. */
export const mapOf = (id) => SIGNS[id]?.like || id;
/** Whether they drive on the left there. Then the game holds the whole city the other way round (src/side.js), and a map has to turn it back. */
export const leftOf = (id) => !!SIGNS[id]?.left;
/** All city servers with the streets of this one, the first one first: Athens and the second Athens. Mostly it is alone. */
export const twins = (id) => Object.keys(SIGNS).filter((o) => mapOf(o) === mapOf(id));
/** Where the city server of one listens: at which path, and at which port where everybody is at home on one machine. */
export const doorOf = (id = FIRST) => ({ path: id === FIRST ? '/city' : `/city/${id}`, port: 5181 + 10 * Object.keys(SIGNS).indexOf(id) });

/** The roads between two of them: kilometres, and the towns that one passes with how far they are from the first. */
const ROADS = [
  { ends: ['athens', 'thessaloniki'], km: 502, past: [['Θήβα', 88], ['Λαμία', 214], ['Λάρισα', 355], ['Κατερίνη', 434]] },
  { ends: ['athens', 'patra'], km: 212, past: [['Ελευσίνα', 21], ['Κόρινθος', 84], ['Ξυλόκαστρο', 118], ['Αίγιο', 178]] },
  { ends: ['thessaloniki', 'patra'], km: 468, past: [['Κατερίνη', 68], ['Λάρισα', 147], ['Λαμία', 288], ['Ιτέα', 356], ['Ναύπακτος', 452]] },
  { ends: ['athens', 'larissa'], km: 355, past: [['Θήβα', 88], ['Λαμία', 214]] },
  { ends: ['larissa', 'thessaloniki'], km: 147, past: [['Κατερίνη', 79]] },
  { ends: ['patra', 'larissa'], km: 321, past: [['Ναύπακτος', 16], ['Ιτέα', 112], ['Λαμία', 180]] },
  { ends: ['athens', 'volos'], km: 330, past: [['Θήβα', 88], ['Λαμία', 214], ['Αλμυρός', 293]] },
  { ends: ['volos', 'thessaloniki'], km: 210, past: [['Βελεστίνο', 18], ['Κατερίνη', 142]] },
  { ends: ['patra', 'volos'], km: 297, past: [['Ναύπακτος', 16], ['Ιτέα', 112], ['Λαμία', 180], ['Αλμυρός', 260]] },
  { ends: ['larissa', 'volos'], km: 62, past: [['Βελεστίνο', 44]] },
  // by ship from Πάτρα to Ancona, or through the Balkans, and by ship once more from Calais: with the sea in it, and rounded
  { ends: ['athens', 'london'], km: 2870, past: [['Πάτρα', 212], ['Ανκόνα', 1210], ['Μιλάνο', 1640], ['Καλαί', 2700]] },
  { ends: ['patra', 'london'], km: 2660, past: [['Ανκόνα', 1000], ['Μιλάνο', 1430], ['Καλαί', 2490]] },
  { ends: ['thessaloniki', 'london'], km: 2720, past: [['Βελιγράδι', 620], ['Βιέννη', 1240], ['Βρυξέλλες', 2340], ['Καλαί', 2550]] },
  { ends: ['larissa', 'london'], km: 2870, past: [['Βελιγράδι', 770], ['Βιέννη', 1390], ['Βρυξέλλες', 2490], ['Καλαί', 2700]] },
  { ends: ['volos', 'london'], km: 2930, past: [['Βελιγράδι', 830], ['Βιέννη', 1450], ['Βρυξέλλες', 2550], ['Καλαί', 2760]] },
];
/** The way from one to the other, or null if there is no road yet: { km, past: [[town, how far it is from where one started]] }. */
export function way(from, to) {
  const r = ROADS.find(({ ends }) => ends.includes(from) && ends.includes(to) && from !== to);
  if (!r) return null;
  return { km: r.km, past: r.ends[0] === from ? r.past : r.past.map(([town, at]) => [town, r.km - at]).reverse() };
}
/** All other cities that a page may show, each with a road sign over the street and in the line under the start button: [{ id, km }]. here: the one it is in; open: those that whoever looks at it may see, with a blank between.
    None is left out. If there are ever more than the printed sheet of the street has room for (AWAY in street/onward.js), a test says so. */
export const onwards = (here, open) => (open || '').split(' ').flatMap((id) => (isCity(id) && way(here, id) ? [{ id, km: way(here, id).km }] : []));
/** What stands in the road behind somebody who has come so far, 0 to 1: the last town, or nothing yet. */
export const passed = ({ km, past }, done) => past.findLast(([, at]) => at <= km * done)?.[0] || '';

// ---- which one somebody is in: the page of the game opens in the city where they last drove
export const COOKIE = 'tarifas_city';
/** Not from the page on which the first ride is only tried (src/trying.js): that leaves nothing behind. */
const write = (id) => globalThis.trying || (document.cookie = `${COOKIE}=${id}; path=/; max-age=31536000; samesite=lax`);
/** Somebody drives here. Whoever has never left the first city needs no such cookie. */
export const remember = (id) => void ((id !== FIRST || document.cookie.includes(COOKIE + '=')) && write(id));

const FROM = 'tarifas-from';
/** Off to another one, whose page counts the kilometres while it loads. */
export function depart(from, to) {
  write(to);
  try {
    sessionStorage.setItem(FROM, from);
  } catch {}
}
/** From where somebody has just come, once. */
export function cameFrom() {
  try {
    const from = sessionStorage.getItem(FROM);
    sessionStorage.removeItem(FROM);
    return isCity(from) ? from : null;
  } catch {
    return null;
  }
}
