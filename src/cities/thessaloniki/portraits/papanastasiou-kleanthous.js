// Παπαναστασίου and Κλεάνθους, measured on panoramas of Thursday 22 October 2026 (mapillary 1538021838344775, 2135451027074492, 2321739338623312, 1686182643031949, 1653666789766458, 1838715320484247, 2495961870932868).
import { BIG, CAFE, CLOTHES, OFFICE, SMALL, entrance, ground, plate, says } from './draw.js';

const up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat(), all = (...ps) => { const o = {}; for (const p of ps) for (const [k, v] of Object.entries(p)) o[k] = [...(o[k] || []), ...v]; return o; };
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Storeys of flats from u0 to u1, each with a balcony out before it. at: the middles of the doors, blind: colour of the roller shutters, that hang at different heights. The game's own flats would throw dice for brick or stone. */
const flats = (f, u0, u1, n, y, fh, { out = 1.2, slab, rail = 'bars', iron, high = 0.9, at, blind = 0xd8d4c8, wide = 1.5, tall = 2.2, seed = 7, thick = 0.22 }) => { const r = dice(seed), F = (k) => y + fh * k; return {
  boxes: up(n, (k) => [[f, u0, u1, F(k) - thick, F(k), 0, out, slab], ...(rail === 'wall' ? [[f, u0, u1, F(k), F(k) + high, out - 0.12, out, iron], [f, u0, u0 + 0.1, F(k), F(k) + high, 0, out - 0.12, iron], [f, u1 - 0.1, u1, F(k), F(k) + high, 0, out - 0.12, iron]] : [[f, u0, u1, F(k) + high, F(k) + high + 0.05, out - 0.08, out - 0.02, iron], [f, u0, u0 + 0.04, F(k), F(k) + high, 0, out - 0.05, iron], [f, u1 - 0.04, u1, F(k), F(k) + high, 0, out - 0.05, iron]]),
    ...at.map((u) => [f, u - wide / 2, u + wide / 2, F(k) + tall - tall * (0.12 + 0.75 * r() ** 2), F(k) + tall + 0.05, 0.05, 0.1, blind])]),
  rails: rail === 'wall' ? [] : up(n, (k) => [[f, u0, u1, F(k), high, out - 0.05, rail, iron]]), panes: up(n, (k) => at.map((u) => [f, u - wide / 2, u + wide / 2, F(k) + 0.05, F(k) + tall, 0.04, BIG, 0, 1, k + 1])) }; };
/** A shop window with its frame, open and lit. */
const shop = (f, a, z, room, { n = 2, h = 2.9, low = 0.12, frame = 0x2b2c2e, o = 0.05, warm = [2.3, 2, 1.6] } = {}) => ({
  panes: [[f, a, z, low, h, o, BIG, room, n]], boxes: [[f, a - 0.08, a, -0.3, h + 0.08, o, o + 0.1, frame], [f, z, z + 0.08, -0.3, h + 0.08, o, o + 0.1, frame], [f, a, z, h, h + 0.08, o, o + 0.1, frame], [f, a, z, -0.3, low, o, o + 0.1, frame], ...up(n - 1, (k) => [[f, a + ((z - a) * (k + 1)) / n - 0.04, a + ((z - a) * (k + 1)) / n + 0.04, low, h, o, o + 0.08, frame]])],
  glows: [[f, (a + z) / 2, 1.2, 2.6, ...warm]] });
const AT = [1979, 2248];
/** A glass room on the pavement before a café: posts, panes down to a low wall, a band all round. o0 to o1 out of the wall. */
const room = (f, a, z, o, n, { col, band, y0 = 3.2, y1 = 4.5, low = 0.9, base = 0x9fb3a8 }) => ({
  panes: [[f, a, z, low, y0, o, BIG, CAFE, n]], boxes: [[f, a, z, y0, y1, 0, o + 0.14, band], [f, a, z, -0.6, low, 0, o, base], ...up(n + 1, (k) => { const u = a + ((z - a) * k) / n; return [[f, u - 0.11, u + 0.11, -0.6, y0, o - 0.16, o + 0.1, col]]; }), [f, a, z, low - 0.05, low + 0.05, o - 0.1, o + 0.07, col]],
  glows: up(Math.ceil(n / 2), (k) => [[f, a + ((z - a) * (k + 0.5)) / Math.ceil(n / 2), o + 0.8, 2.8, 2.3, 1.9, 1.3]]),
});

// ---- the cream house with round terracotta balconies, and mikel in a glass room before it
const KREM = 0xece2c9, TERRA = 0xdf9672, N0 = 4.9, N1 = 3, nk = (k) => N0 + N1 * k;
const half = (f, u, r, ks, h = 0.95) => ({ rounds: ks.map((k) => [f, u, 0, r, nk(k) - 0.3, nk(k) + h, TERRA, -90, 90]) });
const mikel = {
  name: 'papanastasiou-kleanthous mikel', at: AT, seed: 18678, levels: 7, gf: N0, fh: N1, back: 0, first: 9, paint: KREM,
  ring: [[4.3, -40.2, 0], [16.7, -44.1, 2], [18.6, -38.1, 2], [26.3, -40.6, 0], [29, -31.8, 1], [19.4, -26.4, 1], [9.6, -23.1, 1]], frames: { T: { wall: 4 }, S: { wall: 5 }, W: { wall: 6 } }, storeys: { 4: [[11.01, 'blind']], 5: [[10.34, 'blind']], 6: [[17.9, 'blind']] },
  plain: ['W', 'S', 'T'].map((f) => [f, 0, null, -0.8, N0, 0, 0xcfc6b0]),
  ...all(room('W', 0, 20, 2.6, 6, { col: 0x5f5850, band: 0x6d665c }), room('S', -2.4, 10.4, 2.6, 4, { col: 0x5f5850, band: 0x6d665c }), shop('T', 1.2, 6, CAFE, { n: 3, h: 3 }), entrance('T', 7.4, 9.4, 2.8, { wood: 0x6a4a34 }), half('W', 10.4, 1.3, [4, 5]), half('W', 12.9, 1.2, [4, 5]), half('W', 16.6, 1.45, [2, 3, 4, 5]), half('S', 1.7, 1.6, [2, 3, 4, 5]), {
    panes: up(6, (k) => [...[2.6, 7.2, 11, 15].map((u) => ['W', u - 0.85, u + 0.85, nk(k) + 0.1, nk(k) + 2.25, 0.05, BIG, 0, 1, k + 1]), ...[1.8, 5, 8.4].map((u) => ['S', u - 0.85, u + 0.85, nk(k) + 0.1, nk(k) + 2.25, 0.05, BIG, 0, 1, k + 1]), ...[2, 5.4, 8.8].map((u) => ['T', u - 0.85, u + 0.85, nk(k) + 0.1, nk(k) + 2.25, 0.05, BIG, 0, 1, k + 1])]),
    boxes: [
      ...up(5, (k) => [['W', 0.8, 4.7, nk(k + 1) - 0.25, nk(k + 1) + (k > 1 ? 0.9 : 0.35), 0, 1.5, k > 1 ? TERRA : KREM], ['W', 5.9, k > 2 ? 9 : 14.6, nk(k + 1) - 0.25, nk(k + 1) + 0.35, 0, 1.4, KREM], ['S', k ? 3.6 : 0, 10.2, nk(k + 1) - 0.25, nk(k + 1) + 0.4, 0, 1.4, KREM], ['T', 0.2, 10.8, nk(k + 1) - 0.25, nk(k + 1) + 0.4, 0, 1.3, KREM]]),
      ['W', 0.8, 14.6, N0 + 0.1, N0 + 0.9, 0, 1.2, KREM], ['W', 14.6, 18.9, nk(1) - 0.3, nk(1) + 0.85, 0, 1.45, KREM], ['S', -0.9, 3.4, nk(1) - 0.3, nk(1) + 0.85, 0, 1.45, KREM], ['W', 0, 18, 22.7, 23.2, -0.4, 1, KREM], ['S', 0, 10.3, 22.7, 23.2, -0.4, 1, KREM], ['S', 5, 9, 23.2, 24.1, -0.3, 0, TERRA],
      ['W', 5.1, 5.4, 4.9, 22.6, 0, 0.1, 0xdccfae], ['W', 7.8, 10.4, 5.1, 5.16, 1.3, 2.5, 0x5b3a2a], ...up(4, (k) => [['W', 0.6, 5, 4.6 + 0.28 * k, 4.68 + 0.28 * k, 1.5, 1.6, 0x5b3a2a]]),
    ],
    rounds: [['S', 0.1, 0.35, 0.3, 4.5, 22.7, 0xb8423c]],
    rails: [...up(5, (k) => [['W', 5.9, k > 2 ? 9 : 14.6, nk(k + 1) + 0.35, 0.55, 1.36, 'bars', 0xa4503c], ['S', k ? 3.6 : 0, 10.2, nk(k + 1) + 0.4, 0.5, 1.36, 'bars', 0xa4503c], ['T', 0.2, 10.8, nk(k + 1) + 0.4, 0.5, 1.26, 'bars', 0xa4503c]])],
    cloths: [['W', 5.8, 11, nk(1) - 0.35, 2, 0.7, 0xd59a45], ['W', 11.4, 17.6, nk(1) - 0.35, 2, 0.7, 0xd59a45], ['S', 0, 9.6, nk(1) - 0.35, 2, 0.7, 0xd59a45]],
    boards: [['W', 5.8, 13.4, 3.25, 4.6, 2.86, 'name', 0.7], ['S', 5, 10, 3.35, 4.4, 2.86, 'name', 0.7]],
  }),
  pictures: { name: [560, 100, (g, w, h) => {
    ground(g, w, h, '#6d665c'), (g.fillStyle = '#c8232b'), g.beginPath(), g.arc(52, 50, 48, 0, 7), g.fill(), (g.fillStyle = '#f2efe9'), g.beginPath(), g.arc(52, 50, 33, 0, 7), g.fill(), (g.fillStyle = '#2a2626'), g.beginPath(), g.ellipse(52, 40, 15, 13, 0, 0, 7), g.fill(), (g.fillStyle = '#e9d6c4'), g.beginPath(), g.ellipse(52, 50, 12, 14, 0, 0, 7), g.fill(), (g.fillStyle = '#2a2626'), g.fillRect(41, 45, 22, 4), g.fillRect(45, 58, 14, 4), g.fillRect(34, 68, 36, 12);
    says(g, 'mikel', 212, 53, 200, 'brush', 88, '#1c1a19'), says(g, 'mikel', 209, 50, 200, 'brush', 88, '#f2b81f'), says(g, 'coffee', 430, 54, 220, 'soft', 66, '#1c1a19'), says(g, 'coffee', 427, 51, 220, 'soft', 66, '#f1ede6');
  }] },
};

// ---- Plaisir in black at the corner, under grey balconies with green awnings
const Q0 = 5, Q1 = 2.95, INK = 0x232426, GREEN = 0x2f7059, SMOG = 0xcfccc2;
const plaisir = {
  name: 'papanastasiou-kleanthous plaisir', at: AT, seed: 8553, levels: 5, gf: Q0, fh: Q1, back: 0, first: 9, paint: 0xb9b6a8, worn: 0.25,
  ring: [[42.5, -6, 2], [46.1, 6, 2], [36.5, 9.8, 2], [37.2, 12, 0], [22.5, 17.9, 1], [19.4, 6.3, 1]], frames: { W: { wall: 4 }, N: { wall: 5 } }, storeys: { 4: [[12.01, 'blind']], 5: [[26.17, 'blind']] },
  plain: ['W', 'N'].map((f) => [f, 0, null, -0.8, Q0, 0, INK]),
  ...all(room('N', 13, 28.2, 2.2, 5, { col: INK, band: INK, y0: 3, y1: 4.9, low: 0.8, base: 0x2b2d2e }), room('W', -2.1, 10.4, 2.2, 5, { col: INK, band: INK, y0: 3, y1: 4.9, low: 0.8, base: 0x2b2d2e }), shop('N', 0.8, 5.4, CAFE, { n: 3, h: 3 }), shop('N', 6, 12, CAFE, { n: 4, h: 3 }), {
    panes: up(4, (k) => [...[2, 5.2, 8.4, 11.6, 14.8, 18, 21.2, 24.4].map((u) => ['N', u - 0.85, u + 0.85, Q0 + Q1 * k + 0.1, Q0 + Q1 * k + 2.2, 0.05, BIG, 0, 1, k + 1]), ...[2, 5.6, 9.4].map((u) => ['W', u - 0.85, u + 0.85, Q0 + Q1 * k + 0.1, Q0 + Q1 * k + 2.2, 0.05, BIG, 0, 1, k + 1])]),
    boxes: [['N', 0, 13, 3, 4.9, 0, 0.5, INK], ...up(4, (k) => [3.6, 10, 16.4, 22.8].map((u) => ['N', u - 0.4, u + 0.4, Q0 + Q1 * k, Q0 + Q1 * k + 2.6, 0, 0.5, 0xc7c4b8])),
      ...up(9, (k) => [['N', 1.4 + 3 * k, 1.5 + 3 * k, 17.6, 19.3, 0.6, 0.72, 0xe4e4e0], ['N', 1.4 + 3 * k, 1.52 + 3 * k, 19.2, 19.35, -3, 1.2, 0xe4e4e0]]), ['N', 0.4, 26.4, 19.05, 19.2, 0.6, 0.74, 0xe4e4e0], ['N', 0.4, 26.4, 19.05, 19.2, -1.6, -1.46, 0xe4e4e0], ['W', 10.6, 12, -0.6, 4.4, 0, 0.3, 0xb8b2a4]],
    sweeps: up(5, (k) => [{ path: [['N', 0.2], ['N'], ['W', 10.4]], col: SMOG, profile: [[0, Q0 + Q1 * k - 0.3], [1.5, Q0 + Q1 * k - 0.3], [1.5, Q0 + Q1 * k + 0.1], [0, Q0 + Q1 * k + 0.1]] }]),
    rails: up(5, (k) => [['N', 0.2, 27.6, Q0 + Q1 * k + 0.1, 0.9, 1.43, 'bars', 0xe6e6e2], ['W', -1.4, 10.4, Q0 + Q1 * k + 0.1, 0.9, 1.43, 'bars', 0xe6e6e2]]),
    cloths: [[2, 'N', 1, 9], [2, 'N', 14, 24], [3, 'N', 4, 13], [3, 'N', 13.4, 25], [4, 'N', 1, 12], [4, 'N', 12.6, 26], [4, 'W', 0.4, 9.6], [2, 'W', 4.6, 9.8]].map(([k, f, a, z]) => [f, a, z, Q0 + Q1 * k - 0.34, 1.8, 0.6, GREEN]),
    boards: [['W', 1.2, 5.6, 3.15, 4.75, 2.38, 'plaisir', 0.6], ['N', 21.6, 26, 3.15, 4.75, 2.38, 'plaisir', 0.6], ['W', 9.2, 10.4, 3.1, 4.3, 2.38, 'small', 0.5], ['W', 9.4, 10.2, 1.9, 2.8, 2.42, 'illy', 0.6]],
  }),
  pictures: {
    plaisir: [340, 124, (g, w, h) => { ground(g, w, h, '#232426'), says(g, 'Plaisir', w / 2, h * 0.44, 250, 'lady', 92, '#d8c08a'), (g.fillStyle = '#a99a74'); for (let x = 96; x < 250; x += 13) g.fillRect(x, 106, 8, 5); }],
    small: plate(110, 110, '#232426', [['Plaisir', 0.5, 'lady', 44, '#d8c08a']]), illy: [80, 90, (g, w, h) => { ground(g, w, h, '#d3202a'), says(g, 'illy', w / 2, h * 0.5, 62, 'soft', 46, '#f6efec', 700); }],
  },
};

// ---- House & Travel, the passage and GROWTH, under a long concrete canopy
const flatsOf = (seed, band, cloth) => ({ band, cloth, seed }), R0 = 5.3, R1 = 3;
const terraces = (f, a, z, n, { band, cloth, seed }) => { const r = dice(seed), at = up(Math.round((z - a) / 3.2), (k) => [a + 1.6 + ((z - a - 3.2) * k) / (Math.round((z - a) / 3.2) - 1)]); return all(flats(f, a, z, n, R0, R1, { out: 1.45, slab: band, iron: 0xe9e6dd, at, blind: 0xe5dcc6, seed, thick: 0.45 }), { cloths: up(n - 1, (k) => (r() < 0.75 ? [[f, a + 0.3, z - 0.3 - (r() < 0.4 ? (z - a) / 2 : 0), R0 + R1 * (k + 1) - 0.5, 1.75, 0.7, cloth]] : [])) }); };
const travel = {
  name: 'papanastasiou-kleanthous travel', at: AT, seed: 4523, levels: 6, gf: R0, fh: R1, back: 0, first: 9, paint: 0xe0d5b6,
  ring: [[28.4, 41.3, 1], [22.5, 17.9, 0], [37.2, 12, 2], [37.9, 14.2, 2], [44.5, 12.6, 2], [50.3, 34.2, 0]], frames: { W: { wall: 0 } }, storeys: { 0: [[1.2, 'blind'], [22.4, 'blind'], [24.13, 'blind', { tint: 0xd2573a }]] },
  plain: [['W', 0, null, -0.8, R0, 0, 0xb5ad9d], ['W', 14.9, 23.8, -0.8, 4.9, 0.02, INK]],
  ...all(terraces('W', 1.2, 11.6, 5, flatsOf(7, 0xe5d8b4, 0xd9623f)), terraces('W', 12.2, 22.2, 5, flatsOf(43, 0xe5d8b4, 0xd9623f)), shop('W', 0.9, 3, SMALL, { n: 1, h: 2.7, low: 0.2 }), shop('W', 3.4, 5.5, SMALL, { n: 1, h: 2.7, low: 0.2 }), shop('W', 5.9, 8, SMALL, { n: 1, h: 2.7, low: 0.06 }), shop('W', 8.4, 10.3, SMALL, { n: 1, h: 2.7, low: 0.2 }), shop('W', 15.4, 18.4, CLOTHES, { n: 2, h: 3 }), shop('W', 20.2, 23.4, CLOTHES, { n: 2, h: 3 }), entrance('W', 11.6, 14.1, 3, { wood: 0x6b4128, jamb: 0x6f6b62, leaves: 3 }), entrance('W', 18.7, 19.9, 2.8, { wood: 0x1c1d1e, jamb: null, leaves: 1, glass: 0.05, light: 0 }), {
    panes: [['W', 0.7, 10.6, 3.55, 4.75, 0.05, BIG, OFFICE, 9], ['W', 11.4, 14.5, 3.7, 4.7, 0.05, BIG, OFFICE, 3]],
    boxes: [['W', 0, 24.13, 5, R0, 0, 1.9, 0xd8d0be], ...[0.7, 3.2, 5.7, 8.2, 10.5].map((u) => ['W', u - 0.18, u + 0.18, -0.6, 2.85, 0.02, 0.24, 0x2c50a0]), ['W', 14.8, 15.1, -0.6, 4.9, 0, 0.25, INK], ['W', 23.6, 23.9, -0.6, 4.9, 0, 0.25, INK], ...up(5, (k) => [['W', 0, 1.1, R0 + R1 * k + 2.75, R0 + R1 * k + 3, 0, 0.1, 0xcfc3a2]]), ['W', 10.9, 11.4, -0.6, 5, 0, 0.3, 0x8f897e], ['W', 14.2, 14.7, -0.6, 5, 0, 0.3, 0x8f897e]],
    boards: [['W', 1.8, 9.4, 3.6, 4.85, 0.3, 'letters', 0.55], ['W', 0.4, 10.8, 2.9, 3.45, 0.26, 'stripe', 0.4], ['W', 15.3, 23.5, 3.25, 4.7, 0.12, 'growth', 0.45]],
  }),
  pictures: {
    letters: [560, 92, (g, w, h) => { ground(g, w, h, '#6b655a'), (g.fillStyle = '#c9c3b2'); for (let x = 0; x < w; x += 46) g.fillRect(x, 0, 6, h); says(g, 'House', 138, 48, 256, 'round', 84, '#e2673a', 800), says(g, '&', 288, 48, 50, 'round', 78, '#3a74bd', 800), says(g, 'Travel', 428, 48, 246, 'round', 84, '#3a86cc', 800); }],
    stripe: [560, 32, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, 0); f.addColorStop(0, '#e2673a'), f.addColorStop(0.5, '#c8604a'), f.addColorStop(0.75, '#3f6db5'), f.addColorStop(1, '#2c50a0'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#e2572e'), g.fillRect(456, 3, 92, 26), says(g, 'OUTLET', 502, 17, 80, 'plain', 20, '#f7f2ec', 800); }],
    growth: [460, 82, (g, w, h) => { ground(g, w, h, '#232426'), says(g, 'GROWTH', w * 0.5, 30, 180, 'wide', 40, '#eceeef', 800), (g.fillStyle = '#b9bbbd'); for (let x = 160; x < 300; x += 12) g.fillRect(x, 53, 8, 3); (g.fillStyle = '#eceeef'), g.beginPath(), g.arc(w * 0.5, 70, 10, 0, 7), g.fill(); }],
  },
};

// ---- TIAN YI, its goods out on the pavement
const wares = (s) => [300, 110, (g, w, h) => { ground(g, w, h, '#3a3431'); const r = dice(s); for (let y = 0; y < 5; y++) for (let x = 0; x < 24; x++) (g.fillStyle = ['#c8483a', '#e0b84a', '#4a7fa8', '#d9d4c8', '#7a4a8a', '#5d8a4c', '#d98ba0', '#8a5a3a'][Math.floor(8 * r())]), g.fillRect(4 + x * 12.3, 6 + y * 21, 6 + 5 * r(), 9 + 7 * r()); (g.fillStyle = '#b9b6ae'); for (let y = 0; y < 5; y++) g.fillRect(0, 23 + y * 21, w, 2); }];
const tian = {
  name: 'papanastasiou-kleanthous tian', at: AT, seed: 4522, levels: 6, gf: R0, fh: R1, back: 0, first: 9, paint: 0xe2e0d4,
  ring: [[50.3, 34.2, 2], [55.9, 55.5, 2], [46.2, 58.7, 2], [46.8, 61.1, 0], [34.9, 65, 1], [28.4, 41.3, 0]], frames: { W: { wall: 4 } }, storeys: { 4: [[24.58, 'blind']] },
  plain: [['W', 0, null, -0.8, R0, 0, 0xa9a294]],
  ...all(terraces('W', 0.8, 11.6, 5, flatsOf(71, 0xa9cbd0, 0xdedace)), terraces('W', 12.4, 23.8, 5, flatsOf(19, 0xa9cbd0, 0xc9714a)), shop('W', 1, 8, CLOTHES, { n: 4, h: 3 }), shop('W', 10.8, 17, CLOTHES, { n: 3, h: 3 }), shop('W', 18, 23.6, SMALL, { n: 3, h: 3 }), entrance('W', 8.6, 10.2, 2.9, { wood: 0x5a4636 }), {
    boxes: [['W', 0, 24.58, 5, R0, 0, 1.9, 0xd8d0be], ['W', 0.4, 0.9, -0.6, 4.8, 0, 0.3, 0xb8392b], ...[[1.2, 3.4], [3.8, 6], [6.3, 7.8], [11.2, 13.8], [14.2, 16.6]].flatMap(([a, z]) => [['W', a, z, -0.3, 1.15, 1, 1.7, 0x6d655c]])],
    cloths: [['W', 11, 17, 3.2, 1.9, 0.5, 0xd9d8cf], ['W', 18, 23.8, 3.2, 1.7, 0.6, 0xa03a2e]],
    boards: [['W', 0.95, 8.1, 3.1, 4.75, 0.14, 'name', 0.45], ['W', 10.8, 17, 3.3, 4.6, 0.14, 'heads', 0.35], ['W', 1.2, 3.4, 0, 1.15, 1.72, 'w1', 0.1], ['W', 3.8, 6, 0, 1.15, 1.72, 'w2', 0.1], ['W', 6.3, 7.8, 0, 1.15, 1.72, 'w1', 0.1], ['W', 11.2, 13.8, 0, 1.15, 1.72, 'w2', 0.1], ['W', 14.2, 16.6, 0, 1.15, 1.72, 'w1', 0.1]],
  }),
  pictures: {
    name: [600, 138, (g, w, h) => { ground(g, w, h, '#b8392b'), (g.fillStyle = '#e6d9b8'), g.fillRect(14, 18, 330, 100); const r = dice(6); for (let k = 0; k < 13; k++) { const x = 34 + k * 24; (g.fillStyle = ['#c8483a', '#2e4a6b', '#d9a03a', '#4c7a56', '#5a3a4c'][Math.floor(5 * r())]), g.beginPath(), g.moveTo(x, 44), g.lineTo(x + 13, 82), g.lineTo(x - 11, 82), g.fill(), (g.fillStyle = '#6a4434'), g.beginPath(), g.arc(x, 38, 6, 0, 7), g.fill(), g.fillRect(x - 5, 82, 3, 28), g.fillRect(x + 3, 82, 3, 28); } says(g, 'TIAN YI', 472, 70, 220, 'slab', 74, '#f3ead6'); }],
    heads: [420, 88, (g, w, h) => { ground(g, w, h, '#b8392b'), (g.fillStyle = '#e2d0a8'), g.fillRect(10, 10, w - 20, h - 20); const r = dice(12); for (let k = 0; k < 15; k++) (g.fillStyle = ['#5a3626', '#8a4a2e', '#2f2622'][Math.floor(3 * r())]), g.beginPath(), g.ellipse(36 + k * 25, 44 + 8 * r(), 9, 20, r() - 0.5, 0, 7), g.fill(); }], w1: wares(3), w2: wares(57),
  },
};

// ---- the office tower of the pet shop: apricot piers, blue-grey bands, dark glass in rows
const PIER = 0xe5c79e, BLUE = 0x86a5a6, V0 = 5.7, V1 = 2.62, vk = (k) => V0 + V1 * k;
const dusk = (s) => [260, 64, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h), r = dice(s); f.addColorStop(0, '#5a6a76'), f.addColorStop(0.6, '#2d363d'), f.addColorStop(1, '#20272c'), (g.fillStyle = f), g.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) (g.fillStyle = `rgba(150,170,185,${0.25 * r()})`), g.fillRect(k * 65, 0, 65, h * (0.3 + 0.7 * r())); (g.fillStyle = '#1c2226'); for (let k = 0; k <= 4; k++) g.fillRect(k * 65 - 2, 0, 4, h); }];
/** Seven storeys of one bay: the dark glass, the band under it. */
const bay = (f, a, z, s) => ({ boards: up(7, (k) => [[f, a, z, vk(k) + 0.95, vk(k) + 2.5, 0.06, (k + s) % 2 ? 'dusk' : 'dawn', (k + s) % 4 ? 0 : 0.06]]), boxes: up(7, (k) => [[f, a, z, vk(k), vk(k) + 0.95, 0, 0.3, k === 1 ? 0xd9dcdc : BLUE]]), panes: [[f, a + 0.2, a + (z - a) / 2, vk((2 * s) % 7) + 1, vk((2 * s) % 7) + 2.45, 0.09, BIG, OFFICE, 2, 3]] });
const pets = {
  name: 'papanastasiou-kleanthous pets', at: AT, seed: 626, levels: 8, gf: V0, fh: V1, back: 0, first: 9, paint: 0xd9c4a2,
  ring: [[-2.2, 20, 1], [1.9, 33.5, 2], [-11.2, 37.9, 0], [-15.6, 25.8, 1]], frames: { E: { wall: 0 }, N: { wall: 3 } }, storeys: { 0: [[14.11, 'blind']], 3: [[14.6, 'blind']] },
  plain: [['E', 0, null, -0.8, V0, 0, 0xd7c3a0], ['N', 0, null, -0.8, V0, 0, 0xd7c3a0]],
  ...all(bay('E', 0.8, 6.7, 1), bay('E', 7.4, 13.4, 2), bay('N', 0.8, 6, 3), bay('N', 6.7, 9.6, 4), bay('N', 10.3, 13.8, 1), shop('E', 4, 8.6, SMALL, { n: 3, h: 2.6, frame: 0xd9d4c6 }), shop('E', 8.9, 13.7, SMALL, { n: 3, h: 2.6, frame: 0xd9d4c6 }), shop('N', 0.4, 3.2, SMALL, { n: 1, h: 2.8, frame: 0xd9d4c6 }), shop('N', 3.5, 6.2, SMALL, { n: 1, h: 2.8, frame: 0xd9d4c6 }), entrance('E', 1.1, 2.8, 2.7, { wood: 0x5b4a3a, jamb: 0xe5dcc6 }), {
    boxes: [...[['E', 0], ['E', 6.7], ['E', 13.4], ['N', 0], ['N', 6], ['N', 9.6], ['N', 13.8]].map(([f, u]) => [f, u, u + 0.72, V0, vk(7) + 0.5, 0, 0.42, PIER]), ['E', 0, 14.11, vk(7), vk(7) + 0.5, -0.3, 0.42, PIER], ['N', 0, 14.6, vk(7), vk(7) + 0.5, -0.3, 0.42, PIER], ['E', 2.6, 4.6, vk(7) + 0.5, vk(7) + 0.85, -0.3, 0.42, PIER], ['E', 9.4, 11.4, vk(7) + 0.5, vk(7) + 0.85, -0.3, 0.42, PIER], ['N', 2.4, 4.4, vk(7) + 0.5, vk(7) + 0.85, -0.3, 0.42, PIER],
      ['E', 2.6, 14.9, 5.2, 5.55, 0, 1.9, 0xe9e6dc], ['N', -1.9, 14.6, 5.2, 5.55, 0, 1.9, 0xe9e6dc], ['N', 7, 8, 3.4, 4, 0.02, 0.5, 0xdad7ce], ['N', 8.3, 9.3, 3.4, 4, 0.02, 0.5, 0xdad7ce], ['E', 3.55, 3.85, -0.6, 5.2, 0, 0.3, PIER]],
    cloths: [['E', 3.3, 14.2, 3, 2.1, 0.6, 0xd9cfb4]],
    boards: [['E', 4, 13.7, 3.1, 5.1, 0.08, 'friends', 0.45], ['N', 0.3, 6.3, 3.1, 5.1, 0.08, 'quiko', 0.45], ['N', 3.6, 6.1, 0.2, 2.7, 0.12, 'dog', 0.2], ['N', 10.4, 13.4, 0.6, 2.9, 0.05, 'pet', 0.1]],
  }),
  pictures: {
    dusk: dusk(4), dawn: dusk(15),
    friends: [660, 136, (g, w, h) => {
      ground(g, w, h, '#efc51f'), (g.fillStyle = '#5f4a35'), g.fillRect(0, 0, 108, 62), g.fillRect(560, 0, 100, 62), (g.fillStyle = '#d9b98a'), g.beginPath(), g.ellipse(52, 36, 26, 16, 0, 0, 7), g.ellipse(612, 36, 24, 15, 0, 0, 7), g.fill(), says(g, 'Friends', 232, 34, 200, 'round', 54, '#4d7a2c', 800), says(g, 'by', 356, 40, 24, 'plain', 17, '#5a4312'), says(g, 'Quiko Mega Pet', 462, 38, 176, 'soft', 27, '#c5402c', 700);
      (g.fillStyle = '#8fc4d9'), g.fillRect(0, 66, w, 70), (g.fillStyle = '#69a04a'), g.beginPath(), g.ellipse(w / 2, 140, w * 0.6, 26, 0, 0, 7), g.fill(); for (const [x, c, r] of [[70, '#3f7a3a', 14], [190, '#8a7360', 24], [330, '#6f5a4c', 27], [440, '#d9c4a0', 25], [560, '#2f86b8', 12], [588, '#e0b83a', 12], [616, '#4c9a4a', 12]]) (g.fillStyle = c), g.beginPath(), g.ellipse(x, 106, r * 1.3, r, 0, 0, 7), g.arc(x + r, 92, r * 0.6, 0, 7), g.fill();
      (g.fillStyle = '#c9c4b6'); for (let x = 0; x <= w; x += 110) g.fillRect(x - 3, 0, 6, h); g.fillRect(0, 62, w, 5);
    }],
    quiko: [420, 140, (g, w, h) => { ground(g, w, h, '#efc51f'), says(g, 'Quiko Mega Pet', w / 2, 42, 380, 'soft', 50, '#c5402c', 700), (g.fillStyle = '#e9e4d2'), g.fillRect(0, 82, w, 58); for (const [x, c] of [[40, '#7a5a42'], [120, '#3f8ab8'], [200, '#c98a4a'], [280, '#5a8a4c'], [360, '#8a6a5a']]) (g.fillStyle = c), g.beginPath(), g.ellipse(x, 112, 24, 15, 0, 0, 7), g.fill(); }],
    dog: [170, 170, (g, w, h) => { ground(g, w, h, '#a9c4b0'), (g.fillStyle = '#3a4a3c'), g.beginPath(), g.ellipse(92, 118, 46, 56, 0, 0, 7), g.fill(), g.beginPath(), g.arc(78, 58, 32, 0, 7), g.fill(), (g.fillStyle = '#6fa04a'), g.fillRect(0, 150, w, 20); }],
    pet: [200, 150, (g, w, h) => { ground(g, w, h, '#a9c2cf'), (g.fillStyle = '#7fa65a'), g.fillRect(0, 100, w, 50), (g.fillStyle = '#4a3f3a'), g.beginPath(), g.ellipse(104, 92, 38, 28, 0, 0, 7), g.arc(74, 62, 24, 0, 7), g.fill(), (g.fillStyle = '#d9c4a8'), g.beginPath(), g.ellipse(68, 70, 12, 9, 0, 0, 7), g.fill(); }],
  },
};

// ---- bowling and billiards behind a wall of upright concrete tiles, a black pergola with plants before it
const tiles = [560, 210, (g, w, h) => {
  ground(g, w, h, '#b9b3a3'); const r = dice(88), n = 15, t = w / n;
  for (let x = 0; x < n; x++) for (let y = -1; y < 3; y++) { const q = 0.92 + 0.12 * r(), y0 = y * 84 + (x % 2 ? 38 : 0); (g.fillStyle = 'rgba(60,52,40,.55)'), g.fillRect(x * t + 4, y0 + 5, t - 3, 80), (g.fillStyle = `rgb(${[221, 214, 196].map((c) => Math.round(c * q))})`), g.fillRect(x * t + 1, y0, t - 5, 78); }
  (g.fillStyle = 'rgba(70,60,46,.22)'); for (let k = 0; k < 22; k++) g.fillRect(w * r(), h * r() * 0.6, 3 + 6 * r(), h * 0.5 * r());
}];
const bowling = {
  name: 'papanastasiou-kleanthous bowling', at: AT, seed: 1178, levels: 3, gf: 5.3, fh: 3.4, back: 0, first: 9, paint: 0xcfc8b6, worn: 0.45,
  ring: [[0.8, 34.6, 1], [5.4, 49.4, 2], [-7.2, 53.3, 2], [-6.5, 55.7, 2], [-18.6, 59.4, 2], [-23.7, 43.3, 2], [-14.7, 40.5, 2], [-15, 39.5, 0]], frames: { E: { wall: 0 } }, storeys: { 0: [[15.5, 'blind']] },
  plain: [['E', 0, null, -0.8, 5.3, 0, 0x3a3835]],
  ...all(shop('E', 0.6, 5, CAFE, { n: 3, h: 3 }), shop('E', 5.4, 10, CAFE, { n: 3, h: 3 }), shop('E', 10.4, 12.8, CAFE, { n: 2, h: 3 }), {
    boxes: [['E', 13.1, 15.3, -0.6, 3.4, 0, 0.2, 0xd6d2c6], ['E', 13.2, 15.2, 1.5, 1.55, 0.2, 0.22, 0xa9a498], ['E', 0, 15.5, 4.2, 4.35, 0, 1.2, 0x8d8a82], ['E', 0, 15.5, 4.35, 5.75, 0, 0.08, 0xc4bba6],
      ['E', 0.1, 13, 3.75, 4.05, 0, 3.4, 0x222325], ...[0.2, 3.4, 6.5, 9.6, 12.8].map((u) => ['E', u - 0.07, u + 0.07, -0.6, 3.75, 3.2, 3.36, 0x222325]), ['E', 0.2, 12.8, 0.75, 0.85, 3.24, 3.32, 0x222325], ['E', 0.1, 13, 3.4, 3.5, 3.3, 3.42, 0xc9c8c2],
      ['E', 0, 15.5, 11.8, 12.4, -0.3, 0.25, 0xc9c2b0], ['E', 14, 15.4, 8, 9, 0, 1, 0xb9b2a0], ['E', 0, 1.6, 7.4, 8.3, 0, 1, 0xb9b2a0]],
    rails: [['E', 0, 15.5, 12.4, 0.8, 0, 'bars', 0x8f8c84]], hedges: [['E', 0.8, 12.4, 2.7, 1.2]],
    boards: [['E', 1.4, 14, 6.4, 11.2, 0.1, 'tiles'], ['E', 1.6, 5.4, 4.5, 5.65, 0.16, 'bowl', 0.5], ['E', 6.6, 10.4, 4.5, 5.65, 0.16, 'cafe', 0.5], ['E', 11.4, 15.2, 4.5, 5.65, 0.16, 'bill', 0.5]],
  }),
  pictures: {
    tiles, ...Object.fromEntries([['bowl', 'Bowling'], ['bill', 'Billiards']].map(([k, t]) => [k, [300, 90, (g, w, h) => { ground(g, w, h, '#c4bba6'), says(g, t, w / 2 + 2, h * 0.5 + 3, 284, 'round', 72, '#6d1f1b', 800), says(g, t, w / 2, h * 0.5, 284, 'round', 72, '#cf3a33', 800); }]])),
    // the rest of the name is written so that nobody can read it for certain
    cafe: [300, 90, (g, w, h) => { ground(g, w, h, '#c4bba6'), says(g, 'CAFE', 100, 50, 130, 'didot', 46, '#b2352f'), (g.strokeStyle = '#b2352f'), (g.lineWidth = 6), g.beginPath(), g.moveTo(48, 18), g.quadraticCurveTo(8, 34, 30, 74), g.moveTo(160, 24), g.lineTo(204, 22), g.lineTo(176, 82), g.stroke(), (g.lineWidth = 5), g.beginPath(); for (const x of [208, 230, 252, 272]) g.moveTo(x, 34), g.quadraticCurveTo(x + 4, 74, x + 13, 60); g.stroke(); }],
  },
  street: [['bush', 'E', 2.2, 4, 0.7], ['bush', 'E', 6, 4, 0.8], ['bush', 'E', 10, 4, 0.7]],
};

// ---- the house after it, and the grey clinic-like one round the corner
const next = {
  name: 'papanastasiou-kleanthous next', at: AT, seed: 1179, levels: 4, gf: 4.6, fh: 3.1, back: 0, first: 9, paint: 0xc3bfb4, worn: 0.4,
  ring: [[5, 50.6, 1], [11.6, 69.5, 2], [-1.7, 74, 2], [-4.5, 65.9, 2], [-2.3, 65.1, 2], [-2.7, 63.9, 2], [-11.5, 66.9, 2], [-13.8, 60.2, 2], [-5.1, 57.2, 2], [-6.1, 54.4, 2]], frames: { E: { wall: 0 } }, storeys: { 0: [[20.02, 'blind']] },
  plain: [['E', 0, null, -0.8, 4.6, 0, 0x8d877c, 0.4]],
  ...all(flats('E', 0.4, 9.4, 3, 4.6, 3.1, { out: 1.4, slab: 0xc9c5ba, iron: 0x5f605e, at: [2, 5, 8], blind: 0xd9d2c0, seed: 33 }), flats('E', 10.2, 19.6, 3, 4.6, 3.1, { out: 1.4, slab: 0xc9c5ba, iron: 0x5f605e, at: [11.8, 14.8, 17.8], blind: 0xd9d2c0, seed: 35 }), shop('E', 1, 5, SMALL, { n: 2, h: 2.9 }), shop('E', 6, 8.6, SMALL, { n: 2, h: 2.9 }), shop('E', 12, 18.6, SMALL, { n: 4, h: 2.9 }), entrance('E', 9.6, 11.2, 2.8, { wood: 0x5a4636 }), { boxes: [['E', 0, 20, 4.3, 4.6, 0, 1.5, 0xc9c5ba], ['E', 0, 20, 13.6, 14, 0, 1.4, 0xc9c5ba]], cloths: [['E', 11, 19, 13.5, 1.6, 0.6, 0xd9d4c4]] }),
  pictures: {},
};
const slate = {
  name: 'papanastasiou-kleanthous slate', at: AT, seed: 4533, levels: 6, gf: 4.6, fh: 3, back: 0, first: 9, paint: 0xc3ccce,
  ring: [[-15.6, 25.8, 0], [-11.2, 37.9, 2], [-25.1, 42.9, 0], [-29.5, 30.8, 1]], frames: { N: { wall: 3 } }, storeys: { 3: [[1, 'blind', { tint: 0x5d666c }], [13.6, 'blind'], [14.77, 'blind', { tint: 0x5d666c }]] },
  plain: [['N', 0, null, -0.8, 4.6, 0, 0x6b757a]],
  ...all(shop('N', 0.8, 5, OFFICE, { n: 3, h: 3 }), shop('N', 9.8, 14, OFFICE, { n: 3, h: 3 }), entrance('N', 6.3, 8.7, 3, { wood: 0x8c979c, jamb: 0x4a5257, glass: 0.05 }), {
    panes: up(5, (k) => [['N', 1.6, 4.8, 4.6 + 3 * k + 0.8, 4.6 + 3 * k + 2.3, 0.05, BIG, OFFICE, 2, k + 1], ['N', 10.2, 13, 4.6 + 3 * k + 0.8, 4.6 + 3 * k + 2.3, 0.05, BIG, OFFICE, 2, k + 1], ['N', 6, 9.2, 4.6 + 3 * k + 0.1, 4.6 + 3 * k + 2.8, 0.05, BIG, OFFICE, 3, k + 1]]),
    boxes: [['N', 1.2, 13.6, 3.6, 4.6, 0, 1.4, 0xd3d9da], ['N', 5.4, 5.85, 4.6, 20, 0, 0.5, 0x4f585d], ['N', 9.35, 9.8, 4.6, 20, 0, 0.5, 0x4f585d], ...up(5, (k) => [['N', 1.4, 5.2, 4.6 + 3 * k - 0.1, 4.6 + 3 * k + 0.75, 0, 0.5, 0xc9d1d3], ['N', 10, 13.4, 4.6 + 3 * k - 0.1, 4.6 + 3 * k + 0.75, 0, 0.5, 0xc9d1d3]]), ['N', 5.4, 9.8, 19.6, 20.4, -0.4, 0.5, 0x4f585d]],
  }),
  pictures: {},
};
export const PORTRAITS = { '28_35': { 18678: mikel }, '29_36': { 8553: plaisir, 4523: travel, 4522: tian }, '28_36': { 626: pets, 1178: bowling, 1179: next, 4533: slate } };
