// The eastern edge of the map runs through the airport: OpenStreetMap was fetched only as far as the western half of runway 03R, and behind it one saw the sea. Lays grass in the squares between there and the end of the ground that the map has (public/attica/messogia).
//   node tools/fields.mjs        before apron.mjs, which paves the runway on it; leaves alone what is there
import fs from 'node:fs';
import { CHUNK, ATTICA } from './geo.mjs';
import { write } from './patch.mjs';
import { inPublic } from './whole.mjs';

const Q = 50, STEPS = 10, ROWS = [36, 52]; // stored units per metre; cells along a square; the squares from north to south that the runway and its surroundings lie in
const { i0, ni } = ATTICA.find((s) => s.id === 'messogia'), dir = inPublic('attica/c'), made = [];
const grass = () => {
  const P = [], I = [], n = STEPS + 1;
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) P.push((a * CHUNK * Q) / STEPS, (b * CHUNK * Q) / STEPS);
  for (let b = 0; b < STEPS; b++) for (let a = 0; a < STEPS; a++) { const k = b * n + a; I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
  return { grassP: Int16Array.from(P), grassI: Uint16Array.from(I) };
};
for (let j = ROWS[0]; j <= ROWS[1]; j++) for (let i = i0 + ni - 4; i < i0 + ni; i++) {
  const file = `${dir}/${i}_${j}.bin`;
  if (!fs.existsSync(file)) write(file, { nb: 0, signs: [], shops: [], kiosks: [], traffic: [], halts: [], s: grass() }), made.push(`${i}_${j}`);
}
const list = inPublic('attica/messogia/index.json'), index = JSON.parse(fs.readFileSync(list, 'utf8')), known = new Set(index.map(([i, j]) => `${i}_${j}`)); // the game asks only for squares in this list
for (let j = ROWS[0]; j <= ROWS[1]; j++) for (let i = i0 + ni - 4; i < i0 + ni; i++) known.has(`${i}_${j}`) || index.push([i, j]);
fs.writeFileSync(list, JSON.stringify(index));
console.log(made.length, 'squares of grass');
