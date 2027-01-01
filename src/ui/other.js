// Which Athens this is, and the way to the other one, in the menu (options.js). For every city with more than one server (`like` in ../cities/signs.js). While only the first one is open there is nothing to say.
import { SIGNS, twins, where } from '../cities/signs.js';
import { el } from './bits.js';

const N = (n) => n.toLocaleString('el-GR');
/** The others that are open, the first one first, or nothing if we do not know. free: app/live/free. */
export const others = (free, here) => free && twins(here).filter((id) => id !== here && Object.hasOwn(free, id));
/** What awaits them there. pass: they have one, and get in at once also where it is full: a city has numbers left for them (`holds` in lib/settings.ts). */
export function awaits(free, id, pass) {
  if (pass) return 'Με το πάσο σας μπαίνετε αμέσως, χωρίς ουρά, και γυρίζετε εδώ όποτε θέλετε.';
  const n = free[id], queue = free.queue?.[id];
  if (n > 0) return `Έχει ${n === 1 ? 'μία ελεύθερη θέση' : `${N(n)} ελεύθερες θέσεις`} τώρα. Αν πιαστούν μέχρι να φτάσετε, θα μπείτε στην ουρά.`;
  if (queue === undefined) return 'Δεν ξέρουμε αν έχει θέση τώρα. Ίσως μπείτε στην ουρά.';
  const wait = queue === 0 ? 'Είναι γεμάτη.' : queue === 1 ? 'Είναι γεμάτη και περιμένει ένας.' : `Είναι γεμάτη και περιμένουν ${N(queue)}.`;
  return `${wait} Θα μπείτε στο τέλος της ουράς.`;
}
/** The line in the menu: where they are, and that there is another. within: opens its page. free(): the newest that we know. pass(): whether they have one now. go(id): over there. */
export function other({ here, free, pass, go }, leads, within) {
  const name = `Είστε ${where(here)}`, b = leads(`<span>${name}<small></small></span>`, () => within({ name, parts: () => page({ here, free, pass, go }) })), small = b.querySelector('small');
  b.tell = () => {
    const to = others(free(), here), says = to?.length ? `Πηγαίνετε ${where(to[0])}` : '';
    b.disabled = !says;
    b.hidden = !!to && !says;
    if (small.textContent !== says) small.textContent = says;
  };
  return b;
}
/** Before they give their place up: what is there, and what it costs them. */
function page({ here, free, pass, go }) {
  return [el('p', 'gist', 'Οι δρόμοι είναι ίδιοι, οι οδηγοί και ο ασύρματος άλλοι. Η βάρδια, τα λεφτά και τα αστέρια σας μένουν.'), ...others(free(), here).map((id) => {
    const e = el('div', 'over-there', `<h3>${SIGNS[id].is}</h3><p role="status"></p><p class="lost">Η θέση σας εδώ δεν κρατιέται.</p><button>Πηγαίνετε ${where(id)}</button>`), says = e.querySelector('p'), lost = e.querySelector('.lost'), b = e.querySelector('button');
    b.onclick = () => ((b.disabled = true), go(id));
    e.tell = () => {
      const has = pass(), text = awaits(free(), id, has);
      lost.hidden = has;
      if (says.textContent !== text) says.textContent = text;
    };
    return e;
  })];
}
