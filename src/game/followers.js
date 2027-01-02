// A streamer picks up those who watch: followers who have come by the link in the chat, one of them at a time: whom they press in the list, or by lot. Only fetched for whoever an admin has approved (lib/riders.ts), with its texts and its looks.
// The follower chooses where to, stands at the kerb a little further on, and is a passenger like any other, but for the voice, which is their own and live. When they are there they say themselves what they leave as a tip. It asks nothing of the AI, and nothing of it counts for the rank, the stars or the leaderboard.
import { CITY } from '#here';
import { PARTS } from '../cities/parts.js';
import { bare, cap, el, esc } from '../ui/bits.js';
import { Coder } from './adpcm.js';
import { NOTHING } from './aloud.js';
import { SIGHTS } from './doors.js';
import { folk } from '../actors/people.js';
import { PAYS, STARS } from './riders.js';
import { here } from './room.js';
import { Voice } from './voice.js';
import { most } from './tip.js';

const ASKS = 4000, SOON = 1000; // milliseconds between two looks at the list, and while somebody has been asked whether they come
const PLACES = 5, FAR = [1500, 4000], WIDER = [1000, 7000]; // how many places they choose from, and how far away those are, in metres as the crow flies
const AHEAD = [[60, 150], [60, 220]], AROUND = [60, 300], LOST = 260; // metres: where they stand, if there is a pavement, or else anywhere near; and how far off they are found a new place
const TAP = 450, TAIL = 150, KEPT = 10, SLOW = 12_000; // milliseconds: whoever lets go sooner has said nothing, and the last syllable; pieces kept until the city has answered; bytes waiting for the line from which on the finer copy stays here
const FOUND = 'tarifas-followers-menu'; // they have been told where it is
const OK = 'tarifas-followers'; // they have read that it is recorded
const OVER = { left: 'κατέβηκε', rules: 'έχασε τη θέση του για όσα είπε', lost: 'έχασε τη σύνδεση', off: 'δεν μπορεί να συνεχίσει: οι κούρσες με followers έκλεισαν' };
const NO = { live: 'Η λίστα ανοίγει μόνο όσο είστε live στο Twitch', over: 'Δεν είστε πια live, και η λίστα έκλεισε' };
const LOOKS = `
.folk { position: absolute; left: 22px; top: 62px; width: 270px; display: grid; gap: 8px; font: 600 15px/1.35 var(--game); color: #fff; pointer-events: none; }
.folk[hidden], .folk [hidden] { display: none !important; }
:not(.playing) > .folk { visibility: hidden; }
.playing:has(.map.on) > .folk { visibility: hidden; }
.folk > div { padding: 12px 14px; border-radius: 5px; background: var(--panel); display: grid; gap: 7px; }
.folk h3 { margin: 0; color: #ffc400; font-size: 14px; font-weight: 700; }
.folk strong { font-size: 24px; line-height: 1.1; font-weight: 800; overflow-wrap: anywhere; }
.folk p { margin: 0; }
.folk button { font: inherit; font-weight: 750; min-height: 40px; padding: 8px 13px; border: 0; border-radius: 4px; background: rgba(255,255,255,.14); color: #fff; cursor: pointer; pointer-events: auto; touch-action: none; user-select: none; -webkit-user-select: none; }
.folk .go { background: #ffc400; color: #16150f; }
.folk .in { padding: 0; background: none; }
.folk .acts { display: grid; gap: 7px; }
.folk .in button { display: flex; align-items: center; gap: 10px; min-height: 46px; }
.folk .in button kbd { font: inherit; padding: 0 7px; border-radius: 3px; background: rgba(0,0,0,.2); }
.folk .ban button { background: #c8261b; }
.folk .out { background: #c8261b; }
.folk .say { background: #ffc400; color: #16150f; }
.folk .say[data-on] { background: #fff; box-shadow: 0 0 0 3px #c8261b; }
.folk .who { display: flex; justify-content: flex-start; text-align: left; align-items: center; gap: 9px; padding: 8px 13px; border-radius: 4px; background: var(--panel); font-weight: 750; overflow-wrap: anywhere; }
.folk .who::before { content: ''; flex: none; width: 10px; height: 10px; border-radius: 50%; background: #6d7480; }
.folk .who[data-on] { background: #ffc400; color: #16150f; }
.folk .who[data-on]::before { background: #c8261b; }
.folk .in .tip { padding: 10px 13px; border-radius: 4px; background: var(--panel); }
.folk .in .tip strong { display: block; color: #ffc400; font-variant-numeric: tabular-nums; }
.playing:has(.job.on) > .folk { top: 158px; }
.touch .folk { left: 14px; top: 46px; width: 210px; font-size: 14px; }
.touch .folk strong { font-size: 19px; }
.touch .folk kbd { display: none; }
.touch .playing:has(.job.on) > .folk { top: 104px; }
.touch .folk .in .tip:not([hidden]) { display: flex; justify-content: space-between; align-items: baseline; }
.touch .folk .acts { position: fixed; right: max(16px, env(safe-area-inset-right)); bottom: 138px; gap: 10px; } /* where one talks to everybody else: over the gas, and off the wheel and the wireless */
.touch .folk .acts button { min-height: 48px; }
.touch .playing:has(.folk .in:not([hidden])) .talkbar { visibility: hidden; }
.folks { display: grid; gap: 14px; }
.folks [hidden] { display: none !important; }
.folks p, .folks h3 { margin: 0; font: 500 16px/1.42 var(--game); text-wrap: pretty; }
.folks .says { padding: 11px 14px; background: #c8261b; color: #fff; font-weight: 700; }
.folks button { min-height: 48px; padding: 10px 18px; border: 0; border-radius: 0; background: rgba(243,238,224,.16); color: inherit; font: 800 16px/1.25 var(--game); cursor: pointer; }
.folks button:disabled { opacity: .45; cursor: default; }
.folks .go { background: #ffc400; color: #16150f; }
.folks .names { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 6px; }
.folks .names button { text-align: left; overflow-wrap: anywhere; }
.folks .rest { display: flex; flex-wrap: wrap; gap: 8px; }
.folks .rest button { overflow-wrap: anywhere; }
@media (hover: hover) { .folks button:not(.go):hover { background: rgba(243,238,224,.28); } }
@media (orientation: portrait) { .touch .folk, .touch .playing:has(.job.on) > .folk { top: 300px; } .touch .folk .acts { bottom: 190px; } .touch .playing:has(.job.on) > .folk:has(.in:not([hidden])) { top: auto; bottom: 312px; } }
@media (orientation: landscape) and (max-height: 430px) { .touch .folk > div { padding: 8px 10px; gap: 4px; } .touch .folk .in { padding: 0; gap: 4px; } .touch .folk .acts button { min-height: 40px; padding: 5px 12px; } .touch .folk .who { padding: 3px 12px; } .touch .folk .in .tip:not([hidden]) { padding: 4px 12px; } .touch .folk h3, .touch .folk .more { display: none; } }
@media (orientation: landscape) and (max-height: 330px) { .touch .folk .acts { grid-auto-flow: column; } .touch .playing:has(.job.on) > .folk:has(.in:not([hidden])) { inset: auto max(120px, env(safe-area-inset-right)) 186px auto; width: 300px; } .touch .folk .in { grid-auto-flow: column; grid-auto-columns: 1fr; } .touch .folk .who { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .touch .folk .who::before { display: inline-block; margin-right: 8px; } .touch .folk .in .tip { font-size: 0; } .touch .folk .in .tip::before { content: 'Τιπ'; font-size: 14px; } }
`;
const ASKED = 20e3; // milliseconds for which the street asks whether somebody who was put out may come back
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const many = (n) => (n === 1 ? '1 περιμένει' : `${n} περιμένουν`);
const euros = (n) => Math.round(n * 100) / 100, shown = (n) => `${n.toFixed(2).replace('.', ',')} €`;

/** Five places that everybody knows, for the follower to choose from: rows of `famous` (nav.js). fits(row): whether one can go there now. */
export function places(famous, { x, z }, fits = () => true) {
  const off = (f) => Math.hypot(f[2] / 10 - x, f[3] / 10 - z), within = ([from, to]) => famous.filter((f) => !SIGHTS.includes(f[1]) && off(f) > from && off(f) < to && fits(f));
  const near = within(FAR), all = near.length < PLACES ? within(WIDER) : near;
  return all.map((f) => [Math.random(), f]).sort((a, b) => a[0] - b[0]).slice(0, PLACES).map(([, f]) => f);
}

export class Followers {
  /** me: { login, name }, the channel. */
  constructor(game, me) {
    Object.assign(this, { g: game, me, look: { open: false, waiting: 0, names: [] }, picked: null, ride: null, mine: false, asking: false, theirs: false, left: 0 });
    // picked: { ride, name, places }, of whom we have heard from the web. ride: { id, name, f, dest, p, R, over }, of whom the city says that they are there. R: once they are in the cab
    document.head.append(Object.assign(document.createElement('style'), { textContent: LOOKS }));
    const e = (this.e = el('div', 'folk', `<div class="list"><h3>Followers</h3><strong></strong><p class="more"></p><button class="go">Πάρτε έναν στην τύχη</button></div>
      <div class="ban" hidden><p></p><button>Αποκλείστε</button></div>
      <div class="in" hidden><span class="who"></span><p class="tip" hidden>Διαλέγει το τιπ<strong></strong></p><div class="acts"><button class="out">${cap('a', 'Y')}<span>Κατεβάστε τώρα</span></button><button class="say">${cap('lb', 'Space')}<span>Κρατήστε και μιλήστε</span></button></div></div>`));
    game.hud.root.append(e);
    const $ = (q) => e.querySelector(q);
    Object.assign(this, { list: $('.list'), big: $('strong'), more: $('.more'), go: $('.go'), cab: $('.in'), who: $('.who'), tip: $('.tip'), out: $('.out'), say: $('.say'), banned: $('.ban') });
    const tap = (b, does) => (b.onclick = () => (b.blur(), does())); // or the space bar would press it again
    tap(this.go, () => this.draw());
    this.banned.lastChild.onpointerdown = (ev) => (ev.preventDefault(), this.ban()); // see below
    this.out.onpointerdown = (ev) => (ev.preventDefault(), this.throw('button')); // no click: a second finger on the wheel never makes one
    this.say.onpointerdown = (ev) => (ev.preventDefault(), (this.finger = ev.pointerId), this.press());
    for (const up of ['pointerup', 'pointercancel']) addEventListener(up, (ev) => ev.pointerId === this.finger && ((this.finger = null), this.release()));
    this.again();
    this.show();
    void this.ask('look').then(() => this.poll());
    try { if (!localStorage.getItem(FOUND)) localStorage.setItem(FOUND, '1'), game.hud.toast(`Οι κούρσες με followers είναι στο μενού${game.touch ? '' : ', με το Esc'}`, 7); } catch {}
  }
  get link() {
    return `${location.origin}/s/${this.me.login}`;
  }
  /** Somebody was picked and has said yes, or stands there, or sits in the back: nobody else gets in meanwhile. */
  get busy() {
    return !!this.ride || !!this.picked;
  }
  /** They sit in the back. */
  get rides() {
    return !!this.ride?.R;
  }

  // ---------------------------------------------------------------- the list
  /** In the street, and on the page in the menu, if that is open: it lies over the street. */
  note(text, secs) {
    this.told = text;
    this.g.hud.toast(text, secs);
  }
  async ask(what, body = {}) {
    try {
      const r = await fetch(`/twitch/${what}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error(`${what} ${r.status}`);
      const said = await r.json();
      this.look = { ...this.look, ...said, picked: said.picked };
      if (said.no) this.note(NO[said.no] || NO.over, 6);
      this.show();
      return said;
    } catch (e) {
      console.warn('[followers]', e.message);
      return null;
    }
  }
  /** As long as the list is open we ask, and by that the web knows that we are still here. */
  async poll() {
    clearTimeout(this.timer);
    if (this.look.open || this.picked) {
      const said = await this.ask('look', this.picked ? { ride: this.picked.ride } : {}), { picked } = this;
      if (picked && said && said.picked?.state !== 'called' && said.picked?.state !== 'comes') { // no answer in time: somebody else, as long as there is anybody
        this.picked = null;
        this.g.hud.toast(`${picked.name} δεν απάντησε.${said.waiting && picked.lot ? ' Κληρώνουμε άλλον' : ''}`, 4);
        if (said.waiting && said.open && picked.lot) return this.draw();
      }
      if (picked && said?.picked?.state === 'comes' && (picked.since ??= performance.now()) < performance.now() - 30e3) this.picked = null, this.g.hud.toast(`${picked.name} δεν συνδέθηκε`, 4); // they have said yes, and never came
      this.show();
    }
    this.timer = setTimeout(() => this.poll(), this.picked ? SOON : ASKS);
  }
  async open() {
    this.told = '';
    let ok = false;
    try { ok = localStorage.getItem(OK) === '1'; } catch {}
    if (!ok && !this.reads) return (this.reads = true), this.show();
    try { localStorage.setItem(OK, '1'); } catch {}
    this.reads = false;
    await this.ask('open');
  }
  close() {
    void this.ask('close');
  }
  /** who: [id, name], the one that they have pressed. Otherwise it goes by lot. */
  async draw(who) {
    const { g: { car, nav, fares, hud } } = this;
    if (this.busy || this.drawing) return;
    if (fares.ride || /boarding|paying/.test(fares.state)) return this.note('Έχετε ήδη πελάτη. Πρώτα αυτόν', 4);
    const some = places(nav.places.famous, car, (f) => !nav.edges[f[4]] || !nav.shut.off(nav.edges[f[4]], 600));
    if (!some.length) return this.note('Από εδώ δεν υπάρχει γνωστό μέρος για να πάτε κάποιον. Πλησιάστε στο κέντρο', 6);
    this.drawing = true, (this.told = '');
    const said = await this.ask('draw', { city: here(), places: some.map((f) => ({ name: bare(f[0]), km: Math.round(Math.hypot(f[2] / 10 - car.x, f[3] / 10 - car.z) / 100) / 10 })), ...(who && { who: who[0] }) });
    this.drawing = false;
    if (said?.picked && !this.ride) this.picked = { ride: said.picked.ride, name: said.picked.name, places: some, lot: !who }; // the city may have been quicker
    else if (said?.nobody) this.note(who ? `${who[1]} δεν περιμένει πια` : 'Δεν περιμένει κανείς αυτή τη στιγμή', 4);
    const { early } = this;
    if ((this.early = null), early) void this.here(early);
    this.show();
    if (this.busy && this.page?.isConnected) hud.card?.close(true); // back to the street
    void this.poll();
  }

  // ---------------------------------------------------------------- what the city says
  tell(is, more) {
    this.g.licence.line.say({ t: 'rider', is, ...(this.ride && { ride: this.ride.id }), ...more });
  }
  /** We are in the city, perhaps once more: it may not know how far we are. */
  again() {
    if (!this.ride) return this.tell('none');
    if (this.ride.R) this.tell('in', this.where()), this.ride.pays && this.bill();
    else if (this.ride.p) this.tell('hail');
  }
  where() {
    const { px, pz } = this.ride.dest;
    return { to: [Math.round(px), Math.round(pz)] };
  }
  hear(m) {
    const { ride, g: { hud } } = this;
    if (m.is === 'here') return this.here(m);
    if (m.is === 'stars') return this.stars(m);
    if (!ride || m.ride !== ride.id) return;
    if (m.is === 'away') return this.hushed(), hud.toast(`${ride.name}: κόπηκε η σύνδεση. Ίσως γυρίσει`, 4);
    if (m.is === 'end') return this.ended(m.why);
    if (m.is === 'air') return m.on ? ((this.theirs = true), this.voice?.fresh()) : (this.theirs = false), this.show();
    if (m.is === 'mine') return this.may(m);
    if (m.is === 'over') return this.drop();
    if (m.is === 'quiet') return this.drop(), hud.toast('Δεν μιλάτε για λίγο: το αποφάσισε ο αυτόματος έλεγχος του ασυρμάτου', 6);
    if (m.is === 'mute') return this.hushed(), (ride.mute = true), this.show(), hud.toast(`${ride.name}: έχασε τη φωνή του για όσα είπε`, 6);
    if (m.is === 'tip' && ride.pays && !ride.over) return Object.assign(ride.pays, { tip: Math.max(0, Math.min(ride.pays.most, m.n)) || 0, done: m.done }), this.show();
  }
  /** They have said that they come, or their line is back. */
  async here({ ride: id, name, place, as }) {
    const { picked, ride } = this;
    if (ride?.id === id) return this.again();
    if (this.drawing) return void (this.early = { ride: id, name, place, as }); // the city was quicker than the web: who it is stands in the answer that is on its way
    if (ride || !picked || picked.ride !== id) return this.g.licence.line.say({ t: 'rider', ride: id, is: 'end', why: 'lost' });
    const mine = (this.ride = { id, name, as, f: picked.places[place] ?? pick(picked.places) });
    this.picked = null;
    this.show();
    for (let n = 0; this.ride === mine && !mine.dest && n < 8; n++) {
      mine.dest = await this.goal(mine.f).catch(() => null);
      if (!mine.dest) await new Promise((ok) => setTimeout(ok, 1500)); // the line is bad
    }
    if (this.ride === mine && !mine.dest) this.end('lost'), this.ended('lost');
  }
  /** Where they go, as the rides of fares.js have it. Its streets have to come first. */
  async goal([to, en, x, z, i, px, pz, off = 80, walk]) {
    const { nav, pieces, fares, car } = this.g, at = { x: x / 10, z: z / 10 };
    await pieces?.hold('ride', pieces.along(at));
    const e = nav.edges[i], hit = e && nav.nearest(at.x, at.z, 25, (q) => q === e);
    if (!e) return null;
    const dest = { ...at, px: (px ?? x) / 10, pz: (pz ?? z) / 10, e, s: hit ? hit.s : e.len / 2, el: to, en, radius: off, ask: null, walk, ...(PARTS[CITY.id]?.includes(en) && { more: 200 }) };
    await pieces?.hold('ride', pieces.along(dest, fares.ways.plan(car, dest)?.legs));
    return dest;
  }
  end(why, fare) {
    this.tell('end', { why, ...(fare !== undefined && { fare }) });
  }
  /** It is over, and not by us. */
  ended(why) {
    const { ride, g: { hud, fares } } = this;
    hud.toast(`${ride.name} ${OVER[why] || OVER.lost}`, 6);
    this.hushed(), this.drop();
    if (ride.pays) return void (ride.pays.done = true); // they had arrived: it is what the slider showed
    if (ride.R) return (ride.over = why), this.show(); // they get out as soon as the cab stands
    if (ride.p) fares.drop(ride.p);
    if (fares.p === ride.p && fares.state === 'boarding') fares.state = 'free';
    this.ride = null;
    this.show();
  }
  /** Whoever was put out last does not come back. Asked for some seconds, and then on the page in the menu: without an answer they may. */
  async ban() {
    const { outed } = this;
    if (!outed) return;
    this.outed = null, this.show();
    const said = await this.ask('ban', { ride: outed.id });
    if (!said) this.outed = outed, this.show();
    this.note(said?.done ? `${outed.name} δεν ξαναμπαίνει στο ταξί σας` : 'Δεν έγινε. Δοκιμάστε ξανά', 5);
  }
  /** One press, and no question: their voice and their name are gone at once. */
  throw(by) {
    const { ride, g: { hud, record, fares } } = this;
    if (!ride || ride.over) return !!ride;
    record.note('follower', { out: by });
    this.end('thrown');
    this.outed = { id: ride.id, name: ride.name, until: performance.now() + ASKED }, setTimeout(() => this.show(), ASKED + 50);
    this.hushed(), this.drop();
    if (!ride.R) {
      if (ride.p) fares.drop(ride.p);
      if (fares.p === ride.p && fares.state === 'boarding') fares.state = 'free';
      this.ride = null;
      hud.prompt('');
    } else ride.over = 'thrown';
    hud.subtitle('');
    hud.toast(ride.R ? 'Δεν ακούγεται πια. Κατεβαίνει μόλις σταματήσετε' : `${ride.name}: έφυγε`, 5);
    this.show();
    return true;
  }
  /** Not another word of theirs. */
  hushed() {
    this.theirs = false;
    this.voice?.cut();
  }

  // ---------------------------------------------------------------- at the kerb
  /** Every picture, from fares.js. Nobody else is looked for while we are busy. */
  update() {
    const { ride, g: { fares, car, hud } } = this, now = performance.now();
    if (!ride?.dest || ride.R) return;
    if (fares.state !== 'free') return;
    if (ride.p && (!fares.hail.includes(ride.p) || Math.hypot(ride.p.x - car.x, ride.p.z - car.z) > LOST)) fares.drop(ride.p), (ride.p = null);
    if (ride.p || now < this.next || fares.speeds) return; // nor on a motorway: they come once the cab is off it
    this.next = now + 500;
    const own = { follower: ride.id, look: folk(ride.as, ride.name) };
    for (const [from, to] of AHEAD) ride.p ??= fares.addHailer(from, to, true, null, null, own) ?? null;
    ride.p ??= fares.addHailer(...AROUND, false, null, null, own) ?? null;
    if (!ride.p) return;
    this.tell('hail');
    hud.toast(`${ride.name} θέλει να πάει ${ride.dest.el}`, 5);
  }
  /** What the sign over the road says meanwhile. */
  line(at) {
    const { ride, picked } = this;
    if (picked) return ['Περιμένουμε απάντηση', picked.name];
    return [ride.p ? `Σας περιμένει: ${ride.name},` : `Έρχεται: ${ride.name}`, ride.p ? at : ''];
  }
  board(p) {
    const { car, sound, hud, people, weather, map, fares, record, pieces } = this.g, { ride } = this, { dest } = ride;
    fares.bound = null;
    fares.drop(p), people.setRider(p), sound.door();
    const plan = fares.ways.plan(car, dest), dist = plan ? plan.dist : Math.hypot(dest.x - car.x, dest.z - car.z) * 1.4;
    void pieces?.hold('ride', pieces.along(dest, plan?.legs));
    // the fields of a ride that others look at, and a `host`, whom nobody else in the game has anything to say to
    const R = (ride.R = fares.ride = { p, dest, plan, dist, left: dist, best: dist, expect: dist / fares.level.pace + 35, t: 0, held: 0, km: 0, wait: 0, hits: 0, hurt: 0, asks: 0, help: 0, lead: 0, mood: 0, look: 0, chats: 0, said: new Set(), talk: [], host: { said: [] }, travel: car.travel, wet: weather.rain > 0.1, start: { x: car.x, z: car.z }, arrow: true, follower: true });
    fares.state = 'follower';
    fares.queue.length = 0, fares.tape.clear();
    hud.job(dest, false), hud.note.insertAdjacentHTML('beforeend', `<small>Το διάλεξε: ${esc(ride.name)}</small>`);
    hud.prompt('');
    map.ride(R.start, { x: dest.px, z: dest.pz });
    record.note('follower', { metres: Math.round(dist) });
    this.tell('in', this.where());
    if (!this.g.fares.talk.mic.node) hud.toast(this.g.touch ? 'Πατήστε το κίτρινο κουμπί για να σας ακούει' : 'Πατήστε μία φορά Space για να ανοίξει το μικρόφωνο', 6);
    this.show();
  }
  /** On the way. */
  riding(dt, speed) {
    const { ride, g: { car, hud, fares } } = this, { R } = ride, { dest } = R;
    if (ride.pays) return this.paying(dt);
    R.t += dt;
    const fare = fares.meter(R, dt, speed), d = Math.min(Math.hypot(dest.x - car.x, dest.z - car.z), Math.hypot(dest.px - car.x, dest.pz - car.z)), there = dest.radius + (dest.more || 0), still = fares.stopFor;
    if (fares.signFor > 0 && (fares.signFor -= dt) <= 0) hud.prompt('');
    if (ride.over) return void (still > 0.2 && this.leaves(ride.over));
    if (d < there && !R.told) (R.told = true), fares.sign(`Φτάσατε: ${fares.bearing(dest.px, dest.pz)[0].toLowerCase()}. Σταματήστε όπου μπορείτε`, 8);
    else if (d > there + dest.radius * 1.2) R.told = false;
    if (d < dest.radius ? still > 0.9 : d < dest.radius + (dest.more || 60) && still > 2 && !fares.stuck()) return this.arrive(fare);
    if (speed < 1 && fares.stuck()) R.held += dt;
    fares.leads(R, dt);
    if ((R.look -= dt) < 0) {
      R.look = 1.2;
      const w = fares.way(R);
      if (w) R.left = w.dist;
    }
  }
  /** They are there. The fare is that of any ride, and is paid at once. What they leave on top is theirs to say, while both can still talk about it: up to what the best of ordinary passengers would leave. */
  arrive(fare) {
    const { ride, g: { fares, hud, sound, record } } = this, { R } = ride;
    fare = euros(Math.max(4, Math.min(fare, R.most)));
    const top = most(Math.max(4, fare / (R.rig || 1)), R);
    fares.money = euros(fares.money + fare);
    fares.save();
    record.note('follower', { paid: fare, secs: Math.round(R.t) });
    ride.pays = { fare, most: top, tip: Math.round(top * 5) / 10, left: PAYS, done: false }; // tip: where the slider stands at first, in the middle
    R.arrow = false, (fares.signFor = 0), hud.prompt(''); // nobody has to find the way any more
    this.bill();
    sound.cash();
    this.show();
  }
  bill() {
    const { fare, most, left } = this.ride.pays;
    this.tell('pays', { fare, most, secs: Math.max(0, Math.ceil(left)) });
  }
  /** Until they have let the slider stand, or their time is up. */
  paying(dt) {
    const { ride, g: { fares } } = this, { pays } = ride, still = fares.stopFor > 0.2;
    if (ride.over) return void (still && this.leaves(ride.over)); // thrown out: no tip
    if ((pays.left -= dt) < 0) pays.done = true;
    if (pays.done && still) this.paid();
  }
  paid() {
    const { ride, g: { fares, hud, sound, record, car } } = this, { R, pays: { fare, tip } } = ride, { dest } = R;
    fares.money = euros(fares.money + tip);
    fares.save();
    record.note('follower', { tip });
    this.paper = { to: bare(dest.el).toLocaleUpperCase('el').normalize('NFD').replace(/\u0301/g, '').normalize('NFC'), fare, rig: 0, tip, bumps: 0, cut: 0, half: 0, stars: 0 };
    this.end('paid', euros(fare + tip));
    if (tip) sound.cash();
    hud.receipt(this.paper);
    this.rated = { id: ride.id, name: ride.name };
    this.leaves('paid', Math.hypot(dest.px - car.x, dest.pz - car.z) < dest.radius + (dest.more || 60) ? dest.walk : undefined); // they may have driven on meanwhile
    fares.wait = 5.5;
  }
  leaves(why, walk) {
    const { ride, g: { fares, hud, pieces } } = this;
    this.hushed(), this.drop();
    this.ride = null;
    hud.prompt(''), (fares.signFor = 0);
    fares.goodbye(ride.R, walk);
    fares.wait = 3;
    fares.freeAt = fares.t;
    void pieces?.hold('ride', []);
    this.show();
  }
  stars({ ride, n }) {
    const { rated, paper, g: { hud, fares } } = this;
    if (rated?.id !== ride || !(n >= 1 && n <= STARS)) return;
    this.rated = null;
    hud.toast(`${rated.name}: ${'★'.repeat(n)}${'☆'.repeat(STARS - n)}`, 7);
    if (fares.state === 'leaving' || fares.paper > 0) hud.receipt({ ...paper, stars: n });
  }

  // ---------------------------------------------------------------- talking
  sound(b) {
    const { sound } = this.g;
    if (!this.theirs || !this.rides || this.ride.over || sound.ctx?.state !== 'running') return;
    this.voice ??= Voice.plain(sound.ctx, sound.master, 1.5);
    this.voice.play(b);
  }
  /** For their lips. */
  get mouth() {
    return this.theirs ? 0.35 + 0.35 * Math.abs(Math.sin(performance.now() / 90)) : 0;
  }
  async press() {
    const { hud, sound, fares: { talk } } = this.g;
    this.gone = 0;
    if (!this.rides || this.ride.over || this.mine || this.asking) return;
    if (!talk.mic.node) {
      const ok = await talk.mic.allow(sound.ctx).then(() => true, (e) => void hud.toast(e.name === 'NotFoundError' ? 'Δεν βρέθηκε μικρόφωνο' : 'Χρειάζεται το μικρόφωνό σας. Δώστε άδεια από τις ρυθμίσεις του browser.', 7));
      return void (ok && hud.toast(this.g.touch ? 'Έτοιμο. Κρατήστε το κουμπί και μιλήστε' : 'Έτοιμο. Κρατήστε το Space και μιλήστε'));
    }
    Object.assign(this, { asking: true, pressed: performance.now(), kept: [], top: 0 });
    const coder = new Coder(), finer = new Coder(true);
    talk.air(({ pcm, level }) => {
      if (!pcm.length) return;
      this.top = Math.max(this.top, level);
      const pieces = [coder.code(pcm), finer.code(pcm)];
      if (this.mine) this.send(pieces);
      else if (!this.gone || performance.now() - this.gone < TAIL) this.kept = [...this.kept, pieces].slice(-KEPT);
    });
    this.tell('talk');
    this.show();
  }
  may({ fine }) {
    if (!this.asking) return this.tell('over');
    Object.assign(this, { asking: false, mine: true, fine: !!fine });
    for (const p of this.kept.splice(0)) this.send(p);
    if (this.gone) void this.release();
    this.show();
  }
  send([piece, finer]) {
    const { line } = this.g.licence;
    line.send(piece);
    if ((this.fine &&= line.waiting < SLOW)) line.send(finer);
  }
  async release() {
    const { hud, touch, fares: { talk } } = this.g;
    if (!this.mine && !this.asking) return;
    if (!this.gone && performance.now() - this.pressed < TAP) hud.toast(`Κρατήστε το ${touch ? 'κουμπί' : 'Space'} όσο μιλάτε`);
    this.gone ||= performance.now();
    if (!this.mine || this.ending) return;
    this.ending = true;
    await new Promise((ok) => setTimeout(ok, Math.max(0, TAIL - (performance.now() - this.gone))));
    if (talk.mic.node) await talk.mic.flush();
    this.ending = false;
    if (!this.mine) return;
    this.tell('over');
    const dead = this.top < NOTHING && performance.now() - this.pressed > 500;
    this.drop();
    if (dead && !(await talk.another())) hud.toast('Το μικρόφωνό σας δεν δίνει ήχο. Δεν σας άκουσε.', 6);
  }
  drop() {
    if (!this.mine && !this.asking) return;
    Object.assign(this, { mine: false, asking: false, kept: [] });
    this.g.fares.talk.air(null);
    this.show();
  }

  // ---------------------------------------------------------------- what one sees
  /** For the menu (ui/options.js): its line there, and the page behind it. */
  get menu() {
    const { open, waiting } = this.look;
    return { name: 'Κούρσες με followers', says: open ? many(waiting) : 'Η λίστα είναι κλειστή', parts: () => [this.sheet()] };
  }
  sheet() {
    const e = (this.page = el('div', 'folks', `<p class="says" role="status"></p><p class="what"></p><button class="go"></button><h3></h3><div class="names"></div><div class="rest"><button class="url">Αντιγραφή του link</button><button class="shut">Κλείστε τη λίστα</button></div><h3 class="gone"></h3><div class="names bans"></div>`)), $ = (q) => e.querySelector(q);
    this.told = '';
    $('.go').onclick = () => (this.look.open ? this.draw() : this.open());
    $('.url').onclick = () => navigator.clipboard.writeText(this.link).then(() => '✓ Αντιγράφηκε', () => this.link).then((t) => ($('.url').textContent = t));
    $('.shut').onclick = () => this.close();
    e.tell = () => this.fill();
    void this.ask('bans');
    return e;
  }
  fill() {
    const { page: e, look: { open, waiting, names }, reads, told } = this;
    if (!e) return;
    const $ = (q) => e.querySelector(q), put = (q, text) => ($(q).textContent !== text && ($(q).textContent = text), ($(q).hidden = !text));
    put('.says', told || '');
    put('.what', reads ? 'Όσα λέτε με τους followers ακούγονται ζωντανά, ελέγχονται αυτόματα μετά και τα κρατάμε 48 ώρες, όπως στον ασύρματο. Μπαίνουν μόνο ενήλικοι.' : open ? '' : 'Ανοίξτε τη λίστα όσο είστε live και βάλτε το link στο chat. Όποιος σας ακολουθεί μπαίνει, κι εσείς παίρνετε έναν επιβάτη.');
    put('.go', open ? 'Πάρτε έναν στην τύχη' : reads ? 'Εντάξει, ανοίξτε τη λίστα' : 'Ανοίξτε τη λίστα');
    $('.go').disabled = open && (!waiting || this.busy);
    put('h3', open ? (waiting ? `${many(waiting)}. Διαλέξτε έναν:` : 'Δεν περιμένει κανείς ακόμα') : '');
    $('.rest').hidden = !open;
    // who waits, each of them a button. Only made anew when it has changed, or a press would go nowhere
    const all = (open && names) || [], list = $('.names'), key = all.join('\n');
    if (list.key !== key) (list.key = key), list.replaceChildren(...all.map((who) => Object.assign(document.createElement('button'), { textContent: who[1], onclick: () => this.draw(who) })));
    // whom they have put out last, and whom they have blocked: a press blocks the one, and lets the others in again
    const { outed } = this, out = [...(outed ? [[null, outed.name]] : []), ...(this.look.bans || [])], gone = $('.bans'), mark = out.join('\n');
    put('.gone', out.length ? 'Αποκλεισμοί' : '');
    if (gone.key !== mark) (gone.key = mark), gone.replaceChildren(...out.map(([who, name]) => Object.assign(document.createElement('button'), { textContent: who ? `Άρση αποκλεισμού: ${name || 'χωρίς όνομα'}` : `Αποκλείστε: ${name}`, onclick: () => (who ? this.ask('unban', { who }) : this.ban()) })));
  }
  show() {
    const { look: { open, waiting }, ride, picked, mine } = this, on = !!ride?.R && !ride.over;
    this.fill();
    this.list.hidden = !!ride || (!open && !picked);
    this.cab.hidden = !ride || !!ride.over;
    this.big.textContent = picked ? picked.name : many(waiting);
    this.more.textContent = picked ? 'Έχει 15 δευτερόλεπτα να πει ότι έρχεται.' : '';
    this.more.hidden = !picked;
    this.go.hidden = !!picked || !waiting;
    const { outed } = this;
    this.banned.hidden = !outed || performance.now() > outed.until || !!picked || (!!ride && !ride.over);
    if (outed) this.banned.firstChild.textContent = `Να μην ξαναμπεί στο ταξί σας: ${outed.name};`;
    if (!ride) return;
    this.who.textContent = ride.mute ? `${ride.name}, χωρίς φωνή` : ride.name;
    this.who.toggleAttribute('data-on', this.theirs);
    this.say.hidden = !on;
    this.tip.hidden = !on || !ride.pays;
    if (ride.pays) this.tip.lastChild.textContent = shown(ride.pays.tip);
    this.say.toggleAttribute('data-on', mine);
    this.say.lastChild.textContent = mine ? 'Σας ακούει' : 'Κρατήστε και μιλήστε';
  }
}
