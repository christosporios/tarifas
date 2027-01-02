// Whoever stands first at a stop line sees the light from another place once the lanes or the kerbs have moved (tools/widen.mjs, tools/straight.mjs), and then the roof, the mirror or the pillar may be in the way.
// Where no light can be seen from any lane, this moves the one across the junction to where it can, or hangs one more. By the same rule as the map (tools/posts.mjs).
//   usage: [CITY_ID=thessaloniki] node tools/rehang.mjs        some seconds. DRY=1: only says where. After tools/straight.mjs and tools/middles.mjs, before pieces.mjs
import { fileURLToPath } from 'node:url';
import { whole, write } from './halfup.mjs';
import { facing, hang, Pieces, place, sees, standing } from './middles.mjs';
import { EYES } from './posts.mjs';

const Q = 50; // stored units per metre
const ACROSS = 14; // metres from the line to a new light, where none is there to go by
const NEAR = 5, STEP = 15; // metres: a light closer to the line is the one beside it, and stays. And so far one may move
const JUST = 2; // degrees: a light so near to the edge of what one sees is seen in the picture
const LEAVES = 1.8; // metres from a trunk to where one sees past its leaves

const cross = (ax, az, bx, bz, cx, cz) => (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
const meet = ([ax, az, bx, bz], [cx, cz, dx, dz]) => cross(ax, az, bx, bz, cx, cz) * cross(ax, az, bx, bz, dx, dz) < 0 && cross(cx, cz, dx, dz, ax, az) * cross(cx, cz, dx, dz, bx, bz) < 0;
/** The walls of the houses in a piece. */
const walls = (p) => (p.houses ??= (() => {
  const B = p.c.s.bld || [], out = [];
  for (let q = 0; q < B.length; ) for (let rings = B[(q += 6) - 1]; rings > 0; rings--) {
    const m = B[q++], at = (k) => [p.ox + B[q + (k % m) * 3] / Q, p.oz + B[q + (k % m) * 3 + 1] / Q];
    for (let k = 0; k < m; k++) out.push([...at(k), ...at(k + 1)]);
    q += m * 3;
  }
  return out;
})());

/** Does a tree stand in the way? */
const leafy = (pieces, [ax, az], [bx, bz]) => pieces.within(Math.min(ax, bx) - LEAVES, Math.min(az, bz) - LEAVES, Math.max(ax, bx) + LEAVES, Math.max(az, bz) + LEAVES).some(({ c: { s: { trees: T = [] } }, ox, oz }) => {
  const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l;
  for (let k = 0; k < T.length; k += 4) { const rx = ox + T[k] / Q - ax, rz = oz + T[k + 1] / Q - az, d = rx * ux + rz * uz; if (d > 2 && d < l + 1 && Math.abs(rx * uz - rz * ux) < LEAVES) return true; }
  return false;
});

/** The lights of a stop: those of its group and turn that look at it. */
const own = (nav, stop, lights) => lights.filter((l) => l[3] === stop.cl && l[4] === stop.two && facing(nav, stop, l[2]));
/** The stops where nobody sees a light, from no lane, and not just at the edge either. */
export const blind = (nav, pieces = new Pieces()) => nav.stops.filter((stop) => {
  const [x, z] = nav.at(stop.e, stop.s, stop.dir), mine = stop.e.up ? [] : own(nav, stop, standing(x, z, pieces));
  return mine.length && !mine.some(([u, v]) => sees(nav, stop, u, v, JUST).length);
});

/** Beside a fast road or its slip roads there is no kerb to stand behind: then it goes on the verge, off every street. */
function verge(nav, pieces, stop, lights, no) {
  const [x, z, dx, dz] = nav.at(stop.e, stop.s, stop.dir);
  let best = null;
  for (let on = 6; on <= 36; on += 2) for (let o = -24; o <= 24; o++) {
    const u = x + dx * on - dz * o, v = z + dz * on + dx * o, n = sees(nav, stop, u, v).length, cost = Math.abs(on - ACROSS) + Math.abs(o) - 12 * n;
    if (!n || (best && cost >= best.cost) || no(u, v) || lights.some((l) => Math.hypot(l[0] - u, l[1] - v) < 1)) continue;
    if (near(nav, u, v)) continue;
    best = { cost, x: u, z: v };
  }
  return best;
}
/** Is a street here, or right beside? */
const near = (nav, u, v) => { const s = nav.nearest(u, v, 30); return !!s && s.d < s.e.hw + 0.5; };

/** Hangs them where they are seen. How many stops had none, and what became of them. */
export function rehang(nav = whole(), pieces = new Pieces()) {
  const all = blind(nav, pieces), count = { blind: all.length, moved: 0, more: 0, left: 0, leafy: 0 };
  for (const stop of all) {
    const [x, z, dx, dz] = nav.at(stop.e, stop.s, stop.dir), lights = standing(x, z, pieces), mine = own(nav, stop, lights), ahead = ([u, v]) => (u - x) * dx + (v - z) * dz;
    if (mine.some(([u, v]) => sees(nav, stop, u, v, JUST).length)) continue; // the light of the stop beside it, by now
    const far = mine.filter((l) => ahead(l) > NEAR).sort((a, b) => ahead(b) - ahead(a))[0], others = nav.stops.filter((s) => s.cl === stop.cl && s !== stop);
    const back = Math.atan2(-dz, -dx), eye = [x - dx * EYES.back, z - dz * EYES.back];
    /** Somebody who waits for another turn would take it for theirs, or a house is in between. */
    const no = (u, v) => others.some((s) => s.two !== stop.two && facing(nav, s, back) && sees(nav, s, u, v).length) || pieces.within(Math.min(u, eye[0]), Math.min(v, eye[1]), Math.max(u, eye[0]), Math.max(v, eye[1])).some((p) => walls(p).some((w) => meet([u, v, ...eye], w)));
    const [fx, fz] = far || [x + dx * ACROSS - dz * (stop.e.hw + 0.6), z + dz * ACROSS + dx * (stop.e.hw + 0.6)], at = `${Math.round(x)} ${Math.round(z)}`;
    const to = place(nav, pieces, stop, fx, fz, back, lights, (u, v) => no(u, v) || leafy(pieces, eye, [u, v])) || place(nav, pieces, stop, fx, fz, back, lights, no) || verge(nav, pieces, stop, lights, no); // behind a tree only where there is no other place
    if (!to) { count.left++; continue; }
    if (leafy(pieces, eye, [to.x, to.z])) count.leafy++;
    const alone = far && lights.filter((l) => Math.hypot(l[0] - fx, l[1] - fz) < 0.1).length === 1, needed = far && others.some((s) => own(nav, s, [far]).length && sees(nav, s, fx, fz).length);
    const goes = alone && !needed && Math.hypot(to.x - fx, to.z - fz) < STEP;
    if (goes) for (const p of pieces.within(fx, fz, fx, fz)) {
      const G = [...(p.c.s.signals || [])], low = G.length - (p.c.s.signalUp?.length || 0) * 5;
      for (let k = 0; k < low; k += 5) if (Math.hypot(p.ox + G[k] / Q - fx, p.oz + G[k + 1] / Q - fz) < 0.1) { G.splice(k, 5); break; }
      (p.c.s.signals = Int16Array.from(G)), pieces.changed.add(p);
    }
    hang(pieces, to.x, to.z, goes ? far[2] : Math.atan2(z - to.z, x - to.x), stop.cl, stop.two);
    count[goes ? 'moved' : 'more']++;
    if (process.env.V) console.log(' ', at, goes ? `moves ${Math.hypot(to.x - fx, to.z - fz).toFixed(1)} m` : 'one more', 'to', to.x.toFixed(1), to.z.toFixed(1), `${Math.round(ahead([to.x, to.z]))} m ahead`);
  }
  if (!process.env.DRY) for (const { file, c } of pieces.changed) write(file, c);
  console.log('stops where nobody saw a light:', JSON.stringify(count), 'in', pieces.changed.size, 'pieces');
  return count;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) rehang();
