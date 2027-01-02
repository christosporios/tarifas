// The few things of a browser that the web's code expects around it.
globalThis.self = globalThis.window = globalThis;
globalThis.performance = { now: uptime };
globalThis.console = { log: (...a) => log(a.join(' ')), warn: (...a) => log(a.join(' ')), error: (...a) => log(a.join(' ')) };
globalThis.location = { search: '', hash: '', href: 'http://x/', hostname: 'x', protocol: 'http:', toString: () => 'http://x/' };
Object.assign(globalThis, { innerWidth: 852, innerHeight: 393, devicePixelRatio: 2, requestAnimationFrame: () => 1 });
globalThis.navigator = { userAgent: '' };
globalThis.addEventListener = () => {};
globalThis.matchMedia = () => ({ matches: false });
globalThis.localStorage = { getItem: (k) => globalThis.keptOn?.(k) ?? null, setItem(k, v) { globalThis.keepOn?.(k, String(v)); }, removeItem(k) { globalThis.keepOn?.(k, null); } };
if (globalThis.laterOn) {
  let ids = 0;
  const due = new Set(), later = (f, ms, again) => { const id = ++ids, go = () => { if (!due.has(id)) return; again ? laterOn(go, ms) : due.delete(id); f(); }; due.add(id), laterOn(go, ms || 0); return id; };
  globalThis.setTimeout = (f, ms) => later(f, ms), globalThis.setInterval = (f, ms) => later(f, ms, true);
  globalThis.clearTimeout = globalThis.clearInterval = (id) => void due.delete(id);
} else {
  let ids = 0;
  const due = new Set();
  globalThis.setTimeout = (f, ms) => { if (!(ms > 500)) return Promise.resolve().then(f), 0; const id = ++ids; due.add(id), waitOn(() => due.delete(id) && f(), ms); return id; }; // whatever is only to come a little later comes at once
  globalThis.clearTimeout = (id) => void due.delete(id);
}
globalThis.TextDecoder = class { decode(b) { if (globalThis.lettersOn) return lettersOn(b); b = b instanceof ArrayBuffer ? new Uint8Array(b) : b; let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return decodeURIComponent(escape(s)); } };
globalThis.URL = class { constructor(u) { (this.pathname = this.href = String(u)), (this.searchParams = new URLSearchParams()), (this.hash = ''); } toString() { return this.href; } };
globalThis.URLSearchParams = class { get(k) { return { q: 'phone', elder: '0' }[k] ?? null; } has() { return false; } }; // as much of everything as the web gives a phone
URLSearchParams.prototype.set = URLSearchParams.prototype.delete = () => {};
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
globalThis.atob ??= (t) => { let s = '', n = 0, bits = 0; for (const c of t) { const v = LETTERS.indexOf(c); if (v < 0) continue; (n = ((n << 6) | v) & 0xffffff), (bits += 6); if (bits > 7) (bits -= 8), (s += String.fromCharCode((n >> bits) & 255)); } return s; };
// the maker of films asks whether a fault is one of these
globalThis.DOMException ??= class extends Error { constructor(says, name = 'Error') { super(says); this.name = name; } };
// what somebody says to a passenger goes to the server this way
globalThis.btoa ??= (t) => { const out = []; for (let i = 0; i < t.length; i += 3) { const n = (t.charCodeAt(i) << 16) | (t.charCodeAt(i + 1) << 8) | t.charCodeAt(i + 2), left = t.length - i; out.push(LETTERS[n >> 18], LETTERS[(n >> 12) & 63], left > 1 ? LETTERS[(n >> 6) & 63] : '=', left > 2 ? LETTERS[n & 63] : '='); } return out.join(''); };
globalThis.AbortController = class { constructor() { this.signal = { aborted: false }; } abort() { this.signal.aborted = true; } };
globalThis.ImageBitmap = class {};
globalThis.Image = class extends ImageBitmap { async decode() { const b = await createImageBitmap(await (await fetch(this.src)).blob()); Object.assign(this, b); } };
const NAMED = { white: '#fff', black: '#000', transparent: 'rgba(0,0,0,0)', red: '#f00' };
const colour = (c) => {
  c = NAMED[c] ?? c;
  if (typeof c !== 'string') return [0, 0, 0, 0];
  if (c.startsWith('hsl')) {
    const [h, s, l, a = 1] = c.match(/[\d.]+/g).map(Number), k = (n) => (n + h / 30) % 12, m = (s / 100) * Math.min(l / 100, 1 - l / 100), f = (n) => l / 100 - m * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return [f(0), f(8), f(4), a];
  }
  if (c[0] !== '#') { const v = c.match(/[\d.]+/g).map(Number); return [v[0] / 255, v[1] / 255, v[2] / 255, v[3] ?? 1]; }
  const h = c.length < 6 ? [...c.slice(1)].map((x) => x + x).join('') : c.slice(1), n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, h.length > 6 ? parseInt(h.slice(6), 16) / 255 : 1];
};
/** A colour, or how one runs into the next. */
class Run {
  constructor(...at) { this.at = at, this.stops = []; }
  addColorStop(k, c) { this.stops.push(k, ...colour(c)); }
}
const ink = (k, v) => (v instanceof Run ? [k === 'fillStyle' ? 'fillRun' : 'strokeRun', v.at.length, ...v.at, v.stops.length / 5, ...v.stops] : [k, ...colour(v)]);
const STATE = { fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalCompositeOperation: 'source-over', font: '10px Arial', textAlign: 'start', textBaseline: 'alphabetic', lineCap: 'butt', lineJoin: 'miter', miterLimit: 10, globalAlpha: 1 };
/** Writes down what the web's code asks of a canvas; Paper.swift paints it in one go. Without Paper.swift nothing is painted, and nobody is told. */
class Pen {
  constructor() { this.ops = [], this.now = { ...STATE }, this.old = []; }
  measureText(s) { return { width: globalThis.measureOn ? measureOn(this.now.font, String(s)) : String(s).length * 12 }; }
  save() { this.old.push({ ...this.now }), this.ops.push('save'); }
  restore() { if (this.old.length) (this.now = this.old.pop()), this.ops.push('restore', 'font', this.now.font, 'textAlign', this.now.textAlign, 'textBaseline', this.now.textBaseline, ...ink('fillStyle', this.now.fillStyle)); }
  arc(x, y, r, a, b, back) { this.ops.push('ellipse', x, y, r, r, 0, a, b, back ? 1 : 0); }
  ellipse(x, y, a, b, turn, from, to, back) { this.ops.push('ellipse', x, y, a, b, turn, from, to, back ? 1 : 0); }
  roundRect(x, y, w, h, r) { this.ops.push('roundRect', x, y, w, h, Number([].concat(r ?? 0)[0])); }
  setLineDash(l) { this.ops.push('setLineDash', l.length, ...l); }
  strokeText(s, x, y) { this.ops.push('strokeText', '\u0001' + s, x, y); }
  fill(...a) { const rule = this.along(a); this.ops.push('fill', rule === 'evenodd' ? rule : ''); }
  stroke(...a) { this.along(a), this.ops.push('stroke'); }
  clip(...a) { this.along(a), this.ops.push('clip'); }
  along([p, ...rest]) { if (!(p instanceof Path2D)) return p; this.ops.push('beginPath', ...p.ops); return rest[0]; }
  fillText(s, x, y, most) { this.ops.push('fillText', '\u0001' + s, x, y, most ?? 0); }
  setTransform(a, b, c, d, e, f) { this.ops.push('setTransform', a, b, c, d, e, f); }
  getImageData(x, y, w, h) { const b = globalThis.dotsOn && dotsOn(this.canvas.drawn(), x, y, w, h); return { data: b ? new Uint8ClampedArray(b) : new Uint8ClampedArray(w * h * 4), width: w, height: h }; }
  createLinearGradient(...at) { return new Run(...at); }
  createRadialGradient(...at) { return new Run(...at); }
  drawImage(from, ...a) { const o = from.drawn ? from.drawn() : from.sheet; if (o) this.ops.push('drawImage', a.length, o, ...a); }
}
for (const k in STATE) Object.defineProperty(Pen.prototype, k, { get() { return this.now[k]; }, set(v) { (this.now[k] = v), this.ops.push(...(k.endsWith('Style') ? ink(k, v) : [k, v])); } });
for (const k of ['fillRect', 'clearRect', 'strokeRect', 'beginPath', 'closePath', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'translate', 'rotate', 'scale', 'transform']) Pen.prototype[k] = function (...a) { this.ops.push(k, ...a); };
Pen.prototype.putImageData = () => {};
/** A path of its own, also one written down as in an svg. */
class Path2D {
  constructor(d) { this.ops = []; if (d) this.read(d); }
  read(d) {
    const all = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g);
    let i = 0, what = '', x = 0, y = 0, fromX = 0, fromY = 0, bx = 0, by = 0, was = '';
    const n = () => Number(all[i++]);
    while (i < all.length) {
      if (/[a-z]/i.test(all[i])) what = all[i++];
      const k = what.toUpperCase(), own = what !== k, X = () => n() + (own ? x : 0), Y = () => n() + (own ? y : 0), smooth = (kinds) => (kinds.includes(was) ? [2 * x - bx, 2 * y - by] : [x, y]);
      if (k === 'M') (x = X()), (y = Y()), (fromX = x), (fromY = y), this.moveTo(x, y), (what = own ? 'l' : 'L');
      else if (k === 'L') (x = X()), (y = Y()), this.lineTo(x, y);
      else if (k === 'H') (x = X()), this.lineTo(x, y);
      else if (k === 'V') (y = Y()), this.lineTo(x, y);
      else if (k === 'C' || k === 'S') { const a = k === 'C' ? [X(), Y()] : smooth('CS'); (bx = X()), (by = Y()); const [u, v] = [X(), Y()]; this.bezierCurveTo(...a, bx, by, u, v), (x = u), (y = v); }
      else if (k === 'Q' || k === 'T') { [bx, by] = k === 'Q' ? [X(), Y()] : smooth('QT'); const [u, v] = [X(), Y()]; this.quadraticCurveTo(bx, by, u, v), (x = u), (y = v); }
      else if (k === 'A') {
        // the two circles through both points, see "conversion from endpoint to center" in the svg standard. Of its two flags the dots may be missing between them, and then they are read as one number
        let rx = Math.abs(n()), ry = Math.abs(n()); const turn = (n() * Math.PI) / 180, flag = () => { const f = all[i]; if (f.length > 1) return (all[i] = f.slice(1)), +f[0]; return i++, +f; }, large = flag(), sweep = flag(), u = X(), v = Y();
        const c = Math.cos(turn), s = Math.sin(turn), hx = (x - u) / 2, hy = (y - v) / 2, px = c * hx + s * hy, py = c * hy - s * hx, over = Math.sqrt((px / rx) ** 2 + (py / ry) ** 2);
        if (over > 1) (rx *= over), (ry *= over);
        const q = (px / rx) ** 2 + (py / ry) ** 2, f = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, 1 / q - 1)), cx = (f * rx * py) / ry, cy = (-f * ry * px) / rx;
        this.ellipse(c * cx - s * cy + (x + u) / 2, s * cx + c * cy + (y + v) / 2, rx, ry, turn, Math.atan2((py - cy) / ry, (px - cx) / rx), Math.atan2((-py - cy) / ry, (-px - cx) / rx), !sweep), (x = u), (y = v);
      } else if (k === 'Z') this.closePath(), (x = fromX), (y = fromY);
      was = k;
    }
  }
}
for (const k of ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'closePath', 'rect', 'arc', 'ellipse', 'roundRect']) Path2D.prototype[k] = Pen.prototype[k];
globalThis.Path2D = Path2D;
/** The words of Paper.swift, by their number: it is much faster to hand over numbers. The same list is there. */
const WORDS = new Map(['fillStyle', 'strokeStyle', 'lineWidth', 'globalAlpha', 'miterLimit', 'lineCap', 'lineJoin', 'font', 'textAlign', 'textBaseline', 'fillRect', 'clearRect', 'strokeRect', 'beginPath', 'closePath', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'roundRect', 'ellipse', 'fill', 'stroke', 'clip', 'save', 'restore', 'translate', 'rotate', 'scale', 'transform', 'setTransform', 'setLineDash', 'strokeText', 'fillText', 'fillRun', 'strokeRun', 'globalCompositeOperation', 'drawImage'].map((w, i) => [w, i]));
const packed = (ops) => {
  const n = new Float64Array(ops.length), more = [];
  for (let i = 0; i < ops.length; i++) { const o = ops[i]; n[i] = typeof o === 'number' ? o : typeof o === 'boolean' ? +o : WORDS.get(o) ?? more.push(o[0] === '\u0001' ? o.slice(1) : o) - 1; } // a sign may say just what one of the words does
  return [n, more];
};
globalThis.OffscreenCanvas = class {
  constructor(w, h) { (this.width = w), (this.height = h); }
  getContext(kind) { return kind === '2d' ? (this.pen ??= Object.assign(new Pen(), { canvas: this })) : new Proxy({}, { get: () => () => {} }); } // any other kind only wants to know what the graphics card is called
  transferToImageBitmap() { const b = new ImageBitmap(); if (globalThis.paintOn && this.pen) b.sheet = paintOn(this.width, this.height, ...packed(this.pen.ops)); this.pen = null; return b; }
  /** What is on it by now, for somebody who goes on painting. */
  drawn() {
    const { pen, width: w, height: h } = this;
    if (!globalThis.boardOn || !pen) return null;
    if (!this.board || this.of !== `${w} ${h}`) (this.of = `${w} ${h}`), (this.board = boardOn(w, h));
    if (pen.ops.length) goOn(this.board, ...packed(pen.ops.splice(0)));
    return this.board;
  }
};
globalThis.fonts = { add() {} };
globalThis.FontFace = class { constructor(name, data) { this.name = name; this.data = data; } async load() { if (!globalThis.faceOf?.(this.name, this.data)) throw new Error('no ' + this.name); } };
/** What the web makes for its page is made here too, and nobody sees it. */
const element = () => {
  let html = '';
  const kids = [], e = Object.assign(new OffscreenCanvas(), { children: kids, style: { setProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, append: (...a) => void kids.push(...a), setAttribute() {}, addEventListener() {}, focus() {}, blur() {}, remove() {}, querySelector: () => element() });
  return Object.defineProperties(e, { innerHTML: { get: () => html, set(h) { html = h, kids.length = 0; for (const _ of h.matchAll(/<\w+/g)) kids.push(element()); } }, firstChild: { get: () => kids[0] }, lastChild: { get: () => kids.at(-1) } });
};
globalThis.document = { createElement: element, body: { classList: { add() {}, remove() {}, toggle() {}, contains: (c) => c === 'touch' && !!globalThis.laterOn } }, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
globalThis.Blob = class { constructor(p) { this.p = p; } async arrayBuffer() { const b = this.p[0]; return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } async text() { return new TextDecoder().decode(this.p[0]); } };
/** What lies on the web as files: `SHARED` in src/files.js. */
const FILES = new RegExp(`^(map|levels|south|pieces|photo|voices|cars|${Object.keys(globalThis.CITIES ?? {}).join('|')})/`);
globalThis.fetch = async (u) => {
  const at = String(u?.href ?? u).replace(/^https?:\/\/[^/]+/, '').replace(/^\.?\//, '');
  let b = readBytes(at), status = b ? 200 : 404;
  if (!b && FILES.test(at) && globalThis.filesOn) [status, b] = await new Promise((ok) => filesOn(at, (...a) => ok(a)));
  if (!status) throw new Error('nobody there');
  let done = !b;
  return { ok: !!b, status, headers: { get: () => '' }, arrayBuffer: async () => b, text: async () => new TextDecoder().decode(b), blob: async () => new Blob([new Uint8Array(b)]), json: async () => JSON.parse(new TextDecoder().decode(b)), body: { getReader: () => ({ read: async () => (done ? { done } : ((done = true), { done: false, value: new Uint8Array(b) })) }) } };
};
