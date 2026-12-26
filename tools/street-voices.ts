// What is recorded of the map: packs what the voice service sent into public/spoken and writes down how long each is. Two lists, and nothing here spends credits: record what is missing elsewhere, one file for each, named after its id.
// - the names of the streets in the southern suburbs and round the starting places, in lib/turns-made.json. The lines are in lib/turns-south.json and, for the streets round the places where shifts start, lib/turns-ring.json (tools/turns.mjs), how they are read and by whom in lib/streets.ts
// - where passengers want to go, in lib/asked-made.json, by voice and words. The lines are in tools/asked.ts
// A city that came after Athens (CITY_ID) has the same two lists in its own folder: src/cities/<id>/turns-made.json for the lines of turns.json there, and asked.json, which tools/pieces.mjs reads.
// usage: [CITY_ID=thessaloniki] npx tsx tools/street-voices.ts            what is missing, as [{ id, who, text }]
//        [CITY_ID=thessaloniki] npx tsx tools/street-voices.ts <folder>   takes <id>.mp3 out of it, and drops what is not needed any more
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY } from '#here';
import { BROUGHT, ways } from '../lib/spoken';
import { ELSEWHERE, SOUTHERN } from '../lib/streets';
import { CITIES } from '../src/cities/all.js';
import { asked } from './asked';
import { packAll } from './pack';

type Places = Record<string, Record<string, [string, number]>>;
const path = (p: string) => fileURLToPath(new URL('../' + p, import.meta.url)), out = path('public/spoken/'), from = process.argv[2], read = (f: string) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {});
/** Where the two lists of a city are, and every recording that they name, with its seconds. */
const lists = (id: string) => (CITIES[id as keyof typeof CITIES].files ? [`src/cities/${id}/turns-made.json`, `src/cities/${id}/asked.json`] : ['lib/turns-made.json', 'lib/asked-made.json']).map(path);
const named = ([turns, asked]: string[]) => [...Object.entries(read(turns)), ...Object.values(read(asked) as Places).flatMap((o) => Object.values(o))] as [string, number][];
const [list, places] = lists(CITY.id), others = new Map(Object.keys(CITIES).filter((id) => id !== CITY.id).flatMap((id) => named(lists(id)))), turns = CITY.files ? ELSEWHERE[CITY.id].lines : SOUTHERN; // two cities have an Αγίου Δημητρίου each, and one recording of it
const lines = (await asked()).flatMap(ways), wanted = new Map([...turns.flatMap(ways), ...lines].map((w) => [w.id, w]));
const made: Record<string, number> = Object.fromEntries([...named([list, places]), ...others]);

if (from) {
  mkdirSync(out, { recursive: true });
  await packAll([...wanted.keys()].filter((id) => !others.has(id) && existsSync(`${from}/${id}.mp3`)), from, out, made);
  for (const f of readdirSync(out)) if (!wanted.has(f.slice(0, -4)) && !BROUGHT[f.slice(0, -4)] && !others.has(f.slice(0, -4))) rmSync(out + f); // those are another city's: its own two lists, and tools/said.ts
  writeFileSync(list, JSON.stringify(Object.fromEntries(turns.flatMap(ways).filter((w) => made[w.id]).map((w) => [w.id, made[w.id]] as const).sort()), null, 1) + '\n');
  const by: Record<string, Record<string, [string, number]>> = {};
  for (const { id, who, text } of lines) if (made[id]) (by[who] ??= {})[text] = [id, made[id]];
  writeFileSync(places, '{\n' + Object.keys(by).sort().map((who) => ` ${JSON.stringify(who)}: {\n${Object.entries(by[who]).sort().map(([text, clip]) => `  ${JSON.stringify(text)}: ${JSON.stringify(clip)}`).join(',\n')}\n }`).join(',\n') + '\n}\n');
}
const missing = [...wanted.values()].filter((w) => !made[w.id]);
if (!from) console.log(JSON.stringify(missing.map(({ id, who, text, aloud }) => ({ id, who, text: aloud ?? text })), null, 1));
console.error(`${missing.length} of ${wanted.size} recordings are missing, ${missing.reduce((s, w) => s + (w.aloud ?? w.text).length, 0)} letters`);
