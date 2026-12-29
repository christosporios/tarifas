// The page with the film of a ride: made on the driver's own phone, while they watch. It stays there until they send it to somebody themselves, or ask for a link.
import { copy, lay } from '../ui/share.js';
import { TOUCH, sends } from '../ui/touch.js';
import { el } from '../ui/bits.js';
import { APPLE } from '../level.js';
import { UPLOAD, caption, signs } from './apps.js';
import { join, shoot } from './film.js';
import { Link } from './link.js';
import { mix } from './mix.js';
import { Road } from './plan.js';
import { workOn } from './work.js';

const LOOKS = `
.send.clip { background: #0b0d12; }
.send.clip > div { grid-template-columns: auto 290px; width: auto; }
.send.clip figure { height: min(78vh, 700px); aspect-ratio: 9 / 16; justify-self: center; background: #17181c; color: #fff; overflow: hidden; text-align: center; }
.send.clip :is(canvas, video) { width: 100%; height: 100%; object-fit: cover; }
.send.clip .own { display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; align-items: center; margin-bottom: 6px; padding: 11px 0; border-top: 1px solid rgba(27,26,23,.2); border-bottom: 1px solid rgba(27,26,23,.2); font-size: 15px; font-weight: 700; cursor: pointer; }
.send.clip .own small { font-size: 12.5px; font-weight: 500; }
.send.clip .own input { grid-area: 1 / 2 / 3 / 3; appearance: none; display: flex; align-items: center; padding: 0 3px; width: 46px; height: 27px; margin: 0; border-radius: 14px; background: #b9b3a2; cursor: pointer; transition: background .15s; }
.send.clip .own input::before { content: ''; width: 21px; height: 21px; border-radius: 50%; background: #fff; transition: translate .15s; }
.send.clip .own input:checked { background: var(--ink); }
.send.clip .own input:checked::before { translate: 19px 0; background: var(--cab); }
.send.clip .own input:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
.send.clip .do { grid-template-columns: 1fr 1fr; }
.send.clip .do > :not(.half) { grid-column: 1 / -1; }
.send.clip .do button { display: flex; align-items: center; gap: 9px; }
.send.clip .do button:first-of-type { font-variant-numeric: tabular-nums; }
.send.clip .do button.busy { color: var(--cab); background: linear-gradient(90deg, var(--ink) var(--done), #5f5c52 0); opacity: 1; }
.send.clip .do button span { flex: 1; }
.send.clip .do svg { flex: none; width: 21px; height: 21px; fill: currentColor; }
.send.clip .do .half { padding: 10px 12px; }
.send.clip .do .whose { margin: -2px 0 6px; font-size: 13px; line-height: 1.35; }
.send.clip .do .whose button { display: inline; min-height: 0; padding: 4px 0; box-shadow: none; background: none; color: inherit; font: inherit; font-weight: 800; text-decoration: underline; text-underline-offset: 2px; }
.send.clip .do .whose button:hover:not(:disabled) { background: none; color: #d8301a; }
@media (max-width: 720px) and (min-height: 521px) { .send.clip { padding: 10px; } .send.clip > div { width: min(420px, 100%); grid-template-columns: 1fr; gap: 12px; padding: 14px 16px 16px; } .send.clip figure { height: calc(100dvh - 470px); min-height: 140px; } }
@media (max-height: 520px) { .send.clip figure { height: calc(100dvh - 40px); } .send.clip .own { margin: 0; padding: 6px 0; } }
`;
const WRITTEN = 'Τώρα τα λόγια σας είναι μόνο γραμμένα.', HEARD = 'Ακούγεται ό,τι είπατε στον πελάτη.', SAVED = 'Κατέβηκε';
let looks;

/** set: the game's (main.js). clip: see arrive in fares.js. note(what, more) writes it down; what was said is never in it. slip: { ride, line }, for its link. paper: the page with the receipt. */
export async function page(set, clip, { note, slip, paper }) {
  looks ??= document.head.appendChild(Object.assign(document.createElement('style'), { textContent: LOOKS }));
  const work = workOn(set, clip, note, shoot), { film } = work, { hud, weather, car } = set;
  const phone = sends(new File([], 'tarifas.mp4', { type: 'video/mp4' })), url = { now: '' };
  const own = el('label', 'own', `<span>Να ακούγεται και η φωνή σας</span><small>${WRITTEN}</small><input type="checkbox" role="switch">`), mine = own.querySelector('input'), link = new Link({ work, note, phone, slip, mine });
  let awake = null, turn = 0, shut = false;
  const text = caption(clip.paper.story?.el);
  const share = async () => {
    void copy(text);
    await card.hand({ files: [work.file], ...(!APPLE && { text }) }); // iPhones forget the film when there are words with it (WebKit 251500)
  };
  let saved = null; // the film that they have on their disk already
  const save = async () => {
    await copy(text);
    if (saved !== work.file) Object.assign(document.createElement('a'), { href: url.now, download: 'tarifas.mp4' }).click();
    saved = work.file;
  };
  const take = (to) => async () => {
    await save();
    const there = open(UPLOAD[to], '_blank');
    if (!there) return SAVED; // the browser let no window through: they still have all they need
    there.opener = null;
  };
  const card = lay(hud, {
    head: clip.lines ? 'Η κουβέντα σας' : 'Η κούρσα σας', says: `Φτιάχτηκε στ${TOUCH ? 'ο κινητό' : 'ον υπολογιστή'} σας και μένει εκεί, ώσπου να το στείλετε. Μαζί με το βίντεο αντιγράφεται και η λεζάντα: κάντε επικόλληση.`, alt: '', shape: '9 / 16',
    todo: [
      ...(phone
        ? [['Στείλτε το', share, 'clip', { signs: signs('instagram', 'tiktok', 'whatsapp') }], [link.label, link.press, 'clip link']]
        : [['Κατεβάστε το', async () => ((saved = null), await save(), SAVED), 'clip saved'], ['TikTok', take('tiktok'), 'clip tiktok', { signs: signs('tiktok'), half: true }], ['Instagram', take('instagram'), 'clip instagram', { signs: signs('instagram'), half: true }], [link.label, link.press, 'clip link']]),
      ['Μόνο την απόδειξη', async () => (card.close('paper'), void paper()), 'paper'],
    ],
  }, (what, more) => more !== 'paper' && note(what, more)); // that is counted there
  card.e.classList.add('clip');
  card.ready('paper');
  const ways = [...card.box.querySelectorAll('button')].slice(0, -1), [send] = ways, name = send.firstChild, label = name.textContent, about = el('p', 'whose');
  if (clip.lines) send.before(own); // nobody's voice but the passenger's is in the others
  ways.at(-1).after(about);
  card.onClose = (by) => {
    shut = true;
    link.close();
    work.close(by);
    URL.revokeObjectURL(url.now);
    awake?.release().catch(() => {});
  };
  /** The sound may be another one, and the pictures stay. */
  const finish = async () => {
    const { made } = work, mark = ++turn;
    if (!work.file || work.mine !== mine.checked) {
      const own = mine.checked, sound = await mix(film, new Road(clip.road), { mine: own, rain: weather.rain, wet: weather.wet, tune: car.tune }), file = await join(made.packets, sound, made.config.codec.startsWith('avc') ? 'avc' : 'vp9');
      if (shut || mark !== turn) return;
      Object.assign(work, { file, mine: own });
    }
    URL.revokeObjectURL(url.now);
    const old = card.figure.querySelector('video'), at = old?.currentTime || 0, v = Object.assign(document.createElement('video'), { src: (url.now = URL.createObjectURL(work.file)), controls: true, loop: true, playsInline: true, currentTime: at });
    card.figure.replaceChildren(v);
    v.play().catch(() => {}); // without a fresh tap a phone may want one
    name.textContent = label;
    for (const b of ways) b.disabled = false;
  };
  const says = () => (own.querySelector('small').textContent = mine.checked ? HEARD : WRITTEN);
  mine.checked = work.mine; // as they had it
  says();
  link.card = card;
  link.sit(ways.at(-1), about);
  mine.onchange = () => {
    says();
    link.wrong = '';
    link.tell();
    note('own voice', mine.checked);
    if (!work.made) return void (work.mine = mine.checked);
    for (const b of ways) b.disabled = true; // nobody sends the other one by mistake
    finish().catch(broken);
  };
  const broken = (e) => {
    if (shut) return;
    busy(false);
    console.warn('[clip]', e);
    note('clip', { why: `${e.name}: ${e.message}`.slice(0, 200), at: work.made ? 'sound' : 'pictures', of: clip.lines ? 'talk' : 'ride' });
    name.textContent = label;
    card.fail('Το φιλμ κάηκε. Σας μένει η απόδειξη.');
  };
  const done = (share) => ((name.textContent = `Φτιάχνεται, ${Math.floor(share * 99)}%`), send.style.setProperty('--done', `${share * 100}%`)), show = (what) => card.figure.replaceChildren(what);
  const busy = (on) => ((card.busy = on), send.classList.toggle('busy', on));
  done(0);
  show(el('span', '', 'Εμφανίζεται…'));
  busy(!work.made);
  const ready = work.open({ done, show });
  void navigator.wakeLock?.request('screen').then((lock) => (shut ? lock.release() : (awake = lock)), () => {}); // nobody touches the phone meanwhile
  try {
    const made = await ready;
    if (shut) return;
    const from = performance.now();
    await finish();
    busy(false);
    if (shut || work.told) return;
    work.told = true;
    note('clip', { of: clip.lines ? 'talk' : 'ride', ms: made.ms, first: work.first, sound: Math.round(performance.now() - from), secs: +film.secs.toFixed(1), pictures: made.pictures, size: `${made.config.width}x${made.config.height}`, fine: made.fine, each: made.each, waited: made.waited, rests: work.rests, mb: +(work.file.size / 1e6).toFixed(1), codec: made.config.codec, ...(made.bare && { bare: true }) });
  } catch (e) {
    broken(e);
  }
}
