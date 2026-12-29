// The picture on the screen of the GPS (gps.js): the streets ahead as one sees them from behind and above the cab, the way as Ariadne's red thread, and the next turn in the blue of Greek road signs.
// Nothing here knows about the cab: it gets a canvas and what there is to say, so that a page can show it by itself. small: for a phone, where only the arrow and the metres can be read.
import { KINDS } from '../ui/atlas.js';

const FONT = '"Arial Narrow", Arial, sans-serif';
const DAY = { land: '#cfc39b', side: '#fffdf2', edge: '#8f8259', main: '#f5b52e', rim: '#8a5f14', sky: ['#5f9bd8', '#c4dcec'], sign: '#0b4aa0', bar: '#14233a', ink: '#ffffff', thread: '#d2161e', dark: '#7d0a10', light: '#ff8a7a' };
const NIGHT = { land: '#151b2b', side: '#4a5678', edge: '#262f47', main: '#8b7a45', rim: '#4b4229', sky: ['#05070d', '#1b2440'], sign: '#0a3270', bar: '#080d18', ink: '#dfe6f5', thread: '#f0343a', dark: '#6d0c12', light: '#ff9d90' };
const BACK = 62, CLOSE = 10; // metres: from the eye to the cab, along the ground, and the nearest that is drawn
const ROADS = 1.2; // by the streets it is so many times as far as through the air, as in game/petrol.js

/** «850 μ» or «1,2 χλμ» */
export function far(m) {
  if (m >= 950) return [(Math.round(m / 100) / 10).toLocaleString('el', { maximumFractionDigits: m < 9950 ? 1 : 0 }), 'χλμ'];
  const by = m > 300 ? 50 : 10;
  return [String(Math.max(m < 5 ? 0 : 10, Math.round(m / by) * by)), 'μ'];
}
/** How far round the arrow points, in degrees to the right. */
const ROUND = { turn: 90, slant: 45, sharp: 135, keep: 28, over: 0, under: 0, bridge: 0, back: 180 };
/** The arrow of a turn in a box of s by s pixels round x, y. turn: { kind, side }, or null for straight on. */
export function arrow(g, turn, x, y, s, ink) {
  const kind = turn?.kind ?? 'over', a = ((ROUND[kind] * (turn?.side || 1)) * Math.PI) / 180, w = s * 0.17, u = s / 2;
  g.save();
  g.translate(x, y);
  g.strokeStyle = g.fillStyle = ink;
  g.lineWidth = w;
  g.lineJoin = 'round', g.lineCap = 'butt';
  const head = (px, py, r) => { g.save(), g.translate(px, py), g.rotate(r), g.beginPath(), g.moveTo(-w * 1.35, 0), g.lineTo(0, -w * 1.75), g.lineTo(w * 1.35, 0), g.closePath(), g.fill(), g.restore(); };
  g.beginPath();
  if (kind === 'back') {
    const k = -(turn.side || -1), r = u * 0.42; // back over the left as a rule
    g.moveTo(r * k, u * 0.85), g.lineTo(r * k, -u * 0.2), g.arc(0, -u * 0.2, r, k > 0 ? 0 : Math.PI, k > 0 ? Math.PI : 0, k > 0), g.lineTo(-r * k, u * 0.2), g.stroke();
    head(-r * k, u * 0.18, Math.PI);
  } else if (!a) {
    g.moveTo(0, u * 0.85), g.lineTo(0, -u * 0.4), g.stroke();
    head(0, -u * 0.38, 0);
    if (kind !== 'over') { // down into the underpass, or up the bridge: a line over it or under it
      g.lineWidth = w * 0.7, g.beginPath();
      if (kind === 'under') g.arc(0, u * 0.3, u * 0.72, Math.PI, 0);
      else g.moveTo(-u * 0.75, u * 0.62), g.quadraticCurveTo(-u * 0.3, u * 0.05, 0, u * 0.05), g.quadraticCurveTo(u * 0.3, u * 0.05, u * 0.75, u * 0.62);
      g.stroke();
    }
  } else {
    const k = Math.sign(a), b = Math.abs(a), l = u * (b > 1.8 ? 0.62 : 0.72), x0 = -k * u * (b > 1 ? 0.42 : 0.25), y0 = b > 1.8 ? -u * 0.42 : b > 1 ? -u * 0.2 : 0, ex = x0 + Math.sin(a) * l, ey = y0 - Math.cos(b) * l;
    if (kind === 'keep') g.save(), (g.globalAlpha = 0.35), g.beginPath(), g.moveTo(x0, y0 + w * 0.2), g.lineTo(x0 - Math.sin(a) * l * 1.25, ey - w), g.stroke(), g.restore(), g.beginPath(); // the way not taken
    g.moveTo(x0, u * 0.85), g.lineTo(x0, y0), g.lineTo(ex, ey), g.stroke();
    head(ex, ey, a);
  }
  g.restore();
}

/** s: { nav, x, z, h where the cab is and which way it points, line: the way as [x, z, ...], end: [x, z] of the pin or null, near: 0 to 1, how close the next turn is, night: 0 or 1,
    shows: see Gps, turn, then: the turn right after it, left: metres, time: seconds, says: a line instead of the street, on: the street one is in, hint,
    fuel: the petrol stations of the city, each with its x and z, garages: the garages, and next: the nearest one, as { s, metres } }. */
export function paint(g, W, H, s, small) {
  const C = s.night ? NIGHT : DAY;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.textBaseline = 'alphabetic';
  if (s.shows === 'off') return (g.fillStyle = '#000'), g.fillRect(0, 0, W, H);
  if (s.shows === 'sky' || s.shows === 'bye') return hello(g, W, H, C, s, small);
  const way = s.shows === 'way', box = way ? (small ? W * 0.47 : W * 0.3) : 0, top = small ? (way ? 0 : H * 0.3) : H * 0.2;
  streets(g, W, H, s, C, box, top, small);
  if (!pumps(g, W, H, s, box, top, small) && s.next) nearest(g, W, H, s, C, box, top, small);
  taxi(g, H, box + (W - box) / 2, H * (small ? 0.72 : 0.76));
  g.fillStyle = C.sign;
  if (!small || !way) {
    g.fillRect(0, 0, W, top);
    g.fillStyle = C.ink;
    g.textAlign = 'left';
    fit(g, s.says, W * 0.035, top * 0.72, W * 0.93, top * (small ? 0.62 : 0.62), 700);
  }
  if (way) {
    // the blue sign: which way, and in how many metres
    g.fillStyle = C.sign;
    g.fillRect(0, top, box, H - top);
    const tall = H - top, metres = s.turn ? s.turn.at : s.left, size = tall * (small ? 0.54 : 0.5);
    s.turn ? arrow(g, s.turn, box / 2, top + tall * 0.33, size, C.ink) : flag(g, box / 2, top + tall * 0.33, size * 0.8, C);
    g.fillStyle = C.ink;
    g.textAlign = 'center';
    if (metres !== undefined) fit(g, far(metres).join(' '), box / 2, top + tall * 0.9, box * 0.9, tall * (small ? 0.32 : 0.25), 700);
    if (s.then && !small) {
      // and at once the next one
      const q = tall * 0.2, x = box, y = top;
      g.fillStyle = C.sign, g.fillRect(x, y, q * 1.25, q * 1.25);
      g.fillStyle = 'rgba(255,255,255,.35)', g.fillRect(x, y, 2, q * 1.25);
      arrow(g, s.then, x + q * 0.62, y + q * 0.62, q, C.ink);
    }
  }
  if (small && !way) return;
  // the foot: how far and how long, or where one is
  const low = H * (small ? 0.24 : 0.13), y = H - low;
  g.fillStyle = C.bar;
  g.fillRect(box, y, W - box, low);
  g.fillStyle = C.ink;
  const size = low * 0.66, base = y + low * 0.74, pad = W * 0.02;
  if (way) {
    g.textAlign = 'right';
    fit(g, far(s.left).join(' '), W - pad, base, (W - box) * 0.5, size, 700);
    g.textAlign = 'left';
    const m = Math.max(1, Math.round(s.time / 60));
    if (!small) fit(g, m === 1 ? '1 λεπτό' : `${m} λεπτά`, box + pad, base, (W - box) * 0.4, size, 700);
  } else {
    g.textAlign = 'left';
    if (s.on) fit(g, s.on, pad * 1.6, base, W * (s.hint ? 0.62 : 0.95), size, 600);
    g.textAlign = 'right';
    if (s.hint) fit(g, s.hint, W - pad * 1.6, base, W * 0.3, size * 0.9, 600);
  }
}
/** Text no wider than it may be. */
function fit(g, t, x, y, w, size, weight) {
  g.font = `${weight} ${Math.round(size)}px ${FONT}`;
  g.fillText(t, x, y, w);
}
/** While it starts, and for a moment when it is switched off: whose thread it is. */
function hello(g, W, H, C, s, small) {
  g.fillStyle = C.bar;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = C.thread;
  g.lineWidth = H * 0.022;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath(); // a labyrinth, or the ball of thread
  for (let i = 0; i <= 150; i++) {
    const t = i / 150, a = Math.PI * (0.5 - 7 * (1 - t)), r = H * 0.03 + t * H * 0.15; // it ends below, on its way to the left
    g.lineTo(W / 2 + Math.cos(a) * r, H * 0.3 + Math.sin(a) * r);
  }
  g.quadraticCurveTo(W * 0.2, H * 0.49, -W * 0.05, H * 0.4);
  g.stroke();
  g.fillStyle = C.ink;
  g.textAlign = 'center';
  fit(g, 'Α Ρ Ι Α Δ Ν Η', W / 2, H * 0.68, W * 0.9, H * 0.15, 700);
  g.globalAlpha = 0.75;
  fit(g, s.says, W / 2, H * 0.88, W * 0.92, H * (small ? 0.11 : 0.085), 400);
  g.globalAlpha = 1;
}
function flag(g, x, y, s, C) {
  const n = 4, q = (s * 0.62) / n, left = x - s * 0.28, up = y - s * 0.5;
  g.fillStyle = C.ink;
  g.fillRect(left - q * 0.5, up, q * 0.45, s * 1.05);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) (g.fillStyle = (i + j) % 2 ? '#c9261c' : '#fff'), g.fillRect(left + i * q, up + j * q, q + 0.5, q + 0.5);
}

/** From where one looks: the middle of the picture and its horizon in pixels, which way the cab points, what makes metres into pixels, and how many metres of streets there are. */
function eye(W, H, s, box, top, small) {
  const hor = top + (H - top) * 0.14, foot = H * (small ? 0.72 : 0.76), zoom = (H / 360) * (1.35 + 1.5 * (s.near || 0));
  return { mid: box + (W - box) / 2, hor, c: Math.cos(s.h), n: Math.sin(s.h), deep: (foot - hor) * BACK, wide: zoom * BACK, reach: small ? 190 : 300 };
}
/** The pump of the paper map, but on a white plate and as large as it can be there: on the windscreen the whole screen is no wider than a thumb. r: from its middle to its edge. */
function pump(g, x, y, r, kind = 'fuel') {
  const { ink, sign } = KINDS[kind];
  g.save();
  g.translate(x, y);
  g.fillStyle = ink, g.fillRect(-r, -r, r * 2, r * 2);
  g.fillStyle = '#fff', g.fillRect(-r * 0.88, -r * 0.88, r * 1.76, r * 1.76);
  g.scale(r / 8.6, r / 8.6), g.translate(-11.9, -12); // the pump is about 13 wide and high, in the middle of 24
  g.fillStyle = ink;
  g.fill(new Path2D(sign), 'evenodd');
  g.restore();
}
/** The petrol stations and the garages in sight, each on a post where it stands. Returns how many of the first there are. */
function pumps(g, W, H, s, box, top, small) {
  const { mid, hor, c, n, deep, wide, reach } = eye(W, H, s, box, top, small), r = H * (small ? 0.125 : 0.085), seen = [];
  for (const [kind, all] of [['fuel', s.fuel], ['garage', s.garages]]) for (const { x, z } of all || []) {
    const d = (x - s.x) * c + (z - s.z) * n + BACK, a = mid + (((z - s.z) * c - (x - s.x) * n) * wide) / d;
    if (d > BACK * 0.8 && Math.hypot(x - s.x, z - s.z) < reach * 1.3 && a > box + r && a < W - r) seen.push([d, a, hor + deep / d, kind]);
  }
  for (const [, a, b, kind] of seen.sort((p, q) => q[0] - p[0])) { // the near ones last, before the others
    g.strokeStyle = '#2b1c49', g.lineWidth = Math.max(2, H * 0.012);
    g.beginPath(), g.moveTo(a, b), g.lineTo(a, b - r), g.stroke();
    pump(g, a, Math.max(b - r * 1.7, top + r + 2), r, kind); // whole, also right under the bar
  }
  return seen.filter(([, , , kind]) => kind === 'fuel').length;
}
/** None in sight, which is so most of the time: in the corner stands how far the nearest one is, and on which side. */
function nearest(g, W, H, s, C, box, top, small) {
  const { s: { x, z }, metres } = s.next, h = H * (small ? 0.27 : 0.19), y = top + h / 2, r = h * 0.41, size = h * 0.7, t = far(metres * ROADS).join(' ');
  g.font = `700 ${Math.round(size)}px ${FONT}`;
  const wide = Math.min(g.measureText(t).width, W - box - h * 1.93), left = W - wide - h * 1.93; // beside the blue sign of a phone there is little room
  g.fillStyle = C.bar;
  g.fillRect(left, top, W - left, h);
  pump(g, left + h * 0.5, y, r);
  g.save();
  g.translate(left + h * 1.36, y), g.rotate(Math.atan2(z - s.z, x - s.x) - s.h);
  g.beginPath(), g.moveTo(0, -r), g.lineTo(r * 0.8, r * 0.85), g.lineTo(0, r * 0.4), g.lineTo(-r * 0.8, r * 0.85), g.closePath();
  g.fillStyle = '#ffc400', g.fill();
  g.restore();
  g.fillStyle = C.ink;
  g.textAlign = 'left';
  g.fillText(t, left + h * 1.8, y + size * 0.36, wide);
}
/** The cab, a yellow arrow. */
function taxi(g, H, mid, foot) {
  const q = H * 0.075;
  g.beginPath(), g.moveTo(mid, foot - q * 1.15), g.lineTo(mid + q * 0.85, foot + q * 0.7), g.lineTo(mid, foot + q * 0.3), g.lineTo(mid - q * 0.85, foot + q * 0.7), g.closePath();
  g.fillStyle = '#ffc400', g.strokeStyle = '#1a1405', g.lineWidth = H * 0.014, g.lineJoin = 'round', g.stroke(), g.fill();
}
/** The streets from behind the cab, in what is left of the screen beside the sign and under the bar. */
function streets(g, W, H, s, C, box, top, small) {
  const { mid, hor, c, n, deep, wide, reach } = eye(W, H, s, box, top, small);
  const sky = g.createLinearGradient(0, top, 0, hor);
  sky.addColorStop(0, C.sky[0]), sky.addColorStop(1, C.sky[1]);
  g.fillStyle = sky, g.fillRect(box, top, W - box, hor - top + 1);
  g.fillStyle = C.land, g.fillRect(box, hor, W - box, H - hor);
  g.save();
  g.beginPath(), g.rect(box, hor, W - box, H - hor), g.clip();
  /** By kind of line: pieces of street as [x, y, how wide there, and the same for the other end], in pixels. */
  const lines = { side: [], main: [], thread: [] };
  const piece = (kind, ax, az, bx, bz, metres) => {
    let d0 = (ax - s.x) * c + (az - s.z) * n + BACK, r0 = (az - s.z) * c - (ax - s.x) * n, d1 = (bx - s.x) * c + (bz - s.z) * n + BACK, r1 = (bz - s.z) * c - (bx - s.x) * n;
    if (d0 < CLOSE && d1 < CLOSE) return;
    if (d0 < CLOSE) (r0 += ((r1 - r0) * (CLOSE - d0)) / (d1 - d0)), (d0 = CLOSE);
    if (d1 < CLOSE) (r1 += ((r0 - r1) * (CLOSE - d1)) / (d0 - d1)), (d1 = CLOSE);
    const x0 = mid + (r0 * wide) / d0, x1 = mid + (r1 * wide) / d1;
    if ((x0 < box - 40 && x1 < box - 40) || (x0 > W + 40 && x1 > W + 40)) return;
    lines[kind].push([x0, hor + deep / d0, (metres * wide) / d0, x1, hor + deep / d1, (metres * wide) / d1]);
  };
  /** All of a kind in one go, which is what a phone has time for. least: pixels, more: of an edge round it. */
  const ink = (kind, colour, least, more = 0) => {
    g.fillStyle = colour;
    g.beginPath();
    for (const [x0, y0, w0, x1, y1, w1] of lines[kind]) {
      const l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (y0 - y1) / l, uy = (x1 - x0) / l, p = Math.max(least, w0) / 2 + more, q = Math.max(least, w1) / 2 + more;
      g.moveTo(x0 + ux * p, y0 + uy * p), g.lineTo(x0 - ux * p, y0 - uy * p), g.lineTo(x1 - ux * q, y1 - uy * q), g.lineTo(x1 + ux * q, y1 + uy * q); // always the same way round, or two that cross would leave a hole
      if (p > 1) g.moveTo(x0 + p, y0), g.arc(x0, y0, p, 0, 7);
      if (q > 1) g.moveTo(x1 + q, y1), g.arc(x1, y1, q, 0, 7);
    }
    g.fill();
  };
  const cx = s.x + c * reach * 0.62, cz = s.z + n * reach * 0.62;
  for (const { e, k } of s.nav.hash.query(cx - reach, cz - reach, cx + reach, cz + reach)) if (e.cls < 6 && e.main) piece(e.cls < 3 ? 'main' : 'side', ...e.pts[k - 1], ...e.pts[k], Math.max(e.hw * 2, 6) * 1.15);
  for (let i = 2; i < s.line.length; i += 2) piece('thread', s.line[i - 2], s.line[i - 1], s.line[i], s.line[i + 1], 6.5);
  const thin = H * (small ? 0.011 : 0.004), thread = H * (small ? 0.03 : 0.016);
  ink('side', C.edge, thin, 1), ink('side', C.side, thin), ink('main', C.rim, thin * 1.7, 1.2), ink('main', C.main, thin * 1.7), ink('thread', C.dark, thread, 1.4), ink('thread', C.thread, thread);
  // twisted, as thread is
  g.strokeStyle = C.light;
  g.globalAlpha = 0.6;
  g.lineWidth = Math.max(1, H * 0.006);
  g.beginPath();
  for (const [x0, y0, w0, x1, y1, w1] of lines.thread) {
    const l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l, uy = (y1 - y0) / l;
    for (let q = 0; q < l; ) {
      const w = w0 + ((w1 - w0) * q) / l, x = x0 + ux * q, y = y0 + uy * q, a = w * 0.42;
      if (w > 5) g.moveTo(x - uy * a - ux * a * 0.7, y + ux * a - uy * a * 0.7), g.lineTo(x + uy * a + ux * a * 0.7, y - ux * a + uy * a * 0.7);
      q += Math.max(4, w * 0.8);
    }
  }
  g.stroke();
  g.globalAlpha = 1;
  if (s.end) {
    const d = (s.end[0] - s.x) * c + (s.end[1] - s.z) * n + BACK, r = (s.end[1] - s.z) * c - (s.end[0] - s.x) * n;
    if (d > CLOSE && d < reach * 1.6) flag(g, mid + (r * wide) / d, hor + deep / d - H * 0.07, H * 0.14, C);
  }
  g.restore();
}
