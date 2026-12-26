// A recording as the voice service sends it, made ready for public/spoken: silence off both ends, no rumble, as loud as the others, and small, for what comes too late is not said at all.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { even } from '../src/game/cast.js';

const run = promisify(execFile), RATE = 24000; // as the live voice
/** Says how many seconds are left of it. */
export async function pack(from: string, to: string) {
  const { stdout } = await run('ffmpeg', ['-v', 'error', '-i', from, '-af', 'highpass=f=90', '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { encoding: 'buffer', maxBuffer: 1 << 26 });
  const a = even(new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3))), RATE);
  if (!a) throw new Error('silent: ' + from);
  const p = run('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-b:a', '40k', to]);
  p.child.stdin!.end(Buffer.from(a.buffer));
  await p;
  return Math.round((a.length / RATE) * 100) / 100;
}
/** Everything in `ids` that there is a recording of in the folder `from`, four at a time. */
export async function packAll(ids: string[], from: string, to: string, made: Record<string, number>) {
  const queue = [...ids];
  await Promise.all(Array.from({ length: 4 }, async () => { for (let id; (id = queue.shift()); ) made[id] = await pack(`${from}/${id}.mp3`, `${to}${id}.mp3`); }));
}
