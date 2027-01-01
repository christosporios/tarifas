// Paying on a page of ours, over whatever is open: the menu, the queue or the street. The form on it is Stripe's, and only Stripe sees what is typed into it.
// Whatever keeps it from coming up, Stripe's own page is there in its place, as it always was. Only downloaded when somebody pays.
import { esc } from './bits.js';
import { another, went } from './another.js';
import { fetchPass, go, leave, start, till as until } from './pay.js';
import { secret } from './secret.js';
import { fill, leave as small, whole } from './whole.js';

const FROM = 'https://js.stripe.com/endive/stripe.js'; // it has to come from there
const LATE = 8e3, SLOW = 12e3, UP = 160; // milliseconds without a word from there, and they go to Stripe's page. The same without a form, and we say what else there is. Pixels: lower than that it is none, but its empty frame is as high at once. The form in it makes it as high as it needs, often before the whole frame has loaded
const AGAIN = [0, 1500, 3000, 6000], ONCE = [0, 4000]; // milliseconds before each time we ask for what they have paid for, and when they have closed the page

const LOOKS = `
.sheet.till { --edge: min(100vw, 600px); background: #fffdf4; color: var(--ink); clip-path: polygon(0 0, var(--edge) 0, var(--edge) 100%, 0 100%); }
.touch .sheet.till { --edge: 100vw; }
.sheet.till > :not(.back) { width: var(--edge); }
.sheet.till .page { --out: var(--in); padding-bottom: max(26px, env(safe-area-inset-bottom)); }
.sheet.till h2 { max-width: 560px; color: var(--red); }
.sheet.till .page > * { max-width: 560px; margin-inline: auto; }
.sheet.till .form { margin-top: 16px; }
.sheet.till .form iframe { display: block; }
.sheet.till .page > [role=status]:empty { display: none; }
.sheet.till .page > .else { margin-top: 18px; font-size: 13.5px; }
.till .else button { padding: 8px 0; border: 0; background: none; color: inherit; font: 700 13.5px var(--text); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.till .secret { column-gap: 14px; margin-top: 20px; padding: 14px 18px 15px; background: var(--cab); font-size: 14px; font-weight: 600; }
.till .secret strong { font-size: 30px; }
.till .another { margin-top: 10px; }
.till .went:empty { display: none; }
.till .went p { margin: 0; font-size: 14.5px; overflow-wrap: anywhere; }
.till .went .eye { height: auto; padding: 6px 4px; border: 0; font-size: 13px; text-decoration: underline; text-underline-offset: 3px; }
.till .meant { display: grid; gap: 10px; margin-top: 8px; padding: 14px 18px 15px; border: 2px solid var(--red); }
.till .meant p:first-child { font-size: 17px; font-weight: 800; }
.till .meant .yes[hidden] { display: none; }
.till .on { display: block; width: 100%; min-height: 60px; margin-top: 22px; border: 0; background: var(--ink); color: var(--cab); font: 900 22px var(--text); letter-spacing: -.02em; cursor: pointer; }
.till .on:hover { background: var(--red); color: #fff; }
`;
let looks, script;

const stripe = () => (script ??= new Promise((ok, no) => {
  const e = Object.assign(document.createElement('script'), { src: FROM }), bad = (why) => (clearTimeout(late), e.remove(), no(new Error(why)));
  const late = setTimeout(bad, LATE, 'late'); // some networks neither let it through nor say no
  Object.assign(e, { onload: () => (window.Stripe ? (clearTimeout(late), ok(window.Stripe)) : bad('empty')), onerror: () => bad('blocked') });
  document.head.append(e);
}).catch((e) => ((script = null), Promise.reject(e))));

/** what: as in pay.js. from: the button it grows out of. on: what the button says that leads back. then(can): what comes next for whoever has a pass now, however they close the page. The screen is filled again only after it, because it may ask for something.
    note(is, more): writes down how far they have come. paid(): the pass is in this browser, and gets what the server says of it now, or nothing if it does not answer. late(): the same, but the page was closed by then.
    Resolves when it is over: to nothing, or to why nobody can pay. */
export async function till(what, from, sheets, { on = 'Εντάξει', then, note, paid, late }) {
  const was = sheets.e, here = () => sheets.e === was;
  const [at, Stripe] = await Promise.all([start(what, true), stripe().catch((e) => note('blocked', { why: e.message }))]);
  if (!here()) return ''; // they have not waited for it
  if (at.wrong) return at.wrong;
  if (at.url) return note('away'), go(at.url), new Promise(() => {});
  if (!Stripe) return leave(what, here);

  looks ??= document.head.appendChild(Object.assign(document.createElement('style'), { textContent: LOOKS }));
  const e = sheets.show('till', from, '<div class="page"><h2>Πληρωμή</h2><p role="status">Ανοίγει…</p><div class="form"></div><p class="else">Δεν ανοίγει, ή κάτι δεν πάει καλά; <button>Πληρώστε στη σελίδα της Stripe</button></p></div>');
  const [page, form, says, other] = ['.page', '.form', '[role=status]', '.else button'].map((s) => e.querySelector(s)), began = performance.now(), secs = () => Math.round((performance.now() - began) / 100) / 10;
  const wide = whole(); // a phone's keyboard and the bank's own page need the screen as it is, and on a computer they want to see whose page asks for their card
  void small();
  let form_, loaded = false, empty = 0, px = 0, up = false, done = false, open = true, has;
  note('open');
  const drop = () => (form_?.destroy(), (form_ = null));
  const slow = setTimeout(() => (note('slow'), (says.textContent = 'Αργεί να ανοίξει. Μπορείτε να πληρώσετε και στη σελίδα της Stripe.')), SLOW);
  const look = () => {
    px = form.offsetHeight || px;
    if (px >= UP) empty ||= px;
    if (up || px < UP || (!loaded && px === empty)) return;
    up = true;
    clearTimeout(slow);
    says.textContent = '';
    note('ready', { secs: secs(), px });
  };
  const tall = new ResizeObserver(look);
  tall.observe(form);
  form.addEventListener('load', ({ target }) => ((loaded ||= /^https:/.test(target.src)), look()), true); // the frame that Stripe puts there. It does not bubble
  const away = async () => {
    note('away', { ready: up });
    other.disabled = true;
    says.textContent = 'Ανοίγει η σελίδα της Stripe…';
    says.textContent = await leave(what, () => open);
    other.disabled = false;
  };
  other.onclick = away;

  /** The pass they have paid for, if Stripe has the money. is, says: how that went, can: what the server says of them now, once it knows of the pass. */
  const fetched = async (tries) => {
    let got, can;
    for (const wait of tries) {
      await new Promise((ok) => setTimeout(ok, wait));
      if (got?.is !== 'ok') got = await fetchPass(at.id);
      if (got.is === 'ok' && (can = await paid())?.paid) return { ...got, can };
      if (!/^(ok|wait|failed)$/.test(got.is)) break;
    }
    return got;
  };
  /** Stripe has the money: now the pass. */
  const complete = async () => {
    if (done) return;
    done = true;
    note('paid', { secs: secs(), px });
    clearTimeout(slow), tall.disconnect(), drop();
    page.innerHTML = '<h2>Πληρώθηκε.</h2><p role="status">Μια στιγμή, βγαίνει το πάσο σας…</p>';
    const { is, says, can } = await fetched(AGAIN), { until: all, talk, code, mail } = can?.paid || {}, end = talk || all; // talk: a code that only leads past the queue comes after it
    note('pass', { is: is === 'ok' && !can ? 'unread' : is });
    if (!open) return can && late?.(can);
    has = can;
    page.innerHTML = `<h2>Πληρώθηκε.</h2><p role="status">${can ? `Το πάσο είναι δικό σας${end ? `, ως ${until(end)}` : ''}.` : esc(says || 'Το πάσο είναι δικό σας, αλλά η σύνδεση κόπηκε. Ανανεώστε τη σελίδα.')}</p>
      ${code ? '<p>Για άλλη συσκευή έχετε έναν κωδικό. Σας έρχεται και με email, και τον βρίσκετε πάντα στην αρχική σελίδα.</p>' : ''}<button class="on">${esc(can ? on : 'Πίσω')}</button>`;
    if (code) page.querySelector('.on').before(secret(code, 'Πάσο για άλλη συσκευή'), ...(mail ? [went(at.id), another()] : []));
    page.querySelector('.on').onclick = () => sheets.back();
  };

  return new Promise((over) => {
    sheets.gone = async () => {
      open = false;
      clearTimeout(slow), tall.disconnect(), drop();
      over('');
      if (has) await then?.(has);
      if (wide) void fill();
      if (done) return;
      note('closed', { ready: up, secs: secs(), px });
      const { can } = px < UP ? {} : await fetched(ONCE);
      if (can) late?.(can); // paid, and the word of it got lost
    };
    Promise.resolve().then(() => Stripe(at.key).createEmbeddedCheckoutPage({ fetchClientSecret: async () => at.secret, onComplete: complete })).then((f) => {
      form_ = f;
      open ? f.mount(form) : drop();
    }).catch((err) => (note('failed', { why: String(err?.message || err).slice(0, 200) }), open && away()));
  });
}
