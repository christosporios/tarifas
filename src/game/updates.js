// What is new in the game (lib/updates.ts), said once to whoever is in the city, in one line and at once, whatever they are doing: it may be that we close in five minutes.
// The city server tells every page the moment it goes out, and again whoever comes in later (licence.js). In the queue it stands on the black screen (ui/door.js).
// What is for one city only (city) comes just to those whom it concerns, and is said by itself: behind something newer for everybody nobody would hear of it.
import { till } from '../ui/pay.js';

export const SHOWN = 20, BRIEF = 10; // seconds that it stays over the street, and on a phone held sideways, where it hides much of it
/** Whether this is one. */
const low = () => !!globalThis.matchMedia?.('(orientation: landscape) and (max-height: 430px) and (pointer: coarse)').matches;
const STORE = 'tarifas-updates', READ = 'tarifas-read', KEPT = 20;
/** What this browser has under it. Null: nothing. */
const had = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)).map(String);
  } catch {
    return null;
  }
};
/** The same with these before it. */
const put = (key, ids, was) => {
  const all = [...new Set([...ids, ...(was || [])])].slice(0, KEPT);
  try {
    localStorage.setItem(key, JSON.stringify(all));
  } catch {}
  return all;
};
/** Where one reads all about it. /nea shows what is for one city only to those who have driven there, or who ask for it. */
export const pageOf = ({ id, city, page }) => page || `/nea${city ? `?city=${city}` : ''}#${id}`;

const COUNT = ['Ένας φίλος σας μετράει. Άλλοι δύο και παίρνετε πάσο.', 'Δύο φίλοι σας μετράνε. Άλλος ένας και παίρνετε πάσο.', 'Οδήγησαν και οι τρεις φίλοι σας. Το πάσο έρχεται τις επόμενες μέρες.'];
/** What has become of the friends whom this driver has sent, as news() in lib/friends.ts has it. counted: so many count. pass: it is theirs, for so many hours: 24, or 72 if it was earned before 28 December 2026. All three and no pass: those of the day are gone. */
export const brought = ({ counted, pass, hours }) => ({ id: pass ? 'friends' : 'friend', title: pass ? `Οδήγησαν και οι τρεις φίλοι σας. Έχετε πάσο για ${hours > 24 ? '3 μέρες' : '24 ώρες'}.` : COUNT[Math.min(counted, COUNT.length) - 1], page: '/filoi' });

/** What a driver reads who was given a pass from /admin (hand() in lib/gift.ts), or null. can: what the server says of them now. */
export const given = ({ gift, paid, think }) => (gift && paid ? { id: 'gift', title: `Δώρο από τον Χρήστο: έχετε πάσο ως ${till(paid.until)}.${think ? ' Οι πελάτες σάς απαντούν.' : ''}`, page: '/odigos' } : null);
/** A passenger has left them two hours (rare.js), which begin when they talk. */
export const LEFT = { id: 'rider', title: 'Ο Χρήστος σας άφησε 2 ώρες πάσο. Μιλήστε στον επόμενο πελάτη και αρχίζουν.', page: '/odigos', big: true };
/** Those two hours are over (talk.js). price: of the least that goes on. sells: a press opens the page about the pass, here over the street. */
export const keeps = (price) => ({ id: 'rider-over', title: `Σας άρεσε η κουβέντα; Συνεχίστε την με πάσο, από ${price}. Πληρώνετε μία φορά, δεν είναι συνδρομή.`, sells: true });
/** The server says at every report that there is such a gift, until we say that it was read. ready(): nobody is in the middle of a word. look(): what the server says of them now, which starts it, or null if nobody answers. tell: shows it. read: says so. Whoever has read it already only says so again. */
export function gifts({ ready, look, tell, read, wait = (ms) => new Promise((ok) => setTimeout(ok, ms)) }) {
  let busy = false, told = false;
  return async () => {
    if (told) return read();
    if (busy) return;
    busy = true;
    try {
      while (!ready()) await wait(300);
      const what = given((await look()) || {});
      if (what) (told = true), tell(what), read();
    } finally {
      busy = false;
    }
  };
}

export class Updates {
  /** show(what): the line over the street, or null. known: they have driven before. age(): for how many milliseconds the page has been open. */
  constructor(record, show, known, age = () => Date.now() - performance.timeOrigin) {
    Object.assign(this, { record, show, age, list: [], on: null, own: null, left: 0, had: had(READ) || [] }); // had: those that they have read
    this.seen = had(STORE) || (known ? [] : null); // to somebody new nothing is new
  }
  /** list: the last one first. ago: milliseconds since it went out. reload: a page that was open before that does not have it yet, which is `late`. */
  hear(list) {
    const age = this.age();
    this.list = list.map((u) => ({ ...u, late: u.reload && u.ago < age }));
    if (!this.seen) {
      const old = this.list.filter((u) => u.ago > age);
      this.keep(old), this.read(old.map((u) => u.id));
    }
    if (this.on && !this.on.page && !this.on.sells && !list.some((u) => u.id === this.on.id)) this.hide(); // it was taken back
  }
  /** Something that is for this driver alone, in the same place and before all others: { id, title, page }. page: where they read about it. */
  tell(what) {
    this.own = what;
  }
  /** What they have not been told yet: of several the last one is named, and the page about them has the others. Those for one city are several of their own. */
  get next() {
    return this.list.find((u) => !this.seen.includes(u.id));
  }
  /** Every frame in which the street is there to be seen. A newer one takes the place of the one before, an older one waits until that has gone. */
  update(dt, { map }) {
    if (map.open) return; // it lies over it
    if (this.own) return void (this.say(this.own), (this.own = null));
    const { next, on, list } = this;
    if (!next || (on && list.indexOf(next) > list.findIndex((u) => u.id === on.id))) return void (on && (this.left -= dt) <= 0 && this.hide());
    const all = list.filter((u) => u.city === next.city);
    this.keep(all);
    this.say({ ...next, late: all.some((u) => u.late) });
  }
  say(what) {
    this.on = what;
    this.left = low() && !what.late && !what.big && !what.sells ? BRIEF : SHOWN;
    this.show(what);
    this.record.note('update', { id: what.id, ...(what.late && { late: true }) });
  }
  /** Whether the last one for everybody still waits to be read: the menu says so. */
  get unread() {
    const last = this.list.find((u) => !u.city);
    return !!last && !this.had.includes(last.id);
  }
  /** They have the page open that has these. */
  read(ids) {
    this.had = put(READ, ids, this.had);
  }
  /** They have pressed it. */
  open() {
    if (!this.on) return;
    if (!this.on.page && !this.on.sells) this.read(this.list.map((u) => u.id)); // where that leads has all of them
    this.record.note('update', { id: this.on.id, ...(this.on.late && { late: true }), opened: true });
    this.hide();
  }
  hide() {
    this.on = null;
    this.show(null);
  }
  /** Nobody hears of these again. */
  keep(list) {
    this.seen = put(STORE, list.map((u) => u.id), this.seen);
  }
}
