// What is in an MP4, as far as it takes to know that it is a film of ours: src/clip/film.js writes it with the index first and everything in one piece. By hand, because a parser made for every file there is would have to be trusted with whatever a stranger sends.
import type { FileHandle } from 'node:fs/promises';

export type Seen = { video: 'avc' | 'vp9'; secs: number; width: number; height: number };
const INDEX = 2e6; // bytes: that of a minute has some 40,000
const TOP = new Set(['ftyp', 'moov', 'mdat', 'free', 'skip', 'wide']);

type Box = { type: string; body: Buffer };
function* boxes(b: Buffer): Generator<Box> {
  for (let i = 0; i + 8 <= b.length; ) {
    const size = b.readUInt32BE(i);
    if (size < 8 || i + size > b.length) throw new Error('a box that does not fit');
    yield { type: b.toString('latin1', i + 4, i + 8), body: b.subarray(i + 8, i + size) };
    i += size;
  }
}
const inside = (b: Buffer, ...path: string[]) => path.reduce((at, type) => {
  const found = [...boxes(at)].find((x) => x.type === type);
  if (!found) throw new Error(`no ${type}`);
  return found.body;
}, b);
/** Whether the sound is AAC: MP3 has the same name in an MP4, and differs in one byte of this. */
function aac(esds: Buffer) {
  let i = 4;
  const open = () => { const tag = esds.readUInt8(i++); while (esds.readUInt8(i++) & 0x80); return tag; };
  if (open() !== 3) return false;
  const flags = esds.readUInt8(i + 2);
  i += 3 + (flags & 0x80 ? 2 : 0) + (flags & 0x40 ? 1 + esds.readUInt8(i + 3 + (flags & 0x80 ? 2 : 0)) : 0) + (flags & 0x20 ? 2 : 0);
  return open() === 4 && esds.readUInt8(i) === 0x40;
}
function track(trak: Buffer) {
  const mdia = inside(trak, 'mdia'), mdhd = inside(mdia, 'mdhd'), long = mdhd.readUInt8(0) === 1, stbl = inside(mdia, 'minf', 'stbl'), stsz = inside(stbl, 'stsz'), each = stsz.readUInt32BE(4), n = stsz.readUInt32BE(8);
  const secs = (long ? Number(mdhd.readBigUInt64BE(24)) : mdhd.readUInt32BE(16)) / mdhd.readUInt32BE(long ? 20 : 12), [entry] = boxes(inside(stbl, 'stsd').subarray(8));
  let bytes = each * n;
  if (!each) for (let i = 0; i < n; i++) bytes += stsz.readUInt32BE(12 + 4 * i); // beyond its end this throws
  return { is: inside(mdia, 'hdlr').toString('latin1', 8, 12), secs, bytes, entry };
}

/** Throws if it is anything else: an MP4 with one picture track in H.264 or VP9, one of sound in AAC, and next to nothing beside them. */
export async function look(file: Pick<FileHandle, 'read'>, size: number): Promise<Seen> {
  let index: Buffer | null = null, first = '';
  const head = Buffer.alloc(16);
  for (let at = 0, n = 0; at < size; n++) {
    const { bytesRead } = await file.read(head, 0, 16, at), type = head.toString('latin1', 4, 8), short = head.readUInt32BE(0), long = short === 1 ? Number(head.readBigUInt64BE(8)) : short;
    if (bytesRead < 8 || n > 9 || !TOP.has(type) || long < 8 || at + long > size) throw new Error('not one of our MP4s');
    first ||= type;
    if (type === 'moov') {
      if (index || long > INDEX || short === 1) throw new Error('an index like none of ours');
      index = Buffer.alloc(long - 8);
      if ((await file.read(index, 0, index.length, at + 8)).bytesRead < index.length) throw new Error('cut off');
    }
    at += long;
  }
  if (first !== 'ftyp' || !index) throw new Error('not one of our MP4s');
  const tracks = [...boxes(index)].filter((b) => b.type === 'trak').map((b) => track(b.body)), [video, sound] = ['vide', 'soun'].map((is) => tracks.find((t) => t.is === is));
  if (tracks.length !== 2 || !video?.entry || !sound?.entry) throw new Error('not one picture and one sound');
  const kind = ({ avc1: 'avc', avc3: 'avc', vp09: 'vp9' } as const)[video.entry.type];
  if (!kind) throw new Error('neither H.264 nor VP9');
  if (sound.entry.type !== 'mp4a' || !aac(inside(sound.entry.body.subarray(28), 'esds'))) throw new Error('no AAC');
  if (video.bytes + sound.bytes < 0.9 * size || video.bytes + sound.bytes > size) throw new Error('more in it than a film');
  return { video: kind, secs: video.secs, width: video.entry.body.readUInt16BE(24), height: video.entry.body.readUInt16BE(26) };
}
