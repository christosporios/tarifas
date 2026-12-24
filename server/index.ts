// The city server: one WebSocket for each player at /city. Next to it, not in it, runs the web: `npm run city`, port 5181.
import { createServer, type IncomingMessage } from 'node:http';
import { WebSocketServer, type WebSocket } from 'ws';
import { PLAYER, seal, signed } from '../lib/guard';
import { look as machine, meter, note } from '../lib/box';
import { FRESH, type OnAir, WEB, stamp } from '../lib/city';
import { key, secret } from '../lib/keys';
import { lastBreak, spots, wasHeard, wasOpened, wentOut } from '../lib/radio';
import { settled } from '../lib/settings';
import { Adverts } from './adverts';
import { type Bought, City, type Saved, type ToPlayer } from './city';
import { books, count, remember, returned, shifts } from './past';
import { Streets, streets } from './traffic';
import { SOUND } from '../src/game/wire.js';

const PORT = +(process.env.CITY_PORT || 5181), HOST = process.env.CITY_HOST || 'localhost';
const CROWD = 3000, EACH = 6; // connections, and those of one player
const EARS = 500; // of those connections, for people on the menu who only listen to the radio: the others are for players
const SHY = 10_000; // milliseconds: who has not said what they want by then may go
const RATE = 30, BURST = 60; // messages a second from one page: ten places, ten pieces of sound, and whatever is pressed
const SLOW = 128 * 1024; // bytes nobody has fetched yet: this one gets no more places until they have
const PIECE = 500; // bytes: a tenth of a second of the radio is 404
const SILENCE = 20_000;
const VOICE = Buffer.from([SOUND]);

if (!secret()) throw new Error('SESSION_SECRET is not set: the city could not tell who anybody is');
const nap = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
type Line = { ws: WebSocket; player: string; joined: boolean; tokens: number; heard: boolean };
let open = false, closing = false; // open: this is the city. There is never more than one: a new one waits until it has taken over from the one before
const lines = new Map<WebSocket, Line>(), here = new Map<string, Line>(); // every connection, and the one each player is in the city with
const ears = new Set<Line>(); // who only listens to the radio: no place in the queue, no licence, and nobody in the city knows of them
const post = (l: Line | undefined, text: string) => void (l?.ws.readyState === 1 && l.ws.send(text));

const city = new City({
  now: Date.now,
  send: (id, m) => post(here.get(id), JSON.stringify(m)),
  sound: (ids, bytes) => {
    const what = Buffer.concat([VOICE, bytes]);
    for (const id of ids) {
      const ws = here.get(id)?.ws;
      if (ws?.readyState === 1 && ws.bufferedAmount < SLOW) ws.send(what);
    }
  },
  outside: (m) => {
    const what = m instanceof Uint8Array ? Buffer.concat([VOICE, m]) : JSON.stringify(m);
    for (const { ws } of ears) if (ws.readyState === 1 && ws.bufferedAmount < SLOW) ws.send(what);
  },
  close: (id) => {
    const l = here.get(id);
    here.delete(id);
    adverts.dial(id, false);
    l?.ws.close(1000);
  },
  seal: (what, id) => seal(what, `city ${id} `),
  open: (ticket, id) => signed(ticket, `city ${id} `),
  waited: (place, eta, minutes) => void (key('DATABASE_URL') && remember(place, eta, minutes).catch((e) => console.warn('[city] waited:', e.message))),
  closed: (x, z) => traffic.closed(x, z),
});

const traffic = new Streets(streets(), (id, m) => post(here.get(id), JSON.stringify(m)));
const adverts = new Adverts({
  now: Date.now,
  tell: (id, m) => post(here.get(id), JSON.stringify(m)),
  aired: (a) => void wentOut(a).catch((e) => console.warn('[city] advert:', e.message)),
  heard: (at, id) => void wasHeard(at, id).catch((e) => console.warn('[city] advert:', e.message)),
  opened: (at, id) => void wasOpened(at, id).catch((e) => console.warn('[city] advert:', e.message)),
});
/** What /admin has set up. Without a database there are none: at home the only one is open in the web. */
const plan = async (every = adverts.every) => void (key('DATABASE_URL') && adverts.plan(...(await Promise.all([spots(), lastBreak()])), every));

// ---- from one city to the next. deploy/up.sh starts the new one next to the old one, sends the pages there from now on (Caddy), and tells it to begin.
type Handed = { v: number; city: Saved; traffic: ReturnType<Streets['save']> };
const HAND = 1; // one more when what is handed over no longer fits: then people come back with their tickets, as after a restart
const KEPT = 10_000; // milliseconds that it can be asked for once more, by a new city that has stumbled. After that the tickets know better
const ALONE = 10_000; // and that pages wait for a city that does not manage to take over: then it opens all the same
let before = process.env.CITY_FROM, handed = ''; // before: the city that was online when this one was started, http://city-blue:5181
const gone = new AbortController(); // whoever has stopped it says so: from here one that has just been stopped looks like one that takes its time
const all = (): string => JSON.stringify({ v: HAND, city: city.save(), traffic: traffic.save() } satisfies Handed);
/** The old one: from this moment on it does nothing any more, and everybody is told to call again. Those who drive first, or a long queue would be in their way. */
function handOver() {
  if (!open) return handed;
  handed = all();
  open = false, closing = true;
  for (const l of lines.values()) setTimeout(() => l.ws.close(1012), ears.has(l) || city.people.get(l.player)?.state === 'wait' ? 300 + Math.random() * 700 : 0);
  setTimeout(() => (handed = ''), KEPT);
  return handed;
}
/** The new one asks the old one. Null if there is none, or it has nothing. Throws if it is there and does not know how. */
async function ask(what: 'look' | 'hand'): Promise<Handed | null> {
  for (let k = 0; before && k < 3; k++, await nap(100)) {
    const r = await fetch(`${before}/city/${what}`, { method: 'POST', headers: { authorization: stamp() }, signal: AbortSignal.any([gone.signal, AbortSignal.timeout(5000)]) }).catch((e) => {
      if (e.name === 'TimeoutError') throw new Error('the city before does not answer');
    });
    if (r?.status === 204) return null;
    if (r && !r.ok) throw new Error(`the city before cannot hand over: ${r.status}`);
    if (r) return (await r.json()) as Handed;
  }
  return null;
}
/** Does it, or says what was wrong with it. */
const fine = (what: () => void) => { try { return what(), true; } catch (e) { return console.warn('[city] does not fit:', (e as Error).message), false; } };
/** Takes over. Where there is nothing to take it opens as after a restart. */
async function takeOver() {
  // first with a copy, while the old one goes on: then the streets are known and everything has run once when it counts, and what does not fit is known as well
  const copy = await ask('look'), trial = new City({ now: Date.now, send() {}, close() {}, seal: () => '', open: () => null }, city.settings);
  const people = copy?.v === HAND && fine(() => trial.load(copy.city));
  let cars = people && fine(() => traffic.load(copy.traffic));
  for (let k = 0; cars && k < 30; k++, await nap(0)) cars = fine(() => (trial.tick(), traffic.tick(copy!.traffic.last + k * 100, trial.wheels())));
  const was = copy && (await ask('hand')), from = performance.now();
  if (!was || !people || !fine(() => city.load(was.city))) city.begin();
  if (!was || !cars || !fine(() => traffic.load(was.traffic))) traffic.empty();
  open = true;
  console.log(was ? `Taken over in ${Math.round(performance.now() - from)} ms: ${JSON.stringify(city.counts)}, ${traffic.flow.cars.length} cars.` : 'Open. Nobody was here before.');
}
let taking: Promise<void> | null = null;
const begin = async () => void (open || closing || (await (taking ??= takeOver().finally(() => (taking = null)))));
const alone = () => ((before = ''), gone.abort());
/** Whoever a page or the web calls is the city from now on, also if nobody has told it yet. */
async function ready() {
  for (const from = Date.now(); !open && !closing; ) {
    if (Date.now() - from > ALONE) alone();
    await begin().catch((e) => (console.warn('[city]', e.message), nap(200)));
  }
}

function player(req: IncomingMessage) {
  const jar = Object.fromEntries((req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
  return signed(jar[PLAYER], 'player');
}
/** Only our own pages. The port may differ: at home the page is on another one. */
function ours(req: IncomingMessage) {
  const from = req.headers.origin || '', host = `http://${req.headers.host}`;
  return URL.canParse(from) && URL.canParse(host) && new URL(from).hostname === new URL(host).hostname;
}

/** The web knows who has paid (lib/pay.ts), with which payment, and until when their cab is a finer one. */
function bought(paid: unknown, id: string): Bought | null {
  const [until, which, fine, at] = ((typeof paid === 'string' && signed(paid, `paid ${id} `)) || '').split(' ');
  return +until > Date.now() && which ? { until: +until, which, ...(+fine > Date.now() && { fine: +fine }), at: +at || 0 } : null;
}

/** /admin, by way of the web. */
function web(req: IncomingMessage) {
  const until = +(signed(req.headers.authorization, WEB) || 0), now = Date.now();
  return until > now && until <= now + FRESH + 1000;
}
const server = createServer(async (req, res) => {
  const say = (code: number, what: object = {}) => res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(what));
  if (req.url === '/city') return say(200, { ...city.counts, open });
  if (req.url?.startsWith('/city/begin') && req.socket.remoteAddress?.endsWith('127.0.0.1')) { // only from in here: deploy/up.sh
    if (req.url === '/city/begin/alone') alone(), await taking?.catch(() => {}); // a try that was on its way may still fail because of the one that has been stopped
    return begin().then(() => say(200), (e) => (console.warn('[city]', e.message), say(503)));
  }
  if (!web(req)) return say(404);
  if (req.url === '/city/look' || req.url === '/city/hand') {
    const what = req.url === '/city/hand' ? handOver() : handed || (open && all());
    return what ? void res.writeHead(200, { 'content-type': 'application/json' }).end(what) : void res.writeHead(204).end();
  }
  await ready();
  if (req.url === '/city/drivers') return say(200, { ...city.counts, drivers: city.drivers });
  if (req.url === '/city/radio') return say(200, { radios: adverts.dials.size, air: adverts.air, next: adverts.next } satisfies OnAir);
  if (!['/city/out', '/city/till', '/city/ad'].includes(req.url || '') || req.method !== 'POST') return say(404);
  try {
    let text = '';
    for await (const some of req) if ((text += some).length > 1000) return say(413), void req.destroy();
    const id = String(JSON.parse(text).id);
    if (req.url === '/city/till') return say(200, { room: city.reserve(id) });
    if (req.url === '/city/ad') return await plan(), say(200, { out: adverts.play(id) }); // it may have been uploaded a second ago
    city.out(id, 'admin');
    say(200);
  } catch {
    say(400);
  }
});
const sockets = new WebSocketServer({ noServer: true, maxPayload: 2048, perMessageDeflate: false });
server.on('upgrade', async (req, socket, head) => {
  socket.on('error', () => socket.destroy());
  const refuse = (why: string) => socket.end(`HTTP/1.1 ${why}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
  let id: string | null = null;
  try {
    id = player(req);
  } catch {} // a cookie that cannot be read is none
  if (req.url !== '/city') return refuse('404 Not Found');
  if (!ours(req) || !id) return refuse('403 Forbidden');
  if (!open) await ready();
  if (socket.destroyed) return;
  if (closing || lines.size >= CROWD || [...lines.values()].filter((l) => l.player === id).length >= EACH) return refuse('503 Service Unavailable');
  sockets.handleUpgrade(req, socket, head, (ws) => connected(ws, id));
});

function connected(ws: WebSocket, id: string) {
  const l: Line = { ws, player: id, joined: false, tokens: BURST, heard: true };
  lines.set(ws, l);
  setTimeout(() => l.joined || ws.terminate(), SHY);
  ws.on('pong', () => (l.heard = true));
  ws.on('error', () => {});
  ws.on('close', () => {
    lines.delete(ws);
    ears.delete(l);
    if (closing || here.get(id) !== l) return; // they are in from another page by now, or not at all
    here.delete(id);
    adverts.dial(id, false);
    city.lost(id);
  });
  ws.on('message', (data, binary) => {
    l.heard = true;
    if (closing) return;
    if (l.tokens-- < 1) return ws.close(1008, 'too much');
    if (binary) return void (here.get(id) === l && (data as Buffer).length <= PIECE && city.sound(id, data as Buffer));
    let m: unknown;
    try {
      m = JSON.parse(String(data));
    } catch {}
    if (Array.isArray(m)) return void (here.get(id) === l && city.at(id, m)); // where the cab is: the only thing that comes often
    const { t, ticket, paid, on, licence, car, n, back, at, way, force } = (m || {}) as Record<'ticket' | 'paid' | 'on' | 'licence' | 'car' | 'n' | 'back' | 'at' | 'way' | 'force', unknown> & { t?: string };
    if (t === 'join' && !l.joined) {
      const other = here.get(id);
      l.joined = true;
      here.set(id, l);
      traffic.forget(id);
      adverts.dial(id, false); // the other page's: this one says so itself
      if (other) post(other, JSON.stringify({ t: 'out', why: 'elsewhere' } satisfies ToPlayer)), other.ws.close(1000);
      return city.join(id, typeof ticket === 'string' ? ticket : undefined, bought(paid, id));
    }
    if (t === 'listen' && !l.joined) {
      l.joined = true;
      if (!city.settings.radio || ears.size >= EARS) return post(l, JSON.stringify(city.settings.radio ? { t: 'out', why: 'crowd' } : city.set())), ws.close(1000);
      ears.add(l);
      for (const m of [city.set(), city.speaker]) if (m) post(l, JSON.stringify(m));
      return;
    }
    if (here.get(id) !== l) return;
    if (t === 'take') city.take(id);
    else if (t === 'alive') city.alive(id);
    else if (t === 'leave') city.leave(id);
    else if (t === 'pay') city.pay(id);
    else if (t === 'radio') city.radio(id, on === true);
    else if (t === 'talk') city.talk(id);
    else if (t === 'over') city.over(id);
    else if (t === 'mute' && typeof licence === 'number') city.mute(id, licence, on === true);
    else if (t === 'hit' && typeof car === 'number') traffic.hit(id, car);
    else if (t === 'bump' && typeof licence === 'number' && typeof force === 'number') city.bump(id, licence, way, force);
    else if (t === 'walk') traffic.walk(id, at);
    else if (t === 'dial') adverts.dial(id, on === true);
    else if (t === 'heard') adverts.heard(id, at as number);
    else if (t === 'opened') adverts.opened(id, at as number);
    else if (t === 'tail') Number.isFinite(back) && Number.isFinite(n) ? traffic.tail(id, n as number, back as number) : traffic.dismiss(id);
  });
}

// ten times a second to those who drive, once a second to those who wait
let beat = 0;
setInterval(() => {
  if (!open) return;
  beat++;
  for (const l of lines.values()) l.tokens = Math.min(BURST, l.tokens + RATE / 10);
  traffic.tick(Date.now(), city.wheels());
  const now = Date.now(), text = JSON.stringify({ t: 'cabs', now, cabs: city.cabs(), trams: traffic.trams(now) });
  for (const [id, l] of here) {
    if (l.ws.readyState !== 1 || l.ws.bufferedAmount > SLOW) continue;
    if (city.people.get(id)?.state === 'drive' || beat % 10 === 0) post(l, text);
    const cars = traffic.frame(id);
    if (cars) l.ws.send(cars);
  }
}, 100);
setInterval(() => open && (city.tick(), adverts.tick()), 1000);
setInterval(() => { // a word now and then, so that they know the line is good, and whether there still is a radio
  const text = JSON.stringify(city.set());
  for (const l of ears) if (post(l, text), !city.settings.radio) ears.delete(l), l.ws.close(1000);
}, 3000);
setInterval(() => {
  for (const l of lines.values()) {
    if (!l.heard) l.ws.terminate();
    l.heard = false;
    l.ws.ping();
  }
}, SILENCE);

// Without a database, at home, the city runs as if nobody had ever changed anything. CITY_LICENCES=1 npm run city: to try the queue alone. CITY_RADIO=1: with the radio.
const { CITY_LICENCES, CITY_RADIO } = process.env;
if (CITY_LICENCES || CITY_RADIO) city.change({ ...city.settings, licences: +CITY_LICENCES! || city.settings.licences, radio: +CITY_RADIO! || 0 });
if (key('DATABASE_URL')) {
  let last = Promise.resolve();
  const look = () => (last = last.then(async () => {
    const of = await books(new Map([...city.people.values()].flatMap((p) => (p.paid ? [[p.id, p.paid] as const] : [])))), back = await returned(), now = await settled();
    if (!closing) city.books(back, of), city.change(now); // who has handed over changes nothing any more
    await plan(now.breaks);
  }).catch((e) => console.warn('[city] settings:', (e as Error).message)));
  const { default: postgres } = await import('postgres');
  await look();
  const past = () => shifts().then((l) => void (city.shifts = l)).catch((e) => console.warn('[city] shifts:', e.message));
  void past();
  setInterval(past, 600_000);
  const busy = meter();
  setInterval(() => {
    if (!open || closing) return;
    const paid = city.drivers.filter((d) => d.paid).length, { driving, waiting } = city.counts;
    void count({ free: driving - paid, paid, waiting }).catch((e) => console.warn('[city] count:', e.message));
    void machine().then(({ memory, swap, disk }) => note({ cpu: busy(), memory, swap, disk })).catch((e) => console.warn('[city] machine:', e.message));
  }, 60_000);
  setInterval(look, 3000); // word of a change can get lost
  postgres(key('DATABASE_URL'), { max: 1 }).listen('city', look, look).catch((e) => console.warn('[city] listen:', (e as Error).message));
}

// If there is a city already, this one waits to be told. Otherwise, after a crash for example, it is the one.
if (!before || !(await fetch(`${before}/city`, { signal: AbortSignal.timeout(2000) }).catch((e) => e.name === 'TimeoutError'))) await begin();
server.listen(PORT, HOST, () => console.log(`The city ${open ? 'is open' : 'waits'} at ${HOST}:${PORT}, with ${city.settings.licences} licences.`));
for (const s of ['SIGTERM', 'SIGINT'] as const) process.on(s, () => {
  open = false, closing = true;
  for (const l of lines.values()) l.ws.close(1012); // «back in a moment»: the pages call again, with their tickets
  setTimeout(() => process.exit(0), 300);
});
