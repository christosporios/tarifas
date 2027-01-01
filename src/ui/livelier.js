// «Έχει περισσότερο κόσμο δίπλα»: the card over the street for whoever drives on a server of the city where few are. When it comes is in game/livelier.js.
import { where } from '../cities/signs.js';
import { el } from './bits.js';

const N = (n) => n.toLocaleString('el-GR');
/** to: { id, n, free }. yes(), no(): what they pressed. shut() takes it away. Whoever steps on the gas again stays. */
export function livelier(hud, to, { yes, no }) {
  const e = el('div', 'newer', `<div role="dialog" tabindex="-1" aria-modal="true" aria-labelledby="livelier"><h2 id="livelier">Εδώ οδηγείτε λίγοι</h2><p>${where(to.id)[0].toUpperCase() + where(to.id).slice(1)} οδηγούν τώρα ${N(to.n)}, και έχει ${N(to.free)} ελεύθερες θέσεις. Οι δρόμοι είναι ίδιοι. Η βάρδια, τα λεφτά και τα αστέρια σας μένουν.</p><button class="go">Πάω εκεί</button><button>Μένω εδώ</button></div>`);
  let rested = false;
  const card = { close: no, free: (driving) => (driving ? rested && no() : (rested = true)) };
  hud.card = card;
  const [go, stay] = e.querySelectorAll('button');
  go.onclick = yes, stay.onclick = no;
  hud.root.append(e);
  e.firstChild.focus({ preventScroll: true });
  return {
    shut() {
      e.remove();
      if (hud.card === card) hud.card = null;
    },
  };
}
