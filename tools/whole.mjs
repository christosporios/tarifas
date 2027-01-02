// The whole map of the city as its files have it, all sheets in one, for the tools. Which city: CITY_ID, see src/here/page.js.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CITY } from '#here';
import { both, SHEETS } from '../src/game/sheets.js';
import { ATTICA, CENTRE, DYTIKA, makeHeight, SOUTH } from './geo.mjs';
import { over } from '../src/world/over.js';

/** Where a file of the city is that players download: map/graph.json. */
export const inPublic = (f) => fileURLToPath(new URL(`../public/${CITY.files}${f}`, import.meta.url));
/** And one that says something about it: narrow.js. */
export const inCity = (f) => fileURLToPath(new URL(`../src/cities/${CITY.id}/${f}`, import.meta.url));
const read = (f) => JSON.parse(readFileSync(inPublic(f), 'utf8'));
/** What a file of its folder in src/cities has, by the names in it. A city that has no such file has nothing to say about it. */
export const says = async (f) => (existsSync(inCity(f)) ? import(pathToFileURL(inCity(f)).href) : {});
/** One sheet as it is. */
export const sheet = (name) => ({ graph: read(`${name}/graph.json`), places: read(`${name}/places.json`), stops: read(`${name}/stops.json`) });
/** The folders with pieces of the map, the one that people see first: where the centre of Athens meets the south both have a piece, and then come those with bridges made apart. */
export const FOLDERS = ['attica', 'dytika', 'south', 'levels', 'map'].filter((name) => existsSync(inPublic(`${name}/c`)));
/** What each of them says of its rails and stations. Round Athens that lies with the ground, part by part. */
export const RAILS = FOLDERS.flatMap((name) => (name === 'attica' ? ATTICA.map((s) => `attica/${s.id}`) : [name])).map((name) => inPublic(`${name}/rail.json`)).filter((f) => existsSync(f));
/** { graph, places, stops } of all there is. */
export const whole = () => both(...SHEETS.map(sheet));
/** How high the ground lies in all of the city, each sheet where one goes by it. wide: with the western suburbs. further: and with what lies round all of them. */
export function ground(wide = true, further = wide) {
  const own = (name, sheet) => { const b = readFileSync(inPublic(`${name}/height.bin`)); return makeHeight(Float32Array.from(new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), (v) => v / 10), sheet); };
  const centre = own('map', CENTRE), south = SOUTH && own('south', SOUTH), west = wide && DYTIKA && own('dytika', DYTIKA);
  const round = further ? ATTICA.filter((s) => !s.bare && existsSync(inPublic(`attica/${s.id}/height.bin`))).map((s) => ({ ...s, H: own(`attica/${s.id}`, s) })) : [];
  return over(centre, south, west, round);
}
/** The groups of traffic lights that have a post somewhere, in the pieces of the map that people see. */
export function lit() {
  const groups = new Set();
  for (const file of new Map(FOLDERS.toReversed().flatMap((folder) => readdirSync(inPublic(`${folder}/c`)).map((f) => [f, `${folder}/c/${f}`]))).values()) {
    const b = readFileSync(inPublic(file)), n = b.readUInt32LE(0), { signals } = JSON.parse(b.subarray(4, 4 + n)).s;
    for (let k = 0; k < (signals?.[2] || 0); k += 5) groups.add(b.readInt16LE(4 + n + signals[1] + k * 2 + 6));
  }
  return groups;
}
