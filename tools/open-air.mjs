// Places under the open sky in the west of which the map only knows that they are "buildings", so they were blocks of offices: two theatres on a slope, and the stands of a stadium. Shapes for tools/more.mjs.
// The outlines are the map's (those of the stadium were seen by a satellite), the ground is that of the game. That the Κατράκειο has 5,356 seats and lies in an old quarry is from bonflaneur.com.
// We have no photograph of any of them: heights, colours, stages and masts are guesses.
import { gate, stand } from './egaleo-stadium.mjs';
import { GLASS, ROUGH, SLABS } from './site.mjs';

const STONE = 0xb9a98c, PALE = 0xd8d0bf, SEAT = 0xc9bfa9, FLOOR = 0x9a8f7f, DARK = 0x3b3d40, STEEL = 0x8b95a0, WHITE = 0xf2f1ec;

/** A theatre: rows in a bend round c from angle a0 to a1, r0 to r1 metres from it, up to `rise` over its floor, and a stage across the open side. text: what stands over the stage, and on the wall behind the seats. */
function theatre(S, { c, r0, r1, a0, a1, rise, rows, wide, text }) {
  const at = (r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], low = Math.max(...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => S.H(...at(r0, k * 0.785)))) + 0.25 - S.y, N = 6, wedge = (a1 - a0) / N, aisle = 0.9;
  /** Between two distances from the middle, from one angle to another. */
  const arc = (p, q, a, b, n = 3) => [...Array.from({ length: n + 1 }, (_, k) => at(p, a + ((b - a) * k) / n)), ...Array.from({ length: n + 1 }, (_, k) => at(q, b - ((b - a) * k) / n))];
  S.flood = 0.4;
  for (let k = 0; k < rows; k++) {
    const r = r0 + ((r1 - r0 - 1.6) * k) / rows, y = low + 0.5 + ((rise - 0.5) * k) / (rows - 1);
    S.prism(arc(r, r1 - 0.5, a0, a1, 18), k ? y - 1 : low - 8, y - 0.3, FLOOR);
    for (let i = 0; i < N; i++) S.prism(arc(r + 0.35, r + (r1 - r0) / rows - 0.25, a0 + wedge * i + aisle / r, a0 + wedge * (i + 1) - aisle / r), y - 0.4, y, SEAT, { roof: k % 3 === 1 ? PALE : SEAT });
  }
  S.prism(arc(r1 - 0.6, r1, a0, a1, 18), low - 8, low + rise + 1.1, STONE, { pat: [ROUGH, 1.1, 0.6] });
  S.prism(Array.from({ length: 24 }, (_, k) => at(r0 - 0.3, (k * Math.PI) / 12)), low - 6, low, PALE); // where the chorus stands
  // the stage looks at the middle of the seats
  const m = (a0 + a1) / 2 + Math.PI, d = [Math.cos(m), Math.sin(m)], p = [c[0] + d[0] * (r0 + 9), c[1] + d[1] * (r0 + 9)], B = S.face([p[0] - d[1] * wide / 2, p[1] + d[0] * wide / 2], [p[0] + d[1] * wide / 2, p[1] - d[0] * wide / 2], c), L = B.L;
  S.block(B.quad(0, L, -10, 0));
  B.box(0, L, -10, 0, low - 7, low + 1.1, FLOOR, { pat: [SLABS, 2.4, 1.2] }), B.box(1, L - 1, -1.2, -0.4, low + 1, low + 7, DARK), B.box(0, L, -0.4, 0, low - 7, low + 7.4, STONE, { pat: [ROUGH, 1.1, 0.6] });
  B.sign(text, L / 2, 0.1, low + 5.6, Math.min(1.5, (L - 3) / (0.68 * text.length)), WHITE, { glow: 1 });
  for (const u of [0.8, L - 0.8]) { // masts with the lights
    B.box(u - 0.3, u + 0.3, -9.6, -9, low, low + 11.5, STEEL), B.box(u - 1.6, u + 1.6, -9.9, -9.6, low + 9.6, low + 11.4, 0xdfe6ea, { pat: [GLASS, 0.8, 0.9], lit: 1, from: low + 9.6 });
  }
}
const katrakeio = (S) => theatre(S, { c: [-9095, 556.5], r0: 9, r1: 38.8, a0: 1.95, a1: 5.42, rise: 9.5, rows: 13, wide: 34, text: 'ΚΑΤΡΑΚΕΙΟ ΘΕΑΤΡΟ' });
const foinikas = (S) => theatre(S, { c: [-5649, -6062.5], r0: 6, r1: 24, a0: -3.72, a1: -0.12, rise: 5.5, rows: 8, wide: 22, text: 'ΘΕΑΤΡΟ ΦΟΙΝΙΚΑΣ' });

/** The one of Κορυδαλλός: a long stand towards the east, and a deeper one behind the southern goal. */
function korydallos(S) {
  const heart = [-7345, -780], look = { seat: 0x3f6f9f, other: WHITE, band: 0x3f6f9f, foot: -5 };
  const E = stand(S, [[-7307.8, -843], [-7289.4, -752], 9.4, 5, 6], heart, look), B = stand(S, [[-7383, -848.2], [-7334, -856.9], 18.5, 6.8, 10], heart, look);
  E.sign('ΔΗΜΟΤΙΚΟ ΣΤΑΔΙΟ ΚΟΡΥΔΑΛΛΟΥ', E.L / 2, 0.1, 3.3, 1.5, 0x2f557c, { glow: 0.8 }), B.sign('ΔΗΜΟΤΙΚΟ ΣΤΑΔΙΟ ΚΟΡΥΔΑΛΛΟΥ', B.L / 2, 0.1, 5.4, 1.3, 0x2f557c, { glow: 0.8 });
  for (const F of [E, B]) for (const u of [8, F.L - 8]) gate(F, u, 2.2, '', 0x2f557c);
}

// the last two numbers are of houses that a satellite saw: they have no others
export const OPEN = [
  ['Κατράκειο Θέατρο', [-9097, 556], ['w210662342'], katrakeio, 1600], ['Θέατρο Φοίνικα', [-5649, -6062], ['w404989514'], foinikas, 1200],
  ['Δημοτικό Στάδιο Κορυδαλλού', [-7330, -810], ['w24380', 'w13351'], korydallos, 1600],
];
