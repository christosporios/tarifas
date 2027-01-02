import { RULES, TIMES } from '../game/patrol.js';
import { el, esc, euro } from './bits.js';

const balance = n => n < 0 ? 'Χρέος ' + euro(-n) : 'Ταμείο ' + euro(n);
const reason = t => RULES[t.rule].label + (t.rule === 'speed' ? ' · ' + esc(t.kmh) + ' / ' + esc(t.limit) + ' km/h' : '');
const titles = { order: 'Σήμα στάσης', chase: 'Καταδίωξη', brake: 'Αναγκαστική στάση', ticket: 'Βεβαίωση παράβασης' };

export class PatrolDisplay {
  constructor(patrol, hud) {
    this.p = patrol;
    this.free = patrol.practice;
    this.name = 'Τροχαία και κλήσεις';
    const root = this.root = el('div', 'patrol');
    this.sign = el('div', 'speed-limit');
    this.notice = el('div', 'police-notice');
    this.notice.setAttribute('role', 'status');
    this.notice.setAttribute('aria-live', 'polite');
    root.append(this.sign, this.notice);
    root.hidden = true;
    hud.kb.append(root);
    this.cash = el('div', 'drive-wallet');
    this.cash.hidden = true;
    hud.kb.append(this.cash);
  }

  update(car, paused) {
    const { p, root, sign, notice } = this;
    const { phase, account, limit } = p;
    this.cash.hidden = paused || phase === 'ticket' || (!this.free && account.money >= 0);
    if (this.money !== account.money) {
      this.money = account.money;
      this.cash.textContent = balance(this.money);
      this.cash.classList.toggle('owed', this.money < 0);
    }
    root.hidden = paused || (!phase && !limit);
    if (root.hidden) return;
    if (this.limit !== limit) {
      this.limit = limit;
      sign.textContent = String(limit);
      sign.setAttribute('aria-label', 'Όριο ' + limit + ' χιλιόμετρα την ώρα');
    }
    sign.hidden = !!phase || !limit;
    sign.classList.toggle('over', 3.6 * Math.abs(car.v) > limit);
    notice.hidden = !phase;
    if (!phase) { this.key = ''; return; }
    const key = phase + (p.still && !p.holds ? '-waiting' : '');
    if (this.key !== key) {
      this.key = key;
      const t = p.pending || p.last;
      let text;
      if (phase === 'ticket') {
        text = `<div class="police-price"><b>Πρόστιμο</b><b>${euro(t.fine)}</b></div>
          <div class="police-price"><span>Πληρώθηκαν</span><span>${euro(t.paid)}</span></div>
          <strong class="${t.balance < 0 ? 'owed' : ''}">${balance(t.balance)}</strong>`;
      } else if (phase === 'brake') text = 'Η Τροχαία ακινητοποιεί το ταξί.';
      else if (p.still) text = 'Κρατήστε το ταξί σταματημένο.';
      else if (phase === 'order') text = 'Πατήστε φρένο πριν αρχίσει η καταδίωξη.';
      else text = 'Πατήστε φρένο. Ακολουθεί αναγκαστική στάση.';
      notice.className = 'police-notice ' + phase;
      notice.innerHTML = `<header><span>ΤΡΟΧΑΙΑ</span><b aria-hidden="true"></b></header>
        <h3>${titles[phase]}</h3><div>${reason(t)}</div>
        ${t.refusal ? '<div>Αγνόηση σήματος · +' + euro(RULES.refusal.fine) + '</div>' : ''}
        <section>${text}</section><i aria-hidden="true"></i>`;
      this.timer = notice.querySelector('header b');
      this.bar = notice.querySelector('i');
    }
    const remaining = Math.ceil(p.left);
    const label = phase === 'ticket' ? 'Αναχώρηση σε ' : '';
    const time = remaining ? label + remaining + '″' : '';
    if (this.timer.textContent !== time) this.timer.textContent = time;
    this.bar.style.transform = 'scaleX(' + (p.left / (TIMES[phase] || 1)) + ')';
  }

  parts = () => {
    const { account, pending } = this.p;
    const list = account.road.tickets || [];
    return [el('div', 'traffic-log', `
      <div class="police-price"><span>${this.free ? 'Ελεύθερη οδήγηση' : 'Βάρδια'}</span><b class="${account.money < 0 ? 'owed' : ''}">${balance(account.money)}</b></div>
      <p>${this.free ? 'Ξεχωριστό ταμείο. Κερδίζετε 5 € ανά 500 μ. οδήγησης εντός ορίου, εκτός καταδίωξης. Απομένουν ' + Math.ceil(500 - account.metres) + ' μ.' : 'Οι εισπράξεις κάθε κούρσας μειώνουν πρώτα το χρέος. Το χρέος παραμένει και σε νέα βάρδια.'}</p>
      ${pending ? '<p class="owed">Έλεγχος σε εξέλιξη · ' + reason(pending) + '</p>' : ''}
      <h3>Σήμα στάσης</h3>
      <p>Πατήστε φρένο και μείνετε ακίνητοι για 1 δευτερόλεπτο. Έχετε ${TIMES.order}″ πριν ξεκινήσει η καταδίωξη. Αν συνεχίσετε για άλλα ${TIMES.chase}″, το περιπολικό θα σας σταματήσει υποχρεωτικά.</p>
      <h3>Πρόστιμα παιχνιδιού</h3>
      ${Object.values(RULES).map(r => '<div class="police-price"><span>' + r.label + '</span><b>' + euro(r.fine) + '</b></div>').join('')}
      <p>Μία κλήση ανά έλεγχο. Η αγνόηση σήματος προστίθεται στο αρχικό πρόστιμο. Το ποσό που δεν καλύπτει το ταμείο σας γίνεται χρέος.</p>
      <h3>Τελευταίες κλήσεις</h3>
      ${list.length ? list.map(t => `<article><div class="police-price"><b>${reason(t)}</b><b>${euro(t.fine)}</b></div>
        ${t.street ? esc(t.street) + ' · ' : ''}${t.forced ? 'Αναγκαστική στάση' : t.refusal ? 'Στάση στην καταδίωξη' : 'Άμεση στάση'}
        <p>Πληρωμή ${euro(t.paid)} · Νέο χρέος ${euro(t.fine - t.paid)}</p></article>`).join('') : '<p>Καμία κλήση μέχρι τώρα.</p>'}
    `)];
  };
}
