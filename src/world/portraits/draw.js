// What the portraits of all corners draw with.
import { BRAND } from '../../game/stations.js';
import { type } from '../letters.js';
import { CREAM, paintBand, TEAL } from '../totem.js';

/** Layers of the wall shader for a pane: see ../portrait.js. */
export const SHOP = 7, BIG = 21, DOOR = 22, WINDOW = 2;
/** What stands behind it: as ROOM in ../rooms.js has them. */
export const BAKERY = 2, CAFE = 3, CLOTHES = 8, SMALL = 11, MARKET = 14, OFFICE = 15, PHARMACY = 1;

export const ground = (g, w, h, col) => ((g.fillStyle = col), g.fillRect(0, 0, w, h));
/** Words in the middle of a place, no wider than it. */
export const says = (g, text, x, y, wide, face, size, col, weight = 700) => ((g.font = type(face, size, weight)), (g.fillStyle = col), (g.textAlign = 'center'), (g.textBaseline = 'middle'), g.fillText(text, x, y, wide));
export const plate = (w, h, back, lines) => [w, h, (g) => { ground(g, w, h, back); for (const [text, y, face, size, col] of lines) says(g, text, w / 2, h * y, w * 0.92, face, size, col); }];

/** A petrol station that was photographed is one of ours, whatever is written there in the real street: its colours, the band along its roof, and the name on a board. */
export { CREAM, TEAL };
export const GAS = { says: BRAND.says, paint: BRAND.paint, cream: parseInt(CREAM.slice(1), 16) };
export const gasBand = (says) => (g, w, h) => { (g.textBaseline = 'alphabetic'), paintBand(g, w, h, says); };
export const gasMark = (g, w, h) => { ground(g, w, h, TEAL), (g.fillStyle = CREAM), g.fillRect(0, h * 0.84, w, h * 0.06), says(g, BRAND.name, w / 2, h * 0.45, w * 0.86, 'slab', Math.min(h * 0.6, w * 0.34), CREAM); };

/** Panes with pale film on them, and a notice. */
export const film = (bars, col, note) => (g, w, h) => {
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, col), f.addColorStop(1, '#6f7f7a'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  (g.fillStyle = 'rgba(255,255,255,.16)'), g.beginPath(), g.moveTo(w * 0.1, h), g.lineTo(w * 0.32, 0), g.lineTo(w * 0.45, 0), g.lineTo(w * 0.23, h), g.fill();
  if (note) (g.fillStyle = '#eef4f2'), g.fillRect(w * 0.2, h * 0.3, w * 0.07, h * 0.2), (g.fillStyle = note), g.fillRect(w * 0.2, h * 0.3, w * 0.07, h * 0.06);
  (g.fillStyle = '#26282a'); for (let k = 0; k <= bars; k++) g.fillRect((w * k) / bars - 3, 0, 6, h); g.fillRect(0, 0, w, 4), g.fillRect(0, h - 5, w, 5);
};

const shade = (col, k) => [16, 8, 0].reduce((all, s) => all | (Math.min(255, Math.round(((col >> s) & 255) * k)) << s), 0);
/** The door of a house, for `boxes` and `panes` of a portrait: it lies as if in a niche, between jambs that stand out of the wall, with leaves of wood or iron, glass in them and above them, a rail to push and a step. A board with a door painted on it looks like a board.
    glass: from how far up a leaf it is glass (0.05 for iron and glass from top to bottom, 0.45 for wood). light: how high the panes above the door are, 0 for none. jamb: colour of the jambs, null for none. bars: iron ones before the glass. */
export function entrance(f, u0, u1, high, { wood = 0x4a2f1f, leaves = 2, glass = 0.4, light = 0.6, jamb = 0xc9c0ae, bars = false, room = 0, storey = 0 } = {}) {
  const boxes = [], panes = [], a = u0 + (jamb === null ? 0 : 0.16), z = u1 - (jamb === null ? 0 : 0.16), top = high - light, w = (z - a) / leaves, dark = shade(wood, 0.7), pale = shade(wood, 1.25);
  if (jamb !== null) boxes.push([f, u0, a, -0.4, high + 0.16, 0, 0.3, jamb], [f, z, u1, -0.4, high + 0.16, 0, 0.3, jamb], [f, u0, u1, high, high + 0.2, 0, 0.34, jamb]);
  boxes.push([f, a, z, -0.4, 0.06, 0, 0.36, 0xb9b4a8]);
  panes.push([f, a, z, 0.06, high, 0.03, BIG, room, leaves, storey]);
  if (light) boxes.push([f, a, z, top - 0.06, top + 0.06, 0.03, 0.17, wood]), boxes.push([f, a, z, high - 0.07, high, 0.03, 0.15, wood]);
  for (let k = 0; k < leaves; k++) {
    const l = a + k * w, r = l + w, sill = 0.06 + (top - 0.06) * glass, in0 = l + 0.11, in1 = r - 0.11;
    boxes.push([f, l, in0, 0.06, high, 0.03, 0.13, wood], [f, in1, r, 0.06, high, 0.03, 0.13, wood], [f, in0, in1, top - 0.16, top - 0.06, 0.03, 0.13, wood], [f, in0, in1, 0.06, Math.max(0.2, sill), 0.03, 0.1, dark]);
    if (sill > 0.6) boxes.push([f, in0 + 0.07, in1 - 0.07, 0.2, sill - 0.12, 0.1, 0.125, pale]);
    if (bars) for (let x = in0 + 0.12; x < in1 - 0.04; x += 0.14) boxes.push([f, x, x + 0.025, sill, top - 0.16, 0.05, 0.08, 0x2b2c2e]);
    const grip = leaves > 1 && k < leaves / 2 ? r - 0.1 : l + 0.06;
    boxes.push([f, grip, grip + 0.04, 0.9, 1.35, 0.13, 0.19, 0xc2a566]);
  }
  return { boxes, panes };
}
/** Round arches in a wall, for `boxes`: what is left of the wall between u0 and u1 over the springing of the arches at `open` ([from, to] each), and its piers down to the ground. In steps, as a box is the only thing here that has depth. Returns how high the wall reaches as well: over that goes what is above. */
export function arcade(f, u0, u1, spring, open, col, o0 = 0, o1 = 0.3, foot = -0.8) {
  const r = Math.max(...open.map(([a, z]) => (z - a) / 2)), n = 12, top = spring + r + 0.1, boxes = [];
  const ends = [u0, ...open.flat(), u1];
  for (let k = 0; k < ends.length; k += 2) if (ends[k + 1] - ends[k] > 0.02) boxes.push([f, ends[k], ends[k + 1], foot, top, o0, o1, col]);
  for (const [a, z] of open) {
    const m = (a + z) / 2, q = (z - a) / 2;
    for (let k = 0; k < n; k++) { const at = (h) => (h * Math.PI) / 2 / n, w = q * Math.cos(at(k + 0.5)), y0 = spring + q * Math.sin(at(k)), y1 = spring + q * Math.sin(at(k + 1)); boxes.push([f, a, m - w, y0, y1, o0, o1, col], [f, m + w, z, y0, y1, o0, o1, col]); }
    boxes.push([f, a, z, spring + q, top, o0, o1, col]);
  }
  return { boxes, top };
}
