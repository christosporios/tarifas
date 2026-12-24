// The finer of the two passes, where one picks how long the plain one lasts: a ticket of its own under those buttons, in the queue and on the page behind the menu.
// The server says what it is called, what comes with it and what it costs (src/game/fine.js). A page where it is not for sale knows nothing of it.
import { lasts } from '../game/lasts.js';
import { euros } from './pay.js';

const CREST = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="2.2"/><path d="M2.5 10.5h7.4M14.1 10.5h7.4M12 14.4v7.4"/></svg>'; // our own: a steering wheel

/** An empty one. */
export const TICKET = `<button class="ticket fine" hidden><span><b>${CREST}<span></span></b><i class="long"></i><i class="brief"></i></span><em><span></span><small></small></em></button>`;

/** Writes on the tickets inside e, or hides them. fine: { cents, hours, name, more, brief }. also: whoever sees them has a plain pass. busy: the way to the payment is opening. */
export function finer(e, fine, also, busy) {
  for (const t of e.querySelectorAll('.ticket.fine')) {
    t.hidden = !fine;
    if (!fine) continue;
    const put = (s, text) => (t.querySelector(s).textContent = text), first = also ? 'Από τώρα' : 'Και'; // it stands under «Οδηγήστε με κουβέντα»
    put('b span', fine.name);
    put('.long', busy ? 'Ανοίγει η σελίδα πληρωμής…' : `${first} ${fine.more}.`);
    put('.brief', busy ? 'Ανοίγει…' : `${first} ${fine.brief}.`);
    put('em span', euros(fine.cents));
    put('small', `${also ? '+' : ''}${lasts(fine.hours)}`);
  }
}
