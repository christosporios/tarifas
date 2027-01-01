// What stands on the squares and the sea front of Volos: the three ships that are called Argo, statues, monuments and the footbridge to the mole, for volos-landmarks.mjs, whose head says how such recipes are written. Where each is
// comes from OpenStreetMap or, where it says so, from photographs (volosinfo.gr 2018 to 2025, newmoney.gr 2025, Wikimedia Commons 2009 to 2020); all sizes were judged by eye against people, lamps and houses in them.
import { MARBLE, SLABS, circle } from '../site.mjs';
import { lerp } from './shapes.mjs';
import { limb, person, plinth } from './statues.mjs';

const BRONZE = 0x4b4a3a, STEEL = 0xaab0b3, WOOD = 0x8a5230, DARKWOOD = 0x5e3820, SKY = 0x2f8fc4, GREENSTONE = 0x24372f;
const spot = (x, z, r) => circle(x, z, r, 8);

/** Somewhere on a ship: u from the bow (0) to the stern (1), w metres to the left of whoever looks ahead from the stern, y over the ground. */
const ship = (a, b) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { l, d, p: (u, y, w = 0) => [a[0] + d[0] * l * u - d[1] * w, y, a[1] + d[1] * l * u + d[0] * w] };
};
/** A straight bar between two points, r thick, with four sides. */
function bar(S, a, b, r, col, o = {}) {
  const d = [0, 1, 2].map((k) => b[k] - a[k]), l = Math.hypot(...d) || 1, w = d.map((v) => v / l), up = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  let q = [w[1] * up[2] - w[2] * up[1], w[2] * up[0] - w[0] * up[2], w[0] * up[1] - w[1] * up[0]];
  const m = Math.hypot(...q);
  q = q.map((v) => v / m);
  const e = [w[1] * q[2] - w[2] * q[1], w[2] * q[0] - w[0] * q[2], w[0] * q[1] - w[1] * q[0]];
  S.skin([a, b].map((c) => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([s, t]) => c.map((v, k) => v + (q[k] * s + e[k] * t) * r))), col, o);
}
/** A bent pole through points, each with its thickness. */
const pole = (S, P, col) => { for (let k = 1; k < P.length; k++) bar(S, P[k - 1].slice(0, 3), P[k].slice(0, 3), (P[k - 1][3] + P[k][3]) / 2, col); };
/** A hull, open above: at each place along it [u, height of the keel, height of the rim, half its width]. side: colours of the planks from the rim down; stripe: how much of the side the upper one takes. */
function hull(S, F, line, side, inner, stripe = 0.22) {
  S.skin(line.map(([u, keel, rim, w]) => {
    const h = rim - keel, y = (t) => keel + h * t;
    return [[y(1), w], [y(1 - stripe), w * 0.97], [y(0.35), w * 0.78], [y(0), w * 0.1], [y(0), -w * 0.1], [y(0.35), -w * 0.78], [y(1 - stripe), -w * 0.97], [y(1), -w], [y(1), -w * 0.86], [y(0.45), -w * 0.62], [y(0.45), w * 0.62], [y(1), w * 0.86]].map(([q, v]) => F.p(u, q, v));
  }), [side[0], side[1], side[1], side[1], side[1], side[1], side[0], inner, inner, inner, inner, inner], { flood: 0.6, whole: true });
}

/** The ship of 2008, as long and with as many oars as the one of the story, built in Volos the old way and rowed to Venice. It stood in the notch by the port until it was lifted out, and since then on dry land beside the monument at
 *  the end of the quay, in a cradle hung with dark blue cloth (photographs of 2022 and December 2025). Read off them: parallel to the quay, eleven metres from its edge. To a few metres, a guess. */
function argo(S) {
  const F = ship([136.4, 394], [150.7, 369.3]), rim = [[0, 2.7], [0.1, 2.75], [0.5, 2.55], [0.85, 3], [1, 3.5]], high = (u) => { const k = Math.max(1, rim.findIndex((r) => r[0] >= u)); return lerp(rim[k - 1][1], rim[k][1], (u - rim[k - 1][0]) / (rim[k][0] - rim[k - 1][0])); };
  S.settle([0, 0.5, 1].map((u) => F.p(u, 0)).map(([x, , z]) => [x, z])), (S.flood = 0.55);
  const half = [[0, 0.12], [0.06, 0.8], [0.16, 1.45], [0.35, 1.95], [0.6, 2], [0.8, 1.5], [0.92, 0.8], [1, 0.16]];
  hull(S, F, half.map(([u, w]) => [u, 0.75 + (u > 0.8 ? (u - 0.8) * 7 : u < 0.1 ? (0.1 - u) * 5 : 0), high(u), w]), [SKY, WOOD], DARKWOOD, 0.16);
  // the cradle under its cloth
  for (const s of [-1, 1]) S.skin([0.13, 0.35, 0.6, 0.84].map((u) => [F.p(u, 0, s * 1.55), F.p(u, 1.35, s * 1.25), F.p(u, 1.35, s * 1.15), F.p(u, 0, s * 1.4)]), 0x22335e);
  for (const u of [0.13, 0.84]) S.skin([-1.5, 1.5].map((w) => [F.p(u, 0, w), F.p(u, 1.35, w * 0.8), F.p(u + 0.004, 1.35, w * 0.8), F.p(u + 0.004, 0, w)]), 0x22335e);
  pole(S, [[...F.p(0, 0.9), 0.14], [...F.p(-0.02, 2.4), 0.14], [...F.p(-0.015, 3.5), 0.1]], DARKWOOD), S.skin([-0.55, 0.55].map((w) => [F.p(0.01, 2.4, w), F.p(0.06, 2.4, w * 1.4), F.p(0.06, 3.3, w * 1.4), F.p(0.01, 3.3, w)]), 0xb0562c);
  pole(S, [[...F.p(0.97, 2), 0.17], [...F.p(1.02, 3.4), 0.16], [...F.p(1.06, 5), 0.13], [...F.p(1.075, 6.8), 0.1], [...F.p(1.06, 7.7), 0.09]], WOOD);
  const mast = F.p(0.46, 1.2), top = F.p(0.46, 10.4);
  bar(S, mast, top, 0.12, WOOD), S.skin(Array.from({ length: 13 }, (_, k) => { const t = (k / 12) * 2 * Math.PI, c = F.p(0.46 + (Math.cos(t) * 0.42) / F.l, 10.1, Math.sin(t) * 0.42); return [[-0.03, -0.05], [0.03, -0.05], [0.03, 0.05], [-0.03, 0.05]].map(([m, y]) => [c[0] + Math.cos(t) * m, c[1] + y, c[2] + Math.sin(t) * m]); }), DARKWOOD);
  bar(S, F.p(0.45, 8.7, -4.2), F.p(0.45, 9.1, 4.2), 0.07, WOOD), S.skin([-3.8, -1.3, 1.3, 3.8].map((w, k) => { const c = F.p(0.45, 8.62 + (w + 4.2) * 0.047, w), r = k % 3 ? 0.2 : 0.13; return [[r, 0], [0, r], [-r, 0], [0, -r * 1.6]].map(([m, y]) => [c[0] + F.d[0] * m, c[1] + y, c[2] + F.d[1] * m]); }), 0xe8e0cc); // the sail, rolled up on its yard
  for (const [u, w, y] of [[0.02, 0, 3], [0.98, 0, 3.4], [0.36, 1.9, 2.6], [0.36, -1.9, 2.6], [0.58, 1.9, 2.6], [0.58, -1.9, 2.6]]) bar(S, F.p(0.46, 9.8), F.p(u, y, w), 0.018, 0x4a4032);
  // rails of poles over the rim, and twenty-five oars on each side, drawn in and with their blades in the air
  for (const s of [-1, 1]) {
    for (const [a, b] of [[0.1, 0.35], [0.35, 0.62], [0.62, 0.88]]) bar(S, F.p(a, high(a) + 0.55, s * 1.9), F.p(b, high(b) + 0.55, s * (b > 0.8 ? 1.3 : 2)), 0.035, WOOD);
    for (let k = 0; k < 25; k++) { const u = 0.13 + k * 0.029, w = s * 1.5; bar(S, F.p(u + 0.012, high(u) - 0.35, w * 0.4), F.p(u + 0.05 + (k % 3) * 0.006, high(u) + 1.7 + (k % 4) * 0.12, w * 1.9), 0.035, WOOD); const c = F.p(u + 0.05 + (k % 3) * 0.006, high(u) + 1.7 + (k % 4) * 0.12, w * 1.9), e = F.p(u + 0.06 + (k % 3) * 0.006, high(u) + 2.25 + (k % 4) * 0.12, w * 2.25); bar(S, c, e, 0.09, 0x33251c); }
  }
  bar(S, F.p(0.9, 3.6, 1), F.p(0.985, 1, 1.7), 0.07, DARKWOOD), bar(S, F.p(0.9, 3.6, -1), F.p(0.985, 1, -1.7), 0.07, DARKWOOD); // the two steering oars
  S.block([[0, 2], [0, -2], [0.16, -2.2], [0.84, -2.2], [1, -1], [1, 1], [0.84, 2.2], [0.16, 2.2]].map(([u, w]) => F.p(u, 0, w)).map(([x, , z]) => [x, z]));
}

/** The bronze by Νικόλαος Παυλόπουλος in the lawn opposite the gate of the port: a galley with a ram, a high stern and a rolled sail, on a pillar with the names of the Argonauts, after photographs of 2018 and later. */
function bronzeArgo(S) {
  const c = [-382, 83], d = [0.853, 0.522], F = ship([c[0] + d[0] * 3, c[1] + d[1] * 3], [c[0] - d[0] * 3, c[1] - d[1] * 3]), q = (r, a = 0.549) => [0, 1, 2, 3].map((k) => [c[0] + Math.cos(a + (k + 0.5) * 1.5708) * r, c[1] + Math.sin(a + (k + 0.5) * 1.5708) * r]);
  S.settle([c]), (S.flood = 0.7);
  S.prism(q(4.6), 0, 0.3, 0xd8d0be), S.prism(q(1.15), 0, 0.68, 0xd9d2c2), S.skin([[0.68, 0.86], [2.9, 0.72]].map(([y, r]) => q(r).map(([x, z]) => [x, y, z])), 0xddd5c4), S.prism(q(0.73), 2.88, 2.94, 0xddd5c4);
  hull(S, F, [[0, 3.12, 3.24, 0.04], [0.07, 3.05, 3.42, 0.14], [0.13, 3, 3.72, 0.26], [0.26, 2.96, 3.72, 0.36], [0.27, 2.96, 3.5, 0.37], [0.6, 2.96, 3.48, 0.4], [0.85, 3.04, 3.62, 0.3], [0.95, 3.2, 3.85, 0.16], [1, 3.4, 4.05, 0.05]], [BRONZE, BRONZE], 0x38372c);
  pole(S, [[...F.p(0.98, 3.7), 0.1], [...F.p(1.03, 4.1), 0.08], [...F.p(1.035, 4.5), 0.06], [...F.p(1.005, 4.72), 0.05], [...F.p(0.975, 4.6), 0.04]], BRONZE), pole(S, [[...F.p(0.12, 3.7), 0.05], [...F.p(0.095, 3.98), 0.05], [...F.p(0.12, 4.05), 0.03]], BRONZE);
  bar(S, F.p(0.5, 3.4), F.p(0.5, 6.7), 0.05, BRONZE), limb(S, [0, 0, 0], 0, 1, [[...F.p(0.36, 6), 0.05], [...F.p(0.5, 6.35), 0.12], [...F.p(0.66, 6.75), 0.05]].map(([x, y, z, r]) => [x, y, z, r]), BRONZE, 6);
  for (const [u, w, y] of [[0.04, 0, 3.3], [0.2, 0.2, 3.7], [0.9, 0.2, 3.8], [0.98, 0, 4], [0.44, 0.38, 3.5], [0.44, -0.38, 3.5], [0.56, 0.38, 3.5], [0.56, -0.38, 3.5]]) bar(S, F.p(0.5, 6.3), F.p(u, y, w), 0.011, BRONZE);
  for (const s of [-1, 1]) for (let k = 0; k < 18; k++) { const u = 0.29 + k * 0.032; bar(S, F.p(u, 3.72, s * 0.36), F.p(u - 0.03, 2.86, s * 0.62), 0.016, BRONZE); }
  S.block(q(4.6));
}

/** The steel one in the fountain at Κόμβος Δημαρχείου: on a round column, with a sail like a bent sheet. After a photograph on volosinfo.gr; the fountain itself is in squares-plan.js. */
function steelArgo(S) {
  const c = [-635.4, -184.5], d = [Math.cos(0.35), Math.sin(0.35)], F = ship([c[0] + d[0] * 4.6, c[1] + d[1] * 4.6], [c[0] - d[0] * 4.6, c[1] - d[1] * 4.6]), y = 4.6;
  S.settle([c]), (S.flood = 0.8);
  S.prism(circle(...c, 0.85, 12), 0, 1.35, 0x8d857a), S.prism(circle(...c, 0.36, 12), 1.3, 4.2, STEEL), S.prism(circle(...c, 0.5, 12), 4.1, 4.35, 0x7e8588);
  for (const s of [-1, 1]) bar(S, F.p(0.5 + s * 0.14, 4.4, -0.7), F.p(0.5 + s * 0.14, 4.4, 0.7), 0.1, 0x7e8588), bar(S, F.p(0.42, 4.3, s * 0.35), F.p(0.58, 4.3, s * 0.35), 0.1, 0x7e8588);
  hull(S, F, [[0, y + 0.55, y + 0.75, 0.05], [0.06, y + 0.25, y + 1, 0.3], [0.2, y, y + 1.05, 0.62], [0.5, y - 0.12, y + 0.95, 0.8], [0.76, y, y + 1.05, 0.68], [0.8, y + 0.04, y + 1.55, 0.64], [0.95, y + 0.3, y + 1.62, 0.4], [1, y + 0.6, y + 1.7, 0.1]], [0xc4c9cb, STEEL], 0x868d90, 0.3);
  pole(S, [[...F.p(0.98, y + 1.4), 0.09], [...F.p(1.03, y + 2.1), 0.07], [...F.p(1.01, y + 2.7), 0.05]], STEEL);
  bar(S, F.p(0.5, y), F.p(0.5, y + 6.6), 0.075, STEEL), S.skin(Array.from({ length: 11 }, (_, k) => { const t = (k / 10) * 2 * Math.PI, e = F.p(0.5, y + 6.1 + Math.sin(t) * 0.36, Math.cos(t) * 0.26); return [[-0.025, -0.03], [0.025, -0.03], [0.025, 0.03], [-0.025, 0.03]].map(([m, h]) => [e[0] + F.d[0] * m, e[1] + h, e[2] + F.d[1] * m]); }), STEEL);
  // the sail: narrower and further back at the top, full of wind, in upright strips
  const N = 9, sail = (s, t) => { const w = (s - 0.5) * lerp(5, 3.4, t), belly = Math.sin(Math.PI * t) * 0.9 + (1 - (2 * s - 1) ** 2) * 0.55; return F.p(0.49 - (belly + 0.1) / F.l, y + 1.75 + t * 3.9 + (1 - (2 * s - 1) ** 2) * -0.15, w); };
  for (let k = 0; k < N; k++) for (const back of [0, 1]) { const T = [0, 0.2, 0.4, 0.6, 0.8, 1]; S.skin(T.map((t) => { const a = sail(k / N, t), b = sail((k + 1) / N, t), off = back ? 0.03 : 0; return [a, b, [b[0] + F.d[0] * off, b[1], b[2] + F.d[1] * off], [a[0] + F.d[0] * off, a[1], a[2] + F.d[1] * off]]; }), k % 2 ? 0xb9bfc2 : 0xd3d8da, { flood: 0.9 }); }
  for (const [u, w, h] of [[0.02, 0, 0.8], [0.99, 0, 1.6], [0.62, 0.7, 1], [0.62, -0.7, 1]]) bar(S, F.p(0.5, y + 6), F.p(u, y + h, w), 0.014, 0x6f7578);
  for (const s of [-1, 1]) for (let k = 0; k < 15; k++) { const u = 0.2 + k * 0.037; bar(S, F.p(u, y + 0.95, s * 0.72), F.p(u + 0.1, y + 0.2, s * 1.7), 0.035, 0xc4c9cb); }
}

/** Jason, by Αχιλλέας Βασιλείου, on the quay since 1 November 2025: newmoney.gr has photographs of that day. They do not say on which part of it; the houses behind him fit the platform in the notch where the Argo used to lie. A guess, then. */
function jason(S) {
  const c = [-325, 143.5], look = -0.4, G = (a, s) => [c[0] + Math.cos(look) * a - Math.sin(look) * s, c[1] + Math.sin(look) * a + Math.cos(look) * s], L = (line, sides, col = 0x7d5f35) => limb(S, [c[0], 0.95, c[1]], look, 1.42, line, col, sides), q = (a0, a1, s0, s1) => [G(a0, s0), G(a1, s0), G(a1, s1), G(a0, s1)];
  S.settle([c]), (S.flood = 0.9);
  S.prism(q(-1.3, 1.3, -1.3, 1.3), 0, 0.5, GREENSTONE), S.prism(q(-0.75, 0.75, -0.7, 0.7), 0.5, 0.95, 0x6b5230);
  person(S, [c[0], 0.95, c[1]], look, 2.55, { col: 0x7d5f35, coat: false, arm: 'up', staff: 2.35 });
  L([[-0.12, 1.45, 0, [0.05, 0.22]], [-0.24, 1, 0, [0.05, 0.27]], [-0.3, 0.35, 0.02, [0.05, 0.3]]], 8); // the cloak
  L([[0.02, 0.98, 0, [0.16, 0.2]], [0.03, 0.72, 0, [0.19, 0.24]]], 8), L([[0.04, 1.6, 0, [0.13, 0.11]], [0.01, 1.76, 0, [0.14, 0.11]], [-0.02, 1.87, 0, 0.05]], 8); // the skirt of his tunic and the helmet
  L([[0.16, 1.86, 0, [0.05, 0.02]], [0.04, 2.02, 0, [0.07, 0.03]], [-0.12, 1.98, 0, [0.08, 0.03]], [-0.2, 1.78, 0, [0.06, 0.03]], [-0.2, 1.6, 0, 0.02]], 6); // its crest
  L([[0.1, 1.2, -0.3, [0.12, 0.05]], [0.12, 0.8, -0.33, [0.15, 0.07]], [0.08, 0.4, -0.32, [0.1, 0.05]]], 7, 0xb9913f); // the fleece over his arm
  S.prism(q(-0.7, 0.2, -4.4, -1.9), 0, 1.25, GREENSTONE), S.face(G(0.2, -4.4), G(0.2, -1.9), G(-1, -3)).sign('ΙΑΣΩΝ', 1.25, 0.02, 0.62, 0.42, 0xd8c79a, { serif: true });
  S.block(q(-1.4, 1.4, -4.5, 1.4));
}

/** The monument to the resistance, by Μιχάλης Παπαγιάννης: a white wing that opens from a narrow foot, on steps before the footbridge. After photographs of 2009 and 2010. */
function resistance(S) {
  const c = [132.9, 403.6], a = [0.853, 0.522], n = [0.522, -0.853], G = (u, v) => [c[0] + a[0] * u + n[0] * v, c[1] + a[1] * u + n[1] * v], q = (u0, u1, v0, v1) => [G(u0, v0), G(u1, v0), G(u1, v1), G(u0, v1)], at = (u, y, v) => { const [x, z] = G(u, v); return [x, y, z]; };
  S.settle([c]), (S.flood = 0.8);
  S.prism(q(-6, 6, -4, 5), 0, 0.22, 0xb5b0a6), S.prism(q(-5.2, 5.2, -3.4, 4.2), 0.22, 0.42, 0xc5c0b5), S.prism(q(-2.5, 2.5, -1.7, 1.7), 0.42, 1.3, MARBLE);
  for (const [u0, u1] of [[-5.6, -2.9], [2.9, 5.6]]) S.prism(q(u0, u1, 1.8, 2.6), 0.4, 0.95, 0xd9d3c6), S.prism(q(u0 + 0.4, u1 - 0.4, -3, -2.2), 0.4, 1.05, 0xcfc8ba, { roof: 0x4c6b34 });
  // it leans to the left as it rises and ends in a point there; the other half of it curls out to the right
  S.skin([[1.3, -0.55, 0.45, 0.55], [3, -0.7, 0.55, 0.62], [5, -0.95, 0.75, 0.7], [6.5, -1.12, 0.62, 0.62], [7.2, -1.2, 0.1, 0.45], [8.2, -1.28, -0.7, 0.25], [9.3, -1.32, -1.2, 0.06]].map(([y, u0, u1, t]) => [at(u0, y, -t), at(u1, y, -t * 0.6), at(u1, y, t * 0.6), at(u0, y, t)]), 0xe9e4d8);
  S.skin([[0.1, 4.6, 7.25, 0.62], [0.9, 5, 7.05, 0.7], [1.7, 5.2, 6.85, 0.75], [2.4, 5.35, 6.65, 0.72], [2.9, 5.7, 6.45, 0.4]].map(([u, y0, y1, t]) => [at(u, y0, -t * 0.5), at(u, y1, -t), at(u, y1 - 0.1, t), at(u, y0, t * 0.5)]), 0xe4dfd2);
  bar(S, at(-1.31, 9.2, 0), at(-1.31, 10.7, 0), 0.03, 0x55534c);
  for (const k of [0, 1, 2]) { const p = G(-10.5 + k * 1.6, 4.2 - k * 1.7); S.prism(circle(...p, 0.07, 6), 0, 12, 0xe9e8e2); }
  S.block(q(-5.2, 5.2, -3.4, 4.2));
}

/** The arched footbridge from the end of the quay to the long mole. */
function footbridge(S) {
  const a = [131.4, 412.6], b = [120.6, 431], F = ship(a, b), N = 14, high = (t) => 0.15 + 2.3 * Math.sin(Math.PI * t), wide = 1.35;
  S.settle([a]), (S.flood = 0.6);
  const T = Array.from({ length: N + 1 }, (_, k) => k / N);
  S.skin(T.map((t) => [F.p(t, high(t), wide), F.p(t, high(t), -wide), F.p(t, high(t) - 0.22, -wide), F.p(t, high(t) - 0.22, wide)]), [0x9a8d78, 0x33493f, 0x33493f, 0x33493f], { whole: true });
  for (const s of [-1, 1]) {
    const rail = (t) => high(t) + 0.45 + 0.75 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.7));
    for (const f of [0.45, 1]) S.skin(T.map((t) => { const y = high(t) + (rail(t) - high(t)) * f; return [[0.05, 0], [0, 0.05], [-0.05, 0], [0, -0.05]].map(([m, e]) => F.p(t, y + e, s * (wide + m))); }), 0x33493f);
    for (const t of T) bar(S, F.p(t, high(t), s * wide), F.p(t, rail(t), s * wide), 0.035, 0x33493f);
  }
}

/** «Στη μάνα» by Νίκος Ίκαρης, 1975, marble, in the ring of paths of the park; no photograph of it was found: a woman with a child, as it is called, and not more. */
function mother(S) {
  const c = [385.1, 432.2];
  S.settle([c]), (S.flood = 0.7), plinth(S, c, 0.6, [1.1, 0.9, 1.1], { steps: 1 });
  person(S, [c[0], 0.9, c[1]], 2.2, 2, { col: 0xe6e1d4, robe: true, arm: 'out' }), person(S, [c[0] - 0.45, 0.9, c[1] + 0.4], 2.2, 1.05, { col: 0xe6e1d4, robe: true });
}
/** The metal centaur in the roundabout of the Ναυτικός Όμιλος: that there is one, and of metal, is all that OpenStreetMap says. He stands as the stone one over the city does (volosinfo.gr), with his arms raised. */
function centaur(S) {
  const c = [1387.8, 1054.8], look = 2.6, L = (line, sides = 7) => limb(S, [c[0], 1.7, c[1]], look, 1.25, line, 0x5c5f58, sides);
  S.settle([c]), (S.flood = 0.7), S.prism(circle(...c, 1.15, 8), 0, 1.7, 0xc9bfa9, { pat: [SLABS, 1.4, 0.85] });
  L([[-0.85, 1.2, 0, 0.12], [-0.7, 1.22, 0, [0.26, 0.24]], [-0.3, 1.18, 0, [0.27, 0.25]], [0.2, 1.2, 0, [0.28, 0.24]], [0.45, 1.3, 0, [0.24, 0.22]]], 10);
  L([[0.42, 1.25, 0, [0.2, 0.22]], [0.5, 1.6, 0, [0.14, 0.19]], [0.52, 1.95, 0, [0.15, 0.24]], [0.52, 2.12, 0, [0.07, 0.1]]], 10), L([[0.52, 2.08, 0, 0.065], [0.55, 2.28, 0, [0.12, 0.095]], [0.53, 2.42, 0, 0.06]]);
  for (const o of [-1, 1]) L([[0.52, 2, o * 0.24, 0.07], [0.72, 2.02, o * 0.5, 0.055], [0.8, 2.4, o * 0.62, 0.045]]), L([[0.38, 1.15, o * 0.14, 0.11], [0.42, 0.6, o * 0.14, 0.06], [0.4, 0, o * 0.14, 0.055]]), L([[-0.66, 1.1, o * 0.14, 0.14], [-0.55, 0.7, o * 0.14, 0.08], [-0.74, 0.4, o * 0.14, 0.055], [-0.66, 0, o * 0.14, 0.055]]);
  L([[-0.84, 1.3, 0, 0.05], [-1, 1.15, 0, 0.08], [-1.02, 0.6, 0, 0.03]]);
}

/** Before the town hall: Ρήγας by Μέμος Μακρής on the round place in the park, in bronze (OpenStreetMap; no photograph was found, so he only stands there as he does elsewhere). */
function rigas(S) {
  const c = [-738, -292.4];
  S.settle([c]), (S.flood = 0.7), plinth(S, c, 0.4, [1.6, 1.3, 1.6], { col: 0xcdc6b7, steps: 2 }), person(S, [c[0], 1.3, c[1]], 1.1, 2.7, { col: BRONZE, arm: 'up' });
}
/** The column of the fallen: white marble, with a winged figure on it; seen from afar in a photograph of the roundabout. */
function fallen(S) {
  const c = [-671.5, -217.2], look = 0.7;
  S.settle([c]), (S.flood = 0.8), plinth(S, c, 0.4, [1.7, 1.5, 1.7], { steps: 3 });
  S.skin([[1.5, 0.5], [1.75, 0.4], [6.1, 0.33], [6.3, 0.5], [6.55, 0.5]].map(([y, r]) => circle(...c, r, 12).map(([x, z]) => [x, y, z])), MARBLE, { smooth: true });
  person(S, [c[0], 6.55, c[1]], look, 1.75, { col: 0xe9e4d8, robe: true, arm: 'up' });
  for (const o of [-1, 1]) limb(S, [c[0], 6.55, c[1]], look, 1, [[-0.14, 1.15, o * 0.1, [0.05, 0.1]], [-0.24, 1.6, o * 0.4, [0.04, 0.2]], [-0.26, 1.85, o * 0.66, [0.03, 0.1]]], 0xe9e4d8, 6);
}
/** Two stones at the edge of the park: to the Jews of the city who were killed, and to Asa Jennings, who brought ships for the people of Smyrna. Plain slabs, as no photograph shows what is cut into them. */
const stone = (x, z, look, [w, h, d], col) => (S) => {
  const f = [Math.cos(look), Math.sin(look)], q = (e, t) => [[-t, -e], [t, -e], [t, e], [-t, e]].map(([a, b]) => [x + f[0] * a - f[1] * b, z + f[1] * a + f[0] * b]);
  S.settle([[x, z]]), (S.flood = 0.6), S.prism(q(w / 2 + 0.4, d / 2 + 0.4), 0, 0.18, 0xb9b4a8), S.prism(q(w / 2, d / 2), 0.18, h, col), S.block(q(w / 2 + 0.4, d / 2 + 0.4));
};
/** A fishing boat that ended on the lawn before the town hall: white above, red below, with a small wheelhouse. */
function dryBoat(S) {
  const F = ship([-694, -223], [-688.5, -214]), rim = (u) => 1.35 + 1.1 * (2 * u - 1) ** 2 * (u < 0.5 ? 1 : 0.5);
  S.settle([[-691, -218.5]]), (S.flood = 0.5);
  hull(S, F, [[0, 1.1, rim(0), 0.06], [0.08, 0.7, rim(0.08), 0.75], [0.25, 0.45, rim(0.25), 1.35], [0.55, 0.42, rim(0.55), 1.5], [0.82, 0.5, rim(0.82), 1.2], [1, 0.85, rim(1), 0.45]], [0xf0eee6, 0xa3292a], 0xb9b2a0, 0.42);
  for (const u of [0.25, 0.75]) for (const s of [-1, 1]) bar(S, F.p(u, 0, s * 1.2), F.p(u, 0.95, s * 0.9), 0.07, DARKWOOD);
  const q = (u0, u1, w) => [F.p(u0, 0, -w), F.p(u1, 0, -w), F.p(u1, 0, w), F.p(u0, 0, w)].map(([x, , z]) => [x, z]);
  S.prism(q(0.62, 0.8, 0.62), 1, 2.75, 0xf0eee6), S.prism(q(0.6, 0.82, 0.72), 2.75, 2.83, 0x2a62a5), S.prism(q(0.615, 0.62, 0.45), 1.95, 2.5, 0x26343f);
  bar(S, F.p(0.4, 1), F.p(0.4, 5.6), 0.06, 0x8a6a45), bar(S, F.p(0.4, 5.3), F.p(0.02, rim(0)), 0.012, 0x4a4032), bar(S, F.p(0.4, 5.3), F.p(0.95, 2), 0.012, 0x4a4032);
  S.block(q(0, 1, 1.5));
}

/** In the park at the mouth of the Άναυρος stand works of the sculptors' meetings. Two are known from photographs of 2009 and 2015 on Wikimedia Commons, whose places are not to be trusted: ribbed heads of stone on short necks beside the
 *  water, and a spindle of metal bands in the grass. The others are plain blocks of marble, cut in other ways: ours, as are all the places. */
const HEADS = [[-1.9, 0.9, 0.55], [1.6, 1.25, 0.8], [3.6, 0.7, 0.42], [6.2, 1.35, 0.92]];
function heads(S) {
  const c = [871, 1086], d = [0.79, 0.61];
  S.settle([c]), (S.flood = 0.5);
  for (const [n, [u, y, r]] of HEADS.entries()) {
    const x = c[0] + d[0] * u, z = c[1] + d[1] * u, ring = (q, h) => circle(x, z, q, 10).map(([a, b]) => [a, h, b]);
    if (!n) { S.skin([[0, 0.3], [0.5, 0.42], [0.95, 0.4]].map(([h, q]) => ring(q, h)), 0xb3aa98); continue; }
    S.skin([[0, 0.5], [0.12, 0.3], [y - r * 0.9, 0.2]].map(([h, q]) => ring(q * r * 1.2, h)), 0xb3aa98);
    for (let k = 0; k < 5; k++) { const t0 = -1.35 + k * 0.56, t1 = t0 + 0.46; S.skin([t0, (t0 + t1) / 2, t1].map((t) => ring(Math.cos(t) * r, y + r * 0.25 + Math.sin(t) * r)), 0xbdb4a2, { smooth: true }); }
    S.skin([-1.3, -0.6, 0, 0.6, 1.3].map((t) => ring(Math.cos(t) * r * 0.86, y + r * 0.25 + Math.sin(t) * r * 0.9)), 0x857d6e);
  }
  S.block([[-2.6, -1], [7.2, -1], [7.2, 1], [-2.6, 1]].map(([u, v]) => [c[0] + d[0] * u - d[1] * v, c[1] + d[1] * u + d[0] * v]));
}
function spindle(S) {
  const c = [905, 1052];
  S.settle([c]), S.prism(circle(...c, 2.2, 12), 0, 0.1, 0xd9cdb4), S.prism(circle(...c, 0.07, 6), 0, 1.7, 0x8d9294);
  for (let k = 0; k < 15; k++) { const t = k / 14, a = k * 0.42, r = 0.1 + 0.36 * Math.sin(Math.PI * t) * (t < 0.62 ? 1 : 0.75), y = 1.6 + t * 1.8, x = Math.cos(a) * r, z = Math.sin(a) * r; S.prism([[x, z], [-z * 0.25, x * 0.25], [-x, -z], [z * 0.25, -x * 0.25]].map(([u, v]) => [c[0] + u, c[1] + v]), y, y + 0.08, 0x9ea4a6); }
}
/** Marble that was cut in four ways: a gate, a stack, a sail and a wheel. */
const cut = (x, z, look, sort) => (S) => {
  const f = [Math.cos(look), Math.sin(look)], G = (a, b) => [x + f[0] * a - f[1] * b, z + f[1] * a + f[0] * b], q = (a0, a1, b) => [G(a0, -b), G(a1, -b), G(a1, b), G(a0, b)], at = (a, y, b) => { const [u, v] = G(a, b); return [u, y, v]; }, col = 0xdfdacd;
  S.settle([[x, z]]), (S.flood = 0.5);
  if (sort === 'gate') S.prism(q(-1.1, -0.55, 0.35), 0, 2.2, col), S.prism(q(0.6, 1.1, 0.35), 0, 1.9, col), S.skin([[-1.25, 2.2, 2.75], [1.25, 1.9, 2.3]].map(([a, y0, y1]) => [at(a, y0, -0.42), at(a, y1, -0.42), at(a, y1, 0.42), at(a, y0, 0.42)]), col);
  else if (sort === 'stack') for (let k = 0; k < 4; k++) S.skin([0, 1].map((e) => circle(...G(Math.sin(k * 1.9) * 0.15, 0), [0.7, 0.55, 0.62, 0.4][k] * (e ? 0.85 : 1), 5 + (k % 2) * 3).map(([u, v]) => [u, k * 0.62 + e * 0.6, v])), k % 2 ? 0xcfc8b8 : col);
  else if (sort === 'sail') S.prism(q(-0.8, 0.8, 0.5), 0, 0.4, 0xb9b4a8), S.skin([[0.4, -0.7, 0.7], [1.2, -0.8, 0.55], [2.1, -0.7, 0.2], [2.9, -0.45, -0.3]].map(([y, a, b]) => [at(a, y, -0.16), at(b, y, -0.06), at(b, y, 0.06), at(a, y, 0.16)]), col);
  else S.skin(Array.from({ length: 17 }, (_, k) => { const t = (k / 16) * 2 * Math.PI, m = (r, b) => at(Math.cos(t) * r, 1.15 + Math.sin(t) * r, b); return [m(1.15, -0.25), m(1.15, 0.25), m(0.55, 0.18), m(0.55, -0.18)]; }), col);
  S.block(q(-1.2, 1.2, 0.6));
};

/** [name, outlines of the map that they replace or a place, recipe, from how far they are seen]. They go into LANDMARKS of volos-landmarks.mjs. */
export const GROUNDS = [
  ['Αργώ', spot(143.5, 381.6, 5), argo, 900],
  ['Αργώ του Παυλόπουλου', spot(-382, 83, 3), bronzeArgo, 420],
  ['Αργώ του Κόμβου Δημαρχείου', spot(-635.4, -184.5, 3), steelArgo, 700],
  ['Ιάσων', spot(-325, 143.5, 3), jason, 420],
  ['Ηρώο Εθνικής Αντίστασης', spot(132.9, 403.6, 5), resistance, 700],
  ['Γέφυρα του λιμενοβραχίονα', spot(126, 421.8, 6), footbridge, 700],
  ['Στη μάνα', spot(385.1, 432.2, 2), mother, 260],
  ['Κένταυρος', spot(1387.8, 1054.8, 3), centaur, 420],
  ['Ρήγας Φεραίος', spot(-738, -292.4, 3), rigas, 320],
  ['Ηρώο των πεσόντων', spot(-671.5, -217.2, 3), fallen, 520],
  ['Μνημείο Ολοκαυτώματος', spot(-764.8, -353.4, 2), stone(-764.8, -353.4, -1.2, [2.4, 1.9, 0.5], 0xd9d4c8), 260],
  ['Asa Jennings', spot(-734.3, -200.4, 1), stone(-734.3, -200.4, 1.57, [0.9, 1.6, 0.25], 0x8d8a84), 200],
  ['Καΐκι στη στεριά', spot(-691, -218.5, 4), dryBoat, 380],
  ['Κεφάλια', spot(873, 1087.5, 4), heads, 320], ['Αδράχτι', spot(905, 1052, 2), spindle, 260],
  ...[[846, 1052, 0.4, 'gate'], [868, 1034, 1.2, 'stack'], [930, 1076, 2.2, 'sail'], [948, 1098, 0.9, 'wheel'], [823, 1035, 2.6, 'wheel'], [962, 1072, 1.7, 'gate']].map(([x, z, h, sort], k) => [`Γλυπτό του Αναύρου ${k + 1}`, spot(x, z, 2), cut(x, z, h, sort), 260]),
];
