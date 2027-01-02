// The black screen between the menu and the street: who else is out there, the place in the queue, and why somebody was put out.
import { called } from '../game/driver.js';
import { CITY } from '#here';
import { here } from '../game/room.js';
import { FIRST, SIGNS, into, where } from '../cities/signs.js';
import { esc } from './bits.js';
import { put } from './cabs.js';
import { codeForm } from './code.js';
import { lasts, spell } from '../game/lasts.js';
import { tell, watch } from '../game/streams.js';
import { pageOf } from '../game/updates.js';
import { TICKET, write } from './finer.js';
import { ONCE, euros, gained, till } from './pay.js';
import { Pick } from './pick.js';

const OUT = {
  idle: ['Η άδειά σας πέρασε στον επόμενο.', 'Λείπατε, και περίμενε κόσμος.'],
  late: ['Η σειρά σας πέρασε.', 'Η άδεια σάς περίμενε, αλλά δεν την πήρατε.'],
  elsewhere: ['Συνεχίζετε σε άλλη καρτέλα.', 'Κάθε παίκτης έχει μία άδεια, και την πήρατε εκεί.'],
  admin: ['Σας πήραν την άδεια.', 'Το αποφάσισε ο διαχειριστής του παιχνιδιού.'],
  refund: ['Τα χρήματά σας επιστράφηκαν.', 'Το πάσο σας σταμάτησε. Μπορείτε να ξαναμπείτε από την ουρά.'],
  code: ['Ο κωδικός σας δεν ισχύει πια.', 'Τον πήρε πίσω όποιος σας τον έδωσε. Μπορείτε να ξαναμπείτε από την ουρά.'],
  banned: ['Σας έχουμε αποκλείσει από την πόλη.', 'Αν πιστεύετε ότι έγινε λάθος, γράψτε μας στο <a href="mailto:hello@tarifas.cab">hello@tarifas.cab</a>.'],
  extreme: ['Σας αποκλείσαμε για εξτρεμισμό.', 'Υποστηρίξατε στον ασύρματο τους ναζί ή τη Χρυσή Αυγή. Αυτό εδώ δεν χωράει, και δεν μπορείτε να ξαναμπείτε.'],
  rammed: ['Σας πήραν τις πινακίδες.', 'Πέσατε ξανά και ξανά πάνω σε άλλα ταξί, και σας σταμάτησε η Τροχαία.'],
  near: ['Δεν μπαίνουν καινούργιοι παίκτες από το δίκτυό σας.', 'Ισχύει για όλους όσοι παίζουν πρώτη φορά από εκεί, και δεν έχει να κάνει με εσάς. Δοκιμάστε ξανά αργότερα.'], // the one person whom it is about reads this as well, and we cannot let in only one of them
  old: ['Θέλει νέα έκδοση.', 'Η έκδοση που έχετε δεν παίζει πια. Κατεβάστε τη νέα από το tarifas.cab/app.'],
  crowd: ['Μπήκαν πάρα πολλοί από το δίκτυό σας.', 'Δεν δεχόμαστε άλλους καινούργιους παίκτες από εκεί για σήμερα. Δοκιμάστε από άλλο δίκτυο, ή αύριο.'],
  lost: ['Χάθηκε η σύνδεση.', 'Λείψατε πάνω από ένα λεπτό και η άδειά σας δόθηκε αλλού.'],
};

/** eta: minutes, [from, to]. */
const span = ([from, to]) => {
  if (to < 60) return from ? `σε ${from} με ${to} λεπτά` : `σε λιγότερο από ${to} λεπτά`;
  const [a, b] = [from, to].map(long);
  return !from ? `σε λιγότερο από ${b}` : a === b ? `σε περίπου ${b}` : `σε ${a} με ${b}`;
};
/** «45 λεπτά», «1 ώρα και 15 λεπτά». To the quarter from an hour up: the guess is no finer than that. */
const long = (mins) => {
  if (mins < 60) return spell(mins * 60);
  const m = Math.round(mins / 15) * 15, hours = spell((m - (m % 60)) * 60);
  return m % 60 ? `${hours} και ${m % 60} λεπτά` : hours;
};

export class Door {
  constructor(root) {
    this.e = document.createElement('div');
    this.e.className = 'door';
    this.e.setAttribute('role', 'dialog');
    this.e.innerHTML = '<div><p class="sign"></p><h2 role="status"></h2>' + watch('<small>Η θέση σας μένει για 10 λεπτά.</small>') + '<div class="says"></div><div class="ear"></div><button class="go"></button><div class="now" hidden></div>' + TICKET + '<button class="also"><span><b></b><small></small></span></button><button class="town" hidden></button><button class="back"></button><div class="athens"></div></div>';
    root.append(this.e);
    const at = (s) => this.e.querySelector(s);
    Object.assign(this, { sign: at('.sign'), head: at('h2'), text: at('.says'), ear: at('.ear'), map: at('.athens'), go: at('.go'), now: at('.now'), also: at('.also'), other: at('.also b'), live: at('.also small'), back: at('.back'), towns: at('.town'), tv: at('.tv') });
    this.tv.onclick = () => this.onWatch?.();
    this.go.onclick = () => (this.chosen || this.onGo)?.(false);
    this.also.onclick = () => (this.chosen || this.onGo)?.(true);
    this.ticket = at('.fine');
    this.ticket.onclick = () => this.onBuy?.({ fine: true, cents: this.fine?.cents });
    this.pick = new Pick((what) => this.onBuy?.(what));
    this.also.before(this.pick.e);
    this.towns.onclick = () => this.onTown?.();
    this.back.onclick = () => this.onBack?.(this.to);
    this.back.before((this.code = codeForm((text) => this.onCode?.(text))));
    this.open = false;
  }
  /** look: which of the parts are there. says: a list in it is one with numbers. to: another city, to which the last button leads. */
  show(look, { sign = '', head, says = [], go = '', also = '', back = '', to = '' }) {
    if (!this.open) this.title = document.title;
    this.open = true;
    clearTimeout(this.free);
    this.chosen = null;
    this.e.dataset.look = look;
    this.e.classList.add('on');
    this.sign.textContent = sign;
    if (this.head.textContent !== head) this.head.textContent = head;
    this.text.innerHTML = says.filter(Boolean).map((s) => (Array.isArray(s) ? `<ol>${s.map((r) => `<li>${r}</li>`).join('')}</ol>` : `<p>${s}</p>`)).join('');
    this.go.hidden = !go;
    this.second(also);
    this.town(null);
    this.buy(null);
    this.back.hidden = !back;
    this.label = go;
    this.back.textContent = back;
    this.to = to;
    this.done = undefined;
    this.ready(true);
    if (look !== 'offer' && look !== 'choice') this.call(false); // it is not their turn any more, or they have come
  }
  /** The other button. live: what there is to say about it at this moment, in the button itself. Its parts stay the same ones, or a press would be lost when they change under it. */
  second(text = '', live = '', on = false) {
    this.also.hidden = !text;
    this.also.classList.toggle('live', on);
    if (this.other.textContent !== text) this.other.textContent = text;
    if (this.live.textContent !== live) this.live.textContent = live;
  }
  /** What there is to hear while somebody waits. Nothing else on the page moves when somebody begins to speak, or stops. */
  air(extra) {
    if (this.e.dataset.look === 'waiting') this.second(extra?.button, extra?.live, extra?.on);
  }
  /** to: another city with room for them, { id }, or with a queue of its own, { id, queue: how many wait }, or where a place in the queue is kept for them, { id, kept }. The button stays the same one, or a press would be lost. */
  town(to) {
    let text = to ? `${SIGNS[to.id].is}: ${to.kept ? 'κρατάμε τη θέση σας' : 'οδηγείτε τώρα, χωρίς ουρά'}` : '';
    if (to?.queue !== undefined) text = `Αλλαγή σε ${into(to.id)}: ${to.queue ? `${to.queue} στην ουρά` : 'σχεδόν χωρίς ουρά'}`;
    this.towns.hidden = !to;
    if (this.towns.textContent !== text) this.towns.textContent = text;
  }
  /** n: how many stream the game. On a phone the page sleeps while they watch, and the city keeps their place for ten minutes (T.nap in server/city.ts): only there it says so. */
  streams(n) {
    tell(this.tv, n);
  }
  /** What gets them in at once: a button for each length of the plain pass, of which the longest is the one that we suggest and the others are quiet, and the ticket of the finer one. pick: in a queue all of them are a choice with one button instead (pick.js). friends: what stands under it there. */
  buy(sale, pick, friends) {
    this.pick.show(pick ? sale : null, friends);
    if (pick) sale = null;
    const { passes = [], busy } = sale || {};
    this.now.hidden = !passes.length;
    this.now.innerHTML = passes.map((p, i) => `<button data-hours="${p.hours}"${passes[i + 1] ? ' class="quiet"' : ''}${busy ? ' disabled' : ''}><b>${lasts(p.hours)}</b>${p.was ? `<s>${euros(p.was)}</s>` : ''}<span>${busy?.hours === p.hours ? 'Ανοίγει…' : euros(p.cents)}</span></button>`).join('');
    for (const b of this.now.querySelectorAll('button')) b.onclick = () => this.onBuy?.(passes.find((p) => p.hours === +b.dataset.hours));
    const { ticket } = this;
    write(ticket, (this.fine = sale?.fine), !!busy?.fine);
    ticket.disabled = !!busy;
  }
  /** Where the page to pay grows out of. The buttons for the plain pass are new ones by then. */
  till(what) {
    return !this.pick.e.hidden ? this.pick.pay : what.fine ? this.ticket : this.now;
  }
  close() {
    this.open = false;
    clearTimeout(this.free);
    this.chosen = null;
    this.e.classList.remove('on');
    setTimeout(() => {
      if (!this.open) for (const e of [this.sign, this.head, this.text, this.go, this.other, this.live]) e.textContent = '';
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
    this.show('calling', { head: late ? 'Η πόλη δεν απαντάει.' : 'Μπαίνουμε στην πόλη…', says: [late && 'Ξαναδοκιμάζουμε μόνοι μας, μην κλείσετε τη σελίδα.'], back: late ? 'Αρχική σελίδα' : '' });
  }
  /** sale: { passes, fine, plain, busy, wrong, apple }, if one can pay to get in at once. passes: the plain one, by how long it lasts. fine: the dearer pass, if it is there. plain: the passengers do not talk to them yet. held: they have a pass already, and all its licences are taken. news: something new in the game that they have not heard of (game/updates.js). to: see town(). brings: three friends would bring them a pass (lib/friends.ts). first: a friend has sent them, so they stand in front of the others. got: what their code has just brought (gained() in pay.js). */
  waiting({ place, soon, eta, pass }, extra, sale, held, news, to, brings, first, got) {
    if (soon) return this.show('calling', { head: 'Η πόλη μόλις ξανάνοιξε.', says: ['Όσοι οδηγούσαν παίρνουν πρώτοι πίσω τα ταξί τους. Μπαίνετε σε λίγα δευτερόλεπτα.'], back: 'Αρχική σελίδα' });
    this.code.hidden = held;
    const friends = brings && !first && '<a href="/filoi" target="_blank">Φέρτε τρεις φίλους</a> και το πάσο είναι δωρεάν για 24 ώρες.';
    const pick = !!sale && !pass; // what a pass brings, and the friends, stand with the choice itself then
    const told = first && !pass ? 'Σας έστειλε φίλος, γι’ αυτό μπήκατε μπροστά.' : news && `<b>Νέο:</b> <a href="${pageOf(news)}" target="_blank">${esc(news.title)}</a>`;
    // a new city, in its first hours: the queue does not move, so there is no place in it to speak of
    if (pass) this.show('waiting', {
      head: 'Εδώ οδηγούν προς το παρόν μόνο όσοι έχουν πάσο.',
      says: [told, 'Σύντομα ανοίγει για όλους.', sale && `<b>Με πάσο μπαίνετε τώρα</b>${sale.plain ? ' και μιλάτε με τους πελάτες' : ''}. ${ONCE} <a href="/oroi" target="_blank">Όροι</a>`, friends, sale?.wrong && `<b>${sale.wrong}</b>`],
      back: `Οδηγήστε ${where(FIRST)}`, to: FIRST, // the menu behind has nothing for them that is not here as well
    });
    else this.show('waiting', {
      sign: place, head: place === 1 ? `Είστε ${called('ο επόμενος', 'η επόμενη')} στην ουρά ${where(here())}.` : `Είστε στη θέση ${place} της ουράς ${where(here())}.`,
      says: held ? [got && gained(got), told, 'Η πόλη δεν χωράει άλλο ταξί αυτή τη στιγμή. Μπαίνετε μόλις βγει ένα.']
        : [told, `${eta ? `<b>Μάλλον ${span(eta)}.</b> ` : ''}Όταν έρθει η σειρά σας κορνάρουμε, ακόμη κι αν είστε σε άλλη καρτέλα.`, !pick && friends],
      back: 'Βγαίνω από την ουρά',
    });
    this.air(extra);
    if (!pass && place) document.title = `#${place} · ${this.title}`;
    this.town(pass ? null : to);
    this.buy(sale, pick, friends);
  }
  /** The licence, for whoever comes with a pass or out of the queue. until: when their pass ends. code: it has one, which does not stand here: this page comes up by itself, and others may be watching. plain: they do not talk to the passengers. short: they have read it before. got: what the code has brought that they have just typed in. */
  offer(licence, until, code, plain, short, got) {
    this.show('offer', {
      sign: licence, head: until ? `Η άδειά σας είναι η ${licence}, ως ${till(until)}.` : `Ήρθε η σειρά σας. Η άδειά σας είναι η ${licence}.`,
      says: [
        until && got && gained(got),
        until ? !short && 'Μένει δική σας και αν λείψετε.' : 'Αν λείψετε 3 λεπτά και περιμένει κόσμος, περνάει στον επόμενο.',
        !plain && !short && 'Όσα λέτε στους πελάτες δεν τα ακούν οι άλλοι οδηγοί.',
        until && code && 'Παίζετε και από άλλη συσκευή, με τον κωδικό σας. Τον βρίσκετε στην αρχική σελίδα.',
      ],
      go: 'Πάμε',
    });
  }
  /** A page with a choice on it, of whatever has been switched on. tick: what they have to put a mark at before the first button works. A button of its own, so that a controller finds it. chosen(also): which one they have pressed; only there as long as this page is. */
  choice({ tick, ...page }, chosen) {
    this.show('choice', page);
    this.chosen = chosen;
    const e = this.text.appendChild(Object.assign(document.createElement('button'), { className: 'agree', textContent: tick })), mark = (on) => (e.setAttribute('aria-checked', on), (this.go.disabled = !on));
    e.setAttribute('role', 'checkbox');
    e.onclick = () => mark(this.go.disabled);
    mark(false);
    if (!document.body.classList.contains('touch')) e.focus({ preventScroll: true });
  }
  /** secs: until the licence goes to the next one, or null while nobody wants it. */
  hurry(secs) {
    const e = this.text.querySelector('.hurry') || this.text.appendChild(Object.assign(document.createElement('p'), { className: 'hurry' }));
    e.textContent = secs === null ? '' : `Περιμένει κόσμος. Η άδεια μένει δική σας για ${secs}″ ακόμη.`;
  }
  /** until: an admin does not let them in before that. A time that is years away is for good. near: it is not them that we keep out, and we do not say until when. kept: for so many seconds they get the place in the queue back that they had. next: see parked(). who: their short name for us, if it is for extremism. */
  out(why, until, kept, next, who) {
    if (why === 'rammed' && until) return this.parked(until, next);
    const near = why === 'near', [head, says] = OUT[until && !near && why !== 'extreme' ? 'banned' : why], ends = until && !near && until - Date.now() < 366 * 86400e3 && `Μπορείτε να ξαναμπείτε ${till(until)}.`;
    this.show('out', { head, says: [ends, says, who && `Αν έγινε λάθος, γράψτε μας στο <a href="mailto:hello@tarifas.cab">hello@tarifas.cab</a> με τον κωδικό ${esc(who)}.`, kept && `<b>Σας κρατάμε τη θέση στην ουρά ως ${till(Date.now() + kept * 1000)}.</b> Πατήστε το κουμπί μόλις γυρίσετε.`], go: until || why === 'old' ? '' : kept ? 'Γύρισα' : why === 'elsewhere' ? 'Να συνεχίσω εδώ' : 'Ξανά στην πόλη', back: 'Αρχική σελίδα' });
  }
  /** They went on driving into others, and have no cab for a while (server/rams.ts). The button comes when that is over. next: for how many seconds it would be the next time. */
  parked(until, next) {
    const [head, says] = OUT.rammed, back = 'Αρχική σελίδα';
    this.show('out', { head, says: [says, `<b>Τις παίρνετε πίσω ${till(until)}.</b>${next ? ` Αν το ξανακάνετε, την επόμενη φορά θα είναι για ${spell(next)}.` : ''}`, 'Αν έγινε λάθος, γράψτε μας στο <a href="mailto:hello@tarifas.cab">hello@tarifas.cab</a>.'], back });
    this.free = setTimeout(() => this.show('out', { head: 'Πήρατε πίσω τις πινακίδες.', says: ['Καλό δρόμο.'], go: 'Ξανά στην πόλη', back }), Math.max(0, until - Date.now()) + 1000);
    this.free.unref?.(); // in a test
  }
  /** The other cabs, while somebody waits. */
  cabs(list) {
    if (this.e.dataset.look !== 'waiting') return;
    put(this.map, list.map(([, x, z]) => [x, z]), CITY.small);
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
