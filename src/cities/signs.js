// The road signs from one city to the next: all that one city knows of another. Small, and every page has it.
// sign: as the state writes it, in capital letters. is, in: the name in a sentence, «είναι στην …». short: its airport, for an address that one can say, tarifas.cab/skg (app/to).
export const SIGNS = {
  athens: { sign: 'ΑΘΗΝΑ', latin: 'ATHINA', is: 'Αθήνα', path: '/', short: 'ath' },
  thessaloniki: { sign: 'ΘΕΣΣΑΛΟΝΙΚΗ', latin: 'THESSALONIKI', is: 'Θεσσαλονίκη', path: '/thessaloniki', short: 'skg' },
  heraklion: { sign: 'ΗΡΑΚΛΕΙΟ', latin: 'HERAKLION', is: 'Ηράκλειο', path: '/heraklion', short: 'her' },
};
export const FIRST = 'athens'; // the one at the address of the game itself
export const isCity = (id) => Object.hasOwn(SIGNS, id);
/** Where the city server of one listens: at which path, and at which port where everybody is at home on one machine. */
export const doorOf = (id = FIRST) => ({ path: id === FIRST ? '/city' : `/city/${id}`, port: 5181 + 10 * Object.keys(SIGNS).indexOf(id) });

/** The roads between two of them: kilometres, and the towns that one passes with how far they are from the first. */
const ROADS = [
  { ends: ['athens', 'thessaloniki'], km: 502, past: [['Θήβα', 88], ['Λαμία', 214], ['Λάρισα', 355], ['Κατερίνη', 434]] },
  // By sea from Piraeus, with the islands on the way.
  { ends: ['athens', 'heraklion'], km: 330, past: [['Πειραιάς', 12], ['Μήλος', 160], ['Θήρα', 240]] },
  // Overland to Piraeus and then the same boat.
  { ends: ['thessaloniki', 'heraklion'], km: 830, past: [['Κατερίνη', 120], ['Λάρισα', 230], ['Λαμία', 370], ['Θήβα', 460], ['Πειραιάς', 510], ['Μήλος', 660], ['Θήρα', 740]] },
];
/** The way from one to the other, or null if there is no road yet: { km, past: [[town, how far it is from where one started]] }. */
export function way(from, to) {
  const r = ROADS.find(({ ends }) => ends.includes(from) && ends.includes(to) && from !== to);
  if (!r) return null;
  return { km: r.km, past: r.ends[0] === from ? r.past : r.past.map(([town, at]) => [town, r.km - at]).reverse() };
}
const MOST = 3; // as many have room on the printed sheet of the street, see street/kit.js
/** The other cities that a page may show: [{ id, km }]. here: the one it is in; open: those that whoever looks at it may see, with a blank between. */
export const onwards = (here, open) => (open || '').split(' ').flatMap((id) => (isCity(id) && way(here, id) ? [{ id, km: way(here, id).km }] : [])).slice(0, MOST);
/** What stands in the road behind somebody who has come so far, 0 to 1: the last town, or nothing yet. */
export const passed = ({ km, past }, done) => past.findLast(([, at]) => at <= km * done)?.[0] || '';

// ---- which one somebody is in: the page of the game opens in the city where they last drove
export const COOKIE = 'tarifas_city';
const write = (id) => (document.cookie = `${COOKIE}=${id}; path=/; max-age=31536000; samesite=lax`);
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
