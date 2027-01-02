// A streamer picks up those who watch: followers who have come by the link in the chat, one of them at a time, by lot. Only fetched for whoever an admin has approved (lib/riders.ts), with its texts and its looks.
// The follower chooses where to, stands at the kerb a little further on, and is a passenger like any other, but for the voice, which is their own and live. It asks nothing of the AI, and nothing of it counts for the rank, the stars or the leaderboard.
import { CITY } from '#here';
import { PARTS } from '../cities/parts.js';
import { bare, cap, el, esc } from '../ui/bits.js';
import { Coder } from './adpcm.js';
import { NOTHING } from './aloud.js';
import { SIGHTS } from './doors.js';
import { LINES, STARS } from './riders.js';
import { here } from './room.js';
import { Voice } from './voice.js';
import { feel } from './bumps.js';

const ASKS = 4000, SOON = 1000; // milliseconds between two looks at the list, and while somebody has been asked whether they come
const PLACES = 5, FAR = [1500, 4000], WIDER = [1000, 7000]; // how many places they choose from, and how far away those are, in metres as the crow flies
const AHEAD = [[60, 150], [60, 220]], AROUND = [60, 300], LOST = 260; // metres: where they stand, if there is a pavement, or else anywhere near; and how far off they are found a new place
const TAP = 450, TAIL = 150, KEPT = 10, SLOW = 12_000; // milliseconds: whoever lets go sooner has said nothing, and the last syllable; pieces kept until the city has answered; bytes waiting for the line from which on the finer copy stays here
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
.folk .go:disabled { opacity: .45; cursor: default; }
.folk .plain { min-height: 0; padding: 3px 0; background: none; text-align: left; text-decoration: underline; font-weight: 600; font-size: 14px; }
.folk .in { padding: 0; background: none; }
.folk .in button { display: flex; align-items: center; gap: 10px; min-height: 46px; }
.folk .in button kbd { font: inherit; padding: 0 7px; border-radius: 3px; background: rgba(0,0,0,.2); }
.folk .out { background: #c8261b; }
.folk .say { background: #ffc400; color: #16150f; }
.folk .say[data-on] { background: #fff; box-shadow: 0 0 0 3px #c8261b; }
.folk .who { display: flex; justify-content: flex-start; text-align: left; align-items: center; gap: 9px; padding: 8px 13px; border-radius: 4px; background: var(--panel); font-weight: 750; overflow-wrap: anywhere; }
.folk .who::before { content: ''; flex: none; width: 10px; height: 10px; border-radius: 50%; background: #6d7480; }
.folk .who[data-on] { background: #ffc400; color: #16150f; }
.folk .who[data-on]::before { background: #c8261b; }
.playing:has(.job.on) > .folk { top: 158px; }
.touch .folk { left: 14px; top: 46px; width: 210px; font-size: 14px; }
.touch .folk strong { font-size: 19px; }
.touch .folk kbd { display: none; }
.touch .playing:has(.job.on) > .folk { top: 104px; }
@media (orientation: portrait) { .touch .folk, .touch .playing:has(.job.on) > .folk { top: 300px; } }
@media (orientation: landscape) and (max-height: 430px) { .touch .folk > div { padding: 8px 10px; gap: 4px; } .touch .folk .in { padding: 0; gap: 4px; } .touch .folk .in button { min-height: 36px; padding: 5px 12px; } .touch .folk .who { padding: 3px 12px; } .touch .folk h3, .touch .folk .more { display: none; } }
`;
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const euros = (n) => Math.round(n * 100) / 100;

/** Five places that everybody knows, for the follower to choose from: rows of `famous` (nav.js). fits(row): whether one can go there now. */
export function places(famous, { x, z }, fits = () => true) {
  const off = (f) => Math.hypot(f[2] / 10 - x, f[3] / 10 - z), within = ([from, to]) => famous.filter((f) => !SIGHTS.includes(f[1]) && off(f) > from && off(f) < to && fits(f));
  const near = within(FAR), all = near.length < PLACES ? within(WIDER) : near;
  return all.map((f) => [Math.random(), f]).sort((a, b) => a[0] - b[0]).slice(0, PLACES).map(([, f]) => f);
}

export class Followers {
  /** me: { login, name }, the channel. */
  constructor(game, me) {
    Object.assign(this, { g: game, me, look: { open: false, waiting: 0 }, picked: null, ride: null, mine: false, asking: false, theirs: false, left: 0 });
    // picked: { ride, name, places }, of whom we have heard from the web. ride: { id, name, f, dest, p, R, over }, of whom the city says that they are there. R: once they are in the cab
    document.head.append(Object.assign(document.createElement('style'), { textContent: LOOKS }));
    const e = (this.e = el('div', 'folk', `<div class="list"><h3>Κούρσες με followers</h3><strong></strong><p class="more"></p><button class="go"></button><button class="plain copy">Αντιγραφή του link</button><button class="plain shut">Κλείστε τη λίστα</button></div>
      <div class="in" hidden><span class="who"></span><button class="out">${cap('a', 'Y')}<span>Κατεβάστε τώρα</span></button><button class="say">${cap('lb', 'Space')}<span>Κρατήστε και μιλήστε</span></button></div>`));
    game.hud.root.append(e);
    const $ = (q) => e.querySelector(q);
    Object.assign(this, { list: $('.list'), big: $('strong'), more: $('.more'), go: $('.go'), copy: $('.copy'), shut: $('.shut'), cab: $('.in'), who: $('.who'), out: $('.out'), say: $('.say') });
    const tap = (b, does) => (b.onclick = () => (b.blur(), does())); // or the space bar would press it again
    tap(this.go, () => (this.look.open ? this.draw() : this.open()));
    tap(this.copy, () => navigator.clipboard.writeText(this.link).then(() => this.g.hud.toast('Το link αντιγράφηκε. Βάλτε το στο chat σας', 4), () => this.g.hud.toast(this.link, 12)));
    tap(this.shut, () => this.close());
    this.out.onpointerdown = (ev) => (ev.preventDefault(), this.throw('button')); // no click: a second finger on the wheel never makes one
    this.say.onpointerdown = (ev) => (ev.preventDefault(), (this.finger = ev.pointerId), this.press());
    for (const up of ['pointerup', 'pointercancel']) addEventListener(up, (ev) => ev.pointerId === this.finger && ((this.finger = null), this.release()));
    this.again();
    this.show();
    void this.ask('look').then(() => this.poll());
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
  async ask(what, body = {}) {
    try {
      const r = await fetch(`/twitch/${what}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error(`${what} ${r.status}`);
      const said = await r.json();
      this.look = { ...this.look, ...said, picked: said.picked };
      if (said.no) this.g.hud.toast(NO[said.no] || NO.over, 6);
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
        this.g.hud.toast(`${picked.name} δεν απάντησε.${said.waiting ? ' Κληρώνουμε άλλον' : ''}`, 4);
        if (said.waiting && said.open) return this.draw();
      }
      if (picked && said?.picked?.state === 'comes' && (picked.since ??= performance.now()) < performance.now() - 30e3) this.picked = null, this.g.hud.toast(`${picked.name} δεν συνδέθηκε`, 4); // they have said yes, and never came
      this.show();
    }
    this.timer = setTimeout(() => this.poll(), this.picked ? SOON : ASKS);
  }
  async open() {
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
  async draw() {
    const { g: { car, nav, fares, hud } } = this;
    if (this.busy || this.drawing) return;
    if (fares.ride || /boarding|paying/.test(fares.state)) return hud.toast('Έχετε ήδη πελάτη. Πρώτα αυτόν', 4);
    const some = places(nav.places.famous, car, (f) => !nav.edges[f[4]] || !nav.shut.off(nav.edges[f[4]], 600));
    if (!some.length) return hud.toast('Από εδώ δεν υπάρχει γνωστό μέρος για να πάτε κάποιον. Πλησιάστε στο κέντρο', 6);
    this.drawing = true;
    const said = await this.ask('draw', { city: here(), places: some.map((f) => ({ name: bare(f[0]), km: Math.round(Math.hypot(f[2] / 10 - car.x, f[3] / 10 - car.z) / 100) / 10 })) });
    this.drawing = false;
    if (said?.picked && !this.ride) this.picked = { ride: said.picked.ride, name: said.picked.name, places: some }; // the city may have been quicker
    else if (said?.nobody) hud.toast('Δεν περιμένει κανείς αυτή τη στιγμή', 4);
    const { early } = this;
    if ((this.early = null), early) void this.here(early);
    this.show();
    void this.poll();
  }

  // ---------------------------------------------------------------- what the city says
  tell(is, more) {
    this.g.licence.line.say({ t: 'rider', is, ...(this.ride && { ride: this.ride.id }), ...more });
  }
  /** We are in the city, perhaps once more: it may not know how far we are. */
  again() {
    if (!this.ride) return this.tell('none');
    if (this.ride.R) this.tell('in', this.where());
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
    if (m.is === 'line' && LINES[m.n] && ride.R && !ride.over) hud.subtitle(`${ride.name}: ${LINES[m.n]}`);
  }
  /** They have said that they come, or their line is back. */
  async here({ ride: id, name, place }) {
    const { picked, ride } = this;
    if (ride?.id === id) return this.again();
    if (this.drawing) return void (this.early = { ride: id, name, place }); // the city was quicker than the web: who it is stands in the answer that is on its way
    if (ride || !picked || picked.ride !== id) return this.g.licence.line.say({ t: 'rider', ride: id, is: 'end', why: 'lost' });
    const mine = (this.ride = { id, name, f: picked.places[place] ?? pick(picked.places) });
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
    if (ride.R) return (ride.over = why), this.show(); // they get out as soon as the cab stands
    if (ride.p) fares.drop(ride.p);
    if (fares.p === ride.p && fares.state === 'boarding') fares.state = 'free';
    this.ride = null;
    this.show();
  }
  /** One press, and no question: their voice and their name are gone at once. */
  throw(by) {
    const { ride, g: { hud, record, fares } } = this;
    if (!ride || ride.over) return !!ride;
    record.note('follower', { out: by });
    this.end('thrown');
    this.hushed(), this.drop();
    if (!ride.R) {
      if (ride.p) fares.drop(ride.p);
      if (fares.p === ride.p && fares.state === 'boarding') fares.state = 'free';
      this.ride = null;
      hud.prompt('');
    } else ride.over = 'thrown';
    hud.subtitle('');
    hud.toast(ride.R ? 'Δεν ακούγεται πια. Κατεβαίνει μόλις σταματήσετε' : 'Έφυγε, και δεν ξαναμπαίνει στη λίστα σας', 5);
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
    if (ride.p || now < this.next) return;
    this.next = now + 500;
    const own = { follower: ride.id };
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
    R.t += dt;
    const fare = fares.meter(R, dt, speed), d = Math.min(Math.hypot(dest.x - car.x, dest.z - car.z), Math.hypot(dest.px - car.x, dest.pz - car.z)), there = dest.radius + (dest.more || 0), still = fares.stopFor;
    if (fares.signFor > 0 && (fares.signFor -= dt) <= 0) hud.prompt('');
    if (ride.over) return void (still > 0.2 && this.leaves(ride.over));
    if (d < there && !R.told) (R.told = true), fares.sign(`Φτάσατε: ${fares.bearing(dest.px, dest.pz)[0].toLowerCase()}. Σταματήστε όπου μπορείτε`, 8);
    else if (d > there + dest.radius * 1.2) R.told = false;
    if (d < dest.radius ? still > 0.9 : d < dest.radius + (dest.more || 60) && still > 2 && !fares.stuck()) return this.arrive(fare);
    if (speed < 1 && fares.stuck()) R.held += dt;
    feel(R, car.hits, dt, true); // crashes cost of the tip, and nobody gets out for them
    fares.leads(R, dt);
    if ((R.look -= dt) < 0) {
      R.look = 1.2;
      const w = fares.way(R);
      if (w) R.left = w.dist;
    }
  }
  /** They are there, and pay. The fare is that of any ride. What they think of it is theirs to say, and counts for nothing. */
  arrive(fare) {
    const { ride, g: { fares, hud, sound, record } } = this, { R } = ride;
    fare = Math.max(4, Math.min(fare, R.most));
    const honest = Math.max(4, fare / (R.rig || 1)), late = Math.max(0, (R.t - R.held) / R.expect - 1), way = Math.max(1, 5 - Math.min(2, late * 1.6));
    const tip = Math.round(honest * Math.max(0, (way - 2.5) / 2.5) * 0.28 * 10) / 10, bumps = Math.round(tip * Math.min(1, R.hurt) * 10) / 10;
    fares.money = euros(fares.money + fare + tip - bumps);
    fares.save();
    record.note('follower', { paid: euros(fare), tip, secs: Math.round(R.t) });
    this.paper = { to: bare(R.dest.el).toLocaleUpperCase('el').normalize('NFD').replace(/\u0301/g, '').normalize('NFC'), fare, rig: 0, tip, bumps, cut: 0, half: 0, stars: 0 };
    this.end('paid', euros(fare + tip - bumps));
    sound.cash();
    hud.receipt(this.paper);
    this.rated = { id: ride.id, name: ride.name };
    this.leaves('paid', R.dest.walk);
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
  show() {
    const { look: { open, waiting }, ride, picked, mine } = this, on = !!ride?.R && !ride.over;
    this.list.hidden = !!ride;
    this.cab.hidden = !ride || !!ride.over;
    this.big.textContent = picked ? picked.name : open ? (waiting === 1 ? '1 περιμένει' : `${waiting} περιμένουν`) : 'Η λίστα είναι κλειστή';
    this.more.textContent = picked ? 'Κληρώθηκε. Έχει 15 δευτερόλεπτα να πει ότι έρχεται.' : this.reads ? 'Όσα λέτε με τους followers ακούγονται ζωντανά, ελέγχονται αυτόματα μετά και τα κρατάμε 48 ώρες, όπως στον ασύρματο. Μπαίνουν μόνο ενήλικοι.' : open ? '' : 'Ανοίξτε τη όσο είστε live και βάλτε το link στο chat.';
    this.more.hidden = !this.more.textContent;
    this.go.hidden = !!picked;
    this.go.textContent = open ? 'Πάρτε έναν στην τύχη' : this.reads ? 'Εντάξει, ανοίξτε τη λίστα' : 'Ανοίξτε τη λίστα';
    this.go.disabled = open && !waiting;
    this.copy.hidden = this.shut.hidden = !open || !!picked;
    if (!ride) return;
    this.who.textContent = ride.mute ? `${ride.name}, χωρίς φωνή` : ride.name;
    this.who.toggleAttribute('data-on', this.theirs);
    this.say.hidden = !on;
    this.say.toggleAttribute('data-on', mine);
    this.say.lastChild.textContent = mine ? 'Σας ακούει' : 'Κρατήστε και μιλήστε';
  }
}
