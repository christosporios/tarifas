// What a computer's browser has and web/phone.js, which runs before this, leaves out because a phone's scene does without it: a page of elements, timers, workers and WebGL.
// host: what src/js.rs does. The page is only made believe: what one sees of it is the web view's (src/page).
const WORKER = !!globalThis.WORKER, PAGE = !WORKER;
// CITIES: bundle.mjs writes it in front of web/phone.js. location: further down, where it is known where the page comes from
globalThis.URLSearchParams = class URLSearchParams {
  constructor(q = '') { this.all = typeof q === 'string' ? q.replace(/^\?/, '').split('&').filter(Boolean).map((p) => p.split('=').map((s) => decodeURIComponent(s.replace(/\+/g, ' ')))).map(([k, v = '']) => [k, v]) : Object.entries(q).map(([k, v]) => [k, String(v)]); }
  get(k) { return this.all.find(([n]) => n === k)?.[1] ?? null; } getAll(k) { return this.all.filter(([n]) => n === k).map(([, v]) => v); } has(k) { return this.all.some(([n]) => n === k); }
  set(k, v) { this.delete(k), this.all.push([k, String(v)]); } append(k, v) { this.all.push([k, String(v)]); } delete(k) { this.all = this.all.filter(([n]) => n !== k); }
  toString() { return this.all.map((p) => p.map(encodeURIComponent).join('=')).join('&'); } [Symbol.iterator]() { return this.all[Symbol.iterator](); } entries() { return this.all.values(); }
};
globalThis.URL = class URL {
  constructor(u, base) {
    u = String(u?.href ?? u);
    if (!/^[a-z]+:/i.test(u)) { const b = new URL(String(base?.href ?? base ?? 'http://x/')); u = b.origin + (u[0] === '/' ? u : b.pathname.replace(/[^/]*$/, '') + u); }
    const [, protocol, h = '', path = '/', q = '', hash = ''] = /^([a-z]+:)(?:\/\/([^/?#]*))?([^?#]*)(\?[^#]*)?(#.*)?$/i.exec(u);
    const at = []; for (const p of (path || '/').split('/').slice(1)) p === '..' ? at.pop() : p !== '.' && at.push(p);
    Object.assign(this, { protocol, host: h, hostname: h.replace(/:.*/, ''), origin: `${protocol}//${h}`, pathname: '/' + at.join('/'), search: q, hash, searchParams: new URLSearchParams(q) });
  }
  get href() { const q = this.searchParams.toString(); return this.origin + this.pathname + (q && '?' + q) + this.hash; } toString() { return this.href; }
  static blobs = new Map(); static createObjectURL(b) { const u = `blob:x${++ids}`; URL.blobs.set(u, b); return u; } static revokeObjectURL(u) { URL.blobs.delete(u); }
};

// ---- time. The program calls beat() again and again, and draws in between
let ids = 0; const due = new Map(), soon = [];
globalThis.setTimeout = (f, ms = 0, ...a) => (due.set(++ids, { f, a, at: host.uptime() + Math.max(0, ms) }), ids);
globalThis.setInterval = (f, ms = 0, ...a) => (due.set(++ids, { f, a, at: host.uptime() + ms, every: Math.max(1, ms) }), ids);
globalThis.clearTimeout = globalThis.clearInterval = (id) => void due.delete(id);
globalThis.queueMicrotask ??= (f) => void Promise.resolve().then(f);
globalThis.requestIdleCallback = (f) => setTimeout(() => f({ timeRemaining: () => 8, didTimeout: false }), 1);
const safe = (f, ...a) => { try { return f(...a); } catch (e) { host.log(`[fault] ${e?.stack ?? e}`); } };
globalThis.MessageChannel = class { constructor() { const end = () => ({ onmessage: null, postMessage(data) { const to = this.other; soon.push(() => to.onmessage?.({ data })); } }); (this.port1 = end()), (this.port2 = end()); (this.port1.other = this.port2), (this.port2.other = this.port1); } };
/** One turn: whatever is due. Returns whether there is more to do at once. */
globalThis.beat = () => {
  const now = host.uptime();
  for (const [id, t] of due) if (t.at <= now) { t.every ? (t.at = now + t.every) : due.delete(id); safe(t.f, ...t.a); }
  for (const f of soon.splice(0)) safe(f);
  return soon.length > 0;
};
let asked = new Map(), frames = 0;
globalThis.requestAnimationFrame = (f) => (asked.set(++frames, f), frames), (globalThis.cancelAnimationFrame = (id) => void asked.delete(id));
globalThis.picture = (now) => { const all = asked; asked = new Map(); for (const f of all.values()) safe(f, now); };

// ---- files and pictures
const place = (u) => decodeURI(String(u?.href ?? u)).replace(/^https?:\/\/[^/]+/, '').replace(/^\//, '').split(/[?#]/)[0], bytes = (u) => host.read(place(u));
globalThis.TextDecoder = class { decode(b) { return b === undefined ? '' : host.text(b); } };
globalThis.TextEncoder ??= class { encode(s) { return new Uint8Array(host.utf8(String(s))); } };
globalThis.Blob = class Blob {
  constructor(parts = [], { type = '' } = {}) {
    const all = parts.map((p) => (typeof p === 'string' ? new TextEncoder().encode(p) : p instanceof Blob ? p.b : p instanceof ArrayBuffer ? new Uint8Array(p) : new Uint8Array(p.buffer, p.byteOffset, p.byteLength)));
    if (all.length === 1) this.b = all[0]; else { this.b = new Uint8Array(all.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of all) this.b.set(p, at), (at += p.length); }
    (this.type = type), (this.size = this.b.length);
  }
  async arrayBuffer() { const { b } = this; return b.byteLength === b.buffer.byteLength ? b.buffer : b.slice().buffer; } async text() { return host.text(this.b); } slice(a, b) { return new Blob([this.b.subarray(a, b)]); }
};
globalThis.File = class File extends Blob { constructor(parts, name, how = {}) { super(parts, how), (this.name = name), (this.lastModified = how.lastModified ?? Date.now()); } };
/** An answer comes in one piece here, so no letter is cut in two between pieces. */
globalThis.TextDecoderStream = class { through({ read }) { return async () => { const { value, done } = await read(); return { value: value && host.text(value), done }; }; } };
const answer = (b, status = 200, sort = null) => {
  let done = !b;
  const read = async () => (done ? { done } : ((done = true), { done: false, value: new Uint8Array(b) }));
  const headers = { get: (k) => (/^content-type$/i.test(k) ? sort : null) };
  return { ok: status >= 200 && status < 300, status, headers, clone: () => answer(b, status, sort), arrayBuffer: async () => b, blob: async () => new Blob([b], { type: sort ?? '' }), text: async () => host.text(b), json: async () => JSON.parse(host.text(b)), body: { getReader: () => ({ read }), pipeThrough: (t) => ({ getReader: () => ({ read: t.through({ read }) }) }) } };
};
/** One that is read while it is still coming. add(d) hands over a piece, or nothing at the end; fault: it broke off. */
const flowing = (status, sort) => {
  const come = []; let wake, over = false, broken = null;
  const read = async () => { while (!come.length && !over) await new Promise((ok) => (wake = ok)); if (come.length) return { value: new Uint8Array(come.shift()), done: false }; if (broken) throw broken; return { done: true }; };
  const whole = async () => { const all = []; for (;;) { const { value, done } = await read(); if (done) return new Blob(all, { type: sort ?? '' }); all.push(value); } };
  /** A letter of two bytes may be cut in two between pieces. */
  const letters = () => { let left = new Uint8Array(0); return async () => { for (;;) { const { value, done } = await read(); if (done) return { done }; const b = new Uint8Array(left.length + value.length); b.set(left), b.set(value, left.length); let n = b.length, k = n - 1; while (k >= 0 && k > n - 4 && (b[k] & 0xc0) === 0x80) k--; if (k >= 0 && b[k] >= 0xc0 && n - k < (b[k] >= 0xf0 ? 4 : b[k] >= 0xe0 ? 3 : 2)) n = k; left = b.slice(n); if (n) return { value: host.text(b.slice(0, n)), done: false }; } }; };
  return [{ ok: status >= 200 && status < 300, status, headers: { get: (k) => (/^content-type$/i.test(k) ? sort : null) }, blob: whole, arrayBuffer: async () => (await whole()).arrayBuffer(), text: async () => (await whole()).text(), json: async () => JSON.parse(await (await whole()).text()), body: { getReader: () => ({ read, cancel: async () => {} }), pipeThrough: () => ({ getReader: () => ({ read: letters(), cancel: async () => {} }) }) } },
    (d, fault) => { d ? come.push(d) : ((over = true), (broken = fault || null)); wake?.(); }];
};
globalThis.FormData = class FormData {
  all = [];
  append(k, v, name) { this.all.push([k, v, name ?? v?.name ?? 'blob']); } set(k, v, name) { (this.all = this.all.filter(([n]) => n !== k)), this.append(k, v, name); } get(k) { return this.all.find(([n]) => n === k)?.[1] ?? null; }
  /** As it goes over the line: [sort, body]. */
  sent() {
    const line = '----tarifas' + Math.random().toString(36).slice(2);
    return ['multipart/form-data; boundary=' + line, new Blob([...this.all.flatMap(([k, v, name]) => [`--${line}\r\ncontent-disposition: form-data; name="${k}"${v instanceof Blob ? `; filename="${name}"\r\ncontent-type: ${v.type || 'application/octet-stream'}` : ''}\r\n\r\n`, v instanceof Blob ? v : String(v), '\r\n']), `--${line}--\r\n`]).b];
  }
};
const lines = new Map(); // what waits for an answer, and what hangs on a line, each by its number
let calls = 0;
globalThis.fromNet = (id, what, n, sort, d) => lines.get(id)?.(what, n, sort, d);
/** Files and pictures are opened on threads beside the game, which would stand still for each otherwise. Workers do it themselves: they are beside it already. */
const aside = (go, then) => new Promise((ok) => { const id = ++calls; lines.set(id, (...a) => { lines.delete(id), ok(then(...a)); }), go(id); });
/** The game's own files are here, or src/follow.rs gets them: see `fetch` in src/net.rs for n. Everything else is a question to its server. */
globalThis.fetch = async (u, how = {}) => {
  if (/^blob:/.test(u)) { const b = URL.blobs.get(String(u)); if (!b) throw new TypeError('Failed to fetch'); return answer(await b.arrayBuffer(), 200, b.type); }
  const at = String(u?.href ?? u?.url ?? u), { method = 'GET', headers = {}, signal } = how, path = /^https:\/\/api\.elevenlabs\.io\//.test(at) ? at : at.replace(/^https?:\/\/[^/]+/, '').replace(/^\/?/, '/'), [n, own] = method === 'GET' ? await aside((id) => host.fetch(id, place(at)), (what, n, sort, d) => [n, d]) : [0];
  await new Promise((ok) => setTimeout(ok, 0)); // never at once: some of the web's code counts on what it does right after asking
  signal?.throwIfAborted?.();
  if (n === -1) throw new TypeError('Failed to fetch');
  if (n) return answer(own, n === 1 ? 200 : n);
  if (WORKER || !host.server) return answer(new ArrayBuffer(0), 404);
  return new Promise((ok, no) => {
    let more;
    const id = ++calls, [form, parts] = how.body instanceof FormData ? how.body.sent() : [], body = parts ? parts : how.body == null ? new Uint8Array(0) : typeof how.body === 'string' ? new TextEncoder().encode(how.body) : how.body instanceof Blob ? how.body.b : ArrayBuffer.isView(how.body) ? new Uint8Array(how.body.buffer, how.body.byteOffset, how.body.byteLength) : new Uint8Array(how.body);
    lines.set(id, (what, n, sort, d) => { if (what === 'head') { const [r, add] = flowing(n, sort); return (more = add), ok(r); } if (what === 'piece') return more(d); if (lines.delete(id), what === 'end') return more(null, n ? null : new TypeError('network error')); what === 'answer' ? ok(answer(d, n, sort)) : no(new TypeError('Failed to fetch')); });
    signal?.addEventListener?.('abort', () => lines.delete(id) && (more ? more(null, signal.reason) : no(signal.reason)));
    host.ask(id, method, path, [...Object.entries(headers).flat(), ...(form ? ['content-type', form] : [])], body);
  });
};
const own = new Set(), forget = (id) => (own.delete(id), host.forget(id)), letGo = new FinalizationRegistry(forget); // a painted picture is not in the engine's own memory
/** id: of the picture in src/paper.rs. */
const held = (o, id) => (letGo.register(o, id, o), own.add(id), (o.id = id), o);
/** The game says when it is done with a picture; some day would be too late for a street full of them. */
const away = (o) => { if (o?.waits) return void (o.gone = true); if (o?.id) letGo.unregister(o), forget(o.id), (o.id = 0); };
/** A helper ends, and with it whatever pictures it has not handed on. */
globalThis.leave = () => own.forEach(forget);
globalThis.ImageBitmap = class ImageBitmap { close() { away(this.sheet), (this.sheet = undefined), (this.width = this.height = 0); } drawn() { return this.sheet; } };
const bitmap = (w, h, id) => Object.assign(new ImageBitmap(), { width: w, height: h, sheet: held({}, id) });
globalThis.createImageBitmap = async (from, ...a) => {
  if (from instanceof Blob) { const r = WORKER ? host.decode(from.b) : await aside((id) => host.open(id, from.b), (what, id, size) => id && (host.weigh(id, 1), [...size.split(' ').map(Number), id])); if (!r) throw new Error('not a picture'); return bitmap(...r); }
  if (from.data) { const id = host.board(from.width, from.height); host.dots(id, 0, 0, from.width, from.height, from.data); return bitmap(from.width, from.height, id); }
  const s = from.drawn(), [x, y, w, h] = typeof a[0] === 'number' ? a : [0, 0, from.width, from.height], c = new OffscreenCanvas(w, h);
  c.getContext('2d').drawImage(from, x, y, w, h, 0, 0, w, h);
  return Object.assign(new ImageBitmap(), { width: w, height: h, sheet: c.drawn() });
};
globalThis.ImageData = class { constructor(a, b, c) { typeof a === 'number' ? Object.assign(this, { width: a, height: b, data: new Uint8ClampedArray(a * b * 4) }) : Object.assign(this, { data: a, width: b, height: c ?? a.length / 4 / b }); } };
// what Pen (phone.js) asks of the program: the same names, other hands
const list = (more) => more.map((o) => (typeof o === 'string' ? o : o?.id ?? null));
globalThis.measureOn = (font, s) => host.measure(font, s);
// painting is put off until somebody looks, and by then the game may have closed what it painted with: a browser has it on the canvas already
const { drawImage } = Pen.prototype;
Pen.prototype.drawImage = function (from, ...a) {
  if (from.gl) { const o = from.drawn(); return this.drawImage({ width: from.width, height: from.height, drawn: () => o }, ...a), away(o); }
  const o = from.drawn ? from.drawn() : from.sheet; if (o) o.waits = (o.waits ?? 0) + 1; drawImage.call(this, from, ...a); };
const used = (more) => { for (const o of more) if (o?.waits && !--o.waits && o.gone) away(o); };
globalThis.boardOn = (w, h) => held({}, host.board(w, h));
globalThis.goOn = (board, ops, more) => (host.paint(board.id, ops, list(more)), used(more));
globalThis.paintOn = (w, h, ops, more) => { const b = boardOn(w, h); goOn(b, ops, more); return b; };
globalThis.dotsOn = (board, x, y, w, h) => host.dotsOf(board.id, x, y, w, h);
globalThis.faceOf = (name, data) => host.face(name, data);
Pen.prototype.putImageData = function (im, x, y) { host.dots(this.canvas.drawn().id, x, y, im.width, im.height, im.data); };
// painted by src/paper.rs, and unknown to the phone's
for (const [k, v] of Object.entries({ shadowColor: 'rgba(0,0,0,0)', shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0, letterSpacing: '0px' })) {
  STATE[k] = v;
  Object.defineProperty(Pen.prototype, k, { get() { return this.now[k]; }, set(v) { (this.now[k] = v), this.ops.push(k, ...(k === 'shadowColor' ? colour(v) : [parseFloat(v)])); } });
}
Pen.prototype.arcTo = Path2D.prototype.arcTo = function (...a) { this.ops.push('arcTo', ...a); };
for (const k of ['shadowColor', 'shadowBlur', 'shadowOffsetX', 'shadowOffsetY', 'letterSpacing', 'arcTo']) WORDS.set(k, WORDS.size);
Pen.prototype.isPointInPath = function (x, y) { return !!host.inside(this.canvas.drawn()?.id ?? 0, x, y); };
Pen.prototype.createImageData = (w, h) => (typeof w === 'object' ? new ImageData(w.width, w.height) : new ImageData(w, h));
Pen.prototype.measureText = function (s) { let [width, up, down] = host.measures(this.now.font, String(s)); width += parseFloat(this.now.letterSpacing) * [...String(s)].length; return { width, actualBoundingBoxAscent: up, actualBoundingBoxDescent: down, fontBoundingBoxAscent: up, fontBoundingBoxDescent: down, actualBoundingBoxLeft: 0, actualBoundingBoxRight: width }; };
// what the page draws itself (its map, the number of the cab) is in the letters of its style.css, which only the web view has read
if (PAGE) for (const [, name, file] of new TextDecoder().decode(readBytes('_a/src/ui/style.css') ?? new Uint8Array()).matchAll(/@font-face \{ font-family: '?([^;']+)'?;.*?url\(\.\/([^)]+)\)/g)) host.face(name, readBytes('_a/src/ui/' + file)) || console.warn('[letters]', name, file);
globalThis.fonts = { add() {}, load: async () => [], ready: Promise.resolve(), check: () => true };

OffscreenCanvas.prototype.transferToImageBitmap = function () { const b = Object.assign(new ImageBitmap(), { width: this.width, height: this.height, sheet: this.drawn() }); (this.pen = null), (this.board = null); return b; };
/** What goes from one engine to another. Pictures go by their number, and whoever sends one no longer has it. */
const LENT = '\0picture';
const walk = (v, f) => { const g = f(v); if (g !== v) return g; if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) if (v[i] && typeof v[i] === 'object') v[i] = walk(v[i], f); } else if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) for (const k in v) if (v[k] && typeof v[k] === 'object') v[k] = walk(v[k], f); return v; };
const pack = (m) => walk(m, (v) => { if (!(v instanceof ImageBitmap)) return v; const s = v.sheet ?? held({}, host.board(1, 1)); letGo.unregister(s), own.delete(s.id), host.weigh(s.id, -1); return { [LENT]: [v.width, v.height, s.id] }; });
const unpack = (m) => walk(m, (v) => (v && v[LENT] ? (host.weigh(v[LENT][2], 1), bitmap(...v[LENT])) : v));
const lent = (along) => (along?.transfer ?? (Array.isArray(along) ? along : [])).filter((a) => a instanceof ArrayBuffer);

// ---- workers: an engine each, on a thread of its own (src/js.rs)
globalThis.WorkerGlobalScope = undefined;
const crew = new Map();
/** As native/web/bundle.mjs calls it: thin.worker, worker for the first city, patra.worker for another. */
const helper = (path) => { const [dir, file] = path.replace(/\.js$/, '').split('/').slice(-2); return CITIES[dir] && CITIES[dir].path !== '/' ? `${dir}.${file}` : file; };
globalThis.Worker = class { constructor(u) { crew.set((this.id = host.worker(helper(String(u.pathname ?? u)))), this); } postMessage(m, along) { host.say(this.id, pack(m), lent(along)); } terminate() { crew.delete(this.id), host.fire(this.id); } addEventListener(k, f) { this['on' + k] = f; } };
globalThis.heard = (id, data) => safe(() => ((data = unpack(data)), id < 0 ? globalThis.onmessage?.({ data }) : crew.get(id)?.onmessage?.({ data })));
if (WORKER) (globalThis.WorkerGlobalScope = class {}), (globalThis.postMessage = (m, along) => host.say(-1, pack(m), lent(along))), (globalThis.window = globalThis.document = undefined);

const no = () => {};
globalThis.crypto = { randomUUID: () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => (c === 'x' ? Math.floor(Math.random() * 16) : 8 + Math.floor(Math.random() * 4)).toString(16)), getRandomValues: (a) => { for (let i = 0; i < a.length; i++) a[i] = Math.random() * 4294967296; return a; }, subtle: {} };
globalThis.navigator = { userAgent: host.agent, vendor: 'Google Inc.', platform: host.platform, language: 'el', languages: ['el'], hardwareConcurrency: 6, maxTouchPoints: 0, onLine: true, getGamepads: () => [], sendBeacon(u, d = '') { host.last(place(u), d.type ?? 'text/plain;charset=UTF-8', d instanceof Blob ? d.b : new TextEncoder().encode(d)); return true; }, clipboard: { writeText: async (t) => void host.wish?.('copy ' + t) } };
/** name: of the file that it is kept in from one start to the next. */
const kept = (name) => {
  let was = {};
  // one that cannot be read would otherwise keep the game from starting for ever
  try { was = JSON.parse((name && host.kept?.(name)) || '{}'); } catch (e) { host.log(`[kept] ${name} is broken and begins anew: ${e.message}`); }
  const m = new Map(Object.entries(was));
  let soon = 0;
  const keep = () => { if (name && host.keep && !soon) soon = setTimeout(() => ((soon = 0), host.keep(name, JSON.stringify(Object.fromEntries(m)))), 200); };
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => (m.set(k, String(v)), keep()), removeItem: (k) => (m.delete(k), keep()), clear: () => (m.clear(), keep()), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } };
};
(globalThis.localStorage = kept(PAGE && (host.server ? 'web' : 'local'))), (globalThis.sessionStorage = kept(PAGE && 'session')); // src/app.rs begins it anew with every start that is not a page after another
if (PAGE) localStorage.setItem('tarifas-log', 'no'); // the notes of src/allow.js stay off in our apps: their switch is on /aporrito, which opens in the browser, and there it is about another player
globalThis.structuredClone ??= (v) => JSON.parse(JSON.stringify(v));
globalThis.ResizeObserver = globalThis.IntersectionObserver = globalThis.MutationObserver = class { observe() {} disconnect() {} unobserve() {} };
class Happening { constructor(type, more) { Object.assign(this, { type, isTrusted: true, defaultPrevented: false }, more); } preventDefault() { this.defaultPrevented = true; } stopPropagation() { this.over = true; } stopImmediatePropagation() { this.over = this.ends = true; } }
globalThis.Event = globalThis.CustomEvent = globalThis.PointerEvent = globalThis.MouseEvent = Happening;
// the ones that the game makes itself stand for buttons of a controller (src/ui/pad.js), and are no press of a finger. Those of a finger come from web/mirror.js
globalThis.KeyboardEvent = class extends Happening { constructor(type, more) { super(type, { isTrusted: false, ...more }); } };
class Heard {
  addEventListener(k, f, how) { ((this.ears ??= {})[k] ??= []).push({ f, once: how?.once, first: how === true || !!how?.capture }); }
  removeEventListener(k, f) { const l = this.ears?.[k]; if (l) this.ears[k] = l.filter((e) => e.f !== f); }
  dispatchEvent(e) {
    e.target ??= this;
    const way = [];
    for (let to = this; to; to = to.parentNode ?? (to === document ? globalThis : PAGE && to === document.documentElement ? document : null)) way.push(to);
    const tell = (to, first) => {
      e.currentTarget = to;
      if (!first && typeof to['on' + e.type] === 'function') safe(() => to['on' + e.type](e));
      const of = to === globalThis ? page : to;
      for (const l of [...(of.ears?.[e.type] ?? [])]) { if (l.first !== first) continue; if (l.once) of.removeEventListener(e.type, l.f); safe(() => (l.f.handleEvent ? l.f.handleEvent(e) : l.f.call(to, e))); if (e.ends) return; }
    };
    for (let i = way.length; i-- && !e.over; ) tell(way[i], true);
    for (const to of way) { if (e.over) break; tell(to, false); }
    return !e.defaultPrevented;
  }
}
const page = new Heard();
globalThis.EventTarget = Heard;
globalThis.WebSocket = class WebSocket extends EventTarget {
  readyState = 0; binaryType = 'blob'; bufferedAmount = 0;
  constructor(url) {
    super(), (this.url = url), (this.id = ++calls);
    lines.set(this.id, (what, n, _, d) => {
      if (what === 'open') { if (this.readyState) return; (this.readyState = 1), this.dispatchEvent(new Event('open')); } // not if the game has given the call up meanwhile: it would take this for the line that it called after it
      else if (what === 'closed') lines.delete(this.id), (this.readyState = 3), this.dispatchEvent(new Event('close', { code: n, reason: '', wasClean: n < 1005 }));
      else this.dispatchEvent(new Event('message', { data: what === 'text' ? host.text(d) : this.binaryType === 'arraybuffer' ? d : new Blob([d]) }));
    });
    host.server ? host.ring(this.id, String(url)) : setTimeout(() => fromNet(this.id, 'closed', 1006), 0);
  }
  send(d) { if (this.readyState !== 1) return; host.ring(this.id, null, d); } close() { if (this.readyState < 2) (this.readyState = 2), host.server && host.ring(this.id, null, null); }
};
for (const [k, v] of Object.entries({ CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 })) WebSocket[k] = WebSocket.prototype[k] = v;
// before the game's code, which looks for it as it begins
if (PAGE) globalThis.shell = { ...JSON.parse(host.shell()), waited: () => host.waited(),
  // what AAC makes of the sound of a film was up to 1.3 dB louder: this ends at -2.4, and the file at -1
  film: { knee: 0.55, top: 0.7665 },
  // nobody pays inside the app: the game's page in their own browser has the till, and they come back with the code of the pass. What this gives back stands under the button
  till: async () => { host.wish('open https://www.tarifas.cab/'); return 'Άνοιξε η σελίδα του παιχνιδιού στον browser σας. Εκεί παίρνετε το πάσο, και μετά γράφετε τον κωδικό του εδώ, στο «Έχω κωδικό».'; },
  begun: ({ less, ...game }) => Object.assign(globalThis.dbg, game, { less: () => (globalThis.halve?.() ? 'pictures' : less()) }) };
/** From one page to the next: the app starts over. What is no page of the game opens in the browser, and so does a city that came after the version that is played here. */
const go = (to) => {
  const [, path, query = ''] = /^(?:https?:\/\/[^/]+)?(\/[^?#]*)?(\?[^#]*)?/.exec(String(to)), city = Object.values(CITIES).find((c) => c.path === (path ?? at.pathname))?.page;
  host.wish(city && host.follow('has ' + city) ? `go ${city} ${query}` : 'open ' + (/^https?:/.test(to) ? to : 'https://www.tarifas.cab' + to));
};
const at = { protocol: 'http:', host: 'x', hostname: 'x', port: '', origin: 'http://x', pathname: CITIES[host.city]?.path ?? '/', search: host.query, hash: '' };
if (host.server) { const u = /^(https?:)\/\/(([^:/]+)(?::(\d+))?)/.exec(host.server); Object.assign(at, { protocol: u[1], host: u[2], hostname: u[3], port: u[4] ?? '', origin: u[0] }); }
globalThis.location = Object.defineProperties({ reload: () => go(at.pathname + at.search), assign: go, replace: go, toString() { return this.href; } }, {
  href: { get: () => at.origin + at.pathname + at.search + at.hash, set: go }, ...Object.fromEntries(Object.keys(at).map((k) => [k, { get: () => at[k] }])),
});
globalThis.AbortSignal = class extends EventTarget {
  aborted = false;
  throwIfAborted() { if (this.aborted) throw this.reason; }
  static timeout(ms) { const s = new AbortSignal(); setTimeout(() => ends(s, 'TimeoutError'), ms); return s; }
  static any(list) { const s = new AbortSignal(); for (const o of list) o.aborted ? ends(s, o.reason.name) : o.addEventListener('abort', () => ends(s, o.reason.name)); return s; }
};
const ends = (s, name) => { if (s.aborted) return; (s.aborted = true), (s.reason = Object.assign(new Error('given up'), { name })); const e = new Event('abort'); s.dispatchEvent(e); };
globalThis.AbortController = class { signal = new AbortSignal(); abort(why) { ends(this.signal, why?.name ?? 'AbortError'); } };
globalThis.addEventListener = (...a) => page.addEventListener(...a), (globalThis.removeEventListener = (...a) => page.removeEventListener(...a));
if (WORKER) globalThis.addEventListener = (k, f) => { globalThis['on' + k] = f; };
globalThis.dispatchEvent = (e) => { e.target ??= globalThis; for (const l of [...(page.ears?.[e.type] ?? [])]) safe(() => l.f(e)); return true; };

if (PAGE) {
  const EMPTY = /^(area|br|hr|img|input|link|meta|source|wbr|path|circle|rect|line|use|ellipse|polygon|polyline)$/i, ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: '\u00a0', ensp: '\u2002', emsp: '\u2003', thinsp: '\u2009', shy: '\u00ad', ndash: '–', mdash: '—', hellip: '…', laquo: '«', raquo: '»', middot: '·', times: '×', euro: '€', copy: '©', apos: "'" };
  const plain = (s) => s.replace(/&(#?\w+);/g, (m, k) => ENTITY[k] ?? (k[0] === '#' ? String.fromCodePoint(+k.slice(1)) : m));
  /** Whether the window is as such a rule of style.css says. */
  const media = (q) => q.split(',').some((all) => all.split(' and ').every((one) => {
    const [, k, v = ''] = /\(([\w-]+)(?::\s*([^)]+))?\)/.exec(one) ?? [], n = v.includes('/') ? v.split('/').reduce((a, b) => a / b) : parseFloat(v), w = innerWidth, h = innerHeight;
    return !k || ({ 'max-width': w <= n, 'min-width': w >= n, 'max-height': h <= n, 'min-height': h >= n, 'max-aspect-ratio': w / h <= n, 'min-aspect-ratio': w / h >= n, orientation: v === (w > h ? 'landscape' : 'portrait'), hover: v === 'hover', pointer: v === 'fine', 'any-pointer': v === 'fine', 'any-hover': v === 'hover' }[k] ?? false);
  }));
  class Text extends Heard { constructor(t) { super(), (this.was = String(t)), (this.nodeType = 3); } get data() { return this.was; } set data(t) { this.was = String(t); if (this.n) told.texts.add(this); } get textContent() { return this.data; } set textContent(t) { this.data = String(t); } get nodeValue() { return this.data; } set nodeValue(t) { this.data = t; } remove() { this.parentNode?.lose(this); } }
  /** `a.b#c[d="e"]:not(.f)`, one part of a selector. */
  const fits = (e, s) => {
    for (const [, not, m] of s.matchAll(/(:not\()?((?:[.#]?[\w-]+|\*|\[[^\]]+\]|:[\w-]+(?:\([^)]*\))?)+)\)?/g)) {
      const ok = [...m.matchAll(/([.#]?)([\w-]+)|\[([\w-]+)(?:([~^$*]?)="?([^"\]]*)"?)?\]|:([\w-]+)(?:\([^)]*\))?|\*/g)].every(([, k, n, a, op, v, state]) =>
        state ? (state === 'first-child' ? e.parentNode?.children[0] === e : state === 'last-child' ? e.parentNode?.children.at(-1) === e : false) : a ? e.hasAttribute(a) && (v === undefined || (op === '^' ? e.getAttribute(a).startsWith(v) : op === '*' ? e.getAttribute(a).includes(v) : e.getAttribute(a) === v)) : !n ? true : k === '.' ? e.classList.contains(n) : k === '#' ? e.id === n : e.localName === n.toLowerCase());
      if (ok === !!not) return false;
    }
    return true;
  };
  const matches = (e, all) => all.split(/,(?![^(]*\))/).some((sel) => {
    const steps = sel.trim().replace(/\s*([>+~])\s*/g, ' $1').split(/\s+(?![^(]*\))/);
    const from = (at, k) => {
      const s = steps[k], direct = /^>/.test(s), next = /^[+~]/.test(s);
      if (!at?.classList || !fits(at, s.replace(/^[>+~]/, ''))) return false;
      if (!k) return true;
      if (next) { const l = at.parentNode?.children ?? []; return l.slice(0, l.indexOf(at)).some((o) => from(o, k - 1)); }
      for (let up = at.parentNode; up; up = direct ? null : up.parentNode) if (from(up, k - 1)) return true;
      return false;
    };
    return from(e, steps.length - 1);
  });
  /** What has changed in the page since it was last told so (web/mirror.js). */
  globalThis.moves = [];
  const told = (globalThis.told = { kids: new Set(), names: new Map(), styles: new Map(), texts: new Set(), gone: new Set() });
  const note = (all, e, k) => { if (e.n) (all.get(e) ?? all.set(e, new Set()).get(e)).add(k); };
  const style = (e) => new Proxy({}, {
    get: (o, k) => (k === 'setProperty' ? (n, v) => ((o[n] = String(v)), note(told.styles, e, n)) : k === 'removeProperty' ? (n) => (delete o[n], note(told.styles, e, n)) : k === 'getPropertyValue' ? (n) => o[n] ?? '' : k === 'cssText' ? Object.entries(o).map((p) => p.join(':')).join(';') : o[k] ?? ''),
    set: (o, k, v) => { if (k === 'cssText') { for (const n of Object.keys(o)) delete o[n], note(told.styles, e, n); e.setAttribute('style', v); return true; } v = v == null ? '' : String(v); if (o[k] !== v) (o[k] = v), note(told.styles, e, k); return true; },
  });
  class Names extends Map {
    constructor(e) { super(), (this.e = e); }
    set(k, v) { v = String(v); if (this.get(k) !== v) super.set(k, v), note(told.names, this.e, k); return this; }
    delete(k) { note(told.names, this.e, k); return super.delete(k); }
  }
  class Element extends Heard {
    constructor(name) { super(), Object.assign(this, { localName: name.toLowerCase(), tagName: name.toUpperCase(), nodeType: 1, childNodes: [], parentNode: null, scrollTop: 0, scrollHeight: 0, scrollWidth: 0 }), (this.names = new Names(this)), (this.look = style(this));
      const set = () => new Set((this.names.get('class') ?? '').split(/\s+/).filter(Boolean)), put = (s) => this.names.set('class', [...s].join(' '));
      this.classList = { add: (...a) => { const s = set(); a.forEach((c) => s.add(c)), put(s); }, remove: (...a) => { const s = set(); a.forEach((c) => s.delete(c)), put(s); }, contains: (c) => set().has(c), toggle: (c, on) => { const s = set(), to = on ?? !s.has(c); to ? s.add(c) : s.delete(c); return put(s), !!to; }, replace: (a, b) => { const s = set(); s.delete(a), s.add(b), put(s); }, get length() { return set().size; }, [Symbol.iterator]: () => set()[Symbol.iterator]() };
      const at = (k) => 'data-' + String(k).replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
      this.dataset = new Proxy({}, { get: (_, k) => this.names.get(at(k)), set: (_, k, v) => (this.names.set(at(k), String(v)), true), deleteProperty: (_, k) => (this.names.delete(at(k)), true), has: (_, k) => this.names.has(at(k)) });
    }
    get style() { return this.look; } set style(v) { this.look.cssText = v; }
    get value() { return this.typed ?? this.names.get('value') ?? ''; } set value(v) { this.typed = String(v); note(told.names, this, '.value'); }
    get checked() { return this.ticked ?? this.names.has('checked'); } set checked(v) { this.ticked = !!v; note(told.names, this, '.checked'); }
    get className() { return this.names.get('class') ?? ''; } set className(v) { this.names.set('class', String(v)); } get id() { return this.names.get('id') ?? ''; } set id(v) { this.names.set('id', v); }
    getAttribute(k) { return this.names.get(k) ?? null; } setAttribute(k, v) { this.names.set(k, String(v)); } removeAttribute(k) { this.names.delete(k); } hasAttribute(k) { return this.names.has(k); } toggleAttribute(k, on = !this.names.has(k)) { on ? this.names.set(k, '') : this.names.delete(k); return on; }
    get children() { return this.childNodes.filter((c) => c.nodeType === 1); } get childElementCount() { return this.children.length; } get firstElementChild() { return this.children[0] ?? null; } get lastElementChild() { return this.children.at(-1) ?? null; } get firstChild() { return this.childNodes[0] ?? null; } get lastChild() { return this.childNodes.at(-1) ?? null; } get parentElement() { return this.parentNode; }
    get nextSibling() { const l = this.parentNode?.childNodes ?? []; return l[l.indexOf(this) + 1] ?? null; } get previousSibling() { const l = this.parentNode?.childNodes ?? []; return l[l.indexOf(this) - 1] ?? null; }
    get nextElementSibling() { const l = this.parentNode?.children ?? []; return l[l.indexOf(this) + 1] ?? null; } get previousElementSibling() { const l = this.parentNode?.children ?? []; return l[l.indexOf(this) - 1] ?? null; }
    get isConnected() { let e = this; while (e.parentNode) e = e.parentNode; return e === document.documentElement; }
    lose(c) { const k = this.childNodes.indexOf(c); if (k < 0) return; this.childNodes.splice(k, 1), (c.parentNode = null); if (this.n) told.kids.add(this); if (c.n) told.gone.add(c); }
    put(at, all) { if (this.n) told.kids.add(this); for (let c of all) { if (c == null) continue; if (typeof c !== 'object') c = new Text(c); const kids = c.nodeType === 11 ? [...c.childNodes] : [c]; for (const k of kids) k.parentNode?.lose(k), this.childNodes.splice(at === undefined ? this.childNodes.length : at++, 0, k), (k.parentNode = this); } }
    append(...a) { this.put(undefined, a); } prepend(...a) { this.put(0, a); } appendChild(c) { this.put(undefined, [c]); return c; } insertBefore(c, b) { this.put(b ? this.childNodes.indexOf(b) : undefined, [c]); return c; } removeChild(c) { this.lose(c); return c; }
    before(...a) { this.parentNode?.put(this.parentNode.childNodes.indexOf(this), a); } after(...a) { this.parentNode?.put(this.parentNode.childNodes.indexOf(this) + 1, a); } remove() { this.parentNode?.lose(this); } replaceWith(...a) { const p = this.parentNode; if (p) { const k = p.childNodes.indexOf(this); p.lose(this), p.put(k, a); } } replaceChildren(...a) { for (const c of [...this.childNodes]) this.lose(c); this.append(...a); }
    get textContent() { return this.childNodes.map((c) => c.textContent).join(''); } set textContent(t) { this.replaceChildren(...(t === '' || t == null ? [] : [String(t)])); } get innerText() { return this.textContent; } set innerText(t) { this.textContent = t; }
    get innerHTML() { return this.html ?? this.textContent; }
    set innerHTML(h) { this.replaceChildren(), (this.html = h = String(h)), this.read(h); }
    read(h) {
      let at = this;
      for (const [, shut, name, more, text] of h.matchAll(/<!--[^]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|([^<]+)/g)) {
        if (text !== undefined) at.put(undefined, [plain(text)]);
        else if (!name) continue;
        else if (shut) { let e = at; while (e !== this && e.localName !== name.toLowerCase()) e = e.parentNode; if (e !== this) at = e.parentNode; }
        else {
          const e = document.createElement(name);
          for (const [, k, a, b, c] of more.matchAll(/([^\s=/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+)))?/g)) e.names.set(k, plain(a ?? b ?? c ?? '')), 0;
          at.put(undefined, [e]);
          if (!EMPTY.test(name) && !/\/\s*$/.test(more)) at = e;
        }
      }
    }
    insertAdjacentHTML(where, h) { const f = document.createElement('div'); f.read(h); const all = [...f.childNodes]; ({ beforebegin: () => this.before(...all), afterbegin: () => this.prepend(...all), beforeend: () => this.append(...all), afterend: () => this.after(...all) })[where](); } insertAdjacentElement(where, e) { ({ beforebegin: () => this.before(e), afterbegin: () => this.prepend(e), beforeend: () => this.append(e), afterend: () => this.after(e) })[where](); return e; }
    all(out = []) { for (const c of this.childNodes) if (c.nodeType === 1) out.push(c), c.all(out); return out; }
    querySelector(s) { return this.all().find((e) => matches(e, s)) ?? null; } querySelectorAll(s) { return this.all().filter((e) => matches(e, s)); } getElementsByTagName(n) { return this.querySelectorAll(n); } matches(s) { return matches(this, s); } closest(s) { for (let e = this; e; e = e.parentNode) if (e.nodeType === 1 && matches(e, s)) return e; return null; } contains(o) { for (; o; o = o.parentNode) if (o === this) return true; return false; }
    cloneNode(deep) { const e = document.createElement(this.localName); for (const [k, v] of this.names) e.names.set(k, v); if (deep) e.append(...this.childNodes.map((c) => (c.nodeType === 3 ? new Text(c.data) : c.cloneNode(true)))); return e; }
    getBoundingClientRect() { if (this.n && this.id !== 'view') { const [x, y, width, height] = asksFor(this); return { x, y, left: x, top: y, right: x + width, bottom: y + height, width, height }; } const all = this.localName === 'canvas' || this === document.body || this === document.documentElement, width = all ? innerWidth : 0, height = all ? innerHeight : 0; return { x: 0, y: 0, left: 0, top: 0, right: width, bottom: height, width, height }; } getClientRects() { return []; }
    get offsetWidth() { return this.getBoundingClientRect().width; } get offsetHeight() { return this.getBoundingClientRect().height; } get clientWidth() { return this.offsetWidth; } get clientHeight() { return this.offsetHeight; }
    click() {
      const file = this.localName === 'a' && this.download && URL.blobs.get(this.href);
      if (file) return host.save(this.download, file.b);
      this.dispatchEvent(new Happening('click', { button: 0, detail: 1 })); } focus() { document.activeElement = this; if (this.n) moves.push(['f', this.n]); } blur() { if (document.activeElement === this) (document.activeElement = document.body), this.n && moves.push(['b', this.n]); } scrollTo() {} scrollBy(x, y) { this.scrollTop = Math.max(0, Math.min(this.scrollHeight || 1e6, this.scrollTop + y)), this.n && moves.push(['p', this.n, 'scrollTop', this.scrollTop]); } scrollIntoView(how) { if (this.n) moves.push(['i', this.n, how]); } animate(steps, how) {
      const ms = typeof how === 'number' ? how : how?.duration ?? 0;
      if (this.n) moves.push(['m', this.n, steps, how]);
      const a = { cancel() { a.over = true; }, play: no, pause: no, finish: no, addEventListener: (_, f) => (a.onfinish = f) };
      a.finished = new Promise((ok) => setTimeout(() => (ok(a), a.over || a.onfinish?.()), Number.isFinite(ms) ? ms : 0));
      return a;
    } getAnimations() { return []; } setPointerCapture() {} releasePointerCapture() {} hasPointerCapture() { return false; } select() {} showModal() {} close() {} load() {} play() { return Promise.reject(new Error('no sound here')); } pause() {} canPlayType() { return ''; } checkVisibility() { return true; }
  }
  for (const k of ['hidden', 'disabled', 'inert', 'open', 'readOnly', 'required']) { const n = k.toLowerCase(); Object.defineProperty(Element.prototype, k, { get() { return this.names.has(n); }, set(v) { v ? this.names.set(n, '') : this.names.has(n) && this.names.delete(n); } }); }
  for (const [k, n = k.toLowerCase()] of [['title'], ['href'], ['src'], ['type'], ['name'], ['tabIndex'], ['placeholder'], ['htmlFor', 'for'], ['maxLength'], ['role'], ['lang'], ['target'], ['rel'], ['alt'], ['min'], ['max'], ['step'], ['autocomplete'], ['inputMode'], ...['Label', 'Pressed', 'Expanded', 'Hidden', 'Current', 'Checked', 'Live'].map((k) => ['aria' + k, 'aria-' + k.toLowerCase()])])
    Object.defineProperty(Element.prototype, k, { get() { return this.names.get(n) ?? ''; }, set(v) { v == null ? this.names.delete(n) : this.names.set(n, v); } });
  /** One that can be painted on, or drawn into by the card. */
  class Canvas extends Element {
    constructor(name) { super(name), (this.c = new OffscreenCanvas(300, 150)); }
    get width() { return this.c.width; } set width(w) { this.wipe(), (this.c.width = Math.floor(w)); } get height() { return this.c.height; } set height(h) { this.wipe(), (this.c.height = Math.floor(h)), this.gl?.beside?.(...(globalThis.asideOf?.(this.width, this.height) ? [this.width, this.height] : [])); }
    wipe() { away(this.c.board), (this.c.board = null); const p = this.c.pen; if (p) (p.ops = []), (p.now = { ...STATE }), (p.old = []); }
    getContext(kind) { if (kind === '2d') { const g = this.c.getContext('2d'); return g; } return /webgl2/.test(kind) ? (this.gl ??= webgl(this)) : null; }
    drawn() { return this.gl ? held({}, host.gl.seen(this.width, this.height)) : this.c.drawn(); } toDataURL() { return 'data:,'; } toBlob(f) { f(null); } transferToImageBitmap() { return this.c.transferToImageBitmap(); } async requestPointerLock() { doc.pointerLockElement = this; host.wish?.('hold'); setTimeout(() => doc.dispatchEvent(new Event('pointerlockchange')), 0); } captureStream() { return { getTracks: () => [] }; }
  }
  globalThis.Node = globalThis.Element = globalThis.HTMLElement = Element, (globalThis.HTMLCanvasElement = Canvas), (globalThis.Text = Text);
  globalThis.HTMLImageElement = globalThis.HTMLVideoElement = class {}, (globalThis.VideoFrame ??= class {});
  const doc = (globalThis.document = Object.assign(new Heard(), {
    hidden: false, visibilityState: 'visible', readyState: 'complete', referrer: '', title: '', fonts, fullscreenElement: null, fullscreenEnabled: false, pointerLockElement: null, nodeType: 9,
    createElement: (n) => (n.toLowerCase() === 'canvas' ? new Canvas(n) : new Element(n)), createElementNS: (_, n) => doc.createElement(n), createTextNode: (t) => new Text(t), createDocumentFragment: () => Object.assign(new Element('fragment'), { nodeType: 11 }),
    getElementById: (id) => doc.documentElement.all().find((e) => e.id === id) ?? null, querySelector: (s) => doc.documentElement.querySelector(s), querySelectorAll: (s) => doc.documentElement.querySelectorAll(s), hasFocus: () => true, exitPointerLock() { if (!doc.pointerLockElement) return; doc.pointerLockElement = null; host.wish?.('free'); setTimeout(() => doc.dispatchEvent(new Event('pointerlockchange')), 0); }, exitFullscreen: async () => { host.wish?.('small'); }, elementFromPoint: () => null,
  }));
  // The page keeps there in which city one drives, and the server opens that one the next time. Here nobody asks a server for a page: src/app.rs looks for it.
  Object.defineProperty(doc, 'cookie', { get: () => { const id = localStorage.getItem('desktop-city'); return id ? 'tarifas_city=' + id : ''; }, set(c) { const id = /^tarifas_city=(\w+)/.exec(c)?.[1]; if (CITIES[id]) localStorage.setItem('desktop-city', CITIES[id].page); } });
  doc.documentElement = new Element('html'), (doc.head = new Element('head')), (doc.body = doc.activeElement = new Element('body'));
  doc.documentElement.append(doc.head, doc.body), doc.documentElement.names.set('lang', 'el');
  doc.body.innerHTML = '<canvas id="view"></canvas><div id="still"><img src="/_o/street.avif" alt=""><div class="post" style="--wide: url(/_o/behind.png); --tall: url(/_o/behind.png)"></div></div><div id="ui"></div>';
  /** The address without what has been used up, such as in which of two cities one wants to be: it would be there again when the page starts over. */
  const moved = (u) => { if (u === undefined || u === null) return; const n = new URL(u, location.href), q = n.searchParams.toString(); Object.assign(at, { pathname: n.pathname, search: q && '?' + q, hash: n.hash }); };
  const been = [null]; // the sheets of the menu close by going back
  const history = { get state() { return been.at(-1); }, get length() { return been.length; }, replaceState(s, _, u) { (been[been.length - 1] = s), moved(u); }, pushState(s, _, u) { been.push(s), moved(u); }, back() { if (been.length > 1) setTimeout(() => (been.pop(), dispatchEvent(new Event('popstate', { state: been.at(-1) }))), 0); }, go: no };
  Object.assign(globalThis, { innerWidth: host.wide, innerHeight: host.high, outerWidth: host.wide, outerHeight: host.high, devicePixelRatio: host.dense, screen: { width: host.wide, height: host.high, orientation: { addEventListener: no } }, scrollTo: no, getComputedStyle: (e) => new Proxy({}, { get: (_, k) => (k === 'visibility' ? 'visible' : `now ${e.n} ${String(k)}`) }), history, open: (u) => (host.wish?.('open ' + new URL(u, 'https://tarifas.cab/').href), null), alert: no, matchMedia: (q) => ({ get matches() { return media(q); }, media: q, addEventListener: no, removeEventListener: no, addListener: no }), visualViewport: { width: host.wide, height: host.high, addEventListener: no } });
  globalThis.Image = class extends Element {
    constructor() { super('img'); }
    get src() { return this.names.get('src') ?? ''; }
    /** Only opened here for somebody who waits for it: the page opens its own. */
    set src(v) { this.names.set('src', v), queueMicrotask(() => this.onload && this.decode().then(() => this.dispatchEvent(new Event('load')), () => this.dispatchEvent(new Event('error')))); }
    get naturalWidth() { return this.width ?? 0; } get naturalHeight() { return this.height ?? 0; } async decode() { Object.assign(this, await createImageBitmap(await (await fetch(this.src)).blob())); } drawn() { return this.sheet; } };
}
Object.assign(performance, { getEntriesByType: () => [], getEntriesByName: () => [], mark() {}, measure() {}, timeOrigin: Date.now() - host.uptime() });
/** The server writes into the page itself what is new and which cities are open (app/(game)/layout.tsx), and the menu looks there. What it said the last time stands in for a line that is slow or gone. */
globalThis.asServed = async () => {
  const KEPT = 'desktop-served', { dataset } = document.documentElement, plain = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const asked = fetch('/', { headers: { accept: 'text/html' } }).then((r) => r.text()).then((t) => {
    const top = /<html\b[^>]*>/.exec(t)?.[0];
    if (top) localStorage.setItem(KEPT, JSON.stringify(Object.fromEntries(['news', 'cities'].flatMap((k) => { const m = new RegExp(` data-${k}="([^"]*)"`).exec(top); return m ? [[k, plain(m[1])]] : []; }))));
  }).catch(() => {});
  await Promise.race([asked, new Promise((ok) => setTimeout(ok, 1500))]);
  Object.assign(dataset, JSON.parse(localStorage.getItem(KEPT) ?? '{}'));
  // the site may have a city more than the version that is played here: no sign and no menu sends anybody there
  if (dataset.cities) dataset.cities = dataset.cities.split(' ').filter((id) => CITIES[id] && host.follow('has ' + CITIES[id].page)).join(' ');
  // a city that has been closed again: the web's own page would not open there either
  if (location.pathname !== '/' && dataset.cities && !dataset.cities.split(' ').some((id) => CITIES[id]?.page === host.city)) location.assign('/');
};
