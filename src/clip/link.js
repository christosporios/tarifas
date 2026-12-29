// The button that gives a film a link: only when it is pressed does the film leave this device, to where its receipt has its page (lib/films.ts, app/r). Its driver can take it away again here.
import { address, copy } from '../ui/share.js';
import { DAYS } from './days.js';

const TOLD = 'Μια κούρσα με το ταξί μου.';
/** Why it is not there, by what the server says. */
const REFUSED = { 429: 'Φτάνουν τόσα για σήμερα. Στείλτε το ίδιο το βίντεο.', 410: 'Αυτό το βίντεο το κατεβάσαμε και δεν ξανανεβαίνει.' }, FAILED = 'Δεν ανέβηκε. Πατήστε ξανά ή στείλτε το ίδιο το βίντεο.';
const day = (t) => new Date(t).toLocaleDateString('el', { day: 'numeric', month: 'long', timeZone: 'Europe/Athens' });

/** Sends it off, and gives until when it stays. fetch does not say how much of it is gone already. */
function up(code, still, file, progress, signal) {
  return new Promise((ok, no) => {
    const x = new XMLHttpRequest();
    let whole = false; // then it is there whatever we do, and they have to be able to take it back
    x.open('PUT', `/r/${code}/film.mp4`);
    x.setRequestHeader('content-type', 'application/octet-stream');
    x.setRequestHeader('x-still', still?.size ?? 0);
    x.responseType = 'json';
    x.upload.onprogress = (e) => progress(e.loaded / e.total);
    x.onload = () => (x.status === 200 && x.response?.until ? ok(x.response.until) : no(Object.assign(new Error(`HTTP ${x.status}`), { status: x.status })));
    x.onerror = () => no(new Error('no line'));
    x.onabort = () => no(new DOMException('', 'AbortError'));
    x.upload.onload = () => (whole = true);
    signal.addEventListener('abort', () => whole || x.abort(), { once: true });
    x.send(new Blob([...(still ? [still] : []), file]));
  });
}

/** work: the film (work.js); its `link` is { code, mine, until } once it has one, with the voice that was in it then. card: the page. phone: whether there is a list of apps to give it to. slip: { ride, line }. mine: the switch for their own voice. */
export class Link {
  constructor({ work, card, note, phone, slip, mine }) {
    Object.assign(this, { work, card, note, phone, slip, mine, off: new AbortController(), wrong: '' });
    this.label = phone ? 'Στείλτε σύνδεσμο' : 'Αντιγραφή συνδέσμου';
  }
  /** What stands under the button. It is made here once the page has it. */
  sit(button, about) {
    Object.assign(this, { button, about, text: button.firstChild });
    this.tell();
  }
  close() {
    this.off.abort();
  }
  /** Says at all times who can see what. */
  tell() {
    const { about, work: { link }, mine, wrong } = this;
    const now = link && link.mine !== mine.checked ? `Στον σύνδεσμο είναι ακόμη το βίντεο ${link.mine ? 'με' : 'χωρίς'} τη φωνή σας. Πατήστε ξανά για να αλλάξει.` : link ? `Το βλέπει όποιος έχει τον σύνδεσμο, το πολύ ως ${day(link.until)}.` : `Ανεβαίνει${mine.checked ? ' με τη φωνή σας' : ''} στον διακομιστή μας και το βλέπει όποιος έχει τον σύνδεσμο, το πολύ ${DAYS} μέρες.`;
    about.replaceChildren(wrong || now);
    if (link) about.append(' ', Object.assign(document.createElement('button'), { type: 'button', textContent: 'Πάρτε το πίσω', onclick: () => this.back() }));
  }
  press = async () => {
    const { work, text, phone, label } = this, there = work.link?.mine === work.mine;
    text.textContent = label;
    if (!there && (!(await this.send()) || this.off.signal.aborted)) return;
    const url = `${location.origin}/r/${work.link.code}`, later = () => void (text.textContent = `Έτοιμος. ${phone ? 'Στείλτε' : 'Αντιγράψτε'} τον`); // the browser wants a tap for that, and theirs was too long ago
    if (!phone) return (await copy(url)) ? 'Αντιγράφηκε' : there ? (prompt('Ο σύνδεσμος:', url), '') : later();
    if (!there && navigator.userActivation && !navigator.userActivation.isActive) return later();
    try {
      await this.card.hand({ text: TOLD, url });
    } catch (e) {
      if (e.name === 'AbortError' || e.again) throw e;
      if (!there && e.name === 'NotAllowedError') return later();
      return (await copy(url)) ? 'Αντιγράφηκε' : (prompt('Ο σύνδεσμος:', url), '');
    }
  };
  /** The film goes up. Whether it is there. */
  async send() {
    const { work, button, text, card, mine, note, off: { signal } } = this, own = work.mine, { file, made } = work, from = performance.now();
    const says = (share) => ((text.textContent = `Ανεβαίνει, ${Math.floor(share * 99)}%`), button.style.setProperty('--done', `${share * 100}%`)), busy = (on) => ((button.disabled = mine.disabled = card.busy = on), button.classList.toggle('busy', on));
    this.wrong = '';
    busy(true), says(0);
    try {
      const code = work.link?.code ?? (await address(this.slip.ride, this.slip.line));
      signal.throwIfAborted();
      work.link = { code, mine: own, until: await up(code, await made.still, file, says, signal) };
      note('link', { ms: Math.round(performance.now() - from), mb: +(file.size / 1e6).toFixed(1) });
      return true;
    } catch (e) {
      if (e.name !== 'AbortError') this.wrong = REFUSED[e.status] || FAILED;
      note('link', { ms: Math.round(performance.now() - from), why: e.name === 'AbortError' ? 'shut' : e.message.slice(0, 100) });
      return false;
    } finally {
      busy(false);
      text.textContent = this.label;
      this.tell();
    }
  }
  async back() {
    const { work, note, about } = this;
    about.querySelector('button').disabled = true;
    const gone = await fetch(`/r/${work.link.code}/film.mp4`, { method: 'DELETE' }).then((r) => r.ok || r.status === 404, () => false);
    note('link', gone ? { gone: true } : { why: 'not gone' });
    this.wrong = gone ? 'Το βίντεο δεν είναι πια στον σύνδεσμο. Εκεί μένει μόνο η απόδειξη.' : 'Δεν έφυγε ακόμη. Δοκιμάστε ξανά.';
    if (gone) work.link = null;
    this.text.textContent = this.label;
    this.tell();
  }
}
