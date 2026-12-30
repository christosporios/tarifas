// Records what passengers say in conversations (src/game/tales.js) and what is shouted in the street (src/street/lines.js) into public/voices and adds it to voices.json.
// It spends ElevenLabs credits, about one per letter. usage: node tools/talk-voices.mjs          only counts
//                                                            node tools/talk-voices.mjs --record  records what is missing
//                                                            … --set=out         only what is shouted in the street, say
//                                                            … --again           and what is said in another way than it is written, for when the rules of lib/talk/natural.ts have changed
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { keyring } from '../lib/keys.ts';
import { natural } from '../lib/talk/natural.ts';
import { VOICE } from '../lib/talk/voices.ts';
import own from '../src/cities/athens/talk.js'; // those of the other cities are recorded by the server, once: lib/prompts.ts
import { even } from '../src/game/cast.js';
import * as T from '../src/game/tales.js';
import { SCOLDS, SHOUTS } from '../src/street/lines.js';

const run = promisify(execFile), root = fileURLToPath(new URL('..', import.meta.url)), home = process.env.TARIFAS || root;
const out = home + '/public/voices/', raw = process.env.RAW || home + '/data/talk-raw/';
const flat = (o) => (Array.isArray(o) ? o : Object.values(o).flat()), uniq = (a) => [...new Set(a)];
const said = [T.REACT, T.ASK, T.NODS, T.PARDON, T.PAYING, T.PARTING].flatMap(flat);
const SETS = { tel: uniq([...said.map((l) => l[0]), ...[...T.OPENERS, ...own.openers].map((o) => o.el)]), ten: uniq([...said.map((l) => l[1]), ...T.ABROAD.map((l) => l[1]), ...[...T.OPENERS_EN, ...own.openersEn].map((o) => o.en)]) };
const cries = Object.entries({ ...SHOUTS, ...SCOLDS }); // each by one voice only
SETS.out = cries.map(([, [el]]) => el);
const WHO = { stavros: 'tel', miltiadis: 'tel', anna: 'tel', chrysa: 'tel', sloane: 'ten' };
// how a line is delivered; the game shows the text without it
const TONE = [['[gasps] ', T.REACT.wow.slice(0, 2)]];
const CRY = { under: '[calling a waiter] ', ghost: '[whispers] ' };
const tone = new Map([...TONE.flatMap(([t, l]) => l.flatMap((x) => [[x[0], t], [x[1], t]])), ...cries.map(([id, [el]]) => [el, CRY[id] || (id in SCOLDS ? '[shouting, indignant] ' : '[shouting] ')])]);
const spoken = (t, set) => (tone.get(t) || '') + (set === 'ten' ? t : natural(t)), again = process.argv.includes('--again');

const only = process.argv.find((a) => /^--set=/.test(a))?.slice(6);
const book = JSON.parse(readFileSync(out + 'voices.json', 'utf8'));
// a recording keeps its number when lines come and go, so that nothing is paid for twice
const wanted = new Set(Object.values(SETS).flat());
for (const set in SETS) SETS[set] = uniq([...(book.lines[set] || []), ...SETS[set]]);
const jobs = [...Object.entries(WHO).flatMap(([who, set]) => SETS[set].map((text, i) => ({ who, set, i, text }))), ...cries.map(([, [text, who]]) => ({ who, set: 'out', i: SETS.out.indexOf(text), text }))].filter((j) => wanted.has(j.text) && (!only || j.set === only) && ((again && j.set !== 'ten' && natural(j.text) !== j.text) || !(book.lines[j.set]?.[j.i] === j.text && book.secs[j.who][j.set]?.[j.i])));
console.log(jobs.length, 'clips to record,', jobs.reduce((s, j) => s + spoken(j.text, j.set).length, 0), 'letters');
if (!process.argv.includes('--record')) process.exit();

const key = keyring(home)('ELEVENLABS_API_KEY'), rate = 44100;
mkdirSync(raw, { recursive: true });
async function speak(j) {
  const file = `${raw}${j.who}-${createHash('sha1').update(spoken(j.text, j.set)).digest('hex')}.mp3`;
  if (existsSync(file)) return file; // paid for already
  for (let k = 0; ; k++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE[j.who]}?output_format=mp3_44100_128`, {
      method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json' }, body: JSON.stringify({ text: spoken(j.text, j.set), model_id: 'eleven_v4', language_code: j.set === 'ten' ? 'en' : 'el', voice_settings: { stability: 0.5 } }),
    });
    if (r.ok) return writeFileSync(file, Buffer.from(await r.arrayBuffer())), file;
    if (r.status !== 429 || k > 5) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`);
    await new Promise((ok) => setTimeout(ok, 1500 * (k + 1)));
  }
}
/** Silence off both ends, the same loudness as the other recordings (tools/voice-pack.py). */
async function pack(j, file) {
  const { stdout } = await run('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(rate), '-f', 'f32le', '-'], { encoding: 'buffer', maxBuffer: 1 << 28 });
  const a = even(new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3))), rate);
  if (!a) throw new Error('silent');
  const p = run('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(rate), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-b:a', '64k', `${out}${j.who}/${j.set}${j.i}.mp3`]);
  p.child.stdin.end(Buffer.from(a.buffer));
  await p;
  return Math.round((a.length / rate) * 100) / 100;
}
const done = new Map(), bad = [];
const most = +process.argv.find((a) => /^--max=/.test(a))?.slice(6) || Infinity, queue = jobs.slice(0, most);
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let j; (j = queue.shift()); ) {
    try {
      const s = await pack(j, await speak(j)), pace = s / Math.max(6, j.text.length);
      done.set(j.who + j.set + j.i, s);
      if (pace > 0.24 || pace < 0.03) bad.push(`${j.who} ${s}s «${j.text}»`);
    } catch (e) {
      bad.push(`${j.who} FAILED ${e.message} «${j.text}»`);
    }
  }
}));
for (const [who, set] of [...Object.entries(WHO), ...[...new Set(cries.map(([, [, who]]) => who))].map((who) => [who, 'out'])]) {
  if (only && set !== only) continue; // or the others would be in the book without having been recorded
  const was = book.lines[set] || [];
  book.secs[who][set] = SETS[set].map((t, i) => done.get(who + set + i) ?? (was[i] === t ? book.secs[who][set]?.[i] || 0 : 0));
}
Object.assign(book.lines, only ? { [only]: SETS[only] } : SETS);
writeFileSync(out + 'voices.json', JSON.stringify(book));
console.log(done.size, 'recorded,', bad.length, 'to look at');
for (const b of bad) console.log(' ', b);
