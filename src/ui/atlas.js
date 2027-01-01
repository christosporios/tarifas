// The map with every place where a driver can buy something: whoever has it sees on the paper map (hud.js) where they are, and picks one kind of them below. It draws no way there.
// The list is made with the site, out of the same code that puts the shops into the streets: tools/atlas.mjs.
import { load } from '../files.js';
import { SALON, WORKSHOP } from '../game/stations.js';
import { el, FONT } from './bits.js';
import { turn } from '../side.js';

/** What there is on it, the rarest first: what one gets there (three drivers with the map wondered what a kiosk was for), its colour, and its sign on a page of 24 by 24. soon: nobody sells it yet, so the offer does not promise it. free: it is on everybody's map (hud.js), so nobody pays for it, and everybody can have it alone on the map. disc: under a sign that is not white. */
export const KINDS = {
  garage: { word: 'Γκαράζ', ink: '#17181b', disc: '#f3b010', free: true, sign: WORKSHOP.spanner },
  salon: { word: 'Νυχάδικα', ink: '#3b1030', disc: '#f06ba8', free: true, sign: SALON.bottle },
  rank: { word: 'Πιάτσες', ink: '#1b4f9c', free: true, square: true, sign: 'M6 6.2h12v3h-4.4v9h-3.2v-9H6z' },
  mate: { word: 'Φίλοι', ink: '#16150f', disc: '#ffc400', free: true, square: true, sign: 'M9 5.4a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM3.8 18.4v-1.6a4 4 0 0 1 4-4h2.4a4 4 0 0 1 4 4v1.6zM15.6 6.4a2.5 2.5 0 1 1 0 5 4.4 4.4 0 0 0 0-5zM15.7 18.4v-1.6a5.4 5.4 0 0 0-1.3-3.6h2.2a3.6 3.6 0 0 1 3.6 3.6v1.6z' }, // the friends who drive here now (game/mates.js). Alone on the map they are the only cabs
  cab: { word: 'Άλλα ταξί', ink: '#16150f', disc: '#ffc400', free: true, square: true, off: true, sign: 'M9.4 5h5.2v2.2H9.4zM7.6 8.2h8.8l1.7 3.9 1.1.9v4.6h-1.6v1.6h-2.2v-1.6H8.6v1.6H6.4v-1.6H4.8V13l1.1-.9zM8.7 9.7l-.9 2.3h8.4l-.9-2.3zM6.6 13.8v1.7h2.2v-1.7zM15.2 13.8v1.7h2.2v-1.7z' }, // the other players, all but the friends. off: the one button that takes something away from the map, and all else stays
  fuel: { word: 'Βενζίνη', ink: '#5a3d8f', sign: 'M6.4 6.2a1 1 0 0 1 1-1h5.2a1 1 0 0 1 1 1v4.3h.9a1.7 1.7 0 0 1 1.7 1.7v3.1a.5.5 0 0 0 1 0v-5L15.3 8.2l.9-.9 2.3 2.4v5.6a1.8 1.8 0 0 1-3.6 0v-3h-1.3v5.3h1v1.3H5.4v-1.3h1zM8 6.9v3h4v-3z' },
  pie: { word: 'Μπουγάτσα', ink: '#b5730b', sign: 'M5.5 9.3 9.2 5.8h9.6l-3.7 3.5zM5.5 10.6h9.6v2h-9.6zM5.5 13.7h9.6v2h-9.6zM16.3 10.3l3-2.9v2l-3 2.9zM16.3 13.4l3-2.9v2l-3 2.9zM5.5 16.8h9.6v1.5h-9.6zM16.3 16.5l3-2.9v1.5l-3 2.9z' },
  kiosk: { word: 'Πούρα', ink: '#17766b', sign: 'M7.2 5.2h9.6l2.4 4.6H4.8zM6.3 11h11.4v7.6H6.3zM8.2 12.6v2.6h7.6v-2.6z' },
  souvlaki: { word: 'Σουβλάκι', ink: '#b8371a', sign: 'M11.4 3.6h1.2v2.3h3.9a.9.9 0 0 1 .9 1.1l-.4 1.6H7l-.4-1.6a.9.9 0 0 1 .9-1.1h3.9zM7.4 9.7h9.2l-.7 2.8H8.1zM8.4 13.6h7.2l-.5 2a1.6 1.6 0 0 1-1.5 1.2h-1v3.6h-1.2v-3.6h-1a1.6 1.6 0 0 1-1.5-1.2z' },
  coffee: { word: 'Καφές', ink: '#6b4226', sign: 'M7.9 9.6h8.2l-.9 9.1H8.8zM7.2 7.4h9.6v1.3H7.2zM11.5 6.6V5.1l4-1.7.6 1.2-3.1 1.3v.7z' },
};
const FEW = 100, SOME = 500; // so many of a kind in a city, or fewer. Few: each has its sign at every zoom, also on a street name. Some: when they alone are on the map, they are dots from far away too
const R = 10, LARGE = 15; // pixels from the middle of a sign to its edge, and of that of a garage
const CABS = 'tarifas-map-cabs'; // 'no': this browser shows no other cabs on the map
const PAPER = '#fbf6e8';
const DOTS = 0.6, MANY = 0.25, NAMED = 0.9; // pixels to a metre: from where on a place without room for its sign is a dot, the same when only one kind is on the map, and a shop has its name

/** The sign of a kind on a map. Also for whoever only wants the petrol stations on theirs. That of a garage is larger, and as yellow as the one in the street: among a hundred others nobody saw it (29 Dec 2026). */
export function sign(g, kind, a, b, r = KINDS[kind].disc ? LARGE : R) {
  const { ink, disc, sign: path } = KINDS[kind], by = r / 12;
  g.save();
  g.translate(a, b);
  g.fillStyle = PAPER;
  g.beginPath(), g.arc(0, 0, r + 1.5, 0, 7), g.fill();
  g.fillStyle = ink;
  g.beginPath(), g.arc(0, 0, r, 0, 7), g.fill();
  if (disc) (g.fillStyle = disc), g.beginPath(), g.arc(0, 0, r - 2, 0, 7), g.fill();
  g.scale(by, by);
  g.translate(-12, -12);
  g.fillStyle = disc ? ink : '#fff';
  g.fill(new Path2D(path), 'evenodd');
  g.restore();
}

/** What tools/atlas.mjs has written, as places: the ones that go before others first, whatever part of the city somebody looks at. */
export function unpack(file) {
  const all = [];
  for (const [kind, [steps, zs, names]] of Object.entries(file)) {
    if (!KINDS[kind]) continue; // the page is older than the map
    const says = names.split('\n'), few = zs.length <= FEW, some = zs.length <= SOME, among = Math.sqrt(zs.length); // of what is rarer a larger part has a sign, and still nothing crowds out the rest
    let x = 0;
    zs.forEach((z, i) => {
      const by = (i * 0.618034) % 1; // spread over the whole city, wherever one looks
      all.push({ kind, x: (x += steps[i]), z, name: says[i], few, some, turn: few ? by - 1 : by * among });
    });
  }
  return all.sort((a, b) => a.turn - b.turn);
}

/** Whether something so many pixels wide and high to each side of a point keeps clear of what is on the paper already: boxes [x, y, half as wide, half as high, how far it is turned]. */
const clear = (boxes, a, b, w, h) => boxes.every(([x, y, hw, hh, r = 0]) => {
  const c = Math.cos(r), s = Math.sin(r), C = Math.abs(c), S = Math.abs(s), dx = a - x, dy = b - y;
  return Math.abs(dx) > w + hw * C + hh * S || Math.abs(dy) > h + hw * S + hh * C || Math.abs(dx * c + dy * s) > hw + w * C + h * S || Math.abs(dy * c - dx * s) > hh + w * S + h * C;
});
/** Where something goes that would stand on a word: beside it, on its own side of the street. */
export function aside(boxes, a, b, r) {
  for (const [x, y, hw, hh, turn = 0] of boxes) {
    const c = Math.cos(turn), s = Math.sin(turn), u = (a - x) * c + (b - y) * s, v = (b - y) * c - (a - x) * s;
    if (Math.abs(u) > hw + r || Math.abs(v) > hh + r) continue;
    const to = (v < 0 ? -1 : 1) * (hh + r);
    return [x + u * c - to * s, y + u * s + to * c];
  }
  return [a, b];
}

/** Which of them get a sign, and which only a dot, at this zoom. gap: pixels from one sign to the next. words, posts: what is on the paper already. Nothing covers a post, which is a sign as well. */
export function laid(places, { x, z, k }, [W, H], { words = [], posts = [] }, gap) {
  const boxes = [...posts, ...words], signs = [], dots = [], near = new Map(), key = (i, j) => i * 4096 + j;
  for (const p of places) {
    const x0 = turn() * (p.x - x) * k + W / 2, y0 = (p.z - z) * k + H / 2;
    if (x0 < -R || x0 > W + R || y0 < -R || y0 > H + R) continue;
    const [a, b] = aside(boxes, x0, y0, R), i = Math.floor(a / gap) + 2, j = Math.floor(b / gap) + 2;
    let room = clear(p.few ? posts : boxes, a, b, R - 1, R - 2);
    for (let u = i - 1; room && u <= i + 1; u++) for (let v = j - 1; room && v <= j + 1; v++) room = !near.get(key(u, v))?.some(([c, d]) => Math.hypot(c - a, d - b) < gap);
    if (!room) { dots.push([p, x0, y0]); continue; }
    signs.push([p, a, b]);
    near.set(key(i, j), [...(near.get(key(i, j)) || []), [a, b]]);
  }
  return { signs, dots };
}

export class Atlas {
  only = null; // the kind that somebody has picked
  hidden = false; // whether they have taken the other players' cabs off the map. It stays so the next time they play
  /** map: the paper map of this driver. shop: { has, ready, price, money, buy(), use() }, whether they have it, whether it is offered to them, what it costs and what they have. */
  constructor(root, map, shop) {
    Object.assign(this, { map, shop });
    try {
      this.hidden = localStorage.getItem(CABS) === 'no';
    } catch {} // no storage: as ever
    this.legend = el('div', 'legend');
    this.legend.setAttribute('role', 'group');
    this.legend.setAttribute('aria-label', 'Τι δείχνει ο χάρτης');
    this.offer = el('button', 'atlas');
    this.offer.onclick = () => shop.buy() && (map.draw(), this.show());
    this.box = el('div', 'kinds'); // one over the other, whoever has not bought it sees both
    this.box.append(this.legend, this.offer);
    root.append(this.box);
    map.atlas = this;
  }
  /** Each time that the map opens: the legend for whoever has it, the offer for whoever does not. */
  show() {
    const { shop, legend, offer, map } = this;
    if (shop.has) void this.fetch();
    this.list();
    offer.hidden = shop.has || !shop.ready || !!map.here;
    const short = shop.price - shop.money;
    offer.disabled = short > 0;
    if (!offer.hidden) offer.innerHTML = `<span>${Object.keys(KINDS).filter((kind) => !KINDS[kind].soon && !KINDS[kind].free).reverse().map(picture).join('')}</span><b>Αναλυτικός χάρτης</b><i>Όλα τα μαγαζιά όπου ψωνίζετε. ${short > 0 ? `Σας λείπουν ${Math.ceil(short)} €.` : 'Πληρώνεται από τις κούρσες σας.'}</i><u>${shop.price} €</u>`;
  }
  /** Where all of a kind are. */
  of(kind) {
    return kind === 'garage' ? this.map.garages?.() || [] : kind === 'salon' ? this.map.salons?.() || [] : kind === 'rank' ? this.map.ranks?.() || [] : kind === 'mate' ? this.map.mates?.() || [] : kind === 'cab' ? this.map.rest?.() || [] : (this.shop.has && this.places?.filter((p) => p.kind === kind)) || [];
  }
  /** The buttons: what everybody has on the map, and for whoever has all the shops those too. */
  list() {
    const { legend, map, shop } = this, has = new Set(shop.has && this.places ? this.places.map((p) => p.kind) : []), kinds = Object.keys(KINDS), shown = [...kinds.filter((kind) => KINDS[kind].free && this.of(kind).length), ...kinds.filter((kind) => has.has(kind)).reverse()];
    legend.hidden = !shown.length || (!shop.has && !!map.here);
    if (this.only && !shown.includes(this.only)) this.only = null;
    if (shown.join() === this.shown) return;
    this.shown = shown.join();
    legend.replaceChildren(...shown.map((kind) => {
      const b = el('button', '', `${picture(kind)}<span>${KINDS[kind].word}</span>`);
      b.onclick = (e) => { if (e.detail) b.blur(); shop.use(kind); if (KINDS[kind].off) this.hide(); else this.pick(kind); }; // the keys belong to the cab: Space talks to the passenger
      b.dataset.kind = kind;
      if (KINDS[kind].off) b.setAttribute('role', 'switch');
      return b;
    }));
    this.press();
  }
  press() {
    for (const b of this.legend.children) {
      if (KINDS[b.dataset.kind].off) b.setAttribute('aria-checked', String(this.cabs));
      else b.setAttribute('aria-pressed', String(b.dataset.kind === this.only));
    }
  }
  /** Whether the other players' cabs are on the map. With the friends alone on it they are not. */
  get cabs() {
    return !this.hidden && this.only !== 'mate';
  }
  /** Takes the other players' cabs off the map, or puts them back. The friends stay. */
  hide() {
    this.hidden = this.cabs;
    if (!this.hidden && this.only === 'mate') this.only = null;
    try {
      if (this.hidden) localStorage.setItem(CABS, 'no');
      else localStorage.removeItem(CABS);
    } catch {}
    this.press();
    if (this.map.open) this.map.draw();
  }
  async fetch() {
    this.coming ??= load('pieces/atlas.json', 'json').then(unpack).catch(() => (this.coming = null)); // the next time it is opened it tries again
    const places = await this.coming;
    if (!places || this.places) return;
    this.places = places;
    this.show();
    if (this.map.open) this.map.draw();
  }
  /** Only this kind, and at the second tap all of them again. */
  pick(kind) {
    this.only = this.only === kind ? null : kind;
    this.press();
    if (!this.map.open) return;
    if (this.only) this.reach();
    this.map.draw();
  }
  /** None of these in sight: the map goes as far away as it takes to see one. The garages are so few that all of them are shown, wherever the cab is, and so are the friends. */
  reach() {
    const { map: { view, c }, only } = this, w = c.clientWidth / 2 - 30, h = c.clientHeight / 2 - 90, all = this.of(only);
    if (only === 'garage' || only === 'salon' || only === 'mate') {
      const W = c.clientWidth, H = c.clientHeight, { offsetWidth: wide = 0, offsetHeight: high = 0 } = this.box, [[l, r], [t, b]] = ['x', 'z'].map((n) => [Math.min(...all.map((p) => p[n])), Math.max(...all.map((p) => p[n]))]);
      // the paper that is free: over these buttons, or beside them, where a phone on its side has more of it. [left, top, right, bottom]
      const [k, u, v] = [[30, 90, W - 30, H - high - 60], [30, 60, W - wide - 40, H - 25]].map(([x0, y0, x1, y1]) => [Math.min((x1 - x0) / (r - l || 1), (y1 - y0) / (b - t || 1)), (x0 + x1 - W) / 2, (y0 + y1 - H) / 2]).sort((p, q) => q[0] - p[0])[0];
      this.map.zoom((only === 'mate' ? Math.min(k, view.k) : k) / view.k); // one friend alone would be a map of one crossroads
      return Object.assign(view, { x: (l + r) / 2 - (turn() * u) / view.k, z: (t + b) / 2 - v / view.k });
    }
    const k = all.reduce((most, p) => Math.max(most, Math.min(w / Math.abs(p.x - view.x), h / Math.abs(p.z - view.z))), 0);
    if (k < view.k) this.map.zoom(k / view.k);
  }
  /** on: what is on the paper already, see `laid`. */
  draw(g, view, [W, H], on) {
    if (!this.shop.has || !this.places || KINDS[this.only]?.free) return;
    const { only } = this, { k } = view, gap = only ? 24 : k < 0.2 ? 44 : k < DOTS ? 36 : 25;
    const { signs, dots } = laid(only ? this.places.filter((p) => p.kind === only) : this.places, view, [W, H], on, gap), boxes = [...on.posts, ...on.words];
    const r = Math.min(3.2, 2.2 + k);
    for (const [p, u, v] of dots) {
      if (k < DOTS && !p.few && !(only && (k > MANY || p.some) && clear(boxes, u, v, r, r))) continue; // it comes when one goes nearer
      const [a, b] = aside(boxes, u, v, r + 1);
      (g.fillStyle = PAPER), g.beginPath(), g.arc(a, b, r + 1, 0, 7), g.fill(), (g.fillStyle = KINDS[p.kind].ink), g.beginPath(), g.arc(a, b, r, 0, 7), g.fill();
    }
    for (const [p, a, b] of [...signs].reverse()) sign(g, p.kind, a, b);
    if (k < NAMED) return;
    const taken = [...boxes, ...signs.map(([, a, b]) => [a, b, R, R])];
    g.font = `650 11px ${FONT}`;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(251,246,232,.92)';
    for (const [p, a, b] of signs) {
      const w = p.name && g.measureText(p.name).width / 2, at = a + R + 4 + w;
      if (!w || !clear(taken, at, b, w, 6)) continue;
      taken.push([at, b, w, 6]);
      g.strokeText(p.name, a + R + 4, b + 0.5);
      g.fillStyle = KINDS[p.kind].ink;
      g.fillText(p.name, a + R + 4, b + 0.5);
    }
  }
}
/** The same sign on a button. */
const picture = (kind) => {
  const { ink, disc, square, sign: path } = KINDS[kind];
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${square ? `<rect x="1" y="1" width="22" height="22" rx="4" fill="${ink}"/>` : `<circle cx="12" cy="12" r="12" fill="${ink}"/>`}${!disc ? '' : square ? `<rect x="2.6" y="2.6" width="18.8" height="18.8" rx="2.8" fill="none" stroke="${disc}" stroke-width="1.6"/>` : `<circle cx="12" cy="12" r="10.4" fill="${disc}"/>`}<path fill="${!disc ? '#fff' : square ? disc : ink}" fill-rule="evenodd" d="${path}"/></svg>`;
};
