// The page «Τα νέα» of the menu: on the first page, and over the street without leaving it (options.js, game/shop.js). /nea has all of them, app/(text)/nea.
import { esc } from './bits.js';
import { likeButton } from './like.js';

const LAST = 8; // as many as the server sends, app/updates/route.ts
const PAGE = '<div class="page"><h2>Τα νέα</h2><div></div><p class="small" hidden><a href="/nea" target="_blank">Όλα τα νέα</a></p></div>';

/** sheets: where it opens (sheet.js), out of the button `from`. onRead(ids): they are there to be read. back: whoever has been away sees first what is new since then, under a line of its own, and below it what is older: { at, from }, as lib/since.ts has it. */
export function news(sheets, from, onRead, back) {
  const e = sheets.show('news', from, PAGE);
  void fill(e, onRead, back);
  return e;
}
async function fill(e, onRead, back) {
  const list = await fetch(`/updates${back ? `?since=${back.at}` : ''}`).then((r) => r.json()).catch(() => null), into = e.querySelector('.page > div');
  into.innerHTML = list?.map((u) => `<article${u.pinned ? ' class="pinned"><b>Καρφιτσωμένο</b' : ''}><time>${u.day}</time><h3>${esc(u.title)}</h3>${u.html}</article>`).join('') || '<p>Δεν ήρθαν. Ξαναδοκιμάστε σε λίγο.</p>';
  list?.forEach((u, i) => u.id && into.children[i].append(likeButton(u)));
  if (list && back) {
    const items = [...into.children], old = list.findIndex((u) => u.at <= back.at), line = (text) => Object.assign(document.createElement('p'), { className: 'line', textContent: text });
    if (old) items[0].before(line(`Νέα ${back.from}`)), items[old]?.before(line('Παλιότερα'));
  }
  for (const a of into.querySelectorAll('a')) a.target = '_blank'; // nobody leaves a page that is still loading, or a ride
  into.nextSibling.hidden = !(list?.length >= LAST);
  if (list && e.isConnected) onRead?.(list.map((u) => u.id));
}
