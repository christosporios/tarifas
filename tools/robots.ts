// Pretend drivers, so that one person can try a full city: npm run robots -- --n 120 --shift 10. Another one: CITY_ID=thessaloniki npm run robots
import { CITY } from '#here';
// They follow the main roads near the middle, wait in the queue like anybody, leave after a while and come back. They sign their own cookies, so they
// need the SESSION_SECRET of the city they visit: at home it is found by itself.
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { WebSocket } from 'ws';
import { PLAYER, seal } from '../lib/guard';
import { type Cab, FLAG, type ToPlayer } from '../server/city';
import type { Spawn } from '../server/spawns';
import { doorOf } from '../src/cities/signs.js';
import { Nav } from '../src/game/nav.js';

const { values: o } = parseArgs({ options: {
  n: { type: 'string', default: '20' }, url: { type: 'string', default: `ws://localhost:${doorOf(CITY.id).port}${doorOf(CITY.id).path}` },
  shift: { type: 'string', default: '15' }, // minutes: half of the shifts are longer
  secs: { type: 'string', default: '0' }, // then stop. 0: never
} });
type Edge = { a: number; b: number; len: number; main: number; one: number; speed: number; cls: number; fwd: number[]; bwd: number[] };
type Leg = { e: Edge; dir: 1 | -1; to: number };
const map = (f: string) => JSON.parse(readFileSync(new URL(`../public/${CITY.files}map/${f}.json`, import.meta.url), 'utf8'));
const nav = new Nav().read(map('graph'), map('places')) as unknown as { nodes: { x: number; z: number; out: Leg[] }[]; at(e: Edge, s: number, dir: number): number[]; nearest(x: number, z: number, r: number, ok: (e: Edge) => unknown): { e: Edge; s: number } | null };
const CENTRE = 1300;
const FAMOUS = map('places').famous as [name: string, en: string, x: number, z: number, edge: number, px: number, pz: number][];
const FARE = [60_000, 180_000], ALONE = 30_000; // milliseconds with a passenger, who gets out wherever they are by then, and without one
const seen = { in: 0, bytes: 0, seats: 0, back: 0, out: {} as Record<string, number>, waits: [] as number[], gaps: [] as number[], twice: 0, lost: 0, behind: 0 };

class Robot {
  id = randomUUID();
  ws!: WebSocket;
  state = 'away';
  licence = 0;
  ticket?: string;
  spawn: Spawn = ['', 0, 0];
  leg?: Leg;
  s = 0;
  v = 0;
  asked = 0;
  until = 0;
  heard = 0;
  ahead = -1e12;
  pos: number[] = [0, 0, 0];
  tries = 0;
  place = 0;
  busy = false; // has a passenger
  turn = 0; // when they get out, or the next one gets in
  before = 0; // the place in the queue when the connection was cut

  call() {
    this.ws = new WebSocket(o.url!, { headers: { cookie: `${PLAYER}=${seal(this.id, 'player')}`, origin: o.url!.replace(/^ws/, 'http').replace(/\/city.*$/, '') } });
    this.ws.on('open', () => ((this.tries = 0), this.say({ t: 'join', ticket: this.ticket, near: true }), (this.asked ||= Date.now())));
    this.ws.on('message', (d, binary) => binary || this.hear(String(d))); // the traffic is not for robots
    this.ws.on('error', () => {});
    this.ws.on('close', () => {
      this.before = this.state === 'wait' ? this.place : 0;
      if (this.state === 'away') return void setTimeout(() => this.call(), 2000 + Math.random() * 20_000); // home for a while, then back to work
      setTimeout(() => this.call(), Math.min(5000, 300 * 2 ** this.tries++) * (0.5 + Math.random())); // cut off: call again
    });
  }
  say(m: unknown) {
    if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m));
  }
  hear(text: string) {
    seen.in++, (seen.bytes += text.length);
    const m = JSON.parse(text) as ToPlayer | { t: 'cabs'; now: number; cabs: Cab[] };
    if (m.t === 'cabs') {
      this.ahead = Math.max(this.ahead, m.now - Date.now()); // the city's clock is that much ahead of ours
      if (this.state === 'drive') this.heard && seen.gaps.push(Date.now() - this.heard), (this.heard = Date.now());
      if (new Set(m.cabs.map((c) => c[0])).size !== m.cabs.length) seen.twice++;
    }
    if (m.t === 'ticket') this.ticket = m.ticket;
    if (m.t === 'wait') {
      if (this.state === 'drive') seen.lost++; // had a cab, and has to queue again
      if (this.before && m.place > this.before) seen.behind++, (this.before = 0);
      (this.state = 'wait'), (this.place = m.place);
    }
    if (m.t === 'offer') this.spawn = m.spawn;
    if (m.t === 'offer' && this.state !== 'offer') (this.state = 'offer'), setTimeout(() => this.say({ t: 'take' }), 1000 + Math.random() * 6000); // reads the black screen
    if (m.t === 'back') seen.back++, (this.state = 'drive'), (this.licence = m.licence), (this.turn = 0);
    if (m.t === 'seat') {
      seen.seats++, seen.waits.push((Date.now() - this.asked) / 1000);
      (this.state = 'drive'), (this.licence = m.licence), (this.v = 0), (this.busy = false), (this.turn = Date.now() + ALONE * Math.random());
      const near = nav.nearest(this.spawn[1], this.spawn[2], 150, (e) => e.main);
      if (near) (this.leg = { e: near.e, dir: 1, to: near.e.b }), (this.s = near.s);
      const long = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random());
      this.until = Date.now() + +o.shift! * 60_000 * Math.exp(1.1 * long);
    }
    if (m.t === 'out') (seen.out[m.why] = (seen.out[m.why] || 0) + 1), this.home();
  }
  home() {
    (this.before = 0), (this.state = 'away'), (this.asked = 0), (this.ticket = undefined), (this.leg = undefined);
  }
  /** Ten times a second: a bit further along the street, slower towards its end. */
  drive() {
    if (this.state !== 'drive') return;
    if (Date.now() > this.until) return this.home(), this.say({ t: 'leave' });
    if (!this.leg) return;
    const { e, dir } = this.leg, want = Math.min(e.speed / 3.6, 14, 4 + (e.len - this.s) * 0.4);
    this.v += Math.max(-0.5, Math.min(0.25, want - this.v));
    this.s += this.v / 10;
    if (this.s >= e.len) {
      const node = nav.nodes[this.leg.to], on = node.out.filter((l) => l.e !== e && l.e.main && Math.hypot(nav.nodes[l.to].x, nav.nodes[l.to].z) < CENTRE), rest = node.out.filter((l) => l.e !== e);
      const from = on.length ? on : rest.length ? rest : node.out;
      if (!from.length) return void (this.leg = undefined); // the end of the map: stands there like anybody would
      (this.s = 0), (this.leg = from[Math.floor(Math.random() * from.length)]);
      return;
    }
    const [x, z, dx, dz] = nav.at(e, this.s, dir), side = (dir > 0 ? e.fwd : e.bwd).at(-1) ?? 0;
    this.pos = [x - dz * side, z + dx * side, Math.atan2(dz, dx)];
    if (Date.now() > this.turn) this.ride();
    this.say([...this.pos.map((n) => +n.toFixed(3)), +this.v.toFixed(1), (want < this.v ? FLAG.brake : 0) | (this.busy ? FLAG.ride : 0), Date.now() + this.ahead]);
  }
  /** Somebody gets in, or out. */
  ride() {
    const [name, , , , , x, z] = FAMOUS[Math.floor(Math.random() * FAMOUS.length)], [least, most] = FARE;
    this.busy = !this.busy;
    this.turn = Date.now() + (this.busy ? least + (most - least) * Math.random() : ALONE);
    this.say({ t: 'ride', ...(this.busy && { from: this.pos.slice(0, 2), to: [x / 10, z / 10], name }) });
  }
}

const robots = Array.from({ length: +o.n! }, () => new Robot());
robots.forEach((r, i) => setTimeout(() => r.call(), i * 40));
setInterval(() => robots.forEach((r) => r.drive()), 100);
setInterval(() => robots.forEach((r) => r.state === 'drive' && r.say({ t: 'alive' })), 10_000);
const start = Date.now(), EVERY = 5;
setInterval(() => {
  const n = (s: string) => robots.filter((r) => r.state === s).length, g = seen.gaps.sort((a, b) => a - b), w = seen.waits.sort((a, b) => a - b);
  const cabs = robots.filter((r) => r.state === 'drive').map((r) => r.licence);
  console.log(`${Math.round((Date.now() - start) / 1000)}s  driving ${n('drive')}  offered ${n('offer')}  waiting ${n('wait')}  away ${n('away')} | started ${seen.seats}, back after a cut ${seen.back}, lost a cab ${seen.lost}, fell behind in the queue ${seen.behind}, put out ${JSON.stringify(seen.out)}`
    + ` | ${Math.round(seen.bytes / EVERY / 1024)} KB/s to all | places every ${g[g.length >> 1] ?? '-'} ms, worst ${g.at(-1) ?? '-'} | waited ${Math.round(w[w.length >> 1] ?? 0)} s | ${cabs.length === new Set(cabs).size && !seen.twice ? 'no licence twice' : 'A LICENCE TWICE'}`);
  (seen.bytes = 0), (seen.gaps = []);
  if (+o.secs! && Date.now() - start > +o.secs! * 1000) process.exit(0);
}, EVERY * 1000);
