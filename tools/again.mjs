// Draws famous buildings anew into a map that is already out, after a change of their recipe:  node tools/again.mjs "Γήπεδο Λεωφόρου" "Στάδιο Καραϊσκάκη"
// and with CITY_ID=thessaloniki for that city. Like tools/more.mjs it takes the outlines from the pieces of the map, so nobody needs its raw data. Then: npm run pieces
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as G from './geo.mjs';
import { CITY } from '#here';
import { FAMOUS, famous } from './famous.mjs';
import { outlines } from './more.mjs';

const root = path.join(import.meta.dirname, '..', 'public', CITY.files || ''), names = process.argv.slice(2);
const here = CITY.id === 'athens' ? null : (await import('./cities/index.mjs')).PLACE.landmarks;
const sheets = [['map', here || FAMOUS, G.CENTRE], ...(G.SOUTH ? [['south', (await import('./seaside.mjs')).SEASIDE, G.SOUTH]] : [])];
for (const [folder, sites, sheet] of sheets) {
  const map = path.join(root, folder), file = path.join(map, 'landmarks.json'), text = fs.readFileSync(file, 'utf8'), marks = JSON.parse(text), todo = marks.map((l, k) => [l, k]).filter(([l]) => names.includes(l.name));
  if (!todo.length) continue;
  const b = fs.readFileSync(path.join(map, 'height.bin')), H = G.makeHeight(Float32Array.from(new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), (v) => v / 10), sheet), temp = path.join(os.tmpdir(), `again-${process.pid}.json`);
  for (const [old, k] of todo) {
    const [name, ids, recipe, seen] = sites.find(([n]) => n === old.name), own = Array.isArray(ids[0]) ? [] : ids.flatMap((id) => { try { return outlines(map, [old.x, old.z], [id]).map((o) => ({ ...o, id })); } catch { return []; } }); // the map leaves out what is only a roof, or only a pitch
    famous(own, { H, file: temp, log() {}, list: [[name, ids, recipe, seen]], only: true });
    const [l] = JSON.parse(fs.readFileSync(temp, 'utf8'));
    fs.rmSync(temp);
    if (!l || Math.hypot(l.x - old.x, l.z - old.z) > 12) throw new Error(`${name} would move from ${old.x} ${old.z} to ${l?.x} ${l?.z}`);
    marks[k] = { ...l, y: old.y }; // the ground may have moved since: tools/camber.mjs keeps that height right
    names.splice(names.indexOf(name), 1);
    console.log(name, l.parts.length, 'parts,', JSON.stringify(old).length >> 10, 'kB before,', JSON.stringify(l).length >> 10, 'kB now');
  }
  fs.writeFileSync(file, JSON.stringify(marks) + (text.endsWith('\n') ? '\n' : ''));
}
if (names.length) throw new Error(`no famous building is called ${names.join(', ')}`);
