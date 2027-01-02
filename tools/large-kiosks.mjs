// Kiosks that the map took for houses. build-map.mjs makes a kiosk of every one below 48 m2, but OpenStreetMap draws some with their awning and the fridges round them: those became blocks of two to four floors on a square or beside the road
// (one was reported in Άγιος Δημήτριος). This makes kiosks of those below LARGE, and houses of one floor of the larger ones that stand alone, in the map as it is:
//   [CITY_ID=larissa] node tools/large-kiosks.mjs        some seconds. After build-map.mjs, before kiosks-back.mjs and pieces.mjs. Whoever runs it again changes nothing
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY } from '#here';
import { houses } from './aside.mjs';
import { ATTICA, CENTRE, CHUNK, DYTIKA, ringArea, SOUTH, X0, Z0 } from './geo.mjs';
import { open, Town, write } from './halfup.mjs';
import { inPublic } from './whole.mjs';

const Q = 50; // stored units per metre
export const LARGE = 72; // m2
const WIDE = 4.6; // metres, the widest that src/world/kiosk.js builds
const FLOOR = 41; // tenths of a metre, one floor as build-map.mjs has it

/** The ways of OpenStreetMap that are such kiosks (24 Dec 2026). Not here: a block with a kiosk in it, what is shut for good, and what polytechneio.mjs builds. */
export const KIOSKS = {
  athens: [421629222, 425327273, 439044603, 567267645, 1057569195, 1119962777, 1149863504, 1230951253, 1230951254, 1300666086, 1553172317, 1554178475],
  thessaloniki: [599175153], patra: [1484531653], larissa: [996606150],
}[CITY.id] || [];
/** Where each stands, for a number (id % 32749) may come twice in a city. */
const AT = {
  athens: [[-8397, 3330], [3979, -3775], [-3652, 3627], [1720, 4892], [-6968, 71], [2616, 4280], [174, 8871], [-7578, -827], [-7574, -803], [607, 3785], [-5688, 3555], [-7637, 3083]],
  thessaloniki: [[2960, 4171]], patra: [[29, 623]], larissa: [[-479, -396]],
}[CITY.id] || [];
const middle = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
/** Its longest side: how long, and which way it goes. */
const front = (ring) => ring.map((p, i) => { const q = ring[(i + 1) % ring.length]; return [Math.hypot(q[0] - p[0], q[1] - p[1]), Math.atan2(q[1] - p[1], q[0] - p[0])]; }).reduce((a, b) => (b[0] > a[0] ? b : a));

/** Those that are still houses of the wrong kind: { file, c, ox, oz, house, small }. */
export function wrong(town = new Town()) {
  const out = [];
  for (const [n, id] of KIOSKS.entries()) {
    const [x, z] = AT[n], i = Math.floor((x - X0) / CHUNK), j = Math.floor((z - Z0) / CHUNK);
    for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const file of town.files.get(`${i + a}_${j + b}`) || []) {
      const c = open(file), ox = X0 + (i + a) * CHUNK, oz = Z0 + (j + b) * CHUNK;
      for (const house of houses(c.s.bld || [], ox, oz)) {
        const at = middle(house.ring), small = Math.abs(ringArea(house.ring)) < LARGE;
        if (house.seed === id % 32749 && Math.hypot(at[0] - x, at[1] - z) < 6 && (small || c.s.bld[house.from + 2] > FLOOR)) out.push({ file, ox, oz, house, small, at, id });
      }
    }
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = wrong(), near = (ring, x, z) => ring.some(([a, b], k) => { const [u, v] = ring[(k + 1) % ring.length], dx = u - a, dz = v - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a + dx * t - x, b + dz * t - z) < 1.2; });
  for (const { file, ox, oz, house, small, at, id } of all) {
    const c = open(file), B = c.s.bld, now = [...houses(B, ox, oz)].find((h) => h.seed === house.seed && Math.hypot(middle(h.ring)[0] - at[0], middle(h.ring)[1] - at[1]) < 0.1);
    console.log(id, at.map(Math.round).join(), Math.round(Math.abs(ringArea(house.ring))), 'm2', B[now.from + 2] / 10, 'm high:', small ? 'a kiosk' : 'one floor');
    if (small) {
      const [wide, a] = front(house.ring), L = c.s.lamps || [], X = (v) => ox + v / Q, Z = (v) => oz + v / Q;
      c.s.bld = Int16Array.from([...B.slice(0, now.from), ...B.slice(now.end)]);
      c.shops = (c.shops || []).filter((s) => !near(house.ring, X(s[0]), Z(s[1]))); // its sign, and the lamps on its walls
      c.s.lamps = L.filter((_, k) => { const q = k - (k % 4); return !(L[q + 3] === 2 && near(house.ring, X(L[q]), Z(L[q + 1]))); });
      if (!(c.kiosks ||= []).some((k) => Math.hypot(X(k[0]) - at[0], Z(k[1]) - at[1]) < 5)) c.kiosks.push([Math.round((at[0] - ox) * Q), Math.round((at[1] - oz) * Q), Math.round(a * 1000), Math.round(Math.min(wide, WIDE) * 100)]);
    } else (B[now.from + 1] = 1), (B[now.from + 2] = FLOOR);
    write(file, c);
  }
  // the grey boxes that stand for them in the distance
  for (const [name, sheet] of [['map', CENTRE], ['south', SOUTH], ['dytika', DYTIKA], ...ATTICA.map((s) => [`attica/${s.id}`, s])]) {
    const file = inPublic(`${name}/far.bin`);
    if (!sheet || !fs.existsSync(file)) continue;
    const b = fs.readFileSync(file), F = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), [fx, fz, fine] = sheet.at || [0, 0, 5];
    let n = 0;
    for (let k = 0; k < F.length; k += 8) for (const { at, small, house } of all) if (Math.hypot(F[k] / fine + fx - at[0], F[k + 1] / fine + fz - at[1]) < 3) { const to = small ? 30 : FLOOR; if (F[k + 5] > to) (F[k + 5] = to), n++; }
    if (n) fs.writeFileSync(file, Buffer.from(F.buffer)), console.log(name, n, 'boxes lower');
  }
}
