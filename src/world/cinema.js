// The fronts of the cinemas: a lit canopy with the film of the week, a sign down the wall, and the foyer behind its glass doors.
// Where they stand and what they are called comes from the map (tools/avenues.mjs). The films are ours: none of them exists.
import { rnd } from '../../tools/grid.mjs';
import { CINEMAS } from './avenues-map.js';
import { type } from './letters.js';

/** What is on, and what it says below. */
export const FILMS = [
  ['ΚΕΝΤΡΟ ΔΕΝ ΠΑΩ', 'ΔΡΑΜΑ. ΔΙΑΡΚΕΙΑ: ΑΝΑΛΟΓΩΣ ΤΗΝ ΚΙΝΗΣΗ'],
  ['Ο ΥΔΡΑΥΛΙΚΟΣ ΕΡΧΕΤΑΙ', 'ΕΠΙΣΤΗΜΟΝΙΚΗΣ ΦΑΝΤΑΣΙΑΣ'],
  ['ΨΙΛΑ ΔΕΝ ΕΧΕΤΕ;', 'ΘΡΙΛΕΡ'],
  ['ΠΕΡΑΣΤΕ ΑΥΡΙΟ', '18Η ΕΒΔΟΜΑΔΑ'],
  ['ΜΙΑ ΘΕΣΗ ΠΑΡΚΙΝΓΚ', 'ΒΑΣΙΣΜΕΝΟ ΣΕ ΦΗΜΕΣ'],
  ['ΤΟ ΣΥΣΤΗΜΑ ΕΠΕΣΕ', 'ΜΕΡΟΣ ΤΕΤΑΡΤΟ'],
  ['ΠΟΙΟΣ ΕΙΝΑΙ ΤΕΛΕΥΤΑΙΟΣ;', 'ΕΡΓΟ ΜΕ ΠΟΛΛΑ ΠΡΟΣΩΠΑ'],
  ['ΣΕ ΠΕΝΤΕ ΛΕΠΤΑ ΕΙΜΑΙ ΕΚΕΙ', 'ΔΙΑΡΚΕΙΑ: ΤΡΕΙΣ ΩΡΕΣ'],
  ['Η ΓΕΝΙΚΗ ΣΥΝΕΛΕΥΣΗ', 'ΠΟΛΕΜΙΚΗ. ΓΥΡΙΣΤΗΚΕ ΣΕ ΠΙΛΟΤΗ'],
  ['ΑΦΗΣΑ ΤΑ ΑΛΑΡΜ', 'ΕΠΙΣΤΡΕΦΕΙ ΑΜΕΣΩΣ'],
  ['ΧΩΡΙΣ ΑΠΟΔΕΙΞΗ', 'ΝΤΟΚΙΜΑΝΤΕΡ'],
];
/** The open-air ones play from May to September. The rest of the year this hangs there. */
export const SHUT = ['ΚΛΕΙΣΤΟΝ ΛΟΓΩ ΧΕΙΜΩΝΑ', 'ΤΟ ΔΕΥΤΕΡΟ ΜΕΡΟΣ ΤΟΝ ΜΑΪΟ'];

const WIDE = 9, LEAST = 4.2, FAR = 40; // metres: the front, the narrowest one, and from the place on the map to its wall
const DEEP = 1.5, HIGH = 1.55, BAND = 0.5; // metres: the canopy, and the part of its front with the name of the cinema
const RED = 0x7c1420, GOLD = '#ffd36b', INK = '#17181b';

/** The cinemas in the piece of the map that starts at ox, oz: [x, z from there, name, open-air, which film]. */
export const cinemasIn = (ox, oz, size) => CINEMAS.flatMap(([x, z, name, air], k) => (x / 10 >= ox && x / 10 < ox + size && z / 10 >= oz && z / 10 < oz + size ? [[x / 10 - ox, z / 10 - oz, name, !!air, k % FILMS.length]] : []));

/** The stretch of wall that becomes the front of the cinema at x, z: { W, from, to }, in bays. walls: those of the piece, as fronts() in chunk.worker.js knows them. */
export function stretch(walls, x, z) {
  let best = null, least = FAR;
  for (const W of walls) {
    if (W.len < LEAST || W.b.height < 3.6 || W.back) continue;
    const u = (x - W.B[0]) * W.r[0] + (z - W.B[1]) * W.r[1], t = Math.max(0, Math.min(W.len, u)), d = Math.hypot(W.B[0] + W.r[0] * t - x, W.B[1] + W.r[1] * t - z) + (W.len < WIDE ? 3 : 0) + (W.busy ? 0 : 4);
    if (d >= least) continue;
    const { n } = W.w, most = Math.min(n, Math.max(1, Math.round(WIDE / W.bay)));
    let cost = 1e9, got = null;
    for (let size = most; size > 0 && size * W.bay >= LEAST; size--) for (let from = 0; from + size <= n; from++) {
      let c = Math.abs((from + size / 2) * W.bay - t) + (most - size) * 3;
      for (let k = from; k < from + size; k++) c += W.by[k] ? 1e6 : W.bays[k] === 'd' ? 12 : 0; // the door to the flats stays, if there is room beside it
      if (c < cost) (cost = c), (got = { W, from, to: from + size });
    }
    if (got && cost < 1e6) (least = d), (best = got);
  }
  return best;
}

/** Puts it up. s: the entry of fronts(). flat, want: as in signsMesh. */
export function marquee(P, L, s, want, flat) {
  const { u0, u1, at, y, r, n, name, W, film, shut } = s, m = u1 - u0, mid = (u0 + u1) / 2, [title, line] = shut ? SHUT : FILMS[film];
  const p = (u, o, v) => { const [x, z] = at(u, o); return [x, y + v, z]; }, side = (e) => [-n[0] * e, -n[1] * e], pw = Math.round((m / (HIGH - BAND)) * 72);
  // the foyer, over the shop windows that the wall has there
  const low = W.b.y - 0.4 - y;
  flat(want('foyer' + pw + shut, pw, 200, (g) => foyer(g, pw, 200, shut)), ...p(mid, 0.07, low / 2), r, m / 2, -low / 2, shut ? 0 : 0.42);
  // the canopy
  P.box(p(mid, DEEP / 2, 0), r, n, m / 2, DEEP / 2, HIGH, L.plain, RED);
  flat(want('cinema' + name + pw, pw, 34, (g) => { g.fillStyle = '#6b101a', g.fillRect(0, 0, pw, 34), words(g, name.toLocaleUpperCase('el').normalize('NFD').replace(/\u0301/g, ''), 'slab', 27, GOLD, pw / 2, 27, pw - 20); }), ...p(mid, DEEP + 0.02, HIGH - BAND / 2), r, m / 2, BAND / 2, shut ? 0 : 1.1);
  flat(want('film' + title + pw, pw, 72, (g) => {
    panel(g, pw, 72);
    words(g, title, 'tight', 38, INK, pw / 2, 41, pw - 28), words(g, line, 'plain', 16, '#a81e28', pw / 2, 62, pw - 28);
  }), ...p(mid, DEEP + 0.02, (HIGH - BAND) / 2), r, m / 2, (HIGH - BAND) / 2, shut ? 0 : 0.3);
  const today = want('today' + shut, 104, 72, (g) => (panel(g, 104, 72), words(g, shut ? 'ΑΥΛΑΙΑ' : 'ΣΗΜΕΡΑ', 'tight', 27, '#a81e28', 52, 46, 88)));
  for (const e of [-1, 1]) flat(today, ...p(mid + e * (m / 2 + 0.02), DEEP / 2, (HIGH - BAND) / 2), side(e), DEEP / 2, (HIGH - BAND) / 2, shut ? 0 : 0.3);
  // bulbs underneath
  const down = [0, -1, 0], pad = (u, o, h, v, layer, col) => P.quad(p(u - h, o - h, v), p(u + h, o - h, v), p(u + h, o + h, v), p(u - h, o + h, v), down, layer, col);
  P.quad(p(u0 + 0.06, 0.02, -0.01), p(u1 - 0.06, 0.02, -0.01), p(u1 - 0.06, DEEP - 0.06, -0.01), p(u0 + 0.06, DEEP - 0.06, -0.01), down, L.plain, 0xe9dcc0);
  for (const o of [0.4, DEEP - 0.32]) for (let k = 0, all = Math.round(m / 0.75); k < all; k++) pad(u0 + ((k + 0.5) * m) / all, o, 0.075, -0.02, shut ? L.plain : L.globe, 0xfff0d0);
  // and the sign down the wall, seen from along the street: where there are balconies it stands in front of them
  const { b, w, bay, len } = W, balcony = (u) => { const k = Math.floor(u / bay); return b.levels > 1 && k >= w.b0 && k < w.b1; };
  const ends = [u1 - 0.3, u0 + 0.3].map((u) => Math.max(0.3, Math.min(len - 0.3, u))), u = ends.find((e) => !balcony(e)) ?? ends[0], o = balcony(u) ? DEEP + 0.05 : 0.68;
  const hh = Math.max(1.35, Math.min(2.7, (b.y + b.height - y - HIGH - 0.6) / 2)), v = HIGH + 0.25 + hh;
  const post = want('sinema', 56, 330, (g) => { g.fillStyle = '#7c1420', g.fillRect(0, 0, 56, 330), g.strokeStyle = GOLD, g.lineWidth = 3, g.strokeRect(3, 3, 50, 324); [...'ΣΙΝΕΜΑ'].forEach((l, k) => words(g, l, 'tight', 48, GOLD, 28, 54 + k * 52, 44)); });
  P.box(p(u, o, v - hh), r, n, 0.06, 0.46, hh * 2, L.plain, RED);
  for (const e of [-0.7, 0.7]) P.box(p(u, (o - 0.44) / 2, v + e * hh), r, n, 0.03, Math.max(0.05, (o - 0.44) / 2), 0.06, L.plain, 0x3a3d40);
  for (const e of [-1, 1]) flat(post, ...p(u + e * 0.075, o, v), side(e), 0.45, hh - 0.02, shut ? 0 : 1.3);
}

function words(g, text, face, size, ink, x, y, most) {
  (g.fillStyle = ink), (g.textAlign = 'center'), (g.font = type(face, size, 700)), g.fillText(text, x, y, most);
}
function panel(g, w, h) {
  (g.fillStyle = '#efe3c4'), g.fillRect(0, 0, w, h), (g.strokeStyle = '#a81e28'), (g.lineWidth = 5), g.strokeRect(2.5, 2.5, w - 5, h - 5);
}
/** What one sees under the canopy: posters in their cases, glass doors with the bar behind them, and the box office. */
function foyer(g, w, h, shut) {
  const box = (x, y, bw, bh, col) => ((g.fillStyle = col), g.fillRect(x, y, bw, bh)), floor = h - 24;
  box(0, 0, w, h, '#4d1218'), box(0, floor, w, 24, '#4a4238');
  for (let x = 0; x < w; x += 22) box(x, 0, 1, floor, 'rgba(0,0,0,.25)');
  box(0, floor - 16, w, 16, '#2a2422');
  const door = 46, n = Math.max(2, Math.min(6, Math.floor((w - 210) / door))), x0 = Math.round((w - n * door) / 2 - 14), top = 26;
  if (!shut) {
    // the bar: a warm wall, a machine full of popcorn, people's backs would be too much
    const light = g.createLinearGradient(0, top, 0, floor);
    light.addColorStop(0, '#ffdf9a'), light.addColorStop(0.55, '#d9963f'), light.addColorStop(1, '#5a2c16');
    box(x0, top, n * door, floor - top, light);
    box(x0 + 8, floor - 62, n * door - 16, 44, '#7a2a1c'), box(x0 + 8, floor - 66, n * door - 16, 5, '#e8d9b8');
    box(x0 + n * door * 0.28, floor - 104, 34, 38, '#b3202a'), box(x0 + n * door * 0.28 + 4, floor - 98, 26, 28, '#fff3c4');
    for (let k = 0; k < 5; k++) box(x0 + n * door * 0.55 + k * 11, floor - 80, 7, 14, ['#c8323a', '#2f6fb0', '#e8b23a'][k % 3]);
  } else box(x0, top, n * door, floor - top, '#16181b');
  for (let k = 0; k < n; k++) {
    const x = x0 + k * door;
    (g.strokeStyle = shut ? '#6b6250' : '#c9a24a'), (g.lineWidth = 4), g.strokeRect(x + 2, top, door - 4, floor - top);
    box(k % 2 ? x + 8 : x + door - 12, top + 72, 4, 34, shut ? '#6b6250' : '#f0d488');
    if (shut) for (let v = top + 8; v < floor; v += 8) box(x + 4, v, door - 8, 1.5, '#4c5054');
  }
  if (shut) box(x0 + door - 24, 84, 48, 34, '#f1ecdc'), words(g, 'ΚΑΛΟ', 'plain', 11, INK, x0 + door, 98, 42), words(g, 'ΧΕΙΜΩΝΑ', 'plain', 11, INK, x0 + door, 111, 44);
  // what comes next, to the left
  const cases = Math.max(1, Math.floor((x0 - 8) / 62));
  for (let k = 0; k < cases; k++) {
    const x = x0 - 60 - k * 62, [sky, thing] = [['#1f3d5c', '#e8b23a'], ['#8e2a2a', '#f1e6cc'], ['#23513f', '#e0573a']][k % 3];
    if (x < 2) break;
    box(x, 40, 50, 92, '#c9a24a'), box(x + 3, 43, 44, 86, shut ? '#8d8574' : sky);
    if (shut) continue;
    (g.fillStyle = thing), g.beginPath(), k % 2 ? g.arc(x + 25, 80, 15, 0, 7) : (g.moveTo(x + 25, 56), g.lineTo(x + 42, 106), g.lineTo(x + 8, 106)), g.fill();
    words(g, ['ΠΡΟΣΕΧΩΣ', 'ΣΥΝΤΟΜΑ', 'ΘΑ ΔΟΥΜΕ'][k % 3], 'tight', 9, '#fff', x + 25, 122, 40);
  }
  // the box office
  const bx = x0 + n * door + 12, bw = Math.min(84, w - bx - 6);
  if (bw < 40) return;
  box(bx, 36, bw, 20, '#c9a24a'), words(g, 'ΤΑΜΕΙΟ', 'tight', 15, INK, bx + bw / 2, 51, bw - 6);
  box(bx, 58, bw, 58, shut ? '#26292c' : '#ffe9b8'), box(bx - 3, 116, bw + 6, 6, '#c9a24a');
  if (!shut) box(bx + bw / 2 - 12, 82, 24, 34, '#3c4a5c'), (g.fillStyle = '#d9a986'), g.beginPath(), g.arc(bx + bw / 2, 76, 9, 0, 7), g.fill();
  if (!shut) box(bx + 6, 122, bw - 12, 26, '#f7f3e6'), words(g, 'ΔΕΝ ΕΧΩ ΨΙΛΑ', 'plain', 11, '#a81e28', bx + bw / 2, 139, bw - 18);
}
