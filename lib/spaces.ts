// A bucket at DigitalOcean Spaces, or at anything else that speaks S3: just what lib/films.ts needs of it. By hand, for the library of Amazon is larger than the game's own server code.
// FILMS_BUCKET=https://<name>.<region>.digitaloceanspaces.com, FILMS_KEY and FILMS_SECRET stand in /srv/env. It is another bucket than that of the nightly copies, with a key that opens nothing else.
import { createHash, createHmac } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { type IncomingMessage, request as plain } from 'node:http';
import { request as safe } from 'node:https';
import { pipeline } from 'node:stream/promises';

const hash = (s: string) => createHash('sha256').update(s).digest('hex'), mac = (key: string | Buffer, s: string) => createHmac('sha256', key).update(s).digest();
/** As S3 wants it: everything but letters, digits and -._~ */
const safely = (s: string) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
const NOTE = 'x-amz-meta-film', WAIT = 20_000; // ms without a word from there

export type Thing = { name: string; at: number; size: number; note?: string };
/** What came back was neither what we asked for nor «there is none». */
class Trouble extends Error {}

export class Bucket {
  private readonly region: string;
  constructor(readonly url: URL, private readonly key: string, private readonly secret: string) {
    this.region = /\.([a-z\d]+)\.digitaloceanspaces\.com$/.exec(url.hostname)?.[1] || 'us-east-1';
  }
  /** An address that opens one thing for so many seconds, and only with this method. Without signed headers but the host, so that a browser can use it. */
  signed(method: string, name: string, query: Record<string, string> = {}, secs = 60, now = new Date()) {
    const time = now.toISOString().replace(/[-:]|\.\d+/g, ''), day = time.slice(0, 8), scope = `${day}/${this.region}/s3/aws4_request`, path = `/${safely(name)}`;
    const asked = Object.entries({ ...query, 'X-Amz-Algorithm': 'AWS4-HMAC-SHA256', 'X-Amz-Credential': `${this.key}/${scope}`, 'X-Amz-Date': time, 'X-Amz-Expires': String(secs), 'X-Amz-SignedHeaders': 'host' }).map(([k, v]) => `${safely(k)}=${safely(v)}`).sort().join('&');
    const text = ['AWS4-HMAC-SHA256', time, scope, hash([method, path, asked, `host:${this.url.host}`, '', 'host', 'UNSIGNED-PAYLOAD'].join('\n'))].join('\n');
    const key = [this.region, 's3', 'aws4_request'].reduce<Buffer>((k, s) => mac(k, s), mac(`AWS4${this.secret}`, day));
    return `${this.url.origin}${path}?${asked}&X-Amz-Signature=${mac(key, text).toString('hex')}`;
  }
  /** from: a file on this disk, sent piece by piece, or what is to be sent. */
  private async ask(method: string, name: string, { query, headers = {}, from, long = 0 }: { query?: Record<string, string>; headers?: Record<string, string>; from?: string | Buffer; long?: number } = {}) {
    const at = this.signed(method, name, query, 900), signal = AbortSignal.timeout(300_000);
    const req = (at.startsWith('https:') ? safe : plain)(at, { method, signal, timeout: WAIT, headers: { ...headers, ...(method === 'PUT' && { 'content-length': String(long) }) } });
    req.on('timeout', () => req.destroy(new Trouble('no answer')));
    const answer = new Promise<IncomingMessage>((ok, no) => req.once('response', ok).once('error', no));
    if (typeof from === 'string') await Promise.all([pipeline(createReadStream(from), req), answer]);
    else req.end(from);
    const res = await answer, parts: Buffer[] = [];
    for await (const b of res) parts.push(b as Buffer);
    const status = res.statusCode || 0, body = Buffer.concat(parts);
    if (status >= 300 && status !== 404) throw new Trouble(`${method}: ${status} ${/<Code>(\w+)</.exec(body.toString('latin1'))?.[1] || ''}`); // never the address: whoever reads the log could open it
    return { there: status < 300, headers: res.headers, body };
  }
  /** note: a few plain words that come back with `about`. */
  async put(name: string, from: string | Buffer, long: number, type: string, note = '') {
    const { there } = await this.ask('PUT', name, { from, long, headers: { 'content-type': type, 'content-disposition': 'inline', 'cache-control': 'private, no-cache', ...(note && { [NOTE]: note }) } });
    if (!there) throw new Trouble('PUT: no such bucket');
  }
  async about(name: string): Promise<Thing | null> {
    const { there, headers } = await this.ask('HEAD', name);
    return there ? { name, at: Date.parse(headers['last-modified']!), size: Number(headers['content-length']), note: headers[NOTE] as string | undefined } : null;
  }
  async read(name: string) {
    const { there, body } = await this.ask('GET', name);
    return there ? body : null;
  }
  async drop(name: string) {
    await this.ask('DELETE', name);
  }
  /** Everything in it. */
  async all() {
    const all: Thing[] = [];
    for (let next = ''; ; ) {
      const { there, body } = await this.ask('GET', '', { query: { 'list-type': '2', ...(next && { 'continuation-token': next }) } }), text = body.toString(), of = (s: string, tag: string) => new RegExp(`<${tag}>([^<]*)</${tag}>`).exec(s)?.[1] ?? '';
      if (!there) throw new Trouble('GET: no such bucket');
      for (const [, one] of text.matchAll(/<Contents>(.*?)<\/Contents>/gs)) all.push({ name: of(one, 'Key'), at: Date.parse(of(one, 'LastModified')), size: Number(of(one, 'Size')) });
      next = of(text, 'NextContinuationToken').replace(/&amp;/g, '&');
      if (of(text, 'IsTruncated') !== 'true' || !next) return all;
    }
  }
}
