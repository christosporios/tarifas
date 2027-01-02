// Asking the passenger the way, without a pass: one press asks for the next turns, and holding the key or button down asks in Greek through the browser's own speech recognition, where there is one.
// Nothing of the sound or the words leaves the browser for our server.
import { bare } from './answers.js';

const HOLD = 240; // milliseconds: a quick tap asks at once without opening a microphone, holding opens the browser's ear
const LONGEST = 12_000; // milliseconds before a held question ends by itself

export const speech = () => globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition || null;

/** Which route question the driver's Greek words mean, or null. */
export function intent(words) {
  const t = bare(words);
  if (/ποσ(ο|η|α|εσ) (ακομα|μακρια|μενει|απεχ|χιλιομετρα|μετρα|ωρα|θελουμε)|αποστασ|ποσησ? ωρα|φτανουμε|κοντα ειμαστε|ειμαστε κοντα|μακρια ειναι|εχουμε ακομα/.test(t)) return 'far';
  if (/πα(με|ω) σωστα|σωστα πα(με|ω)|λαθοσ δρομο|καλα (παμε|πηγαιν)|παμε καλα|σωστο δρομο/.test(t)) return 'right';
  if (/που (πεφτει|βρισκεται|ειναι αυτ)|κοντα σε τι|ποια περιοχη/.test(t)) return 'place';
  if (/απο (που|ποιον)|στρι(β|ψ)|κατευθυν|δειξ.*δρομο|οδηγιεσ|ευθεια|δεξια|αριστερα|πωσ (παμε|παω|φταν)|χαθηκ|που να παω/.test(t)) return 'turn';
  if (/διευθυνσ|προορισμ|που (παμε|πηγαιν|πασ|θελ|θα|να σε|να σασ|ειπα|ειπε)|για που|ξανα|επαναλ|επαναλα|δεν (σασ |σε )?ακουσα/.test(t)) return 'again';
  return null;
}

/** Answers a spoken question with the passenger's recorded lines and route, or returns null if the words meant none. */
export function respond(fares, text) {
  if (!fares.ride || fares.state !== 'ride' || !text) return null;
  if (fares.answers.hears(text)) return 'answer';
  const kind = intent(text);
  if (!kind) return null;
  if (kind === 'again') return fares.repeat(), 'again';
  fares.hush = 0;
  fares.ask(kind);
  return kind;
}

const ERRORS = {
  'not-allowed': 'Δώστε άδεια μικροφώνου στον browser, ή πατήστε απλά το 3 για οδηγίες.',
  'service-not-allowed': 'Η φωνητική αναγνώριση είναι κλειστή στον browser. Πατήστε απλά το 3 για οδηγίες.',
  'audio-capture': 'Δεν βρέθηκε μικρόφωνο.',
  'no-speech': 'Δεν σας άκουσε. Κρατήστε για να μιλήσετε ή πατήστε απλά για οδηγίες.',
};

export class WayVoice {
  job = null;
  constructor(fares) {
    this.f = fares;
  }
  get available() {
    return this.f.state === 'ride' && !!this.f.ride && !this.f.talk?.busy;
  }
  current(job) {
    if (job !== this.job) return false;
    if (job.ride === this.f.ride && this.f.state === 'ride') return true;
    this.cancel();
    return false;
  }
  show(listening = false) {
    this.f.g.hud?.wayState?.(listening);
  }
  cancel() {
    const { job } = this;
    if (!job) return;
    this.job = null;
    clearTimeout(job.hold);
    clearTimeout(job.limit);
    clearTimeout(job.end);
    if (job.listening) this.f.g.sound?.listen?.(false);
    if (job.rec) {
      job.rec.onresult = job.rec.onerror = job.rec.onend = null;
      try { job.rec.abort(); } catch {}
    }
    this.show(false);
  }
  press() {
    if (this.job || !this.available) return;
    const Speech = speech();
    if (!Speech) return void this.f.ask('turn');
    const job = (this.job = { ride: this.f.ride, text: '', listening: false, rec: null });
    job.hold = setTimeout(() => this.listen(job, Speech), HOLD);
  }
  listen(job, Speech) {
    if (!this.current(job)) return;
    let rec;
    try {
      rec = new Speech();
    } catch {
      this.cancel();
      return void this.f.ask('turn');
    }
    job.rec = rec;
    job.listening = true;
    rec.lang = 'el-GR';
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    this.f.hold?.(true);
    this.f.g.sound?.listen?.(true);
    this.show(true);
    job.limit = setTimeout(() => this.release(), LONGEST);
    rec.onresult = (ev) => {
      if (!this.current(job)) return;
      let said = '';
      for (let i = 0; i < ev.results.length; i++) said += ev.results[i][0]?.transcript || '';
      job.text = said.trim();
    };
    rec.onerror = (ev) => {
      if (!this.current(job)) return;
      job.error = ev?.error || 'error';
    };
    rec.onend = () => this.finish(job);
    try {
      rec.start();
    } catch {
      this.cancel();
      this.f.ask('turn');
    }
  }
  release() {
    const { job } = this;
    if (!job) return;
    if (!job.listening) {
      const ok = this.current(job);
      this.cancel();
      if (ok) this.f.ask('turn');
      return;
    }
    if (job.stopping) return;
    job.stopping = true;
    clearTimeout(job.limit);
    try { job.rec.stop(); } catch { return void this.finish(job); }
    job.end = setTimeout(() => this.finish(job), 1200);
  }
  finish(job) {
    if (!this.current(job)) return;
    const { text, error } = job;
    this.cancel();
    if (text && respond(this.f, text)) return;
    const msg = ERRORS[error] || (text ? 'Ρωτήστε π.χ. «Πού στρίβω;», «Πάμε καλά;» ή «Πόσο ακόμα;».' : ERRORS['no-speech']);
    this.f.g.hud?.toast?.(msg, 4.5);
  }
}
