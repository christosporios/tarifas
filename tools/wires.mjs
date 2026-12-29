// Takes away the cross wires of the trolleybuses that end over the road of a bridge: their post stood where its ramp is now. The wires along the street stay, and so does the post on the other side.
//   usage: node tools/wires.mjs        some seconds. After tools/viaducts.mjs; src/world/wires.test.js says when
import { liftAt, onStreet } from '../src/game/decks.js';
import { wireAt } from '../src/world/wires.js';
import { everything } from './dividers.mjs';
import { CHUNK, X0, Z0 } from './geo.mjs';
import { open, Town, write } from './halfup.mjs';

const POST = 66, SLAB = 0.9; // decimetres: how high a cross wire hangs at its post (tools/chunk-worker.mjs). Metres: from a road of a bridge to its underside
const nav = everything(), town = new Town();
let gone = 0;
for (const [key, [file]] of town.files) {
  const c = open(file), W = c.s.wires || [], [i, j] = key.split('_').map(Number), left = [];
  for (let k = 0; k < W.length; k += 6) {
    const x = X0 + i * CHUNK + W[k] / 50, z = Z0 + j * CHUNK + W[k + 1] / 50, up = W[k + 2] === POST ? Math.max(0, ...(nav.decks.near(x, z) || []).map((e) => { const [d, s] = onStreet(e, x, z); return d < e.hw + 0.65 ? liftAt(e, s) : 0; })) : 0;
    if (up > 1 && wireAt(x, z, POST / 10) > up - SLAB) gone++;
    else left.push(...W.slice(k, k + 6));
  }
  if (left.length < W.length) (c.s.wires = Int16Array.from(left)), write(file, c);
}
console.log(`${gone} cross wires taken away`);
