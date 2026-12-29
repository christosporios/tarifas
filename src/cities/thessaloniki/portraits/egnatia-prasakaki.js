// Εγνατία at Πρασακάκη, measured on panoramas of 11 August 2026, a Tuesday (mapillary 1035626312781411, 1675276943544930, 1428395332471698, 930240512740857, 939391392505751, 1033232452843424, 1780772936251296).
import { BIG, CAFE, CLOTHES, OFFICE, PHARMACY, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [587, -176], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const door = (f, u, y, w, storey, h = 2.3) => ({ panes: [[f, u, u + w, y + 0.12, y + h, 0.05, BIG, OFFICE, w > 1.6 ? 3 : 2, storey]] });
const all = (parts, what) => parts.flatMap((p) => p[what] || []);
/** Flats behind long balconies: slabs from a to z with a rail or a wall on their edge, and doors at `at`. */
const flats = (f, a, z, G, H, n, at, { edge = 0xe4e1d8, rail = 'bars', iron = 0xb9b6ad, out = 1.3 } = {}) => ({
  panes: up(n, (k) => at.flatMap(([u, w]) => door(f, u, G + H * k, w, k + 1).panes)),
  boxes: up(n, (k) => [[f, a, z, G + H * k - 0.2, G + H * k + 0.1, 0, out, edge]]), rails: up(n, (k) => [[f, a + 0.03, z - 0.03, G + H * k + 0.1, 0.92, out - 0.03, rail, iron]]),
});
/** A shop: its window between two posts, the board over it, and the light that falls out of it. */
const shop = (f, a, z, room, col, board, lit = 0.5, top = 3) => ({
  panes: [[f, a + 0.2, z - 0.2, 0.15, top, 0.06, BIG, room, Math.max(1, Math.round((z - a) / 1.5))]], boxes: [[f, a, a + 0.2, -0.5, top + 0.9, 0, 0.12, col], [f, z - 0.2, z, -0.5, top + 0.9, 0, 0.12, col], [f, a, z, -0.5, 0.15, 0, 0.1, col]],
  boards: board ? [[f, a, z, top + 0.05, top + 0.9, 0.14, board, lit]] : [], glows: [[f, (a + z) / 2, 1.3, 3, 2.2, 2, 1.6]],
});
const way = (f, a, z, h = 2.7) => entrance(f, a, z, h, { wood: 0x3a3835, glass: 0.06, bars: true, leaves: z - a > 1.3 ? 2 : 1 });
const house = (p, parts) => ({ at: AT, back: 0, first: 9, ...p, ...Object.fromEntries(['plain', 'panes', 'boxes', 'rails', 'boards', 'glows', 'cloths', 'rounds'].map((k) => [k, [...(p[k] || []), ...all(parts, k)]])) });
const blank = (col, w = 200) => [w, 60, (g, W, H) => ground(g, W, H, col)];

// ---- the north side: five blocks of flats, and small shops below their first balconies
const N = { frames: { S: { wall: 2 } }, first: 9 };
const stone = house({ name: 'egnatia-prasakaki stone', seed: 6353, levels: 8, gf: 4.2, fh: 2.95, paint: 0xa09179, ...N, ring: [[-21.4, -42.5, 2], [-7.3, -32.5, 0], [-12.7, -24.9, 1], [-26.8, -34.9, 0]], storeys: { 2: [[17.28, 'blind']] }, plain: [['S', 0, null, -0.8, 4.2, 0, 0x8f8676]], pictures: { orange: plate(300, 48, '#cf6a35', [['Urban Wash', 0.55, 'round', 32, '#5a2513']]), teal: plate(340, 48, '#1f7f82', [['ΑΚΟΥΣΤΙΚΑ ΒΑΡΗΚΟΪΑΣ', 0.55, 'round', 28, '#e4ecea']]) } }, [
  flats('S', 1.2, 16.6, 4.2, 2.95, 7, [[2, 1.4], [5.2, 1.4], [8.4, 2.2], [12.6, 2.2]], { edge: 0xb9ad99, iron: 0x8c8778 }), { cloths: [['S', 1.2, 6.4, 24.3, 1.3, 0.9, 0x23a07c], ['S', 6.6, 9.8, 24.2, 1.3, 0.9, 0x23a07c]] },
  shop('S', 2, 8, SMALL, 0xcf6a35, 'orange'), way('S', 9, 10.2), shop('S', 10.6, 16.8, SMALL, 0x1f8a86, 'teal'), { boxes: [['S', 0.6, 9, 3.95, 4.15, 0, 0.9, 0xd9875a], ['S', 9, 17, 3.95, 4.15, 0, 0.9, 0x2f9a9b]] },
]);
const slim = house({ name: 'egnatia-prasakaki slim', seed: 6396, levels: 8, gf: 6.9, fh: 2.75, paint: 0xd9d2bd, ...N, ring: [[-2, -39.9, 2], [5.4, -34.7, 0], [-5.3, -19.7, 1], [-12.7, -24.9, 0]], storeys: { 2: [[9.04, 'blind']] }, plain: [['S', 0, null, -0.8, 6.9, 0, 0x5a4a3c]], pictures: { back: plate(200, 60, '#6d6a62', [['BACKSTAGE', 0.5, 'slab', 28, '#f0ede4']]) } }, [
  flats('S', 0.8, 8.2, 6.9, 2.75, 7, [[1.5, 1.4], [3.8, 1.4], [6.1, 1.4]], { edge: 0xc4bc9b, iron: 0xb5b09a }), { panes: [['S', 0.5, 8.6, 4.4, 6.5, 0.05, BIG, OFFICE, 5, 1]], boxes: [['S', 0, 9.04, 3.8, 4.3, 0, 1.3, 0xd8cdb4]] },
  shop('S', 0.2, 3.9, CLOTHES, 0x2f9ab0, null), shop('S', 4.2, 6.7, CLOTHES, 0x8d897e, null), shop('S', 7, 8.9, SMALL, 0x8d897e, 'back', 0.6), { cloths: [['S', 0.1, 3, 3.7, 1.2, 0.8, 0xe6e2d6]] },
]);
const milk = house({ name: 'egnatia-prasakaki milk', seed: 6397, levels: 8, gf: 4.4, fh: 2.95, paint: 0xebe9e3, style: 0, ...N, ring: [[2.8, -31.1, 2], [20.4, -18.6, 0], [12.3, -7.2, 1], [-5.3, -19.7, 0]], storeys: { 2: [[21.59, 'blind']] }, plain: [['S', 0, null, -0.8, 4.4, 0, 0x5b5148]], pictures: {
  mobile: plate(180, 56, '#c9c9cb', [['EZ Mobile', 0.55, 'plain', 28, '#5a4a86']]), island: [240, 90, (g, w, h) => { ground(g, w, h, '#4a4744'), (g.fillStyle = '#e0a11e'), g.fillRect(16, 46, 96, 8), g.beginPath(), g.moveTo(170, 0), g.lineTo(192, 0), g.lineTo(224, 74), g.lineTo(212, 78), g.fill(), plate(150, 40, '#4a4744', [['COFFEE', 0.55, 'slab', 30, '#efece6']])[2](g, 150, 40), says(g, 'ISLAND', 132, 70, 120, 'slab', 30, '#efece6'); }],
  red: plate(180, 64, '#c2272c', [['PERFORMANCE', 0.62, 'slab', 25, '#f6ece8']]), shirts: [200, 74, (g, w, h) => { ground(g, w, h, '#1d3f94'), (g.fillStyle = '#e9edf4'); for (let k = 0; k < 4; k++) { const x = 42 + 32 * k; g.fillRect(x, 20, 18, 30), g.fillRect(x - 6, 20, 30, 10); } }], dark: blank('#2a2724', 300), } }, [
  flats('S', 0.8, 5.8, 4.4, 2.95, 7, [[1.4, 1.5], [3.5, 1.9]], { edge: 0xf0eee8, iron: 0xd6d4cd }), flats('S', 5.8, 14.6, 4.4, 2.95, 7, [[6.6, 1.5], [9, 2.2], [12.2, 1.5]], { edge: 0xf0eee8, iron: 0xd6d4cd, out: 1.6 }), flats('S', 14.6, 20.8, 4.4, 2.95, 7, [[15.4, 1.5], [17.9, 2.1]], { edge: 0xf0eee8, iron: 0xd6d4cd }), { cloths: [['S', 1, 5.6, 19, 1.3, 0.8, 0x2f7a5c]], boxes: [['S', 0, 0.7, 4.4, 25.4, 0, 1.3, 0xf2f0ea]] },
  shop('S', 1.2, 3.8, SMALL, 0xb9b7b2, 'mobile', 0.7, 2.7), shop('S', 4, 7.2, CAFE, 0x4a4744, 'island', 0.9, 2.7), shop('S', 7.4, 9.8, CLOTHES, 0xc2272c, 'red', 0.9), way('S', 10.4, 11.8), shop('S', 12.4, 15, SMALL, 0x8f8b82, 'shirts', 0.8, 2.6), shop('S', 16.6, 20.9, SMALL, 0x4a443d, 'dark', 0.2),
  { boxes: [['S', 10, 10.35, -0.5, 3.2, 0, 0.12, 0x5d7263], ['S', 11.85, 12.2, -0.5, 3.2, 0, 0.12, 0x5d7263], ['S', 10, 12.2, 2.75, 3.2, 0, 0.12, 0x5d7263]], cloths: [['S', 0.9, 3.7, 4.3, 1.2, 0.7, 0xe9e4d3], ['S', 4, 7.2, 2.85, 0.9, 0.35, 0x55524d]] },
]);
const ochre = house({ name: 'egnatia-prasakaki ochre', seed: 6398, levels: 9, gf: 4.4, fh: 2.95, paint: 0xcdb98a, ...N, ring: [[20.4, -18.6, 2], [25.7, -14.8, 0], [17.6, -3.4, 1], [12.3, -7.2, 0]], storeys: { 2: [[6.52, 'blind']] }, plain: [['S', 0, null, -0.8, 4.4, 0, 0x4f463c]], pictures: { gold: blank('#c99a3a') } }, [
  flats('S', 0.7, 5.9, 4.4, 2.95, 8, [[1.3, 1.5], [3.7, 1.6]], { edge: 0xc9bfae, iron: 0x8a7f73 }), { cloths: [['S', 0.8, 5.8, 18.7, 1.3, 0.8, 0x5d4a40]] }, shop('S', 0.3, 3, SMALL, 0x4f463c, null), shop('S', 3.3, 6.4, SMALL, 0x4f463c, 'gold', 0.6),
]);
const curved = house({ name: 'egnatia-prasakaki curved', seed: 6399, levels: 9, gf: 4.4, fh: 2.95, paint: 0xd3a865, ...N, ring: [[25.7, -14.8, 2], [37.1, -6.8, 0], [29, 4.6, 1], [17.6, -3.4, 0]], storeys: { 2: [[13.93, 'blind']] }, plain: [['S', 0, null, -0.8, 4.4, 0, 0x413d39], ['S', 11.8, null, 4.4, 28.2, 0.3, 0xf3f1ec]], pictures: { farm: plate(360, 50, '#8a7650', [['Φαρμακείο', 0.55, 'round', 32, '#f3eee2']]) } }, [
  flats('S', 0.3, 9.4, 4.4, 2.95, 8, [[1.2, 2.2], [4.4, 2.2], [7.3, 1.5]], { edge: 0xf3f1ec, rail: 'bars', iron: 0xf0eeea, out: 1.7 }), flats('S', 9.4, 11.8, 4.4, 2.95, 8, [[9.9, 1.4]], { edge: 0xf3f1ec, iron: 0xf0eeea, out: 1 }), { boxes: [['S', 9.2, 9.6, 4.4, 28.2, 0, 1.7, 0xf3f1ec], ['S', 0, 0.4, 4.4, 28.2, 0, 1.7, 0xf3f1ec]] },
  shop('S', 1.3, 7.5, PHARMACY, 0x47474a, 'farm', 1), { boxes: [['S', 1.2, 7.6, 3.9, 4.35, 0, 0.3, 0x47474a]] }, shop('S', 8, 11.1, SMALL, 0x2a2a2b, null), way('S', 11.7, 13.4),
]);

// ---- the south side: pale blue bays and small round balconies over a marquee
const ICE = 0xaab4c0, CHALK = 0xd6d5cc, GB = 5.6, HB = 3.05;
const bay = (f, u0, u1, k0 = 0) => ({ plain: [], boxes: [[f, u0, u1, GB + HB * k0 + 0.6, GB + 7 * HB, 0, 0.9, ICE], ...up(7, (k) => [[f, u0, u1, GB + HB * k + 2.75, GB + HB * k + 2.95, 0.9, 1, 0xdfe1e2]]), ...[u0, (u0 + u1) / 2 - 0.95, (u0 + u1) / 2 + 0.83, u1 - 0.12].map((u) => [f, u, u + 0.12, GB + 0.8, GB + 7 * HB, 0.9, 0.98, 0xeceded])], panes: up(7, (k) => [[f, (u0 + u1) / 2 - 0.7, (u0 + u1) / 2 + 0.7, GB + HB * k + 0.9, GB + HB * k + 2.55, 0.95, BIG, OFFICE, 2, k + 1]]) });
const little = (f, u) => ({ panes: up(7, (k) => door(f, u - 0.65, GB + HB * k, 1.3, k + 1, 2.4).panes), rounds: up(6, (k) => [[f, u, 0, 1.05, GB + HB * (k + 1) - 0.25, GB + HB * (k + 1) + 0.08, 0xe9e8e1, -90, 90]]), boxes: [], rails: up(6, (k) => [[f, u - 0.95, u + 0.95, GB + HB * (k + 1) + 0.08, 0.85, 0.75, 'ornate', 0x23272e]]) });
const SHOPS = {
  cbd: [230, 64, (g, w, h) => { ground(g, w, h, '#22252a'), says(g, 'CBD', 46, 34, 70, 'round', 36, '#f2f4f2'), says(g, 'Store', 176, 34, 86, 'round', 34, '#f2f4f2'), (g.fillStyle = '#5b87a3'), g.beginPath(), g.arc(108, 32, 22, 0, 7), g.fill(), (g.fillStyle = '#c9d8df'), g.fillRect(105, 14, 6, 36), g.fillRect(90, 29, 36, 6); }],
  casio: plate(240, 64, '#1d1d1e', [['CASIO', 0.42, 'slab', 46, '#d9d8d2'], ['WATCH CENTER', 0.84, 'plain', 13, '#d9d8d2']]), blue: plate(220, 60, '#1e2f6e', [['ΠΙ & ΦΙ', 0.55, 'round', 30, '#dfe6ef']]), pandi: [80, 74, (g, w, h) => { ground(g, w, h, '#e9e7e2'), (g.fillStyle = '#1c1c1c'); for (const [x, y, q] of [[28, 14, 7], [52, 14, 7], [32, 26, 5], [48, 26, 5], [40, 34, 3]]) g.beginPath(), g.arc(x, y, q, 0, 7), g.fill(); says(g, 'PANDI', 40, 56, 70, 'thin', 20, '#1c1c1c'); }],
  chalk: plate(260, 56, '#d3cebf', [['Feggaropetra.gr', 0.55, 'slab', 24, '#55503f']]),
};
const nouveau = house({ name: 'egnatia-prasakaki nouveau', seed: 3411, levels: 8, gf: GB, fh: HB, paint: CHALK, frames: { W: { wall: 4 }, N: { wall: 5 } }, ring: [[11.5, 24.1, 0], [3.6, 35.1, 2], [-6.8, 27.8, 2], [-8.5, 30.3, 0], [-13.4, 26.9, 1], [-4, 13.6, 1]], storeys: { 4: [[16.27, 'blind']], 5: [[18.72, 'blind']] },
  plain: [['N', 0, null, -0.8, GB, 0, 0x6d6a65], ['W', 0, null, -0.8, GB, 0, 0xc9c5ba]], pictures: SHOPS, hedges: [['N', 5.4, 12.6, 1, 0.5]] }, [
  bay('N', 0.4, 5), little('N', 7.2), little('N', 10.6), bay('N', 12.8, 16.4), little('N', 17.6), little('W', 2), little('W', 5.4), bay('W', 7.6, 11.4), little('W', 13.8),
  { boxes: [['N', -1.4, 18.72, 4.6, 5.1, 0, 1.5, 0xc9c8c2], ['W', 0, 17.6, 4.6, 5.1, 0, 1.5, 0xc9c8c2], ['N', 0, 18.72, GB + 7 * HB, GB + 7 * HB + 0.4, 0, 1.2, 0xe3e2da], ['W', 0, 16.27, GB + 7 * HB, GB + 7 * HB + 0.4, 0, 1.2, 0xe3e2da]] },
  shop('N', 0.7, 3.7, SMALL, 0x77746e, null, 0, 3.3), shop('N', 3.9, 6.9, SMALL, 0x55534f, 'cbd', 0.9, 3.2), shop('N', 7, 10.3, SMALL, 0x2a2a2b, 'casio', 0.4, 3.2), shop('N', 10.5, 13.5, SMALL, 0x25418f, 'blue', 0.6, 3.2), shop('N', 13.8, 16.9, CLOTHES, 0x1b1b1c, null, 0.5, 3.2), shop('N', 17.1, 18.7, CLOTHES, 0xd3cebf, null, 0.5, 3.2), shop('W', 0.1, 1.8, CLOTHES, 0xd3cebf, null, 0.5, 3.2), shop('W', 2.2, 6.6, CLOTHES, 0xd3cebf, 'chalk', 0.5, 3.2), way('W', 10.7, 12.1),
  { boards: [['N', 14.8, 15.9, 3.25, 4.25, 0.16, 'pandi', 0.6]], boxes: [['W', 7, 9.6, -0.5, 3, 0, 0.05, 0x7b7a72], ['N', 13.8, 16.9, 3.2, 4.5, 0, 0.1, 0x1b1b1c]] },
]);
// ---- the old pink house with the attic of glass
const OLD = 0xcfa28d, GO = 4.9, HO = 3.9, tall = (f, u) => ({ panes: up(3, (k) => door(f, u - 0.6, GO + HO * k + 0.1, 1.2, k + 1, 2.7).panes), boxes: up(3, (k) => [[f, u - 0.75, u + 0.75, GO + HO * k + 2.85, GO + HO * k + 3.02, 0, 0.14, 0xe0c3b0], ...(k ? [[f, u - 1, u + 1, GO + HO * k - 0.18, GO + HO * k + 0.05, 0, 0.85, 0x8c8a88]] : [])]), rails: up(2, (k) => [[f, u - 1, u + 1, GO + HO * (k + 1) + 0.05, 0.95, 0.82, 'ornate', 0x33353a]]) });
const old = house({ name: 'egnatia-prasakaki old', seed: 9201, levels: 4, gf: GO, fh: HO, paint: OLD, worn: 0.35, frames: { E: { wall: 0 }, N: { wall: 3 } }, ring: [[-13.3, 7.6, 1], [-20.7, 18.3, 0], [-38.3, 6.2, 0], [-30.9, -4.5, 1]], storeys: { 0: [[13.01, 'blind']], 3: [[21.36, 'blind']] },
  plain: [['N', 0, null, -0.8, GO, 0, 0x4b4744], ['E', 0, null, -0.8, GO, 0, 0x4b4744]], pictures: {
  zande: plate(80, 90, '#dba566', [['ΖΑΝΔΕ', 0.42, 'thin', 21, '#6b4524']]), opap: plate(280, 60, '#1f8fc0', [['ΟΠΑΠ', 0.55, 'round', 36, '#f0f5f8']]), matchi: [300, 64, (g, w, h) => { ground(g, w, h, '#8fc0b2'), says(g, 'matchi', 160, 22, 120, 'round', 22, '#2f3f3a'), says(g, 'matchi', 160, 44, 120, 'round', 22, '#2f3f3a'), (g.fillStyle = '#f4f1e8'); for (const x of [230, 256]) g.beginPath(), g.ellipse(x, 34, 11, 14, 0, 0, 7), g.fill(); }],
  farm: plate(230, 56, '#0f6a4a', [['ΦΑΡΜΑΚΕΙΟ', 0.54, 'plain', 36, '#eef4f0']]), dasec: plate(240, 56, '#4a2f45', [['5àsec', 0.54, 'round', 38, '#f3eef0']]), } }, [
  ...[1.8, 5.4, 9, 12.4, 15.6, 19.4].map((u) => tall('N', u)), ...[2.2, 6.4, 10.6].map((u) => tall('E', u)),
  { panes: [['N', 0.6, 20.7, GO + 3 * HO + 0.6, GO + 3 * HO + 3, -1.1, BIG, OFFICE, 12, 4]], boxes: [['N', -0.9, 21.36, 4.1, 4.7, 0, 1.4, 0x56585c], ['E', 0, 13.9, 4.1, 4.7, 0, 1.4, 0x56585c], ['N', -0.4, 21.36, GO + 3 * HO - 0.2, GO + 3 * HO + 0.3, 0, 0.7, 0xd9b8a4], ['E', 0, 13.4, GO + 3 * HO - 0.2, GO + 3 * HO + 0.3, 0, 0.7, 0xd9b8a4], ['N', 0.4, 20.9, GO + 3 * HO + 0.3, GO + 3 * HO + 3.3, -9, -1.2, 0x5c6066], ['N', 0.2, 21.1, GO + 3 * HO + 3.3, GO + 3 * HO + 3.5, -9, -0.6, 0x44474c]] },
  shop('N', 1.4, 5.2, CLOTHES, 0x3c403e, null, 0.5, 3.1), shop('N', 5.4, 8.9, SMALL, 0x3c403e, 'opap', 0.8, 3.1), shop('N', 9.1, 13.2, CAFE, 0xc98270, 'matchi', 0.6, 3.1), shop('N', 13.6, 17, PHARMACY, 0x5b615f, 'farm', 1, 3.1), shop('N', 17.6, 21.2, SMALL, 0xd3d0ca, 'dasec', 0.7, 3.1), shop('E', 10.4, 12.8, CLOTHES, 0x3c403e, null, 0.5, 3.1),
  { boards: [['N', 2.6, 3.6, 3, 4.1, 0.5, 'zande', 0.6]], boxes: [['E', 7.3, 9.6, -0.5, 2.9, 0, 0.05, 0x4c4a47]] },
]);
export const PORTRAITS = { '23_26': { 6353: stone, 6396: slim, 6397: milk, 6398: ochre, 6399: curved, 3411: nouveau, 9201: old } };
