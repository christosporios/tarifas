// The films that drivers have put behind the link of a receipt (lib/share.ts). They lie in a bucket of their own at DigitalOcean Spaces (lib/spaces.ts), and whoever watches one gets it from there: this machine has the whole game to carry. At home, without a bucket, they are files in a folder. Neither in the database nor in its nightly copy: a film is to be gone when we say that it is.
// CODE.mp4 is the film, CODE.jpg its picture, CODE.no says that we took it down. How old they are is all there is to know, and the bucket knows that.
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, open, readdir, rename, rm, stat, statfs, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import type { ReadableStream as Web } from 'node:stream/web';
import { inArray } from 'drizzle-orm';
import { shares } from '../db/schema';
import { DAYS } from '../src/clip/days.js';
import { db, maybeDb } from './db';
import { type Seen, look } from './mp4';
import { Bucket, type Thing } from './spaces';
import { why } from './why';

export { DAYS };
/** Bytes. one: the heaviest film: one of 1080 by 1920 has at most 0.9 MB a second, and a talk is over in some fifty. still: its picture as it comes. all: all films together, the oldest go first. room: what stays free on this disk, where a film lies until we have looked at it, as much as deploy/up.sh wants for a new version. */
export const MOST = { one: 64e6, still: 1e6, all: 20e9, room: 10e9 };
const SECS = [4, 100], WIDE = 1080, HIGH = 1920;
const AT_ONCE = 12, LOST = 3600e3; // films that may be on their way at a time, and milliseconds after which what has not arrived never will
const OPEN = 6 * 3600; // seconds for which an address in the bucket works. Once a film is deleted none of them does
const day = 86400e3, root = () => process.env.FILMS || join(/* turbopackIgnore: true */ process.cwd(), process.env.LOCAL_DB ? '.data/films-elsewhere' : '.data/films'), // a test has a database of its own, in which nobody knows the films of whoever plays at home
  file = (name: string) => join(/* turbopackIgnore: true */ root(), name);
const NAME = /^([a-z\d]{9})\.(mp4|jpg|no)$/;

/** It was not taken, and with which status we say so. */
export class Not extends Error {
  constructor(readonly status: number, why: string) { super(why); }
}
const size = async (path: string) => stat(path).then((s) => ({ at: s.mtimeMs, size: s.size }), () => null);
/** Where they lie. */
type Shelf = {
  about(name: string): Promise<Omit<Thing, 'name'> | null>;
  put(name: string, from: string | Buffer, long: number, note?: string): Promise<void>; // from: a file, which may be gone afterwards, or what is in it
  drop(name: string): Promise<void>;
  all(): Promise<Thing[]>;
};
const folder: Shelf = {
  about: (name) => size(file(name)),
  async put(name, from) {
    if (typeof from === 'string') return rename(from, file(name));
    await writeFile(`${file(name)}.new`, from), await rename(`${file(name)}.new`, file(name));
  },
  drop: (name) => rm(file(name), { force: true }),
  all: async () => (await Promise.all((await readdir(root()).catch(() => [])).map(async (name) => ({ name, ...((await size(file(name))) || { at: 0, size: 0 }) })))).filter((f) => f.at),
};
let kept: (Shelf & { bucket: Bucket }) | null = null;
function bucket() {
  const { FILMS_BUCKET: at, FILMS_KEY: key, FILMS_SECRET: secret } = process.env;
  if (!at || !key || !secret) return null;
  if (kept?.bucket.url.href !== new URL(at).href) {
    const b = new Bucket(new URL(at), key, secret);
    kept = { bucket: b, about: (name) => b.about(name), put: (name, from, long, note) => b.put(name, from, long, name.endsWith('.mp4') ? 'video/mp4' : name.endsWith('.jpg') ? 'image/jpeg' : 'text/plain', note), drop: (name) => b.drop(name), all: () => b.all() };
  }
  return kept;
}
const NONE: Shelf = { about: async () => null, async put() { throw new Not(503, 'no bucket: see FILMS_BUCKET in .env.example'); }, drop: async () => {}, all: async () => [] };
/** The server has a database at an address, and must have a bucket too: nothing is to fill its own disk. */
const shelf = (): Shelf => bucket() || (process.env.DATABASE_URL ? NONE : folder);
/** Where a film lies while it comes and until we know that it is one. */
const desk = () => (bucket() ? join(tmpdir(), 'films') : root());
const good = <T extends { at: number }>(s: T | null, now = Date.now()) => (s && now - s.at < DAYS * day ? s : null); // whether or not anybody has deleted it yet

export type Film = Seen & { at: number; size: number; until: number; still: boolean };
let seen = new Map<string, Seen>();
/** What we saw in a film stands beside it in the bucket, so that nobody has to fetch it to know. */
const tells = ({ video, secs, width, height }: Seen) => [video, secs.toFixed(2), width, height].join(' ');
function told(note = ''): Seen | undefined {
  const m = /^(avc|vp9) ([\d.]+) (\d+) (\d+)$/.exec(note);
  return m ? { video: m[1] as Seen['video'], secs: +m[2], width: +m[3], height: +m[4] } : undefined;
}
/** The film behind this link, if there is one. */
export async function film(code: string): Promise<Film | null> {
  const s = good(await shelf().about(`${code}.mp4`));
  if (!s) return null;
  const { at, size, note } = s, key = `${code} ${at}`;
  let is = seen.get(key) || told(note);
  if (!is) {
    const f = await open(file(`${code}.mp4`)).catch(() => null);
    if (!f) return null;
    try { is = await look(f, size); } finally { await f.close(); }
    if (seen.size > 200) seen = new Map();
    seen.set(key, is);
  }
  return { ...is, at, size, until: at + DAYS * day, still: !!(await shelf().about(`${code}.jpg`)) };
}

let coming = 0;
/** Takes a film in, piece by piece: never is one as a whole in memory. body: first its picture, `still` bytes of it, then the film. may: asked again when all of it is here, for the ride may have been deleted meanwhile. Gives until when it stays. */
export async function put(code: string, body: AsyncIterable<Uint8Array>, still: number, may: () => Promise<boolean>): Promise<number> {
  const to = shelf();
  if (to === NONE) throw new Not(503, 'no bucket: see FILMS_BUCKET in .env.example');
  if (good(await to.about(`${code}.no`))) throw new Not(410, 'taken down by us');
  if (coming >= AT_ONCE) throw new Not(503, 'too many at once');
  coming++;
  const tmp = join(/* turbopackIgnore: true */ desk(), `${randomUUID()}.new`);
  try {
    await mkdir(desk(), { recursive: true });
    if ((bucket() || process.env.FILMS) && (await statfs(desk()).then((d) => d.bavail * d.bsize)) < MOST.room + MOST.one) throw new Not(507, 'the disk is getting full');
    const out = await open(tmp, 'wx', 0o600), first: Uint8Array[] = [];
    let n = 0, picture: Buffer | null = null, left = still, is: Seen;
    try {
      for await (const piece of body) {
        const own = piece.subarray(0, left), rest = piece.subarray(own.length);
        if (own.length) first.push(Uint8Array.from(own)), (left -= own.length);
        if ((n += rest.length) > MOST.one) throw new Not(413, 'too heavy');
        if (rest.length) await out.writeFile(rest);
      }
      const f = await open(tmp);
      try {
        const { secs, width, height } = (is = await look(f, n));
        if (!(secs >= SECS[0] && secs <= SECS[1]) || width > WIDE || height > HIGH || width >= height) throw new Error(`${width}x${height}, ${secs} s`);
      } catch (e) { throw new Not(415, `no film of ours: ${(e as Error).message}`); } finally { await f.close(); }
    } finally { await out.close(); }
    if (still) picture = await small(Buffer.concat(first)).catch((e) => { throw new Not(415, `no picture: ${(e as Error).message.slice(0, 80)}`); });
    if (!(await may())) throw new Not(404, 'no such ride any more');
    if (good(await to.about(`${code}.no`))) throw new Not(410, 'taken down by us');
    if (picture) await to.put(`${code}.jpg`, picture, picture.length);
    else await to.drop(`${code}.jpg`);
    await to.put(`${code}.mp4`, tmp, n, tells(is));
    const at = (await to.about(`${code}.mp4`))?.at ?? Date.now();
    if (!(await may())) throw await away(code), new Not(404, 'no such ride any more'); // it takes a while to the bucket
    await room();
    return at + DAYS * day;
  } finally {
    coming--;
    await rm(tmp, { force: true });
  }
}
/** Made anew, so that nothing is in it but a picture, and light: WhatsApp shows none of over 600 KB. */
async function small(b: Buffer) {
  if (b.length > MOST.still || b.readUInt16BE(0) !== 0xffd8) throw new Error('not a JPEG');
  const { default: sharp } = await import('sharp');
  return sharp(b, { limitInputPixels: WIDE * HIGH }).resize({ width: 720, height: 1280, fit: 'inside', withoutEnlargement: true }).flatten().jpeg({ quality: 80, mozjpeg: true }).toBuffer();
}

/** Takes a film away. down: by us, and then it does not come back. Whether there was one. */
export async function away(code: string, down = false) {
  const on = shelf(), was = await on.about(`${code}.mp4`);
  if (down && was) await on.put(`${code}.no`, Buffer.alloc(0), 0);
  for (const is of ['mp4', 'jpg']) await on.drop(`${code}.${is}`);
  return !!was;
}

const files = async () => (await shelf().all()).map((f) => ({ ...f, code: NAME.exec(f.name)?.[1], is: NAME.exec(f.name)?.[2] }));
/** The oldest go until all of them have room. */
async function room() {
  const all = await files();
  let sum = all.reduce((n, f) => n + f.size, 0);
  for (const f of all.filter((f) => f.is === 'mp4').sort((a, b) => a.at - b.at)) {
    if (sum <= MOST.all) return;
    sum -= f.size;
    await away(f.code!);
    console.warn('[films] no room, so the oldest went:', f.code);
  }
}
/** Deletes what is over, what never arrived, and every film whose ride is no longer there, whoever or whatever has deleted it. */
export async function clean(now = Date.now()) {
  const all = await files();
  for (const f of all) if (f.code && !good(f, now)) await shelf().drop(f.name);
  for (const name of await readdir(desk()).catch(() => [])) if (name.endsWith('.new')) {
    const path = join(/* turbopackIgnore: true */ desk(), name), s = await size(path);
    if (s && now - s.at > LOST) await rm(path, { force: true });
  }
  await room();
  const codes = [...new Set(all.flatMap((f) => f.code ?? []))];
  if (!codes.length) return;
  const there = new Set((await (await db()).select({ code: shares.code }).from(shares).where(inArray(shares.code, codes))).map((s) => s.code));
  for (const code of codes) if (!there.has(code)) await away(code), await shelf().drop(`${code}.no`);
}
/** The same, right after rides were deleted. If it fails the next round has it, and until then nobody gets to see such a film (send). */
export const tidy = () => clean().catch((e) => console.warn('[films]', why(e)));
/** For as long as the web server runs, so also when nobody plays. */
export function keepUp() {
  const now = async () => { if (await maybeDb().catch(() => null)) await tidy(); };
  setTimeout(now, 30_000).unref();
  setInterval(now, 3600_000).unref();
}

/** Which of these receipts have a film, for the copy that players get of all we have about them. */
export const having = async (codes: string[]) => (await Promise.all(codes.map(async (code) => ({ code, ...good(await shelf().about(`${code}.mp4`)) })))).flatMap(({ code, at, size }) => (at && size ? [{ code, uploadedAt: new Date(at), until: new Date(at + DAYS * day), bytes: size }] : []));

/** The part that was asked for: [from, to], null for all of it, or 'none' if there is no such part. Several parts at once we do not do, and may say all instead. */
export function part(asked: string | null, size: number): [number, number] | null | 'none' {
  const m = /^bytes=(\d*)-(\d*)$/.exec(asked?.trim() || '');
  if (!m || (!m[1] && !m[2])) return null;
  const from = m[1] ? +m[1] : Math.max(0, size - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (m[1] && m[2] && +m[2] < from) return null;
  return from >= size || (!m[1] && !+m[2]) ? 'none' : [from, to];
}
/** A film or its picture, as a browser asks for it. In parts as well: an iPhone plays nothing that does not come in parts. There is no content-length, because Next takes it out of every answer of a route; Apple's player finds the length in content-range (tried with AVPlayer, 28 Dec 2026). */
export async function send(req: Request, code: string, is: 'mp4' | 'jpg'): Promise<Response> {
  const on = bucket(), s = good(await shelf().about(`${code}.mp4`)) && (is === 'mp4' && on ? true : await shelf().about(`${code}.${is}`)), always = { 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex' };
  if (!s) return new Response(null, { status: 404, headers: { ...always, 'cache-control': 'no-store' } });
  if (s === true) return new Response(null, { status: 302, headers: { ...always, 'cache-control': 'no-store', location: on!.bucket.signed(req.method === 'HEAD' ? 'HEAD' : 'GET', `${code}.mp4`, {}, OPEN) } }); // the film goes from there to whoever watches, and not through us
  const etag = `"${Math.round(s.at).toString(36)}-${s.size.toString(36)}"`;
  const headers: Record<string, string> = { ...always, etag, 'accept-ranges': 'bytes', 'cache-control': 'private, no-cache' }; // asked for again each time: once it is taken away it is gone
  if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers });
  const same = req.headers.get('if-range'), some = !same || same === etag ? part(req.headers.get('range'), s.size) : null;
  if (some === 'none') return new Response(null, { status: 416, headers: { ...headers, 'content-range': `bytes */${s.size}` } });
  const [start, end] = some || [0, s.size - 1];
  Object.assign(headers, { 'content-type': is === 'mp4' ? 'video/mp4' : 'image/jpeg', 'content-disposition': `inline; filename="tarifas.${is}"`, 'content-security-policy': "default-src 'none'" }, some && { 'content-range': `bytes ${start}-${end}/${s.size}` });
  if (on && req.method !== 'HEAD') { // the picture is light, and some apps follow no address to another one
    const b = await on.bucket.read(`${code}.${is}`);
    return b ? new Response(new Uint8Array(b.subarray(start, end + 1)), { status: some ? 206 : 200, headers }) : new Response(null, { status: 404, headers: { ...always, 'cache-control': 'no-store' } });
  }
  return new Response(req.method === 'HEAD' ? null : (Readable.toWeb(createReadStream(file(`${code}.${is}`), { start, end })) as Web as unknown as ReadableStream), { status: some ? 206 : 200, headers });
}
