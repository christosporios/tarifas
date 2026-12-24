// The black screen between the menu and the street: who else is out there, the place in the queue, and why somebody was put out.
import { dots } from './cabs.js';
import { codeForm } from './code.js';
import { lasts } from '../game/lasts.js';
import { TICKET, finer } from './finer.js';
import { euros, till } from './pay.js';

const OUT = {
  idle: ['Η άδειά σας πέρασε στον επόμενο.', 'Λείπατε, και περίμενε κόσμος.'],
  late: ['Η σειρά σας πέρασε.', 'Η άδεια σάς περίμενε, αλλά δεν την πήρατε.'],
  elsewhere: ['Συνεχίζετε σε άλλη καρτέλα.', 'Κάθε παίκτης έχει μία άδεια, και την πήρατε εκεί.'],
  admin: ['Σας πήραν την άδεια.', 'Το αποφάσισε ο διαχειριστής του παιχνιδιού.'],
  refund: ['Τα χρήματά σας επιστράφηκαν.', 'Οι ώρες που είχατε πληρώσει σταμάτησαν. Μπορείτε να ξαναμπείτε από την ουρά.'],
  code: ['Ο κωδικός σας δεν ισχύει πια.', 'Τον πήρε πίσω όποιος σας τον έδωσε. Μπορείτε να ξαναμπείτε από την ουρά.'],
  crowd: ['Μπήκαν πάρα πολλοί από το δίκτυό σας.', 'Δεν δεχόμαστε άλλους καινούργιους παίκτες από εκεί για σήμερα. Δοκιμάστε από άλλο δίκτυο, ή αύριο.'],
  lost: ['Χάθηκε η σύνδεση.', 'Λείψατε πάνω από ένα λεπτό και η άδειά σας δόθηκε αλλού.'],
};

/** eta: minutes, [from, to]. */
const span = ([from, to]) => (from ? `σε ${from} με ${to} λεπτά` : `σε λιγότερο από ${to} λεπτά`);

export class Door {
  constructor(root) {
    this.e = document.createElement('div');
    this.e.className = 'door';
    this.e.setAttribute('role', 'dialog');
    this.e.innerHTML = '<div><p class="sign"></p><h2 role="status"></h2><div class="says"></div><div class="ear"></div><button class="go"></button><div class="now" hidden></div>' + TICKET + '<button class="also"></button><button class="back"></button><div class="athens"></div></div>';
    root.append(this.e);
    const at = (s) => this.e.querySelector(s);
    Object.assign(this, { sign: at('.sign'), head: at('h2'), text: at('.says'), ear: at('.ear'), map: at('.athens'), go: at('.go'), now: at('.now'), also: at('.also'), back: at('.back') });
    this.go.onclick = () => this.onGo?.(false);
    this.also.onclick = () => this.onGo?.(true);
    at('.fine').onclick = () => this.onBuy?.('fine');
    this.back.onclick = () => this.onBack?.();
    this.back.before((this.code = codeForm((text) => this.onCode?.(text))));
    this.open = false;
  }
  /** look: which of the parts are there. */
  show(look, { sign = '', head, says = [], go = '', also = '', back = '' }) {
    if (!this.open) this.title = document.title;
    this.open = true;
    this.e.dataset.look = look;
    this.e.classList.add('on');
    this.sign.textContent = sign;
    if (this.head.textContent !== head) this.head.textContent = head;
    this.text.innerHTML = says.filter(Boolean).map((s) => `<p>${s}</p>`).join('');
    this.go.hidden = !go;
    this.also.hidden = !also;
    this.buy(null);
    this.also.textContent = also;
    this.back.hidden = !back;
    this.label = go;
    this.back.textContent = back;
    this.done = undefined;
    this.ready(true);
    if (look !== 'offer' && look !== 'choice') this.call(false); // it is not their turn any more, or they have come
  }
  /** What gets them in at once: a button for each length of the plain pass, and the ticket of the finer one. */
  buy(sale) {
    const { passes = [], busy } = sale || {};
    this.now.hidden = !passes.length;
    this.now.innerHTML = passes.map((p) => `<button data-hours="${p.hours}"${busy ? ' disabled' : ''}><b>${lasts(p.hours)}</b><span>${busy === p.hours ? 'Ανοίγει…' : euros(p.cents)}</span></button>`).join('');
    for (const b of this.now.querySelectorAll('button')) b.onclick = () => this.onBuy?.(+b.dataset.hours);
    finer(this.e, sale?.fine, false, busy === 'fine');
    this.e.querySelector('.fine').disabled = !!busy;
  }
  close() {
    this.open = false;
    this.e.classList.remove('on');
    setTimeout(() => {
      if (!this.open) for (const e of [this.sign, this.head, this.text, this.go, this.also]) e.textContent = '';
    }, 800); // nothing stays behind of what has been switched off
    this.call(false);
  }
  /** The street outside is still loading. The button works all the same. */
  progress(p) {
    this.done = p;
    this.go.textContent = `${this.label} (φορτώνει ο δρόμος, ${Math.round(p * 100)}%)`;
    this.go.style.setProperty('--done', `${Math.round(p * 100)}%`);
  }
  /** The same, once the licence is theirs. */
  loading(p) {
    this.text.textContent = `Φορτώνει ο δρόμος, ${Math.round(p * 100)}%`;
  }
  ready(quiet) {
    this.go.disabled = this.also.disabled = false;
    this.go.textContent = this.label;
    this.go.style.removeProperty('--done');
    if (!quiet && !document.body.classList.contains('touch')) this.go.focus({ preventScroll: true });
  }

  calling(late) {
    this.show('calling', { head: late ? 'Η πόλη δεν απαντάει.' : 'Μπαίνουμε στην πόλη…', says: [late && 'Ξαναδοκιμάζουμε μόνοι μας, μην κλείσετε τη σελίδα.'], back: late ? 'Πίσω στο μενού' : '' });
  }
  /** sale: { passes, fine, plain, busy, wrong }, if one can pay to get in at once. passes: the plain one, by how long it lasts. fine: the dearer pass, if it is there. plain: the passengers do not talk to them yet. held: they have a pass already, and all its licences are taken. */
  waiting({ place, of, soon, eta }, licences, extra, sale, held) {
    if (soon) return this.show('calling', { head: 'Η πόλη μόλις ξανάνοιξε.', says: ['Όσοι οδηγούσαν παίρνουν πρώτοι πίσω τα ταξί τους. Μπαίνετε σε λίγα δευτερόλεπτα.'], back: 'Πίσω στο μενού' });
    const behind = of - place;
    this.code.hidden = held;
    this.show('waiting', {
      sign: place, head: place === 1 ? 'Είστε ο επόμενος στην ουρά.' : `Είστε στη θέση ${place} της ουράς.`,
      says: held ? ['Η πόλη δεν χωράει άλλο ταξί αυτή τη στιγμή. Μπαίνετε μόλις βγει ένα.']
        : [licences === 1 ? 'Η πόλη έχει μία δωρεάν άδεια ταξί, και την έχει άλλος.' : `Η πόλη έχει ${licences} δωρεάν άδειες ταξί, και τις έχουν όλες άλλοι.`, eta && `<b>Μάλλον ${span(eta)}</b> θα έχετε ταξί.`, `Όταν έρθει η σειρά σας θα ακούσετε κόρνα. Μπορείτε ως τότε να ανοίξετε άλλη καρτέλα${behind > 0 ? `: πίσω σας ${behind === 1 ? 'περιμένει ένας ακόμη' : `περιμένουν ${behind}`}` : ''}.`, extra?.says, sale && `Αλλιώς <b>μπαίνετε τώρα με πάσο, από ${euros(sale.passes[0].cents)}</b>, και παίζετε χωρίς ουρά${sale.plain ? '. Τότε μιλάτε με τους πελάτες: όσο πιο τρελή η ιστορία, τόσο μεγαλύτερο το τιπ' : ''}. Όσο πληρώνετε, κρατάμε τη θέση σας εδώ. <a href="/oroi" target="_blank">Όροι</a>`, sale?.wrong && `<b>${sale.wrong}</b>`],
      also: extra?.button, back: 'Βγαίνω από την ουρά',
    });
    this.buy(sale);
  }
  /** The licence, and what there is to know about the city. short: they have read it before. more: another page follows. plain: they do not talk to the passengers. */
  offer(licence, licences, short, more, until, code, plain) { // until: when their pass ends, and the code of it
    const mine = until && code && `Ο κωδικός σας είναι <b>${code}</b>. Με αυτόν παίζετε και από άλλη συσκευή.`;
    this.show('offer', {
      sign: licence, head: until ? `Η άδειά σας είναι η ${licence}, ως ${till(until)}.` : licences === 1 ? 'Η πόλη έχει μία δωρεάν άδεια ταξί, και είναι δική σας.' : `Η πόλη έχει ${licences} δωρεάν άδειες ταξί. Η δική σας είναι η ${licence}.`,
      says: short ? [mine] : [
        '<b>Όλα τα ταξί</b> που βλέπετε τα οδηγούν άλλοι παίκτες, αυτή τη στιγμή. Στην οροφή έχουν την άδειά τους, και στον χάρτη βλέπετε πού βρίσκονται. Τα υπόλοιπα αυτοκίνητα είναι του παιχνιδιού.',
        !plain && 'Όσα λέτε στους πελάτες <b>δεν τα ακούν</b> οι άλλοι οδηγοί.',
        until ? 'Οδηγείτε όσο θέλετε. Με τον κωδικό σας <b>η άδεια μένει δική σας</b> και αν λείψετε. Αν κλείσετε τη σελίδα, ξαναμπαίνετε αμέσως.' : 'Οδηγείτε όσο θέλετε. Μόνο όταν περιμένει κόσμος, η άδεια περνάει στον επόμενο αν λείψετε 3 λεπτά.',
        mine,
      ],
      go: more ? 'Συνέχεια' : 'Πάμε',
    });
  }
  /** A page with a choice on it, of whatever has been switched on. */
  choice(page) {
    this.show('choice', page);
  }
  /** secs: until the licence goes to the next one, or null while nobody wants it. */
  hurry(secs) {
    const e = this.text.querySelector('.hurry') || this.text.appendChild(Object.assign(document.createElement('p'), { className: 'hurry' }));
    e.textContent = secs === null ? '' : `Περιμένει κόσμος. Η άδεια μένει δική σας για ${secs}″ ακόμη.`;
  }
  out(why) {
    const [head, says] = OUT[why];
    this.show('out', { head, says: [says], go: why === 'elsewhere' ? 'Να συνεχίσω εδώ' : 'Ξανά στην πόλη', back: 'Πίσω στο μενού' });
  }
  /** The other cabs, while somebody waits. */
  cabs(list) {
    if (this.e.dataset.look !== 'waiting') return;
    this.map.innerHTML = dots(list.map(([, x, z]) => [x, z])).map((d) => `<i style="left:${d.x}%;top:${d.y}%">${d.n > 1 ? d.n : ''}</i>`).join('');
  }
  /** It is their turn, and they may be looking at something else. */
  call(on) {
    clearInterval(this.blink);
    if (this.title) document.title = this.title;
    if (!on) return;
    let k = 0;
    this.blink = setInterval(() => (document.title = k++ % 2 ? this.title : 'Η σειρά σας!'), 900);
  }
}
