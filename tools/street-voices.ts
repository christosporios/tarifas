// What is recorded of the map: packs what the voice service sent into public/spoken and writes down how long each is. Two lists, and nothing here spends credits: record what is missing elsewhere, one file for each, named after its id.
// - the names of the streets in the southern suburbs and round the starting places, in lib/turns-made.json. The lines are in lib/turns-south.json and, for the streets round the places where shifts start, lib/turns-ring.json (tools/turns.mjs), how they are read and by whom in lib/streets.ts
// - where passengers want to go, in lib/asked-made.json, by voice and words. The lines are in tools/asked.ts
// usage: npx tsx tools/street-voices.ts            what is missing, as [{ id, who, text }]
//        npx tsx tools/street-voices.ts <folder>   takes <id>.mp3 out of it, and drops what is not needed any more
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BROUGHT, ways } from '../lib/spoken';
import { SOUTHERN } from '../lib/streets';
import { asked } from './asked';
import { packAll } from './pack';

const path = (p: string) => fileURLToPath(new URL('../' + p, import.meta.url)), out = path('public/spoken/'), list = path('lib/turns-made.json'), places = path('lib/asked-made.json'), from = process.argv[2];
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8')), lines = (await asked()).flatMap(ways), wanted = new Map([...SOUTHERN.flatMap(ways), ...lines].map((w) => [w.id, w]));
const made: Record<string, number> = { ...read(list), ...Object.fromEntries(Object.values(read(places) as Record<string, Record<string, [string, number]>>).flatMap((o) => Object.values(o))) };

if (from) {
  mkdirSync(out, { recursive: true });
  await packAll([...wanted.keys()].filter((id) => existsSync(`${from}/${id}.mp3`)), from, out, made);
  for (const f of readdirSync(out)) if (!wanted.has(f.slice(0, -4)) && !BROUGHT[f.slice(0, -4)]) rmSync(out + f); // those are another city's: tools/said.ts
  writeFileSync(list, JSON.stringify(Object.fromEntries(SOUTHERN.flatMap(ways).filter((w) => made[w.id]).map((w) => [w.id, made[w.id]] as const).sort()), null, 1) + '\n');
  const by: Record<string, Record<string, [string, number]>> = {};
  for (const { id, who, text } of lines) if (made[id]) (by[who] ??= {})[text] = [id, made[id]];
  writeFileSync(places, '{\n' + Object.keys(by).sort().map((who) => ` ${JSON.stringify(who)}: {\n${Object.entries(by[who]).sort().map(([text, clip]) => `  ${JSON.stringify(text)}: ${JSON.stringify(clip)}`).join(',\n')}\n }`).join(',\n') + '\n}\n');
}
const missing = [...wanted.values()].filter((w) => !made[w.id]);
if (!from) console.log(JSON.stringify(missing.map(({ id, who, text, aloud }) => ({ id, who, text: aloud ?? text })), null, 1));
console.error(`${missing.length} of ${wanted.size} recordings are missing, ${missing.reduce((s, w) => s + (w.aloud ?? w.text).length, 0)} letters`);
