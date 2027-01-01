// The famous buildings of what lies round the older map of Athens, from Acharnes to the airport, for tools/more.mjs: as MORE there. The outlines are OpenStreetMap's. What was no house there
// became a block of flats with windows: stadiums, tanks for oil. Heights and colours are from memory unless a comment says more.
import * as G from './geo.mjs';
import { CONCRETE, GLASS, LOUVRE, PUNCHED, WHITE, grow } from './site.mjs';
import { tank, vessels } from './more.mjs';
import { VENIZELOS } from './venizelos.mjs';

const BRICK = 0x7d5238, BLACK = 0x23252a, YELLOW = 0xf0b81c, LAWN = 0x4f7d3a, STEEL = 0xd0d3d2;
/** A rectangle with round corners: its middle, which way its long side goes, half of each side, and how round. */
function field([x, z], turn, a, b, r, n = 6) {
  const c = Math.cos(turn), s = Math.sin(turn), out = [];
  for (const [k, [p, q]] of [[a, b], [-a, b], [-a, -b], [a, -b]].entries()) for (let i = 0; i <= n; i++) {
    const w = ((k + i / n) * Math.PI) / 2, u = p - Math.sign(p) * r + Math.cos(w) * r, v = q - Math.sign(q) * r + Math.sin(w) * r;
    out.push([x + u * c - v * s, z + u * s + v * c]);
  }
  return out;
}
/** Rows of seats round a pitch, the walls outside, and a roof over them that leaves the pitch open. */
function arena({ at, turn, a, b, pitch: [p, q], high, wall, seats, roof, signs = [] }) {
  return (S) => {
    const ring = (t, r = 0.5) => field(at, turn, p + (a - p) * t, q + (b - q) * t, (q + (b - q) * t) * r), N = high > 12 ? 8 : 4;
    S.flood = 0.35;
    S.prism(field(at, turn, p + 2, q + 2, 6), -3, 0.25, LAWN, { roof: LAWN });
    for (let k = 0; k < N; k++) S.prism(ring((k + 1) / N), -3, 1 + ((high - 2) * (k + 1)) / N, seats[k % seats.length], { holes: [ring(k / N)] });
    S.prism(ring(1.0), -3, high, wall, { holes: [ring(0.97)], pat: [PUNCHED, 5, 5], from: 0.5, lit: 0.2 });
    if (roof) S.prism(ring(1.02), high + 3.2, high + 4.4, roof, { holes: [ring(0.28)] }), S.prism(ring(0.99), high - 0.2, high + 3.3, BLACK, { holes: [ring(0.96)], pat: [LOUVRE, 2, 1] });
    for (const [text, side, size, col] of signs) { const c = Math.cos(turn), s = Math.sin(turn), P = (u) => [at[0] + u * c - side * b * s, at[1] + u * s + side * b * c]; S.face(P(-30), P(30), at).sign(text, 30, 0.6, high - 3, size, col, { glow: 1 }); }
  };
}
/** The stadium of AEK in Νέα Φιλαδέλφεια: brick like the towers of Constantinople, 32,500 seats in black and yellow. */
const sofia = arena({ at: [596, -6840], turn: Math.atan2(-0.956, 0.293), a: 100, b: 61, pitch: [56, 37], high: 25, wall: BRICK, seats: [YELLOW, BLACK, BLACK], roof: STEEL, signs: [['ΑΓΙΑ ΣΟΦΙΑ', -1, 5, YELLOW], ['ΑΕΚ', 1, 6, YELLOW]] });
/** A running track with low rows round it. */
const track = arena({ at: [6500, -2957], turn: Math.atan2(1, 0.07), a: 97, b: 58, pitch: [84, 45], high: 4.5, wall: CONCRETE, seats: [0xc9c4b6] });
/** A shopping centre: blank walls in two colours, and glass where one goes in. */
function mall(S, [b]) {
  const R = b.rings[0], H = 19;
  S.prism(R, -3, H, 0xd8d0c0), S.prism(grow(R, 0.25), 5.2, 6.2, 0x8c2f39), S.prism(grow(R, 0.4), H - 1, H + 0.8, WHITE, { roof: 0xa9a8a2 });
  for (const F of S.around(R)) if (F.L > 30) { const u = F.L / 2; F.box(u - 9, u + 9, 0, 0.6, 0.2, 13, 0x3a6076, { pat: [GLASS, 2, 4], from: 0.3, lit: 1 }), F.box(u - 10, u + 10, 0, 4, 5, 5.5, WHITE), F.sign('THE MALL ATHENS', u, 0.7, 15.6, 1.7, 0x8c2f39, { glow: 1 }); }
}
/** Hangars and sheds at the airport: white steel, and doors as wide as a wing. */
function hangar(S, list) {
  for (const b of list) { const R = b.rings[0], h = Math.min(20, 9 + Math.sqrt(Math.abs(G.ringArea(R))) / 14); S.settle(R, 0.5), S.prism(R, -2, h, 0xe4e6e5, { pat: [LOUVRE, 6, 3] }), S.prism(grow(R, 0.3), h - 1.2, h, 0x1c4f8c, { roof: 0xb7bab9 }); }
}

/** Seats of stone in the open: two low steps instead of a house. */
const seats = (S, list) => { for (const { rings: [R] } of list) S.settle(R, 0.5), S.prism(R, -2, 0.5, 0xcfc8b6), S.prism(grow(R, -2), 0.4, 1, 0xdad4c4); };
/** One long stand beside a pitch. */
const stand = (S, [{ rings: [R] }]) => { S.prism(R, -2, 1.4, CONCRETE), S.prism(grow(R, -2.2), 1.3, 2.6, 0xc9c4b6), S.prism(grow(R, -4.2), 2.5, 3.6, 0xbdb7a8); };
const THEATRES = [['Θέατρο Ορφέας', [-2848, -9084], 'w395543812'], ['Θέατρο Νταμάρι Αλίκη Βουγιουκλάκη', [9667, -8118], 'w300244086'], ['Θεατράκι Βορεινό', [-3006, -10304], 'w496408182'], ['Irene Bailey Open Theater', [8441, -3017], 'w219132255'],
  ['Αρχαίο Θέατρο Αχαρνών', [-139, -11641], 'w1184734340'], ['Ανοιχτό θέατρο', [2159, -7104], 'w272785498'], ['Θεατράκι', [478, -9219], 'w1482006424'], ['Θεατράκι', [-4710, -7915], 'w1162380362']];

/** Tanks for oil behind Πέραμα and elsewhere, by where they stand together. */
const TANKS = [
  [[-13278, 1409], ['w474201324', 'w474201325', 'w474201326', 'w474201328', 'w474201332', 'w474201444', 'w474201445', 'w474201446', 'w474201447', 'w474201448']],
  [[-13086, 1351], ['w474201549', 'w474201550', 'w474201551', 'w474201552', 'w474201664', 'w474201665', 'w474201666', 'w474201667', 'w474201696', 'w474201838', 'w474201839', 'w474202249']],
  [[-12642, 1408], ['w474196200', 'w474196201', 'w474196203', 'w474196204', 'w474196205']],
  [[-12462, 1456], ['w474196199', 'w474196202', 'w474196308', 'w474196309', 'w474196310', 'w474196605', 'w474196606', 'w474196607', 'w474196608']],
  [[-12212, 1585], ['w474197060', 'w474197061', 'w474197062', 'w474197282']],
  [[-12217, 1631], ['w474197280', 'w474197281', 'w474197500', 'w474197501', 'w474197502']],
  [[-7394, -5007], ['w1348985971', 'w1348985972']],
  [[4513, -11274], ['w1101202544']],
  [[4923, -10330], ['w1066860296']],
  [[9670, -14761], ['w1150761745', 'w1150761746']],
];

export const ROUND = [
  ...VENIZELOS,
  ['Υπόστεγα Αεροδρομίου', [17600, 5950], ['w118614564', 'w118614126', 'w118614133', 'w118614152', 'w118614129'], hangar, 3000],
  ['Γήπεδο ΑΕΚ', [596, -6840], ['r13103279'], sofia, 4000],
  ['Στάδιο Αγίας Παρασκευής', [6494, -2959], ['r930981'], track, 1200],
  ['The Mall Athens', [5080, -6489], ['w82629270'], mall, 2500],
  ['Κερκίδα', [12071, -3390], ['w808921786'], stand, 900],
  ...THEATRES.map(([name, at, id]) => [name, at, [id], seats, 900]),
  ...TANKS.map(([at, ids], k) => [`Δεξαμενές ${k + 1}`, at, ids, (S, list) => vessels(tank)(S, list), 2000]), // vessels is not there yet when this file is read
];
