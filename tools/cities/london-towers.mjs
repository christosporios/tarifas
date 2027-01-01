// The tall and the famous buildings of London that OpenStreetMap has in three dimensions, part by part (tools/landmarks.mjs): which of them the game takes, and what their walls are made of where the map does not say.
// Towers that are no more than an outline and a height get glass, brick or concrete by what they are for. Those with a recipe of their own are in london-landmarks.mjs.
import * as G from '../geo.mjs';
import { grow } from '../site.mjs';
import { BRIDGE, LANDMARKS } from './london-landmarks.mjs';

const GLASS = 4, OFFICE = 5, PLAIN = 12, PUNCHED = 14, TALL = 42; // metres from which a house is a tower
const PANES = [0x5d7684, 0x4c6672, 0x6f8791, 0x3f5866, 0x7d9199, 0x566b70], CLAD = [0xb9b5ab, 0x8f6a50, 0xa77b5c, 0xcbc4b5, 0x9a938a, 0x7b7f80, 0xd5d1c6];
const RECIPES = new Set(LANDMARKS.flatMap(([, ids]) => (Array.isArray(ids[0]) ? [] : ids))), metres = (v) => parseFloat(v) || 0, high = (t) => Math.max(metres(t.height), 3.3 * metres(t['building:levels']));
const offices = (t) => /^(office|commercial|retail|hotel|yes)$/.test(t.building || '') && !/residential|apartments/.test(t['building:use'] || '');
const sheet = (from, floor, lit = 0.42, bay = 1.6) => [GLASS, Math.round(bay * 100), Math.round(floor * 100), Math.round(from * 100), 25, Math.round(lit * 100), 0], row = (from, floor, lit = 0.34, bay = 3.4) => [OFFICE, Math.round(bay * 100), Math.round(floor * 100), Math.round(from * 100), 25, Math.round(lit * 100), 0];
const bare = (from) => [PLAIN, 400, 400, Math.round(from * 100), 25, 0, 0];

export const PARTS = {
  /** A building that has parts on the map: null leaves it an ordinary house. */
  take(t, parts, id, area) {
    if (RECIPES.has(id)) return null;
    const [x0, x1, z0, z1] = BRIDGE.box, { bb } = parts[0];
    if (bb[0] > x0 && bb[2] < x1 && bb[1] > z0 && bb[3] < z1 && !/brick/.test(parts[0].t['building:material'] || '')) return null;
    const top = Math.max(high(t), ...parts.map((p) => high(p.t))), church = t.amenity === 'place_of_worship' || /church|cathedral|chapel/.test(t.building);
    if (!(parts.length >= 8 || (top >= TALL && parts.length >= 2) || (church && parts.length >= 4) || (t.name && t.tourism && parts.length >= 4))) return null;
    if (!parts.some((p) => high(p.t) > 2)) return null; // somebody began, and never said how high anything is
    const tall = top >= TALL && !church, glass = tall && offices(t), dice = G.rnd(parts.length, Math.round(area), 901);
    return {
      wall: church ? 0xd8cfba : glass ? PANES[Math.floor(dice * PANES.length)] : tall ? CLAD[Math.floor(dice * CLAD.length)] : 0xd9d0bd, roof: church ? 0x6d7377 : 0x84827c, win: church ? 2 : tall ? 0 : parts.length > 90 ? 0 : 1, seen: top > 120 ? 9999 : 0, whole: tall && parts.length >= 8 && Math.max(...parts.map((p) => high(p.t))) > top * 0.9, // all of it is there: no block over it
      ...(tall && { pat: (q, min, max) => (max - min < 2.6 || /^(steel|concrete|metal)$/.test(q['building:material'] || '') ? bare(min) : glass || q['building:material'] === 'glass' ? sheet(min, 3.9) : row(min, 3.1)) }),
    };
  },
  /** A house of the map without parts, or with too few: null for all that are no towers. What it is made of, from the ground up. */
  tower(t, b) {
    if (RECIPES.has(b.id) || b.height < TALL || b.area < 60 || /church|cathedral|chapel|tower|chimney|mast/.test(t.building || '') || t.man_made) return null;
    const q = G.rnd(b.seed, 902), glass = offices(t), h = b.height, floor = glass ? 3.9 : 3.05, wall = glass ? PANES[Math.floor(G.rnd(b.seed, 903) * PANES.length)] : CLAD[Math.floor(G.rnd(b.seed, 903) * CLAD.length)], out = [];
    out.push({ to: 5.2, wall: 0x3c474d, pat: sheet(-2, 5.2, 0.8, 2.4) }, { from: 5.2, to: h - 3.2, wall, pat: glass ? sheet(5.2, floor) : row(5.2, floor) });
    const inner = b.rings.length === 1 && b.area > 250 ? [grow(b.rings[0], -2.2)] : null, safe = inner && Math.abs(G.ringArea(inner[0])) > b.area * 0.4 ? inner : b.rings;
    out.push({ ring: safe, from: h - 3.2, to: h, wall: glass ? 0x6b7277 : 0x8d8a83, roof: 0x77766f, pat: bare(h) });
    if (b.id === 'w5986754') out.pop(), (out[1].to = h - 40), out.push({ from: h - 40, to: h, wall: 0xa9b1b4, roof: 0xb4bcbf, pat: bare(h), shape: 6, rh: 39 }); // One Canada Square wears a pyramid
    if (!glass && q < 0.5) out.push({ ring: [grow(b.rings[0], 0.25)], from: 4.7, to: 5.3, wall: 0xd9d5ca, pat: bare(4.7) });
    return out;
  },
};
