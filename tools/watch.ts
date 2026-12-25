// What visitors notice of a deploy: npm run watch -- --url https://… --secs 600, and meanwhile the deploy.
// It asks for the page and its files all the time, and holds real lines to the city (src/game/line.js), of people who drive and people who wait.
// They take licences like anybody: --drivers 0 --waiting 0 where people play. Ctrl-C ends it sooner.
import { Agent, request } from 'node:https';
import { Agent as PlainAgent, request as plain } from 'node:http';
import { parseArgs } from 'node:util';
import { WebSocket } from 'ws';
import type { ToPlayer } from '../server/city';
import { CARS, unpack } from '../src/game/wire.js';

const { values: o } = parseArgs({ options: {
  url: { type: 'string', default: 'http://localhost:5180' }, secs: { type: 'string', default: '0' },
  drivers: { type: 'string', default: '20' }, waiting: { type: 'string', default: '8' },
  line: { type: 'string', default: '../src/game/line.js' }, // another one: that of a page from before
} });
const site = new URL(o.url!), t0 = Date.now(), nap = (ms: number) => new Promise((ok) => setTimeout(ok, ms)), secs = (ms: number) => (ms / 1000).toFixed(1);
const say = (...a: unknown[]) => console.log(`${new Date().toISOString().slice(11, 19)}`, ...a);

// ---- files, ten times a second each, in turns over a connection that stays and over a new one
const tls = site.protocol === 'https:', kept = tls ? new Agent({ keepAlive: true }) : new PlainAgent({ keepAlive: true });
let again = 0;
type Got = { status: number; body: string; cookie: string };
const get = (path: string, fresh = false, method = 'GET', headers = {}) => new Promise<Got>((ok, no) => {
  const r = (tls ? request : plain)(new URL(path, site), { method, headers, agent: fresh ? false : kept, timeout: 5000 }, (res) => {
    let body = '';
    res.setEncoding('latin1').on('data', (d) => (body += d)).on('end', () => ok({ status: res.statusCode!, body, cookie: String(res.headers['set-cookie']?.[0] || '').split(';')[0] })).on('error', no);
  });
  // on a connection that was just being closed: a browser asks again, and so do we
  r.on('timeout', () => r.destroy(new Error('5 seconds'))).on('error', (e: Error & { code?: string }) => (r.reusedSocket && e.code === 'ECONNRESET' ? (again++, get(path, true, method, headers).then(ok, no)) : no(e))).end(method === 'POST' ? '{}' : undefined);
});
/** The chunk with the game in it, which the page fetches last, and the version of the map that it asks for: before src/version.js the whole map had one. */
async function game(html: string) {
  const names = (text: string) => [...new Set(text.match(/static\/chunks\/[\w.~-]+\.js/g))].map((f) => `/_next/${f}`), first = names(html);
  const found = [...first, ...(await Promise.all(first.map((f) => get(f)))).flatMap((r) => names(r.body))];
  for (const f of new Set(found)) {
    const map = (await get(f)).body.match(/"map(?:\/places\.json)?":"([0-9a-f]{8,10})"/)?.[1];
    if (map) return { chunk: f, map };
  }
  throw new Error('there is no game in this page');
}
type Kind = { n: number; bad: Record<string, number>; last: number; gap: number; slow: number };
const kinds = new Map<string, Kind>();
let ended = false, page = '', newest: { chunk: string; map: string };
async function ask(name: string, path: string, fresh: boolean) {
  const k = kinds.get(name) || { n: 0, bad: {}, last: Date.now(), gap: 0, slow: 0 }, from = Date.now();
  kinds.set(name, k);
  k.n++;
  const why = await get(path, fresh).then((r) => (name === 'the page' && r.status === 200 && arrived(r.body), r.status === 200 ? '' : String(r.status)), (e) => e.code || e.message), now = Date.now();
  k.slow = Math.max(k.slow, now - from);
  if (why) return void ((k.bad[why] = (k.bad[why] || 0) + 1), Object.values(k.bad).reduce((a, b) => a + b) === 1 && say(`first failure: ${name} ${why}`));
  k.gap = Math.max(k.gap, now - k.last);
  k.last = now;
}

function arrived(html: string) {
  if (html === page || ended) return;
  page = html;
  void game(html).then((g) => html === page && g.chunk !== newest.chunk && say(`a new page: ${(newest = g).chunk}`), () => (page = '')); // not all of it is there yet
}

// ---- people. The page's own line, in as much of a browser as it needs
let calling: Person;
Object.assign(globalThis, {
  location: { protocol: site.protocol, host: site.host, hostname: site.hostname }, addEventListener() {}, document: { addEventListener() {} },
  WebSocket: class extends WebSocket { constructor(url: string) { super(url, { headers: { cookie: calling.cookie, origin: site.origin } }), this.on('error', () => {}); } }, // refused: the line calls again
});
const { Line } = await import(o.line!) as { Line: new (hear: (m: any) => void, bytes: (b: ArrayBuffer) => void) => { on: boolean; up: boolean; known: boolean; join(): void; leave(): void; say(m: unknown): void; who(): Promise<void> } };
type Car = { id: number; kind: number; look: number; x: number; z: number; v: number; t: number };
const people: Person[] = [], seen = { cuts: 0, lost: 0, moved: 0, out: 0, twice: 0, cars: 0, same: 0, jumped: 0 };

class Person {
  cookie = '';
  state = '';
  licence = 0;
  place = 0;
  first = 0; // the place in the queue, or the licence, that they had first
  spot = [0, 0];
  heard = 0;
  gap = 0;
  others = 99; // the fewest cabs they have been told of since everybody drives
  cars = new Map<number, Car>();
  line = new Line((m) => this.hear(m), (b) => this.bytes(b));
  constructor() {
    const { line } = this, me = this;
    let on = false;
    Object.defineProperty(line, 'on', { get: () => ((calling = me), on), set: (v) => (on = v) }); // it looks at this right before it calls
    line.who = async () => {
      if (!this.cookie) this.cookie = (await get('/talk/join', true, 'POST', { 'content-type': 'application/json', origin: site.origin, 'sec-fetch-site': 'same-origin' })).cookie;
      line.known = !!this.cookie;
      if (!line.known) throw new Error('nobody says who we are');
    };
    line.join();
  }
  hear(m: ToPlayer | { t: 'up' | 'down' } | { t: 'cabs'; cabs: number[][]; near?: true }) {
    if (m.t === 'cabs') {
      const now = Date.now();
      if (started && this.heard) this.gap = Math.max(this.gap, now - this.heard);
      this.heard = now;
      if (started && this.state === 'drive' && !m.near) this.others = Math.min(this.others, m.cabs.length);
      if (new Set(m.cabs.map((c) => c[0])).size !== m.cabs.length) seen.twice++;
    }
    if (m.t === 'down') seen.cuts++;
    if (m.t === 'wait') {
      if (this.state === 'drive') seen.lost++, say(`licence ${this.licence} is lost`);
      if (started && !m.soon && m.place > this.place) seen.moved++, say(`back from place ${this.place} to ${m.place}`);
      (this.state = 'wait'), (m.soon || (this.place = m.place)); // soon: not everybody is back yet
    }
    if (m.t === 'offer') (this.state = 'offer'), (this.spot = [m.spawn[1], m.spawn[2]]), this.line.say({ t: 'take' });
    if (m.t === 'seat' || m.t === 'back') {
      if (started && this.licence !== m.licence) seen.lost++, say(`licence ${this.licence} is now ${m.licence}`);
      (this.state = 'drive'), (this.licence = m.licence);
    }
    if (m.t === 'out') seen.out++, say(`out: ${m.why}`);
  }
  /** The cars around. After a cut: are they the same, and where they can be by now? */
  bytes(b: ArrayBuffer) {
    if (new Uint8Array(b, 0, 1)[0] !== CARS) return;
    const { now, all, gone, fresh, moved } = unpack(b), was = this.cars;
    if (all) this.cars = new Map();
    for (const id of gone) this.cars.delete(id);
    for (const c of fresh) this.cars.set(c.id, { ...c, x: 0, z: 0, v: 0, t: now });
    for (const m of moved) Object.assign(this.cars.get(m.id) || {}, { x: m.x, z: m.z, v: m.v, t: now });
    if (!all || !started || !was.size) return;
    for (const c of was.values()) {
      const is = this.cars.get(c.id);
      if (Math.hypot(c.x - this.spot[0], c.z - this.spot[1]) > 300) continue; // may have gone out of reach meanwhile
      seen.cars++;
      if (is?.kind !== c.kind || is.look !== c.look) continue;
      seen.same++;
      if (Math.hypot(is.x - c.x, is.z - c.z) > 2 + (Math.max(is.v, c.v) + 3) * ((now - c.t) / 1000)) seen.jumped++;
    }
  }
}

let started = 0; // from here on it counts
const D = +o.drivers!, W = +o.waiting!;
page = (await get('/')).body;
const old = (newest = await game(page));
for (let i = 0; i < D + W; i++) people.push(new Person()), await nap(i < D ? 60 : 200);
for (let i = 0; i < 60 && people.some((p) => !p.state || (p.state !== 'drive' && people.indexOf(p) < D)); i++) await nap(1000);
setInterval(() => people.forEach((p) => p.state === 'drive' && p.line.say([...p.spot, 0, 0, 0, Date.now()])), 100);
setInterval(() => people.forEach((p) => p.state === 'drive' && p.line.say({ t: 'alive' })), 10_000);
await nap(D ? 8000 : 0);
const count = (s: string) => people.filter((p) => p.state === s).length;
say(`${count('drive')} drive, ${count('wait')} wait. Now the deploy.`);
started = Date.now();
people.forEach((p) => ((p.gap = 0), (p.first = p.state === 'drive' ? p.licence : p.place)));
let beat = 0;
const asking = setInterval(() => {
  const fresh = !!(++beat % 2);
  void ask('the page', '/', fresh), void ask('/live', '/live', fresh), void ask('/city', '/city', fresh);
  if (beat % 5) return; // megabytes: ten times a second they alone would keep the web busy
  void ask('the game of the first page', old.chunk, beat % 10 > 0), void ask('the game of the newest page', newest.chunk, beat % 10 > 0), void ask('a map file of the first', `/map/places.json?v=${old.map}`, beat % 10 > 0);
}, 100);

async function end() {
  if (ended) return;
  ended = true;
  clearInterval(asking);
  await nap(1500);
  console.log(`\nIn ${secs(Date.now() - started)} s${newest === old ? '' : ', with a new page'}:`);
  for (const [name, k] of kinds) console.log(`  ${name.padEnd(27)} ${String(k.n).padStart(6)} asked, ${Object.keys(k.bad).length ? 'FAILED ' + JSON.stringify(k.bad) : 'none failed'}, ${secs(k.gap)} s between two answers at most, slowest ${secs(k.slow)} s`);
  if (again) console.log(`  ${again} asked once more, on a new connection, as browsers do`);
  const gaps = (s: string) => people.filter((p) => p.state === s).map((p) => p.gap).sort((a, b) => a - b), d = gaps('drive'), w = gaps('wait');
  if (d.length) console.log(`  drivers: ${d.length} of ${D} still drive, ${people.filter((p) => p.state === 'drive' && p.first === p.licence).length} with the same licence; without news for ${secs(d[d.length >> 1])} s in the middle, ${secs(d.at(-1)!)} s at most; ${Math.min(...people.map((p) => p.others))} cabs in sight at least`);
  if (w.length) console.log(`  waiting: ${w.length} of ${W}, ${people.filter((p) => p.state === 'wait' && p.place <= p.first).length} no further back than before; without news for ${secs(w.at(-1)!)} s at most (one a second is usual)`);
  if (people.length) console.log(`  ${seen.cuts} lines cut, ${seen.lost} licences lost, ${seen.moved} times back in the queue, ${seen.out} put out, ${seen.twice} times a licence twice`);
  if (seen.cars) console.log(`  after a cut ${((100 * seen.same) / seen.cars).toFixed(1)}% of the ${seen.cars} cars around were still the same, ${seen.jumped} of those had jumped`);
  people.forEach((p) => p.line.leave());
  setTimeout(() => process.exit(0), 300);
}
process.on('SIGINT', end), process.on('SIGTERM', end);
if (+o.secs!) setTimeout(end, +o.secs! * 1000);
